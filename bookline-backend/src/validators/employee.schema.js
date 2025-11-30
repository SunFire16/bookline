import { z } from "zod";

export const employeeCreateSchema = z.object({
  business_id: z.coerce.number(),
  name: z.string().min(2),
  specialty: z.string().max(100).optional(),
  email: z.string().email().optional(),
  phone: z.string().max(30).optional(),
  active: z.coerce.boolean().default(true)
});
export const employeeUpdateSchema = employeeCreateSchema.partial();
