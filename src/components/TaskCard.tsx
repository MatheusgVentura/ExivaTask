import { useState } from 'react';
import { DIFFICULTIES, TIERS } from '../core/config';
import { bountyPoints, evaluate, pickRespawn } from '../core/scoreEngine';
import type { Adjustment, Alert, Creature, Element, EvalResult, PlayerState, Slot, Verdict } from '../core/types';
import { AdjustForm, type Draft } from './AdjustForm';
import { CreaturePicker } from './CreaturePicker';
import { ShieldPicker } from './ShieldPicker';
import { Sprite } from './Sprite';

const ELEMENT_LABEL: Record<Element, string> = {
  physical: 'Physical', earth: 'Earth', fire: 'Fire', death: 'Death', energy: 'Energy', holy: 'Holy', ice: 'Ice',
};
const VERDICT_LABEL: Record<Verdict, string> = { PEGAR: 'Pegar', OK: 'OK', REROLL: 'Reroll' };
const ALERT_COLOR: Record<Exclude<Alert['severity'], 'info'>, string> = { danger: 'var(--reroll)', warning: 'var(--ok)', good: 'var(--pegar)' };
const format = (n: number) => n.toLocaleString('pt-BR');

interface Props {
  index: number;
  slot: Slot;
  creature?: Creature;
  result?: EvalResult;
  adjustment?: Adjustment;
  player: PlayerState;
  pool: Creature[];
  best: boolean;
  onChange: (patch: Partial<Slot>) => void;
  onAdjust: (name: string, adjustment?: Adjustment) => void;
}

