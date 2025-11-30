export const ping = async (req, res) => {
  return res.json({ ok: true, message: "Negocios (Bookline) funcionando 🏪" });
};

import { q } from "../utils/db.js";
import { getPagination } from "../utils/pagination.js";
import { businessCreateSchema, businessUpdateSchema } from "../validators/business.schema.js";

// Crear negocio (solo owner/admin)
export const createBusiness = async (req, res) => {
  const parse = businessCreateSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const owner_id = req.user?.id || null; // requireRole en ruta asegura que hay owner/staff/admin
  const { name, type, phone, address, lat, lng, plan } = parse.data;
  const sql = `INSERT INTO businesses (name,type,phone,address,lat,lng,owner_user_id,plan)
               VALUES (?,?,?,?,?,?,?,?)`;
  const result = await q(sql, [name, type, phone || null, address || null, lat || null, lng || null, owner_id, plan]);
  const [row] = await q("SELECT * FROM businesses WHERE id=?", [result.insertId]);
  res.status(201).json(row);
};

// Obtener negocios (listado, filtros, geolocalización, paginación)
export const listBusinesses = async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const { type, q: query, practice_only, lat, lng, radius_km } = req.query;

  // base
  let where = "WHERE 1=1";
  const params = [];

  if (type) { where += " AND type=?"; params.push(type); }
  if (query) { where += " AND name LIKE ?"; params.push(`%${query}%`); }
  if (practice_only === "true") {
    // negocios que tengan al menos 1 servicio práctica activo
    where += " AND EXISTS (SELECT 1 FROM services s WHERE s.business_id=b.id AND s.active=1 AND s.is_practice=1)";
  }

  // Geolocalización con Haversine (si envías lat/lng/radius_km)
  let geoSelect = "";
  if (lat && lng && radius_km) {
    geoSelect = `, (6371 * ACOS(
                  COS(RADIANS(?)) * COS(RADIANS(b.lat)) *
                  COS(RADIANS(b.lng) - RADIANS(?)) +
                  SIN(RADIANS(?)) * SIN(RADIANS(b.lat))
                )) AS distance_km`;
    params.unshift(Number(lat), Number(lng), Number(lat)); // se insertan al inicio
    where += " AND b.lat IS NOT NULL AND b.lng IS NOT NULL";
  }

  const rows = await q(`
    SELECT b.* ${geoSelect || ""}
    FROM businesses b
    ${where}
    ${geoSelect ? "HAVING distance_km <= ?" : ""}
    ORDER BY ${geoSelect ? "distance_km ASC," : ""} b.created_at DESC
    LIMIT ? OFFSET ?
  `, geoSelect ? [...params, Number(radius_km), limit, offset] : [...params, limit, offset]);

  const [{ total }] = await q(`SELECT COUNT(*) AS total FROM businesses b ${where}`, params.slice(geoSelect ? 3 : 0));
  res.json({ page, limit, total, data: rows });
};

export const getBusiness = async (req, res) => {
  const { id } = req.params;
  const [row] = await q("SELECT * FROM businesses WHERE id=?", [id]);
  if (!row) return res.status(404).json({ error: "No encontrado" });
  res.json(row);
};

// Actualizar (owner del negocio o admin)
export const updateBusiness = async (req, res) => {
  const { id } = req.params;
  const parse = businessUpdateSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  // Seguridad: si es owner, que sea dueño del negocio
  if (req.user?.role === "owner") {
    const [own] = await q("SELECT 1 FROM businesses WHERE id=? AND owner_user_id=?", [id, req.user.id]);
    if (!own) return res.status(403).json({ error: "No eres dueño de este negocio" });
  }

  const fields = [];
  const params = [];
  Object.entries(parse.data).forEach(([k, v]) => { fields.push(`${k}=?`); params.push(v); });
  if (!fields.length) return res.json({ updated: false });

  params.push(id);
  await q(`UPDATE businesses SET ${fields.join(", ")} WHERE id=?`, params);
  const [row] = await q("SELECT * FROM businesses WHERE id=?", [id]);
  res.json(row);
};

// (Opcional) Borrado lógico
export const deleteBusiness = async (req, res) => {
  const { id } = req.params;
  // si quieres soft delete añade columna deleted_at y cambia a UPDATE
  await q("DELETE FROM businesses WHERE id=?", [id]);
  res.json({ deleted: true });
};
