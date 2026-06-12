"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/ui";

export interface PacienteRow {
  id: string;
  nombre: string;
  dni: string;
  edad: number | null;
  sexo: string;
  telefono: string;
  comoNosConocio: string;
  ultimaCita: string; // texto ya formateado
}

export default function PacientesTable({ pacientes }: { pacientes: PacienteRow[] }) {
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(30);

  const filtrados = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return pacientes;
    return pacientes.filter(
      (p) =>
        p.nombre.toLowerCase().includes(term) ||
        p.dni.includes(term) ||
        p.telefono.includes(term),
    );
  }, [q, pacientes]);

  const visibles = filtrados.slice(0, limit);

  return (
    <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/60">
      <div className="border-b border-slate-100 p-4">
        <div className="relative max-w-md">
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 fill-slate-400"
          >
            <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5Zm-6 0A4.5 4.5 0 1 1 14 9.5 4.49 4.49 0 0 1 9.5 14Z" />
          </svg>
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setLimit(30);
            }}
            placeholder="Buscar por nombre, DNI o teléfono…"
            className="w-full rounded-lg border-0 bg-slate-100 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
            <th className="px-4 py-3 font-medium">Paciente</th>
            <th className="px-4 py-3 font-medium">DNI</th>
            <th className="px-4 py-3 font-medium">Edad / Sexo</th>
            <th className="px-4 py-3 font-medium">Teléfono</th>
            <th className="px-4 py-3 font-medium">Cómo nos conoció</th>
            <th className="px-4 py-3 font-medium">Última cita</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {visibles.map((p) => (
            <tr key={p.id} className="hover:bg-slate-50/70">
              <td className="px-4 py-3">
                <Link href={`/pacientes/${p.id}`} className="flex items-center gap-3">
                  <Avatar nombre={p.nombre} />
                  <span className="font-medium text-slate-800">{p.nombre}</span>
                </Link>
              </td>
              <td className="px-4 py-3 text-slate-500">{p.dni || "—"}</td>
              <td className="px-4 py-3 text-slate-500">
                {p.edad ?? "—"} {p.sexo ? `· ${p.sexo}` : ""}
              </td>
              <td className="px-4 py-3 text-slate-500">{p.telefono || "—"}</td>
              <td className="px-4 py-3 text-slate-500">{p.comoNosConocio || "—"}</td>
              <td className="px-4 py-3 text-slate-500">{p.ultimaCita}</td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/pacientes/${p.id}`}
                  className="text-xs font-medium text-teal-600 hover:text-teal-700"
                >
                  Ver ficha →
                </Link>
              </td>
            </tr>
          ))}
          {visibles.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-400">
                No se encontraron pacientes para “{q}”
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>

      <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
        <p>
          Mostrando {visibles.length} de {filtrados.length} pacientes
        </p>
        {filtrados.length > limit ? (
          <button
            onClick={() => setLimit((l) => l + 50)}
            className="rounded-lg bg-slate-100 px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-200"
          >
            Mostrar más
          </button>
        ) : null}
      </div>
    </div>
  );
}
