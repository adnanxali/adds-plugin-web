import { z } from "zod";
import { adCreativeTypeSchema, impressionStatusSchema } from "./plugin";

const optionalDateSchema = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? new Date(value) : null))
  .refine((value) => value === null || !Number.isNaN(value.getTime()), "Invalid date.");

const adBaseSchema = z.object({
  title: z.string().trim().min(2).max(120),
  advertiserName: z.string().trim().min(2).max(120),
  creativeType: adCreativeTypeSchema,
  creativeUrl: z.string().trim().url(),
  targetUrl: z.string().trim().url().optional().or(z.literal("")),
  durationSeconds: z.coerce.number().int().min(1).max(600),
  creditReward: z.coerce.number().int().min(0).max(100000),
  isActive: z.coerce.boolean().default(true),
  startDate: optionalDateSchema,
  endDate: optionalDateSchema,
  maxImpressions: z.coerce.number().int().min(1).optional().nullable(),
  maxImpressionsPerUser: z.coerce.number().int().min(1).optional().nullable(),
  priority: z.coerce.number().int().min(0).max(1000).default(0),
  category: z.string().trim().max(80).optional().or(z.literal("")),
});

export const adCreateSchema = adBaseSchema
  .refine((value) => !value.startDate || !value.endDate || value.startDate <= value.endDate, {
    message: "Start date must be before end date.",
    path: ["startDate"],
  });

export const adUpdateSchema = adBaseSchema.partial().refine(
  (value) => !value.startDate || !value.endDate || value.startDate <= value.endDate,
  {
    message: "Start date must be before end date.",
    path: ["startDate"],
  },
);

export const adListQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  activeOnly: z.coerce.boolean().optional(),
  creativeType: adCreativeTypeSchema.optional(),
});

export const deliveryRequestSchema = z.object({
  userId: z.string().min(1).max(200).default("anonymous-viewer"),
  category: z.string().trim().min(1).max(80).optional(),
});

export const impressionCreateSchema = z.object({
  userId: z.string().min(1).max(200),
  adId: z.string().min(1),
  sessionId: z.string().min(1).max(200).optional(),
  watchedSeconds: z.coerce.number().int().min(0).default(0),
  status: impressionStatusSchema.default("STARTED"),
});

export type AdCreateInput = z.infer<typeof adCreateSchema>;
export type AdUpdateInput = z.infer<typeof adUpdateSchema>;
export type AdListQuery = z.infer<typeof adListQuerySchema>;
export type DeliveryRequest = z.infer<typeof deliveryRequestSchema>;
export type ImpressionCreateInput = z.infer<typeof impressionCreateSchema>;
