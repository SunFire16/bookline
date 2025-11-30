import { z } from "zod";

export const businessCreateSchema = z.object({
  name: z.string().min(2),
  type: z.enum(["barber","beauty","spa","clinic","tattoo","vet","other"]).default("other"),
  phone: z.string().min(7).max(30).optional(),
  address: z.string().min(3).optional(),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  plan: z.enum(["free","pro"]).default("free")
});

export const businessUpdateSchema = businessCreateSchema.partial();
