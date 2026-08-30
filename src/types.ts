// ── Daily Payload Types (JSON Payload v1.1) ──

export interface ActivityItem {
  event_id: string;
  activity: string;
  category: string;
  sub_category: string;
  start_time: string;
  end_time: string;
  description: string;
}

export interface RoutineChecklist {
  wake_early: boolean;
  sleep_early: boolean;
  morning_bath: boolean;
  call_mom: boolean;
  clean_room: boolean;
  wash_cloth: boolean;
  night_bath: boolean;
  no_impulse_buy: boolean;
}

export interface FinanceOutcome {
  time: string;
  category: string;
  sub_category: string;
  outcome: string;
  cost: number;
}

export interface FinanceIncome {
  time: string;
  category: string;
  sub_category: string;
  income: number;
}

export interface HealthMetrics {
  sleep_activity_label: string;
  sleep_start_time: string;
  sleep_end_time: string;
  calories_in: number;
  protein_in: number;
  no_oil: boolean;
  no_sugar: boolean;
  steps: number;
  bpm_max: number;
  bpm_avg: number;
  bpm_min: number;
  o2_percent: number;
  morning_serum: boolean;
  night_serum: boolean;
  face_wash: boolean;
  morning_teeth_brush: boolean;
  night_teeth_brush: boolean;
  sunscreen: boolean;
  vitamin_intake: boolean;
  fatigue_level: string;
  water_intake_ml: number;
  sun_exposure_minutes: number;
  health_overview: string;
}

export interface HealthVisual {
  photo_of_the_day?: string | null;
  body_photo_url: string | null;
  face_photo_url: string | null;
  weight_kg: number;
  waist_cm: number;
  chest_cm: number;
}

export interface FaithPrayers {
  tahajud: boolean;
  fajr_sunnah: boolean;
  subuh: boolean;
  dhuha: boolean;
  dzuhur: boolean;
  ashar: boolean;
  maghrib: boolean;
  isya: boolean;
  puasa: boolean;
  rawatib: boolean;
  quran_reading: boolean;
  ashna: boolean;
  hafalan: boolean;
  no_dusta: boolean;
  no_bad_words: boolean;
  no_xx: boolean;
  infaq: boolean;
}

export interface DailyGoal {
  title: string;
  achieved: boolean;
}

export interface LifeSatisfactionItem {
  criterion: string;
  score: number;
}

export type LifeSatisfaction = LifeSatisfactionItem[];

export interface DailyScore {
  element: string;
  score: number;
}

export interface DailyPayload {
  date: string;
  title_of_the_day?: string;
  day_summarize?: string;
  photo_of_the_day?: string | null;
  scoring?: DailyScore[];
  aspects: {
    activity: {
      activities: ActivityItem[];
      routine_checklist: RoutineChecklist;
      category_groups?: Record<string, string[]>;
    };
    finance: {
      outcomes: FinanceOutcome[];
      incomes: FinanceIncome[];
    };
    health: {
      metrics: HealthMetrics;
      visual: HealthVisual;
    };
    faith: {
      prayers: FaithPrayers;
    };
    reflection: {
      music: string;
      place: string;
      weather: string;
      mood: string;
      crush: string | null;
      self_satisfaction: number;
      stress_level: number;
  daily_goals: DailyGoal[];
  life_satisfaction: LifeSatisfaction;
  thoughts: string[];
  messages: string[];
    };
  };
}

// ── Navigation Types ──

export type MainView = 'daily' | 'goals' | 'insight' | 'capture' | 'metric';

export type YearSelection = 'general' | number;
export type MonthSelection = 'general' | number;
export type DaySelection = number | null;
