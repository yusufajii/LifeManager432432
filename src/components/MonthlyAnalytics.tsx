import { useEffect, useMemo, useState } from 'react';
import { fetchDateDetail, getDateKey } from '@/services/api';
import type { DailyPayload } from '@/types';

const palette = ['#d9a441', '#7f9f8b', '#b87961', '#8497b5', '#a78bba', '#c6a15b'];
const categories = ['Work', 'Exercise', 'Study', 'Meals', 'Rest', 'Other'];

function minutes(value: string) { const match = value?.match(/(\d{1,2}):(\d{2})/); return match ? Number(match[1]) * 60 + Number(match[2]) : null; }
function daysInMonth(year: number, month: number) { return new Date(year, month + 1, 0).getDate(); }

export default function MonthlyAnalytics({ year, month }: { year: number; month: number }) {
  const [records, setRecords] = useState<(DailyPayload | null)[]>([]);
  useEffect(() => { let cancelled = false; Promise.all(Array.from({ length: daysInMonth(year, month) }, (_, i) => fetchDateDetail(getDateKey(year, month, i + 1)).catch(() => null))).then(data => { if (!cancelled) setRecords(data); }); return () => { cancelled = true; }; }, [year, month]);

  const activities = useMemo(() => records.flatMap(r => r?.aspects?.activity?.activities ?? []), [records]);
  const totals = useMemo(() => activities.reduce((acc, a) => { const s = minutes(a.start_time), e = minutes(a.end_time); if (s === null || e === null) return acc; const duration = Math.max(15, (e === 0 ? 1440 : e) - s); const key = categories.includes(a.category) ? a.category : 'Other'; acc[key] = (acc[key] ?? 0) + duration; return acc; }, {} as Record<string, number>), [activities]);
  const totalMinutes = Object.values(totals).reduce((a, b) => a + b, 0);
  const slices = categories.filter(c => totals[c]).map(c => ({ category: c, value: totals[c], percent: totals[c] / totalMinutes }));

  return <section className="mt-10 space-y-6">
    <div><div className="text-[10px] uppercase tracking-[0.2em] text-ink-400">Activity analytics</div><h3 className="mt-2 font-sans text-3xl text-ink-100">How the month moved</h3></div>
    <div className="grid gap-5 xl:grid-cols-[280px_1fr]">
      <div className="rounded-2xl border border-ink-700 bg-ink-850 p-5"><h4 className="text-sm text-ink-200">Category allocation</h4><div className="mt-5 flex items-center gap-5"><Pie slices={slices} /><div className="space-y-2 text-xs">{slices.map((s, i) => <div key={s.category} className="flex items-center gap-2 text-ink-300"><span className="h-2 w-2 rounded-full" style={{ background: palette[i % palette.length] }} />{s.category}<span className="ml-auto font-sans text-ink-500">{Math.round(s.percent * 100)}%</span></div>)}</div></div></div>
      <Heatmap records={records} year={year} month={month} />
    </div>
  </section>;
}

function Pie({ slices }: { slices: { category: string; percent: number }[] }) { let cursor = 0; const paths = slices.map((s, i) => { const start = cursor * Math.PI * 2 - Math.PI / 2; cursor += s.percent; const end = cursor * Math.PI * 2 - Math.PI / 2; const large = s.percent > .5 ? 1 : 0; const p = `M 50 50 L ${50 + 42 * Math.cos(start)} ${50 + 42 * Math.sin(start)} A 42 42 0 ${large} 1 ${50 + 42 * Math.cos(end)} ${50 + 42 * Math.sin(end)} Z`; return <path key={s.category} d={p} fill={palette[i % palette.length]} stroke="#151a24" strokeWidth="1.5" />; }); return <svg viewBox="0 0 100 100" className="h-32 w-32 shrink-0" aria-label="Monthly activity allocation pie chart">{paths}</svg>; }

function Heatmap({ records, year, month }: { records: (DailyPayload | null)[]; year: number; month: number }) { const rows = Array.from({ length: 24 }, (_, h) => h); const cols = Array.from({ length: daysInMonth(year, month) }, (_, d) => d + 1); return <div className="overflow-x-auto rounded-2xl border border-ink-700 bg-ink-850 p-5"><h4 className="text-sm text-ink-200">Activity heatmap</h4><div className="mt-5 flex min-w-[760px] gap-2"><div className="flex flex-col gap-1 pt-5">{rows.map(h => <span key={h} className="h-4 w-8 text-[9px] text-ink-500">{h % 3 === 0 ? `${String(h).padStart(2, '0')}:00` : ''}</span>)}</div><div><div className="mb-1 flex gap-1">{cols.map(d => <span key={d} className="w-4 text-center font-sans text-[9px] text-ink-500">{d % 5 === 0 ? d : ''}</span>)}</div><div className="flex gap-1">{cols.map(d => <div key={d} className="flex flex-col gap-1">{rows.map(h => { const items = records[d - 1]?.aspects?.activity?.activities ?? []; const hit = items.find(a => { const s = minutes(a.start_time), e = minutes(a.end_time); return s !== null && e !== null && h * 60 >= s && h * 60 < (e === 0 ? 1440 : e); }); return <div key={h} title={hit ? `${hit.activity} · ${hit.start_time}–${hit.end_time}` : `${d} ${String(h).padStart(2, '0')}:00`} className="h-4 w-4 rounded-[3px] border border-ink-700/60" style={hit ? { background: palette[categories.indexOf(hit.category) % palette.length] ?? palette[5] } : undefined} />; })}</div>)}</div></div></div></div>; }
