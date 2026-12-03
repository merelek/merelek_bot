import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanJsonResponse,
  extractGroundingSources,
  isPositiveChange,
  parseAssetAnalysis,
} from './geminiParser';

test('cleanJsonResponse strips markdown json fences and surrounding prose', () => {
  const input = 'Oto aktualna analiza:\n```json\n{"name":"Nvidia","ticker":"NVDA"}\n```\nPowodzenia!';
  assert.equal(cleanJsonResponse(input), '{"name":"Nvidia","ticker":"NVDA"}');
});

test('cleanJsonResponse handles plain JSON without fences', () => {
  const input = '  {"ticker": "VWCE.DE"}  ';
  assert.equal(cleanJsonResponse(input), '{"ticker": "VWCE.DE"}');
});

test('extractGroundingSources deduplicates URLs and filters invalid protocols', () => {
  const chunks = [
    { web: { uri: 'https://www.reuters.com/markets/1', title: 'Reuters Markets' } },
    { web: { uri: 'https://www.reuters.com/markets/1', title: 'Duplicate' } },
    { web: { uri: 'javascript:alert(1)', title: 'Bad' } },
    { web: { uri: 'https://stooq.pl/q/?s=wig20' } },
  ];
  const sources = extractGroundingSources(chunks);
  assert.equal(sources.length, 2);
  assert.deepEqual(sources[0], { title: 'Reuters Markets', url: 'https://www.reuters.com/markets/1' });
  assert.deepEqual(sources[1], { title: 'stooq.pl', url: 'https://stooq.pl/q/?s=wig20' });
});

test('parseAssetAnalysis normalizes fields, clamps sentimentScore, and maps news impact', () => {
  const payload = JSON.stringify({
    name: 'Vanguard FTSE All-World',
    ticker: 'vwce.de',
    currentPrice: '128.40 EUR',
    change7d: '+1.2%',
    change30d: '+4.5%',
    sentimentScore: 14,
    sentimentSummary: 'Umiarkowany optymizm inwestorów. Napływy do ETF pozostają wysokie.',
    history6m: [
      { month: 'Lip', price: '115.2' },
      { month: 'Sie', price: 118.4 },
      { month: 'Wrz', price: 120.1 },
      { month: 'Paź', price: 122.0 },
      { month: 'Lis', price: 125.5 },
      { month: 'Gru', price: 128.4 },
    ],
    news: [
      { title: 'Rekordowe napływy do ETF', source: 'Financial Times', impact: 'Pozytywny' },
      { title: 'Stopy EBC bez zmian', source: 'Bloomberg', impact: 'Neutralny' },
      { title: 'Spadek PMI w Niemczech', source: 'PAP Biznes', impact: 'Negatywny' },
    ],
    pros: ['Szeroka dywersyfikacja globalna', 'Niskie koszty TER 0,22%'],
    cons: ['Ekspozycja na wyceny spółek USA', 'Ryzyko kursowe EUR/PLN'],
    dcaAdvice: 'Utrzymaj stałą miesięczną wpłatę na konto IKE/XTB.',
  });

  const result = parseAssetAnalysis(
    '```json\n' + payload + '\n```',
    [{ web: { uri: 'https://justetf.com/en/etf-profile.html?isin=IE00BK5BQT80', title: 'justETF' } }]
  );

  assert.equal(result.ticker, 'VWCE.DE');
  assert.equal(result.sentimentScore, 10);
  assert.equal(result.history6m.length, 6);
  assert.equal(result.history6m[0]?.price, 115.2);
  assert.equal(result.news[0]?.impact, 'pozytywny');
  assert.equal(result.news[2]?.impact, 'negatywny');
  assert.equal(result.sources.length, 1);
});

test('isPositiveChange distinguishes positive, negative, and flat percentages', () => {
  assert.equal(isPositiveChange('+3.45%'), 'up');
  assert.equal(isPositiveChange('-1,20%'), 'down');
  assert.equal(isPositiveChange('0.0%'), 'flat');
});
