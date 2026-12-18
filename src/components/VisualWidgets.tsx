import { YearBucket } from '../types/analysis';

/** Semicircle radial arc gauge for 0..max scores (e.g. ODI 0..20) */
export function ArcGauge({
  value,
  max = 20,
  size = 112,
  color = 'var(--opportunity)',
  label,
}: {
  value: number;
  max?: number;
  size?: number;
  color?: string;
  label?: string;
}) {
  const pct = Math.max(0, Math.min(1, value / max));
  const stroke = 9;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2 + 4;
  const circ = Math.PI * r;
  const dashOffset = circ * (1 - pct);

  return (
    <div className="inline-flex flex-col items-center">
      <svg width={size} height={size / 2 + 16} viewBox={`0 0 ${size} ${size / 2 + 16}`}>
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
        <text
          x={cx}
          y={cy - 4}
          textAnchor="middle"
          fontSize="20"
          fontWeight="700"
          fill="var(--ink)"
          className="num"
        >
          {value.toFixed(1)}
        </text>
        <text
          x={cx}
          y={cy + 10}
          textAnchor="middle"
          fontSize="10"
          fill="var(--ink-subtle)"
          className="num"
        >
          / {max}
        </text>
      </svg>
      {label && <span className="text-[11px] text-[var(--ink-muted)] -mt-1">{label}</span>}
    </div>
  );
}

/** Compact inline SVG sparkline for trend buckets */
export function MiniSparkline({
  data,
  color = 'var(--accent)',
  width = 88,
  height = 24,
}: {
  data: YearBucket[] | number[];
  color?: string;
  width?: number;
  height?: number;
}) {
  const vals = data.map((d) => (typeof d === 'number' ? d : d.count));
  if (vals.length < 2) return null;
  const max = Math.max(1, ...vals);
  const pts = vals.map((v, i) => {
    const x = (i / (vals.length - 1)) * (width - 4) + 2;
    const y = height - 3 - (v / max) * (height - 6);
    return `${x},${y}`;
  });
  const areaPts = `2,${height - 2} ${pts.join(' ')} ${width - 2},${height - 2}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <polygon points={areaPts} fill={color} fillOpacity="0.12" />
      <polyline
        points={pts.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Horizontal single-value meter bar */
export function MeterBar({
  value,
  max = 10,
  color = 'var(--accent)',
  height = 6,
}: {
  value: number;
  max?: number;
  color?: string;
  height?: number;
}) {
  const pct = Math.max(2, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div
      className="w-full rounded-full overflow-hidden bg-[var(--surface-hover)]"
      style={{ height }}
    >
      <div
        className="h-full rounded-full"
        style={{ width: `${pct}%`, backgroundColor: color, transition: 'width 0.4s ease' }}
      />
    </div>
  );
}

/** Two-segment proportion bar (e.g., active vs stale, pain vs neutral) */
export function SplitBar({
  primaryPct,
  primaryColor = 'var(--opportunity)',
  secondaryColor = 'var(--warn)',
  primaryLabel,
  secondaryLabel,
}: {
  primaryPct: number;
  primaryColor?: string;
  secondaryColor?: string;
  primaryLabel: string;
  secondaryLabel: string;
}) {
  const p = Math.max(0, Math.min(100, Math.round(primaryPct)));
  return (
    <div className="space-y-1.5 w-full">
      <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-[var(--surface-hover)]">
        <div style={{ width: `${p}%`, backgroundColor: primaryColor }} className="h-full" />
        <div style={{ width: `${100 - p}%`, backgroundColor: secondaryColor }} className="h-full" />
      </div>
      <div className="flex justify-between text-[11px] num text-[var(--ink-muted)]">
        <span className="inline-flex items-center gap-1">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: primaryColor }} />
          {primaryLabel} {p}%
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: secondaryColor }} />
          {secondaryLabel} {100 - p}%
        </span>
      </div>
    </div>
  );
}

/** Visual 0..20 ODI color ruler */
export function OdiRuler({ score }: { score: number }) {
  const pct = Math.max(0, Math.min(100, (score / 20) * 100));
  return (
    <div className="w-full space-y-1.5">
      <div className="relative h-3 w-full rounded-full overflow-hidden flex">
        <div className="h-full w-1/2 bg-[#cbd5e1] dark:bg-[#334155]" />
        <div className="h-full w-[10%] bg-[#93c5fd] dark:bg-[#2563eb]" />
        <div className="h-full w-[15%] bg-[#3b82f6] dark:bg-[#3b82f6]" />
        <div className="h-full w-[25%] bg-[#0f766e] dark:bg-[#10b981]" />
        <div
          className="absolute top-0 bottom-0 w-1 bg-[var(--ink)] rounded-full"
          style={{ left: `calc(${pct}% - 2px)` }}
        />
      </div>
      <div className="flex justify-between text-[10px] num text-[var(--ink-subtle)]">
        <span>0</span>
        <span>10</span>
        <span>12</span>
        <span>15</span>
        <span>20</span>
      </div>
    </div>
  );
}

/** Visual 4-week Gantt roadmap strip */
export function RoadmapGantt({ steps }: { steps: string[] }) {
  const colors = ['var(--accent)', 'var(--accent)', 'var(--opportunity)', 'var(--opportunity)'];
  return (
    <div className="space-y-2">
      {steps.slice(0, 4).map((step, i) => {
        const clean = step.replace(/^Week \d+:\s*/i, '');
        return (
          <div key={i} className="space-y-1">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="text-[var(--ink)] truncate">{clean}</span>
              <span className="num text-[10px] text-[var(--ink-subtle)] shrink-0">W{i + 1}</span>
            </div>
            <div className="grid grid-cols-4 gap-1 h-1.5">
              {[0, 1, 2, 3].map((col) => (
                <div
                  key={col}
                  className="rounded-full"
                  style={{
                    backgroundColor: col === i ? colors[i] : 'var(--surface-hover)',
                  }}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
