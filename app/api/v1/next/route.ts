//THIS FEATURE IS NOT IMPLEMENTED YET. IT IS A PLACEHOLDER FOR FUTURE DEVELOPMENT. DO NOT USE IN PRODUCTION.

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function POST(req: NextRequest) {
  const { userId } = await req.json(); //TODO:replace with real auth extraction (Supabase session) later

  if (!userId) {
    return NextResponse.json({ error: 'userId required' }, { status: 400 });
  }

  const now = new Date();

  // 1. Fetch all active, in-window ads
  const candidateAds = await prisma.ad.findMany({
    where: {
      isActive: true,
      OR: [{ startDate: null }, { startDate: { lte: now } }],
      AND: [
        { OR: [{ endDate: null }, { endDate: { gte: now } }] },
      ],
    },
  });

  if (candidateAds.length === 0) {
    return NextResponse.json({ error: 'No ads available' }, { status: 404 });
  }

  // 2. Filter by global cap + per-user cap
  const eligibleAds = [];
  for (const ad of candidateAds) {
    if (ad.maxImpressions != null && ad.currentImpressions >= ad.maxImpressions) {
      continue; // global cap hit
    }

    //This feature can be removed if we want to allow users to see ads even after hitting their personal cap, but for now we will enforce it.   
    if (ad.maxImpressionsPerUser != null) {
      const userImpressionCount = await prisma.adImpression.count({
        where: {
          userId,
          adId: ad.id,
          status: { in: ['STARTED', 'COMPLETED'] }, // count attempts + completions, not abandons
        },
      });
      if (userImpressionCount >= ad.maxImpressionsPerUser) {
        continue; // per-user cap hit
      }
    }

    eligibleAds.push(ad);
  }

  if (eligibleAds.length === 0) {
    return NextResponse.json({ error: 'No ads available for this user' }, { status: 404 });
  }

  // 3. Weighted random pick based on priority
  const totalWeight = eligibleAds.reduce((sum, ad) => sum + Math.max(ad.priority, 1), 0);
  let rand = Math.random() * totalWeight;
  let selectedAd = eligibleAds[0];

  for (const ad of eligibleAds) {
    rand -= Math.max(ad.priority, 1);
    if (rand <= 0) {
      selectedAd = ad;
      break;
    }
  }

  // 4. Create the impression record
  const impression = await prisma.adImpression.create({
    data: {
      userId,
      adId: selectedAd.id,
      status: 'STARTED',
    },
  });

  return NextResponse.json({
    impressionId: impression.id,
    ad: {
      id: selectedAd.id,
      title: selectedAd.title,
      creativeType: selectedAd.creativeType,
      creativeUrl: selectedAd.creativeUrl,
      targetUrl: selectedAd.targetUrl,
      durationSeconds: selectedAd.durationSeconds,
    },
  });
}