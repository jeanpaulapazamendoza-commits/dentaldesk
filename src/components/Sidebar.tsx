"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  {
    href: "/",
    label: "Dashboard",
    icon: (
      <path d="M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z" />
    ),
  },
  {
    href: "/agenda",
    label: "Agenda",
    icon: (
      <path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 16H5V10h14v10ZM5 8V6h14v2H5Z" />
    ),
  },
  {
    href: "/pacientes",
    label: "Pacientes",
    icon: (
      <path d="M16 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3Zm-8 0c1.66 0 3-1.34 3-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3Zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5Zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5Z" />
    ),
  },
  {
    href: "/ventas",
    label: "Ventas",
    icon: (
      <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2Zm10 0c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2ZM7.16 14h9.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49L20.2 5.4l-3.59 6.6H8.53L4.27 3H1v2h2l3.6 7.59-1.35 2.44C4.52 16.37 5.48 18 7 18h12v-2H7l1.1-2H7.16Z" />
    ),
  },
  {
    href: "/catalogo",
    label: "Catálogo",
    icon: (
      <path d="m21.41 11.58-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58s1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41s-.23-1.06-.59-1.42ZM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7Z" />
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-20 flex w-60 flex-col bg-slate-900">
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/15 ring-1 ring-teal-400/30">
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-teal-400">
            <path d="M12 4.5c-1.2-.9-2.6-1.5-4.1-1.5C5 3 3 5.2 3 8c0 2.1.8 3.6 1.5 5.1.6 1.2 1 2.9 1.2 4.6.2 1.4.5 3.3 1.9 3.3 1.7 0 1.5-2.7 1.9-4.7.3-1.4.9-2.3 2.5-2.3s2.2.9 2.5 2.3c.4 2 .2 4.7 1.9 4.7 1.4 0 1.7-1.9 1.9-3.3.2-1.7.6-3.4 1.2-4.6C20.2 11.6 21 10.1 21 8c0-2.8-2-5-4.9-5-1.5 0-2.9.6-4.1 1.5Z" />
          </svg>
        </div>
        <div>
          <p className="text-base font-semibold tracking-tight text-white">DentalDesk</p>
          <p className="text-[11px] text-slate-400">Gestión odontológica</p>
        </div>
      </div>

      <nav className="mt-2 flex-1 space-y-1 px-3">
        {items.map((it) => {
          const active =
            it.href === "/" ? pathname === "/" : pathname.startsWith(it.href);
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-teal-500/15 text-teal-300"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className={`h-5 w-5 ${active ? "fill-teal-400" : "fill-slate-500 group-hover:fill-slate-300"}`}
              >
                {it.icon}
              </svg>
              {it.label}
            </Link>
          );
        })}
      </nav>

      <div className="m-3 rounded-xl bg-white/5 p-4">
        <p className="text-xs font-medium text-slate-300">Fuente de datos</p>
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          Google Sheets · en vivo
        </p>
      </div>
    </aside>
  );
}
