import type { Verdict } from '../core/types';
import { Icon, classIcon } from './Icon';

const RADIUS = 56;
const LENGTH = 2 * Math.PI * RADIUS;

/** Bússola: o anel mostra o score e a agulha aponta para onde ele termina. */
export function ScoreCompass({ creatureClass, score, verdict }: { creatureClass?: string; score?: number; verdict?: Verdict }) {
  const color = verdict ? `var(--${verdict.toLowerCase()})` : 'var(--steel-hi)';
  return (
    <div className="relative mx-auto grid h-[136px] w-[136px] place-items-center" aria-hidden="true">
      <svg viewBox="0 0 136 136" className="absolute inset-0">
        <circle cx="68" cy="68" r="64" fill="#0e1416" stroke="var(--steel-hi)" strokeWidth="2" />
        {Array.from({ length: 20 }, (_, i) => (
          <line key={i} x1="68" y1="17" x2="68" y2={i % 5 ? 21 : 25} stroke="var(--steel-hi)" strokeWidth={i % 5 ? 1 : 2} transform={`rotate(${i * 18} 68 68)`} />
        ))}
        <circle cx="68" cy="68" r={RADIUS} fill="none" stroke="#26343a" strokeWidth="7" />
        {score !== undefined && (
          <>
            <circle className="score-ring" cx="68" cy="68" r={RADIUS} fill="none" stroke={color} strokeWidth="7" strokeDasharray={`${(score / 100) * LENGTH} ${LENGTH}`} transform="rotate(-90 68 68)" />
            <path className="needle" d="M68 5 L73 20 H63Z" fill="var(--bone)" stroke="#0e1416" strokeWidth="1.5" style={{ transform: `rotate(${score * 3.6}deg)` }} />
          </>
        )}
      </svg>
      <span className={creatureClass ? 'relative text-[var(--bone)]' : 'relative text-[var(--steel-hi)]'}>
        <Icon name={creatureClass ? classIcon(creatureClass) : 'compass'} size={62} />
      </span>
    </div>
  );
}
