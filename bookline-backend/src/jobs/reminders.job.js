import "dotenv/config";
import cron from "node-cron";
import dayjs from "dayjs";
import db from "../config/db_mysql.js";
import { sendMail } from "../utils/mailer.js";

function q(sql, p=[]){return new Promise((res,rej)=>db.query(sql,p,(e,r)=>e?rej(e):res(r)));}

async function sendReminders(hoursBefore){
  const now = dayjs();
  const targetStart = now.add(hoursBefore, "hour").format("YYYY-MM-DD HH:mm:ss");
  const targetEnd   = now.add(hoursBefore, "hour").add(1, "minute").format("YYYY-MM-DD HH:mm:ss");
  const rows = await q(`
    SELECT a.id, a.starts_at, u.email, u.name, s.name AS service, b.name AS business
    FROM appointments a
    JOIN users u ON u.id=a.user_id
    JOIN services s ON s.id=a.service_id
    JOIN businesses b ON b.id=a.business_id
    WHERE a.status='confirmed' AND a.starts_at BETWEEN ? AND ?
  `,[targetStart, targetEnd]);

  for (const r of rows) {
    const date = dayjs(r.starts_at).format("DD/MM HH:mm");
    await sendMail(
      r.email,
      `Recordatorio de cita – ${r.business}`,
      `<p>Hola ${r.name},</p>
       <p>Te recordamos tu cita de <b>${r.service}</b> en <b>${r.business}</b> a las <b>${date}</b>.</p>
       <p>Gracias por usar <b>Bookline</b> 💙</p>`
    );
  }
}

// Ejecutar cada minuto (demo). En producción: cada 5 o 10 min.
cron.schedule("* * * * *", async () => {
  await Promise.all([ sendReminders(24), sendReminders(2) ]);
  // puedes añadir 15 min antes también si quieres
});
