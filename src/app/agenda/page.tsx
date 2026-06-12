import Link from "next/link";
import { Badge } from "@/components/ui";
import { getCitas } from "@/lib/data";
import { addDays, fmtFecha, hoyIso, lunesDe } from "@/lib/format";

export const dynamic = "force-dynamic";

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export default async function AgendaPage({
  searchParams,
}: {
  searchParams: Promise<{ semana?: string }>;
}) {
  const sp = await searchParams;
  const offset = parseInt(sp.semana ?? "0", 10) || 0;

  const hoy = hoyIso();
  const lunes = addDays(lunesDe(hoy), offset * 7);
  const dias = Array.from({ length: 7 }, (_, i) => addDays(lunes, i));
  const domingo = dias[6];

  const citas = await getCitas();
  const semana = citas.filter((c) => c.fecha >= lunes && c.fecha <= domingo);
  const porDia = new Map<string, typeof semana>();
  for (const c of semana) {
    const list = porDia.get(c.fecha) ?? [];
    list.push(c);
    porDia.set(c.fecha, list);
  }
  const canceladas = semana.filter((c) =>
    c.estado.toUpperCase().startsWith("CANCEL"),
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">Agenda</h1>
          <p className="text-sm text-slate-500">
            Semana del {fmtFecha(lunes)} al {fmtFecha(domingo)} · {semana.length} citas
            {canceladas > 0 ? ` (${canceladas} canceladas)` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/agenda?semana=${offset - 1}`}
            className="rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
          >
            ← Anterior
          </Link>
          <Link
            href="/agenda"
            className={`rounded-lg px-3 py-2 text-sm font-medium shadow-sm ring-1 ${
              offset === 0
                ? "bg-teal-600 text-white ring-teal-600"
                : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            Hoy
          </Link>
          <Link
            href={`/agenda?semana=${offset + 1}`}
            className="rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
          >
            Siguiente →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-3">
        {dias.map((fecha, i) => {
          const esHoy = fecha === hoy;
          const lista = (porDia.get(fecha) ?? []).slice();
          return (
            <div
              key={fecha}
              className={`flex min-h-[420px] flex-col rounded-2xl p-3 ring-1 ${
                esHoy
                  ? "bg-teal-50/60 ring-teal-200"
                  : "bg-white ring-slate-200/60"
              }`}
            >
              <div className="mb-3 text-center">
                <p
                  className={`text-[11px] font-medium uppercase tracking-wide ${
                    esHoy ? "text-teal-700" : "text-slate-400"
                  }`}
                >
                  {DIAS[i]}
                </p>
                <p
                  className={`text-lg font-semibold ${
                    esHoy ? "text-teal-700" : "text-slate-800"
                  }`}
                >
                  {fecha.slice(8)}
                </p>
              </div>
              <div className="flex-1 space-y-2">
                {lista.length === 0 ? (
                  <p className="pt-6 text-center text-xs text-slate-300">Sin citas</p>
                ) : (
                  lista.map((c) => {
                    const cancelada = c.estado.toUpperCase().startsWith("CANCEL");
                    return (
                      <Link
                        key={c.id}
                        href={`/pacientes/${c.pacienteId}`}
                        className={`block rounded-xl border-l-4 p-2.5 shadow-sm ring-1 ring-slate-200/60 transition hover:shadow ${
                          cancelada
                            ? "border-rose-300 bg-rose-50/50 opacity-70"
                            : "border-teal-400 bg-white"
                        }`}
                      >
                        <p className="text-xs font-semibold text-slate-900">
                          {c.hora}
                          {c.horaFin && c.horaFin !== c.hora ? ` – ${c.horaFin}` : ""}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs font-medium text-slate-700">
                          {c.pacienteNombre}
                        </p>
                        {c.servicioNombre ? (
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                            {c.servicioNombre}
                          </p>
                        ) : null}
                        {c.detalle ? (
                          <p className="mt-0.5 line-clamp-1 text-[11px] italic text-slate-400">
                            {c.detalle}
                          </p>
                        ) : null}
                        <div className="mt-1.5">
                          <Badge label={c.estado} />
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
