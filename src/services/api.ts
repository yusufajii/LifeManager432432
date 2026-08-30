/* eslint-disable @typescript-eslint/no-explicit-any */
import type { DailyPayload } from '@/types';

const API_URL = 'https://script.google.com/macros/s/AKfycbyfvS_uxdehorFldbZv_ODiOOi2HPsJ0RcRjS3iGNvfJMcuGxn2BLsajkMQiT5pzwWCnA/exec';

export class ApiError extends Error { constructor(message: string) { super(message); this.name = 'ApiError'; } }

function record(value: unknown): Record<string, any> { return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, any> : {}; }
function first(source: Record<string, any>, ...keys: string[]) { return keys.map((key) => source[key]).find((value) => value !== undefined && value !== null); }
function bool(value: unknown): boolean { if (typeof value === 'boolean') return value; if (typeof value === 'number') return value !== 0; if (typeof value === 'string') return ['true', '1', 'yes', 'y', 'done', 'completed'].includes(value.trim().toLowerCase()); return false; }
function number(value: unknown, fallback = 0): number { const parsed = typeof value === 'number' ? value : Number(String(value ?? '').replace(/[^\d.-]/g, '')); return Number.isFinite(parsed) ? parsed : fallback; }
function text(value: unknown, fallback = ''): string { return value === undefined || value === null ? fallback : String(value); }
function list(value: unknown): any[] { if (Array.isArray(value)) return value; if (typeof value === 'string' && value.trim()) { try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : [value]; } catch { return [value]; } } return []; }
function unwrap(value: unknown): any {
  let current = value;
  for (let i = 0; i < 5; i++) {
    if (typeof current === 'string') { try { current = JSON.parse(current); continue; } catch { return current; } }
    const r = record(current);
    const next = r.data ?? r.payload ?? r.result;
    if (next === undefined || next === current) return current;
    current = next;
  }
  return current;
}

function findPayload(value: unknown): Record<string, any> {
  const current = unwrap(value);
  const root = record(current);
  if (root.aspects || root.activity || root.finance || root.health || root.faith || root.reflection) return root;
  for (const key of ['daily_data', 'dailyData', 'record', 'entry', 'item', 'data', 'payload', 'result']) {
    if (root[key] && typeof root[key] === 'object') {
      const found = findPayload(root[key]);
      if (Object.keys(found).length) return found;
    }
  }
  return root;
}

