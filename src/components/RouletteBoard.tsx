import { useMemo } from 'react';
import { creatures, findCreature } from '../core/creatures';
import { evaluate, inDifficulty } from '../core/scoreEngine';
import type { Adjustment, Adjustments, PlayerState, Slot } from '../core/types';
import { TaskCard } from './TaskCard';

interface Props {
  player: PlayerState;
  slots: Slot[];
  adjustments: Adjustments;
  onChange: (slots: Slot[]) => void;
  onAdjust: (name: string, adjustment?: Adjustment) => void;
}

export function RouletteBoard({ player, slots, adjustments, onChange, onAdjust }: Props) {
  const update = (index: number, patch: Partial<Slot>) =>
    onChange(slots.map((slot, i) => (i === index ? { ...slot, ...patch } : slot)));
  const pool = useMemo(() => creatures.filter((c) => inDifficulty(c, player.difficulty)), [player.difficulty]);

  const entries = useMemo(() => slots.map((slot) => {
    const creature = findCreature(slot.creature);
    const adjustment = creature && adjustments[creature.name];
    return { slot, creature, adjustment, result: creature && evaluate(creature, slot.tier, player, adjustment) };
  }), [slots, adjustments, player]);
  const filled = entries.filter((e) => e.result);
  // Só há "melhor" se alguma compensa. Empate: a que dá mais XP.
  const best = filled.length > 1
    ? filled
        .filter((e) => e.result!.verdict !== 'REROLL')
        .sort((a, b) => b.result!.score - a.result!.score || b.creature!.xp - a.creature!.xp)[0]
    : undefined;
  const allReroll = filled.length === slots.length && filled.every((e) => e.result!.verdict === 'REROLL');

  return (
    <>
      {allReroll && (
        <p className="border border-[var(--borda)] bg-[var(--campo)] px-2 py-1.5 text-[var(--reroll)]" role="status">
          {player.rerollTokens > 0
            ? `Nenhuma compensa. Sorteie de novo: você tem ${player.rerollTokens} ${player.rerollTokens === 1 ? 'token' : 'tokens'}.`
            : 'Nenhuma compensa e você está sem tokens. Espere o próximo ou vá na de maior score com cuidado.'}
        </p>
      )}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,324px),1fr))] gap-2.5">
        {entries.map((entry, i) => (
          <TaskCard key={i} index={i} {...entry} player={player} pool={pool} best={entry === best} onChange={(patch) => update(i, patch)} onAdjust={onAdjust} />
        ))}
      </div>
    </>
  );
}
