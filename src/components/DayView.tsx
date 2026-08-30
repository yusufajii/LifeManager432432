import { useState } from 'react';
import { CalendarDays, Activity, Wallet, Heart, Moon, PenLine } from 'lucide-react';
import type { DailyPayload } from '@/types';
import { MONTHS, WEEKDAYS, getWeekdayName } from '@/constants';
import ActivityAspect from './aspects/ActivityAspect';
import FinanceAspect from './aspects/FinanceAspect';
import HealthAspect from './aspects/HealthAspect';
import FaithAspect from './aspects/FaithAspect';
import ReflectionAspect from './aspects/ReflectionAspect';
import GeneralAspect from './aspects/GeneralAspect';

interface DayViewProps {
  payload: DailyPayload | null;
  year: number;
  month: number;
  day: number;
  loading?: boolean;
  error?: string | null;
}

const TABS = [
  { id: 'general', label: 'General', icon: CalendarDays },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'finance', label: 'Finance', icon: Wallet },
  { id: 'health', label: 'Health', icon: Heart },
  { id: 'faith', label: 'Faith', icon: Moon },
  { id: 'reflection', label: 'Reflection', icon: PenLine },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function DayView({ payload, year, month, day, loading = false, error = null }: DayViewProps) {
  const [activeTab, setActiveTab] = useState<TabId>('activity');

  const weekday = getWeekdayName(year, month, day);
  const dateLabel = `${WEEKDAYS[new Date(year, month, day).getDay()]}, ${MONTHS[month]} ${day}, ${year}`;

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin bg-ink-950">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-ink-950/90 backdrop-blur-sm border-b border-ink-700">
        <div className="px-8 py-5">
          <div className="flex items-center gap-2 text-ink-400 text-xs">
            <CalendarDays size={14} />
            <span className="tracking-wide">{dateLabel}</span>
          </div>
          <h2 className="font-sans text-4xl font-400 text-ink-50 mt-2">
            {weekday}, {MONTHS[month]} {day}
          </h2>
        </div>

        {/* Tabs */}
        <div className="px-8 flex gap-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm transition-all duration-200 relative ${
                  isActive
                    ? 'text-accent'
                    : 'text-ink-400 hover:text-ink-200'
                }`}
              >
                <Icon size={15} />
                <span className="font-500">{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent animate-fade-in" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="px-8 py-8 max-w-5xl animate-fade-in" key={activeTab}>
        {loading && <div className="text-ink-400 text-sm">Loading daily record…</div>}
        {!loading && error && <div className="text-red-300 text-sm">{error}</div>}
        {!loading && !error && !payload && <div className="text-ink-400 text-sm">Belum ada data untuk tanggal ini.</div>}
        {!loading && !error && payload && activeTab === 'general' && <GeneralAspect data={payload} />}
        {!loading && !error && payload && activeTab === 'activity' && <ActivityAspect data={payload.aspects?.activity ?? { activities: [], routine_checklist: {} }} />}
        {!loading && !error && payload && activeTab === 'finance' && <FinanceAspect data={payload.aspects?.finance ?? { outcomes: [], incomes: [] }} />}
        {!loading && !error && payload && activeTab === 'health' && <HealthAspect data={payload.aspects?.health ?? { metrics: {}, visual: {} }} />}
        {!loading && !error && payload && activeTab === 'faith' && <FaithAspect data={payload.aspects?.faith ?? { prayers: {} }} />}
        {!loading && !error && payload && activeTab === 'reflection' && <ReflectionAspect data={payload.aspects?.reflection ?? { mood: '', place: '', weather: '', music: '', daily_goals: [], thoughts: [], messages: [], life_satisfaction: {} }} />}
      </div>
    </div>
  );
}
