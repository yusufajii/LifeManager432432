interface SpiderChartProps {
  scores: { label: string; value: number }[];
}

const cx = 150;
const cy = 150;
const radius = 104;

function point(index: number, distance: number) {
  const angle = -Math.PI / 2 + (index * Math.PI * 2) / 5;
  return { x: cx + Math.cos(angle) * distance, y: cy + Math.sin(angle) * distance };
}

function polygonPoints(distance: number) {
  return Array.from({ length: 5 }, (_, index) => {
    const p = point(index, distance);
    return `${p.x},${p.y}`;
  }).join(' ');
}

export default function SpiderChart({ scores }: SpiderChartProps) {
  const safeScores = scores.map((score) => ({ ...score, value: Math.max(0, Math.min(100, Number(score.value) || 0)) }));
  const dataPoints = safeScores.map((score, index) => {
    const p = point(index, radius * (score.value / 100));
    return `${p.x},${p.y}`;
  }).join(' ');

  return (
    <section className="rounded-2xl border border-ink-700 bg-ink-900/60 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-accent">Daily performance</p>
          <h4 className="mt-2 font-sans text-2xl text-ink-100">Five aspect score</h4>
        </div>
        <span className="font-sans text-xs text-ink-500">/ 100</span>
      </div>
      <div className="mt-4 flex flex-col items-center gap-5 md:flex-row md:justify-center">
        <svg viewBox="0 0 300 300" role="img" aria-label="Spider chart of the five daily aspect scores" className="h-72 w-72 overflow-visible">
          {/* PERBAIKAN: Ubah (level / 10) menjadi (level / 100) */}
          {[20, 40, 60, 80, 100].map((level) => (
            <polygon 
              key={level} 
              points={polygonPoints(radius * (level / 100))} 
              fill="none" 
              stroke="rgb(49 57 73)" 
              strokeWidth="1" 
            />
          ))}
          {safeScores.map((score, index) => { 
            const end = point(index, radius); 
            const label = point(index, radius + 22); 
            return (
              <g key={score.label}>
                <line x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="rgb(49 57 73)" strokeWidth="1" />
                <text x={label.x} y={label.y} textAnchor="middle" dominantBaseline="middle" className="fill-ink-100 font-sans text-[9px]">
                  {score.label}
                </text>
              </g>
            ); 
          })}
          <polygon points={dataPoints} fill="rgb(212 175 55 / 0.24)" stroke="rgb(212 175 55)" strokeWidth="2" />
          {safeScores.map((score, index) => { 
            const p = point(index, radius * (score.value / 100)); 
            return <circle key={score.label} cx={p.x} cy={p.y} r="3.5" fill="rgb(212 175 55)" />; 
          })}
        </svg>
        <div className="grid w-full max-w-xs grid-cols-2 gap-x-5 gap-y-3">
          {safeScores.map((score) => (
            <div key={score.label} className="flex items-center justify-between gap-3 border-b border-ink-700/70 pb-2 text-xs">
              <span className="text-ink-400">{score.label}</span>
              <span className="font-sans text-accent">{score.value.toFixed(1)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}