import React from 'react';
import { LineChart, Loader2, Search } from 'lucide-react';
import { QUICK_ASSETS } from '../data/demoAssets';

interface HeaderBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
  onQuickSelect: (query: string, ticker: string) => void;
  activeTicker: string | null;
  isLoading: boolean;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  query,
  onQueryChange,
  onSearchSubmit,
  onQuickSelect,
  activeTicker,
  isLoading,
}) => {
  return (
    <header className="z-30 border-b border-slate-800/80 bg-[#0B0F17]/95 backdrop-blur-md lg:sticky lg:top-0">
      <div className="mx-auto max-w-[1440px] px-4 py-3.5 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          {/* Brand Title */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <LineChart className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-display text-base font-bold text-slate-100 sm:text-lg">
                Asystent Inwestora DCA
              </span>
            </div>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={onSearchSubmit}
            className="flex w-full max-w-2xl items-center gap-2"
            role="search"
            aria-label="Wyszukaj aktywo do analizy"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Wpisz nazwę lub ticker, np. VWCE.DE, CSPX.L, NVDA, ORLEN, BTC, EDO..."
                aria-label="Nazwa lub ticker aktywa"
                className="w-full rounded-lg border border-slate-800 bg-[#121826] py-2.5 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 transition-colors focus:border-emerald-500/70 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 whitespace-nowrap shrink-0"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Analizuję...</span>
                </>
              ) : (
                <span>Analizuj rynek</span>
              )}
            </button>
          </form>
        </div>

        {/* Quick selection pills */}
        <div
          className="mt-3 flex items-center gap-2 overflow-x-auto pb-0.5"
          aria-label="Szybki wybór aktywów"
        >
          <span className="text-xs font-medium text-slate-400 whitespace-nowrap shrink-0 mr-1">
            Szybki wybór:
          </span>
          {QUICK_ASSETS.map((asset) => {
            const isActive =
              activeTicker?.toUpperCase() === asset.ticker.toUpperCase();
            return (
              <button
                key={asset.ticker}
                type="button"
                disabled={isLoading}
                onClick={() => onQuickSelect(asset.query, asset.ticker)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:opacity-50 ${
                  isActive
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-800 bg-[#121826] text-slate-300 hover:border-slate-700 hover:bg-slate-800/70 hover:text-slate-100'
                }`}
              >
                {asset.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