export function normalizePayload(value: unknown, date = ''): DailyPayload | null {
  const root = findPayload(value);
  const source = record(root.aspects ?? root);
  if (!Object.keys(source).length) return null;
  const activity = record(source.activity ?? source.activities ?? root.activity);
  const finance = record(source.finance ?? root.finance);
  const health = record(source.health ?? root.health);
  const faith = record(source.faith ?? root.faith);
  const reflection = record(source.reflection ?? root.reflection);
  const activityData = record(activity.data ?? activity.payload ?? activity);
  const financeData = record(finance.data ?? finance.payload ?? finance);
  const healthData = record(health.data ?? health.payload ?? health);
  const faithData = record(faith.data ?? faith.payload ?? faith);
  const reflectionData = record(reflection.data ?? reflection.payload ?? reflection);
  const bools = (source: Record<string, any>, keys?: readonly string[]) => Object.fromEntries((keys ?? Object.keys(source)).map((k) => [k, bool(source[k])])) as any;
  const checklist = record(first(activityData, 'routine_checklist', 'routineChecklist', 'routine'));
  const prayers = record(first(faithData, 'prayers', 'prayer_checklist', 'prayerChecklist', 'checklist'));
  const visual = record(first(healthData, 'visual', 'measurements', 'photos'));
  const metrics = record(first(healthData, 'metrics', 'health_metrics'));
  const photo = first(root, 'photo_of_the_day', 'photoOfTheDay') ?? first(visual, 'photo_of_the_day', 'photoOfTheDay', 'body_photo_url', 'bodyPhotoUrl', 'photo_url', 'photoUrl');
  const scoring = list(first(root, 'scoring', 'scores')).map((item) => { const r = record(item); return { element: text(r.element), score: number(r.score) }; }).filter((item) => item.element);
const lifeSatisfactionRaw = first(
  reflectionData,
  'life_satisfaction',
  'lifeSatisfaction'
);

const lifeSatisfaction = list(lifeSatisfactionRaw).map((item) => {
  const value = record(item);
  return {
    criterion: text(value.satisfaction_criterion ?? value.criterion ?? value.criteria ?? value.name ?? value.question ?? value.label),
    score: number(value.score ?? value.value),
  };
});

const normalizedReflection = {
  music: text(
    first(reflectionData, 'music', 'song', 'song_of_the_day')
  ),

  place: text(reflectionData.place),

  weather: text(reflectionData.weather),

  mood: text(
    reflectionData.mood ?? reflectionData.feeling
  ),

  crush: first(reflectionData, 'crush') ?? null,

  self_satisfaction: number(
    first(
      reflectionData,
      'self_satisfaction',
      'selfSatisfaction'
    )
  ),

  stress_level: number(
    first(
      reflectionData,
      'stress_level',
      'stressLevel'
    )
  ),

  daily_goals: list(
    first(
      reflectionData,
      'daily_goals',
      'dailyGoals',
      'goals'
    )
  ).map((item) => {
    if (typeof item === 'string') return { title: item, achieved: false };
    const value = record(item);
    return {
      title: text(value.title ?? value.goal ?? value.text ?? value.name),
      achieved: Boolean(value.achieved ?? value.completed ?? value.done ?? value.status),
    };
  }),

  life_satisfaction: lifeSatisfaction as any,

  thoughts: list(reflectionData.thoughts).map((item) =>
    typeof item === 'string'
      ? item
      : text(
          record(item).text ??
          record(item).thought
        )
  ),

  messages: list(reflectionData.messages).map((item) =>
    typeof item === 'string'
      ? item
      : text(
          record(item).text ??
          record(item).message
        )
  ),
};
  return {
    date: text(first(root, 'date', 'entries_date'), date), title_of_the_day: text(root.title_of_the_day ?? root.title), day_summarize: text(root.day_summarize ?? root.summary), photo_of_the_day: text(photo) || null, scoring,
    aspects: {
      activity: { activities: list(first(activityData, 'activities', 'items')).map((item) => { const r = record(item); return { event_id: text(r.event_id ?? r.id), activity: text(r.activity ?? r.name), category: text(r.category), sub_category: text(r.sub_category ?? r.subCategory), start_time: text(r.start_time ?? r.startTime), end_time: text(r.end_time ?? r.endTime), description: text(r.description ?? r.note) }; }), routine_checklist: { ...bools(checklist), ...bools(record(activityData.routine_checklist ?? activityData.routineChecklist ?? activityData.routine)) }, category_groups: (() => { const groups: Record<string, string[]> = {}; for (const item of list(first(activityData, 'activities', 'items'))) { const category = text(record(item).category, 'Uncategorized'); (groups[category] ??= []).push(text(record(item).activity ?? record(item).name)); } return groups; })() },
      finance: { outcomes: list(first(financeData, 'outcomes', 'spending')).map((item) => { const r = record(item); return { time: text(r.time), category: text(r.category), sub_category: text(r.sub_category ?? r.subCategory), outcome: text(r.outcome ?? r.description), cost: number(r.cost ?? r.amount), }; }), incomes: list(first(financeData, 'incomes', 'income')).map((item) => { const r = record(item); return { time: text(r.time), category: text(r.category), sub_category: text(r.sub_category ?? r.subCategory), income: number(r.income ?? r.amount), }; }) },
      health: { metrics: { sleep_activity_label: text(metrics.sleep_activity_label), sleep_start_time: text(metrics.sleep_start_time), sleep_end_time: text(metrics.sleep_end_time), calories_in: number(metrics.calories_in), protein_in: number(metrics.protein_in), no_oil: bool(metrics.no_oil), no_sugar: bool(metrics.no_sugar), steps: number(metrics.steps), bpm_max: number(metrics.bpm_max), bpm_avg: number(metrics.bpm_avg), bpm_min: number(metrics.bpm_min), o2_percent: number(metrics.o2_percent), morning_serum: bool(metrics.morning_serum), night_serum: bool(metrics.night_serum), face_wash: bool(metrics.face_wash), morning_teeth_brush: bool(metrics.morning_teeth_brush), night_teeth_brush: bool(metrics.night_teeth_brush), sunscreen: bool(metrics.sunscreen), vitamin_intake: bool(metrics.vitamin_intake), fatigue_level: text(metrics.fatigue_level), water_intake_ml: number(metrics.water_intake_ml), sun_exposure_minutes: number(metrics.sun_exposure_minutes), health_overview: text(metrics.health_overview) }, visual: { photo_of_the_day: text(first(visual, 'photo_of_the_day', 'photoOfTheDay')) || null, body_photo_url: text(first(visual, 'body_photo_url', 'bodyPhotoUrl') ?? photo) || null, face_photo_url: text(first(visual, 'face_photo_url', 'facePhotoUrl') ?? photo) || null, weight_kg: number(visual.weight_kg), waist_cm: number(visual.waist_cm), chest_cm: number(visual.chest_cm) } },
      faith: { prayers: { ...bools(prayers), ...bools(record(faithData.prayers ?? faithData.prayer_checklist ?? faithData.prayerChecklist ?? faithData.checklist)) } }, reflection: normalizedReflection,
    },
  } as DailyPayload;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const rawText = await response.text();
  let body: unknown = null;

  if (rawText.trim()) {
    try {
      body = JSON.parse(rawText);
    } catch {
      // Google Apps Script may acknowledge a successful write with plain text.
      body = rawText;
    }
  }

  if (!response.ok) {
    const details = record(body);
    throw new ApiError(
      String(details.message ?? details.error ?? `API request failed (${response.status})`),
    );
  }

  const result = record(unwrap(body));
  if (result.success === false || result.ok === false || result.status === 'error') {
    throw new ApiError(String(result.message ?? result.error ?? 'API returned an error'));
  }

  return body as T;
}

