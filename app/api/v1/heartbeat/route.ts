//THIS FEATURE IS NOT IMPLEMENTED YET. IT IS A PLACEHOLDER FOR FUTURE DEVELOPMENT. DO NOT USE IN PRODUCTION.

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function POST(req: NextRequest) {
  const { impressionId, userId } = await req.json(); // userId should come from auth, not body — see note below

  if (!impressionId || !userId) {
    return NextResponse.json({ error: 'impressionId and userId required' }, { status: 400 });
  }

  const impression = await prisma.adImpression.findUnique({
    where: { id: impressionId },
  });

  if (!impression || impression.userId !== userId) {
    return NextResponse.json({ error: 'Impression not found' }, { status: 404 });
  }

  if (impression.status !== 'STARTED') {
    return NextResponse.json({ error: 'Impression already finalized' }, { status: 409 });
  }

  const now = new Date();

  // Calculate elapsed time since last heartbeat (or since start, if this is the first one)
  const lastCheckpoint = impression.lastHeartbeatAt ?? impression.startedAt;
  const elapsedSinceLastBeat = (now.getTime() - lastCheckpoint.getTime()) / 1000;

  // Sanity cap: don't let a single heartbeat gap add more than ~5s
  // (protects against a client sending one heartbeat after being backgrounded for a long time)
  const validElapsed = Math.min(elapsedSinceLastBeat, 5);

  await prisma.adImpression.update({
    where: { id: impressionId },
    data: {
      lastHeartbeatAt: now,
      watchedSeconds: { increment: Math.max(validElapsed, 0) },
    },
  });

  return NextResponse.json({ ok: true });
}