import { ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import type { YearSelection } from '@/types';
import { YEARS } from '@/constants';

interface YearSidebarProps {
  active: YearSelection;
  onSelect: (year: YearSelection) => void;
  collapsed: boolean;
  onToggle: () => void;
}

export default function YearSidebar({ active, onSelect, collapsed, onToggle }: YearSidebarProps) {
  return (
    <aside className={`${collapsed ? 'w-16' : 'w-52'} relative shrink-0 bg-ink-900/80 border-r border-ink-700/70 flex flex-col animate-slide-in transition-[width] duration-200`}>
      <div className="flex items-center justify-between border-b border-ink-700 px-3 py-5">
        {!collapsed && <h2 className="text-[10px] uppercase tracking-[0.2em] text-ink-400">Year</h2>}
        <button onClick={onToggle} aria-label={collapsed ? 'Expand year sidebar' : 'Minimize year sidebar'} className="rounded-md p-1.5 text-ink-400 hover:bg-ink-700 hover:text-ink-100">{collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}</button>
      </div>

      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto scrollbar-thin">
        <button
          onClick={() => onSelect('general')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
            active === 'general'
              ? 'bg-accent/10 text-accent ring-1 ring-inset ring-accent/20'
              : 'text-ink-300 hover:bg-ink-800/80 hover:text-ink-50'
          }`}
        >
          <Layers size={15} className={active === 'general' ? 'text-accent' : 'text-ink-400'} />
          {!collapsed && <span className="font-500">General</span>}
        </button>

        {!collapsed && <div className="pt-2 pb-1 px-3">
          <span className="text-[9px] uppercase tracking-[0.15em] text-ink-500">
            Navigate
          </span>
        </div>}

        {YEARS.map((year) => {
          const isActive = active === year;
          return (
            <button
              key={year}
              onClick={() => onSelect(year)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-accent/10 text-accent ring-1 ring-inset ring-accent/20'
                  : 'text-ink-300 hover:bg-ink-800/80 hover:text-ink-50'
              }`}
            >
              <span className={`font-sans ${isActive ? 'text-accent' : 'text-ink-400'}`}>{year}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
