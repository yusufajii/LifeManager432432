import { TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import type { DailyPayload } from '@/types';
import { formatCurrency } from '@/constants';

interface FinanceAspectProps {
  data: DailyPayload['aspects']['finance'];
}

export default function FinanceAspect({ data }: FinanceAspectProps) {
  const { outcomes, incomes } = data;

  const totalOutcome = outcomes.reduce((sum, o) => sum + o.cost, 0);
  const totalIncome = incomes.reduce((sum, i) => sum + i.income, 0);
  const net = totalIncome - totalOutcome;
  const outcomeBreakdown = Object.entries(outcomes.reduce<Record<string, number>>((groups, outcome) => { const category = outcome.category?.trim() || 'Uncategorized'; groups[category] = (groups[category] ?? 0) + outcome.cost; return groups; }, {})).sort(([, a], [, b]) => b - a);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-baseline justify-between">
        <div>
          <h3 className="font-sans text-3xl font-400 text-ink-50">Finance</h3>
          <p className="text-xs text-ink-400 mt-1 tracking-wide">
            {outcomes.length} outcomes · {incomes.length} incomes
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-ink-850 border border-ink-700">
          <div className="flex items-center gap-2 text-ink-400">
            <TrendingDown size={15} />
            <span className="text-[10px] uppercase tracking-[0.15em]">Outcome</span>
          </div>
          <p className="font-sans text-xl text-error mt-3">{formatCurrency(totalOutcome)}</p>
        </div>
        <div className="p-5 rounded-xl bg-ink-850 border border-ink-700">
          <div className="flex items-center gap-2 text-ink-400">
            <TrendingUp size={15} />
            <span className="text-[10px] uppercase tracking-[0.15em]">Income</span>
          </div>
          <p className="font-sans text-xl text-success mt-3">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="p-5 rounded-xl bg-ink-850 border border-accent/30">
          <div className="flex items-center gap-2 text-ink-400">
            <Wallet size={15} />
            <span className="text-[10px] uppercase tracking-[0.15em]">Net</span>
          </div>
          <p className={`font-sans text-xl mt-3 ${net >= 0 ? 'text-accent' : 'text-error'}`}>
            {formatCurrency(net)}
          </p>
        </div>
      </div>

      {/* Outcomes */}
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mb-4">
          Outcomes
        </h4>
        <div className="overflow-x-auto rounded-xl border border-ink-700"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-ink-850 text-[10px] uppercase tracking-wider text-ink-400"><tr><th className="px-4 py-3">Time</th><th className="px-4 py-3">Outcome</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Sub-category</th><th className="px-4 py-3 text-right">Amount</th></tr></thead><tbody className="divide-y divide-ink-700">
          {outcomes.map((o, idx) => (<tr key={idx} className="bg-ink-900/60"><td className="px-4 py-3 font-sans text-xs text-ink-400">{o.time}</td><td className="px-4 py-3 text-ink-100">{o.outcome}</td><td className="px-4 py-3 text-ink-300">{o.category}</td><td className="px-4 py-3 text-ink-400">{o.sub_category}</td><td className="px-4 py-3 text-right font-sans text-error">-{formatCurrency(o.cost)}</td></tr>))}
        </tbody></table></div><div className="hidden">
          {outcomes.map((o, idx) => (
            <div
              key={idx}
              className="flex items-center gap-4 p-3 rounded-lg bg-ink-850 border border-ink-700 hover:border-ink-600 transition-all duration-200"
            >
              <div className="font-sans text-xs text-ink-400 w-12">{o.time}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-ink-100">{o.outcome}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-ink-700 text-ink-300 font-sans">
                    {o.category}
                  </span>
                  <span className="text-[10px] text-ink-500 font-sans">{o.sub_category}</span>
                </div>
              </div>
              <div className="font-sans text-sm text-error shrink-0">
                -{formatCurrency(o.cost)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Incomes */}
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mb-4">
          Incomes
        </h4>
        <div className="space-y-2">
          {incomes.map((i, idx) => (
            <div
              key={idx}
              className="flex items-center gap-4 p-3 rounded-lg bg-ink-850 border border-ink-700 hover:border-ink-600 transition-all duration-200"
            >
              <div className="font-sans text-xs text-ink-400 w-12">{i.time}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-ink-700 text-ink-300 font-sans">
                    {i.category}
                  </span>
                  <span className="text-[10px] text-ink-500 font-sans">{i.sub_category}</span>
                </div>
              </div>
              <div className="font-sans text-sm text-success shrink-0">
                +{formatCurrency(i.income)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Outcome Groups */}
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mb-4">
          Outcome Breakdown
        </h4>
        <div className="space-y-3">
{outcomeBreakdown.map(([group, groupTotal]) => {
  const pct = totalOutcome > 0 ? (groupTotal / totalOutcome) * 100 : 0;
            return (
              <div key={group}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-ink-200">{group}</span>
                  <span className="font-sans text-xs text-ink-400">
                    {formatCurrency(groupTotal)} · {pct.toFixed(0)}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-ink-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-accent/70 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
