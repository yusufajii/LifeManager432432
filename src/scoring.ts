import type { DailyPayload, DailyScore } from '@/types';

export type MetricConfig = {
  activityGlobalWeight: number; faithGlobalWeight: number; healthGlobalWeight: number; financeGlobalWeight: number; reflectionGlobalWeight: number;
  activityRoutineWeight: number; faithPrayerWeight: number; healthHabitsWeight: number; healthNumericWeight: number;
  reflectionSelfWeight: number; reflectionStressWeight: number; reflectionGoalWeight: number; reflectionLifeWeight: number;
  financeIncomeWeight: number; financeSpendPenalty: number; stepsTarget: number; waterTargetMl: number; sleepTargetHours: number; caloriesTarget: number; proteinTarget: number; maxSpend: number; maxActivityLogs: number;
  sleepOffsetPenalty: number; intakeOffsetPenalty: number;
};

export const DEFAULT_METRICS: MetricConfig = {
  activityGlobalWeight: 20, faithGlobalWeight: 20, healthGlobalWeight: 25, financeGlobalWeight: 15, reflectionGlobalWeight: 20,
  activityRoutineWeight: 100, faithPrayerWeight: 100, healthHabitsWeight: 40, healthNumericWeight: 60,
  reflectionSelfWeight: 35, reflectionStressWeight: 25, reflectionGoalWeight: 20, reflectionLifeWeight: 20,
  financeIncomeWeight: 20, financeSpendPenalty: 80, stepsTarget: 8000, waterTargetMl: 2000, sleepTargetHours: 8, caloriesTarget: 2000, proteinTarget: 100, maxSpend: 1000000, maxActivityLogs: 8,
  sleepOffsetPenalty: 20, intakeOffsetPenalty: 1,
};

const clamp = (n: number) => Math.max(0, Math.min(100, Number.isFinite(n) ? n : 0));
const average = (xs: number[]) => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
const weighted = (xs: Array<[number, number]>) => { const total = xs.reduce((s, [, w]) => s + Math.max(0, w), 0); return total ? clamp(xs.reduce((s, [v, w]) => s + clamp(v) * Math.max(0, w), 0) / total) : 0; };
const targetScore = (value: number, target: number, penalty = 1) => target > 0 ? clamp(100 - Math.abs(value - target) / target * 100 * penalty) : 0;
const sleepHours = (start: string, end: string) => { if (!start || !end) return 0; const a = new Date(`2000-01-01T${start}`); const b = new Date(`2000-01-01T${end}`); let hours = (b.getTime() - a.getTime()) / 3600000; if (hours < 0) hours += 24; return hours; };

export function computeScores(payload: DailyPayload, m: MetricConfig = DEFAULT_METRICS): DailyScore[] {
  const { activity, finance, health, faith, reflection } = payload.aspects;
  const routine = average(Object.values(activity.routine_checklist).map(v => v ? 100 : 0));
  const activityScore = routine;
  const faithScore = average(Object.values(faith.prayers).map(v => v ? 100 : 0));
  const habits = Object.values(health.metrics).filter(v => typeof v === 'boolean').map(v => v ? 100 : 0);
  const h = health.metrics;
  const numeric = [targetScore(sleepHours(h.sleep_start_time, h.sleep_end_time), m.sleepTargetHours, m.sleepOffsetPenalty), targetScore(h.water_intake_ml, m.waterTargetMl, m.intakeOffsetPenalty), targetScore(h.protein_in, m.proteinTarget, m.intakeOffsetPenalty), targetScore(h.calories_in, m.caloriesTarget, m.intakeOffsetPenalty), targetScore(h.steps, m.stepsTarget, m.intakeOffsetPenalty)];
  const healthScore = weighted([[average(habits), m.healthHabitsWeight], [average(numeric), m.healthNumericWeight]]);
  const spend = finance.outcomes.reduce((s, x) => s + Math.max(0, x.cost), 0);
  const income = finance.incomes.reduce((s, x) => s + Math.max(0, x.income), 0);
  const spendingScore = targetScore(spend, 0, 1 / Math.max(1, m.maxSpend) * 100);
  const financeScore = weighted([[clamp(income / Math.max(1, m.maxSpend) * 100), m.financeIncomeWeight], [spendingScore, m.financeSpendPenalty]]);
  const goals = reflection.daily_goals;
  const goalScore = goals.length ? average(goals.map(g => g.achieved ? 100 : 0)) : 0;
  const life = reflection.life_satisfaction.length ? average(reflection.life_satisfaction.map(x => clamp(x.score / 10 * 100))) : 0;
  const reflectionScore = weighted([[reflection.self_satisfaction / 10 * 100, m.reflectionSelfWeight], [100 - reflection.stress_level / 10 * 100, m.reflectionStressWeight], [goalScore, m.reflectionGoalWeight], [life, m.reflectionLifeWeight]]);
  const overall = weighted([[activityScore, m.activityGlobalWeight], [faithScore, m.faithGlobalWeight], [healthScore, m.healthGlobalWeight], [financeScore, m.financeGlobalWeight], [reflectionScore, m.reflectionGlobalWeight]]);
  return [['overall_score', overall], ['activity_score', activityScore], ['finance_score', financeScore], ['health_score', healthScore], ['faith_score', faithScore], ['reflection_score', reflectionScore]].map(([element, score]) => ({ element: String(element), score: Math.round(Number(score) * 100) / 100 }));
}
export function loadMetrics(): MetricConfig { if (typeof window === 'undefined') return DEFAULT_METRICS; try { return { ...DEFAULT_METRICS, ...JSON.parse(localStorage.getItem('life-manager-metrics') || '{}') }; } catch { return DEFAULT_METRICS; } }
export function saveMetrics(m: MetricConfig) { if (typeof window !== 'undefined') localStorage.setItem('life-manager-metrics', JSON.stringify(m)); }
export function resetMetrics() { saveMetrics(DEFAULT_METRICS); return DEFAULT_METRICS; }
export const metricLabels: Record<keyof MetricConfig, string> = Object.fromEntries(Object.keys(DEFAULT_METRICS).map(key => [key, key.replace(/([A-Z])/g, ' $1').replace(/^./, x => x.toUpperCase())])) as Record<keyof MetricConfig, string>;
