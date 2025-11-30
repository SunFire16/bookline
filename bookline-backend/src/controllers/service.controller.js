import { q } from "../utils/db.js";
import { getPagination } from "../utils/pagination.js";
import { serviceCreateSchema, serviceUpdateSchema } from "../validators/service.schema.js";

export const createService = async (req, res) => {
  const parse = serviceCreateSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const { business_id, name, price, duration_min, description, active, is_practice, practice_partner } = parse.data;

  // dueños sólo pueden crear en su negocio
  if (req.user?.role === "owner") {
    const [own] = await q("SELECT 1 FROM businesses WHERE id=? AND owner_user_id=?", [business_id, req.user.id]);
    if (!own) return res.status(403).json({ error: "No eres dueño de este negocio" });
  }

  const sql = `INSERT INTO services (business_id,name,price,duration_min,description,active,is_practice,practice_partner)
               VALUES (?,?,?,?,?,?,?,?)`;
  const result = await q(sql, [business_id, name, price, duration_min, description || null, active ? 1 : 0, is_practice ? 1 : 0, practice_partner || null]);
  const [row] = await q("SELECT * FROM services WHERE id=?", [result.insertId]);
  res.status(201).json(row);
};

export const listServices = async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const { business_id, active, practice_only } = req.query;

  let where = "WHERE 1=1";
  const params = [];
  if (business_id) { where += " AND business_id=?"; params.push(Number(business_id)); }
  if (active === "true") where += " AND active=1";
  if (practice_only === "true") where += " AND is_practice=1";

  const rows = await q(`SELECT * FROM services ${where} ORDER BY name ASC LIMIT ? OFFSET ?`, [...params, limit, offset]);
  const [{ total }] = await q(`SELECT COUNT(*) AS total FROM services ${where}`, params);
  res.json({ page, limit, total, data: rows });
};

export const updateService = async (req, res) => {
  const { id } = req.params;
  const parse = serviceUpdateSchema.safeParse({ ...req.body, business_id: undefined }); // business_id no se actualiza aquí
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  // seguridad owner
  if (req.user?.role === "owner") {
    const [own] = await q("SELECT 1 FROM services s JOIN businesses b ON b.id=s.business_id WHERE s.id=? AND b.owner_user_id=?", [id, req.user.id]);
    if (!own) return res.status(403).json({ error: "No eres dueño de este recurso" });
  }

  const fields = [];
  const params = [];
  Object.entries(parse.data).forEach(([k, v]) => { fields.push(`${k}=?`); params.push(
    typeof v === "boolean" ? (v ? 1 : 0) : v
  ); });
  if (!fields.length) return res.json({ updated: false });
  params.push(id);

  await q(`UPDATE services SET ${fields.join(", ")} WHERE id=?`, params);
  const [row] = await q("SELECT * FROM services WHERE id=?", [id]);
  res.json(row);
};

export const deleteService = async (req, res) => {
  const { id } = req.params;
  if (req.user?.role === "owner") {
    const [own] = await q("SELECT 1 FROM services s JOIN businesses b ON b.id=s.business_id WHERE s.id=? AND b.owner_user_id=?", [id, req.user.id]);
    if (!own) return res.status(403).json({ error: "No eres dueño de este recurso" });
  }
  await q("DELETE FROM services WHERE id=?", [id]);
  res.json({ deleted: true });
};
