import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync, unlinkSync } from "node:fs";
import { parseEnv } from "node:util";
import { PrismaClient } from "../backend/node_modules/@prisma/client/default.js";

Object.assign(
  process.env,
  parseEnv(readFileSync(new URL("../backend/.env", import.meta.url), "utf8")),
);
const db = new PrismaClient();
function client() {
  let cookie = "";
  return async (path, data, method = data ? "POST" : "GET", range) => {
    const isForm = data instanceof FormData;
    const headers = {
      cookie,
      origin: "http://127.0.0.1:4000",
      ...(!isForm ? { "Content-Type": "application/json" } : {}),
      ...(range ? { range } : {}),
    };
    const response = await fetch("http://127.0.0.1:4000/api/" + path, {
      method,
      headers,
      body: isForm
        ? data
        : data === undefined
          ? undefined
          : JSON.stringify(data),
    });
    if (response.headers.has("set-cookie"))
      cookie = response.headers.get("set-cookie").split(";")[0];
    const body = response.headers
      .get("content-type")
      ?.includes("application/json")
      ? await response.json()
      : Buffer.from(await response.arrayBuffer());
    return { status: response.status, body };
  };
}
test("crop video report is private and admin response is persisted", async (t) => {
  const farmer = client(),
    other = client(),
    admin = client(),
    ids = [],
    uploads = [];
  t.after(async () => {
    await db.cropReport.deleteMany({ where: { userId: { in: ids } } });
    await db.upload.deleteMany({ where: { userId: { in: ids } } });
    for (const id of uploads) {
      try {
        unlinkSync(new URL("../storage/" + id, import.meta.url));
      } catch {}
    }
    await db.farm.deleteMany({ where: { userId: { in: ids } } });
    await db.machine.deleteMany({ where: { userId: { in: ids } } });
    await db.session.deleteMany({ where: { userId: { in: ids } } });
    await db.user.deleteMany({ where: { id: { in: ids } } });
    await db.$disconnect();
  });
  for (const api of [farmer, other]) {
    const result = await api("register", {
      name: "Test",
      email: randomUUID() + "@example.test",
      password: randomUUID(),
      role: api === other ? "owner" : "farmer",
    });
    assert.equal(result.status, 200);
    ids.push(result.body.id);
  }
  assert.equal(
    (
      await admin("login", {
        email: "admin@example.test",
        password: process.env.DEMO_PASSWORD,
      })
    ).status,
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
  const form = new FormData();
  form.append(
    "file",
    new Blob(
      [readFileSync(new URL("./fixtures/one-second.mp4", import.meta.url))],
      { type: "video/mp4" },
    ),
    "clip.mp4",
  );
  const upload = await farmer("video-upload", form);
  assert.equal(upload.status, 200, JSON.stringify(upload.body));
  const video = upload.body.url,
    videoId = video.split("/").pop();
  uploads.push(videoId);
  assert.equal((await other(`files/${videoId}`)).status, 403);
  await db.user.update({ where: { id: ids[1] }, data: { verified: true } });
  assert.equal(
    (
      await other("machines", {
        name: "Demo",
        district: "Lahore",
        rate: 1000,
        unit: "day",
        video,
      })
    ).status,
    403,
  );
  const ownerForm = new FormData();
  ownerForm.append(
    "file",
    new Blob(
      [readFileSync(new URL("./fixtures/one-second.mp4", import.meta.url))],
      { type: "video/mp4" },
    ),
    "clip.mp4",
  );
  const ownerVideo = await other("video-upload", ownerForm);
  assert.equal(ownerVideo.status, 200);
  uploads.push(ownerVideo.body.url.split("/").pop());
  assert.equal(
    (
      await other("machines", {
        name: "Demo",
        district: "Lahore",
        rate: 1000,
        unit: "day",
        video: ownerVideo.body.url,
      })
    ).status,
    200,
  );
  assert.equal(
    (await client()(ownerVideo.body.url.replace("/api/", ""))).status,
    200,
  );
  assert.equal(
    (await farmer(`files/${videoId}`, undefined, "GET", "bytes=0-9")).status,
    206,
  );
  assert.equal(
    (
      await other("crop-reports", {
        farmId: farm.id,
        crop: "Wheat",
        description: "Leaves are yellow",
        video,
      })
    ).status,
    404,
  );
  const report = await farmer("crop-reports", {
    farmId: farm.id,
    crop: "Wheat",
    description: "Leaves are yellow",
    video,
  });
  assert.equal(report.status, 200);
  assert.equal((await admin(`files/${videoId}`)).status, 200);
  assert.equal(
    (
      await farmer(
        `crop-reports/${report.body.id}`,
        { status: "reviewed", response: "Consult an expert." },
        "PATCH",
      )
    ).status,
    403,
  );
  assert.equal(
    (
      await admin(
        `crop-reports/${report.body.id}`,
        { status: "reviewed", response: "Consult an expert." },
        "PATCH",
      )
    ).status,
    200,
  );
  const state = (await farmer("state")).body;
  assert.equal(
    state.cropReports.find((r) => r.id === report.body.id).response,
    "Consult an expert.",
  );
  assert.ok(state.notifications.some((n) => n.kind === "crop-report"));
  const live = new FormData();
  live.append(
    "file",
    new Blob(
      [
        readFileSync(
          new URL("./fixtures/live-one-second.webm", import.meta.url),
        ),
      ],
      { type: "video/webm" },
    ),
    "live.webm",
  );
  const liveUpload = await farmer("video-upload", live);
  assert.equal(liveUpload.status, 200, JSON.stringify(liveUpload.body));
  uploads.push(liveUpload.body.url.split("/").pop());
  const long = new FormData();
  long.append(
    "file",
    new Blob(
      [readFileSync(new URL("./fixtures/too-long.mp4", import.meta.url))],
      { type: "video/mp4" },
    ),
    "long.mp4",
  );
  assert.equal((await farmer("video-upload", long)).status, 400);
  const bad = new FormData();
  bad.append("file", new Blob(["fake"], { type: "video/mp4" }), "fake.mp4");
  assert.equal((await farmer("video-upload", bad)).status, 400);
});
