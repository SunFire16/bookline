import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { q } from "../utils/db.js";

const router = express.Router();

/**
 * Helpers
 */

async function getBusinessByIdAndOwner(businessId, ownerId) {
  const rows = await q(
    "SELECT * FROM businesses WHERE id = ? AND owner_user_id = ? LIMIT 1",
    [businessId, ownerId]
  );
  return rows[0] || null;
}

/**
 * RUTAS PARA DUEÑOS (owner / admin)
 */

// ✅ Primer negocio del dueño (para llenar "Mi Negocio" automático)
router.get("/me", requireAuth, async (req, res) => {
  try {
    const ownerId = req.user.id;

    const rows = await q(
      "SELECT * FROM businesses WHERE owner_user_id = ? ORDER BY id ASC LIMIT 1",
      [ownerId]
    );

    if (!rows.length) {
      return res.json({ exists: false, business: null });
    }

    return res.json({ exists: true, business: rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Error al obtener el negocio" });
  }
});

// ✅ Todos los negocios del dueño (para selector)
router.get("/mine", requireAuth, async (req, res) => {
  try {
    const ownerId = req.user.id;

    const rows = await q(
      "SELECT * FROM businesses WHERE owner_user_id = ? ORDER BY id ASC",
      [ownerId]
    );

    return res.json({ items: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Error al obtener negocios" });
  }
});

// ✅ Un negocio específico del dueño (seguro)
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const ownerId = req.user.id;
    const businessId = Number(req.params.id);

    const business = await getBusinessByIdAndOwner(businessId, ownerId);
    if (!business) {
      return res.status(404).json({ error: "Negocio no encontrado" });
    }

    return res.json(business);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Error al obtener el negocio" });
  }
});

// ✅ Crear negocio (owner/admin) — el owner viene del token
router.post(
  "/",
  requireAuth,
  requireRole("owner", "admin"),
  async (req, res) => {
    try {
      const ownerId = req.user.id;
      const {
        name,
        type,
        phone,
        address,
        lat,
        lng,
        plan,
        parent_business_id,
      } = req.body;

      const result = await q(
        `INSERT INTO businesses 
          (owner_user_id, name, type, phone, address, lat, lng, plan, parent_business_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ownerId,
          name,
          type,
          phone || null,
          address || null,
          lat ?? null,
          lng ?? null,
          plan || null,
          parent_business_id || null,
        ]
      );

      const insertedId = result.insertId;

      const rows = await q(
        "SELECT * FROM businesses WHERE id = ?",
        [insertedId]
      );

      return res.status(201).json(rows[0]);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Error al crear negocio" });
    }
  }
);

// ✅ Actualizar negocio (solo si es del dueño)
router.put(
  "/:id",
  requireAuth,
  requireRole("owner", "admin"),
  async (req, res) => {
    try {
      const ownerId = req.user.id;
      const businessId = Number(req.params.id);
      const { name, type, phone, address, lat, lng, plan } = req.body;

      const exists = await getBusinessByIdAndOwner(businessId, ownerId);
      if (!exists) {
        return res.status(404).json({ error: "Negocio no encontrado" });
      }

      await q(
        `UPDATE businesses
         SET name = ?, type = ?, phone = ?, address = ?, lat = ?, lng = ?, plan = ?
         WHERE id = ?`,
        [
          name,
          type,
          phone || null,
          address || null,
          lat ?? null,
          lng ?? null,
          plan || null,
          businessId,
        ]
      );

      const rows = await q(
        "SELECT * FROM businesses WHERE id = ?",
        [businessId]
      );

      return res.json(rows[0]);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Error al actualizar negocio" });
    }
  }
);

// ✅ Borrar negocio (solo admin global)
router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  async (req, res) => {
    try {
      const businessId = Number(req.params.id);

      await q("DELETE FROM businesses WHERE id = ?", [businessId]);

      return res.json({ ok: true });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Error al eliminar negocio" });
    }
  }
);

export default router;