export function TaskCard({ index, slot, creature, result: saved, adjustment, player, pool, best, onChange, onAdjust }: Props) {
  const [editing, setEditing] = useState<(Draft & { creature: string }) | null>(null);
  // Trocar de criatura fecha o ajuste que estava aberto.
  const draft = editing && editing.creature === creature?.name ? editing : null;

  const wiki = creature && pickRespawn(creature, player);
  const hunt = adjustment?.level ? adjustment.level.hunt : (wiki?.respawn ?? null);

  const toAdjustment = ({ mark, level }: Draft): Adjustment | undefined => {
    const next: Adjustment = {};
    if (mark !== 'normal') next.mark = mark;
    if (level !== wiki!.baseLevel) next.level = { value: level, hunt };
    return next.mark || next.level ? next : undefined;
  };

  const result = creature && draft ? evaluate(creature, slot.tier, player, toAdjustment(draft)) : saved;
  const color = result ? `var(--${result.verdict.toLowerCase()})` : 'var(--apagado)';
  const changed = draft && saved && result && saved.score !== result.score;
  const points = creature
    ? bountyPoints(creature, slot.tier, player.difficulty)
    : DIFFICULTIES[player.difficulty].points * TIERS[slot.tier].multiplier;

  const tag = draft ? 'Ajustando' : best ? 'Melhor escolha' : adjustment?.mark === 'trap' ? 'Armadilha' : adjustment?.mark === 'favorite' ? 'Favorita' : '';

  return (
    <section id={`task-${index}`} className={`tibia-panel flex flex-col ${best ? 'is-best' : ''}`} aria-label={`Task ${index + 1}`}>
      <header className="title-bar justify-between">
        <h2>Task {index + 1}</h2>
        {tag ? <span className={tag === 'Armadilha' ? 'text-[var(--reroll)]' : 'text-[var(--destaque)]'}>{tag}</span> : !creature && <span className="choosing">Escolhendo</span>}
      </header>
      <div className="flex grow flex-col gap-2.5 p-2.5">
        <CreaturePicker
          label={`Criatura da task ${index + 1}`}
          value={slot.creature}
          pool={pool}
          onChange={(name) => onChange({ creature: name })}
          onEnter={() => document.querySelector<HTMLInputElement>(`#task-${index + 1} [role=combobox]`)?.focus()}
          onClear={() => onChange({ creature: '', tier: 'none' })}
        />
        <div className="flex gap-3">
          <Sprite key={creature?.name} name={creature?.name} />
          <div className="flex min-w-0 grow flex-col justify-between">
            <div>
              <p className="flex items-center justify-between leading-7 font-bold" style={{ color }} aria-live="polite">
                <span className="text-xl leading-7">{result ? VERDICT_LABEL[result.verdict] : 'Sem task'}</span>
                <span className="text-2xl leading-7 tabular-nums">{result ? result.score : '-'}</span>
              </p>
              <div className="score-bar mt-[5px]" aria-hidden="true">
                {result && <div style={{ width: `${result.score}%`, background: color }} />}
              </div>
              {changed && <p className="mt-px text-[11px] text-[var(--apagado)]">Antes: {VERDICT_LABEL[saved.verdict]} {saved.score}</p>}
            </div>
            <div>
              <p className="mb-1 flex justify-between gap-2">
                <span className="text-[var(--apagado)]">Escudo</span>
                {points === null
                  ? <span className="text-[var(--ok)]" title="Esta criatura não cai na dificuldade escolhida">Outra dificuldade</span>
                  : <span className="text-[var(--branco)]">{points} pontos</span>}
              </p>
              <ShieldPicker name={`shield-${index}`} value={slot.tier} onChange={(tier) => onChange({ tier })} />
            </div>
          </div>
        </div>
        {draft && creature && wiki ? (
          <AdjustForm
            draft={draft}
            hunt={hunt}
            wikiLevel={wiki.baseLevel}
            onChange={(next) => setEditing({ ...next, creature: creature.name })}
            onSave={() => {
              onAdjust(creature.name, toAdjustment(draft));
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <>
            <Facts creature={creature} result={result} elite={player.elite} />
            {result ? <Alerts alerts={result.alerts} /> : (
              <p className="text-[var(--apagado)]">{slot.creature.trim() ? 'Escolha um nome da lista.' : 'Escolha a criatura que saiu na roleta.'}</p>
            )}
            {creature && result && (
              <div className="mt-auto flex justify-end pt-2">
                <button
                  type="button"
                  className="tibia-btn"
                  onClick={() => setEditing({ creature: creature.name, mark: adjustment?.mark ?? 'normal', level: result.baseLevel })}
                >
                  {adjustment ? 'Mudar ajuste' : 'Ajustar level'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function Facts({ creature, result, elite }: { creature?: Creature; result?: EvalResult; elite: boolean }) {
  const level = () => {
    const { requiredLevel, baseLevel, wikiRequiredLevel, safe } = result!;
    const note = wikiRequiredLevel !== null ? ` (wiki: ${wikiRequiredLevel})` : elite ? ` (${baseLevel} sem Elite)` : '';
    const color = wikiRequiredLevel !== null ? 'var(--destaque)' : 'inherit';
    return <span style={{ color: safe ? color : 'var(--reroll)' }}>{requiredLevel}{note}</span>;
  };
  const respawn = result?.respawn;
  const best = result?.bestElement;
  return (
    <dl className="facts">
      <div><dt>Atacar com</dt><dd style={best && { color: `var(--el-${best.element})` }}>{best ? `${ELEMENT_LABEL[best.element]}, ${best.percent}%` : '-'}</dd></div>
      <div><dt>Level seguro</dt><dd>{result ? level() : '-'}</dd></div>
      <div><dt>Respawn</dt><dd>{result ? (respawn ? [respawn.name, respawn.city].filter(Boolean).join(', ') : 'Sem hunt confiável') : '-'}</dd></div>
      <div><dt>Vida</dt><dd>{creature ? format(creature.hp) : '-'}</dd></div>
      <div><dt>XP</dt><dd>{creature ? format(creature.xp) : '-'}</dd></div>
    </dl>
  );
}

function Alerts({ alerts }: { alerts: Alert[] }) {
  const tags = alerts.filter((a) => a.severity === 'info');
  return (
    <div className="flex flex-col gap-1.5">
      {alerts.map((a) => a.severity !== 'info' && <p key={a.text} className="alert" style={{ color: ALERT_COLOR[a.severity] }}>{a.text}.</p>)}
      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-1">
          {tags.map((a) => <li key={a.text} className="tag">{a.text}</li>)}
        </ul>
      )}
    </div>
  );
}
