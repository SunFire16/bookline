import { z } from "zod";

export const scheduleCreateSchema = z.object({
  business_id: z.coerce.number(),
  employee_id: z.coerce.number().nullable().optional(),
  weekday: z.coerce.number().min(0).max(6),
  start_time: z.string().regex(/^\d{2}:\d{2}:\d{2}$/),
  end_time: z.string().regex(/^\d{2}:\d{2}:\d{2}$/)
});
export const scheduleUpdateSchema = scheduleCreateSchema.partial();
