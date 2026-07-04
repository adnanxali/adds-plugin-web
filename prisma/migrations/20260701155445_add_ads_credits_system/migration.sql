-- CreateEnum
CREATE TYPE "AdCreativeType" AS ENUM ('VIDEO', 'IMAGE', 'HTML5');

-- CreateEnum
CREATE TYPE "ImpressionStatus" AS ENUM ('STARTED', 'COMPLETED', 'ABANDONED', 'FRAUD_FLAGGED');

-- CreateEnum
CREATE TYPE "CreditTxType" AS ENUM ('EARNED_AD', 'SPENT', 'ADJUSTMENT');

-- CreateTable
CREATE TABLE "Ad" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "advertiserName" TEXT NOT NULL,
    "creativeType" "AdCreativeType" NOT NULL,
    "creativeUrl" TEXT NOT NULL,
    "targetUrl" TEXT,
    "durationSeconds" INTEGER NOT NULL,
    "creditReward" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "maxImpressions" INTEGER,
    "maxImpressionsPerUser" INTEGER,
    "currentImpressions" INTEGER NOT NULL DEFAULT 0,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "category" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Ad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdImpression" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "adId" TEXT NOT NULL,
    "status" "ImpressionStatus" NOT NULL DEFAULT 'STARTED',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "lastHeartbeatAt" TIMESTAMP(3),
    "watchedSeconds" INTEGER NOT NULL DEFAULT 0,
    "creditsEarned" INTEGER NOT NULL DEFAULT 0,
    "ipAddress" TEXT,
    "sessionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdImpression_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CreditTransaction" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "CreditTxType" NOT NULL,
    "amount" INTEGER NOT NULL,
    "balanceAfter" INTEGER NOT NULL,
    "relatedImpressionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CreditTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserCredits" (
    "userId" TEXT NOT NULL,
    "balance" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserCredits_pkey" PRIMARY KEY ("userId")
);

-- CreateIndex
CREATE INDEX "Ad_isActive_startDate_endDate_idx" ON "Ad"("isActive", "startDate", "endDate");

-- CreateIndex
CREATE INDEX "AdImpression_userId_adId_idx" ON "AdImpression"("userId", "adId");

-- CreateIndex
CREATE INDEX "AdImpression_userId_status_idx" ON "AdImpression"("userId", "status");

-- CreateIndex
CREATE INDEX "CreditTransaction_userId_createdAt_idx" ON "CreditTransaction"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "AdImpression" ADD CONSTRAINT "AdImpression_adId_fkey" FOREIGN KEY ("adId") REFERENCES "Ad"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
