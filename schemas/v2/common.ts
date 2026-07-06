import { z } from "zod";

export const cuidSchema = z.string().min(1);
export const isoDateTimeSchema = z.string().datetime();
export const optionalUrlSchema = z.string().url().optional().or(z.literal(""));

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const dateRangeQuerySchema = z
  .object({
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
  })
  .refine(
    (value) => !value.startDate || !value.endDate || new Date(value.startDate) <= new Date(value.endDate),
    { message: "startDate must be before endDate", path: ["startDate"] },
  );
