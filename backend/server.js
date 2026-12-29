import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cookies from "cookie-parser";
import { PrismaClient } from "@prisma/client";
import { rateLimit } from "express-rate-limit";
import { auth, check, safe } from "./auth.js";
import { resources, flat, weights, quote } from "./resources.js";
import { cropReports } from "./crop-reports.js";
import { notifications, refreshTaskReminders } from "./notifications.js";
import { ml } from "./planning.js";
import { weather } from "./weather.js";
import { parse } from "csv-parse/sync";
import multer from "multer";
import { fileTypeFromBuffer } from "file-type";
import fs from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import ffprobe from "ffprobe-static";
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
const db = new PrismaClient(),
  app = express(),
  api = express.Router();
// Extra browser origins allowed to POST (e.g. the Vercel frontend domain
// when /api is proxied to this backend). Comma-separated, scheme+host.
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const Bucket = process.env.S3_BUCKET,
  s3 =
    Bucket &&
    new S3Client({ endpoint: process.env.S3_ENDPOINT, forcePathStyle: true });
const file = multer({ limits: { fileSize: 5000000, files: 1 } }).single("file");
const videoFile = multer({
  limits: { fileSize: 40 * 1024 * 1024, files: 1 },
}).single("file");
app.use("/api", api);
api.use(
  helmet(),
  rateLimit({ limit: 300, windowMs: 60000 }),
  cookies(),
  express.json({ limit: "100kb" }),
);
api.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (req.method !== "GET") {
    if (req.headers.origin) {
      let origin;
      try {
        origin = new URL(req.headers.origin);
      } catch {
        check(false, 403, "Invalid origin");
      }
      check(
        origin.host === req.headers.host ||
          allowedOrigins.includes(origin.origin),
        403,
        "Invalid origin",
      );
    }
    check(
      req.is("application/json") ||
        (["/upload", "/video-upload", "/import"].includes(req.path) &&
          req.is("multipart/form-data") &&
          req.headers.origin),
      415,
      "Unsupported request",
    );
  }
  next();
});
api.get("/health", async (req, res) => {
  await db.$queryRaw`SELECT 1`;
  res.json({ ok: true });
});
auth(api, db);
api.get("/state", async (req, res) => {
  const u = req.user,
    userId = u?.id,
    admin = u?.role === "admin";
  let s = {
    user: u ? safe(u) : null,
    farms: [],
    transactions: [],
    plans: [],
    tasks: [],
    bookings: [],
    cropReports: [],
    notifications: [],
    favorites: [],
    complaints: [],
    users: [],
    weights: await weights(db),
  };
  const orderBy = { createdAt: "desc" };
  s.machines = (
    await db.machine.findMany({
      where: admin
        ? {}
        : {
            OR: [
              { active: true, user: { active: true, verified: true } },
              ...(u ? [{ userId }] : []),
            ],
          },
      orderBy,
    })
  ).map(flat);
  s.prices = await db.price.findMany({ orderBy: { date: "desc" }, take: 1000 });
  s.notices = await db.notice.findMany({ orderBy });
  s.reviews = (
    await db.review.findMany({
      include: { booking: { select: { machineId: true } } },
    })
  ).map(({ booking, ...r }) => ({ ...r, ...booking }));
  if (u) {
    s.cropReports = await db.cropReport.findMany({
      where: admin ? {} : { userId },
      orderBy,
      take: 200,
    });
    await refreshTaskReminders(db, userId);
    s.notifications = await db.notification.findMany({
      where: { userId },
      orderBy,
      take: 200,
    });
    s.favorites = (
      await db.favorite.findMany({
        where: { userId },
        select: { machineId: true },
      })
    ).map((x) => x.machineId);
    for (let [key, m] of Object.entries({
      farms: "farm",
      transactions: "entry",
      tasks: "task",
      plans: "plan",
      complaints: "complaint",
      bookings: "booking",
    })) {
      let where =
        m === "booking"
          ? admin
            ? {}
            : { OR: [{ userId }, { machine: { userId } }] }
          : admin && m === "complaint"
            ? {}
            : { userId };
      s[key] = (await db[m].findMany({ where, orderBy })).map(flat);
    }
    if (admin) {
      s.users = (await db.user.findMany({ orderBy })).map(safe);
      s.audits = await db.audit.findMany({ orderBy, take: 100 });
      s.planCount = await db.plan.count();
    }
  }
  res.json(s);
});
api.get("/files/:id", async (req, res) => {
  const id = req.params.id,
    u = await db.upload.findUniqueOrThrow({ where: { id } });
  if (u.userId !== req.user?.id) {
    const cropReport =
      req.user?.role === "admin" &&
      (await db.cropReport.findFirst({ where: { videoId: id } }));
    const machine = await db.machine.findFirst({
      where: {
        userId: u.userId,
        active: true,
        user: { verified: true, active: true },
        OR: [
          { data: { path: ["photo"], equals: "/api/files/" + id } },
          { data: { path: ["video"], equals: "/api/files/" + id } },
        ],
      },
    });
    check(cropReport || machine);
  }
  res.type(u.mime);
  if (u.mime === "application/pdf") res.attachment("receipt.pdf");
  const bytes = s3
    ? Buffer.from(
        await (
          await s3.send(new GetObjectCommand({ Bucket, Key: id }))
        ).Body.transformToByteArray(),
      )
    : await fs.readFile("../storage/" + id);
  if (u.mime.startsWith("video/")) {
    res.set("Accept-Ranges", "bytes");
    if (req.headers.range) {
      const match = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      if (!match)
        return res
          .status(416)
          .set("Content-Range", `bytes */${bytes.length}`)
          .end();
      const start = Number(match[1]),
        end = match[2]
          ? Math.min(Number(match[2]), bytes.length - 1)
          : bytes.length - 1;
      if (start >= bytes.length || end < start)
        return res
          .status(416)
          .set("Content-Range", `bytes */${bytes.length}`)
          .end();
      return res
        .status(206)
        .set("Content-Range", `bytes ${start}-${end}/${bytes.length}`)
        .send(bytes.subarray(start, end + 1));
    }
  }
  res.send(bytes);
});
api.use((req, res, next) => {
  check(req.user, 401, "Please sign in");
  if (req.user.role === "admin" && req.method !== "GET")
    res.on("finish", () =>
      db.audit
        .create({
          data: {
            userId: req.user.id,
            text: req.method + " " + req.path + " " + res.statusCode,
          },
        })
        .catch(() => console.error("Audit failed")),
    );
  next();
});
api.get("/weather/:id", async (req, res) =>
  res.json(
    await weather(
      db,
      await db.farm.findFirstOrThrow({
        where: { id: req.params.id, userId: req.user.id },
      }),
    ),
  ),
);
api.get("/models/info", async (req, res) =>
  res.json((await ml("/models/info")) || { trained: false }),
);
api.post("/upload", file, async (req, res) => {
  const mime = req.file && (await fileTypeFromBuffer(req.file.buffer))?.mime;
  check(
    ["image/png", "image/jpeg", "image/webp", "application/pdf"].includes(mime),
    400,
    "Choose JPEG, WebP, PNG or PDF",
  );
  const { id } = await db.upload.create({
    data: { userId: req.user.id, size: req.file.size, mime },
  });
  try {
    if (s3)
      await s3.send(
        new PutObjectCommand({
          Bucket,
          Key: id,
          Body: req.file.buffer,
          ContentType: mime,
        }),
      );
    else
      await fs.writeFile("../storage/" + id, req.file.buffer, { flag: "wx" });
  } catch (error) {
    await db.upload.delete({ where: { id } }).catch(() => {});
    throw error;
  }
  res.json({ url: "/api/files/" + id });
});
api.post("/video-upload", videoFile, async (req, res) => {
  const mime = req.file && (await fileTypeFromBuffer(req.file.buffer))?.mime;
  check(
    ["video/mp4", "video/webm"].includes(mime),
    400,
    "Choose a valid MP4 or WebM video",
  );
  const temp = `../storage/${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temp, req.file.buffer, { flag: "wx" });
    let metadata;
    try {
      const result = await promisify(execFile)(
        ffprobe.path,
        [
          "-v",
          "error",
          "-show_entries",
          "format=duration:stream=codec_type",
          "-of",
          "json",
          temp,
        ],
        { timeout: 10000, maxBuffer: 65536 },
      );
      metadata = JSON.parse(result.stdout);
    } catch {
      check(false, 400, "Video could not be validated");
    }
    let duration = Number(metadata.format?.duration);
    // Browser MediaRecorder WebM files often omit container duration. Scan
    // video packet timestamps instead of accepting an unverified duration.
    if (
      (!Number.isFinite(duration) || duration <= 0) &&
      mime === "video/webm"
    ) {
      try {
        const packets = await promisify(execFile)(
          ffprobe.path,
          [
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-show_entries",
            "packet=pts_time,duration_time",
            "-of",
            "json",
            temp,
          ],
          { timeout: 10000, maxBuffer: 4 * 1024 * 1024 },
        );
        const times = JSON.parse(packets.stdout)
          .packets.map(
            (p) => Number(p.pts_time) + (Number(p.duration_time) || 0),
          )
          .filter(Number.isFinite);
        duration = times.length > 1 ? Math.max(...times) : 0;
      } catch {
        check(false, 400, "Video duration could not be verified");
      }
    }
    check(
      metadata.streams?.some((stream) => stream.codec_type === "video") &&
        Number.isFinite(duration) &&
        duration > 0 &&
        duration <= 90,
      400,
      "Video must be 90 seconds or shorter",
    );
    const { id } = await db.upload.create({
      data: { userId: req.user.id, size: req.file.size, mime },
    });
    try {
      if (s3)
        await s3.send(
          new PutObjectCommand({
            Bucket,
            Key: id,
            Body: req.file.buffer,
            ContentType: mime,
          }),
        );
      else await fs.rename(temp, "../storage/" + id);
    } catch (error) {
      await db.upload.delete({ where: { id } }).catch(() => {});
      throw error;
    }
    res.json({ url: "/api/files/" + id, duration });
  } finally {
    await fs.unlink(temp).catch(() => {});
  }
});
api.post("/import", file, async (req, res) => {
  check(req.user.role === "admin" && req.file);
  const rows = parse(req.file.buffer, {
    columns: true,
    bom: true,
    skip_empty_lines: true,
  });
  check(rows.length <= 5000, 400, "Maximum 5000 rows");
  res.json(
    await db.price.createMany({
      data: rows.map((r) => ({ ...quote.parse(r), userId: req.user.id })),
    }),
  );
});
notifications(api, db);
cropReports(api, db);
resources(api, db);
api.use((err, req, res, next) => {
  const conflict =
    err.code === "P2002" ||
    err.code === "P2003" ||
    err.message.includes("no_overlap");
  const code = conflict
    ? 409
    : err.code === "P2025"
      ? 404
      : err.status || (/Zod|Multer|Csv/.test(err.name) ? 400 : 500);
  if (code === 500) console.error(err.name, err.code, req.path);
  res.status(code).json({
    error: conflict
      ? "Conflicting dates, duplicate or linked records"
      : err.status
        ? err.message
        : err.issues?.length
          ? "Invalid field: " + err.issues[0].path.join(".")
          : code === 404
            ? "Record not found"
            : "Request failed",
  });
});
app.listen(process.env.PORT || 4000, process.env.HOST || "127.0.0.1", () =>
  console.log("Kissan360 API ready"),
);
