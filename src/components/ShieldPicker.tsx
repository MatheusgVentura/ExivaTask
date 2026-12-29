import { TIERS } from '../core/config';
import type { Tier } from '../core/types';

const STAR = 'M0-3.2 .95-1.1 3.2-.95 1.45 .5 2 2.7 0 1.5-2 2.7-1.45 .5-3.2-.95-.95-1.1Z';
const ROWS: Record<number, number[]> = { 0: [], 1: [13], 2: [9.5, 17], 3: [7.5, 13.5, 19.5] };

function Shield({ tier }: { tier: Tier }) {
  return (
    <svg viewBox="0 0 24 28" width="24" height="28" aria-hidden="true">
      <path d="M3 2.5H21V15C21 20.5 16.5 24 12 26.5 7.5 24 3 20.5 3 15Z" fill={`color-mix(in srgb, var(--tier-${tier}) 22%, #0e1416)`} stroke={`var(--tier-${tier})`} strokeWidth="1.8" strokeDasharray={tier === 'none' ? '2.5 2' : undefined} />
      {ROWS[TIERS[tier].stars].map((y) => (
        <path key={y} d={STAR} transform={`translate(12 ${y})`} fill={`var(--tier-${tier})`} />
      ))}
    </svg>
  );
}

export function ShieldPicker({ name, value, onChange }: { name: string; value: Tier; onChange: (tier: Tier) => void }) {
  return (
    <fieldset className="flex items-center gap-1">
      <legend className="sr-only">Escudo da task</legend>
      {(Object.keys(TIERS) as Tier[]).map((tier) => {
        const text = `${TIERS[tier].label}: ${TIERS[tier].multiplier}x`;
        return (
          <label key={tier} className="shield" title={text}>
            <input type="radio" className="sr-only" name={name} checked={value === tier} onChange={() => onChange(tier)} aria-label={text} />
            <Shield tier={tier} />
          </label>
        );
      })}
      <span className="num ml-1" style={{ color: `var(--tier-${value})` }}>{TIERS[value].multiplier}x</span>
    </fieldset>
  );
}
