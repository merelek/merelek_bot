import type { AssetAnalysis, QuickAssetOption } from '../types/finance';

export const QUICK_ASSETS: QuickAssetOption[] = [
  { label: 'MSCI World (VWCE.DE)', query: 'VWCE.DE Vanguard FTSE All-World ETF', ticker: 'VWCE.DE' },
  { label: 'S&P 500 (CSPX.L)', query: 'CSPX.L iShares Core S&P 500 UCITS ETF', ticker: 'CSPX.L' },
  { label: 'Nvidia (NVDA)', query: 'NVDA Nvidia stock', ticker: 'NVDA' },
  { label: 'Bitcoin (BTC)', query: 'BTC Bitcoin USD', ticker: 'BTC' },
  { label: 'Obligacje EDO', query: 'Polskie obligacje skarbowe EDO 10-letnie', ticker: 'EDO' },
];

export const DEMO_ANALYSES: Record<string, AssetAnalysis> = {
  'VWCE.DE': {
    name: 'Vanguard FTSE All-World UCITS ETF',
    ticker: 'VWCE.DE',
    currentPrice: '132,40 EUR',
    change7d: '+1,15%',
    change30d: '+3,80%',
    sentimentScore: 7,
    sentimentSummary:
      'Inwestorzy długoterminowi utrzymują stabilne napływy do globalnych funduszy pasywnych mimo wahań na rynku obligacji. Nastroje wspiera szeroka dywersyfikacja geograficzna obejmująca zarówno rynki rozwinięte, jak i wschodzące.',
    history6m: [
      { month: 'Lip', price: 121.4 },
      { month: 'Sie', price: 123.1 },
      { month: 'Wrz', price: 124.9 },
      { month: 'Paź', price: 127.6 },
      { month: 'Lis', price: 130.2 },
      { month: 'Gru', price: 132.4 },
    ],
    news: [
      {
        title: 'Europejskie fundusze ETF odnotowują rekordowy napływ kapitału w IV kwartale',
        source: 'Financial Times',
        impact: 'pozytywny',
      },
      {
        title: 'Wyceny największych spółek technologicznych z USA pozostają powyżej średniej 10-letniej',
        source: 'Reuters',
        impact: 'neutralny',
      },
      {
        title: 'Słabsze odczyty przemysłowe w strefie euro ograniczają dynamikę akcji europejskich',
        source: 'PAP Biznes',
        impact: 'negatywny',
      },
    ],
    pros: [
      'Ekspozycja na ponad 3600 spółek z całego świata w jednym instrumencie akumulującym dywidendy (TER 0,22%).',
      'Automatyczne równoważenie wag regionów eliminuje konieczność ręcznego doboru pojedynczych rynków.',
    ],
    cons: [
      'Ponad 60% udziału rynku amerykańskiego zwiększa wrażliwość portfela na wyceny sektora tech w USA.',
      'Brak zabezpieczenia walutowego (hedgingu) naraża inwestora z Polski na wahania kursu EUR/PLN.',
    ],
    dcaAdvice:
      'Przy stabilnym trendzie wzrostowym warto trzymać się harmonogramu stałych miesięcznych zakupów bez próby wyczucia korekty. Jeśli inwestujesz w PLN, rozważ regularną wymianę waluty w kantorze brokera przed zakupem jednostek.',
    sources: [
      { title: 'justETF — Profil VWCE', url: 'https://www.justetf.com/en/etf-profile.html?isin=IE00BK5BQT80' },
      { title: 'Vanguard Europe — FTSE All-World', url: 'https://www.vanguard.co.uk/' },
    ],
    updatedAt: '2026-12-03T10:00:00.000Z',
    isDemo: true,
  },
  'CSPX.L': {
    name: 'iShares Core S&P 500 UCITS ETF',
    ticker: 'CSPX.L',
    currentPrice: '618,20 USD',
    change7d: '+1,42%',
    change30d: '+4,40%',
    sentimentScore: 8,
    sentimentSummary:
      'Rynek amerykański pozostaje w silnym trendzie napędzanym wynikami dużych korporacji i odpornością konsumpcji w USA. Wysokie mnożniki wyceny skłaniają jednak część analityków do większej selektywności.',
    history6m: [
      { month: 'Lip', price: 562.0 },
      { month: 'Sie', price: 571.5 },
      { month: 'Wrz', price: 583.2 },
      { month: 'Paź', price: 594.8 },
      { month: 'Lis', price: 606.4 },
      { month: 'Gru', price: 618.2 },
    ],
    news: [
      {
        title: 'Zyski spółek z indeksu S&P 500 przekraczają konsensus analityków trzeci kwartał z rzędu',
        source: 'Bloomberg',
        impact: 'pozytywny',
      },
      {
        title: 'Rezerwa Federalna sygnalizuje ostrożne podejście do tempa kolejnych obniżek stóp',
        source: 'WSJ',
        impact: 'neutralny',
      },
      {
        title: 'Koncentracja kapitału w 10 największych spółkach osiąga wieloletnie maksima',
        source: 'MarketWatch',
        impact: 'negatywny',
      },
    ],
    pros: [
      'Bardzo niski koszt całkowity (TER 0,07%) oraz wysoka płynność na giełdzie w Londynie.',
      'Historycznie najwyższa efektywność kapitałowa 500 największych amerykańskich przedsiębiorstw.',
    ],
    cons: [
      'Wysoka cena pojedynczej jednostki może wymagać korzystania z ułamków akcji przy mniejszym budżecie DCA.',
      'Ekspozycja wyłącznie na gospodarkę USA bez dywersyfikacji na Europę czy rynki wschodzące.',
    ],
    dcaAdvice:
      'Ze względu na bliskość historycznych szczytów unikaj wpłacania dużej jednorazowej kwoty naraz i rozłóż kapitał na równe miesięczne transze. Wykorzystaj akcje ułamkowe na rachunku XTB, aby każda wpłata pracowała od razu.',
    sources: [
      { title: 'BlackRock iShares CSPX', url: 'https://www.ishares.com/uk/individual/en/products/253743/' },
      { title: 'justETF — S&P 500 UCITS', url: 'https://www.justetf.com/' },
    ],
    updatedAt: '2026-12-03T10:00:00.000Z',
    isDemo: true,
  },
  NVDA: {
    name: 'NVIDIA Corporation',
    ticker: 'NVDA',
    currentPrice: '142,80 USD',
    change7d: '-0,85%',
    change30d: '+6,90%',
    sentimentScore: 8,
    sentimentSummary:
      'Sentyment wokół lidera układów AI pozostaje wyraźnie byczy dzięki rekordowemu popytowi na centra danych. Krótkoterminowa zmienność wynika głównie z realizacji zysków po dynamicznych wzrostach.',
    history6m: [
      { month: 'Lip', price: 117.0 },
      { month: 'Sie', price: 121.4 },
      { month: 'Wrz', price: 124.8 },
      { month: 'Paź', price: 135.2 },
      { month: 'Lis', price: 141.6 },
      { month: 'Gru', price: 142.8 },
    ],
    news: [
      {
        title: 'Dostawy nowej generacji akceleratorów AI przyspieszają u największych dostawców chmury',
        source: 'CNBC',
        impact: 'pozytywny',
      },
      {
        title: 'Analitycy podnoszą prognozy nakładów inwestycyjnych hyperscalerów na kolejny rok',
        source: 'Reuters',
        impact: 'pozytywny',
      },
      {
        title: 'Ograniczenia eksportowe oraz presja na łańcuchy dostaw pozostają czynnikiem ryzyka',
        source: 'Financial Times',
        impact: 'negatywny',
      },
    ],
    pros: [
      'Dominująca pozycja w ekosystemie obliczeń AI i oprogramowaniu CUDA budująca silną fosę konkurencyjną.',
      'Wysokie marże operacyjne oraz silny bilans finansujący dalsze prace badawczo-rozwojowe.',
    ],
    cons: [
      'Pojedyncza spółka o wysokiej zmienności — spadki rzędu 20–30% w trakcie roku są naturalnym zjawiskiem.',
      'Wycena rynkowa zakłada utrzymanie wysokiego tempa inwestycji w infrastrukturę AI przez kolejne lata.',
    ],
    dcaAdvice:
      'Traktuj NVDA wyłącznie jako część satelitarną portfela (np. 5–15% budżetu), a nie główny filar. Przy podwyższonej zmienności trzymaj się sztywnego limitu udziału procentowego, aby nie przeważyć ryzyka.',
    sources: [
      { title: 'NVIDIA Investor Relations', url: 'https://investor.nvidia.com/' },
      { title: 'Yahoo Finance — NVDA', url: 'https://finance.yahoo.com/quote/NVDA' },
    ],
    updatedAt: '2026-12-03T10:00:00.000Z',
    isDemo: true,
  },
  BTC: {
    name: 'Bitcoin',
    ticker: 'BTC',
    currentPrice: '96 450 USD',
    change7d: '+2,30%',
    change30d: '+14,50%',
    sentimentScore: 9,
    sentimentSummary:
      'Na rynku kryptowalut dominuje silny optymizm napędzany napływami do spotowych funduszy ETF w USA. Wysoki odczyt euforii zwiększa jednak ryzyko gwałtownych korekt w krótkim terminie.',
    history6m: [
      { month: 'Lip', price: 64200 },
      { month: 'Sie', price: 61800 },
      { month: 'Wrz', price: 65900 },
      { month: 'Paź', price: 72400 },
      { month: 'Lis', price: 89300 },
      { month: 'Gru', price: 96450 },
    ],
    news: [
      {
        title: 'Fundusze ETF oparte na Bitcoinie przekraczają kolejne progi aktywów pod zarządzaniem',
        source: 'Bloomberg',
        impact: 'pozytywny',
      },
      {
        title: 'Zmienność implikowana na rynku opcji wskazuje na podwyższone oczekiwania ruchów cenowych',
        source: 'CoinDesk',
        impact: 'neutralny',
      },
      {
        title: 'Realizacja zysków przez inwestorów długoterminowych spowalnia wybicie powyżej psychologicznych barier',
        source: 'The Block',
        impact: 'negatywny',
      },
    ],
    pros: [
      'Ograniczona podaż (21 mln monet) i rosnąca adopcja instytucjonalna poprzez regulowane ETF-y.',
      'Niska korelacja z tradycyjnymi aktywami w wybranych cyklach makroekonomicznych zwiększa dywersyfikację.',
    ],
    cons: [
      'Ekstremalna zmienność — historyczne obsunięcia kapitału w bessie przekraczały 70%.',
      'Ryzyko regulacyjne i podatkowe wymagające precyzyjnego dokumentowania transakcji na potrzeby PIT-38.',
    ],
    dcaAdvice:
      'Przy wysokim sentymencie (euforia 9/10) nie zwiększaj ponadplanowo kwoty wpłat — trzymaj się małej, stałej alokacji satelitarnej i pamiętaj o regularnym rebalansingu zysków do bezpieczniejszych klas aktywów.',
    sources: [
      { title: 'CoinGecko — Bitcoin', url: 'https://www.coingecko.com/en/coins/bitcoin' },
      { title: 'CoinDesk Markets', url: 'https://www.coindesk.com/' },
    ],
    updatedAt: '2026-12-03T10:00:00.000Z',
    isDemo: true,
  },
  EDO: {
    name: 'Obligacje Skarbowe 10-letnie EDO (Indeksowane inflacją)',
    ticker: 'EDO',
    currentPrice: '100,00 PLN (6,55% w 1. roku)',
    change7d: '+0,12%',
    change30d: '+0,53%',
    sentimentScore: 6,
    sentimentSummary:
      'Detaliczne obligacje skarbowe indeksowane inflacją pozostają najpopularniejszą bezpieczną przystanią dla polskich oszczędzających. Atrakcyjna marża ponad inflację chroni realną siłę nabywczą w horyzoncie 10 lat.',
    history6m: [
      { month: 'Lip', price: 100.5 },
      { month: 'Sie', price: 101.0 },
      { month: 'Wrz', price: 101.6 },
      { month: 'Paź', price: 102.1 },
      { month: 'Lis', price: 102.7 },
      { month: 'Gru', price: 103.2 },
    ],
    news: [
      {
        title: 'Ministerstwo Finansów utrzymuje konkurencyjne oprocentowanie obligacji EDO i marżę powyżej CPI',
        source: 'Bankier.pl',
        impact: 'pozytywny',
      },
      {
        title: 'Prognozy inflacji na kolejne kwartały wskazują na stabilizację powyżej celu NBP',
        source: 'Obserwator Gospodarczy',
        impact: 'neutralny',
      },
      {
        title: 'Wcześniejszy wykup wiąże się z opłatą manipulacyjną pomniejszającą narosłe odsetki',
        source: 'Obligacjeskarbowe.pl',
        impact: 'negatywny',
      },
    ],
    pros: [
      'Gwarancja Skarbu Państwa oraz mechanizm kapitalizacji odsetek oparty o wskaźnik inflacji CPI + stała marża od 2. roku.',
      'Możliwość zakupu na koncie IKE-Obligacje bez podatku Belki (19%) przy zachowaniu warunków ustawowych.',
    ],
    cons: [
      'Niska płynność w pierwszych miesiącach — wcześniejszy wykup wiąże się z potrąceniem opłaty od każdej sztuki obligacji.',
      'Brak ponadprzeciętnego potencjału wzrostu kapitału typowego dla globalnych rynków akcji.',
    ],
    dcaAdvice:
      'Doskonały fundament poduszki bezpieczeństwa w strategii DCA — kupuj co miesiąc kolejną serię EDO za stałą część budżetu (np. w ramach IKO / PKO BP), budując drabinę obligacji chroniącą przed inflacją.',
    sources: [
      { title: 'Obligacje Skarbowe — Oferta EDO', url: 'https://www.obligacjeskarbowe.pl/' },
      { title: 'Ministerstwo Finansów RP', url: 'https://www.gov.pl/web/finanse' },
    ],
    updatedAt: '2026-12-03T10:00:00.000Z',
    isDemo: true,
  },
};

export function findDemoAnalysis(queryOrTicker: string): AssetAnalysis | null {
  const normalized = queryOrTicker.trim().toUpperCase();
  if (DEMO_ANALYSES[normalized]) {
    return DEMO_ANALYSES[normalized];
  }
  const match = QUICK_ASSETS.find(
    (opt) =>
      opt.ticker.toUpperCase() === normalized ||
      opt.label.toUpperCase().includes(normalized) ||
      opt.query.toUpperCase().includes(normalized)
  );
  return match ? DEMO_ANALYSES[match.ticker] ?? null : null;
}
