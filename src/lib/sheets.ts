// Capa de acceso a Google Sheets (lectura anónima vía endpoint CSV de gviz).
// El sheet sigue siendo la única fuente de verdad: AppSheet escribe, esta app lee.

const SHEET_ID = "1XmwfEY6fFxLjAfrIScRyWVlbeEE2A4V1-ulU1LGEk1U";

// Segundos de caché en el servidor antes de volver a leer el sheet.
const REVALIDATE_SECONDS = 60;

// Caché en memoria: evita el límite de peticiones de Google (HTTP 429) y
// permite servir la última lectura buena si una petición falla.
const cache = new Map<string, { at: number; rows: string[][] }>();
const enVuelo = new Map<string, Promise<string[][]>>();

export async function fetchTab(tab: string): Promise<string[][]> {
  const fresca = cache.get(tab);
  if (fresca && Date.now() - fresca.at < REVALIDATE_SECONDS * 1000) {
    return fresca.rows;
  }
  const pendiente = enVuelo.get(tab);
  if (pendiente) return pendiente;

  const promesa = (async () => {
    const url =
      `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq` +
      `?tqx=out:csv&sheet=${encodeURIComponent(tab)}`;
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) {
        throw new Error(
          `No se pudo leer la pestaña "${tab}" del sheet (HTTP ${res.status})`,
        );
      }
      const rows = parseCsv(await res.text());
      cache.set(tab, { at: Date.now(), rows });
      return rows;
    } catch (err) {
      const vieja = cache.get(tab);
      if (vieja) return vieja.rows; // dato algo viejo > pantalla de error
      throw err;
    } finally {
      enVuelo.delete(tab);
    }
  })();

  enVuelo.set(tab, promesa);
  return promesa;
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}
