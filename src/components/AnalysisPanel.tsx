import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Compass,
  ExternalLink,
  Globe,
  Minus,
  Newspaper,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { AssetAnalysis, NewsImpact } from '../types/finance';
import { isPositiveChange } from '../utils/geminiParser';
import { formatShortDate } from '../utils/watchlist';

interface AnalysisPanelProps {
  analysis: AssetAnalysis | null;
  isLoading: boolean;
  error: string | null;
  isWatchlisted: boolean;
  onToggleWatchlist: (analysis: AssetAnalysis) => void;
  onRetry: () => void;
}

function getSentimentMeta(score: number): {
  label: string;
  barColor: string;
  textColor: string;
} {
  if (score <= 2) {
    return {
      label: 'Skrajny strach',
      barColor: 'bg-rose-500',
      textColor: 'text-rose-400',
    };
  }
  if (score <= 4) {
    return {
      label: 'Ostrożność',
      barColor: 'bg-amber-500',
      textColor: 'text-amber-400',
    };
  }
  if (score <= 6) {
    return {
      label: 'Neutralny',
      barColor: 'bg-sky-400',
      textColor: 'text-sky-400',
    };
  }
  if (score <= 8) {
    return {
      label: 'Optymizm',
      barColor: 'bg-emerald-500',
      textColor: 'text-emerald-400',
    };
  }
  return {
    label: 'Skrajna euforia',
    barColor: 'bg-amber-400',
    textColor: 'text-amber-300',
  };
}

