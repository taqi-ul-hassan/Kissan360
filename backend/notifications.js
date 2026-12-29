import { check, str } from "./auth.js";

// Dates are stored as ISO calendar dates and interpreted in Pakistan time.
export function todayPakistan(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export async function refreshTaskReminders(
  db,
  userId,
  today = todayPakistan(),
) {
  const end = new Date(`${today}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 2);
  const tasks = await db.task.findMany({
    where: {
      userId,
      done: false,
      date: { lte: end.toISOString().slice(0, 10) },
    },
    select: { id: true, date: true, title: true },
    take: 500,
  });
  if (!tasks.length) return;
  await db.notification.createMany({
    data: tasks.map((task) => ({
      userId,
      kind: "task",
      text: `${task.title} · ${task.date}`,
      link: "/tasks",
      dedupeKey: `task:${task.id}:${task.date}`,
    })),
    skipDuplicates: true,
  });
}

export function notifications(api, db) {
  api.post("/favorites/:machineId", async (req, res) => {
    const machineId = str.parse(req.params.machineId),
      userId = req.user.id;
    await db.machine.findFirstOrThrow({
      where: {
        id: machineId,
        active: true,
        user: { active: true, verified: true },
      },
    });
    await db.favorite.upsert({
      where: { userId_machineId: { userId, machineId } },
      create: { userId, machineId },
      update: {},
    });
    res.json({ ok: true });
  });
  api.delete("/favorites/:machineId", async (req, res) => {
    await db.favorite.deleteMany({
      where: {
        userId: req.user.id,
        machineId: str.parse(req.params.machineId),
      },
    });
    res.json({ ok: true });
  });
  api.patch("/notifications/:id", async (req, res) => {
    check(typeof req.body.read === "boolean", 400, "Invalid read status");
    const result = await db.notification.updateMany({
      where: { id: str.parse(req.params.id), userId: req.user.id },
      data: { read: req.body.read },
    });
    check(result.count === 1, 404, "Notification not found");
    res.json({ ok: true });
  });
  api.post("/notifications/read-all", async (req, res) => {
    await db.notification.updateMany({
      where: { userId: req.user.id, read: false },
      data: { read: true },
    });
    res.json({ ok: true });
  });
}
