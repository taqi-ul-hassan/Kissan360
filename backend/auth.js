import bcrypt from "bcrypt";
import { randomBytes, createHash } from "node:crypto";
import { z } from "zod";
import nodemailer from "nodemailer";
import { rateLimit } from "express-rate-limit";
export const str = z.string().trim().min(1).max(250);
const email = z.string().trim().email().toLowerCase();
const password = z
  .string()
  .min(8)
  .refine((s) => Buffer.byteLength(s) <= 72);
const digest = (s) => createHash("sha256").update(s).digest("hex");
export const safe = ({ hash, ...u }) => u;
export function check(ok, status = 403, error = "Access denied") {
  if (!ok) throw Object.assign(new Error(error), { status });
}
const prod = process.env.NODE_ENV === "production";
export function auth(api, db) {
  async function issue(u, reset = false) {
    let token = randomBytes(32).toString("hex"),
      maxAge = reset ? 900000 : 604800000;
    await db.session.create({
      data: {
        userId: u.id,
        token: digest(token),
        reset,
        expires: new Date(Date.now() + maxAge),
      },
    });
    return { token, maxAge };
  }
  api.use(async (req, res, next) => {
    if (req.cookies.sid) {
      let s = await db.session.findUnique({
        where: { token: digest(req.cookies.sid) },
        include: { user: true },
      });
      if (s && !s.reset && s.expires > new Date() && s.user.active)
        req.user = s.user;
    }
    next();
  });
  api.use(
    ["/register", "/login", "/forgot", "/reset"],
    rateLimit({ limit: 30, windowMs: 900000 }),
  );
  api.post(["/register", "/login"], async (req, res) => {
    let b = req.body,
      e = email.parse(b.email),
      p = password.parse(b.password);
    let u;
    if (req.path === "/register") {
      u = await db.user.create({
        data: {
          name: str.parse(b.name),
          email: e,
          role: z.enum(["farmer", "owner"]).parse(b.role || "farmer"),
          hash: await bcrypt.hash(p, 12),
        },
      });
    } else {
      u = await db.user.findUnique({ where: { email: e } });
      check(
        u?.active && (await bcrypt.compare(p, u.hash)),
        401,
        "Invalid credentials or suspended account",
      );
    }
    const { token, maxAge } = await issue(u);
    res
      .cookie("sid", token, {
        maxAge,
        httpOnly: true,
        sameSite: "strict",
        secure: prod,
      })
      .json(safe(u));
  });
  api.post("/logout", async (req, res) => {
    await db.session.deleteMany({
      where: { token: digest(req.cookies.sid || "") },
    });
    res.clearCookie("sid").json({ ok: true });
  });
  api.post("/forgot", async (req, res) => {
    let u = await db.user.findUnique({
      where: { email: email.parse(req.body.email) },
    });
    if (u?.active) {
      const { token } = await issue(u, true);
      if (process.env.SMTP_URL)
        await nodemailer
          .createTransport(process.env.SMTP_URL)
          .sendMail({
            from: process.env.MAIL_FROM,
            to: u.email,
            subject: "Kissan360 reset",
            text: "Your 15 minute reset code is " + token,
          });
      else if (!prod && process.env.LOCAL_RESET === "true")
        return res.json({ token });
    }
    res.json({ ok: true });
  });
  api.post("/reset", async (req, res) => {
    let token = digest(str.parse(req.body.token)),
      hash = await bcrypt.hash(password.parse(req.body.password), 12);
    await db.$transaction(async (tx) => {
      let s = await tx.session.delete({ where: { token } });
      check(s.reset && s.expires > new Date());
      await tx.user.update({ where: { id: s.userId }, data: { hash } });
      await tx.session.deleteMany({ where: { userId: s.userId } });
    });
    res.json({ ok: true });
  });
  api.patch("/profile", async (req, res) => {
    const u = req.user,
      b = req.body;
    check(u, 401);
    const data = z
      .object({
        name: str,
        email,
        photo: str.regex(/^\/api\/files\/[\w-]+$/),
        role: z.enum(["owner", "farmer"]),
      })
      .partial()
      .parse(b);
    if (u.role === "admin") delete data.role;
    if (data.photo)
      check(
        await db.upload.findFirst({
          where: {
            id: data.photo.split("/").pop(),
            userId: u.id,
            mime: { in: ["image/png", "image/jpeg", "image/webp"] },
          },
        }),
        403,
        "You can only use your own uploaded photo",
      );
    if (b.password || (data.email && data.email !== u.email))
      check(await bcrypt.compare(str.parse(b.currentPassword), u.hash));
    if (b.password)
      data.hash = await bcrypt.hash(password.parse(b.password), 12);
    await db.$transaction(async (tx) => {
      await tx.user.update({ where: { id: u.id }, data });
      if (data.hash) await tx.session.deleteMany({ where: { userId: u.id } });
    });
    res.json({ ok: true });
  });
}
