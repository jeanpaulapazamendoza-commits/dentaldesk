import { SectionCard } from "@/components/ui";
import { getServicios } from "@/lib/data";
import { money } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CatalogoPage() {
  const servicios = await getServicios();

  const grupos = new Map<string, typeof servicios>();
  for (const s of servicios) {
    const key = s.subCategoria || s.categoria || "Otros";
    const list = grupos.get(key) ?? [];
    list.push(s);
    grupos.set(key, list);
  }
  const ordenados = [...grupos.entries()].sort((a, b) => b[1].length - a[1].length);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Catálogo de servicios
        </h1>
        <p className="text-sm text-slate-500">
          {servicios.length} servicios · {ordenados.length} categorías
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {ordenados.map(([grupo, items]) => (
          <SectionCard key={grupo} title={`${grupo} (${items.length})`}>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="py-2 pr-2 font-medium">Servicio</th>
                  <th className="py-2 pr-2 text-right font-medium">Costo</th>
                  <th className="py-2 pr-2 text-right font-medium">Precio</th>
                  <th className="py-2 text-right font-medium">Margen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {items
                  .slice()
                  .sort((a, b) => a.nombre.localeCompare(b.nombre))
                  .map((s) => {
                    const margen = s.precio - s.costo;
                    const pct = s.precio > 0 ? Math.round((margen / s.precio) * 100) : 0;
                    return (
                      <tr key={s.codigo}>
                        <td className="py-2.5 pr-2 font-medium text-slate-800">
                          {s.nombre}
                        </td>
                        <td className="py-2.5 pr-2 text-right text-slate-500">
                          {money(s.costo)}
                        </td>
                        <td className="py-2.5 pr-2 text-right font-semibold text-slate-900">
                          {money(s.precio)}
                        </td>
                        <td
                          className={`py-2.5 text-right text-xs font-medium ${
                            margen > 0
                              ? "text-emerald-600"
                              : margen < 0
                                ? "text-rose-600"
                                : "text-slate-400"
                          }`}
                        >
                          {money(margen)} ({pct}%)
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </SectionCard>
        ))}
      </div>
    </div>
  );
}
