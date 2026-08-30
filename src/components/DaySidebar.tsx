import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { DaySelection, DailyPayload } from '@/types';
import { fetchDateDetail, getDateKey } from '@/services/api';
import {
  getDaysInMonth,
  getFirstWeekdayOfMonth,
  MONTHS,
  WEEKDAYS,
} from '@/constants';

interface DaySidebarProps {
  year: number;
  month: number;
  active: DaySelection;
  onSelect: (day: DaySelection) => void;
  availableDates?: string[];
  collapsed: boolean;
  onToggle: () => void;
}

const DEFAULT_CALENDAR_IMAGE =
  'https://drive.google.com/thumbnail?id=15C7WxEyP9LirLRwxO3rpAPxmriL_w7nq&sz=w5000-h5000';

export default function DaySidebar({
  year,
  month,
  active,
  onSelect,
  availableDates = [],
  collapsed,
  onToggle,
}: DaySidebarProps) {
  const daysInMonth = getDaysInMonth(year, month);
  const firstWeekday = getFirstWeekdayOfMonth(year, month);

  // Store photo URL for each day:
  // {
  //   "2026-08-01": "https://...",
  //   "2026-08-02": "https://...",
  // }
  const [photoMap, setPhotoMap] = useState<Record<string, string>>({});

  // Load monthly photo data
  useEffect(() => {
    let cancelled = false;

    const loadPhotos = async () => {
      const dates = Array.from(
        { length: daysInMonth },
        (_, index) => getDateKey(year, month, index + 1)
      );

      const results = await Promise.all(
        dates.map(async (date) => {
          try {
            const payload = await fetchDateDetail(date);

            const photoUrl =
              payload?.photo_of_the_day ||
              payload?.aspects?.health?.visual?.photo_of_the_day ||
              '';

            return {
              date,
              photoUrl,
            };
          } catch {
            return {
              date,
              photoUrl: '',
            };
          }
        })
      );

      if (cancelled) return;

      const nextPhotoMap: Record<string, string> = {};

      results.forEach(({ date, photoUrl }) => {
        nextPhotoMap[date] = photoUrl;
      });

      setPhotoMap(nextPhotoMap);
    };

    loadPhotos();

    return () => {
      cancelled = true;
    };
  }, [year, month, daysInMonth]);

  // Build calendar grid with leading blanks
  const cells: (number | null)[] = [];

  for (let i = 0; i < firstWeekday; i++) {
    cells.push(null);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(d);
  }

  // Short weekday: Mon, Tue, Wed, Thu, Fri, Sat, Sun
  const getWeekdayShort = (day: number) => {
    const date = new Date(year, month, day);

    return date.toLocaleDateString('en-US', {
      weekday: 'short',
    });
  };

  // Resolve photo URL for a specific date
  const getPhotoUrl = (day: number) => {
    const dateKey = getDateKey(year, month, day);
    return photoMap[dateKey] || DEFAULT_CALENDAR_IMAGE;
  };

  return (
    <aside
      className={`
        ${collapsed ? 'w-28' : 'w-56'}
        relative
        shrink-0
        bg-ink-900/80
        border-r
        border-ink-700/70
        flex
        flex-col
        animate-slide-in
        transition-[width]
        duration-200
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-ink-700 px-3 py-5">
        <div className="min-w-0">
          {!collapsed && (
            <h2 className="text-[10px] uppercase tracking-[0.2em] text-ink-400">
              Day
            </h2>
          )}

          <p className="mt-1 truncate font-sans text-xs text-ink-300">
            {collapsed
              ? MONTHS[month].slice(0, 3)
              : `${MONTHS[month]} ${year}`}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggle}
          aria-label={
            collapsed
              ? 'Expand day sidebar'
              : 'Minimize day sidebar'
          }
          className="
            rounded-md
            p-1.5
            text-ink-400
            hover:bg-ink-700
            hover:text-ink-100
            transition-colors
          "
        >
          {collapsed ? (
            <ChevronRight size={15} />
          ) : (
            <ChevronLeft size={15} />
          )}
        </button>
      </div>

      {/* Calendar */}
      <div
        className={`
          flex-1
          overflow-y-auto
          scrollbar-thin
          ${collapsed ? 'px-2 py-3' : 'px-3 py-3'}
        `}
      >
        {/* Weekday Header - Expanded */}
        {!collapsed && (
          <div className="grid grid-cols-7 gap-1 mb-2">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="
                  text-center
                  text-[9px]
                  uppercase
                  tracking-wide
                  text-ink-500
                  font-500
                "
              >
                {wd}
              </div>
            ))}
          </div>
        )}

        {/* Calendar Grid */}
        <div
          className={
            collapsed
              ? 'grid grid-cols-1 gap-3'
              : 'grid grid-cols-7 gap-1'
          }
        >
          {cells.map((day, idx) => {
            // Empty calendar cells
            if (day === null) {
              return collapsed ? null : (
                <div
                  key={`blank-${idx}`}
                  className="aspect-square w-full"
                />
              );
            }

            const isActive = active === day;

            const dateKey = getDateKey(year, month, day);
            const hasData = availableDates.includes(dateKey);

            const weekdayShort = getWeekdayShort(day);
            const photoUrl = getPhotoUrl(day);

            return (
              <button
                key={day}
                type="button"
                onClick={() => onSelect(day)}
                aria-label={`Open ${weekdayShort} ${MONTHS[month]} ${day}, ${year}`}
                className={`
                  relative
                  w-full
                  aspect-square
                  min-w-0
                  overflow-hidden
                  transition-all
                  duration-200
                  ${
                    collapsed
                      ? `
                        rounded-xl
                        border
                        text-left
                        ${
                          isActive
                            ? `
                              border-accent
                              bg-accent
                              text-ink-950
                              shadow-[0_8px_20px_rgba(200,169,106,0.18)]
                            `
                            : `
                              border-ink-700/80
                              bg-ink-800/70
                              text-ink-100
                              hover:border-accent/60
                              hover:bg-ink-800
                            `
                        }
                      `
                      : `
                        flex
                        items-center
                        justify-center
                        rounded-lg
                        text-xs
                        font-sans
                        ${
                          isActive
                            ? `
                              bg-accent
                              text-ink-950
                              font-600
                              shadow-[0_0_18px_rgba(200,169,106,0.2)]
                            `
                            : `
                              text-ink-300
                              hover:bg-ink-800/80
                              hover:text-ink-50
                            `
                        }
                      `
                  }
                `}
              >
                {/* ================================================== */}
                {/* COLLAPSED CARD                                     */}
                {/* ================================================== */}
                {collapsed && (
                  <>
                    {/* Photo of the Day */}
                    <img
                      src={photoUrl}
                      alt=""
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src =
                          DEFAULT_CALENDAR_IMAGE;
                      }}
                      className="
                        absolute
                        inset-0
                        h-full
                        w-full
                        object-cover
                        opacity-50
                        transition-all
                        duration-300
                        group-hover:opacity-70
                        group-hover:scale-105
                      "
                    />

                    {/* Dark overlay for readability */}
                    <span
                      className="
                        absolute
                        inset-0
                        bg-gradient-to-t
                        from-ink-950
                        via-ink-950/45
                        to-ink-950/10
                      "
                    />

                    {/* Active overlay */}
                    {isActive && (
                      <span
                        className="
                          absolute
                          inset-0
                          bg-accent/20
                        "
                      />
                    )}

                    {/* Card content */}
                    <span
                      className="
                        relative
                        z-10
                        flex
                        h-full
                        w-full
                        flex-col
                        justify-between
                        p-2.5
                      "
                    >
                      {/* Weekday */}
                      <span
                        className={`
                          font-sans
                          text-[8px]
                          uppercase
                          tracking-[0.10em]
                          ${
                            isActive
                              ? 'text-ink-950/80'
                              : 'text-ink-100/80'
                          }
                        `}
                      >
                        {weekdayShort}
                      </span>

                      {/* Day number */}
                      <span
                        className={`
                          font-sans
                          text-xl
                          font-500
                          leading-none
                          drop-shadow-md
                          ${
                            isActive
                              ? 'text-ink-950'
                              : 'text-white'
                          }
                        `}
                      >
                        {day}
                      </span>
                    </span>

                    {/* Data indicator */}
                    {hasData && (
                      <span
                        className="
                          absolute
                          right-2.5
                          top-2.5
                          z-20
                          size-1.5
                          rounded-full
                          bg-accent
                          shadow-[0_0_6px_rgba(200,169,106,0.6)]
                        "
                        aria-label="Has data"
                      />
                    )}
                  </>
                )}

                {/* ================================================== */}
                {/* EXPANDED CARD                                       */}
                {/* ================================================== */}
                {!collapsed && (
                  <>
                    <span className="relative z-10">
                      {day}
                    </span>

                    {hasData && (
                      <span
                        className="
                          absolute
                          bottom-1
                          left-1/2
                          size-1
                          -translate-x-1/2
                          rounded-full
                          bg-accent
                        "
                        aria-label="Has data"
                      />
                    )}
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}