import type { DcaAllocationResult, RiskProfile } from '../types/finance';

export interface ProfileDefinition {
  id: RiskProfile;
  label: string;
  description: string;
  weights: {
    bonds: number;
    etf: number;
    satellite: number;
  };
}

export const RISK_PROFILES: Record<RiskProfile, ProfileDefinition> = {
  ostrożny: {
    id: 'ostrożny',
    label: 'Ostrożny',
    description: 'Priorytet ochrony kapitału i stabilnych odsetek z obligacji skarbowych.',
    weights: { bonds: 60, etf: 35, satellite: 5 },
  },
  zbalansowany: {
    id: 'zbalansowany',
    label: 'Zbalansowany',
    description: 'Klasyczny portfel długoterminowy łączący bezpieczeństwo z globalnym rynkiem akcji.',
    weights: { bonds: 30, etf: 55, satellite: 15 },
  },
  wzrostowy: {
    id: 'wzrostowy',
    label: 'Wzrostowy',
    description: 'Maksymalizacja potencjału wzrostu w horyzoncie 10+ lat przy wyższej zmienności.',
    weights: { bonds: 15, etf: 60, satellite: 25 },
  },
};

function roundToGrosze(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateDcaAllocation(
  rawAmount: number,
  profile: RiskProfile
): DcaAllocationResult {
  const safeTotal =
    typeof rawAmount === 'number' && Number.isFinite(rawAmount) && rawAmount > 0
      ? roundToGrosze(rawAmount)
      : 0;

  const definition = RISK_PROFILES[profile] ?? RISK_PROFILES.zbalansowany;
  const { bonds, etf, satellite } = definition.weights;

  const bondsAmount = roundToGrosze((safeTotal * bonds) / 100);
  const satelliteAmount = roundToGrosze((safeTotal * satellite) / 100);
  // Assign remainder to the core ETF bucket so the sum always equals safeTotal down to 0.01 PLN
  const etfAmount = roundToGrosze(Math.max(0, safeTotal - bondsAmount - satelliteAmount));

  return {
    totalPln: safeTotal,
    profile: definition.id,
    buckets: [
      {
        id: 'bonds',
        name: 'Bezpieczna poduszka',
        subtitle: 'Obligacje skarbowe IKO (EDO / TOS)',
        percentage: bonds,
        amountPln: bondsAmount,
        color: '#10B981',
      },
      {
        id: 'etf',
        name: 'Szeroki rynek',
        subtitle: 'Globalny ETF w XTB (np. VWCE / CSPX)',
        percentage: etf,
        amountPln: etfAmount,
        color: '#38BDF8',
      },
      {
        id: 'satellite',
        name: 'Wybrane spółki / Krypto',
        subtitle: 'Aktywa satelitarne (np. NVDA, BTC)',
        percentage: satellite,
        amountPln: satelliteAmount,
        color: '#F59E0B',
      },
    ],
  };
}

export function formatPln(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency: 'PLN',
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safe);
}
