import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function POST(req: NextRequest) {
  const { impressionId, userId } = await req.json();

  if (!impressionId || !userId) {
    return NextResponse.json({ error: 'impressionId and userId required' }, { status: 400 });
  }

  const impression = await prisma.adImpression.findUnique({
    where: { id: impressionId },
    include: { ad: true },
  });

  if (!impression || impression.userId !== userId) {
    return NextResponse.json({ error: 'Impression not found' }, { status: 404 });
  }

  if (impression.status !== 'STARTED') {
    return NextResponse.json({ error: 'Impression already finalized' }, { status: 409 });
  }

  const now = new Date();
  const wallClockElapsed = (now.getTime() - impression.startedAt.getTime()) / 1000;
  const requiredDuration = impression.ad.durationSeconds;

  const wallClockOk = wallClockElapsed >= requiredDuration - 1; // 1s tolerance

  if (!wallClockOk) {
    await prisma.adImpression.update({
      where: { id: impressionId },
      data: { status: 'FRAUD_FLAGGED' },
    });
    return NextResponse.json({ error: 'Ad watch could not be verified' }, { status: 400 });
  }

  try {
    // Atomic transaction: finalize impression, credit user, update ad counter
    const result = await prisma.$transaction(async (tx) => {
      // Atomically claim this impression — only succeeds if it's still STARTED
      const claimed = await tx.adImpression.updateMany({
        where: { id: impressionId, status: 'STARTED' },
        data: {
          status: 'COMPLETED',
          completedAt: now,
          creditsEarned: impression.ad.creditReward,
        },
      });

      if (claimed.count === 0) {
        // Someone else already completed this impression — bail out, no double credit
        throw new Error('IMPRESSION_ALREADY_COMPLETED');
      }

      const userCredits = await tx.userCredits.upsert({
        where: { userId },
        create: { userId, balance: impression.ad.creditReward },
        update: { balance: { increment: impression.ad.creditReward } },
      });

      await tx.creditTransaction.create({
        data: {
          userId,
          type: 'EARNED_AD',
          amount: impression.ad.creditReward,
          balanceAfter: userCredits.balance,
          relatedImpressionId: impressionId,
        },
      });

      await tx.ad.update({
        where: { id: impression.adId },
        data: { currentImpressions: { increment: 1 } },
      });

      return { creditsEarned: impression.ad.creditReward, newBalance: userCredits.balance };
    });

    return NextResponse.json(result);
  } catch (err: any) {
    if (err.message === 'IMPRESSION_ALREADY_COMPLETED') {
      return NextResponse.json({ error: 'Ad already completed' }, { status: 409 });
    }
    throw err; // let genuine unexpected errors surface as 500s
  }
}