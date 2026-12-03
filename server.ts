import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { parseAssetAnalysis } from './src/utils/geminiParser.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const SERVER_GEMINI_MODEL = 'gemini-4-hydrogen';

const SYSTEM_INSTRUCTION = `Jesteś profesjonalnym analitykiem finansowym wspierającym inwestora długoterminowego (strategia DCA — Dollar-Cost Averaging, umiarkowane ryzyko, horyzont wieloletni).
Twoim zadaniem jest wyszukanie w sieci (poprzez Google Search) najbardziej aktualnych notowań, zmian cenowych, danych historycznych z ostatnich 6 miesięcy oraz najnowszych wiadomości dla wskazanego przez użytkownika aktywa (spółka giełdowa, ETF, kryptowaluta lub polskie obligacje skarbowe np. EDO/TOS).

ZASADY ODPOWIEDZI (KRYTYCZNE):
1. Zwróć WYŁĄCZNIE poprawny obiekt JSON w języku polskim. Nie dodawaj żadnego tekstu przed ani po obiekcie JSON.
2. Struktura JSON musi dokładnie odpowiadać poniższemu schematowi:
{
  "name": "Pełna nazwa aktywa",
  "ticker": "SYMBOL",
  "currentPrice": "Aktualna cena wraz z walutą (np. 132.45 EUR lub 6.55% w 1. roku dla obligacji)",
  "change7d": "Zmiana procentowa z 7 dni ze znakiem + lub - (np. +1.45%)",
  "change30d": "Zmiana procentowa z 30 dni ze znakiem + lub - (np. +4.20%)",
  "sentimentScore": 7,
  "sentimentSummary": "Dokładnie 2 zwięzłe zdania uzasadniające obecny sentyment medialny.",
  "history6m": [
    { "month": "Miesiąc 1", "price": 120.5 },
    { "month": "Miesiąc 2", "price": 122.0 },
    { "month": "Miesiąc 3", "price": 124.8 },
    { "month": "Miesiąc 4", "price": 123.1 },
    { "month": "Miesiąc 5", "price": 128.4 },
    { "month": "Miesiąc 6", "price": 132.45 }
  ],
  "news": [
    { "title": "Tytuł wiadomości 1", "source": "Nazwa źródła", "impact": "pozytywny" },
    { "title": "Tytuł wiadomości 2", "source": "Nazwa źródła", "impact": "neutralny" },
    { "title": "Tytuł wiadomości 3", "source": "Nazwa źródła", "impact": "negatywny" }
  ],
  "pros": [
    "Konkretny argument ZA inwestycją długoterminową nr 1",
    "Konkretny argument ZA inwestycją długoterminową nr 2"
  ],
  "cons": [
    "Konkretne RYZYKO lub argument PRZECIW nr 1",
    "Konkretne RYZYKO lub argument PRZECIW nr 2"
  ],
  "dcaAdvice": "Konkretna, praktyczna wskazówka dla inwestora stosującego strategię DCA na ten miesiąc (2-3 zdania, spokojny ton, bez gwarantowania zysków)."
}

DODATKOWE WYMAGANIA:
- "sentimentScore" musi być liczbą całkowitą od 1 (skrajny strach) do 10 (skrajna euforia).
- "history6m" musi zawierać dokładnie 6 kolejnych punktów miesięcznych od najstarszego do obecnego miesiąca (polskie krótkie nazwy miesięcy np. "Lip", "Sie", "Wrz", "Paź", "Lis", "Gru" lub podobne aktualne 6 miesięcy) z wartościami liczbowymi ("price" jako number).
- W przypadku polskich obligacji skarbowych (np. EDO, TOS, COI) podaj w "currentPrice" aktualne oprocentowanie w pierwszym okresie/kuponie i wartość nominalną 100 PLN, a w "history6m" historyczną stopę oprocentowania z ostatnich 6 miesięcy lub narastającą wartość wykupu.
- "news" musi zawierać dokładnie 3 najważniejsze wiadomości z ostatnich dni, a pole "impact" może mieć wyłącznie wartość: "pozytywny", "neutralny" lub "negatywny".
- "pros" i "cons" muszą mieć po dokładnie 2 elementy.`;

function formatApiError(err: unknown): { statusCode: number; message: string } {
  if (err instanceof Error) {
    const anyErr = err as Error & {
      status?: number;
      code?: number;
      error?: { message?: string; status?: string; code?: number };
    };
    const rawStatus =
      typeof anyErr.status === 'number'
        ? anyErr.status
        : typeof anyErr.error?.code === 'number'
          ? anyErr.error.code
          : 500;
    const statusCode = rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;
    const rawMessage = anyErr.error?.message || anyErr.message || 'Nieznany błąd Gemini API';
    const prefix = statusCode !== 500 ? `HTTP ${statusCode} — ` : '';
    return { statusCode, message: `${prefix}${rawMessage}` };
  }
  return { statusCode: 500, message: String(err) };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'Brak skonfigurowanego klucza GEMINI_API_KEY po stronie serwera. Ustaw klucz w panelu Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.post('/api/analyze', async (req, res) => {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';

    if (!rawQuery) {
      res.status(400).json({
        error: 'Wpisz nazwę lub ticker aktywa, aby rozpocząć analizę.',
      });
      return;
    }

    if (rawQuery.length > 200) {
      res.status(400).json({
        error: 'Zapytanie jest zbyt długie (maksymalnie 200 znaków).',
      });
      return;
    }

    try {
      const ai = getGeminiClient();
      const today = new Date().toLocaleDateString('pl-PL', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      const response = await ai.models.generateContent({
        model: SERVER_GEMINI_MODEL,
        contents: `Dzisiejsza data: ${today}. Przeprowadź aktualną analizę rynku na żywo dla aktywa: "${rawQuery}". Wyszukaj bieżącą cenę, zmiany 7d i 30d, trend cenowy z ostatnich 6 miesięcy oraz 3 najważniejsze wiadomości z ostatnich dni.`,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          tools: [{ googleSearch: {} }],
        },
      });

      const rawText = response.text ?? '';
      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks;

      const parsed = parseAssetAnalysis(rawText, groundingChunks, rawQuery);
      res.json(parsed);
    } catch (err: unknown) {
      const { statusCode, message } = formatApiError(err);
      res.status(statusCode).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
