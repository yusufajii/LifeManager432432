import { Music, MapPin, Cloud, Smile, Frown, Target, MessageSquare, Lightbulb, Heart } from 'lucide-react';
import type { DailyPayload } from '@/types';
interface ReflectionAspectProps {
  data: DailyPayload['aspects']['reflection'];
}

export default function ReflectionAspect({ data }: ReflectionAspectProps) {
  const { music, place, weather, mood, crush, self_satisfaction, stress_level, daily_goals, life_satisfaction, thoughts, messages } = data;
  const goals = Array.isArray(daily_goals)
    ? daily_goals.filter((goal): goal is NonNullable<typeof goal> => Boolean(goal)).map((goal) => {
      if (typeof goal === 'string') return { title: goal, achieved: false };
      return goal;
    })
    : [];
  const satisfactionItems = Array.isArray(life_satisfaction)
    ? life_satisfaction
      .map((item) => ({
        ...item,
        criterion: item?.criterion || (item as typeof item & { satisfaction_criterion?: string }).satisfaction_criterion || '',
      }))
      .filter((item) => item.criterion)
    : [];
  const reflectionThoughts = Array.isArray(thoughts) ? thoughts.filter(Boolean) : [];
  const reflectionMessages = Array.isArray(messages) ? messages.filter(Boolean) : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h3 className="font-sans text-3xl font-400 text-ink-50">Reflection</h3>
        <p className="text-xs text-ink-400 mt-1 tracking-wide">Daily introspection</p>
      </div>

      {/* Context Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <ContextCard icon={Music} label="Music" value={music} />
        <ContextCard icon={MapPin} label="Place" value={place} />
        <ContextCard icon={Cloud} label="Weather" value={weather} />
        <ContextCard icon={Smile} label="Mood" value={mood} />
      </div>

      {/* Mood & Stress Meters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Self Satisfaction */}
        <div className="p-5 rounded-xl bg-ink-850 border border-ink-700">
          <div className="flex items-center gap-2 text-ink-400 mb-4">
            <Heart size={15} />
            <span className="text-[10px] uppercase tracking-[0.15em]">Self Satisfaction</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-sans text-3xl text-accent">{self_satisfaction}</span>
            <span className="text-sm text-ink-400">/ 10</span>
          </div>
          <MeterBar value={self_satisfaction} max={10} color="accent" />
        </div>

        {/* Stress Level */}
        <div className="p-5 rounded-xl bg-ink-850 border border-ink-700">
          <div className="flex items-center gap-2 text-ink-400 mb-4">
            <Frown size={15} />
            <span className="text-[10px] uppercase tracking-[0.15em]">Stress Level</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-sans text-3xl text-warning">{stress_level}</span>
            <span className="text-sm text-ink-400">/ 10</span>
          </div>
          <MeterBar value={stress_level} max={10} color="warning" />
        </div>
      </div>

      {/* Crush */}
      {crush && (
        <div className="p-4 rounded-xl bg-ink-850 border border-ink-700">
          <span className="text-[10px] uppercase tracking-[0.15em] text-ink-400">Crush</span>
          <p className="text-sm text-ink-100 mt-1">{crush}</p>
        </div>
      )}

      {/* Daily Goals */}
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mb-3 flex items-center gap-2">
          <Target size={12} /> Daily Goals
        </h4>
        <div className="space-y-2">
          {goals.map((goal, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 p-3 rounded-lg border ${goal.achieved ? 'bg-success/10 border-success/30' : 'bg-error/10 border-error/30'}`}
            >
              <span className={`font-sans text-xs mt-0.5 ${goal.achieved ? 'text-success' : 'text-error'}`}>{String(idx + 1).padStart(2, '0')}</span>
              <span className={`text-sm ${goal.achieved ? 'text-success' : 'text-error'}`}>{goal.title || '—'}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Life Satisfaction */}
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mb-4">
          Life Satisfaction Scale
        </h4>
        <div className="space-y-3">
          {satisfactionItems.map((item, idx) => {
            const score = Number(item.score) || 0;
            const tone = score > 7 ? 'success' : score >= 5 ? 'warning' : 'error';
            return (
              <div key={idx} className={`p-3 rounded-lg border ${tone === 'success' ? 'bg-success/10 border-success/30' : tone === 'warning' ? 'bg-warning/10 border-warning/30' : 'bg-error/10 border-error/30'}`}>
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm text-ink-200 leading-relaxed flex-1">{item.criterion}</p>
                  <div className="shrink-0 text-right">
                    <span className={`font-sans text-lg ${tone === 'success' ? 'text-success' : tone === 'warning' ? 'text-warning' : 'text-error'}`}>{score}</span>
                    <span className="text-xs text-ink-500">/10</span>
                  </div>
                </div>
                <MeterBar value={score} max={10} color={tone} compact />
              </div>
            );
          })}
        </div>
      </div>

      {/* Thoughts */}
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mb-3 flex items-center gap-2">
          <Lightbulb size={12} /> Thoughts
        </h4>
        <div className="space-y-2">
          {reflectionThoughts.map((thought, idx) =>
            thought ? (
              <div key={idx} className="p-4 rounded-lg bg-ink-850 border border-ink-700 border-l-2 border-l-accent/40">
                <p className="text-sm text-ink-200 leading-relaxed italic">"{thought}"</p>
              </div>
            ) : null,
          )}
        </div>
      </div>

      {/* Messages */}
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mb-3 flex items-center gap-2">
          <MessageSquare size={12} /> Messages to Self
        </h4>
        <div className="space-y-2">
          {reflectionMessages.map((msg, idx) =>
            msg ? (
              <div key={idx} className="p-4 rounded-lg bg-ink-850 border border-ink-700">
                <p className="text-sm text-ink-200 leading-relaxed">{msg}</p>
              </div>
            ) : null,
          )}
        </div>
      </div>
    </div>
  );
}

function ContextCard({ icon: Icon, label, value }: { icon: typeof Music; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-xl bg-ink-850 border border-ink-700">
      <Icon size={16} className="text-ink-400 shrink-0" />
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-[0.15em] text-ink-500">{label}</div>
        <div className="text-sm text-ink-100 mt-0.5 truncate">{value}</div>
      </div>
    </div>
  );
}

function MeterBar({ value, max, color, compact }: { value: number; max: number; color: 'accent' | 'success' | 'warning' | 'error'; compact?: boolean }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const colorClass = color === 'accent' ? 'bg-accent/60' : color === 'success' ? 'bg-success/60' : color === 'warning' ? 'bg-warning/60' : 'bg-error/60';
  return (
    <div className={`h-1.5 rounded-full bg-ink-800 overflow-hidden ${compact ? 'mt-2' : 'mt-4'}`}>
      <div
        className={`h-full rounded-full ${colorClass} transition-all duration-500`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
