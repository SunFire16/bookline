import { q } from "../utils/db.js";
import { getPagination } from "../utils/pagination.js";
import { employeeCreateSchema, employeeUpdateSchema } from "../validators/employee.schema.js";

export const createEmployee = async (req, res) => {
  const parse = employeeCreateSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const { business_id, name, specialty, email, phone, active } = parse.data;

  if (req.user?.role === "owner") {
    const [own] = await q("SELECT 1 FROM businesses WHERE id=? AND owner_user_id=?", [business_id, req.user.id]);
    if (!own) return res.status(403).json({ error: "No eres dueño de este negocio" });
  }

  const result = await q(
    "INSERT INTO employees (business_id,name,specialty,email,phone,active) VALUES (?,?,?,?,?,?)",
    [business_id, name, specialty || null, email || null, phone || null, active ? 1 : 0]
  );
  const [row] = await q("SELECT * FROM employees WHERE id=?", [result.insertId]);
  res.status(201).json(row);
};

export const listEmployees = async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const { business_id, active } = req.query;

  let where = "WHERE 1=1";
  const params = [];
  if (business_id) { where += " AND business_id=?"; params.push(Number(business_id)); }
  if (active === "true") where += " AND active=1";

  const rows = await q(`SELECT * FROM employees ${where} ORDER BY name ASC LIMIT ? OFFSET ?`, [...params, limit, offset]);
  const [{ total }] = await q(`SELECT COUNT(*) AS total FROM employees ${where}`, params);
  res.json({ page, limit, total, data: rows });
};

export const updateEmployee = async (req, res) => {
  const { id } = req.params;
  const parse = employeeUpdateSchema.safeParse({ ...req.body, business_id: undefined });
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  if (req.user?.role === "owner") {
    const [own] = await q("SELECT 1 FROM employees e JOIN businesses b ON b.id=e.business_id WHERE e.id=? AND b.owner_user_id=?", [id, req.user.id]);
    if (!own) return res.status(403).json({ error: "No eres dueño de este recurso" });
  }

  const fields = [];
  const params = [];
  Object.entries(parse.data).forEach(([k, v]) => { fields.push(`${k}=?`); params.push(typeof v === "boolean" ? (v ? 1 : 0) : v); });
  if (!fields.length) return res.json({ updated: false });
  params.push(id);

  await q(`UPDATE employees SET ${fields.join(", ")} WHERE id=?`, params);
  const [row] = await q("SELECT * FROM employees WHERE id=?", [id]);
  res.json(row);
};

export const deleteEmployee = async (req, res) => {
  const { id } = req.params;
  if (req.user?.role === "owner") {
    const [own] = await q("SELECT 1 FROM employees e JOIN businesses b ON b.id=e.business_id WHERE e.id=? AND b.owner_user_id=?", [id, req.user.id]);
    if (!own) return res.status(403).json({ error: "No eres dueño de este recurso" });
  }
  await q("DELETE FROM employees WHERE id=?", [id]);
  res.json({ deleted: true });
};
