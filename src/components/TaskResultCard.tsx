import type { Alert, Creature, Element, EvalResult, Verdict } from '../core/types';

const ELEMENT_LABEL: Record<Element, string> = {
  physical: 'Physical', earth: 'Earth', fire: 'Fire', death: 'Death', energy: 'Energy', holy: 'Holy', ice: 'Ice',
};
const VERDICT_COLOR: Record<Verdict, string> = { PEGAR: '#5fd35f', OK: '#e8cf4a', REROLL: '#ff6b52' };
const ALERT_COLOR: Record<Alert['severity'], string> = { danger: '#ff8a70', warning: '#e8cf4a', info: '#b0b0b0' };
const format = (n: number) => n.toLocaleString('pt-BR');

export function TaskResultCard({ creature, result, isBest }: { creature: Creature; result: EvalResult; isBest: boolean }) {
  const { element, percent } = result.bestElement;
  return (
    <>
      <div className="tibia-inset flex items-baseline justify-between" style={{ color: VERDICT_COLOR[result.verdict] }}>
        <strong className="text-lg">{result.verdict}</strong>
        <span>
          {isBest && <span className="mr-2 text-[#dfdfdf]">★ Melhor</span>}
          <strong className="text-lg">{result.score}</strong>/100
        </span>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt>HP / XP</dt>
        <dd>{format(creature.hp)} / {format(creature.xp)}</dd>
        <dt>Elemento</dt>
        <dd style={{ color: `var(--el-${element})` }}>{ELEMENT_LABEL[element]} {percent}%</dd>
        <dt>Respawn</dt>
        <dd>{result.respawn ? `${result.respawn.name} (${result.respawn.city})` : 'Sem dado confiável'}</dd>
        <dt>Level exigido</dt>
        <dd>
          {result.requiredLevel}
          {result.requiredLevel !== result.baseLevel && ` (base ${result.baseLevel})`}
        </dd>
      </dl>
      <ul className="flex flex-col gap-0.5">
        {result.alerts.map((a) => (
          <li key={a.text} style={{ color: ALERT_COLOR[a.severity] }}>
            {a.severity === 'info' ? '•' : '⚠'} {a.text}
          </li>
        ))}
      </ul>
    </>
  );
}
