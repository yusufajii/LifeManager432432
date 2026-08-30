import { Calendar } from 'lucide-react';
import { MONTHS, MONTHS_SHORT, YEARS } from '@/constants';

interface YearViewProps {
  year: number;
}

export default function YearView({ year }: YearViewProps) {
  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin bg-ink-950">
      <div className="px-8 py-8 max-w-5xl">
        <div className="flex items-center gap-2 text-ink-400 text-xs">
          <Calendar size={14} />
          <span className="tracking-wide">Year Overview</span>
        </div>
        <h2 className="font-sans text-5xl font-400 text-ink-50 mt-2">{year}</h2>

        {/* Year navigation */}
        <div className="flex items-center gap-3 mt-6">
          {YEARS.map((y) => (
            <div
              key={y}
              className={`px-3 py-1.5 rounded-lg text-sm font-sans transition-all duration-200 ${
                y === year
                  ? 'bg-accent text-ink-950 font-600'
                  : 'bg-ink-850 text-ink-400 border border-ink-700'
              }`}
            >
              {y}
            </div>
          ))}
        </div>

        {/* Month grid */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {MONTHS.map((month, idx) => (
            <div
              key={month}
              className="p-5 rounded-xl bg-ink-850 border border-ink-700 hover:border-accent/30 transition-all duration-200 group cursor-default"
            >
              <div className="flex items-baseline justify-between">
                <span className="font-sans text-xs text-ink-500">{MONTHS_SHORT[idx]}</span>
                <span className="font-sans text-xs text-ink-600">{String(idx + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="font-sans text-xl font-400 text-ink-100 mt-2 group-hover:text-accent transition-colors">
                {month}
              </h3>
              <div className="mt-4 h-1 rounded-full bg-ink-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-accent/40"
                  style={{ width: `${Math.random() * 60 + 20}%` }}
                />
              </div>
              <p className="text-[10px] text-ink-500 mt-2 font-sans">
                {Math.floor(Math.random() * 31) + 1} entries
              </p>
            </div>
          ))}
        </div>

        {/* Year stats */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
          <YearStat label="Total Entries" value="0" />
          <YearStat label="Avg Satisfaction" value="—" />
          <YearStat label="Routine Rate" value="—" />
          <YearStat label="Prayer Rate" value="—" />
        </div>
      </div>
    </div>
  );
}

function YearStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-4 rounded-xl bg-ink-850 border border-ink-700">
      <div className="text-[10px] uppercase tracking-[0.15em] text-ink-400">{label}</div>
      <div className="font-sans text-2xl text-ink-100 mt-2">{value}</div>
    </div>
  );
}
