const soles = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 2,
});

export function money(n: number): string {
  return soles.format(n);
}

/** "dd/mm/yyyy" o "dd/mm/yyyy hh:mm:ss" → "yyyy-mm-dd" (o "" si no parsea). */
export function toIso(raw: string): string {
  const s = raw.trim();
  if (!s) return "";
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  }
  return "";
}

/** "10:30:00" → "10:30" */
export function toHora(raw: string): string {
  const m = raw.trim().match(/^(\d{1,2}):(\d{2})/);
  return m ? `${m[1].padStart(2, "0")}:${m[2]}` : raw.trim();
}

export function parseNum(raw: string): number {
  const s = raw.replace(/[^0-9.-]/g, "");
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

export function hoyIso(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "America/Lima" });
}

const fechaLarga = new Intl.DateTimeFormat("es-PE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

const fechaCorta = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const mesCorto = new Intl.DateTimeFormat("es-PE", {
  month: "short",
  timeZone: "UTC",
});

export function fmtFechaLarga(iso: string): string {
  if (!iso) return "—";
  const txt = fechaLarga.format(new Date(`${iso}T00:00:00Z`));
  return txt.charAt(0).toUpperCase() + txt.slice(1);
}

export function fmtFecha(iso: string): string {
  if (!iso) return "—";
  return fechaCorta.format(new Date(`${iso}T00:00:00Z`));
}

/** "2026-06" → "jun 26" */
export function fmtMes(yyyymm: string): string {
  const txt = mesCorto.format(new Date(`${yyyymm}-15T00:00:00Z`));
  return `${txt.replace(".", "")} ${yyyymm.slice(2, 4)}`;
}

/** Suma días a una fecha ISO. */
export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Lunes de la semana que contiene la fecha dada. */
export function lunesDe(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  const dow = d.getUTCDay(); // 0=domingo
  const diff = dow === 0 ? -6 : 1 - dow;
  return addDays(iso, diff);
}
