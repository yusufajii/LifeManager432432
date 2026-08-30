import React, { useEffect, useRef, useState } from 'react';
import type { DailyPayload } from '@/types';
import { fetchDateDetail, getDateKey } from '@/services/api';
import { Calendar, ChevronRight, ChevronLeft, Check, Minus } from 'lucide-react';
import { MONTHS, getDaysInMonth, getFirstWeekdayOfMonth, WEEKDAYS } from '@/constants';

interface MonthViewProps {
  year: number;
  month: number;
}

const DEFAULT_CALENDAR_IMAGE = 'https://drive.google.com/thumbnail?id=15C7WxEyP9LirLRwxO3rpAPxmriL_w7nq&sz=w5000-h5000';

const emptyDay = (date: string) => ({
  day: Number(date.slice(-2)), date, title: 'NO ENTRY', photoUrl: DEFAULT_CALENDAR_IMAGE, overallScore: 0,
  aspects: { activity: 0, finance: 0, health: 0, faith: 0 },
  finance: { income: 0, outcome: 0 },
  metrics: { self_satisfaction: 0, stress_level: 0, sleep_activity_label: '', sleep_start_time: '', sleep_end_time: '', sleep_duration_hours: 0, calories_in: 0, protein_in: 0, steps: 0, bpm_max: 0, bpm_avg: 0, bpm_min: 0, o2_percent: 0, water_intake_ml: 0, sun_exposure_minutes: 0 },
  body: { weight_kg: 0, waist_cm: 0, chest_cm: 0 }, routineBools: {}, healthBools: {}, faithBools: {},
});

const toMonthDay = (payload: DailyPayload | null, date: string) => {
  const day = emptyDay(date);
  if (!payload) return day;
  const score = new Map((payload.scoring ?? []).map((item) => [item.element, Number(item.score) || 0]));
  const activity = payload.aspects?.activity;
  const health = payload.aspects?.health;
  const finance = payload.aspects?.finance;
  const metrics = health?.metrics ?? {};
  const visual = health?.visual ?? {};
  const satisfaction = payload.aspects?.reflection?.self_satisfaction ?? 0;
  const stressLevel = payload.aspects?.reflection?.stress_level ?? 0;
  const parseMinutes = (value: unknown) => { const match = String(value ?? '').match(/(\d{1,2}):(\d{2})/); return match ? Number(match[1]) * 60 + Number(match[2]) : null; };
  const sleepStart = parseMinutes(metrics.sleep_start_time);
  const sleepEnd = parseMinutes(metrics.sleep_end_time);
  const sleepDuration = sleepStart !== null && sleepEnd !== null ? (sleepEnd >= sleepStart ? sleepEnd - sleepStart : 1440 - sleepStart + sleepEnd) / 60 : 0;
  const bools = (value: unknown) => Object.fromEntries(Object.entries(value ?? {}).filter(([, v]) => typeof v === 'boolean'));
  const income = (finance?.incomes ?? []).reduce((sum, item) => sum + (Number(item.income) || 0), 0);
  const outcome = (finance?.outcomes ?? []).reduce((sum, item) => sum + (Number(item.cost) || 0), 0);
  return { ...day, title: payload.title_of_the_day || 'NO ENTRY', photoUrl: payload.photo_of_the_day || visual.photo_of_the_day || '', overallScore: score.get('overall_score') || 0, aspects: { activity: score.get('activity_score') || 0, finance: score.get('finance_score') || 0, health: score.get('health_score') || 0, faith: score.get('faith_score') || 0 }, finance: { income, outcome }, metrics: { ...day.metrics, ...metrics, self_satisfaction: Number(satisfaction) || 0, stress_level: Number(stressLevel) || 0, sleep_duration_hours: sleepDuration }, body: { ...day.body, weight_kg: Number(visual.weight_kg) || 0, waist_cm: Number(visual.waist_cm) || 0, chest_cm: Number(visual.chest_cm) || 0 }, routineBools: bools(activity?.routine_checklist), healthBools: bools(health?.metrics), faithBools: bools(payload.aspects?.faith?.prayers) };
};

