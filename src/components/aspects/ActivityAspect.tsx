import { Clock, CheckCircle2, Circle } from 'lucide-react';
import ClockTracker from '@/components/ClockTracker';
import type { DailyPayload } from '@/types';
import { ROUTINE_LABELS, formatTime } from '@/constants';

interface ActivityAspectProps {
  data: DailyPayload['aspects']['activity'];
}

export default function ActivityAspect({ data }: ActivityAspectProps) {
  const { activities, routine_checklist } = data;

  const completed = Object.entries(routine_checklist).filter(([, v]) => v).length;
  const total = Object.keys(routine_checklist).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-baseline justify-between">
        <div>
          <h3 className="font-sans text-3xl font-400 text-ink-50">Activity</h3>
          <p className="text-xs text-ink-400 mt-1 tracking-wide">
            {activities.length} events · {completed}/{total} routines
          </p>
        </div>
        <div className="text-right">
          <div className="font-sans text-2xl text-accent font-500">
            {total > 0 ? Math.round((completed / total) * 100) : 0}%
          </div>
          <div className="text-[10px] uppercase tracking-[0.15em] text-ink-500">
            Routine
          </div>
        </div>
      </div>

      {/* Clock Tracker */}
      {activities.length > 0 && <ClockTracker activities={activities} mode="both" />}

      {/* Timeline */}
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mb-4">
          Timeline
        </h4>
        <div className="space-y-3">
          {activities.map((act) => (
            <div
              key={act.event_id}
              className="group flex gap-4 p-4 rounded-xl bg-ink-850 border border-ink-700 hover:border-ink-600 transition-all duration-200"
            >
              {/* Time */}
              <div className="shrink-0 w-20 text-right">
                <div className="font-sans text-sm text-accent">{formatTime(act.start_time)}</div>
                <div className="font-sans text-[10px] text-ink-400 mt-0.5">
                  {formatTime(act.end_time)}
                </div>
              </div>

              {/* Connector */}
              <div className="shrink-0 flex flex-col items-center pt-1">
                <div className="w-2 h-2 rounded-full bg-accent/60 group-hover:bg-accent transition-colors" />
                <div className="w-px flex-1 bg-ink-600 mt-1" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h5 className="font-500 text-ink-100">{act.activity}</h5>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-ink-700 text-ink-300 font-sans">
                    {act.category}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-ink-800 text-ink-400 font-sans">
                    {act.sub_category}
                  </span>
                </div>
                <p className="text-sm text-ink-300 mt-1.5 leading-relaxed">
                  {act.description}
                </p>
              </div>

              {/* Duration */}
              <div className="shrink-0 flex items-center gap-1 text-[10px] text-ink-400 font-sans">
                <Clock size={11} />
                {calcDuration(act.start_time, act.end_time)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Routine Checklist */}
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mb-4">
          Routine Checklist
        </h4>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(routine_checklist).map(([key, done]) => {
            const label = ROUTINE_LABELS[key] || key;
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

      {/* Category Groups */}
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mb-4">
          Category Groups
        </h4>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(data.category_groups || {}).map(([group, cats]) => {
            const categoryActivities = activities.filter((a) => a.category === group);
            const count = categoryActivities.length;
            return (
              <div key={group} className="p-3 rounded-lg bg-ink-850 border border-ink-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-500 text-ink-200">{group}</span>
                  <span className="font-sans text-xs text-accent">{count}</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {cats.map((c) => (
                    <span key={c} className="text-[9px] px-1.5 py-0.5 rounded bg-ink-800 text-ink-400 font-sans">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function calcDuration(start: string, end: string): string {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const mins = eh * 60 + em - (sh * 60 + sm);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}
