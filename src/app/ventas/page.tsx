import VentasTable, { type VentaRow } from "@/components/VentasTable";
import { getVentas } from "@/lib/data";
import { hoyIso } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function VentasPage() {
  const ventas = await getVentas();

  const rows: VentaRow[] = ventas.map((v) => ({
    id: v.id,
    fecha: v.fecha,
    hora: v.hora,
    gestion: v.gestion,
    tipoGestion: v.tipoGestion,
    clienteId: v.clienteId,
    clienteNombre: v.clienteNombre,
    detalleTexto:
      v.items.map((i) => i.productoNombre).join(", ") || v.masDetalles || v.tipoGestion,
    metodoPago: v.metodoPago,
    status: v.status,
    total: v.total,
    pendiente:
      v.gestion === "INGRESO" && v.status === "PAGO PENDIENTE"
        ? Math.max(v.total - v.pagado, 0)
        : 0,
  }));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Ventas</h1>
        <p className="text-sm text-slate-500">
          Ingresos y egresos del consultorio · {rows.length} movimientos
        </p>
      </div>
      <VentasTable ventas={rows} mesInicial={hoyIso().slice(0, 7)} />
    </div>
  );
}
