import db from "../config/db_mysql.js";
import dayjs from "dayjs";
import { z } from "zod";

const createSchema = z.object({
  business_id: z.coerce.number(),
  service_id: z.coerce.number(),
  employee_id: z.coerce.number(),
  starts_at: z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)
});

function q(sql, p=[]){return new Promise((res,rej)=>db.query(sql,p,(e,r)=>e?rej(e):res(r)));}

export const createAppointment = async (req, res) => {
  const parse = createSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const { business_id, service_id, employee_id, starts_at } = parse.data;

  // duración del servicio
  const [srv] = await q("SELECT duration_min FROM services WHERE id=? AND business_id=? AND active=1", [service_id, business_id]);
  if (!srv) return res.status(400).json({ error: "Servicio no válido" });

  const start = dayjs(starts_at);
  const end   = start.add(srv.duration_min, "minute").format("YYYY-MM-DD HH:mm:ss");

  // evitar solapes
  const overlap = await q(
    "SELECT id FROM appointments WHERE business_id=? AND employee_id=? AND status IN ('pending','confirmed') AND NOT(ends_at<=? OR starts_at>=?) LIMIT 1",
    [business_id, employee_id, starts_at, end]
  );
  if (overlap.length) return res.status(409).json({ error: "Horario ocupado" });

  // crear cita (status pending por defecto)
  const userId = req.user?.id || 1; // en MVP puedes reemplazar por req.user.id (requireAuth)
  const sql = "INSERT INTO appointments (business_id, service_id, employee_id, user_id, starts_at, ends_at, status) VALUES (?,?,?,?,?,?, 'pending')";
  const result = await q(sql, [business_id, service_id, employee_id, userId, starts_at, end]);

  res.status(201).json({ id: result.insertId, starts_at, ends_at: end, status: "pending" });
};

export const updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // confirmed|cancelled|completed
  if (!["confirmed","cancelled","completed"].includes(status)) return res.status(400).json({ error: "Estado inválido" });
  await q("UPDATE appointments SET status=? WHERE id=?", [status, id]);
  res.json({ id, status });
};
