import { fetchTab } from "./sheets";
import { parseNum, toHora, toIso } from "./format";
import type {
  Cita,
  HallazgoOdontograma,
  Paciente,
  Servicio,
  Venta,
  VentaItem,
} from "./types";

function dataRows(rows: string[][]): string[][] {
  return rows.slice(1).filter((r) => r.some((c) => c.trim() !== ""));
}

export async function getServicios(): Promise<Servicio[]> {
  const [prod, cat, sub] = await Promise.all([
    fetchTab("PRODUCTOS"),
    fetchTab("CATEGORIA"),
    fetchTab("SUB CATEGORIA"),
  ]);
  const catMap = new Map(dataRows(cat).map((r) => [r[0], r[1]]));
  const subMap = new Map(dataRows(sub).map((r) => [r[0], r[1]]));
  return dataRows(prod).map((r) => ({
    codigo: r[0],
    nombre: r[1],
    costo: parseNum(r[2] ?? ""),
    precio: parseNum(r[3] ?? ""),
    categoria: catMap.get(r[5]) ?? r[5] ?? "",
    subCategoria: subMap.get(r[6]) ?? r[6] ?? "",
  }));
}

export async function getPacientes(): Promise<Paciente[]> {
  const [rows, formas] = await Promise.all([
    fetchTab("CLIENTES"),
    fetchTab("COMO NOS CONOCIO"),
  ]);
  const formaMap = new Map(dataRows(formas).map((r) => [r[0], r[1]]));
  return dataRows(rows).map((r) => ({
    id: r[0],
    nombre: r[1] ?? "",
    nombrePila: r[2] ?? "",
    dni: (r[3] ?? "").replace(/\.0$/, ""),
    edad: r[4] ? Math.round(parseNum(r[4])) : null,
    sexo: r[5] ?? "",
    correo: r[6] ?? "",
    tipo: r[7] ?? "",
    comoNosConocio: formaMap.get(r[8]) ?? r[8] ?? "",
    telefono: (r[9] ?? "").replace(/\.0$/, ""),
    direccion: r[10] ?? "",
  }));
}

export async function getCitas(): Promise<Cita[]> {
  const [rows, servicios] = await Promise.all([fetchTab("Agenda"), getServicios()]);
  const servMap = new Map(servicios.map((s) => [s.codigo, s.nombre]));
  return dataRows(rows)
    .filter((r) => (r[7] ?? "").trim() !== "" && toIso(r[8] ?? "") !== "")
    .map((r) => ({
      id: r[0],
      pacienteId: r[6] ?? "",
      pacienteNombre: r[7] ?? "",
      fecha: toIso(r[8] ?? ""),
      hora: toHora(r[9] ?? ""),
      horaFin: toHora(r[10] ?? ""),
      tipoPaciente: r[11] ?? "",
      estado: r[12] ?? "",
      servicioId: r[13] ?? "",
      servicioNombre: servMap.get(r[13]) ?? "",
      detalle: r[14] ?? "",
    }))
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
}

export async function getVentas(): Promise<Venta[]> {
  const [rows, detalleRows, abonoRows, servicios] = await Promise.all([
    fetchTab("VENTAS"),
    fetchTab("DETALLE VENTAS"),
    fetchTab("ABONOS"),
    getServicios(),
  ]);
  const servMap = new Map(servicios.map((s) => [s.codigo, s.nombre]));

  const itemsPorPedido = new Map<string, VentaItem[]>();
  for (const r of dataRows(detalleRows)) {
    const pedido = r[1];
    const item: VentaItem = {
      productoId: r[2] ?? "",
      productoNombre: servMap.get(r[2]) ?? r[2] ?? "",
      precio: parseNum(r[3] ?? ""),
      cantidad: parseNum(r[4] ?? "") || 1,
      descuento: parseNum(r[5] ?? ""),
    };
    const list = itemsPorPedido.get(pedido) ?? [];
    list.push(item);
    itemsPorPedido.set(pedido, list);
  }

  const abonosPorVenta = new Map<string, number>();
  for (const r of dataRows(abonoRows)) {
    const folio = r[1];
    abonosPorVenta.set(folio, (abonosPorVenta.get(folio) ?? 0) + parseNum(r[4] ?? ""));
  }

  return dataRows(rows)
    .map((r) => {
      const items = itemsPorPedido.get(r[0]) ?? [];
      const totalDetalle = items.reduce(
        (acc, it) => acc + it.precio * it.cantidad - it.descuento,
        0,
      );
      const anticipo = parseNum(r[24] ?? "");
      const total = items.length > 0 ? totalDetalle : anticipo;
      return {
        id: r[0],
        fecha: toIso(r[2] ?? "") || toIso(r[1] ?? ""),
        hora: toHora(r[3] ?? ""),
        usuario: r[5] || (r[4] ?? "").split("@")[0],
        gestion: (r[6] === "EGRESO" ? "EGRESO" : "INGRESO") as Venta["gestion"],
        tipoGestion: r[8] ?? "",
        clienteId: r[10] ?? "",
        clienteNombre: r[11] ?? "",
        forma: r[14] ?? "",
        metodoPago: r[18] ?? "",
        masDetalles: r[23] ?? "",
        anticipo,
        status: r[28] ?? "",
        total,
        pagado: anticipo + (abonosPorVenta.get(r[0]) ?? 0),
        items,
      };
    })
    .filter((v) => v.fecha !== "")
    .sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora));
}

export async function getOdontograma(): Promise<HallazgoOdontograma[]> {
  const rows = await fetchTab("ODONTOGRAMA");
  return dataRows(rows).map((r) => ({
    id: r[0],
    clienteId: r[1] ?? "",
    fecha: toIso(r[3] ?? ""),
    dienteFdi: (r[4] ?? "").replace(/\.0$/, ""),
    superficie: r[5] ?? "",
    condicionCodigo: r[6] ?? "",
    condicionNombre: r[7] ?? "",
    observacion: r[8] ?? "",
  }));
}
