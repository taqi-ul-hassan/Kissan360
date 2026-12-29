import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import { crops, recommend, defaults } from "./planning.js";
const db = new PrismaClient();
if (process.env.NODE_ENV === "production" || !process.env.DEMO_PASSWORD)
  throw Error("Development seed requires DEMO_PASSWORD");
const hash = await bcrypt.hash(process.env.DEMO_PASSWORD, 12);
const day = (n) =>
  new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const districts = [
  "Lahore",
  "Faisalabad",
  "Multan",
  "Sahiwal",
  "Okara",
  "Gujranwala",
  "Sheikhupura",
  "Bahawalpur",
  "Rahim Yar Khan",
];
const data = {
  soil: "Loam",
  water: "medium",
  ph: 7,
  province: "Punjab",
  previousCrop: "Maize",
  irrigation: "Canal",
};
const input = { season: "Rabi", budget: 500000 };
const results = await recommend(
  { ...data, acres: 4 },
  input,
  defaults,
  async () => null,
);
await db.$transaction(
  async (tx) => {
    if (await tx.user.count()) return;
    for (const [i, id] of [
      "admin",
      "owner1",
      "owner2",
      "farmer1",
      "farmer2",
      "farmer3",
    ].entries()) {
      const role = id.replace(/\d/, "");
      await tx.user.create({
        data: {
          id,
          email: id + "@example.test",
          name: "Demo " + id,
          role,
          verified: true,
          hash,
        },
      });
      if (role === "owner")
        for (const name of i === 1
          ? ["Tractor", "Harvester"]
          : ["Seed drill", "Laser leveler"])
          await tx.machine.create({
            data: {
              name,
              userId: id,
              district: districts[i],
              unit: "hour",
              rate: i * 2100,
              data: { description: "Demonstration listing" },
            },
          });
      if (role !== "farmer") continue;
      const userId = id,
        farmId = (
          await tx.farm.create({
            data: {
              userId,
              name: districts[i] + " Fields",
              district: districts[i],
              acres: 4,
              data,
            },
          })
        ).id;
      await tx.plan.create({
        data: { userId, farmId, data: { ...input, results } },
      });
      await tx.entry.createMany({
        data: ["Seeds", "Labour", "Irrigation", "Crop sales"].map(
          (category, j) => ({
            category,
            userId,
            farmId,
            type: j === 3 ? "income" : "expense",
            amount: [18000, 24000, 8000, 115000][j],
            date: day(-65 + j * 20),
            data: { payment: "paid", crop: "Maize" },
          }),
        ),
      });
      await tx.task.createMany({
        data: ["Irrigation", "Inspect wheat", "Prepare land"].map(
          (title, j) => ({
            userId,
            farmId,
            title,
            date: day(2 + j * 3),
            data: { priority: "normal" },
          }),
        ),
      });
      await tx.booking.create({
        data: {
          userId,
          farmId,
          machineId: (await tx.machine.findFirstOrThrow()).id,
          start: new Date(day(i)),
          end: new Date(day(i)),
          units: 1,
          amount: 2100,
          data: { name: "Tractor" },
        },
      });
    }
    await tx.notice.create({
      data: {
        userId: "admin",
        text: "Demo accounts and example farm records. Planning costs and prices are illustrative.",
      },
    });
    await tx.price.createMany({
      data: districts.flatMap((market, i) =>
        crops.flatMap(([crop, , , , base]) =>
          [0, 7, 14, 21].map((n) => ({
            userId: "admin",
            market,
            crop,
            price: base + i - n / 10,
            date: day(-n),
            source: "Demo · illustrative PKR/kg",
          })),
        ),
      ),
    });
  },
  { timeout: 30000 },
);
await db.$disconnect();