function getImpactMeta(impact: NewsImpact): {
  label: string;
  colorClass: string;
} {
  switch (impact) {
    case 'pozytywny':
      return { label: 'Pozytywny', colorClass: 'text-emerald-400' };
    case 'negatywny':
      return { label: 'Negatywny', colorClass: 'text-rose-400' };
    default:
      return { label: 'Neutralny', colorClass: 'text-slate-400' };
  }
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({
  analysis,
  isLoading,
  error,
  isWatchlisted,
  onToggleWatchlist,
  onRetry,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-live="polite">
        <div className="rounded-xl border border-slate-800/80 bg-[#121826] p-6">
          <div className="flex items-center gap-3">
            <span className="h-3 w-3 rounded-full bg-emerald-400 animate-pulse" />
            <p className="text-sm font-medium text-slate-200">
              Przeszukiwanie sieci w Google Search i przygotowywanie analizy DCA...
            </p>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="h-28 rounded-lg bg-slate-800/50 animate-pulse" />
            <div className="h-28 rounded-lg bg-slate-800/50 animate-pulse" />
            <div className="h-28 rounded-lg bg-slate-800/50 animate-pulse" />
          </div>
          <div className="mt-6 h-64 rounded-lg bg-slate-800/40 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-rose-500/40 bg-rose-950/20 p-6"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <h2 className="font-display text-base font-semibold text-rose-200">
              Błąd wywołania Gemini API
            </h2>
            <p className="mt-1 text-xs text-rose-200/80">
              Szczegóły błędu zwrócone przez API:
            </p>
            <pre
              data-testid="api-error-details"
              className="mt-2 whitespace-pre-wrap break-words rounded-lg border border-rose-500/30 bg-[#0B0F17]/90 p-3 font-mono text-xs leading-relaxed text-rose-200"
            >
              {error}
            </pre>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onRetry}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500"
              >
                Spróbuj ponownie
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="rounded-xl border border-slate-800/80 bg-[#121826] p-8 text-center">
        <p className="text-sm text-slate-300">
          Wybierz aktywo z listy szybkiego wyboru powyżej lub wpisz własny ticker w wyszukiwarce.
        </p>
      </div>
    );
  }

  const change7Dir = isPositiveChange(analysis.change7d);
  const change30Dir = isPositiveChange(analysis.change30d);
  const sentiment = getSentimentMeta(analysis.sentimentScore);

  return (
    <div className="space-y-6" data-testid="analysis-panel">
      {/* Demo Mode Info Bar */}
      {analysis.isDemo && (
        <div className="flex flex-col gap-3 rounded-xl border border-sky-500/30 bg-sky-950/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-sky-200">
            <strong>Podgląd startowy:</strong> wyświetlane są dane przykładowe. Kliknij przycisk obok lub wybierz dowolne aktywo powyżej, aby pobrać aktualne dane z Google Search.
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 self-start rounded-lg bg-emerald-600/90 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0"
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pobierz na żywo</span>
          </button>
        </div>
      )}

      {/* Asset Header */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-800/80 bg-[#121826] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h1 className="font-display text-xl font-bold text-slate-100 sm:text-2xl">
              {analysis.name}
            </h1>
            <span className="font-mono text-sm font-semibold text-emerald-400">
              {analysis.ticker}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
            <span>
              {analysis.isDemo ? 'Dane przykładowe' : 'Dane na żywo (Google Search)'}
            </span>
            <span aria-hidden="true">·</span>
            <span>Aktualizacja: {formatShortDate(analysis.updatedAt)}</span>
            <span aria-hidden="true">·</span>
            <span>
              7 dni:{' '}
              <strong
                className={`font-mono ${
                  change7Dir === 'up'
                    ? 'text-emerald-400'
                    : change7Dir === 'down'
                      ? 'text-rose-400'
                      : 'text-slate-300'
                }`}
              >
                {analysis.change7d}
              </strong>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleWatchlist(analysis)}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            isWatchlisted
              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
              : 'border-slate-700 bg-[#0B0F17] text-slate-200 hover:border-slate-600 hover:bg-slate-800'
          }`}
        >
          {isWatchlisted ? (
            <>
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
              <span>Na watchliście</span>
            </>
          ) : (
            <>
              <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
              <span>Dodaj do watchlisty</span>
            </>
          )}
        </button>
      </div>

      {/* Top 3 KPI Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* KPI 1: Current Price */}
        <div className="rounded-xl border border-slate-800/80 bg-[#121826] p-5">
          <p className="text-xs font-medium text-slate-400">Aktualna cena</p>
          <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-slate-100 tabular-nums">
            {analysis.currentPrice}
          </p>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-400 tabular-nums">
            <span>Zmiana 7 dni:</span>
            <span
              className={`font-mono font-semibold ${
                change7Dir === 'up'
                  ? 'text-emerald-400'
                  : change7Dir === 'down'
                    ? 'text-rose-400'
                    : 'text-slate-300'
              }`}
            >
              {analysis.change7d}
            </span>
          </div>
        </div>

        {/* KPI 2: 30d Change */}
        <div className="rounded-xl border border-slate-800/80 bg-[#121826] p-5">
          <p className="text-xs font-medium text-slate-400">Zmiana 30 dni</p>
          <div className="mt-2 flex items-center gap-2.5">
            {change30Dir === 'up' ? (
              <TrendingUp className="h-6 w-6 text-emerald-400 shrink-0" aria-hidden="true" />
            ) : change30Dir === 'down' ? (
              <TrendingDown className="h-6 w-6 text-rose-400 shrink-0" aria-hidden="true" />
            ) : (
              <Minus className="h-6 w-6 text-slate-400 shrink-0" aria-hidden="true" />
            )}
            <p
              className={`font-mono text-2xl font-bold tracking-tight tabular-nums ${
                change30Dir === 'up'
                  ? 'text-emerald-400'
                  : change30Dir === 'down'
                    ? 'text-rose-400'
                    : 'text-slate-200'
              }`}
            >
              {analysis.change30d}
            </p>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            {change30Dir === 'up'
              ? 'Trend miesięczny wzrostowy'
              : change30Dir === 'down'
                ? 'Korekta lub spadek w skali 30d'
                : 'Stabilizacja notowań w skali 30d'}
          </p>
        </div>

        {/* KPI 3: Media Sentiment Barometer */}
        <div className="rounded-xl border border-slate-800/80 bg-[#121826] p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-400">
              Barometr sentymentu mediów
            </p>
            <span className={`text-xs font-semibold ${sentiment.textColor}`}>
              {sentiment.label}
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-bold text-slate-100 tabular-nums">
              {analysis.sentimentScore}
            </span>
            <span className="font-mono text-sm text-slate-500">/ 10</span>
          </div>

          <div
            className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800"
            role="progressbar"
            aria-valuenow={analysis.sentimentScore}
            aria-valuemin={1}
            aria-valuemax={10}
            aria-label={`Sentyment medialny: ${analysis.sentimentScore} na 10 (${sentiment.label})`}
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${sentiment.barColor}`}
              style={{ width: `${analysis.sentimentScore * 10}%` }}
            />
          </div>
        </div>
      </div>

      {/* Sentiment justification + 6m Chart */}
      <div className="rounded-xl border border-slate-800/80 bg-[#121826] p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Trend cenowy z ostatnich 6 miesięcy
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400 max-w-2xl">
              {analysis.sentimentSummary}
            </p>
          </div>
          <span className="font-mono text-xs text-slate-400 whitespace-nowrap shrink-0">
            6M · {analysis.ticker}
          </span>
        </div>

        {analysis.history6m.length > 0 ? (
          <div className="mt-5 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart
                data={analysis.history6m}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="priceAreaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                  axisLine={{ stroke: '#1E293B' }}
                  tickLine={false}
                />
                <YAxis
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={62}
                  domain={['auto', 'auto']}
                  tickFormatter={(val: number) =>
                    val >= 1000
                      ? val.toLocaleString('pl-PL', { maximumFractionDigits: 0 })
                      : val.toLocaleString('pl-PL', { maximumFractionDigits: 2 })
                  }
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const value = Number(payload[0]?.value ?? 0);
                    return (
                      <div className="rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 shadow-xl">
                        <p className="text-xs font-medium text-slate-400">{label}</p>
                        <p className="mt-0.5 font-mono text-sm font-bold text-emerald-400 tabular-nums">
                          {value.toLocaleString('pl-PL', {
                            minimumFractionDigits: value < 1000 ? 2 : 0,
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#priceAreaGradient)"
                  activeDot={{ r: 5, fill: '#10B981', stroke: '#0B0F17', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="mt-5 flex h-44 items-center justify-center rounded-lg border border-slate-800 bg-[#0B0F17]/60 text-xs text-slate-400">
            Brak wystarczających danych historycznych do wyrysowania wykresu.
          </div>
        )}
      </div>

      {/* DCA Strategy Advice */}
      <div className="rounded-xl border border-slate-800/80 bg-[#121826] p-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-100">
              Wskazówka DCA na ten miesiąc
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
              {analysis.dcaAdvice}
            </p>
          </div>
        </div>
      </div>

      {/* Two Cards Side-by-Side: Pros (green border) & Cons (red border) */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/15 p-5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-sm font-semibold text-emerald-300">
              Szanse (Argumenty ZA)
            </h2>
          </div>
          <ul className="mt-3.5 space-y-3">
            {analysis.pros.map((pro, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-rose-500/35 bg-rose-950/15 p-5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-sm font-semibold text-rose-300">
              Zagrożenia (Argumenty PRZECIW)
            </h2>
          </div>
          <ul className="mt-3.5 space-y-3">
            {analysis.cons.map((con, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" aria-hidden="true" />
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Latest News & Grounding Sources */}
      <div className="rounded-xl border border-slate-800/80 bg-[#121826] p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Newspaper className="h-4 w-4 text-sky-400" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold text-slate-100">
            Najnowsze wiadomości i źródła
          </h2>
        </div>

        <div className="mt-4 divide-y divide-slate-800/80">
          {analysis.news.map((item, index) => {
            const impactMeta = getImpactMeta(item.impact);
            return (
              <article key={index} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <h3 className="text-sm font-medium leading-snug text-slate-100">
                    {item.title}
                  </h3>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 ${impactMeta.colorClass}`}
                  >
                    Wpływ: {impactMeta.label}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Źródło: {item.source}
                </p>
              </article>
            );
          })}
        </div>

        {analysis.sources.length > 0 && (
          <div className="mt-5 border-t border-slate-800/80 pt-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <Globe className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Źródła internetowe (Google Search)</span>
            </div>
            <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-2">
              {analysis.sources.map((src) => (
                <li key={src.url}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-sky-400 underline underline-offset-2 transition-colors hover:text-sky-300"
                  >
                    <span className="max-w-[260px] truncate">{src.title}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
