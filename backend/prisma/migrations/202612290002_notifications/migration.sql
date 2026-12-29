CREATE TABLE "Notification" (
 "id" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updatedAt" TIMESTAMP(3) NOT NULL, "userId" TEXT NOT NULL, "kind" TEXT NOT NULL,
 "text" TEXT NOT NULL, "link" TEXT, "read" BOOLEAN NOT NULL DEFAULT false, "dedupeKey" TEXT,
 CONSTRAINT "Notification_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "Notification_userId_dedupeKey_key" ON "Notification"("userId", "dedupeKey");
CREATE INDEX "Notification_userId_read_createdAt_idx" ON "Notification"("userId", "read", "createdAt");
CREATE TABLE "Favorite" (
 "id" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "userId" TEXT NOT NULL, "machineId" TEXT NOT NULL,
 CONSTRAINT "Favorite_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "Favorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 CONSTRAINT "Favorite_machineId_fkey" FOREIGN KEY ("machineId") REFERENCES "Machine"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "Favorite_userId_machineId_key" ON "Favorite"("userId", "machineId");
CREATE INDEX "Favorite_machineId_idx" ON "Favorite"("machineId");
