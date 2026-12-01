-- AlterEnum
ALTER TYPE "ProductType" ADD VALUE 'SIGNAL';

-- CreateEnum
CREATE TYPE "SignalCategory" AS ENUM ('GOLD_SCALPING', 'SWING_FOREX', 'PROPFIRM_SAFE', 'CRYPTO_INDEX', 'DAY_TRADING');

-- CreateEnum
CREATE TYPE "SignalRisk" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "SignalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN "signalId" TEXT;

-- AlterTable
ALTER TABLE "License" ADD COLUMN "signalId" TEXT;

-- AlterTable
ALTER TABLE "Review" ADD COLUMN "signalId" TEXT;

-- CreateTable
CREATE TABLE "Signal" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "shortDesc" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "platform" "Platform" NOT NULL DEFAULT 'MT5',
    "version" TEXT NOT NULL DEFAULT '1.0.0',
    "fileKey" TEXT NOT NULL DEFAULT 'signals/copier/oceanea_signal_copier.ex5',
    "demoFileKey" TEXT,
    "thumbnailUrl" TEXT,
    "category" "SignalCategory" NOT NULL DEFAULT 'GOLD_SCALPING',
    "growthPercent" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "monthlyAvg" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "maxDrawdown" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "winRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "profitFactor" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "subscribers" INTEGER NOT NULL DEFAULT 0,
    "weeksActive" INTEGER NOT NULL DEFAULT 1,
    "riskLevel" "SignalRisk" NOT NULL DEFAULT 'LOW',
    "brokerServer" TEXT NOT NULL DEFAULT 'Exness-MT5Real',
    "minDeposit" DOUBLE PRECISION NOT NULL DEFAULT 200,
    "status" "SignalStatus" NOT NULL DEFAULT 'APPROVED',
    "sellerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Signal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Signal_slug_key" ON "Signal"("slug");

-- CreateIndex
CREATE INDEX "Signal_status_platform_category_idx" ON "Signal"("status", "platform", "category");

-- CreateIndex
CREATE INDEX "Signal_sellerId_idx" ON "Signal"("sellerId");

-- CreateIndex
CREATE UNIQUE INDEX "Review_userId_signalId_key" ON "Review"("userId", "signalId");

-- AddForeignKey
ALTER TABLE "Signal" ADD CONSTRAINT "Signal_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_signalId_fkey" FOREIGN KEY ("signalId") REFERENCES "Signal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "License" ADD CONSTRAINT "License_signalId_fkey" FOREIGN KEY ("signalId") REFERENCES "Signal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_signalId_fkey" FOREIGN KEY ("signalId") REFERENCES "Signal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
