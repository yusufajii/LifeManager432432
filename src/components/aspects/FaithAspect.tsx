import { CheckCircle2, Circle } from 'lucide-react';
import type { DailyPayload } from '@/types';
import { PRAYER_LABELS } from '@/constants';

interface FaithAspectProps {
  data: DailyPayload['aspects']['faith'];
}

export default function FaithAspect({ data }: FaithAspectProps) {
  const { prayers } = data;

  const entries = Object.entries(prayers);
  const completed = entries.filter(([, v]) => v).length;
  const total = entries.length;
  const pct = Math.round((completed / total) * 100);

  // Group prayers
  const obligatory = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];
  const sunnah = ['tahajud', 'fajr_sunnah', 'dhuha', 'rawatib', 'ashna', 'puasa'];
  const quran = ['quran_reading', 'hafalan'];
  const character = ['no_dusta', 'no_bad_words', 'no_xx', 'infaq'];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-baseline justify-between">
        <div>
          <h3 className="font-sans text-3xl font-400 text-ink-50">Faith</h3>
          <p className="text-xs text-ink-400 mt-1 tracking-wide">
            {completed}/{total} practices · {pct}% completion
          </p>
        </div>
        <div className="text-right">
          <div className="font-sans text-2xl text-accent font-500">{pct}%</div>
          <div className="text-[10px] uppercase tracking-[0.15em] text-ink-500">Devotion</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 rounded-full bg-ink-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-accent-dim to-accent transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Obligatory Prayers */}
      <PrayerGroup
        title="Obligatory Prayers"
        items={obligatory}
        prayers={prayers}
      />

      {/* Sunnah Prayers */}
      <PrayerGroup
        title="Sunnah & Fasting"
        items={sunnah}
        prayers={prayers}
      />

      {/* Quran */}
      <PrayerGroup
        title="Quran"
        items={quran}
        prayers={prayers}
      />

      {/* Character */}
      <PrayerGroup
        title="Character & Charity"
        items={character}
        prayers={prayers}
      />
    </div>
  );
}

function PrayerGroup({
  title,
  items,
  prayers,
}: {
  title: string;
  items: string[];
  prayers: DailyPayload['aspects']['faith']['prayers'];
}) {
  return (
    <div>
      <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mb-3">{title}</h4>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {items.map((key) => {
          const done = prayers[key as keyof typeof prayers];
          const label = PRAYER_LABELS[key] || key;
          return (
            <div
              key={key}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border transition-all duration-200 ${done
                  ? 'bg-success/10 border-success/30'
                  : 'bg-error/10 border-error/30'
                }`}
            >
              {done ? (
                <CheckCircle2 size={16} className="text-success shrink-0" />
              ) : (
                <Circle size={16} className="text-error shrink-0" />
              )}
              <span className={`text-sm ${done ? 'text-ink-100' : 'text-error'}`}>
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
