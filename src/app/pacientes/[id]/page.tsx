import Link from "next/link";
import { notFound } from "next/navigation";
import Odontograma from "@/components/Odontograma";
import { Avatar, Badge, EmptyState, KpiCard, SectionCard } from "@/components/ui";
import { getCitas, getOdontograma, getPacientes, getVentas } from "@/lib/data";
import { fmtFecha, hoyIso, money } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PacientePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [pacientes, citas, ventas, odonto] = await Promise.all([
    getPacientes(),
    getCitas(),
    getVentas(),
    getOdontograma(),
  ]);

  const paciente = pacientes.find((p) => p.id === id);
  if (!paciente) notFound();

  const hoy = hoyIso();
  const susCitas = citas.filter((c) => c.pacienteId === id).reverse(); // recientes primero
  const proximaCita = citas.find(
    (c) =>
      c.pacienteId === id &&
      c.fecha >= hoy &&
      !c.estado.toUpperCase().startsWith("CANCEL"),
  );
  const susVentas = ventas.filter(
    (v) => v.clienteId === id && v.gestion === "INGRESO",
  );
  const facturado = susVentas.reduce((a, v) => a + v.total, 0);
  const saldo = susVentas
    .filter((v) => v.status === "PAGO PENDIENTE")
    .reduce((a, v) => a + Math.max(v.total - v.pagado, 0), 0);
  const hallazgos = odonto.filter((h) => h.clienteId === id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/pacientes" className="hover:text-teal-700">
          Pacientes
        </Link>
        <span>/</span>
        <span className="font-medium text-slate-800">{paciente.nombre}</span>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/60">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar nombre={paciente.nombre} />
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                {paciente.nombre}
              </h1>
              <p className="text-sm text-slate-500">
                {paciente.dni ? `DNI ${paciente.dni}` : "Sin DNI"} ·{" "}
                {paciente.edad ? `${paciente.edad} años` : "Edad —"}
                {paciente.sexo ? ` · ${paciente.sexo}` : ""}
              </p>
            </div>
          </div>
          <Badge label={paciente.tipo || "PACIENTE"} />
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm md:grid-cols-4">
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-400">Teléfono</dt>
            <dd className="mt-0.5 text-slate-700">{paciente.telefono || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-400">Correo</dt>
            <dd className="mt-0.5 break-all text-slate-700">{paciente.correo || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-400">Dirección</dt>
            <dd className="mt-0.5 text-slate-700">{paciente.direccion || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-400">
              Cómo nos conoció
            </dt>
            <dd className="mt-0.5 text-slate-700">{paciente.comoNosConocio || "—"}</dd>
          </div>
        </dl>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiCard label="Citas registradas" value={String(susCitas.length)} accent="sky" />
        <KpiCard
          label="Próxima cita"
          value={proximaCita ? `${fmtFecha(proximaCita.fecha)} ${proximaCita.hora}` : "—"}
          hint={proximaCita?.servicioNombre}
          accent="teal"
        />
        <KpiCard label="Total facturado" value={money(facturado)} accent="emerald" />
        <KpiCard
          label="Saldo pendiente"
          value={money(saldo)}
          accent={saldo > 0 ? "amber" : "teal"}
        />
      </div>

      <SectionCard title="Odontograma">
        {hallazgos.length === 0 ? (
          <EmptyState text="Este paciente aún no tiene registros en el odontograma" />
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Odontograma hallazgos={hallazgos} />
            </div>
            <div>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                    <th className="py-2 pr-2 font-medium">Diente</th>
                    <th className="py-2 pr-2 font-medium">Superficie</th>
                    <th className="py-2 font-medium">Condición</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {hallazgos.map((h) => (
                    <tr key={h.id}>
                      <td className="py-2 pr-2 font-medium text-slate-800">{h.dienteFdi}</td>
                      <td className="py-2 pr-2 text-slate-500">
                        {h.superficie === "DIENTE_COMPLETO" ? "Completo" : h.superficie}
                      </td>
                      <td className="py-2 text-slate-700">{h.condicionNombre}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title={`Historial de citas (${susCitas.length})`}>
          {susCitas.length === 0 ? (
            <EmptyState text="Sin citas registradas" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {susCitas.slice(0, 12).map((c) => (
                <li key={c.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="w-24 shrink-0">
                    <p className="text-sm font-medium text-slate-800">{fmtFecha(c.fecha)}</p>
                    <p className="text-xs text-slate-400">
                      {c.hora}
                      {c.horaFin && c.horaFin !== c.hora ? ` – ${c.horaFin}` : ""}
                    </p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-slate-700">
                      {c.servicioNombre || "Consulta"}
                    </p>
                    {c.detalle ? (
                      <p className="truncate text-xs text-slate-400">{c.detalle}</p>
                    ) : null}
                  </div>
                  <Badge label={c.estado} />
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard title={`Atenciones y pagos (${susVentas.length})`}>
          {susVentas.length === 0 ? (
            <EmptyState text="Sin atenciones registradas" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {susVentas.slice(0, 12).map((v) => (
                <li key={v.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="w-24 shrink-0">
                    <p className="text-sm font-medium text-slate-800">{fmtFecha(v.fecha)}</p>
                    <p className="text-xs text-slate-400">{v.metodoPago || "—"}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-slate-700">
                      {v.items.map((i) => i.productoNombre).join(", ") ||
                        v.masDetalles ||
                        v.tipoGestion}
                    </p>
                    <div className="mt-0.5">
                      <Badge label={v.status} />
                    </div>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-slate-900">
                    {money(v.total)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