export async function fetchAllDates(): Promise<string[]> {
  const body = await request<unknown>(API_URL); const root = unwrap(body); const r = record(root);
  const list = Array.isArray(root) ? root : (r.dates ?? r.entries ?? r.records ?? r.items ?? r.data ?? []);
  return (Array.isArray(list) ? list : []).map(x => typeof x === 'string' ? x : record(x).date).filter((x): x is string => typeof x === 'string');
}
export async function fetchDateDetail(date: string): Promise<DailyPayload | null> {
  const url = `${API_URL}?date=${encodeURIComponent(date)}`;

  console.log('[API] Fetching:', url);

  try {
    const raw = await request<unknown>(url);

    console.log('[API] Raw response:', raw);

    const normalized = normalizePayload(raw, date);

    console.log('[API] Normalized payload:', normalized);
    console.log('[API] Normalized reflection:', normalized?.aspects?.reflection);

    return normalized;
  } catch (e) {
    if (e instanceof ApiError && /not found|no data|tidak ada/i.test(e.message)) {
      return null;
    }

    throw e;
  }
}
export async function saveDailyPayload(action: 'create' | 'update', payload: DailyPayload): Promise<void> {
  // Apps Script expects the operation envelope separately from the complete payload.
  // Spreading the payload at the root leaves body.payload undefined, so the sheet
  // write cannot persist the actual daily record.
  const outgoingPayload = {
    action,
    date: payload.date,
    schema_version: '1.0',
    actor: 'life-manager-web',
    payload,
  };

  if (!outgoingPayload.date || !/^\d{4}-\d{2}-\d{2}$/.test(outgoingPayload.date)) {
    throw new ApiError('Tanggal wajib berformat yyyy-MM-dd.');
  }

  const response = await request<unknown>(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(outgoingPayload),
  });

  const result = record(unwrap(response));
  if (result.success !== true) {
    throw new ApiError(String(result.message ?? result.error ?? 'REST API tidak mengonfirmasi penulisan data.'));
  }
}
export function getDateKey(year: number, month: number, day: number) { return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`; }
export function parseDateKey(date: string) { const [year, month, day] = date.split('-').map(Number); return { year, month: month - 1, day }; }
