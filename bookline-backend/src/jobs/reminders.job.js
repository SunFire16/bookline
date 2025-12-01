import "dotenv/config";
import cron from "node-cron";
import dayjs from "dayjs";
import db from "../config/db_mysql.js";
import { sendMail } from "../utils/mailer.js";

// helper promisificado
function q(sql, p = []) {
  return new Promise((res, rej) =>
    db.query(sql, p, (e, r) => (e ? rej(e) : res(r)))
  );
}

/**
 * Envía recordatorios X horas antes de la cita.
 * Usa client_user_id para usuarios registrados
 * y guest_email / guest_name para invitados.
 */
async function sendReminders(hoursBefore) {
  const now = dayjs();
  const targetStart = now
    .add(hoursBefore, "hour")
    .format("YYYY-MM-DD HH:mm:ss");
  const targetEnd = now
    .add(hoursBefore, "hour")
    .add(1, "minute")
    .format("YYYY-MM-DD HH:mm:ss");

  try {
    const rows = await q(
      `
      SELECT 
        a.id,
        a.starts_at,
        COALESCE(u.email, a.guest_email)     AS email,
        COALESCE(u.full_name, a.guest_name)  AS name,
        s.name   AS service,
        b.name   AS business
      FROM appointments a
      LEFT JOIN users u       ON u.id = a.client_user_id
      JOIN services s         ON s.id = a.service_id
      JOIN businesses b       ON b.id = a.business_id
      WHERE a.status = 'confirmed'
        AND a.starts_at BETWEEN ? AND ?
    `,
      [targetStart, targetEnd]
    );

    if (!rows.length) return;

    for (const r of rows) {
      // si no hay correo, mejor saltar
      if (!r.email) continue;

      const date = dayjs(r.starts_at).format("DD/MM/YYYY HH:mm");

      await sendMail(
        r.email,
        `Recordatorio de cita – ${r.business}`,
        `<p>Hola ${r.name || "cliente"},</p>
         <p>Te recordamos tu cita de <b>${r.service}</b> en <b>${r.business}</b> a las <b>${date}</b>.</p>
         <p>Gracias por usar <b>Bookline</b> 💙</p>`
      );
    }
  } catch (err) {
    console.error(
      `[REMINDERS] Error enviando recordatorios (${hoursBefore}h):`,
      err
    );
  }
}

// Ejecutar cada minuto (demo). En producción puedes poner */5 o lo que quieras.
cron.schedule("* * * * *", async () => {
  await Promise.all([sendReminders(24), sendReminders(2)]);
  // si quieres, agregar sendReminders(0.25) para 15 minutos antes
});
