import type { HallazgoOdontograma } from "@/lib/types";

const COLORES: Record<string, string> = {
  CA: "#ef4444", // Caries
  CO: "#8b5cf6", // Corona
  RA: "#64748b", // Restauración amalgama
  RR: "#10b981", // Restauración resina
  FR: "#f59e0b", // Fractura
  EI: "#be123c", // Extracción indicada
  AU: "#94a3b8", // Ausente
};
const colorDe = (codigo: string) => COLORES[codigo] ?? "#0ea5e9";

const SUPERIOR = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const INFERIOR = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

const CELL = 38; // ancho por diente
const SIZE = 28; // lado del diagrama del diente
const GAP_MEDIO = 14; // separación en la línea media

type Lado = "top" | "bottom" | "left" | "right" | "center";

function ladoDeSuperficie(superficie: string, diente: number): Lado | "full" | null {
  const cuadrante = Math.floor(diente / 10);
  const sup = superficie.trim().toUpperCase();
  if (sup === "DIENTE_COMPLETO" || sup === "DIENTE COMPLETO") return "full";
  if (sup === "O" || sup === "I") return "center";
  if (sup === "V") return cuadrante <= 2 ? "top" : "bottom";
  if (sup === "L" || sup === "P") return cuadrante <= 2 ? "bottom" : "top";
  if (sup === "M") return cuadrante === 1 || cuadrante === 4 ? "right" : "left";
  if (sup === "D") return cuadrante === 1 || cuadrante === 4 ? "left" : "right";
  return null;
}

const POLIGONOS: Record<Lado, string> = {
  top: `0,0 ${SIZE},0 ${SIZE - 9},9 9,9`,
  bottom: `0,${SIZE} ${SIZE},${SIZE} ${SIZE - 9},${SIZE - 9} 9,${SIZE - 9}`,
  left: `0,0 9,9 9,${SIZE - 9} 0,${SIZE}`,
  right: `${SIZE},0 ${SIZE - 9},9 ${SIZE - 9},${SIZE - 9} ${SIZE},${SIZE}`,
  center: "",
};

function Diente({
  numero,
  hallazgos,
  x,
  numeroArriba,
}: {
  numero: number;
  hallazgos: HallazgoOdontograma[];
  x: number;
  numeroArriba: boolean;
}) {
  const propios = hallazgos.filter((h) => h.dienteFdi === String(numero));
  const completo = propios.find((h) => ladoDeSuperficie(h.superficie, numero) === "full");
  const porLado = new Map<Lado, HallazgoOdontograma>();
  for (const h of propios) {
    const lado = ladoDeSuperficie(h.superficie, numero);
    if (lado && lado !== "full") porLado.set(lado, h);
  }

  const yDiag = numeroArriba ? 16 : 0;
  const yNum = numeroArriba ? 11 : SIZE + 13;

  const fillDe = (lado: Lado) => {
    const h = porLado.get(lado);
    return h ? colorDe(h.condicionCodigo) : "#ffffff";
  };
  const titleDe = (lado: Lado) => {
    const h = porLado.get(lado);
    return h ? `${numero} ${h.superficie}: ${h.condicionNombre}` : `Diente ${numero}`;
  };

  return (
    <g transform={`translate(${x + (CELL - SIZE) / 2}, ${yDiag})`}>
      <text
        x={SIZE / 2}
        y={yNum - (numeroArriba ? 16 : 0)}
        textAnchor="middle"
        className="fill-slate-400 text-[10px]"
      >
        {numero}
      </text>
      {(["top", "bottom", "left", "right"] as Lado[]).map((lado) => (
        <polygon
          key={lado}
          points={POLIGONOS[lado]}
          fill={fillDe(lado)}
          stroke="#cbd5e1"
          strokeWidth="0.8"
        >
          <title>{titleDe(lado)}</title>
        </polygon>
      ))}
      <rect
        x={9}
        y={9}
        width={SIZE - 18}
        height={SIZE - 18}
        fill={fillDe("center")}
        stroke="#cbd5e1"
        strokeWidth="0.8"
      >
        <title>{titleDe("center")}</title>
      </rect>
      {completo ? (
        <>
          <rect
            x={-2}
            y={-2}
            width={SIZE + 4}
            height={SIZE + 4}
            fill={colorDe(completo.condicionCodigo)}
            fillOpacity="0.15"
            stroke={colorDe(completo.condicionCodigo)}
            strokeWidth="2"
            rx="4"
          >
            <title>{`${numero}: ${completo.condicionNombre}`}</title>
          </rect>
        </>
      ) : null}
    </g>
  );
}

export default function Odontograma({ hallazgos }: { hallazgos: HallazgoOdontograma[] }) {
  const ancho = 16 * CELL + GAP_MEDIO;
  const filaAlto = SIZE + 20;

  const xDe = (i: number) => i * CELL + (i >= 8 ? GAP_MEDIO : 0);

  const condiciones = new Map<string, string>();
  for (const h of hallazgos) condiciones.set(h.condicionCodigo, h.condicionNombre);

  return (
    <div>
      <svg viewBox={`0 0 ${ancho} ${filaAlto * 2 + 16}`} className="w-full">
        <line
          x1={8 * CELL + GAP_MEDIO / 2}
          x2={8 * CELL + GAP_MEDIO / 2}
          y1={0}
          y2={filaAlto * 2 + 12}
          stroke="#e2e8f0"
          strokeDasharray="3 4"
        />
        <g>
          {SUPERIOR.map((n, i) => (
            <Diente key={n} numero={n} hallazgos={hallazgos} x={xDe(i)} numeroArriba />
          ))}
        </g>
        <g transform={`translate(0, ${filaAlto + 16})`}>
          {INFERIOR.map((n, i) => (
            <Diente key={n} numero={n} hallazgos={hallazgos} x={xDe(i)} numeroArriba={false} />
          ))}
        </g>
      </svg>
      {condiciones.size > 0 ? (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
          {[...condiciones.entries()].map(([codigo, nombre]) => (
            <span key={codigo} className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: colorDe(codigo) }}
              />
              {nombre}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
