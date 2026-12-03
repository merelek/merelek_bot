import type {
  AssetAnalysis,
  GroundingSource,
  HistoryPoint,
  NewsImpact,
  NewsItem,
} from '../types/finance';

export function cleanJsonResponse(raw: string): string {
  if (!raw || typeof raw !== 'string') {
    throw new Error('Pusta odpowiedź z modelu Gemini.');
  }

  let cleaned = raw.trim();

  // Strip ```json ... ``` or ``` ... ``` fences
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  } else {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  }

  // Extract outermost JSON object if extra prose surrounds it
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  return cleaned;
}

export function extractGroundingSources(groundingChunks: unknown): GroundingSource[] {
  if (!Array.isArray(groundingChunks)) {
    return [];
  }

  const seenUrls = new Set<string>();
  const sources: GroundingSource[] = [];

  for (const chunk of groundingChunks) {
    if (!chunk || typeof chunk !== 'object') continue;
    const web = (chunk as { web?: { uri?: unknown; title?: unknown } }).web;
    if (!web || typeof web.uri !== 'string') continue;

    const url = web.uri.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) continue;
    if (seenUrls.has(url)) continue;

    seenUrls.add(url);
    const rawTitle = typeof web.title === 'string' && web.title.trim() ? web.title.trim() : '';
    let fallbackHost = url;
    try {
      fallbackHost = new URL(url).hostname.replace(/^www\./, '');
    } catch {
      fallbackHost = url;
    }

    sources.push({
      title: rawTitle || fallbackHost,
      url,
    });
  }

  return sources;
}

function normalizeImpact(value: unknown): NewsImpact {
  if (typeof value !== 'string') return 'neutralny';
  const lower = value.trim().toLowerCase();
  if (lower.includes('poz') || lower.includes('pos') || lower.includes('bull')) {
    return 'pozytywny';
  }
  if (lower.includes('neg') || lower.includes('bear')) {
    return 'negatywny';
  }
  return 'neutralny';
}

function parseNumericPrice(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const normalized = value.replace(/\s+/g, '').replace(',', '.').replace(/[^0-9.-]/g, '');
    const parsed = Number.parseFloat(normalized);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return null;
}

function normalizeHistory(rawHistory: unknown): HistoryPoint[] {
  if (!Array.isArray(rawHistory)) return [];
  const points: HistoryPoint[] = [];

  for (const item of rawHistory) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as { month?: unknown; price?: unknown };
    const month = typeof obj.month === 'string' && obj.month.trim() ? obj.month.trim() : null;
    const price = parseNumericPrice(obj.price);
    if (month && price !== null) {
      points.push({ month, price });
    }
  }

  return points.slice(-6);
}

function normalizeNews(rawNews: unknown): NewsItem[] {
  if (!Array.isArray(rawNews)) return [];
  const items: NewsItem[] = [];

  for (const entry of rawNews) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as { title?: unknown; source?: unknown; impact?: unknown };
    const title = typeof obj.title === 'string' ? obj.title.trim() : '';
    const source = typeof obj.source === 'string' && obj.source.trim() ? obj.source.trim() : 'Rynek finansowy';
    if (!title) continue;
    items.push({
      title,
      source,
      impact: normalizeImpact(obj.impact),
    });
  }

  return items.slice(0, 3);
}

function normalizeTwoPoints(rawList: unknown, fallbackA: string, fallbackB: string): [string, string] {
  const cleaned = Array.isArray(rawList)
    ? rawList.map((v) => (typeof v === 'string' ? v.trim() : '')).filter(Boolean)
    : [];
  return [cleaned[0] ?? fallbackA, cleaned[1] ?? fallbackB];
}

export function isPositiveChange(changeStr: string): 'up' | 'down' | 'flat' {
  if (!changeStr || typeof changeStr !== 'string') return 'flat';
  const normalized = changeStr.replace(',', '.').replace(/[^0-9.+-]/g, '');
  const numeric = Number.parseFloat(normalized);
  if (!Number.isFinite(numeric) || numeric === 0) return 'flat';
  return numeric > 0 ? 'up' : 'down';
}

export function parseAssetAnalysis(
  rawText: string,
  groundingChunks?: unknown,
  fallbackQuery = ''
): AssetAnalysis {
  const jsonText = cleanJsonResponse(rawText);
  let parsed: Record<string, unknown>;

  try {
    parsed = JSON.parse(jsonText) as Record<string, unknown>;
  } catch (parseErr: unknown) {
    const reason =
      parseErr instanceof Error ? parseErr.message : String(parseErr);
    const preview = rawText.trim().slice(0, 220);
    throw new Error(
      `Nie udało się sparsować JSON (${reason}). Fragment odpowiedzi API: ${preview}`
    );
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Odpowiedź modelu ma nieprawidłową strukturę danych.');
  }

  const name =
    typeof parsed.name === 'string' && parsed.name.trim()
      ? parsed.name.trim()
      : fallbackQuery || 'Nieznane aktywo';
  const ticker =
    typeof parsed.ticker === 'string' && parsed.ticker.trim()
      ? parsed.ticker.trim().toUpperCase()
      : (fallbackQuery || 'ASSET').toUpperCase();
  const currentPrice =
    typeof parsed.currentPrice === 'string' && parsed.currentPrice.trim()
      ? parsed.currentPrice.trim()
      : typeof parsed.currentPrice === 'number'
        ? String(parsed.currentPrice)
        : 'Brak danych';
  const change7d =
    typeof parsed.change7d === 'string' && parsed.change7d.trim() ? parsed.change7d.trim() : '0,0%';
  const change30d =
    typeof parsed.change30d === 'string' && parsed.change30d.trim() ? parsed.change30d.trim() : '0,0%';

  const rawScore = Number(parsed.sentimentScore);
  const sentimentScore = Number.isFinite(rawScore)
    ? Math.min(10, Math.max(1, Math.round(rawScore)))
    : 5;

  const sentimentSummary =
    typeof parsed.sentimentSummary === 'string' && parsed.sentimentSummary.trim()
      ? parsed.sentimentSummary.trim()
      : 'Nastroje rynkowe pozostają zrównoważone w oczekiwaniu na kolejne dane makroekonomiczne.';

  const history6m = normalizeHistory(parsed.history6m);
  const news = normalizeNews(parsed.news);

  const pros = normalizeTwoPoints(
    parsed.pros,
    'Długoterminowy potencjał wzrostu przy regularnych wpłatach DCA.',
    'Wysoka płynność i silna pozycja rynkowa w swoim segmencie.'
  );

  const cons = normalizeTwoPoints(
    parsed.cons,
    'Krótkoterminowa zmienność wyceny w reakcji na stopy procentowe i dane makro.',
    'Ryzyko walutowe lub sektorowe zależne od sytuacji gospodarczej.'
  );

  const dcaAdvice =
    typeof parsed.dcaAdvice === 'string' && parsed.dcaAdvice.trim()
      ? parsed.dcaAdvice.trim()
      : 'Kontynuuj regularne, comiesięczne zakupy stałą kwotą niezależnie od krótkoterminowych wahań kursu.';

  const sources = extractGroundingSources(groundingChunks);

  return {
    name,
    ticker,
    currentPrice,
    change7d,
    change30d,
    sentimentScore,
    sentimentSummary,
    history6m,
    news,
    pros,
    cons,
    dcaAdvice,
    sources,
    updatedAt: new Date().toISOString(),
    isDemo: false,
  };
}
