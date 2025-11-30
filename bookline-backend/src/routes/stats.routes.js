import express from "express";
import { requireAuth } from "../middleware/auth.js";
import { q } from "../utils/db.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const ownerId = req.user.id;
    const businessId = Number(req.query.business_id) || null;

    let businesses;
    if (businessId) {
      businesses = await q(
        "SELECT id FROM businesses WHERE owner_user_id = ? AND id = ?",
        [ownerId, businessId]
      );
    } else {
      businesses = await q(
        "SELECT id FROM businesses WHERE owner_user_id = ?",
        [ownerId]
      );
    }

    if (!businesses.length) {
      return res.json({
        today: 0,
        last7days: 0,
        employeesActive: 0,
        upcoming: [],
      });
    }

    const ids = businesses.map((b) => b.id);
    const placeholders = ids.map(() => "?").join(",");

    const todayRows = await q(
      `
      SELECT COUNT(*) AS count
      FROM appointments
      WHERE business_id IN (${placeholders})
        AND DATE(starts_at) = CURDATE()
      `,
      ids
    );
    const today = todayRows[0]?.count || 0;

    const last7Rows = await q(
      `
      SELECT COUNT(*) AS count
      FROM appointments
      WHERE business_id IN (${placeholders})
        AND DATE(starts_at) >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
        AND DATE(starts_at) <= CURDATE()
      `,
      ids
    );
    const last7days = last7Rows[0]?.count || 0;

    const empRows = await q(
      `
      SELECT COUNT(*) AS count
      FROM employees
      WHERE business_id IN (${placeholders})
        AND active = 1
      `,
      ids
    );
    const employeesActive = empRows[0]?.count || 0;

    const upcoming = await q(
      `
      SELECT
        id,
        business_id,
        service_id,
        employee_id,
        user_id,
        starts_at,
        ends_at,
        status,
        notes
      FROM appointments
      WHERE business_id IN (${placeholders})
        AND starts_at >= NOW()
      ORDER BY starts_at ASC
      LIMIT 5
      `,
      ids
    );

    return res.json({
      today,
      last7days,
      employeesActive,
      upcoming,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Error obteniendo estadísticas" });
  }
});

export default router;
