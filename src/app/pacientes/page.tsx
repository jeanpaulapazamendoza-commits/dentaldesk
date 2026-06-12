import PacientesTable, { type PacienteRow } from "@/components/PacientesTable";
import { getCitas, getPacientes } from "@/lib/data";
import { fmtFecha } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PacientesPage() {
  const [pacientes, citas] = await Promise.all([getPacientes(), getCitas()]);

  // Última cita por paciente (citas ya vienen ordenadas ascendente)
  const ultimaCita = new Map<string, string>();
  for (const c of citas) ultimaCita.set(c.pacienteId, c.fecha);

  const rows: PacienteRow[] = pacientes
    .filter((p) => p.tipo !== "PROVEEDOR")
    .map((p) => ({
      id: p.id,
      nombre: p.nombre,
      dni: p.dni,
      edad: p.edad,
      sexo: p.sexo,
      telefono: p.telefono,
      comoNosConocio: p.comoNosConocio,
      ultimaCita: ultimaCita.has(p.id) ? fmtFecha(ultimaCita.get(p.id)!) : "—",
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Pacientes</h1>
        <p className="text-sm text-slate-500">{rows.length} pacientes registrados</p>
      </div>
      <PacientesTable pacientes={rows} />
    </div>
  );
}