export default function MonthView({ year, month }: MonthViewProps) {
  const daysInMonth = getDaysInMonth(year, month);
  const firstWeekday = getFirstWeekdayOfMonth(year, month);
  
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
  const todayDay = isCurrentMonth ? today.getDate() : -1;

  const [monthDays, setMonthDays] = useState(() => Array.from({ length: daysInMonth }, (_, index) => emptyDay(getDateKey(year, month, index + 1))));
  const [monthLoading, setMonthLoading] = useState(true);
  const [monthError, setMonthError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setMonthLoading(true);
    setMonthError(null);
    Promise.all(Array.from({ length: daysInMonth }, (_, index) => {
      const date = getDateKey(year, month, index + 1);
      return fetchDateDetail(date).then((payload) => toMonthDay(payload, date)).catch(() => emptyDay(date));
    })).then((days) => { if (!cancelled) setMonthDays(days); }).catch((error) => { if (!cancelled) setMonthError(error instanceof Error ? error.message : 'Unable to load month data'); }).finally(() => { if (!cancelled) setMonthLoading(false); });
    return () => { cancelled = true; };
  }, [year, month, daysInMonth]);

  const monthRecords = monthDays;

  // ---------------------------------------------------------
  // KPI CALCULATIONS
  // ---------------------------------------------------------
  const scores = monthRecords.map(d => d.overallScore);
  const activityScores = monthRecords.map(d => d.aspects.activity);
  const financeScores = monthRecords.map(d => d.aspects.finance);
  const healthScores = monthRecords.map(d => d.aspects.health);
  const faithScores = monthRecords.map(d => d.aspects.faith);
  const incomes = monthRecords.map(d => d.finance.income);
  const positiveIncomes = incomes.filter(i => i > 0);
  const outcomes = monthRecords.map(d => d.finance.outcome);
  const steps = monthRecords.map(d => d.metrics.steps);
  const calories = monthRecords.map(d => d.metrics.calories_in);
  const protein = monthRecords.map(d => d.metrics.protein_in);
  const bpmMax = monthRecords.map(d => d.metrics.bpm_max);
  const bpmAvg = monthRecords.map(d => d.metrics.bpm_avg);
  const bpmMin = monthRecords.map(d => d.metrics.bpm_min);
  const oxygen = monthRecords.map(d => d.metrics.o2_percent);
  const water = monthRecords.map(d => d.metrics.water_intake_ml);
  const sunExposure = monthRecords.map(d => d.metrics.sun_exposure_minutes);
  const selfSatisfaction = monthRecords.map(d => d.metrics.self_satisfaction);
  const stress = monthRecords.map(d => d.metrics.stress_level);
  const sleepDuration = monthRecords.map(d => d.metrics.sleep_duration_hours);
  const weight = monthRecords.map(d => d.body.weight_kg);
  const waist = monthRecords.map(d => d.body.waist_cm);
  const chest = monthRecords.map(d => d.body.chest_cm);

  const safeMax = (arr: number[]) => arr.length ? Math.max(...arr) : 0;
  const safeAvg = (arr: number[]) => arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
  const countTrue = (arr: boolean[]) => arr.filter(Boolean).length;
  const formatKpi = (value: number, decimals = 0) => value.toFixed(decimals);

  const dailyIncomeTotal = incomes.reduce((a, b) => a + b, 0);
  const dailyOutcomeTotal = outcomes.reduce((a, b) => a + b, 0);
  const dailyNetCashflow = dailyIncomeTotal - dailyOutcomeTotal;

  const routineKeys = Object.keys(monthRecords[0].routineBools) as Array<keyof typeof monthRecords[0]['routineBools']>;
  const healthKeys = Object.keys(monthRecords[0].healthBools) as Array<keyof typeof monthRecords[0]['healthBools']>;
  const faithKeys = Object.keys(monthRecords[0].faithBools) as Array<keyof typeof monthRecords[0]['faithBools']>;
  const routineCompletion = routineKeys.length && monthRecords.length
    ? (routineKeys.reduce((sum, key) => sum + countTrue(monthRecords.map(d => d.routineBools[key])), 0) / (routineKeys.length * monthRecords.length)) * 100
    : 0;
  const healthChecklistCompletion = healthKeys.length && monthRecords.length
    ? (healthKeys.reduce((sum, key) => sum + countTrue(monthRecords.map(d => d.healthBools[key])), 0) / (healthKeys.length * monthRecords.length)) * 100
    : 0;
  const faithChecklistCompletion = faithKeys.length && monthRecords.length
    ? (faithKeys.reduce((sum, key) => sum + countTrue(monthRecords.map(d => d.faithBools[key])), 0) / (faithKeys.length * monthRecords.length)) * 100
    : 0;

  const stats = {
    scoreHighest: safeMax(scores),
    scoreAvg: safeAvg(scores),
    activityHighest: safeMax(activityScores),
    activityAvg: safeAvg(activityScores),
    financeScoreHighest: safeMax(financeScores),
    financeScoreAvg: safeAvg(financeScores),
    healthScoreHighest: safeMax(healthScores),
    healthScoreAvg: safeAvg(healthScores),
    faithScoreHighest: safeMax(faithScores),
    faithScoreAvg: safeAvg(faithScores),
    incHighest: safeMax(positiveIncomes),
    incAvg: safeAvg(positiveIncomes),
    outHighest: safeMax(outcomes),
    outAvg: safeAvg(outcomes),
    totalIncome: dailyIncomeTotal,
    totalOutcome: dailyOutcomeTotal,
    netCashflow: dailyNetCashflow,
    stepsAvg: safeAvg(steps),
    stepsHighest: safeMax(steps),
    caloriesAvg: safeAvg(calories),
    caloriesHighest: safeMax(calories),
    proteinAvg: safeAvg(protein),
    proteinHighest: safeMax(protein),
    bpmMaxAvg: safeAvg(bpmMax),
    bpmMaxHighest: safeMax(bpmMax),
    bpmAvgAvg: safeAvg(bpmAvg),
    bpmAvgHighest: safeMax(bpmAvg),
    bpmMinAvg: safeAvg(bpmMin),
    bpmMinHighest: safeMax(bpmMin),
    oxygenAvg: safeAvg(oxygen),
    oxygenHighest: safeMax(oxygen),
    waterAvg: safeAvg(water),
    waterHighest: safeMax(water),
    sunAvg: safeAvg(sunExposure),
    sunHighest: safeMax(sunExposure),
    satisfactionAvg: safeAvg(selfSatisfaction),
    satisfactionHighest: safeMax(selfSatisfaction),
    stressAvg: safeAvg(stress),
    stressHighest: safeMax(stress),
    sleepAvg: safeAvg(sleepDuration),
    sleepHighest: safeMax(sleepDuration),
    weightAvg: safeAvg(weight),
    weightHighest: safeMax(weight),
    waistAvg: safeAvg(waist),
    waistHighest: safeMax(waist),
    chestAvg: safeAvg(chest),
    chestHighest: safeMax(chest),
    routineCompletion,
    healthChecklistCompletion,
    faithChecklistCompletion,
    activeDays: monthRecords.length,
    incomeDays: positiveIncomes.filter(i => i > 0).length,
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin bg-ink-950 text-ink-50 pb-24">
      {monthLoading && <div className="mx-auto max-w-7xl px-6 pt-4 text-xs text-ink-500">Loading month data…</div>}
      {monthError && <div className="mx-auto max-w-7xl px-6 pt-4 text-xs text-danger">{monthError}</div>}
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-6 py-8 lg:px-10">
        
        {/* HEADER */}
        <div>
          <div className="flex items-center gap-2 text-ink-400 text-xs mb-2">
            <Calendar size={14} />
            <span className="tracking-wide">{year} · MONTH OVERVIEW</span>
          </div>
          <h2 className="font-sans text-4xl font-400 tracking-tight text-ink-50 lg:text-5xl">{MONTHS[month]}</h2>
        </div>

        {/* 1. SPOTIFY ALBUM CALENDAR */}
        <div className="space-y-4">
          <h3 className="text-xl font-sans text-ink-100">THE DAILY TRACK</h3>
          <div className="grid grid-cols-7 gap-3 mb-2">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="text-center text-[10px] uppercase tracking-wide text-ink-500 font-500 pb-2">
                {wd}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-3">
            {cells.map((day, idx) => {
              if (day === null) return <div key={`blank-${idx}`} className="aspect-[3/4]" />;
              const isToday = day === todayDay;
              const data = monthRecords[day - 1];
              
              return (
                <div
                  key={day}
                  className={`group relative aspect-[3/4] rounded-xl overflow-hidden border transition-all duration-300 cursor-pointer ${
                    isToday ? 'border-accent ring-2 ring-accent/30' : 'border-ink-800 hover:border-ink-600'
                  }`}
                >
                  <img 
                    src={data.photoUrl || DEFAULT_CALENDAR_IMAGE}
                    onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = DEFAULT_CALENDAR_IMAGE; }}
                    alt={`Day ${day}`}
                    className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-70 transition-opacity duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/80 to-transparent" />
                  
                  <div className="absolute inset-0 p-3 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      {/* FONT-MONO REMOVED DARI SINI */}
                      <span className={`text-sm ${isToday ? 'text-accent font-bold' : 'text-ink-200'}`}>
                        {day}
                      </span>
                      <span className="text-xl font-bold text-white drop-shadow-md">
                        {data.overallScore}
                      </span>
                    </div>
                    
                    <div className="space-y-1">
                      <h4 className="text-[10px] font-bold text-white leading-tight line-clamp-2 drop-shadow-md">
                        {data.title}
                      </h4>
                      {/* FONT-MONO REMOVED DARI SINI */}
                      <div className="grid grid-cols-2 gap-1 mt-1 text-[8px] text-ink-300 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <span>A:{data.aspects.activity}</span>
                        <span>F:{data.aspects.finance}</span>
                        <span>H:{data.aspects.health}</span>
                        <span>S:{data.aspects.faith}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2 & 3. CHARTS CONTAINER */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col justify-between rounded-2xl border border-ink-700/80 bg-ink-900/60 p-6 shadow-[0_18px_50px_rgba(0,0,0,0.18)]">
            <h3 className="text-sm uppercase tracking-wider text-ink-400 mb-6">30-Day Score Rhythm</h3>
            <PureLineChart data={scores} />
          </div>
          <div className="flex flex-col justify-between rounded-2xl border border-ink-700/80 bg-ink-900/60 p-6 shadow-[0_18px_50px_rgba(0,0,0,0.18)]">
            <h3 className="text-sm uppercase tracking-wider text-ink-400 mb-6">Cashflow Pulse</h3>
            <PureCashflowChart data={monthRecords.map(d => ({ income: d.finance.income, outcome: d.finance.outcome }))} />
          </div>
        </div>

        {/* 4. MONTHLY KPI CARDS */}
        <div className="space-y-4">
          <h3 className="text-xl font-sans text-ink-100">MONTHLY PERFORMANCE</h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KpiCard label="Highest Score" value={stats.scoreHighest} suffix="pts" />
            <KpiCard label="Average Score" value={formatKpi(stats.scoreAvg, 1)} suffix="pts" />
            <KpiCard label="Highest Activity" value={stats.activityHighest} suffix="pts" />
            <KpiCard label="Average Activity" value={formatKpi(stats.activityAvg, 1)} suffix="pts" />
            <KpiCard label="Highest Finance Score" value={stats.financeScoreHighest} suffix="pts" />
            <KpiCard label="Average Finance Score" value={formatKpi(stats.financeScoreAvg, 1)} suffix="pts" />
            <KpiCard label="Highest Health Score" value={stats.healthScoreHighest} suffix="pts" />
            <KpiCard label="Average Health Score" value={formatKpi(stats.healthScoreAvg, 1)} suffix="pts" />
            <KpiCard label="Highest Faith Score" value={stats.faithScoreHighest} suffix="pts" />
            <KpiCard label="Average Faith Score" value={formatKpi(stats.faithScoreAvg, 1)} suffix="pts" />
          </div>

          <h3 className="text-xl font-sans text-ink-100 pt-4">MONTHLY FINANCIAL PERFORMANCE</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KpiCard label="Total Income" value={`Rp ${(stats.totalIncome / 1000000).toFixed(1)}M`} />
            <KpiCard label="Highest Income" value={`Rp ${(stats.incHighest / 1000000).toFixed(1)}M`} />
            <KpiCard label="Avg Income Day" value={`Rp ${(stats.incAvg / 1000).toFixed(0)}K`} />
            <KpiCard label="Income Days" value={stats.incomeDays} suffix="days" />
            <KpiCard label="Total Spending" value={`Rp ${(stats.totalOutcome / 1000000).toFixed(1)}M`} />
            <KpiCard label="Highest Spending" value={`Rp ${(stats.outHighest / 1000).toFixed(0)}K`} />
            <KpiCard label="Avg Daily Spending" value={`Rp ${(stats.outAvg / 1000).toFixed(0)}K`} />
            <KpiCard label="Net Cashflow" value={`Rp ${(stats.netCashflow / 1000000).toFixed(1)}M`} />
          </div>

          <h3 className="text-xl font-sans text-ink-100 pt-4">MONTHLY HEALTH PERFORMANCE</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KpiCard label="Avg Steps" value={formatKpi(stats.stepsAvg)} suffix="stp" />
            <KpiCard label="Highest Steps" value={formatKpi(stats.stepsHighest)} suffix="stp" />
            <KpiCard label="Avg Calories" value={formatKpi(stats.caloriesAvg)} suffix="kcal" />
            <KpiCard label="Highest Calories" value={formatKpi(stats.caloriesHighest)} suffix="kcal" />
            <KpiCard label="Avg Protein" value={formatKpi(stats.proteinAvg)} suffix="g" />
            <KpiCard label="Highest Protein" value={formatKpi(stats.proteinHighest)} suffix="g" />
            <KpiCard label="Avg Max HR" value={formatKpi(stats.bpmMaxAvg)} suffix="bpm" />
            <KpiCard label="Highest Max HR" value={formatKpi(stats.bpmMaxHighest)} suffix="bpm" />
            <KpiCard label="Avg Heart Rate" value={formatKpi(stats.bpmAvgAvg)} suffix="bpm" />
            <KpiCard label="Highest Avg HR" value={formatKpi(stats.bpmAvgHighest)} suffix="bpm" />
            <KpiCard label="Avg Min HR" value={formatKpi(stats.bpmMinAvg)} suffix="bpm" />
            <KpiCard label="Highest Min HR" value={formatKpi(stats.bpmMinHighest)} suffix="bpm" />
            <KpiCard label="Avg Blood Oxygen" value={formatKpi(stats.oxygenAvg, 1)} suffix="%" />
            <KpiCard label="Highest Blood Oxygen" value={formatKpi(stats.oxygenHighest)} suffix="%" />
            <KpiCard label="Avg Water Intake" value={formatKpi(stats.waterAvg)} suffix="mL" />
            <KpiCard label="Highest Water Intake" value={formatKpi(stats.waterHighest)} suffix="mL" />
            <KpiCard label="Avg Sun Exposure" value={formatKpi(stats.sunAvg)} suffix="min" />
            <KpiCard label="Highest Sun Exposure" value={formatKpi(stats.sunHighest)} suffix="min" />
            <KpiCard label="Avg Sleep Duration" value={formatKpi(stats.sleepAvg, 1)} suffix="hr" />
            <KpiCard label="Longest Sleep" value={formatKpi(stats.sleepHighest, 1)} suffix="hr" />
            <KpiCard label="Avg Self Satisfaction" value={formatKpi(stats.satisfactionAvg, 1)} suffix="/10" />
            <KpiCard label="Highest Satisfaction" value={stats.satisfactionHighest} suffix="/10" />
            <KpiCard label="Avg Stress" value={formatKpi(stats.stressAvg, 1)} suffix="/10" />
            <KpiCard label="Highest Stress" value={stats.stressHighest} suffix="/10" />
          </div>

          <h3 className="text-xl font-sans text-ink-100 pt-4">BODY CONDITION</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KpiCard label="Avg Weight" value={formatKpi(stats.weightAvg, 1)} suffix="kg" />
            <KpiCard label="Highest Weight" value={formatKpi(stats.weightHighest, 1)} suffix="kg" />
            <KpiCard label="Avg Waist" value={formatKpi(stats.waistAvg, 1)} suffix="cm" />
            <KpiCard label="Highest Waist" value={formatKpi(stats.waistHighest, 1)} suffix="cm" />
            <KpiCard label="Avg Chest" value={formatKpi(stats.chestAvg, 1)} suffix="cm" />
            <KpiCard label="Highest Chest" value={formatKpi(stats.chestHighest, 1)} suffix="cm" />
          </div>

          <h3 className="text-xl font-sans text-ink-100 pt-4">OTHERS</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          
            <KpiCard label="Routine Completion" value={formatKpi(stats.routineCompletion, 0)} suffix="%" />
            <KpiCard label="Health Checklist" value={formatKpi(stats.healthChecklistCompletion, 0)} suffix="%" />
            <KpiCard label="Faith Checklist" value={formatKpi(stats.faithChecklistCompletion, 0)} suffix="%" />
            <KpiCard label="Recorded Days" value={stats.activeDays} suffix="days" />
          </div>
        </div>

        {/* 5. GO BOARD CHECKLIST */}
        <div className="space-y-4">
          <h3 className="text-xl font-sans text-ink-100">GO BOARD</h3>
          <div className="overflow-x-auto rounded-xl border border-ink-800 bg-ink-900/50 scrollbar-thin">
            <table className="w-full text-left border-collapse min-w-max">
              <thead>
                <tr>
                  <th className="p-3 border-b border-r border-ink-800 bg-ink-900 text-xs font-sans text-ink-400 sticky left-0 z-10">Variables</th>
                  {monthRecords.map(d => (
                    <th key={d.day} className="p-2 border-b border-ink-800 text-center text-[10px] text-ink-500 font-sans w-8">
                      {d.day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <GoBoardRows labelPrefix="[A]" items={routineKeys} days={monthRecords} source="routineBools" />
                <GoBoardRows labelPrefix="[H]" items={healthKeys} days={monthRecords} source="healthBools" />
                <GoBoardRows labelPrefix="[F]" items={faithKeys} days={monthRecords} source="faithBools" />
              </tbody>
            </table>
          </div>
        </div>

        {/* 6. DAILY BOOK SWIPEABLE */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-sans text-ink-100">DAILY JURNAL</h3>
            <div className="flex gap-2">
              <button className="p-2 rounded-full bg-ink-800 hover:bg-ink-700 text-ink-300 transition-colors"><ChevronLeft size={16} /></button>
              <button className="p-2 rounded-full bg-ink-800 hover:bg-ink-700 text-ink-300 transition-colors"><ChevronRight size={16} /></button>
            </div>
          </div>
          
          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-thin pb-4">
            {monthRecords.map(d => (
              <div key={d.day} className="snap-center shrink-0 w-80 p-6 rounded-2xl bg-ink-850 border border-ink-700 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-ink-400 mb-4">{d.date}</div>
                  <h4 className="text-lg font-sans text-ink-50 mb-2 leading-snug">"{d.title}"</h4>
                  <p className="text-sm text-ink-300 italic">"Jadwal terorganisir penuh memberikan kejelasan fokus yang luar biasa..."</p>
                </div>
                <div className="mt-6 flex justify-between items-end border-t border-ink-700/50 pt-4">
                  <div>
                    <div className="text-[10px] text-ink-500 mb-1">SCORE</div>
                    <div className="text-2xl font-sans text-accent">{d.overallScore}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-ink-500 mb-1">CASHFLOW</div>
                    <div className={`text-sm font-sans ${
                      d.finance.income - d.finance.outcome > 0
                        ? 'text-emerald-400'
                        : d.finance.income - d.finance.outcome < 0
                          ? 'text-rose-300'
                          : 'text-ink-400'
                    }`}>
                      {d.finance.income - d.finance.outcome > 0 ? '+' : ''}
                      {((d.finance.income - d.finance.outcome) / 1000).toFixed(0)}k
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

// ---------------------------------------------------------
// GO BOARD ROWS
// ---------------------------------------------------------

function GoBoardRows({
  labelPrefix,
  items,
  days,
  source,
}: {
  labelPrefix: string;
  items: readonly string[];
  days: Array<ReturnType<typeof emptyDay>>;
  source: 'routineBools' | 'healthBools' | 'faithBools';
}) {
  return <>
    {items.map((variable) => (
      <tr key={`${source}-${variable}`} className="hover:bg-ink-800/50 transition-colors">
        <td className="p-3 border-b border-r border-ink-800 text-xs text-ink-200 capitalize bg-ink-900/80 sticky left-0 z-10">
          {labelPrefix} {variable.replace(/_/g, ' ')}
        </td>
        {days.map(d => (
          <td key={d.day} className="p-2 border-b border-ink-800 text-center">
            {((d[source] as Record<string, boolean>)[variable])
              ? <Check size={14} className={source === 'faithBools' ? 'mx-auto text-accent' : 'mx-auto text-emerald-400'} />
              : <Minus size={14} className="mx-auto text-ink-700" />}
          </td>
        ))}
      </tr>
    ))}
  </>;
}

// ---------------------------------------------------------
// REUSABLE COMPONENTS
// ---------------------------------------------------------

function KpiCard({ label, value, suffix }: { label: string; value: string | number; suffix?: string }) {
  return (
    <div className="p-4 rounded-xl bg-ink-850 border border-ink-700 flex flex-col justify-center">
      <div className="text-[10px] uppercase tracking-[0.05em] text-ink-400 leading-tight mb-2 h-8">{label}</div>
      <div className="font-sans text-xl text-ink-100">
        {value} <span className="text-xs text-ink-500">{suffix}</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// PURE LINE CHART - EXACT POINT MATCH CANVAS
// ---------------------------------------------------------
function PureLineChart({ data }: { data: number[] }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = container.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;

      if (width === 0 || height === 0) return;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const safeData = data.length ? data : [0];
      const min = Math.min(...safeData) - 5;
      const max = Math.max(...safeData) + 5;
      const range = Math.max(max - min, 1);

      const paddingY = 16;
      const plotHeight = height - paddingY * 2;

      // Koordinat piksel riil untuk setiap titik
      const points = safeData.map((val, idx) => {
        const x = safeData.length === 1 ? width / 2 : (idx / (safeData.length - 1)) * width;
        const y = height - paddingY - ((val - min) / range) * plotHeight;
        return { x, y };
      });

      // 1. Grid Lines
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);

      [0.25, 0.5, 0.75].forEach((ratio) => {
        const y = Math.floor(paddingY + plotHeight * ratio) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      });

      ctx.setLineDash([]);

      if (points.length === 0) return;

      // 2. Jalur Garis Lurus (Saling terhubung dari titik ke titik secara akurat)
      const drawLinePath = (targetCtx: CanvasRenderingContext2D) => {
        targetCtx.beginPath();
        targetCtx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) {
          targetCtx.lineTo(points[i].x, points[i].y);
        }
      };

      // Fill Gradient di bawah garis
      ctx.save();
      drawLinePath(ctx);
      ctx.lineTo(points[points.length - 1].x, height);
      ctx.lineTo(points[0].x, height);
      ctx.closePath();

      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, 'rgba(228, 185, 95, 0.25)');
      gradient.addColorStop(1, 'rgba(228, 185, 95, 0)');
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.restore();

      // Draw Garis Utama
      ctx.save();
      drawLinePath(ctx);
      ctx.strokeStyle = '#e4b95f';
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();

      // 3. Draw Dots (Digambar tepat di koordinat X & Y yang sama)
      points.forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#e4b95f';
        ctx.fill();
      });
    };

    const resizeObserver = new ResizeObserver(() => render());
    resizeObserver.observe(container);
    render();

    return () => resizeObserver.disconnect();
  }, [data]);

  return (
    <div className="w-full">
      <div ref={containerRef} className="h-40 w-full relative">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
      </div>
      <div className="mt-3 flex justify-between border-t border-ink-800 pt-2 text-[10px] font-sans text-ink-500">
        <span>Day 1</span>
        <span>Day {data.length || 1}</span>
      </div>
    </div>
  );
}

function PureCashflowChart({ data }: { data: { income: number; outcome: number }[] }) {
  const safeData = data.length
    ? data
    : [{ income: 0, outcome: 0 }];

  const maxIncome = Math.max(
    ...safeData.map(item => item.income),
    1
  );

  const maxOutcome = Math.max(
    ...safeData.map(item => item.outcome),
    1
  );

  return (
    <div className="w-full">
      <div className="relative h-40 w-full overflow-hidden">

        <div className="absolute inset-x-0 top-1/2 border-t border-ink-600" />

        <div className="flex h-full items-center gap-1">
          {safeData.map((item, index) => {

            const incomeHeight =
              item.income > 0
                ? (item.income / maxIncome) * 100
                : 0;

            const outcomeHeight =
              item.outcome > 0
                ? (item.outcome / maxOutcome) * 100
                : 0;

            return (
              <div
                key={index}
                className="group relative flex h-full flex-1 flex-col justify-center"
              >

                {/* INCOME */}
                <div className="flex h-1/2 items-end">
                  <div
                    className="w-full rounded-t-sm bg-accent/80 transition-colors group-hover:bg-accent"
                    style={{
                      height: `${incomeHeight}%`
                    }}
                  />
                </div>

                {/* OUTCOME */}
                <div className="flex h-1/2 items-start">
                  <div
                    className="w-full rounded-b-sm bg-rose-300/60 transition-colors group-hover:bg-rose-300"
                    style={{
                      height: `${outcomeHeight}%`
                    }}
                  />
                </div>

                {/* TOOLTIP */}
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-ink-600 bg-ink-850 px-2 py-1 text-[10px] font-sans text-ink-100 shadow-xl group-hover:block">
                  Day {index + 1}: +Rp {Math.round(item.income / 1000)}K / -Rp {Math.round(item.outcome / 1000)}K
                </div>

              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-3 flex justify-between border-t border-ink-800 pt-2 text-[10px] font-sans text-ink-500">
        <span>Day 1</span>
        <span>Day {safeData.length}</span>
      </div>
    </div>
  );
}
