import { z } from "zod";
import { check, str } from "./auth.js";

const video = str.regex(/^\/api\/files\/[\w-]+$/);
export function cropReports(api, db) {
  api.post("/crop-reports", async (req, res) => {
    const input = z
      .object({ farmId: str, crop: str, description: str, video })
      .parse(req.body);
    const userId = req.user.id;
    await db.farm.findFirstOrThrow({ where: { id: input.farmId, userId } });
    const videoId = input.video.split("/").pop();
    await db.upload.findFirstOrThrow({
      where: { id: videoId, userId, mime: { in: ["video/mp4", "video/webm"] } },
    });
    const row = await db.cropReport.create({
      data: {
        userId,
        farmId: input.farmId,
        crop: input.crop,
        description: input.description,
        videoId,
      },
    });
    res.json(row);
  });
  api.patch("/crop-reports/:id", async (req, res) => {
    check(req.user.role === "admin");
    const input = z
      .object({ status: z.literal("reviewed"), response: str })
      .parse(req.body);
    const row = await db.$transaction(async (tx) => {
      const updated = await tx.cropReport.update({
        where: { id: req.params.id },
        data: {
          status: input.status,
          response: input.response,
          reviewedAt: new Date(),
        },
      });
      await tx.notification.create({
        data: {
          userId: updated.userId,
          kind: "crop-report",
          link: "/crop-doctor",
          text: `An administrator responded to your ${updated.crop} report.`,
        },
      });
      return updated;
    });
    res.json(row);
  });
}
