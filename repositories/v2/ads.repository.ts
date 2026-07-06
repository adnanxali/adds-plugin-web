import { Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { AdCreateInput, AdListQuery, AdUpdateInput, ImpressionCreateInput } from "@/schemas/v2/ads";

function serializeUrl(value: string | null | undefined) {
  return value ? value : null;
}

function serializeText(value: string | null | undefined) {
  return value ? value : null;
}

export function listAds(query: AdListQuery) {
  const where: Prisma.AdWhereInput = {
    ...(query.activeOnly === undefined ? {} : { isActive: query.activeOnly }),
    ...(query.creativeType ? { creativeType: query.creativeType } : {}),
    ...(query.search
      ? {
          OR: [
            { title: { contains: query.search, mode: "insensitive" } },
            { advertiserName: { contains: query.search, mode: "insensitive" } },
            { category: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return prisma.ad.findMany({
    where,
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  });
}

export function getAdById(id: string) {
  return prisma.ad.findUnique({
    where: { id },
    include: {
      _count: {
        select: { impressions: true },
      },
    },
  });
}

export function createAd(input: AdCreateInput) {
  return prisma.ad.create({
    data: {
      title: input.title,
      advertiserName: input.advertiserName,
      creativeType: input.creativeType,
      creativeUrl: input.creativeUrl,
      targetUrl: serializeUrl(input.targetUrl),
      durationSeconds: input.durationSeconds,
      creditReward: input.creditReward,
      isActive: input.isActive,
      startDate: input.startDate,
      endDate: input.endDate,
      maxImpressions: input.maxImpressions ?? null,
      maxImpressionsPerUser: input.maxImpressionsPerUser ?? null,
      priority: input.priority,
      category: serializeText(input.category),
    },
  });
}

export function updateAd(id: string, input: AdUpdateInput) {
  return prisma.ad.update({
    where: { id },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.advertiserName !== undefined ? { advertiserName: input.advertiserName } : {}),
      ...(input.creativeType !== undefined ? { creativeType: input.creativeType } : {}),
      ...(input.creativeUrl !== undefined ? { creativeUrl: input.creativeUrl } : {}),
      ...(input.targetUrl !== undefined ? { targetUrl: serializeUrl(input.targetUrl) } : {}),
      ...(input.durationSeconds !== undefined ? { durationSeconds: input.durationSeconds } : {}),
      ...(input.creditReward !== undefined ? { creditReward: input.creditReward } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      ...(input.startDate !== undefined ? { startDate: input.startDate } : {}),
      ...(input.endDate !== undefined ? { endDate: input.endDate } : {}),
      ...(input.maxImpressions !== undefined ? { maxImpressions: input.maxImpressions ?? null } : {}),
      ...(input.maxImpressionsPerUser !== undefined
        ? { maxImpressionsPerUser: input.maxImpressionsPerUser ?? null }
        : {}),
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
      ...(input.category !== undefined ? { category: serializeText(input.category) } : {}),
    },
  });
}

export function deleteAd(id: string) {
  return prisma.ad.delete({
    where: { id },
  });
}

export function findEligibleAd(input: { category?: string }) {
  const now = new Date();

  return prisma.ad.findMany({
    where: {
      isActive: true,
      ...(input.category ? { category: input.category } : {}),
      OR: [{ startDate: null }, { startDate: { lte: now } }],
      AND: [{ OR: [{ endDate: null }, { endDate: { gte: now } }] }],
    },
    orderBy: [{ priority: "desc" }, { createdAt: "asc" }],
    take: 25,
  });
}

export function createImpression(input: ImpressionCreateInput) {
  return prisma.$transaction(async (tx) => {
    const ad = await tx.ad.findUniqueOrThrow({
      where: { id: input.adId },
      select: { creditReward: true },
    });
    const creditsEarned = input.status === "COMPLETED" ? ad.creditReward : 0;

    const impression = await tx.adImpression.create({
      data: {
        userId: input.userId,
        adId: input.adId,
        sessionId: input.sessionId,
        watchedSeconds: input.watchedSeconds,
        status: input.status,
        completedAt: input.status === "COMPLETED" ? new Date() : null,
        lastHeartbeatAt: new Date(),
        creditsEarned,
      },
    });

    await tx.ad.update({
      where: { id: input.adId },
      data: {
        currentImpressions: {
          increment: 1,
        },
      },
    });

    if (creditsEarned > 0) {
      const credits = await tx.userCredits.upsert({
        where: { userId: input.userId },
        create: {
          userId: input.userId,
          balance: creditsEarned,
        },
        update: {
          balance: {
            increment: creditsEarned,
          },
        },
      });

      await tx.creditTransaction.create({
        data: {
          userId: input.userId,
          type: "EARNED_AD",
          amount: creditsEarned,
          balanceAfter: credits.balance,
          relatedImpressionId: impression.id,
        },
      });
    }

    return impression;
  });
}
