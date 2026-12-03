import React from 'react';
import { Bookmark, Plus, Trash2 } from 'lucide-react';
import type { AssetAnalysis, WatchlistItem } from '../types/finance';
import { formatShortDate, isOnWatchlist } from '../utils/watchlist';
import { isPositiveChange } from '../utils/geminiParser';

interface WatchlistSidebarProps {
  items: WatchlistItem[];
  activeTicker: string | null;
  currentAnalysis: AssetAnalysis | null;
  isLoading: boolean;
  onSelectAsset: (ticker: string, name: string) => void;
  onRemoveItem: (ticker: string) => void;
  onAddCurrent: () => void;
}

export const WatchlistSidebar: React.FC<WatchlistSidebarProps> = ({
  items,
  activeTicker,
  currentAnalysis,
  isLoading,
  onSelectAsset,
  onRemoveItem,
  onAddCurrent,
}) => {
  const canAddCurrent =
    currentAnalysis !== null && !isOnWatchlist(items, currentAnalysis.ticker);

  return (
    <aside
      className="w-full lg:w-72 xl:w-80 shrink-0"
      aria-label="Obserwowane aktywa (Watchlista)"
    >
      <div className="rounded-xl border border-slate-800/80 bg-[#121826] p-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <h2 className="font-display text-sm font-semibold text-slate-100">
              Watchlista
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {items.length} poz.
          </span>
        </div>

        {canAddCurrent && currentAnalysis && (
          <button
            type="button"
            onClick={onAddCurrent}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="truncate">Dodaj {currentAnalysis.ticker}</span>
          </button>
        )}

        {items.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-xs text-slate-400 leading-relaxed">
              Twoja lista obserwowanych aktywów jest pusta. Wyszukaj spółkę lub ETF i dodaj ją tutaj.
            </p>
          </div>
        ) : (
          <ul className="mt-3 space-y-2" data-testid="watchlist-items">
            {items.map((item) => {
              const isSelected =
                activeTicker?.toUpperCase() === item.ticker.toUpperCase();
              const direction = isPositiveChange(item.change30d);

              return (
                <li
                  key={item.ticker}
                  className={`group flex items-center justify-between gap-2 rounded-lg border transition-colors ${
                    isSelected
                      ? 'border-emerald-500/50 bg-emerald-500/10'
                      : 'border-slate-800/80 bg-[#0B0F17]/60 hover:border-slate-700 hover:bg-slate-800/40'
                  }`}
                >
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => onSelectAsset(item.ticker, item.name)}
                    className="flex-1 min-w-0 px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:opacity-60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-100 truncate">
                        {item.ticker}
                      </span>
                      <span
                        className={`font-mono text-xs font-medium tabular-nums shrink-0 ${
                          direction === 'up'
                            ? 'text-emerald-400'
                            : direction === 'down'
                              ? 'text-rose-400'
                              : 'text-slate-400'
                        }`}
                      >
                        {item.change30d}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-400">
                      {item.name}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-400 tabular-nums">
                      <span className="font-mono text-slate-200">{item.lastPrice}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDate(item.updatedAt)}</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.ticker)}
                    aria-label={`Usuń ${item.ticker} z watchlisty`}
                    className="mr-2 rounded-md p-1.5 text-slate-500 transition-colors hover:bg-rose-500/15 hover:text-rose-400 focus-visible:outline-2 focus-visible:outline-emerald-500 shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
};
