import { useState } from 'react';
import type {
  ReactNode,
  FormEvent,
  Dispatch,
  SetStateAction,
} from 'react';
import {
  ClipboardPenLine,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';

import type {
  DailyPayload,
  ActivityItem,
  FinanceOutcome,
  FinanceIncome,
  RoutineChecklist,
  FaithPrayers,
} from '@/types';

import { saveDailyPayload } from '@/services/api';
import { computeScores, loadMetrics } from '@/scoring';

/* =========================================================
   CONSTANTS
========================================================= */

const routineKeys = [
  'wake_early',
  'sleep_early',
  'morning_bath',
  'call_mom',
  'clean_room',
  'wash_cloth',
  'night_bath',
  'no_impulse_buy',
] as const;

const healthCheckKeys = [
  'no_oil',
  'no_sugar',
  'morning_serum',
  'night_serum',
  'face_wash',
  'morning_teeth_brush',
  'night_teeth_brush',
  'sunscreen',
  'vitamin_intake',
] as const;

const prayerKeys = [
  'tahajud',
  'fajr_sunnah',
  'subuh',
  'dhuha',
  'dzuhur',
  'ashar',
  'maghrib',
  'isya',
  'puasa',
  'rawatib',
  'quran_reading',
  'ashna',
  'hafalan',
  'no_dusta',
  'no_bad_words',
  'no_xx',
  'infaq',
] as const;

const scoringKeys = [
  'overall_score',
  'activity_score',
  'finance_score',
  'health_score',
  'faith_score',
  'reflection_score',
] as const;

/* =========================================================
   HELPERS
========================================================= */

const title = (key: string) =>
  key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

const blankActivity = (): ActivityItem => ({
  event_id: crypto.randomUUID(),
  activity: '',
  category: '',
  sub_category: '',
  start_time: '',
  end_time: '',
  description: '',
});

const blankOutcome = (): FinanceOutcome => ({
  time: '',
  category: '',
  sub_category: '',
  outcome: '',
  cost: 0,
});

const blankIncome = (): FinanceIncome => ({
  time: '',
  category: '',
  sub_category: '',
  income: 0,
});

const field =
  'mt-1 w-full rounded-lg border border-ink-700/80 bg-ink-950/70 px-3 py-2.5 text-sm text-ink-100 outline-none transition-colors placeholder:text-ink-500 focus:border-accent focus:ring-1 focus:ring-accent/20';

const textareaField =
  `${field} min-h-24 resize-y`;

const numberField =
  `${field} [appearance:textfield]`;

/* =========================================================
   SECTION
========================================================= */

function CaptureSection({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-ink-700/70 bg-ink-900/60 p-6 shadow-[0_18px_50px_rgba(0,0,0,0.16)]">
      <h3 className="mb-4 font-sans text-xl text-ink-100">
        {name}
      </h3>

      {children}
    </section>
  );
}

/* =========================================================
   CHECKBOX GRID
========================================================= */

function ChecklistGrid({
  keys,
  values = {},
  onToggle = () => undefined,
}: {
  keys: readonly string[];
  values?: Record<string, boolean>;
  onToggle?: (key: string) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {keys.map((key) => (
        <label
          key={key}
          className="flex cursor-pointer items-center gap-3 rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-sm text-ink-300 transition-colors hover:border-ink-600"
        >
          <input
            type="checkbox"
            checked={!!values[key]}
            onChange={() => onToggle(key)}
            className="accent-accent"
          />

          <span>{title(key)}</span>
        </label>
      ))}
    </div>
  );
}

/* =========================================================
   SIMPLE TEXT INPUT
========================================================= */

function TextInput({
  label,
  value,
  onChange,
  type = 'text',
  placeholder = '',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="text-xs uppercase tracking-wide text-ink-400">
      {label}

      <input
        className={field}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

/* =========================================================
   NUMBER INPUT
========================================================= */

function NumberInput({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <label className="text-xs uppercase tracking-wide text-ink-400">
      {label}

      <input
        className={numberField}
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

/* =========================================================
   FINANCE TABLE
========================================================= */

function ListTable({
  type,
  rows,
  setRows,
}: {
  type: 'outcome' | 'income';
  rows: Array<FinanceOutcome | FinanceIncome>;
  setRows: (
    updater: (
      items: Array<FinanceOutcome | FinanceIncome>,
    ) => Array<FinanceOutcome | FinanceIncome>,
  ) => void;
}) {
  const keys =
    type === 'outcome'
      ? ['time', 'category', 'sub_category', 'outcome', 'cost']
      : ['time', 'category', 'sub_category', 'income'];

  return (
    <div className="mb-6 overflow-x-auto">
      <h4 className="mb-2 text-xs uppercase tracking-wider text-ink-400">
        {type === 'outcome'
          ? 'Spending / Outcomes'
          : 'Income'}
      </h4>

      <table className="w-full min-w-[700px] text-left text-xs">
        <thead>
          <tr>
            {keys.map((key) => (
              <th
                key={key}
                className="px-2 py-2 text-ink-400"
              >
                {title(key)}
              </th>
            ))}

            <th className="w-10 px-2 py-2" />
          </tr>
        </thead>

        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {keys.map((key) => (
                <td key={key} className="p-1">
                  <input
                    className={field}
                    type={
                      key === 'cost' || key === 'income'
                        ? 'number'
                        : key === 'time'
                          ? 'time'
                          : 'text'
                    }
                    value={String(
                      (row as unknown as Record<string, string | number>)[key] ?? '',
                    )}
                    onChange={(e) =>
                      setRows((items) =>
                        items.map((item, itemIndex) =>
                          itemIndex === index
                            ? {
                                ...item,
                                [key]:
                                  key === 'cost' ||
                                  key === 'income'
                                    ? Number(
                                        e.target.value,
                                      )
                                    : e.target.value,
                              }
                            : item,
                        ),
                      )
                    }
                  />
                </td>
              ))}

              <td className="px-2">
                <button
                  type="button"
                  onClick={() =>
                    setRows((items) =>
                      items.filter(
                        (_, itemIndex) =>
                          itemIndex !== index,
                      ),
                    )
                  }
                  className="text-ink-400 transition-colors hover:text-red-400"
                  aria-label={`Remove ${type}`}
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        type="button"
        className="mt-2 flex items-center gap-2 text-sm text-accent"
        onClick={() =>
          setRows((items) => [
            ...items,
            type === 'outcome'
              ? blankOutcome()
              : blankIncome(),
          ])
        }
      >
        <Plus size={16} />
        Add {type}
      </button>
    </div>
  );
}

/* =========================================================
   DAILY GOAL EDITOR
========================================================= */

function GoalEditor({
  goals,
  setGoals,
}: {
  goals: Array<{
    goal: string;
    status: boolean;
  }>;
  setGoals: Dispatch<
    SetStateAction<
      Array<{
        goal: string;
        status: boolean;
      }>
    >
  >;
}) {
  return (
    <div className="space-y-2">
      {goals.map((item, index) => (
        <div
          key={index}
          className="flex gap-2"
        >
          <input
            className={field}
            value={item.goal}
            placeholder="Daily goal"
            onChange={(e) =>
              setGoals((items) =>
                items.map((goal, goalIndex) =>
                  goalIndex === index
                    ? {
                        ...goal,
                        goal: e.target.value,
                      }
                    : goal,
                ),
              )
            }
          />

          <label className="flex shrink-0 items-center gap-2 rounded-lg border border-ink-700 bg-ink-950 px-3 text-xs text-ink-300">
            <input
              type="checkbox"
              checked={item.status}
              onChange={() =>
                setGoals((items) =>
                  items.map((goal, goalIndex) =>
                    goalIndex === index
                      ? {
                          ...goal,
                          status: !goal.status,
                        }
                      : goal,
                  ),
                )
              }
              className="accent-accent"
            />

            Done
          </label>

          <button
            type="button"
            className="rounded-lg px-2 text-ink-400 hover:text-red-400"
            onClick={() =>
              setGoals((items) =>
                items.filter(
                  (_, goalIndex) =>
                    goalIndex !== index,
                ),
              )
            }
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}

      <button
        type="button"
        className="flex items-center gap-2 text-sm text-accent"
        onClick={() =>
          setGoals((items) => [
            ...items,
            {
              goal: '',
              status: false,
            },
          ])
        }
      >
        <Plus size={16} />
        Add goal
      </button>
    </div>
  );
}

/* =========================================================
   LIFE SATISFACTION EDITOR
========================================================= */

function LifeSatisfactionEditor({
  values,
  setValues,
}: {
  values: Array<{
    satisfaction_criterion: string;
    score: number;
  }>;
  setValues: Dispatch<
    SetStateAction<
      Array<{
        satisfaction_criterion: string;
        score: number;
      }>
    >
  >;
}) {
  return (
    <div className="space-y-2">
      {values.map((item, index) => (
        <div
          key={index}
          className="grid gap-2 md:grid-cols-[1fr_120px_auto]"
        >
          <input
            className={field}
            value={item.satisfaction_criterion}
            placeholder="Satisfaction criterion"
            onChange={(e) =>
              setValues((items) =>
                items.map((value, valueIndex) =>
                  valueIndex === index
                    ? {
                        ...value,
                        satisfaction_criterion:
                          e.target.value,
                      }
                    : value,
                ),
              )
            }
          />

          <input
            className={numberField}
            type="number"
            min={0}
            max={10}
            value={item.score}
            onChange={(e) =>
              setValues((items) =>
                items.map((value, valueIndex) =>
                  valueIndex === index
                    ? {
                        ...value,
                        score: Number(
                          e.target.value,
                        ),
                      }
                    : value,
                ),
              )
            }
          />

          <button
            type="button"
            className="px-2 text-ink-400 hover:text-red-400"
            onClick={() =>
              setValues((items) =>
                items.filter(
                  (_, valueIndex) =>
                    valueIndex !== index,
                ),
              )
            }
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}

      <button
        type="button"
        className="flex items-center gap-2 text-sm text-accent"
        onClick={() =>
          setValues((items) => [
            ...items,
            {
              satisfaction_criterion: '',
              score: 0,
            },
          ])
        }
      >
        <Plus size={16} />
        Add criterion
      </button>
    </div>
  );
}

/* =========================================================
   MAIN VIEW
========================================================= */

export default function CaptureView() {
  /* -------------------------------------------------------
     BASIC DAILY DATA
  ------------------------------------------------------- */

  const [date, setDate] = useState(
    new Date().toISOString().slice(0, 10),
  );

  const [action, setAction] = useState<
    'create' | 'update'
  >('create');

  const [text, setText] = useState<
    Record<string, string>
  >({});

  const [checks, setChecks] = useState<
    Record<string, boolean>
  >({});

  const [activities, setActivities] = useState<
    ActivityItem[]
  >([blankActivity()]);

  const [outcomes, setOutcomes] = useState<
    FinanceOutcome[]
  >([]);

  const [incomes, setIncomes] = useState<
    FinanceIncome[]
  >([]);

  /* -------------------------------------------------------
     REFLECTION STRUCTURED DATA
  ------------------------------------------------------- */

  const [dailyGoals, setDailyGoals] = useState<
    Array<{
      goal: string;
      status: boolean;
    }>
  >([]);

  const [lifeSatisfaction, setLifeSatisfaction] =
    useState<
      Array<{
        satisfaction_criterion: string;
        score: number;
      }>
    >([]);

  /* -------------------------------------------------------
     SCORING
  ------------------------------------------------------- */

  const [scores, setScores] = useState<
    Record<string, string>
  >({});

  /* -------------------------------------------------------
     SAVE STATE
  ------------------------------------------------------- */

  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<
    string | null
  >(null);

  /* -------------------------------------------------------
     HELPERS
  ------------------------------------------------------- */

  const t = (key: string) => text[key] ?? '';

  const setT = (
    key: string,
    value: string,
  ) =>
    setText((previous) => ({
      ...previous,
      [key]: value,
    }));

  const check = (key: string) =>
    setChecks((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));

  /* -------------------------------------------------------
     PAYLOAD BUILDER
  ------------------------------------------------------- */

  const build = (): DailyPayload => {
    const routineChecklist: RoutineChecklist = Object.fromEntries(
      routineKeys.map((key) => [key, !!checks[key]]),
    ) as unknown as RoutineChecklist;
    const prayers: FaithPrayers = Object.fromEntries(
      prayerKeys.map((key) => [key, !!checks[key]]),
    ) as unknown as FaithPrayers;
    const payload = {
      date,

      title_of_the_day: t('title_of_the_day'),

      photo_of_the_day:
        t('photo_of_the_day'),

      day_summarize:
        t('day_summarize'),

      aspects: {
        /* ===============================================
           ACTIVITY
        =============================================== */

        activity: {
          activities:
            activities.filter(
              (activity) =>
                activity.activity.trim(),
            ),

          routine_checklist:
            routineChecklist,

          category_groups: activities
            .filter((activity) => activity.activity.trim())
            .reduce<Record<string, string[]>>((groups, activity) => {
              const category = activity.category.trim() || 'Uncategorized';
              (groups[category] ??= []).push(activity.activity.trim());
              return groups;
            }, {}),
        },

        /* ===============================================
           FINANCE
        =============================================== */

        finance: {
          outcomes: outcomes
            .filter((item) =>
              item.outcome.trim() ||
              item.category.trim() ||
              item.sub_category.trim() ||
              item.time.trim() ||
              item.cost !== 0,
            )
            .map((item) => ({
              ...item,
              cost: Number.isFinite(item.cost) ? item.cost : 0,
            })),

          incomes: incomes
            .filter((item) =>
              item.category.trim() ||
              item.sub_category.trim() ||
              item.time.trim() ||
              item.income !== 0,
            )
            .map((item) => ({
              ...item,
              income: Number.isFinite(item.income) ? item.income : 0,
            })),
        },

        /* ===============================================
           HEALTH
        =============================================== */

        health: {
          metrics: {
            sleep_activity_label:
              t('sleep_activity_label'),

            sleep_start_time:
              t('sleep_start_time'),

            sleep_end_time:
              t('sleep_end_time'),

            calories_in:
              Number(t('calories_in')) || 0,

            protein_in:
              Number(t('protein_in')) || 0,

            no_oil:
              !!checks.no_oil,

            no_sugar:
              !!checks.no_sugar,

            steps:
              Number(t('steps')) || 0,

            bpm_avg:
              Number(t('bpm_avg')) || 0,

            bpm_max:
              Number(t('bpm_max')) || 0,

            bpm_min:
              Number(t('bpm_min')) || 0,

            o2_percent:
              Number(t('o2_percent')) || 0,

            sun_exposure_minutes:
              Number(
                t('sun_exposure_minutes'),
              ) || 0,

            morning_serum:
              !!checks.morning_serum,

            night_serum:
              !!checks.night_serum,

            face_wash:
              !!checks.face_wash,

            morning_teeth_brush:
              !!checks.morning_teeth_brush,

            night_teeth_brush:
              !!checks.night_teeth_brush,

            sunscreen:
              !!checks.sunscreen,

            vitamin_intake:
              !!checks.vitamin_intake,

            fatigue_level:
              t('fatigue_level'),

            water_intake_ml:
              Number(
                t('water_intake_ml'),
              ) || 0,

            health_overview:
              t('health_overview'),
          },

          visual: {
            photo_of_the_day: t('photo_of_the_day') || null,

            body_photo_url:
              t('body_photo_url') || null,

            face_photo_url:
              t('face_photo_url') || null,

            weight_kg:
              Number(t('weight_kg')) || 0,

            waist_cm:
              Number(t('waist_cm')) || 0,

            chest_cm:
              Number(t('chest_cm')) || 0,
          },
        },

        /* ===============================================
           FAITH
        =============================================== */

        faith: {
          prayers:
            prayers,
        },

        /* ===============================================
           REFLECTION
        =============================================== */

        reflection: {
          music: t('music'),

          place: t('place'),

          weather: t('weather'),

          mood: t('mood'),

          self_satisfaction:
            Number(
              t('self_satisfaction'),
            ) || 0,

          stress_level:
            Number(
              t('stress_level'),
            ) || 0,

          crush: t('crush') || null,

          daily_goals: dailyGoals
            .map((item) => ({
              title: item.goal.trim(),
              achieved: item.status,
            }))
            .filter((item) => item.title),

          life_satisfaction: lifeSatisfaction
            .map((item) => ({
              criterion: item.satisfaction_criterion.trim(),
              score: Number.isFinite(item.score) ? item.score : 0,
            }))
            .filter((item) => item.criterion),

          thoughts:
            t('thoughts')
              .split('\n')
              .map((item) => item.trim())
              .filter(Boolean),

          messages:
            t('messages')
              .split('\n')
              .map((item) => item.trim())
              .filter(Boolean),
        },
      },

      /* ===============================================
         SCORING
      =============================================== */

      scoring: scoringKeys.map(
        (element) => ({
          element,
          score:
            Number(scores[element]) || 0,
        }),
      ),
    };

    return payload;
  };

  const compute = () => {
    const computed = computeScores(build(), loadMetrics());
    setScores(Object.fromEntries(computed.map((item) => [item.element, String(item.score)])));
    setStatus(`Scoring dihitung: ${computed.find((item) => item.element === 'overall_score')?.score ?? 0}/100.`);
  };

  /* -------------------------------------------------------
     SUBMIT
  ------------------------------------------------------- */

  const submit = async (
    event: FormEvent,
  ) => {
    event.preventDefault();

    setSaving(true);
    setStatus(null);

    try {
      await saveDailyPayload(
        action,
        build(),
      );

      setStatus(
        'Daily record berhasil dikirim ke REST API.',
      );
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : 'Gagal mengirim data.',
      );
    } finally {
      setSaving(false);
    }
  };

  const Section = CaptureSection;

  /* =======================================================
     UI
  ======================================================= */

  return (
    <main className="flex-1 overflow-y-auto bg-ink-950 px-6 py-8 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-6xl animate-fade-in">

        {/* ================================================
            HEADER
        ================================================= */}

        <div className="flex items-center gap-3 text-accent">
          <ClipboardPenLine size={20} />

          <span className="text-xs uppercase tracking-[0.2em]">
            Daily capture
          </span>
        </div>

        <h2 className="mt-3 font-sans text-4xl text-ink-50">
          REGISTER YOUR DAY
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-ink-400">
          Every day is story worth remember your whole life
        </p>

        <form
          onSubmit={submit}
          className="mt-8 flex flex-col gap-6"
        >

          {/* ==============================================
              RECORD DETAILS
          =============================================== */}

          <Section name="RECORD DETAILS">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">

              <label className="text-xs uppercase text-ink-400">
                Date

                <input
                  className={field}
                  type="date"
                  value={date}
                  onChange={(e) =>
                    setDate(e.target.value)
                  }
                  required
                />
              </label>

              <label className="text-xs uppercase text-ink-400">
                Operation

                <select
                  className={field}
                  value={action}
                  onChange={(e) =>
                    setAction(
                      e.target.value as
                        | 'create'
                        | 'update',
                    )
                  }
                >
                  <option value="create">
                    Create / Register
                  </option>

                  <option value="update">
                    Update
                  </option>
                </select>
              </label>

              <TextInput
                label="Mood"
                value={t('mood')}
                onChange={(value) =>
                  setT('mood', value)
                }
              />

              <TextInput
                label="Weather"
                value={t('weather')}
                onChange={(value) =>
                  setT('weather', value)
                }
              />
            </div>

            <div className="mt-4 grid gap-4">
              <TextInput
                label="Title Of The Day"
                value={t('title_of_the_day')}
                onChange={(value) =>
                  setT(
                    'title_of_the_day',
                    value,
                  )
                }
                placeholder="Menyelesaikan Banyak Hal"
              />

              <label className="text-xs uppercase tracking-wide text-ink-400">
                Photo Of The Day

                <input
                  className={field}
                  type="url"
                  value={t('photo_of_the_day')}
                  onChange={(e) =>
                    setT(
                      'photo_of_the_day',
                      e.target.value,
                    )
                  }
                  placeholder="https://drive.google.com/..."
                />
              </label>

              <label className="text-xs uppercase tracking-wide text-ink-400">
                Day Summarize

                <textarea
                  className={textareaField}
                  value={t('day_summarize')}
                  onChange={(e) =>
                    setT(
                      'day_summarize',
                      e.target.value,
                    )
                  }
                  placeholder="Ringkasan aktivitas dan kondisi hari ini..."
                />
              </label>
            </div>
          </Section>

          {/* ==============================================
              ACTIVITIES
          =============================================== */}

          <Section name="ACTIVITY">

            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-xs">
                <thead className="text-ink-400">
                  <tr>
                    {[
                      'Activity',
                      'Category',
                      'Sub-category',
                      'Start',
                      'End',
                      'Description',
                      '',
                    ].map((header) => (
                      <th
                        key={header}
                        className="px-2 py-2"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {activities.map(
                    (activity, index) => (
                      <tr
                        key={
                          activity.event_id
                        }
                      >
                        {(
                          [
                            'activity',
                            'category',
                            'sub_category',
                            'start_time',
                            'end_time',
                            'description',
                          ] as const
                        ).map((key) => (
                          <td
                            key={key}
                            className="p-1"
                          >
                            <input
                              className={field}
                              type={
                                key ===
                                  'start_time' ||
                                key ===
                                  'end_time'
                                  ? 'time'
                                  : 'text'
                              }
                              value={
                                activity[key]
                              }
                              onChange={(e) =>
                                setActivities(
                                  (items) =>
                                    items.map(
                                      (
                                        item,
                                        itemIndex,
                                      ) =>
                                        itemIndex ===
                                        index
                                          ? {
                                              ...item,
                                              [key]:
                                                e.target
                                                  .value,
                                            }
                                          : item,
                                    ),
                                )
                              }
                            />
                          </td>
                        ))}

                        <td>
                          <button
                            type="button"
                            onClick={() =>
                              setActivities(
                                (items) =>
                                  items.filter(
                                    (
                                      _,
                                      itemIndex,
                                    ) =>
                                      itemIndex !==
                                      index,
                                  ),
                              )
                            }
                            className="text-ink-400 hover:text-red-400"
                            aria-label="Remove activity"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              className="mt-3 flex items-center gap-2 text-sm text-accent"
              onClick={() =>
                setActivities((items) => [
                  ...items,
                  blankActivity(),
                ])
              }
            >
              <Plus size={16} />
              Add activity
            </button>

            <div className="mt-6">
              <h4 className="mb-3 text-xs uppercase tracking-wider text-ink-400">
                Routine checklist
              </h4>

              <ChecklistGrid
                keys={routineKeys}
                values={checks}
                onToggle={check}
              />
            </div>
          </Section>

          {/* ==============================================
              FINANCE
          =============================================== */}

          <Section name="FINANCE">

            <ListTable
              type="outcome"
              rows={outcomes}
              setRows={(updater) => setOutcomes((items) => updater(items) as FinanceOutcome[])}
            />

            <ListTable
              type="income"
              rows={incomes}
setRows={(updater) => setIncomes((items) => updater(items) as FinanceIncome[])}
            />
          </Section>

          {/* ==============================================
              HEALTH
          =============================================== */}

          <Section name="HEALTH">

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

              <TextInput
                label="Sleep Activity Label"
                value={t(
                  'sleep_activity_label',
                )}
                onChange={(value) =>
                  setT(
                    'sleep_activity_label',
                    value,
                  )
                }
              />

              <TextInput
                label="Sleep Start Time"
                value={t(
                  'sleep_start_time',
                )}
                onChange={(value) =>
                  setT(
                    'sleep_start_time',
                    value,
                  )
                }
                type="time"
              />

              <TextInput
                label="Sleep End Time"
                value={t(
                  'sleep_end_time',
                )}
                onChange={(value) =>
                  setT(
                    'sleep_end_time',
                    value,
                  )
                }
                type="time"
              />

              <NumberInput
                label="Calories In"
                value={t('calories_in')}
                onChange={(value) =>
                  setT(
                    'calories_in',
                    value,
                  )
                }
              />

              <NumberInput
                label="Protein In"
                value={t('protein_in')}
                onChange={(value) =>
                  setT(
                    'protein_in',
                    value,
                  )
                }
              />

              <NumberInput
                label="Steps"
                value={t('steps')}
                onChange={(value) =>
                  setT('steps', value)
                }
              />

              <NumberInput
                label="BPM Average"
                value={t('bpm_avg')}
                onChange={(value) =>
                  setT(
                    'bpm_avg',
                    value,
                  )
                }
              />

              <NumberInput
                label="BPM Maximum"
                value={t('bpm_max')}
                onChange={(value) =>
                  setT(
                    'bpm_max',
                    value,
                  )
                }
              />

              <NumberInput
                label="BPM Minimum"
                value={t('bpm_min')}
                onChange={(value) =>
                  setT(
                    'bpm_min',
                    value,
                  )
                }
              />

              <NumberInput
                label="O2 Percent"
                value={t('o2_percent')}
                onChange={(value) =>
                  setT(
                    'o2_percent',
                    value,
                  )
                }
                min={0}
                max={100}
                step={0.1}
              />

              <NumberInput
                label="Sun Exposure Minutes"
                value={t(
                  'sun_exposure_minutes',
                )}
                onChange={(value) =>
                  setT(
                    'sun_exposure_minutes',
                    value,
                  )
                }
              />

              <TextInput
                label="Fatigue Level"
                value={t('fatigue_level')}
                onChange={(value) =>
                  setT(
                    'fatigue_level',
                    value,
                  )
                }
              />

              <NumberInput
                label="Water Intake Ml"
                value={t(
                  'water_intake_ml',
                )}
                onChange={(value) =>
                  setT(
                    'water_intake_ml',
                    value,
                  )
                }
              />

              <NumberInput
                label="Weight Kg"
                value={t('weight_kg')}
                onChange={(value) =>
                  setT('weight_kg', value)
                }
                step={0.1}
              />

              <NumberInput
                label="Waist Cm"
                value={t('waist_cm')}
                onChange={(value) =>
                  setT('waist_cm', value)
                }
                step={0.1}
              />

              <NumberInput
                label="Chest Cm"
                value={t('chest_cm')}
                onChange={(value) =>
                  setT('chest_cm', value)
                }
                step={0.1}
              />

            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">

              <TextInput
                label="Body Photo URL"
                value={t('body_photo_url')}
                onChange={(value) =>
                  setT(
                    'body_photo_url',
                    value,
                  )
                }
                type="url"
              />

              <TextInput
                label="Face Photo URL"
                value={t('face_photo_url')}
                onChange={(value) =>
                  setT(
                    'face_photo_url',
                    value,
                  )
                }
                type="url"
              />

            </div>

            <label className="mt-4 block text-xs uppercase tracking-wide text-ink-400">
              Health Overview

              <textarea
                className={textareaField}
                value={t('health_overview')}
                onChange={(e) =>
                  setT(
                    'health_overview',
                    e.target.value,
                  )
                }
                placeholder="Excellent"
              />
            </label>

            <div className="mt-6">
              <h4 className="mb-3 text-xs uppercase tracking-wider text-ink-400">
                Health checklist
              </h4>

              <ChecklistGrid
                keys={healthCheckKeys}
                values={checks}
                onToggle={check}
              />
            </div>
          </Section>

          {/* ==============================================
              FAITH
          =============================================== */}

          <Section name="FAITH">

            <h4 className="mb-3 text-xs uppercase tracking-wider text-ink-400">
              Daily faith & discipline
            </h4>

            <ChecklistGrid
              keys={prayerKeys}
              values={checks}
              onToggle={check}
            />
          </Section>

          {/* ==============================================
              REFLECTION
          =============================================== */}

          <Section name="REFLECTION">

            <div className="grid gap-4 md:grid-cols-3">

              <TextInput
                label="Music"
                value={t('music')}
                onChange={(value) =>
                  setT('music', value)
                }
              />

              <TextInput
                label="Place"
                value={t('place')}
                onChange={(value) =>
                  setT('place', value)
                }
              />

              <TextInput
                label="Weather"
                value={t('weather')}
                onChange={(value) =>
                  setT(
                    'weather',
                    value,
                  )
                }
              />

              <TextInput
                label="Mood"
                value={t('mood')}
                onChange={(value) =>
                  setT(
                    'mood',
                    value,
                  )
                }
              />

              <NumberInput
                label="Self Satisfaction"
                value={t(
                  'self_satisfaction',
                )}
                onChange={(value) =>
                  setT(
                    'self_satisfaction',
                    value,
                  )
                }
                min={0}
                max={10}
              />

              <NumberInput
                label="Stress Level"
                value={t(
                  'stress_level',
                )}
                onChange={(value) =>
                  setT(
                    'stress_level',
                    value,
                  )
                }
                min={0}
                max={10}
              />
            </div>

            {/* DAILY GOALS */}

            <div className="mt-6">
              <h4 className="mb-3 text-xs uppercase tracking-wider text-ink-400">
                Daily goals
              </h4>

              <GoalEditor
                goals={dailyGoals}
                setGoals={setDailyGoals}
              />
            </div>

            {/* LIFE SATISFACTION */}

            <div className="mt-6">
              <h4 className="mb-3 text-xs uppercase tracking-wider text-ink-400">
                Life satisfaction
              </h4>

              <LifeSatisfactionEditor
                values={lifeSatisfaction}
                setValues={
                  setLifeSatisfaction
                }
              />
            </div>

            {/* THOUGHTS / MESSAGES */}

            <div className="mt-6 grid gap-4 md:grid-cols-2">

              <label className="text-xs uppercase tracking-wide text-ink-400">
                Thoughts

                <textarea
                  className={textareaField}
                  value={t('thoughts')}
                  onChange={(e) =>
                    setT(
                      'thoughts',
                      e.target.value,
                    )
                  }
                  placeholder="One thought per line"
                />
              </label>

              <label className="text-xs uppercase tracking-wide text-ink-400">
                Messages

                <textarea
                  className={textareaField}
                  value={t('messages')}
                  onChange={(e) =>
                    setT(
                      'messages',
                      e.target.value,
                    )
                  }
                  placeholder="One message per line"
                />
              </label>
            </div>
          </Section>

          {/* ==============================================
              SCORING
          =============================================== */}

          <Section name="SCORING">

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink-400">
                Score doesn't dictate how good you life your day
              </p>
              <button type="button" onClick={compute} className="inline-flex items-center gap-2 rounded-lg border border-accent/50 px-4 py-2 text-sm font-medium text-accent transition-colors hover:bg-accent/10">
                COMPUTE SCORES
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {scoringKeys.map((key) => (
                <NumberInput
                  key={key}
                  label={title(key)}
                  value={
                    scores[key] ?? ''
                  }
                  onChange={(value) =>
                    setScores(
                      (previous) => ({
                        ...previous,
                        [key]: value,
                      }),
                    )
                  }
                  min={0}
                  max={100}
                />
              ))}
            </div>
          </Section>

          {/* ==============================================
              SAVE
          =============================================== */}

          <div className="flex items-center justify-between">

            <span className="text-sm text-ink-400">
              {status}
            </span>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-ink-950 transition-opacity disabled:opacity-50"
            >
              <Save size={16} />

              {saving
                ? 'SAVING…'
                : 'SAVE'}
            </button>
          </div>

        </form>
      </div>
    </main>
  );
}

