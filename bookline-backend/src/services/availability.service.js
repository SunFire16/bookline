import db from "../config/db_mysql.js";
import dayjs from "dayjs";

function q(sql, p=[]) {
  return new Promise((res, rej) => db.query(sql, p, (e, r) => e ? rej(e) : res(r)));
}

function hasOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart.isBefore(bEnd) && aEnd.isAfter(bStart);
}

async function getSetting(business_id, key, fallback=null) {
  const rows = await q("SELECT value FROM settings WHERE business_id=? AND `key`=?", [business_id, key]);
  return rows[0]?.value ?? fallback;
}

export async function getAvailableSlots({ business_id, service_id, date, employee_id }) {
  const d = dayjs(date);
  const weekday = d.day();

  // SETTINGS por negocio
  const slotStepMin        = Number(await getSetting(business_id, "slot_step_min", "15"));
  const minLeadTimeMin     = Number(await getSetting(business_id, "min_lead_time_min", "0"));
  const sameDayAllowed     = (await getSetting(business_id, "same_day_allowed", "true")) === "true";
  const maxAdvanceDays     = Number(await getSetting(business_id, "max_advance_days", "60"));

  // Reglas de antelación / mismo día
  const now = dayjs();
  if (!sameDayAllowed && d.isSame(now, "day")) return [];
  if (d.diff(now, "day") > maxAdvanceDays) return [];

  // Servicio: duración y paddings
  const srv = await q(
    "SELECT duration_min, padding_before_min, padding_after_min FROM services WHERE id=? AND business_id=? AND active=1",
    [service_id, business_id]
  );
  if (!srv.length) return [];
  const duration = Number(srv[0].duration_min);
  const padBefore = Number(srv[0].padding_before_min || 0);
  const padAfter  = Number(srv[0].padding_after_min  || 0);
  const totalBlock = duration + padBefore + padAfter; // bloque efectivo para agenda

  // Horarios
  const sch = await q(
    employee_id
      ? "SELECT start_time, end_time FROM schedules WHERE business_id=? AND employee_id=? AND weekday=?"
      : "SELECT start_time, end_time FROM schedules WHERE business_id=? AND employee_id IS NULL AND weekday=?",
    employee_id ? [business_id, employee_id, weekday] : [business_id, weekday]
  );

  // Rango del día
  const startDay = d.startOf("day").format("YYYY-MM-DD HH:mm:ss");
  const endDay   = d.endOf("day").format("YYYY-MM-DD HH:mm:ss");

  // Bloqueos (feriados) + breaks de empleados
  const blk = await q(
    "SELECT starts_at, ends_at FROM blackouts WHERE business_id=? AND (employee_id=? OR ? IS NULL) AND NOT(ends_at<=? OR starts_at>=?)",
    [business_id, employee_id || null, employee_id || null, startDay, endDay]
  );
  const brk = employee_id
    ? await q("SELECT starts_at, ends_at FROM breaks WHERE business_id=? AND employee_id=? AND NOT(ends_at<=? OR starts_at>=?)",
              [business_id, employee_id, startDay, endDay])
    : [];

  // Citas de ese día
  const apps = await q(
    "SELECT starts_at, ends_at FROM appointments WHERE business_id=? AND (employee_id=? OR ? IS NULL) AND status IN ('pending','confirmed') AND NOT(ends_at<=? OR starts_at>=?)",
    [business_id, employee_id || null, employee_id || null, startDay, endDay]
  );

  const slots = [];

  for (const s of sch) {
    let cursor = dayjs(`${d.format("YYYY-MM-DD")} ${s.start_time}`);
    const end  = dayjs(`${d.format("YYYY-MM-DD")} ${s.end_time}`);

    while (true) {
      const slotStart = cursor.add(padBefore, "minute");               // empezará tras el pad previo
      const blockEnd  = cursor.add(totalBlock, "minute");              // bloque completo (servicio + pads)
      const slotEnd   = cursor.add(padBefore + duration, "minute");    // hora fin “visible” al cliente

      // fin del horario
      if (blockEnd.isAfter(end)) break;

      // antelación mínima (no dejar reservar muy encima)
      if (slotStart.diff(now, "minute") < minLeadTimeMin) {
        cursor = cursor.add(slotStepMin, "minute");
        continue;
      }

      // overlaps con feriados/bloqueos, breaks y citas
      const blocked = blk.some(b => hasOverlap(slotStart, blockEnd, dayjs(b.starts_at), dayjs(b.ends_at)))
                    || brk.some(b => hasOverlap(slotStart, blockEnd, dayjs(b.starts_at), dayjs(b.ends_at)));
      if (!blocked) {
        const busy = apps.some(a => hasOverlap(slotStart, blockEnd, dayjs(a.starts_at), dayjs(a.ends_at)));
        if (!busy) {
          slots.push({
            starts_at: slotStart.format("YYYY-MM-DD HH:mm:ss"),
            ends_at: slotEnd.format("YYYY-MM-DD HH:mm:ss"),
            block_ends_at: blockEnd.format("YYYY-MM-DD HH:mm:ss"), // útil para debug
            step_min: slotStepMin
          });
        }
      }

      cursor = cursor.add(slotStepMin, "minute");
    }
  }

  return slots;
}
