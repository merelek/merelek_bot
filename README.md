# Asystent Inwestora Długoterminowego (DCA)

## Uruchomienie lokalne (pełna wersja z wyszukiwaniem Gemini na żywo)

1. Zainstaluj zależności:
   ```bash
   npm install
   ```
2. Utwórz plik `.env` z kluczem `GEMINI_API_KEY="TWÓJ_KLUCZ"`.
3. Uruchom serwer deweloperski:
   ```bash
   npm run dev
   ```
4. Otwórz `http://localhost:3000` w przeglądarce.

## Publikacja na GitHub Pages

Repozytorium zawiera gotowy workflow `.github/workflows/deploy.yml`. W ustawieniach repozytorium na GitHubie przejdź do **Settings → Pages → Source** i wybierz **GitHub Actions**.
