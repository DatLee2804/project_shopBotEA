-- CreateEnum
CREATE TYPE "ProductPostType" AS ENUM ('GUIDE', 'WHATS_NEW');

-- CreateEnum
CREATE TYPE "CommunityPlatform" AS ENUM ('TELEGRAM', 'ZALO', 'YOUTUBE', 'TIKTOK', 'FACEBOOK', 'OTHER');

-- AlterTable
ALTER TABLE "Bot" ADD COLUMN "verifyUrl" TEXT;

-- AlterTable
ALTER TABLE "Indicator" ADD COLUMN "verifyUrl" TEXT;

-- AlterTable
ALTER TABLE "Signal" ADD COLUMN "verifyUrl" TEXT;

-- CreateTable
CREATE TABLE "ProductPost" (
    "id" TEXT NOT NULL,
    "productType" "ProductType" NOT NULL,
    "botId" TEXT,
    "indicatorId" TEXT,
    "signalId" TEXT,
    "postType" "ProductPostType" NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "version" TEXT,
    "authorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductPost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityLink" (
    "id" TEXT NOT NULL,
    "platform" "CommunityPlatform" NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "badge" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommunityLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProductPost_productType_postType_idx" ON "ProductPost"("productType", "postType");

-- CreateIndex
CREATE INDEX "ProductPost_botId_idx" ON "ProductPost"("botId");

-- CreateIndex
CREATE INDEX "ProductPost_indicatorId_idx" ON "ProductPost"("indicatorId");

-- CreateIndex
CREATE INDEX "ProductPost_signalId_idx" ON "ProductPost"("signalId");
