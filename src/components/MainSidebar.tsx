import { CalendarDays, Target, BarChart3, ClipboardPenLine, SlidersHorizontal } from 'lucide-react';
import type { MainView } from '@/types';

interface MainSidebarProps {
  active: MainView;
  onSelect: (view: MainView) => void;
}

const NAV_ITEMS: { id: MainView; label: string; icon: typeof CalendarDays }[] = [
  { id: 'daily', label: 'Daily View', icon: CalendarDays },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'insight', label: 'Insight', icon: BarChart3 },
  { id: 'capture', label: 'Capture', icon: ClipboardPenLine },
  { id: 'metric', label: 'Metric', icon: SlidersHorizontal },
];

export default function MainSidebar({ active, onSelect }: MainSidebarProps) {
  return (
    <aside className="w-60 shrink-0 border-r border-ink-700/70 bg-ink-950/95 backdrop-blur-sm flex flex-col">
      {/* Brand */}
      <div className="px-6 py-7 border-b border-ink-700/70 bg-ink-900/40">
        <h1 className="font-sans text-2xl font-500 tracking-wide text-accent">
          Chroneva
        </h1>
        <p className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mt-1">
          Life Manager
        </p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group ${
                isActive
                  ? 'bg-accent/10 text-accent ring-1 ring-inset ring-accent/20'
                  : 'text-ink-300 hover:bg-ink-800/80 hover:text-ink-50'
              }`}
            >
              <Icon
                size={18}
                className={isActive ? 'text-accent' : 'text-ink-400 group-hover:text-ink-200'}
              />
              <span className="font-500 tracking-wide">{item.label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-accent animate-fade-in" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-ink-700">
        <p className="text-[10px] text-ink-400 tracking-wide">
          v1.1 · Payload
        </p>
      </div>
    </aside>
  );
}
