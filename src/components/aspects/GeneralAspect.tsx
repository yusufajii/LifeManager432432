import { Camera, CheckCircle2, Circle, HeartPulse, Moon, WalletCards } from 'lucide-react';
import type { DailyPayload } from '@/types';
import SpiderChart from '@/components/SpiderChart';

interface GeneralAspectProps { data: DailyPayload; }

const value = (item: unknown, fallback = '—') => item === null || item === undefined || item === '' ? fallback : String(item);

export default function GeneralAspect({ data }: GeneralAspectProps) {
  const activity = data.aspects?.activity ?? { activities: [], routine_checklist: {} };
  const finance = data.aspects?.finance ?? { outcomes: [], incomes: [] };
  const health = data.aspects?.health ?? { metrics: {}, visual: {} };
  const faith = data.aspects?.faith ?? { prayers: {} };
  const reflection = data.aspects?.reflection ?? { mood: '', self_satisfaction: 0, daily_goals: [], life_satisfaction: {}, thoughts: [], messages: [] };
  const completedRoutine = Object.values(activity.routine_checklist ?? {}).filter(Boolean).length;
  const routineTotal = Object.keys(activity.routine_checklist ?? {}).length;
  const scoreByElement = new Map((data.scoring ?? []).map((item) => [item.element, Number(item.score) || 0]));
  const score = scoreByElement.get('overall_score') ?? 0;
  const title = value(data.title_of_the_day, value(reflection.mood, 'A quiet day'));
  const summary = value(data.day_summarize, 'A concise reflection across the important moments of your day.');
  const photo = data.photo_of_the_day || health.visual?.photo_of_the_day || health.visual?.body_photo_url || health.visual?.face_photo_url;
  const directPhoto = photo?.replace('https://drive.google.com/uc?export=view&id=', 'https://drive.google.com/thumbnail?id=') || photo;
  const parseTime = (time: string) => {
    const match = time.match(/(\d{1,2}):(\d{2})/);
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
  };
  const sleepStart = parseTime(health.metrics?.sleep_start_time ?? '');
  const sleepEnd = parseTime(health.metrics?.sleep_end_time ?? '');
  const sleepMinutes = sleepStart !== null && sleepEnd !== null ? (sleepEnd >= sleepStart ? sleepEnd - sleepStart : 1440 - sleepStart + sleepEnd) : 0;
  const sleepLabel = sleepMinutes ? `${Math.floor(sleepMinutes / 60)}h ${sleepMinutes % 60}m` : '—';
  const income = finance.incomes?.reduce((sum, item) => sum + (Number((item as unknown as Record<string, unknown>).amount ?? (item as unknown as Record<string, unknown>).value ?? item.income ?? 0) || 0), 0) ?? 0;
  const spend = finance.outcomes?.reduce((sum, item) => sum + (Number(item.cost ?? (item as unknown as Record<string, unknown>).amount ?? 0) || 0), 0) ?? 0;
  const prayers = Object.values(faith.prayers ?? {}).filter(Boolean).length;
  const prayerTotal = Object.keys(faith.prayers ?? {}).length;
  const goals = Array.isArray(reflection.daily_goals) ? reflection.daily_goals : [];
  const activityScore = scoreByElement.get('activity_score') ?? 0;
  const financeScore = scoreByElement.get('finance_score') ?? 0;
  const healthScore = scoreByElement.get('health_score') ?? 0;
  const faithScore = scoreByElement.get('faith_score') ?? 0;
  const reflectionScore = scoreByElement.get('reflection_score') ?? 0;
  const categoryGroups = Object.entries(activity.activities?.reduce<Record<string, { count: number; minutes: number }>>((groups, item) => { const category = item.category?.trim() || 'Uncategorized'; const toMinutes = (time: string) => { const [hours, minutes] = time.split(':').map(Number); return Number.isFinite(hours) && Number.isFinite(minutes) ? hours * 60 + minutes : 0; }; const duration = Math.max(0, toMinutes(item.end_time) - toMinutes(item.start_time)); groups[category] = { count: (groups[category]?.count ?? 0) + 1, minutes: (groups[category]?.minutes ?? 0) + duration }; return groups; }, {}) ?? {}).sort(([, a], [, b]) => b.minutes - a.minutes);

  return <div className="flex flex-col gap-6">
    <div className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
      <section className="relative isolate overflow-hidden rounded-2xl border border-ink-700 bg-ink-900 p-6"><div className="relative z-10"><p className="text-[10px] uppercase tracking-[0.24em] text-accent">General review</p><h3 className="mt-3 font-sans text-3xl text-ink-50">{title}</h3><p className="mt-2 max-w-md text-sm leading-6 text-ink-400">{summary}</p><div className="mt-6 flex items-end gap-3"><span className="font-sans text-5xl text-accent">{score || '—'}</span><span className="mb-2 text-xs uppercase tracking-wider text-ink-400">score of the day / 10</span></div></div></section>
      <section className="relative aspect-square overflow-hidden rounded-2xl border border-ink-700 bg-ink-900"><div className="absolute inset-0 bg-ink-800" />{directPhoto ? <img src={directPhoto} alt="Photo of the day" className="absolute inset-0 size-full object-cover opacity-75" /> : <div className="relative flex size-full flex-col items-center justify-center gap-3 text-ink-500"><Camera size={28} /><span className="text-xs uppercase tracking-wider">No photo of the day</span></div>}<div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/90 to-transparent p-5"><p className="text-[10px] uppercase tracking-[0.2em] text-ink-300">Photo of the day</p></div></section>
    </div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Metric icon={CheckCircle2} label="Routine" value={`${completedRoutine}/${routineTotal || '—'}`} detail="Completed" />
      <Metric icon={HeartPulse} label="Health" value={sleepLabel} detail="Sleep duration" />
      <Metric icon={WalletCards} label="Balance" value={`${income - spend}`} detail={`Income ${income} · Spend ${spend}`} />
      <Metric icon={Moon} label="Faith" value={`${prayers}/${prayerTotal || '—'}`} detail="Prayers" />
    </div>
    <SpiderChart scores={[{ label: 'Activity', value: activityScore }, { label: 'Finance', value: financeScore }, { label: 'Health', value: healthScore }, { label: 'Faith', value: faithScore }, { label: 'Reflection', value: reflectionScore }]} />
    <section className="rounded-2xl border border-ink-700 bg-ink-900/60 p-5"><h4 className="mb-4 text-[10px] uppercase tracking-[0.2em] text-ink-400">Activity category groups</h4>{categoryGroups.length ? <div className="grid gap-3 sm:grid-cols-2">{categoryGroups.map(([category, summary]) => <div key={category} className="flex items-center justify-between rounded-xl border border-ink-800 bg-ink-950/40 px-4 py-3"><div><p className="text-sm text-ink-100">{category}</p><p className="mt-1 text-xs text-ink-500">{summary.count} activit{summary.count === 1 ? 'y' : 'ies'}</p></div><p className="font-sans text-sm text-accent">{Math.floor(summary.minutes / 60)}h {summary.minutes % 60}m</p></div>)}</div> : <p className="text-sm text-ink-500">No activities recorded.</p>}</section>
    <div className="grid gap-4 lg:grid-cols-2"><section className="rounded-2xl border border-ink-700 bg-ink-900/60 p-5"><h4 className="mb-4 text-[10px] uppercase tracking-[0.2em] text-ink-400">Today&apos;s highlights</h4><div className="flex flex-col gap-3 text-sm text-ink-300"><p><span className="text-accent">Mood</span> · {value(reflection.mood, 'No mood recorded')}</p><p><span className="text-accent">Place</span> · {value(reflection.place)}</p><p><span className="text-accent">Weather</span> · {value(reflection.weather)}</p><p><span className="text-accent">Music</span> · {value(reflection.music)}</p></div></section><section className="rounded-2xl border border-ink-700 bg-ink-900/60 p-5"><h4 className="mb-4 text-[10px] uppercase tracking-[0.2em] text-ink-400">Daily goals</h4><div className="flex flex-col gap-3">{goals.length ? goals.slice(0, 4).map((goal, index) => { const item = typeof goal === 'string' ? { title: goal, achieved: false } : goal ?? { title: '', achieved: false }; return <div key={index} className="flex items-center gap-3 text-sm text-ink-300">{item.achieved ? <CheckCircle2 size={13} className="text-success" /> : <Circle size={13} className="text-ink-500" />}{value(item.title)}</div>; }) : <p className="text-sm text-ink-500">No goals recorded.</p>}</div></section></div>
  </div>;
}

function Metric({ icon: Icon, label, value: metricValue, detail }: { icon: typeof CheckCircle2; label: string; value: string; detail: string }) { return <div className="rounded-xl border border-ink-700 bg-ink-900/50 p-4"><Icon size={17} className="text-accent" /><p className="mt-3 text-[10px] uppercase tracking-wider text-ink-500">{label}</p><p className="mt-1 font-sans text-xl text-ink-100">{metricValue}</p><p className="mt-1 text-[11px] text-ink-500">{detail}</p></div>; }
