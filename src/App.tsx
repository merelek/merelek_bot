import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { HeaderBar } from './components/HeaderBar';
import { WatchlistSidebar } from './components/WatchlistSidebar';
import { AnalysisPanel } from './components/AnalysisPanel';
import { DcaCalculator } from './components/DcaCalculator';
import { FooterDisclaimer } from './components/FooterDisclaimer';
import { DEMO_ANALYSES } from './data/demoAssets';
import { analyzeAssetWithServer } from './services/geminiService';
import type { AssetAnalysis, WatchlistItem } from './types/finance';
import {
  isOnWatchlist,
  loadWatchlist,
  removeWatchlistItem,
  saveWatchlist,
  upsertWatchlistItem,
} from './utils/watchlist';

export default function App() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(() =>
    loadWatchlist()
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lastSearchedQuery, setLastSearchedQuery] = useState<string>('VWCE.DE');

  const [analysis, setAnalysis] = useState<AssetAnalysis | null>(
    () => DEMO_ANALYSES['VWCE.DE']
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    saveWatchlist(watchlist);
  }, [watchlist]);

  const runAnalysis = useCallback(async (targetQuery: string) => {
    const cleanQuery = targetQuery.trim();
    if (!cleanQuery) {
      setError('Wpisz nazwę lub ticker aktywa, aby uruchomić analizę.');
      return;
    }

    setLastSearchedQuery(cleanQuery);
    setError(null);
    setIsLoading(true);

    try {
      const result = await analyzeAssetWithServer(cleanQuery);
      setAnalysis(result);

      setWatchlist((prev) =>
        isOnWatchlist(prev, result.ticker)
          ? upsertWatchlistItem(prev, {
              ticker: result.ticker,
              name: result.name,
              lastPrice: result.currentPrice,
              change30d: result.change30d,
              updatedAt: result.updatedAt,
            })
          : prev
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runAnalysis(searchQuery);
  };

  const handleQuickSelect = (queryText: string, ticker: string) => {
    setSearchQuery(ticker);
    void runAnalysis(queryText);
  };

  const handleSelectWatchlistItem = (ticker: string, name: string) => {
    setSearchQuery(ticker);
    void runAnalysis(`${ticker} ${name}`);
  };

  const handleToggleWatchlist = (asset: AssetAnalysis) => {
    setWatchlist((prev) => {
      if (isOnWatchlist(prev, asset.ticker)) {
        return removeWatchlistItem(prev, asset.ticker);
      }
      return upsertWatchlistItem(prev, {
        ticker: asset.ticker,
        name: asset.name,
        lastPrice: asset.currentPrice,
        change30d: asset.change30d,
        updatedAt: asset.updatedAt,
      });
    });
  };

  const handleAddCurrentToWatchlist = () => {
    if (!analysis) return;
    setWatchlist((prev) =>
      upsertWatchlistItem(prev, {
        ticker: analysis.ticker,
        name: analysis.name,
        lastPrice: analysis.currentPrice,
        change30d: analysis.change30d,
        updatedAt: analysis.updatedAt,
      })
    );
  };

  const handleRemoveWatchlist = (ticker: string) => {
    setWatchlist((prev) => removeWatchlistItem(prev, ticker));
  };

  const isCurrentWatchlisted = useMemo(
    () => (analysis ? isOnWatchlist(watchlist, analysis.ticker) : false),
    [watchlist, analysis]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F17] text-slate-100">
      <HeaderBar
        query={searchQuery}
        onQueryChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onQuickSelect={handleQuickSelect}
        activeTicker={analysis?.ticker ?? null}
        isLoading={isLoading}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 space-y-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="order-2 lg:order-1 w-full lg:w-72 xl:w-80 shrink-0">
            <WatchlistSidebar
              items={watchlist}
              activeTicker={analysis?.ticker ?? null}
              currentAnalysis={analysis}
              isLoading={isLoading}
              onSelectAsset={handleSelectWatchlistItem}
              onRemoveItem={handleRemoveWatchlist}
              onAddCurrent={handleAddCurrentToWatchlist}
            />
          </div>
          <div className="order-1 lg:order-2 flex-1 min-w-0">
            <AnalysisPanel
              analysis={analysis}
              isLoading={isLoading}
              error={error}
              isWatchlisted={isCurrentWatchlisted}
              onToggleWatchlist={handleToggleWatchlist}
              onRetry={() => void runAnalysis(lastSearchedQuery)}
            />
          </div>
        </div>

        <DcaCalculator />
      </main>

      <FooterDisclaimer />
    </div>
  );
}
