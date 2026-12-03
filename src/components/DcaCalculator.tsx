import React, { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Calculator } from 'lucide-react';
import type { RiskProfile } from '../types/finance';
import {
  RISK_PROFILES,
  calculateDcaAllocation,
  formatPln,
} from '../utils/dcaCalculator';

const PRESET_AMOUNTS = [300, 500, 1000, 2000];

export const DcaCalculator: React.FC = () => {
  const [budgetInput, setBudgetInput] = useState<string>('300');
  const [profile, setProfile] = useState<RiskProfile>('zbalansowany');

  const numericBudget = useMemo(() => {
    const cleaned = budgetInput.replace(',', '.').replace(/[^0-9.]/g, '');
    const parsed = Number.parseFloat(cleaned);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [budgetInput]);

  const allocation = useMemo(
    () => calculateDcaAllocation(numericBudget, profile),
    [numericBudget, profile]
  );

  const profileDef = RISK_PROFILES[profile];

  return (
    <section
      className="rounded-xl border border-slate-800/80 bg-[#121826] p-5 sm:p-6"
      aria-labelledby="dca-calculator-heading"
    >
      <div className="flex flex-col gap-2 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <Calculator className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="dca-calculator-heading"
              className="font-display text-base font-bold text-slate-100 sm:text-lg"
            >
              Interaktywny Kalkulator Budżetu DCA
            </h2>
            <p className="text-xs text-slate-400">
              Zaplanuj comiesięczny podział kapitału między obligacje skarbowe, globalny ETF i aktywa satelitarne.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Controls & Breakdown */}
        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Monthly Budget Input */}
            <div>
              <label
                htmlFor="dca-monthly-budget"
                className="block text-xs font-medium text-slate-300"
              >
                Miesięczna kwota do zainwestowania (PLN)
              </label>
              <div className="relative mt-1.5">
                <input
                  id="dca-monthly-budget"
                  type="number"
                  min={0}
                  step={50}
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] py-2.5 pl-3.5 pr-12 font-mono text-base font-semibold text-slate-100 tabular-nums focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-medium text-slate-400">
                  PLN
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PRESET_AMOUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setBudgetInput(String(preset))}
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors tabular-nums ${
                      numericBudget === preset
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                        : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {preset} zł
                  </button>
                ))}
              </div>
            </div>

            {/* Risk Profile Segmented Control */}
            <div>
              <span className="block text-xs font-medium text-slate-300">
                Profil ryzyka portfela
              </span>
              <div
                className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg border border-slate-800 bg-[#0B0F17] p-1"
                role="group"
                aria-label="Wybierz profil ryzyka"
              >
                {(Object.keys(RISK_PROFILES) as RiskProfile[]).map((key) => {
                  const item = RISK_PROFILES[key];
                  const active = profile === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setProfile(key)}
                      aria-pressed={active}
                      className={`rounded-md px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                {profileDef.description}
              </p>
            </div>
          </div>

          {/* Allocation Breakdown Rows */}
          <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800/80 bg-[#0B0F17]/60">
            {allocation.buckets.map((bucket) => (
              <div
                key={bucket.id}
                className="flex items-center justify-between gap-4 px-4 py-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="h-3 w-3 shrink-0 rounded-sm"
                    style={{ backgroundColor: bucket.color }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-100 truncate">
                      {bucket.name}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {bucket.subtitle}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0 tabular-nums">
                  <p
                    className="font-mono text-sm font-bold text-slate-100"
                    data-testid={`dca-amount-${bucket.id}`}
                  >
                    {formatPln(bucket.amountPln)}
                  </p>
                  <p className="font-mono text-xs text-slate-400">
                    {bucket.percentage}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Donut Chart */}
        <div className="relative flex flex-col items-center justify-center lg:col-span-5">
          <div className="relative h-[260px] w-full max-w-[320px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={
                    allocation.totalPln > 0
                      ? allocation.buckets
                      : [{ name: 'Brak budżetu', amountPln: 1, color: '#1E293B', percentage: 100 }]
                  }
                  dataKey="amountPln"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={104}
                  paddingAngle={allocation.totalPln > 0 ? 3 : 0}
                  stroke="none"
                >
                  {(allocation.totalPln > 0
                    ? allocation.buckets
                    : [{ id: 'empty', color: '#1E293B' }]
                  ).map((entry, idx) => (
                    <Cell key={entry.id ?? idx} fill={entry.color} />
                  ))}
                </Pie>
                {allocation.totalPln > 0 && (
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const item = payload[0]?.payload as {
                        name: string;
                        amountPln: number;
                        percentage: number;
                      };
                      return (
                        <div className="rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 shadow-xl">
                          <p className="text-xs font-medium text-slate-300">{item.name}</p>
                          <p className="mt-0.5 font-mono text-sm font-bold text-slate-100 tabular-nums">
                            {formatPln(item.amountPln)} ({item.percentage}%)
                          </p>
                        </div>
                      );
                    }}
                  />
                )}
              </PieChart>
            </ResponsiveContainer>

            {/* Center Donut Summary */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-medium text-slate-400">
                Miesięcznie
              </span>
              <span
                className="font-mono text-lg font-bold text-slate-100 tabular-nums"
                data-testid="dca-total-display"
              >
                {formatPln(allocation.totalPln)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
