import { ApiError } from "@/lib/api/errors";
import {
  createAd,
  createImpression,
  deleteAd,
  findEligibleAd,
  getAdById,
  listAds,
  updateAd,
} from "@/repositories/v2/ads.repository";
import type {
  AdCreateInput,
  AdListQuery,
  AdUpdateInput,
  DeliveryRequest,
  ImpressionCreateInput,
} from "@/schemas/v2/ads";

export async function listAdsService(query: AdListQuery) {
  return listAds(query);
}

export async function getAdService(id: string) {
  const ad = await getAdById(id);

  if (!ad) {
    throw new ApiError("NOT_FOUND", "Ad not found.", 404);
  }

  return ad;
}

export function createAdService(input: AdCreateInput) {
  return createAd(input);
}

export async function updateAdService(id: string, input: AdUpdateInput) {
  await getAdService(id);
  return updateAd(id, input);
}

export async function deleteAdService(id: string) {
  const ad = await getAdService(id);

  if (ad._count.impressions > 0) {
    return updateAd(id, { isActive: false });
  }

  return deleteAd(id);
}

export async function deliverAdService(input: DeliveryRequest) {
  const eligibleAds = await findEligibleAd({ category: input.category });
  const ad = eligibleAds.find(
    (candidate) =>
      candidate.maxImpressions === null ||
      candidate.currentImpressions < candidate.maxImpressions,
  );

  if (!ad) {
    return {
      ad: null,
      message: "No eligible ad is available.",
    };
  }

  return {
    ad,
    tracking: {
      impressionUrl: "/api/v2/plugin/events/impression",
    },
  };
}

export async function recordImpressionService(input: ImpressionCreateInput) {
  await getAdService(input.adId);
  return createImpression(input);
}
