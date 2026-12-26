import type { ReactNode } from "react";
import { fmt } from "@/lib/data";

// Gráficos em SVG próprio, sem biblioteca externa (como na prévia aprovada).
// Rótulos são texto React/SVG, sempre escapados pelo React.

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

export function RankList<T>({
  items,
  label,
  meta,
  value,
}: {
  items: T[];
  label: (item: T) => string;
  meta: (item: T) => string;
  value: (item: T) => number;
}) {
  if (items.length === 0) return <p className="small">Nada encontrado para essa busca.</p>;
  return (
    <div>
      {items.map((item, i) => (
        <div className="row" key={`${label(item)}-${i}`}>
          <div>
            <strong>
              {i + 1}. {label(item)}
            </strong>
            <div className="meta">{meta(item)}</div>
          </div>
          <strong>{fmt(value(item))}</strong>
        </div>
      ))}
    </div>
  );
}

export function BarChart<T>({
  items,
  label,
  value,
}: {
  items: T[];
  label: (item: T) => string;
  value: (item: T) => number;
}) {
  const W = 640, H = 420, P = 58, B = 118;
  const max = Math.max(...items.map(value), 1);
  const bw = (W - P - 16) / Math.max(items.length, 1);
  return (
    <>
    {/* Celular: barras horizontais legíveis, sem rolagem lateral. */}
    <div className="chart-mobile">
      {items.map((item, i) => (
        <div className="hbar" key={`${label(item)}-${i}`}>
          <div className="hbar-head">
            <span className="hbar-name" title={label(item)}>{label(item)}</span>
            <strong className="hbar-value">{fmt(value(item))}</strong>
          </div>
          <div className="hbar-track">
            <div
              className="hbar-fill"
              style={{ width: `${Math.max((value(item) / max) * 100, 1.5)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
    <div className="chartwrap chart-desktop">
      <svg viewBox={`0 0 ${W} ${H}`} role="img">
        {[0, 1, 2, 3, 4].map((i) => {
          const y = P + ((H - P - B) * i) / 4;
          return (
            <g key={i}>
              <line x1={P} y1={y} x2={W - 8} y2={y} stroke="currentColor" opacity={0.14} />
              <text x={P - 6} y={y + 4} textAnchor="end" fill="currentColor" opacity={0.6} fontSize={11}>
                {fmt(max * (1 - i / 4))}
              </text>
            </g>
          );
        })}
        {items.map((item, i) => {
          const h = (value(item) / max) * (H - P - B);
          const bx = P + i * bw + bw * 0.16;
          const by = H - B - h;
          const cx = bx + bw * 0.34;
          return (
            <g key={`${label(item)}-${i}`}>
              <rect
                x={bx} y={by} width={bw * 0.68} height={h}
                fill="rgba(34,197,94,.8)" stroke="rgba(34,197,94,1)"
              >
                <title>{`${label(item)}: ${fmt(value(item))}`}</title>
              </rect>
              <text
                x={cx} y={H - B + 14} textAnchor="end" fill="currentColor" opacity={0.75}
                fontSize={11.5} transform={`rotate(-38 ${cx} ${H - B + 14})`}
              >
                {label(item)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
    </>
  );
}

export function LineChart({
  series,
}: {
  series: { data: [string, number][]; color: string; scale: number }[];
}) {
  const W = 640, H = 360, P = 58, B = 44;
  const max = Math.max(...series.flatMap((s) => s.data.map((d) => d[1] * s.scale)), 1);
  const months = series[0]?.data ?? [];
  return (
    <div className="chartwrap linechart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img">
        {series.map((s, si) => (
          <polyline
            key={si}
            points={s.data
              .map(
                (d, i) =>
                  `${P + (i * (W - P - 16)) / Math.max(s.data.length - 1, 1)},${H - B - ((d[1] * s.scale) / max) * (H - P - B)}`,
              )
              .join(" ")}
            fill="none"
            stroke={s.color}
            strokeWidth={3}
          />
        ))}
        {[0, 12, 24, 36, 48].map((i) =>
          months[i] ? (
            <text
              key={i} x={P + (i * (W - P - 16)) / 59} y={H - 14}
              fill="currentColor" opacity={0.6} fontSize={12}
            >
              {months[i][0].slice(0, 4)}
            </text>
          ) : null,
        )}
      </svg>
    </div>
  );
}
