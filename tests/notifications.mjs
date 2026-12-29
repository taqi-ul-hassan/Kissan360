import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { PrismaClient } from "../backend/node_modules/@prisma/client/default.js";

Object.assign(
  process.env,
  parseEnv(readFileSync(new URL("../backend/.env", import.meta.url), "utf8")),
);
const db = new PrismaClient();
function client() {
  let cookie = "";
  return async (path, data, method = data ? "POST" : "GET") => {
    const res = await fetch("http://127.0.0.1:4000/api/" + path, {
      method,
      headers: {
        cookie,
        "Content-Type": "application/json",
        origin: "http://127.0.0.1:4000",
      },
      body: data === undefined ? undefined : JSON.stringify(data),
    });
    if (res.headers.has("set-cookie"))
      cookie = res.headers.get("set-cookie").split(";")[0];
    return { status: res.status, body: await res.json() };
  };
}
test("notifications and favorites are persistent, deduplicated and private", async (t) => {
  const farmer = client(),
    owner = client(),
    password = randomUUID(),
    ids = [];
  t.after(async () => {
    await db.task.deleteMany({ where: { userId: { in: ids } } });
    await db.farm.deleteMany({ where: { userId: { in: ids } } });
    await db.machine.deleteMany({ where: { userId: { in: ids } } });
    await db.session.deleteMany({ where: { userId: { in: ids } } });
    await db.user.deleteMany({ where: { id: { in: ids } } });
    await db.$disconnect();
  });
  const account = async (api, role) => {
    const response = await api("register", {
      name: "Test",
      email: randomUUID() + "@example.test",
      password,
      role,
    });
    assert.equal(response.status, 200);
    ids.push(response.body.id);
    return response.body;
  };
  const f = await account(farmer, "farmer"),
    o = await account(owner, "owner");
  await db.user.update({ where: { id: o.id }, data: { verified: true } });
  const machine = (
    await owner("machines", {
      name: "Test tractor",
      district: "Lahore",
      rate: 1000,
      unit: "day",
    })
  ).body;
  assert.equal((await farmer(`favorites/${machine.id}`, {})).status, 200);
  assert.equal((await farmer(`favorites/${machine.id}`, {})).status, 200);
  let state = (await farmer("state")).body;
  assert.deepEqual(state.favorites, [machine.id]);
  assert.deepEqual((await owner("state")).body.favorites, []);
  assert.equal(
    (await farmer(`favorites/${machine.id}`, {}, "DELETE")).status,
    200,
  );
  const farm = (
    await farmer("farms", {
      name: "Test",
      district: "Lahore",
      acres: 1,
      soil: "Loam",
      ph: 7,
      water: "medium",
    })
  ).body;
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  await farmer("tasks", {
    farmId: farm.id,
    title: "Test reminder",
    date: today,
  });
  state = (await farmer("state")).body;
  const notice = state.notifications.find((n) => n.kind === "task");
  assert.ok(notice);
  assert.equal(
    (await farmer("state")).body.notifications.filter((n) => n.id === notice.id)
      .length,
    1,
  );
  assert.equal(
    (await owner(`notifications/${notice.id}`, { read: true }, "PATCH")).status,
    404,
  );
  assert.equal(
    (await farmer(`notifications/${notice.id}`, { read: true }, "PATCH"))
      .status,
    200,
  );
  assert.equal(
    (await farmer("state")).body.notifications.find((n) => n.id === notice.id)
      .read,
    true,
  );
  assert.equal((await farmer("notifications/read-all", {})).status, 200);
  await db.task.deleteMany({ where: { userId: f.id } });
  await db.farm.deleteMany({ where: { userId: f.id } });
});
