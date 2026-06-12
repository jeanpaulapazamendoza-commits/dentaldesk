import { fmtMes, money } from "@/lib/format";

export interface MonthPoint {
  mes: string; // yyyy-mm
  ingresos: number;
  egresos: number;
}

export default function RevenueChart({ data }: { data: MonthPoint[] }) {
  const W = 760;
  const H = 230;
  const padL = 10;
  const padB = 28;
  const chartH = H - padB;
  const max = Math.max(1, ...data.map((d) => Math.max(d.ingresos, d.egresos)));
  const slot = (W - padL * 2) / Math.max(1, data.length);
  const barW = Math.min(18, slot / 3);

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line
            key={f}
            x1={padL}
            x2={W - padL}
            y1={chartH - chartH * f}
            y2={chartH - chartH * f}
            stroke="#e2e8f0"
            strokeDasharray="3 4"
          />
        ))}
        {data.map((d, i) => {
          const cx = padL + slot * i + slot / 2;
          const hIng = (d.ingresos / max) * (chartH - 10);
          const hEgr = (d.egresos / max) * (chartH - 10);
          return (
            <g key={d.mes}>
              <rect
                x={cx - barW - 2}
                y={chartH - hIng}
                width={barW}
                height={Math.max(hIng, 1)}
                rx={3}
                className="fill-teal-500"
              >
                <title>{`${fmtMes(d.mes)} · Ingresos: ${money(d.ingresos)}`}</title>
              </rect>
              <rect
                x={cx + 2}
                y={chartH - hEgr}
                width={barW}
                height={Math.max(hEgr, 1)}
                rx={3}
                className="fill-rose-400"
              >
                <title>{`${fmtMes(d.mes)} · Egresos: ${money(d.egresos)}`}</title>
              </rect>
              <text
                x={cx}
                y={H - 8}
                textAnchor="middle"
                className="fill-slate-400 text-[11px]"
              >
                {fmtMes(d.mes)}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="mt-2 flex items-center gap-5 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-teal-500" /> Ingresos
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" /> Egresos
        </span>
      </div>
    </div>
  );
}
