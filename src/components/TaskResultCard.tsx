import { bountyPoints } from '../core/scoreEngine';
import type { Alert, Creature, Difficulty, Element, EvalResult, Tier } from '../core/types';
import { Icon } from './Icon';
import { ScoreCompass } from './ScoreCompass';

const ELEMENT_LABEL: Record<Element, string> = {
  physical: 'Physical', earth: 'Earth', fire: 'Fire', death: 'Death', energy: 'Energy', holy: 'Holy', ice: 'Ice',
};
const ALERT_COLOR: Record<Alert['severity'], string> = { danger: 'var(--reroll)', warning: 'var(--ok)', info: 'var(--mist)' };
const format = (n: number) => n.toLocaleString('pt-BR');

interface Props {
  creature: Creature;
  result: EvalResult;
  tier: Tier;
  difficulty: Difficulty;
}

export function TaskResultCard({ creature, result, tier, difficulty }: Props) {
  const { element, percent } = result.bestElement;
  const points = bountyPoints(creature, tier, difficulty);
  return (
    <>
      <ScoreCompass creatureClass={creature.class} score={result.score} verdict={result.verdict} />
      <p className="flex items-baseline justify-center gap-3 font-display" style={{ color: `var(--${result.verdict.toLowerCase()})` }}>
        <strong className="text-[28px] leading-none">{result.verdict}</strong>
        <span className="num text-lg!">{result.score}<span className="text-xs text-[var(--mist)]">/100</span></span>
      </p>
      <div className="flex items-center gap-2 rounded-sm px-2 py-1.5" style={{ color: `var(--el-${element})`, background: `color-mix(in srgb, var(--el-${element}) 12%, transparent)` }}>
        <Icon name={element} size={22} />
        <span>Use <strong>{ELEMENT_LABEL[element]}</strong></span>
        <strong className="num ml-auto">{percent}%</strong>
      </div>
      <dl className="facts">
        <dt>Level seguro</dt>
        <dd>{result.requiredLevel}{result.requiredLevel !== result.baseLevel && ` (${result.baseLevel} sem Elite)`}</dd>
        <dt>Respawn</dt>
        <dd>{result.respawn ? [result.respawn.name, result.respawn.city].filter(Boolean).join(', ') : 'Sem hunt confiável'}</dd>
        <dt>Vida / XP</dt>
        <dd>{format(creature.hp)} / {format(creature.xp)}</dd>
        <dt>Bounty Points</dt>
        <dd>{points ?? 'Não cai nesta dificuldade'}</dd>
      </dl>
      <ul className="flex flex-col gap-1 border-t border-[var(--steel)] pt-2">
        {result.alerts.map((a) => (
          <li key={a.text} className="flex gap-1.5" style={{ color: ALERT_COLOR[a.severity] }}>
            <span aria-hidden="true">{a.severity === 'info' ? '·' : '!'}</span>{a.text}
          </li>
        ))}
      </ul>
    </>
  );
}
