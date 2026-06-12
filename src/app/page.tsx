import Link from "next/link";
import RevenueChart, { type MonthPoint } from "@/components/RevenueChart";
import { Badge, EmptyState, KpiCard, SectionCard } from "@/components/ui";
import { getCitas, getPacientes, getVentas } from "@/lib/data";
import { addDays, fmtFecha, hoyIso, money } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const [citas, ventas, pacientes] = await Promise.all([
    getCitas(),
    getVentas(),
    getPacientes(),
  ]);

  const hoy = hoyIso();
  const mes = hoy.slice(0, 7);
  const en7dias = addDays(hoy, 7);

  const activas = citas.filter(
    (c) => !c.estado.toUpperCase().startsWith("CANCEL"),
  );
  const citasHoy = activas.filter((c) => c.fecha === hoy);
  const citasSemana = activas.filter((c) => c.fecha >= hoy && c.fecha < en7dias);
  const proximas = activas.filter((c) => c.fecha >= hoy).slice(0, 8);

  const ingresosMes = ventas
    .filter((v) => v.gestion === "INGRESO" && v.fecha.startsWith(mes))
    .reduce((a, v) => a + v.total, 0);
  const egresosMes = ventas
    .filter((v) => v.gestion === "EGRESO" && v.fecha.startsWith(mes))
    .reduce((a, v) => a + v.total, 0);
  const porCobrar = ventas
    .filter((v) => v.gestion === "INGRESO" && v.status === "PAGO PENDIENTE")
    .reduce((a, v) => a + Math.max(v.total - v.pagado, 0), 0);
  const totalPacientes = pacientes.filter((p) => p.tipo === "PACIENTE").length;

  // Últimos 12 meses para el gráfico
  const meses: MonthPoint[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(`${mes}-15T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() - i);
    const key = d.toISOString().slice(0, 7);
    meses.push({ mes: key, ingresos: 0, egresos: 0 });
  }
  const mesIndex = new Map(meses.map((m, i) => [m.mes, i]));
  for (const v of ventas) {
    const idx = mesIndex.get(v.fecha.slice(0, 7));
    if (idx === undefined) continue;
    if (v.gestion === "INGRESO") meses[idx].ingresos += v.total;
    else meses[idx].egresos += v.total;
  }

  // Top servicios del mes
  const porServicio = new Map<string, number>();
  for (const v of ventas) {
    if (v.gestion !== "INGRESO" || !v.fecha.startsWith(mes)) continue;
    for (const it of v.items) {
      const monto = it.precio * it.cantidad - it.descuento;
      porServicio.set(it.productoNombre, (porServicio.get(it.productoNombre) ?? 0) + monto);
    }
  }
  const topServicios = [...porServicio.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxServicio = Math.max(1, ...topServicios.map(([, m]) => m));

  const ultimasVentas = ventas.filter((v) => v.gestion === "INGRESO").slice(0, 8);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">Resumen general del consultorio</p>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
        <KpiCard
          label="Citas hoy"
          value={String(citasHoy.length)}
          hint={
            citasHoy[0]
              ? `Próxima ${citasHoy[0].hora} · ${citasHoy[0].pacienteNombre.split(" ")[0]}`
              : "Sin citas programadas"
          }
          accent="sky"
        />
        <KpiCard
          label="Citas · 7 días"
          value={String(citasSemana.length)}
          hint="Incluye hoy"
          accent="teal"
        />
        <KpiCard
          label="Ingresos del mes"
          value={money(ingresosMes)}
          hint={`Mes ${mes}`}
          accent="emerald"
        />
        <KpiCard
          label="Egresos del mes"
          value={money(egresosMes)}
          hint={`Balance ${money(ingresosMes - egresosMes)}`}
          accent="rose"
        />
        <KpiCard
          label="Por cobrar"
          value={money(porCobrar)}
          hint={`${totalPacientes} pacientes registrados`}
          accent="amber"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <SectionCard title="Ingresos vs egresos · últimos 12 meses">
            <RevenueChart data={meses} />
          </SectionCard>
        </div>

        <SectionCard title="Top servicios del mes">
          {topServicios.length === 0 ? (
            <EmptyState text="Aún no hay ventas con detalle este mes" />
          ) : (
            <ul className="space-y-4">
              {topServicios.map(([nombre, monto]) => (
                <li key={nombre}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-sm text-slate-700">{nombre}</p>
                    <p className="shrink-0 text-sm font-medium text-slate-900">
                      {money(monto)}
                    </p>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-100">
                    <div
                      className="h-1.5 rounded-full bg-teal-500"
                      style={{ width: `${(monto / maxServicio) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard
          title="Próximas citas"
          action={
            <Link href="/agenda" className="text-xs font-medium text-teal-600 hover:text-teal-700">
              Ver agenda →
            </Link>
          }
        >
          {proximas.length === 0 ? (
            <EmptyState text="No hay citas próximas" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {proximas.map((c) => (
                <li key={c.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="w-20 shrink-0 text-center">
                    <p className="text-xs text-slate-500">{fmtFecha(c.fecha)}</p>
                    <p className="text-sm font-semibold text-slate-900">{c.hora}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/pacientes/${c.pacienteId}`}
                      className="block truncate text-sm font-medium text-slate-800 hover:text-teal-700"
                    >
                      {c.pacienteNombre}
                    </Link>
                    <p className="truncate text-xs text-slate-500">
                      {c.servicioNombre || c.detalle || "—"}
                    </p>
                  </div>
                  <Badge label={c.estado} />
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Últimas atenciones"
          action={
            <Link href="/ventas" className="text-xs font-medium text-teal-600 hover:text-teal-700">
              Ver ventas →
            </Link>
          }
        >
          {ultimasVentas.length === 0 ? (
            <EmptyState text="No hay ventas registradas" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {ultimasVentas.map((v) => (
                <li key={v.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="w-20 shrink-0 text-center">
                    <p className="text-xs text-slate-500">{fmtFecha(v.fecha)}</p>
                    <p className="text-xs text-slate-400">{v.hora}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {v.clienteNombre || v.masDetalles || "—"}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {v.items[0]?.productoNombre ?? v.tipoGestion}
                      {v.items.length > 1 ? ` +${v.items.length - 1}` : ""}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-emerald-600">{money(v.total)}</p>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
