CREATE TABLE "MediaCleanupJob" (
    "id" TEXT NOT NULL,
    "bucket" TEXT NOT NULL DEFAULT 'media',
    "storagePath" TEXT NOT NULL,
    "mediaId" TEXT,
    "reason" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "MediaCleanupJob_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "MediaCleanupJob_bucket_storagePath_key" ON "MediaCleanupJob"("bucket", "storagePath");
CREATE INDEX "MediaCleanupJob_nextAttemptAt_idx" ON "MediaCleanupJob"("nextAttemptAt");
