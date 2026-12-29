import test from "node:test";
import assert from "node:assert/strict";
import { finance, recommend, defaults } from "../backend/planning.js";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "../backend/node_modules/@prisma/client/default.js";
Object.assign(
  process.env,
  parseEnv(readFileSync(new URL("../backend/.env", import.meta.url), "utf8")),
);
const db = new PrismaClient();
const base = "http://127.0.0.1:4000/api/";
function client() {
  let cookie = "";
  return async (path, data, method = data ? "POST" : "GET", status = 200) => {
    const file = data instanceof FormData;
    const r = await fetch(base + path, {
      method,
      headers: {
        cookie,
        origin: "http://127.0.0.1:4000",
        ...(!file ? { "Content-Type": "application/json" } : {}),
      },
      body: file ? data : JSON.stringify(data),
    });
    if (r.headers.has("set-cookie"))
      cookie = r.headers.get("set-cookie").split(";")[0];
    const b = await r.json();
    assert.equal(r.status, status, path + " " + r.status + " " + b.error);
    return b;
  };
}
test("loss, zero division and constrained allocation", async () => {
  assert.equal(finance(2, 3, 4, 20).profit, -16);
  assert.equal(finance(1, 0, 0, 0).roi, null);
  for (const args of [
    [0, 1, 1, 1],
    [1, -1, 1, 1],
    [1, 1, Infinity, 1],
  ]) {
    assert.throws(() => finance(...args), RangeError);
  }
  const rows = await recommend(
    { acres: 3, water: "medium", ph: 7 },
    { budget: 15000, season: "Rabi" },
    defaults,
    async () => null,
  );
  assert.ok(rows.every((x) => x.method === "Rules"));
  assert.ok(rows.reduce((n, r) => n + r.investment, 0) <= 15000);
  assert.ok(rows.reduce((n, r) => n + r.allocated, 0) <= 3);
});
test("isolated database workflows", async (t) => {
  const f = client(),
    o = client(),
    a = client(),
    password = randomUUID(),
    login = { email: randomUUID() + "@example.test", password, name: "Test" };
  const user = await f("register", login);
  let machine, uploaded;
  t.after(async () => {
    const userId = user.id;
    const bookings = await db.booking.findMany({
      where: { userId },
      select: { id: true },
    });
    for (const { id } of bookings)
      await db.notification.deleteMany({
        where: { dedupeKey: { startsWith: `booking:${id}:` } },
      });
    if (uploaded) {
      await db.upload.deleteMany({ where: { userId } });
      const { unlinkSync } = await import("node:fs");
      unlinkSync(new URL("../storage/" + uploaded, import.meta.url));
    }
    for (const k of [
      "review",
      "booking",
      "entry",
      "task",
      "plan",
      "farm",
      "session",
      "user",
    ]) {
      await db[k].deleteMany({
        where: k === "user" ? { id: userId } : { userId },
      });
    }
    if (machine) await db.machine.delete({ where: { id: machine.id } });
    await db.$disconnect();
  });
  await f("logout", {});
  await f("login", login);
  await f("prices", {}, "POST", 403);
  let farm = await f("farms", {
    acres: 2,
    district: "Lahore",
    name: "Test",
    soil: "Clay",
    ph: 7,
    water: "high",
  });
  const farmId = farm.id,
    date = "2030-03-02";
  await f("farms/" + farmId, { acres: 3 }, "PATCH");
  await f("transactions", {
    farmId,
    date,
    amount: 100,
    type: "income",
    category: "Sale",
  });
  await f("tasks", { farmId, date, title: "Irrigation" });
  let plan = await f("plans", {
    farmId,
    budget: 500000,
    season: "Kharif",
    N: 90,
    P: 42,
    K: 43,
    temperature: 21,
    humidity: 82,
    rainfall: 202,
  });
  assert.equal(plan.results.length, 5);
  assert.ok(plan.results.some((r) => r.method === "Hybrid"));
  await o("login", {
    email: "owner1@example.test",
    password: process.env.DEMO_PASSWORD,
  });
  const file = new FormData();
  file.append(
    "file",
    new Blob([
      Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
        "base64",
      ),
    ]),
    "receipt.png",
  );
  const { url } = await f("upload", file);
  uploaded = url.split("/").pop();
  await o("files/" + uploaded, undefined, "GET", 403);
  await o("farms/" + farmId, { acres: 4 }, "PATCH", 403);
  machine = await o("machines", {
    district: "Multan",
    name: "Test",
    unit: "hour",
    rate: 500,
  });
  const req = {
    farmId,
    machineId: machine.id,
    start: date,
    end: date,
    units: 2,
  };
  const first = await f("bookings", req),
    second = await f("bookings", req);
  assert.ok(
    (await o("state")).notifications.some(
      (n) => n.dedupeKey === `booking:${first.id}:pending`,
    ),
  );
  await o("bookings/" + first.id, { status: "accepted" }, "PATCH");
  assert.ok(
    (await f("state")).notifications.some(
      (n) => n.dedupeKey === `booking:${first.id}:accepted`,
    ),
  );
  await o("bookings/" + second.id, { status: "accepted" }, "PATCH", 409);
  await o("bookings/" + first.id, { status: "completed" }, "PATCH");
  await f("reviews", { bookingId: first.id, text: "Test", rating: 4 });
  assert.equal((await f("state")).transactions.length, 2);
  await a("login", {
    email: "admin@example.test",
    password: process.env.DEMO_PASSWORD,
  });
  await a("users/" + user.id, { active: false }, "PATCH");
  assert.equal((await f("state")).user, null);
});
