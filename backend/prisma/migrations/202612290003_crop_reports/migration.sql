CREATE TABLE "CropReport" (
 "id" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updatedAt" TIMESTAMP(3) NOT NULL, "userId" TEXT NOT NULL, "farmId" TEXT NOT NULL,
 "crop" TEXT NOT NULL, "description" TEXT NOT NULL, "videoId" TEXT NOT NULL,
 "status" TEXT NOT NULL DEFAULT 'pending', "response" TEXT, "reviewedAt" TIMESTAMP(3),
 CONSTRAINT "CropReport_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "CropReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "CropReport_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "CropReport_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Upload"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "CropReport_userId_createdAt_idx" ON "CropReport"("userId", "createdAt");
CREATE INDEX "CropReport_status_createdAt_idx" ON "CropReport"("status", "createdAt");
CREATE INDEX "CropReport_farmId_idx" ON "CropReport"("farmId");
CREATE INDEX "CropReport_videoId_idx" ON "CropReport"("videoId");
