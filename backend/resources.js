import { z } from "zod";
import { str, check } from "./auth.js";
import { recommend, defaults } from "./planning.js";
export const flat = ({ data, ...rest }) => ({ ...data, ...rest });
const date = z.iso.date(),
  num = z.coerce.number().positive().max(1e9),
  opt = z.preprocess(
    (x) => (x === "" || x === null ? undefined : x),
    z.coerce.number().nonnegative().max(1e7).optional(),
  ),
  photo = str.regex(/^\/api\/files\/[\w-]+$/).optional();
export const quote = z.object({
  market: str,
  crop: str,
  price: num,
  date,
  source: str,
});
const schemas = {
  farms: [
    "farm",
    z.object({
      name: str,
      district: str,
      acres: num.min(0.001),
      soil: str,
      water: z.enum(["low", "medium", "high"]),
      ph: z.coerce.number().min(0).max(14),
      lat: z.coerce.number().min(-90).max(90).optional(),
      lng: z.coerce.number().min(-180).max(180).optional(),
      province: str.optional(),
      tehsil: str.optional(),
      village: str.optional(),
      irrigation: str.optional(),
      previousCrop: str.optional(),
      ownership: str.optional(),
      crop: str.optional(),
      season: str.optional(),
      photo,
    }),
    ["name", "district", "acres"],
  ],
  transactions: [
    "entry",
    z.object({
      farmId: str,
      type: z.enum(["income", "expense"]),
      amount: num,
      category: str,
      date,
      crop: str.optional(),
      buyer: str.optional(),
      description: str.optional(),
      payment: str.optional(),
      quantity: opt,
      price: opt,
      season: str.optional(),
      photo,
    }),
    ["farmId", "type", "amount", "category", "date"],
  ],
  tasks: [
    "task",
    z.object({
      farmId: str,
      title: str,
      date,
      done: z.boolean().default(false),
      priority: str.optional(),
      repeat: str.optional(),
      kind: str.optional(),
    }),
    ["farmId", "title", "date", "done"],
  ],
  machines: [
    "machine",
    z.object({
      name: str,
      district: str,
      rate: num,
      unit: str,
      description: str.optional(),
      photo,
      video: str.regex(/^\/api\/files\/[\w-]+$/).optional(),
      active: z.boolean().default(true),
    }),
    ["name", "district", "rate", "unit", "active"],
  ],
  plans: [
    "plan",
    z.object({
      farmId: str,
      budget: z.coerce.number().min(0).max(1e9),
      season: z.enum(["Rabi", "Kharif"]),
      temperature: z.coerce.number().min(-60).max(70).optional(),
      humidity: opt,
      rainfall: opt,
      N: opt,
      P: opt,
      K: opt,
    }),
    ["farmId"],
  ],
  prices: ["price", quote],
  notices: ["notice", z.object({ text: str })],
  complaints: [
    "complaint",
    z.object({ text: str, status: str.default("open") }),
  ],
  reviews: [
    "review",
    z.object({
      bookingId: str,
      text: str,
      rating: z.coerce.number().int().min(1).max(5),
    }),
  ],
};
export async function weights(db) {
  return (
    (await db.setting.findUnique({ where: { key: "weights" } }))?.data ||
    defaults
  );
}
// Prefer the latest non-future quote from the farm district. Never silently
// use prices from another district. All quotes are stored in PKR per kg.
export async function pricesForFarm(
  db,
  district,
  today = new Date().toISOString().slice(0, 10),
) {
  const quotes = await db.price.findMany({
    where: {
      market: { equals: district, mode: "insensitive" },
      date: { lte: today },
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }, { id: "desc" }],
  });
  const result = {};
  for (const q of quotes) {
    const key = q.crop.trim().toLowerCase();
    if (!result[key])
      result[key] = {
        price: Number(q.price),
        market: q.market,
        date: q.date,
        source: q.source,
        unit: "PKR/kg",
      };
  }
  return result;
}
export function resources(api, db) {
  api.post("/weights", async (req, res) => {
    check(req.user.role === "admin");
    const data = z
      .object(Object.fromEntries(Object.keys(defaults).map((k) => [k, num])))
      .parse(req.body);
    res.json(
      await db.setting.upsert({
        where: { key: "weights" },
        create: { key: "weights", data },
        update: { data },
      }),
    );
  });
  api.patch("/users/:id", async (req, res) => {
    check(req.user.role === "admin" && req.params.id !== req.user.id);
    const data = z
      .object({ active: z.boolean(), verified: z.boolean() })
      .partial()
      .parse(req.body);
    await db.$transaction([
      db.user.update({ where: { id: req.params.id }, data }),
      db.session.deleteMany({ where: { userId: req.params.id } }),
    ]);
    res.json({ ok: true });
  });
  for (const [path, [model, schema, columns]] of Object.entries(schemas)) {
    async function write(req, res) {
      const u = req.user,
        admin = u.role === "admin",
        id = req.params.id,
        userId = u.id;
      if (["prices", "notices"].includes(path)) check(admin);
      let old = id
        ? await db[model].findUniqueOrThrow({ where: { id } })
        : null;
      if (old)
        check(
          old.userId === userId ||
            (admin &&
              ["machines", "complaints", "prices", "notices"].includes(path)),
        );
      if (path === "machines") check(admin || u.role === "owner");
      if (req.method === "DELETE") {
        await db.$transaction(async (tx) => {
          if (model === "farm")
            await tx.weather.deleteMany({ where: { farmId: id } });
          await tx[model].delete({ where: { id } });
        });
        return res.json({ ok: true });
      }
      check(!id || !["plans", "reviews"].includes(path));
      let b = schema.parse({ ...(old && flat(old)), ...req.body });
      if (b.photo)
        check(
          await db.upload.findFirst({
            where: {
              id: b.photo.split("/").pop(),
              userId: old?.userId || userId,
            },
          }),
        );
      if (b.video)
        check(
          await db.upload.findFirst({
            where: {
              id: b.video.split("/").pop(),
              userId: old?.userId || userId,
              mime: { in: ["video/mp4", "video/webm"] },
            },
          }),
        );
      let f;
      if (b.farmId)
        f = flat(
          await db.farm.findFirstOrThrow({ where: { id: b.farmId, userId } }),
        );
      if (model === "plan") {
        b.acres = f.acres;
        b.context = {
          district: f.district,
          soil: f.soil,
          water: f.water,
          ph: f.ph,
        };
        b.weights = await weights(db);
        b.marketPrices = await pricesForFarm(db, f.district);
        b.results = await recommend(f, b, b.weights);
      }
      if (model === "review")
        await db.booking.findFirstOrThrow({
          where: { id: b.bookingId, userId, status: "completed" },
        });
      if (model === "complaint" && !admin) b.status = "open";
      if (model === "machine" && !admin) b.active = old?.active ?? true;
      let data = columns ? { data: { ...b } } : { ...b };
      for (let k of columns || []) {
        data[k] = b[k];
        delete data.data[k];
      }
      let row = id
        ? await db[model].update({ where: { id }, data })
        : await db[model].create({ data: { ...data, userId } });
      res.json(flat(row));
    }
    api.post("/" + path, write);
    api.patch("/" + path + "/:id", write);
    api.delete("/" + path + "/:id", write);
  }
  api.post("/bookings", async (req, res) => {
    const userId = req.user.id,
      b = z
        .object({
          machineId: str,
          farmId: str,
          start: date,
          end: date,
          units: num,
        })
        .parse(req.body);
    check(b.end >= b.start, 400, "Invalid dates");
    await db.farm.findFirstOrThrow({ where: { id: b.farmId, userId } });
    const m = await db.machine.findFirstOrThrow({
      where: {
        id: b.machineId,
        active: true,
        user: { verified: true, active: true },
      },
    });
    check(m.userId !== userId);
    const start = new Date(b.start),
      end = new Date(b.end);
    check(
      !(await db.booking.count({
        where: {
          machineId: m.id,
          status: { in: ["accepted", "completed"] },
          start: { lte: end },
          end: { gte: start },
        },
      })),
      409,
      "Dates unavailable",
    );
    const booking = await db.$transaction(async (tx) => {
      const row = await tx.booking.create({
        data: {
          ...b,
          start,
          end,
          userId,
          amount: Number(m.rate) * b.units,
          data: { name: m.name },
        },
      });
      await tx.notification.create({
        data: {
          userId: m.userId,
          kind: "booking",
          link: "/bookings",
          text: `New booking request for ${m.name} · ${b.start} to ${b.end}`,
          dedupeKey: `booking:${row.id}:pending`,
        },
      });
      return row;
    });
    res.json(booking);
  });
  api.patch("/bookings/:id", async (req, res) => {
    const id = req.params.id,
      status = req.body.status,
      userId = req.user.id;
    await db.$transaction(async (tx) => {
      let b = await tx.booking.findUniqueOrThrow({
        where: { id },
        include: { machine: true },
      });
      const owner = b.machine.userId === userId;
      check(
        (b.status === "pending" &&
          ((b.userId === userId && status === "cancelled") ||
            (owner && ["accepted", "rejected"].includes(status)))) ||
          (b.status === "accepted" && owner && status === "completed"),
      );
      if (status === "accepted") check(req.user.verified && b.machine.active);
      await tx.booking.update({
        where: { id, status: b.status },
        data: { status },
      });
      await tx.notification.create({
        data: {
          userId: owner ? b.userId : b.machine.userId,
          kind: "booking",
          link: "/bookings",
          text: `${b.machine.name} booking ${status}`,
          dedupeKey: `booking:${id}:${status}`,
        },
      });
      if (status === "completed")
        await tx.entry.create({
          data: {
            userId: b.userId,
            farmId: b.farmId,
            type: "expense",
            category: "Machinery",
            amount: b.amount,
            date: new Date().toISOString().slice(0, 10),
            data: { bookingId: id, payment: "pending" },
          },
        });
    });
    res.json({ ok: true });
  });
}
