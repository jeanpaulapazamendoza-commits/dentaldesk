import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { fmtFechaLarga, hoyIso } from "@/lib/format";

export const metadata: Metadata = {
  title: "DentalDesk · Gestión odontológica",
  description:
    "Panel de gestión para consultorio odontológico: agenda, pacientes, ventas y catálogo.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <Sidebar />
        <div className="ml-60">
          <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/80 px-8 py-4 backdrop-blur">
            <p className="text-sm text-slate-500">{fmtFechaLarga(hoyIso())}</p>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Conectado a Google Sheets
            </span>
          </header>
          <main className="min-h-screen px-8 py-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
