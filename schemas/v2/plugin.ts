import { z } from "zod";
import { AD_CREATIVE_TYPES, IMPRESSION_STATUSES } from "@/types/v2/status";

export const adCreativeTypeSchema = z.enum(AD_CREATIVE_TYPES);
export const impressionStatusSchema = z.enum(IMPRESSION_STATUSES);

export const centralizedAdQuerySchema = z.object({
  activeOnly: z.coerce.boolean().default(true),
  category: z.string().trim().min(1).max(100).optional(),
});

export const centralizedAdImpressionEventSchema = z.object({
  userId: z.string().min(1).max(200),
  adId: z.string().min(1),
  sessionId: z.string().min(1).max(200).optional(),
  watchedSeconds: z.coerce.number().int().min(0).default(0),
  status: impressionStatusSchema.default("STARTED"),
});
