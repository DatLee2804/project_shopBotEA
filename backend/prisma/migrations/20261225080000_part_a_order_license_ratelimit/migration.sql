-- CreateEnum
CREATE TYPE "LicensePlan" AS ENUM ('MONTHLY_1', 'MONTHLY_3', 'YEARLY_1', 'LIFETIME');

-- AlterTable Order
ALTER TABLE "Order" ADD COLUMN "plan" "LicensePlan" NOT NULL DEFAULT 'LIFETIME',
ADD COLUMN "durationMonths" INTEGER;

-- AlterTable License
ALTER TABLE "License" ADD COLUMN "orderId" TEXT,
ADD COLUMN "lastResetMonth" TEXT;

-- CreateTable RateLimitBucket
CREATE TABLE "RateLimitBucket" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "windowStart" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RateLimitBucket_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "License_orderId_key" ON "License"("orderId");

-- CreateIndex
CREATE INDEX "RateLimitBucket_expiresAt_idx" ON "RateLimitBucket"("expiresAt");

-- AddForeignKey
ALTER TABLE "License" ADD CONSTRAINT "License_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;
