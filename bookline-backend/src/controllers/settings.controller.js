import { q } from "../utils/db.js";
import { z } from "zod";

// zod: array de pares key/value
const upsertSchema = z.object({
  business_id: z.coerce.number(),
  settings: z.array(z.object({
    key: z.string().min(1),
    value: z.string().min(0)
  }))
});

export const getSettings = async (req, res) => {
  const { business_id } = req.query;
  if (!business_id) return res.status(400).json({ error: "business_id requerido" });
  const rows = await q("SELECT `key`,`value` FROM settings WHERE business_id=?", [business_id]);
  res.json({ business_id: Number(business_id), settings: rows });
};

export const upsertSettings = async (req, res) => {
  const parse = upsertSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });
  const { business_id, settings } = parse.data;

  // seguridad: si es owner, que sea dueño del negocio
  if (req.user?.role === "owner") {
    const [own] = await q("SELECT 1 FROM businesses WHERE id=? AND owner_user_id=?", [business_id, req.user.id]);
    if (!own) return res.status(403).json({ error: "No eres dueño de este negocio" });
  }

  for (const s of settings) {
    await q(`
      INSERT INTO settings (business_id, \`key\`, \`value\`)
      VALUES (?,?,?)
      ON DUPLICATE KEY UPDATE \`value\`=VALUES(\`value\`)
    `, [business_id, s.key, s.value]);
  }
  const rows = await q("SELECT `key`,`value` FROM settings WHERE business_id=?", [business_id]);
  res.json({ business_id, settings: rows });
};
