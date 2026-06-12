export interface Paciente {
  id: string;
  nombre: string;
  nombrePila: string;
  dni: string;
  edad: number | null;
  sexo: string;
  correo: string;
  tipo: string; // PACIENTE | PROVEEDOR
  comoNosConocio: string;
  telefono: string;
  direccion: string;
}

export interface Cita {
  id: string;
  pacienteId: string;
  pacienteNombre: string;
  fecha: string; // ISO yyyy-mm-dd
  hora: string; // HH:mm
  horaFin: string; // HH:mm
  tipoPaciente: string;
  estado: string;
  servicioId: string;
  servicioNombre: string;
  detalle: string;
}

export interface Venta {
  id: string;
  fecha: string; // ISO yyyy-mm-dd
  hora: string;
  usuario: string;
  gestion: "INGRESO" | "EGRESO";
  tipoGestion: string;
  clienteId: string;
  clienteNombre: string;
  forma: string;
  metodoPago: string;
  masDetalles: string;
  anticipo: number;
  status: string;
  /** Suma del detalle (precio × cantidad − descuento); si no hay detalle, el anticipo. */
  total: number;
  /** Anticipo + abonos registrados. */
  pagado: number;
  items: VentaItem[];
}

export interface VentaItem {
  productoId: string;
  productoNombre: string;
  precio: number;
  cantidad: number;
  descuento: number;
}

export interface Servicio {
  codigo: string;
  nombre: string;
  costo: number;
  precio: number;
  categoria: string;
  subCategoria: string;
}

export interface HallazgoOdontograma {
  id: string;
  clienteId: string;
  fecha: string;
  dienteFdi: string;
  superficie: string; // O, V, L, M, D o DIENTE_COMPLETO
  condicionCodigo: string;
  condicionNombre: string;
  observacion: string;
}
