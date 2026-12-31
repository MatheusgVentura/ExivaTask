import { ELITE_GOALS, TALISMAN_MAX, TALISMAN_STATS, affordableUpgrades, nextCost, talismanBonus } from '../core/talismanMath';
import type { TalismanStat } from '../core/talismanMath';
import type { TalismanState } from '../storage';
import { NumberField } from './NumberField';

const MAX_POINTS = 9_999_999;
const format = (n: number) => n.toLocaleString('pt-BR');
const plural = (n: number, one: string, many: string) => `${format(n)} ${n === 1 ? one : many}`;
const missingText = (n: number) => `${n === 1 ? 'Falta' : 'Faltam'} ${plural(n, 'ponto', 'pontos')}`;

interface Props {
  talisman: TalismanState;
  onChange: (talisman: TalismanState) => void;
}

export function TalismanPanel({ talisman, onChange }: Props) {
  const { points, elitePoints, levels } = talisman;
  const setLevel = (stat: TalismanStat, level: number, left = points) =>
    onChange({ ...talisman, points: left, levels: { ...levels, [stat]: level } });

  return (
    <div className="grid items-stretch gap-2.5 min-[1060px]:grid-cols-3">
      <section className="tibia-panel min-[1060px]:col-span-2" aria-labelledby="talisman-title">
        <header className="title-bar"><h2 id="talisman-title">Bounty Talisman</h2></header>
        <div className="flex flex-col gap-2.5 p-2.5">
          <label className="flex items-center gap-2">
            <span className="text-[var(--apagado)]">Bounty Points</span>
            <NumberField className="w-24" min={0} max={MAX_POINTS} value={points} onChange={(value) => onChange({ ...talisman, points: value })} />
          </label>
          <ul className="upgrades">
            <li className="head" aria-hidden="true">
              <span>Atributo</span><span>Bônus</span><span>Nível</span><span>Próximo custa</span><span>Com seus pontos</span><span />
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
