import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_WATCHLIST,
  isOnWatchlist,
  parseWatchlistJson,
  removeWatchlistItem,
  upsertWatchlistItem,
} from './watchlist';

test('upsertWatchlistItem adds new item to top and deduplicates case-insensitively', () => {
  const initial = [...DEFAULT_WATCHLIST];
  const updated = upsertWatchlistItem(initial, {
    ticker: 'nvda',
    name: 'NVIDIA Corp',
    lastPrice: '138.50 USD',
    change30d: '+8.2%',
    updatedAt: '2026-12-03T12:00:00.000Z',
  });
  assert.equal(updated.length, initial.length + 1);
  assert.equal(updated[0]?.ticker, 'NVDA');

  const updatedAgain = upsertWatchlistItem(updated, {
    ticker: 'NVDA',
    name: 'NVIDIA Corporation',
    lastPrice: '140.00 USD',
    change30d: '+9.0%',
    updatedAt: '2026-12-03T13:00:00.000Z',
  });
  assert.equal(updatedAgain.length, updated.length);
  assert.equal(updatedAgain[0]?.lastPrice, '140.00 USD');
});

test('removeWatchlistItem removes item by ticker case-insensitively', () => {
  const list = removeWatchlistItem(DEFAULT_WATCHLIST, 'vwce.de');
  assert.equal(isOnWatchlist(list, 'VWCE.DE'), false);
  assert.equal(list.length, DEFAULT_WATCHLIST.length - 1);
});

test('parseWatchlistJson falls back to defaults on invalid JSON', () => {
  assert.deepEqual(parseWatchlistJson('{bad json'), DEFAULT_WATCHLIST);
  assert.deepEqual(parseWatchlistJson('[]'), []);
});
