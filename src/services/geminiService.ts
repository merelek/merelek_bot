import type { AssetAnalysis } from '../types/finance';

export function formatExactApiError(err: unknown): string {
  if (err instanceof Error) {
    return err.message || 'Nieznany błąd API';
  }
  if (typeof err === 'string' && err.trim()) {
    return err.trim();
  }
  try {
    return JSON.stringify(err);
  } catch {
    return String(err);
  }
}

export async function analyzeAssetWithServer(
  query: string
): Promise<AssetAnalysis> {
  const trimmedQuery = query.trim();

  if (!trimmedQuery) {
    throw new Error('Wpisz nazwę lub ticker aktywa, aby rozpocząć analizę.');
  }

  let response: Response;
  try {
    response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: trimmedQuery }),
    });
  } catch (err: unknown) {
    throw new Error(
      `Błąd połączenia z serwerem: ${formatExactApiError(err)}`
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const serverMsg =
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof (payload as { error?: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : `HTTP ${response.status} ${response.statusText}`;
    throw new Error(serverMsg);
  }

  if (!payload || typeof payload !== 'object') {
    throw new Error('Serwer zwrócił nieprawidłową odpowiedź JSON.');
  }

  return payload as AssetAnalysis;
}
