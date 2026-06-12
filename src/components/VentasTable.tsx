"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui";
import { fmtFecha, fmtMes, money } from "@/lib/format";

export interface VentaRow {
  id: string;
  fecha: string;
  hora: string;
  gestion: "INGRESO" | "EGRESO";
  tipoGestion: string;
  clienteId: string;
  clienteNombre: string;
  detalleTexto: string;
  metodoPago: string;
  status: string;
  total: number;
  pendiente: number;
}

export default function VentasTable({
  ventas,
  mesInicial,
}: {
  ventas: VentaRow[];
  mesInicial: string;
}) {
  const mesesDisponibles = useMemo(() => {
    const set = new Set(ventas.map((v) => v.fecha.slice(0, 7)));
    return [...set].sort().reverse();
  }, [ventas]);

  const [mes, setMes] = useState(
    mesesDisponibles.includes(mesInicial) ? mesInicial : (mesesDisponibles[0] ?? "todos"),
  );
  const [gestion, setGestion] = useState<"TODOS" | "INGRESO" | "EGRESO">("TODOS");
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(40);

  const filtradas = useMemo(() => {
    const term = q.trim().toLowerCase();
    return ventas.filter(
      (v) =>
        (mes === "todos" || v.fecha.startsWith(mes)) &&
        (gestion === "TODOS" || v.gestion === gestion) &&
        (!term ||
          v.clienteNombre.toLowerCase().includes(term) ||
          v.detalleTexto.toLowerCase().includes(term)),
    );
  }, [ventas, mes, gestion, q]);

  const ingresos = filtradas
    .filter((v) => v.gestion === "INGRESO")
    .reduce((a, v) => a + v.total, 0);
  const egresos = filtradas
    .filter((v) => v.gestion === "EGRESO")
    .reduce((a, v) => a + v.total, 0);
  const pendiente = filtradas.reduce((a, v) => a + v.pendiente, 0);

  const visibles = filtradas.slice(0, limit);

  const resumen = [
    { label: "Ingresos", valor: money(ingresos), color: "text-emerald-600" },
    { label: "Egresos", valor: money(egresos), color: "text-rose-600" },
    { label: "Balance", valor: money(ingresos - egresos), color: "text-slate-900" },
    { label: "Por cobrar", valor: money(pendiente), color: "text-amber-600" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {resumen.map((r) => (
          <div
            key={r.label}
            className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/60"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {r.label}
            </p>
            <p className={`mt-1 text-xl font-semibold tracking-tight ${r.color}`}>
              {r.valor}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/60">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
          <select
            value={mes}
            onChange={(e) => {
              setMes(e.target.value);
              setLimit(40);
            }}
            className="rounded-lg border-0 bg-slate-100 py-2 pl-3 pr-8 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="todos">Todos los meses</option>
            {mesesDisponibles.map((m) => (
              <option key={m} value={m}>
                {fmtMes(m)}
              </option>
            ))}
          </select>

          <div className="flex overflow-hidden rounded-lg ring-1 ring-slate-200">
            {(["TODOS", "INGRESO", "EGRESO"] as const).map((g) => (
              <button
                key={g}
                onClick={() => {
                  setGestion(g);
                  setLimit(40);
                }}
                className={`px-3 py-2 text-xs font-medium transition-colors ${
                  gestion === g
                    ? "bg-teal-600 text-white"
                    : "bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {g === "TODOS" ? "Todos" : g === "INGRESO" ? "Ingresos" : "Egresos"}
              </button>
            ))}
          </div>

          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setLimit(40);
            }}
            placeholder="Buscar cliente o concepto…"
            className="min-w-52 flex-1 rounded-lg border-0 bg-slate-100 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
              <th className="px-4 py-3 font-medium">Fecha</th>
              <th className="px-4 py-3 font-medium">Cliente / concepto</th>
              <th className="px-4 py-3 font-medium">Detalle</th>
              <th className="px-4 py-3 font-medium">Método</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 text-right font-medium">Monto</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {visibles.map((v) => (
              <tr key={v.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                  {fmtFecha(v.fecha)}
                  <span className="ml-1 text-xs text-slate-400">{v.hora}</span>
                </td>
                <td className="px-4 py-3">
                  {v.gestion === "INGRESO" && v.clienteId ? (
                    <Link
                      href={`/pacientes/${v.clienteId}`}
                      className="font-medium text-slate-800 hover:text-teal-700"
                    >
                      {v.clienteNombre || "—"}
                    </Link>
                  ) : (
                    <span className="font-medium text-slate-800">
                      {v.clienteNombre || v.tipoGestion || "—"}
                    </span>
                  )}
                </td>
                <td className="max-w-64 truncate px-4 py-3 text-slate-500">
                  {v.detalleTexto || "—"}
                </td>
                <td className="px-4 py-3 text-slate-500">{v.metodoPago || "—"}</td>
                <td className="px-4 py-3">
                  <Badge label={v.status} />
                </td>
                <td
                  className={`px-4 py-3 text-right font-semibold whitespace-nowrap ${
                    v.gestion === "INGRESO" ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {v.gestion === "EGRESO" ? "−" : ""}
                  {money(v.total)}
                </td>
              </tr>
            ))}
            {visibles.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-400">
                  No hay movimientos para este filtro
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>

        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          <p>
            Mostrando {visibles.length} de {filtradas.length} movimientos
          </p>
          {filtradas.length > limit ? (
            <button
              onClick={() => setLimit((l) => l + 60)}
              className="rounded-lg bg-slate-100 px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-200"
            >
              Mostrar más
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
