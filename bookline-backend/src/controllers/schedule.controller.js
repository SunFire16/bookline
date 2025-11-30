import { q } from "../utils/db.js";
import { scheduleCreateSchema, scheduleUpdateSchema } from "../validators/schedule.schema.js";

export const createSchedule = async (req, res) => {
  const parse = scheduleCreateSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const { business_id, employee_id = null, weekday, start_time, end_time } = parse.data;

  if (req.user?.role === "owner") {
    const [own] = await q("SELECT 1 FROM businesses WHERE id=? AND owner_user_id=?", [business_id, req.user.id]);
    if (!own) return res.status(403).json({ error: "No eres dueño de este negocio" });
  }

  const result = await q(
    "INSERT INTO schedules (business_id, employee_id, weekday, start_time, end_time) VALUES (?,?,?,?,?)",
    [business_id, employee_id, weekday, start_time, end_time]
  );
  const [row] = await q("SELECT * FROM schedules WHERE id=?", [result.insertId]);
  res.status(201).json(row);
};

export const listSchedules = async (req, res) => {
  const { business_id, employee_id } = req.query;
  if (!business_id) return res.status(400).json({ error: "business_id requerido" });
  const params = [Number(business_id)];
  let where = "WHERE business_id=?";
  if (employee_id) { where += " AND employee_id=?"; params.push(Number(employee_id)); }
  const rows = await q(`SELECT * FROM schedules ${where} ORDER BY weekday, start_time`, params);
  res.json(rows);
};

export const updateSchedule = async (req, res) => {
  const { id } = req.params;
  const parse = scheduleUpdateSchema.safeParse({ ...req.body, business_id: undefined });
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  if (req.user?.role === "owner") {
    const [own] = await q("SELECT 1 FROM schedules s JOIN businesses b ON b.id=s.business_id WHERE s.id=? AND b.owner_user_id=?", [id, req.user.id]);
    if (!own) return res.status(403).json({ error: "No eres dueño de este recurso" });
  }

  const fields = [];
  const params = [];
  Object.entries(parse.data).forEach(([k, v]) => { fields.push(`${k}=?`); params.push(v); });
  if (!fields.length) return res.json({ updated: false });
  params.push(id);

  await q(`UPDATE schedules SET ${fields.join(", ")} WHERE id=?`, params);
  const [row] = await q("SELECT * FROM schedules WHERE id=?", [id]);
  res.json(row);
};

export const deleteSchedule = async (req, res) => {
  const { id } = req.params;
  if (req.user?.role === "owner") {
    const [own] = await q("SELECT 1 FROM schedules s JOIN businesses b ON b.id=s.business_id WHERE s.id=? AND b.owner_user_id=?", [id, req.user.id]);
    if (!own) return res.status(403).json({ error: "No eres dueño de este recurso" });
  }
  await q("DELETE FROM schedules WHERE id=?", [id]);
  res.json({ deleted: true });
};
