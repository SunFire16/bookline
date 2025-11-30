import { getAvailableSlots } from "../services/availability.service.js";
import { z } from "zod";

const qSchema = z.object({
  business_id: z.coerce.number(),
  service_id: z.coerce.number(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  employee_id: z.coerce.number().optional()
});

export const availability = async (req, res) => {
  const parse = qSchema.safeParse(req.query);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });
  try {
    const slots = await getAvailableSlots(parse.data);
    res.json({ slots });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
