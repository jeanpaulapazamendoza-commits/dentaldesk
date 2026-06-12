import type { ReactNode } from "react";

export function KpiCard({
  label,
  value,
  hint,
  accent = "teal",
}: {
  label: string;
  value: string;
  hint?: string;
  accent?: "teal" | "emerald" | "rose" | "amber" | "sky";
}) {
  const bar = {
    teal: "bg-teal-500",
    emerald: "bg-emerald-500",
    rose: "bg-rose-500",
    amber: "bg-amber-500",
    sky: "bg-sky-500",
  }[accent];
  return (
    <div className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/60">
      <span className={`absolute inset-y-0 left-0 w-1 ${bar}`} />
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{value}</p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function SectionCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/60">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

const badgeColors: Record<string, string> = {
  PROGRAMADO: "bg-sky-50 text-sky-700 ring-sky-200",
  CONFIRMADO: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  ATENDIDO: "bg-teal-50 text-teal-700 ring-teal-200",
  REPROGRAMADO: "bg-amber-50 text-amber-700 ring-amber-200",
  CANCELADO: "bg-rose-50 text-rose-700 ring-rose-200",
  CANCELADA: "bg-rose-50 text-rose-700 ring-rose-200",
  "NO ASISTIO": "bg-slate-100 text-slate-600 ring-slate-200",
  "PAGO REALIZADO": "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "PAGO PENDIENTE": "bg-amber-50 text-amber-700 ring-amber-200",
  LEVANTADA: "bg-sky-50 text-sky-700 ring-sky-200",
  ENTREGADA: "bg-teal-50 text-teal-700 ring-teal-200",
  INGRESO: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  EGRESO: "bg-rose-50 text-rose-700 ring-rose-200",
  ACTIVO: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

export function Badge({ label }: { label: string }) {
  const key = label.trim().toUpperCase();
  const color = badgeColors[key] ?? "bg-slate-100 text-slate-600 ring-slate-200";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${color}`}
    >
      {label || "—"}
    </span>
  );
}

export function Avatar({ nombre }: { nombre: string }) {
  const initials = nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-semibold text-teal-700 ring-1 ring-teal-100">
      {initials || "?"}
    </span>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
      <svg viewBox="0 0 24 24" className="h-8 w-8 fill-slate-300">
        <path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2Zm-4 6H9V9h6v2Zm2 4H7v-2h10v2Z" />
      </svg>
      <p className="text-sm text-slate-500">{text}</p>
    </div>
  );
}
