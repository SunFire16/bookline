import { z } from "zod";

export const serviceCreateSchema = z.object({
  business_id: z.coerce.number(),
  name: z.string().min(2),
  price: z.coerce.number().min(0),
  duration_min: z.coerce.number().min(5),
  description: z.string().max(250).optional(),
  active: z.coerce.boolean().default(true),
  is_practice: z.coerce.boolean().default(false),
  practice_partner: z.string().max(120).optional()
});
export const serviceUpdateSchema = serviceCreateSchema.partial();
