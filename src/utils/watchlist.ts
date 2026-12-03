import type { WatchlistItem } from '../types/finance';

export const WATCHLIST_STORAGE_KEY = 'dca_watchlist_v1';

export const DEFAULT_WATCHLIST: WatchlistItem[] = [
  {
    ticker: 'VWCE.DE',
    name: 'Vanguard FTSE All-World ETF',
    lastPrice: '132,40 EUR',
    change30d: '+3,8%',
    updatedAt: '2026-12-01T10:00:00.000Z',
  },
  {
    ticker: 'CSPX.L',
    name: 'iShares Core S&P 500 UCITS ETF',
    lastPrice: '618,20 USD',
    change30d: '+4,4%',
    updatedAt: '2026-12-01T10:00:00.000Z',
  },
  {
    ticker: 'EDO',
    name: 'Obligacje Skarbowe 10-letnie EDO',
    lastPrice: '100,00 PLN (6,55%)',
    change30d: '+0,5%',
    updatedAt: '2026-12-01T10:00:00.000Z',
  },
];

export function upsertWatchlistItem(
  list: WatchlistItem[],
  item: WatchlistItem
): WatchlistItem[] {
  const normalizedTicker = item.ticker.trim().toUpperCase();
  const filtered = list.filter(
    (existing) => existing.ticker.trim().toUpperCase() !== normalizedTicker
  );
  return [{ ...item, ticker: normalizedTicker }, ...filtered];
}

export function removeWatchlistItem(
  list: WatchlistItem[],
  ticker: string
): WatchlistItem[] {
  const normalizedTicker = ticker.trim().toUpperCase();
  return list.filter(
    (existing) => existing.ticker.trim().toUpperCase() !== normalizedTicker
  );
}

export function isOnWatchlist(list: WatchlistItem[], ticker: string): boolean {
  const normalizedTicker = ticker.trim().toUpperCase();
  return list.some(
    (existing) => existing.ticker.trim().toUpperCase() === normalizedTicker
  );
}

export function parseWatchlistJson(raw: string | null): WatchlistItem[] {
  if (!raw) return DEFAULT_WATCHLIST;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_WATCHLIST;
    return parsed.filter(
      (item): item is WatchlistItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.ticker === 'string' &&
        typeof item.name === 'string' &&
        typeof item.lastPrice === 'string'
    );
  } catch {
    return DEFAULT_WATCHLIST;
  }
}

export function loadWatchlist(): WatchlistItem[] {
  try {
    const raw = window.localStorage.getItem(WATCHLIST_STORAGE_KEY);
    return parseWatchlistJson(raw);
  } catch {
    return DEFAULT_WATCHLIST;
  }
}

export function saveWatchlist(items: WatchlistItem[]): void {
  try {
    window.localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore
  }
}

export function formatShortDate(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('pl-PL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  } catch {
    return '—';
  }
}
