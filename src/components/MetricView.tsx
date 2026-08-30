import { useEffect, useState } from 'react';
import { RotateCcw, Save, Pencil, X } from 'lucide-react';
import { DEFAULT_METRICS, loadMetrics, metricLabels, resetMetrics, saveMetrics, type MetricConfig } from '@/scoring';

const groups: Array<[string, Array<keyof MetricConfig>]> = [
  ['GLOBAL ASPECTS WEIGHT', ['activityGlobalWeight', 'faithGlobalWeight', 'healthGlobalWeight', 'financeGlobalWeight', 'reflectionGlobalWeight']],
  ['ACTIVITY AND FAITH', ['activityRoutineWeight', 'faithPrayerWeight', 'maxActivityLogs']],
  ['HEALTH', ['healthHabitsWeight', 'healthNumericWeight', 'stepsTarget', 'waterTargetMl', 'sleepTargetHours', 'caloriesTarget', 'proteinTarget', 'sleepOffsetPenalty', 'intakeOffsetPenalty']],
  ['FINANCE', ['financeIncomeWeight', 'financeSpendPenalty', 'maxSpend']],
  ['REFLECTION', ['reflectionSelfWeight', 'reflectionStressWeight', 'reflectionGoalWeight', 'reflectionLifeWeight']],
];

export default function MetricView() {
  const [metrics, setMetrics] = useState<MetricConfig>(DEFAULT_METRICS);
  const [draft, setDraft] = useState<MetricConfig>(DEFAULT_METRICS);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState('');
  useEffect(() => { const saved = loadMetrics(); setMetrics(saved); setDraft(saved); }, []);
  const update = (key: keyof MetricConfig, value: string) => setDraft(current => ({ ...current, [key]: Number(value) || 0 }));
  const save = () => { saveMetrics(draft); setMetrics(draft); setEditing(false); setStatus('Metric tersimpan.'); };
  const cancel = () => { setDraft(metrics); setEditing(false); };
  return <main className="flex-1 overflow-y-auto bg-ink-950 px-8 py-10 text-ink-100"><div className="mx-auto max-w-5xl"><div className="mb-8 flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs uppercase tracking-[0.2em] text-accent">Scoring engine</p><h2 className="mt-2 font-sans text-4xl font-500 text-ink-50">Metric</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-ink-400">Calculate the proporsional daily score based on pre-defined metrics</p></div>{editing ? <div className="flex gap-2"><button type="button" onClick={cancel} className="inline-flex items-center gap-2 rounded-lg border border-ink-700 px-4 py-2 text-sm"><X size={16} />Cancel</button><button type="button" onClick={save} className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm text-ink-950"><Save size={16} />Save</button></div> : <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-2 rounded-lg border border-accent px-4 py-2 text-sm text-accent"><Pencil size={16} />EDIT</button>}</div><div className="flex flex-col gap-6">{groups.map(([group, keys]) => <section key={group} className="rounded-xl border border-ink-700/70 bg-ink-900/60 p-6"><h3 className="mb-5 text-lg font-500 text-accent">{group}</h3><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{keys.map(key => <label key={key} className="flex flex-col gap-2 text-xs uppercase tracking-wider text-ink-400">{metricLabels[key]}<input disabled={!editing} type="number" min="0" step="0.01" value={draft[key]} onChange={e => update(key, e.target.value)} className="rounded-lg border border-ink-700 bg-ink-950 px-3 py-2.5 text-sm normal-case tracking-normal text-ink-100 outline-none disabled:cursor-not-allowed disabled:opacity-60 focus:border-accent" /></label>)}</div></section>)}</div><div className="mt-8 flex gap-3">{editing && <button type="button" onClick={() => { const next = resetMetrics(); setDraft(next); setMetrics(next); setStatus('Default metric dipulihkan.'); }} className="inline-flex items-center gap-2 rounded-lg border border-ink-700 px-4 py-2.5 text-sm"><RotateCcw size={16} />Reset defaults</button>}{status && <p className="self-center text-sm text-accent" role="status">{status}</p>}</div></div></main>;
}
