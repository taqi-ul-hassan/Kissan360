import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import request from "supertest";
import { auth } from "./auth.js";

test("profile photos must be owned image uploads", async () => {
  const user = { id: "farmer-a", role: "farmer", hash: "unused" };
  let updated = false;
  const db = {
    upload: {
      findFirst: async ({ where }) => {
        assert.equal(where.userId, user.id);
        assert.deepEqual(where.mime.in, [
          "image/png",
          "image/jpeg",
          "image/webp",
        ]);
        return where.id === "owned" ? { id: "owned" } : null;
      },
    },
    $transaction: async (run) =>
      run({
        user: {
          update: async () => {
            updated = true;
          },
        },
      }),
  };
  const app = express();
  app.use(express.json(), (req, res, next) => {
    req.user = user;
    req.cookies = {};
    next();
  });
  auth(app, db);
  app.use((err, req, res, next) =>
    res.status(err.status || 500).json({ error: err.message }),
  );
  await request(app)
    .patch("/profile")
    .send({ photo: "/api/files/other" })
    .expect(403);
  assert.equal(updated, false);
  await request(app)
    .patch("/profile")
    .send({ photo: "/api/files/owned" })
    .expect(200);
  assert.equal(updated, true);
});
