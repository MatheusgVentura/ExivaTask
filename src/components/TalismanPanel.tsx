import { useMemo } from 'react';
import { ELITE_GOALS, TALISMAN_GOALS, TALISMAN_MAX, TALISMAN_STATS, affordableUpgrades, nextCost, planUpgrades, talismanBonus } from '../core/talismanMath';
import type { TalismanGoal, TalismanPlan, TalismanStat } from '../core/talismanMath';
import type { TalismanState } from '../storage';
import { NumberField } from './NumberField';
import { Segmented } from './Segmented';

const MAX_POINTS = 9_999_999;
const format = (n: number) => n.toLocaleString('pt-BR');
const plural = (n: number, one: string, many: string) => `${format(n)} ${n === 1 ? one : many}`;
const missingText = (n: number) => `${n === 1 ? 'Falta' : 'Faltam'} ${plural(n, 'ponto', 'pontos')}`;

interface Props {
  talisman: TalismanState;
  onChange: (talisman: TalismanState) => void;
}

export function TalismanPanel({ talisman, onChange }: Props) {
  const { points, elitePoints, levels, goal } = talisman;
  const plan = useMemo(() => planUpgrades(levels, points, goal), [levels, points, goal]);
  const setLevel = (stat: TalismanStat, level: number, left = points) =>
    onChange({ ...talisman, points: left, levels: { ...levels, [stat]: level } });

  return (
    <div className="grid items-stretch gap-2.5 min-[1060px]:grid-cols-3">
      <section className="tibia-panel min-[1060px]:col-span-2" aria-labelledby="talisman-title">
        <header className="title-bar"><h2 id="talisman-title">Bounty Talisman</h2></header>
        <div className="flex flex-col gap-2.5 p-2.5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <label className="flex items-center gap-2">
              <span className="text-[var(--apagado)]">Bounty Points</span>
              <NumberField className="w-24" min={0} max={MAX_POINTS} value={points} onChange={(value) => onChange({ ...talisman, points: value })} />
            </label>
            <Segmented
              inline
              legend="Objetivo"
              value={goal}
              options={(Object.keys(TALISMAN_GOALS) as TalismanGoal[]).map((id) => ({ id, text: TALISMAN_GOALS[id].label }))}
              onChange={(next) => onChange({ ...talisman, goal: next })}
            />
          </div>
          <ul className="upgrades">
            <li className="head" aria-hidden="true">
              <span>Atributo</span><span>Bônus</span><span>Nível</span><span>Próximo custo</span><span>Com seus pontos</span><span className="text-right">Ação</span>
            </li>
            {(Object.keys(TALISMAN_STATS) as TalismanStat[]).map((stat) => {
              const { label } = TALISMAN_STATS[stat];
              const level = levels[stat];
              const cost = nextCost(level);
              const count = affordableUpgrades(level, points);
              return (
                <li key={stat} aria-label={label}>
                  <span className="text-[var(--branco)]">{label}</span>
                  <span>{format(talismanBonus(stat, level))}%{cost !== null && ` → ${format(talismanBonus(stat, level + 1))}%`}</span>
                  <span className="flex gap-[3px]">
                    <button type="button" className="tibia-btn" aria-label={`Menos um nível de ${label}`} disabled={level <= 0} onClick={() => setLevel(stat, level - 1)}>−</button>
                    <NumberField className="w-11" label={`Nível de ${label}`} min={0} max={TALISMAN_MAX} value={level} onChange={(value) => setLevel(stat, value)} />
                    <button type="button" className="tibia-btn" aria-label={`Mais um nível de ${label}`} disabled={cost === null} onClick={() => setLevel(stat, level + 1)}>+</button>
                  </span>
                  <span><span className="narrow-only">Próximo: </span>{cost === null ? '-' : format(cost)}</span>
                  {cost === null
                    ? <span className="text-[var(--destaque)]">No máximo</span>
                    : count > 0
                      ? <span className="text-[var(--pegar)]">Dá para {plural(count, 'nível', 'níveis')}</span>
                      : <span className="text-[var(--ok)]">{missingText(cost - points)}</span>}
                  <button
                    type="button"
                    className={`tibia-btn ${count > 0 ? 'save' : ''}`}
                    disabled={count === 0}
                    aria-label={`Comprar um nível de ${label}`}
                    title="Marca a compra aqui: desconta os pontos e sobe um nível"
                    onClick={() => cost !== null && setLevel(stat, level + 1, points - cost)}
                  >
                    Comprar
                  </button>
                </li>
              );
            })}
          </ul>
          <Plan plan={plan} goal={goal} points={points} onApply={() => onChange({ ...talisman, points: plan.left, levels: plan.levels })} />
          <p className="text-[11px] text-[var(--apagado)]">Custos e bônus do Tibia original. Confira o próximo custo com a janela do jogo.</p>
        </div>
      </section>
      <section className="tibia-panel" aria-labelledby="elite-title">
        <header className="title-bar"><h2 id="elite-title">Elite Bounty Points</h2></header>
        <div className="flex flex-col gap-2.5 p-2.5">
          <label className="flex items-center gap-2">
            <span className="text-[var(--apagado)]">Elite Bounty Points</span>
            <NumberField className="w-24" min={0} max={MAX_POINTS} value={elitePoints} onChange={(value) => onChange({ ...talisman, elitePoints: value })} />
          </label>
          {ELITE_GOALS.map(({ label, cost }) => {
            const missing = Math.max(0, cost - elitePoints);
            const color = missing ? 'var(--ok)' : 'var(--pegar)';
            return (
              <div key={cost} className="flex flex-col gap-1.5 bg-[var(--campo)] p-2">
                <p className="flex justify-between gap-2"><span className="text-[var(--branco)]">{label}</span><span>{format(cost)}</span></p>
                <div className="score-bar" aria-hidden="true"><div style={{ width: `${Math.min(100, (elitePoints / cost) * 100)}%`, background: color }} /></div>
                <p className="text-[11px]" style={{ color }}>
                  {missing ? missingText(missing) : 'Pontos suficientes'}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Plan({ plan, goal, points, onApply }: { plan: TalismanPlan; goal: TalismanGoal; points: number; onApply: () => void }) {
  const { steps, spent, left, next } = plan;
  const target = next && `${TALISMAN_STATS[next.stat].label}, ${missingText(next.missing).toLowerCase()}`;
  const advice = !next
    ? 'Os atributos deste objetivo ficam no máximo.'
    : steps.length === 0
      ? `Guarde seus pontos. Próximo: ${target}.`
      : left > 0
        ? `Guarde ${left === 1 ? 'o 1 que sobra' : `os ${format(left)} que sobram`}. Próximo: ${target}.`
        : `Próximo: ${target}.`;
  return (
    <section className="plan" aria-label="Plano de compra">
      <header>
        <h3 className="font-bold text-[var(--destaque)]">Plano para {TALISMAN_GOALS[goal].label}</h3>
        {spent > 0 && <span className="text-[var(--apagado)]">Gasta {format(spent)} de {plural(points, 'ponto', 'pontos')}</span>}
      </header>
      {steps.map(({ stat, from, to, cost }) => (
        <p key={stat}>
          <span>
            <strong className="mr-2 text-[var(--pegar)]">+{to - from}</strong>
            <span className="mr-2 text-[var(--branco)]">{TALISMAN_STATS[stat].label}</span>
            <span className="inline-block text-[var(--apagado)]">{format(talismanBonus(stat, from))}% → {format(talismanBonus(stat, to))}%</span>
          </span>
          <span className="shrink-0">{plural(cost, 'ponto', 'pontos')}</span>
        </p>
      ))}
      <div>
        <span aria-live="polite">{advice}</span>
        {steps.length > 0 && (
          <button type="button" className="tibia-btn save shrink-0" title="Marca as compras aqui: desconta os pontos e sobe os níveis" onClick={onApply}>Aplicar plano</button>
        )}
      </div>
    </section>
  );
}
