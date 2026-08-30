/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import type { ActivityItem } from '@/types';

interface ClockTrackerProps {
  activities: ActivityItem[];
  mode?: 'both' | 'am' | 'pm';
}

export default function ClockTracker({ activities, mode = 'both' }: ClockTrackerProps) {
  const [hoverEvent, setHoverEvent] = useState<string | null>(null);

  const parseTime = (timeStr: string) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };

  const mutedPalette = ['#8ECAE6', '#90BE6D', '#F9C74F', '#F8961E', '#E29578', '#CDB4DB', '#FFC8DD', '#BEE1E6', '#A3C4F3', '#B9FBC0'];

  const getActivityColor = (index: number) => mutedPalette[index % mutedPalette.length];

  const getClockData = () => {
    const amEvents: any[] = [];
    const pmEvents: any[] = [];

    activities.forEach((act) => {
      const startMin = parseTime(act.start_time);
      let endMin = parseTime(act.end_time);
      if (!Number.isFinite(startMin) || !Number.isFinite(endMin) || startMin < 0 || startMin > 1439 || endMin < 0 || endMin > 1440) return;
      if (endMin === 0 || endMin < startMin) endMin = 1440;
      const addSegment = (target: any[], from: number, to: number) => {
        const clippedStart = Math.max(0, from);
        const clippedEnd = Math.min(720, to);
        if (clippedEnd <= clippedStart) return;
        target.push({ ...act, startMin: clippedStart, endMin: clippedEnd, startAngle: clippedStart / 2, endAngle: clippedEnd / 2 });
      };
      addSegment(amEvents, startMin, endMin);
      addSegment(pmEvents, startMin - 720, endMin - 720);
    });

    return { amEvents, pmEvents };
  };

  const { amEvents, pmEvents } = getClockData();
  const clocks = [];
  if (mode === 'both' || mode === 'am') clocks.push({ label: 'AM', events: amEvents });
  if (mode === 'both' || mode === 'pm') clocks.push({ label: 'PM', events: pmEvents });

  return (
    <div className="mb-6 space-y-4">
      <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400">Activity Clock</h4>
      <div className={`grid gap-6 ${mode === 'both' ? 'grid-cols-2' : 'grid-cols-1 max-w-xs'}`}>
        {clocks.map(({ label, events }) => (
          <div key={label} className="flex flex-col items-center">
            <div className="relative w-80 h-80 mb-2">
              <svg viewBox="0 0 200 200" className="w-full h-full">
                <defs>
                  <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.2" />
                  </filter>
                </defs>

                <circle cx="100" cy="100" r="84" fill="rgb(15, 23, 42)" stroke="rgb(55, 65, 81)" strokeWidth="1" filter="url(#shadow)" />

                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => {
                  const rad = (angle * Math.PI) / 180;
                  const x1 = 100 + 80 * Math.cos(rad);
                  const y1 = 100 + 80 * Math.sin(rad);
                  const x2 = 100 + 88 * Math.cos(rad);
                  const y2 = 100 + 88 * Math.sin(rad);
                  const hour = (angle / 30) % 12;
                  return (
                    <g key={angle}>
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgb(79, 90, 102)" strokeWidth="1" />
                      <text x={100 + 70 * Math.cos(rad)} y={100 + 70 * Math.sin(rad)} textAnchor="middle" dy="0.3em" className="text-[10px] fill-ink-100 font-sans" fontSize="10">
                        {hour === 0 ? '12' : hour}
                      </text>
                    </g>
                  );
                })}

                {events.map((event, idx) => {
                  const color = getActivityColor(idx);
                  const startAngle = event.startAngle - 90;
                  const endAngle = event.endAngle - 90;
                  const isHover = hoverEvent === event.event_id;

                  const startRad = (startAngle * Math.PI) / 180;
                  const endRad = (endAngle * Math.PI) / 180;
                  const r2 = 82;

                  const x2 = 100 + r2 * Math.cos(startRad);
                  const y2 = 100 + r2 * Math.sin(startRad);
                  const x3 = 100 + r2 * Math.cos(endRad);
                  const y3 = 100 + r2 * Math.sin(endRad);

                  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
                  const pathData = `M 100 100 L ${x2} ${y2} A ${r2} ${r2} 0 ${largeArc} 1 ${x3} ${y3} Z`;

                  return (
                    <g key={`${event.event_id}-${label}-${idx}`} role="img" aria-label={`${event.activity}, ${event.start_time} to ${event.end_time}`} onMouseEnter={() => setHoverEvent(event.event_id)} onMouseLeave={() => setHoverEvent(null)}>
                      <path d={pathData} fill={color} stroke="rgb(27, 36, 54)" strokeWidth="0.5" opacity={isHover ? 1 : 0.7} className="transition-opacity" />
                    </g>
                  );
                })}

              </svg>

              {hoverEvent && events.find((e) => e.event_id === hoverEvent) && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-ink-700 border border-ink-600 rounded-lg p-2 text-xs w-48 z-10 pointer-events-none">
                  {(() => {
                    const evt = events.find((e) => e.event_id === hoverEvent);
                    return (
                      <>
                        <div className="font-500 text-ink-100">{evt?.activity}</div>
                        <div className="text-ink-400 text-[9px]">{evt?.start_time} — {evt?.end_time}</div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
            <span className="text-xs font-sans text-ink-400">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
