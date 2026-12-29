import { creatures, findCreature } from '../core/creatures';
import { evaluate, inDifficulty } from '../core/scoreEngine';
import type { PlayerState, Slot } from '../core/types';
import { CreaturePicker } from './CreaturePicker';
import { ScoreCompass } from './ScoreCompass';
import { ShieldPicker } from './ShieldPicker';
import { TaskResultCard } from './TaskResultCard';

interface Props {
  player: PlayerState;
  slots: Slot[];
  onChange: (slots: Slot[]) => void;
}

export function RouletteBoard({ player, slots, onChange }: Props) {
  const update = (index: number, patch: Partial<Slot>) =>
    onChange(slots.map((slot, i) => (i === index ? { ...slot, ...patch } : slot)));
  const pool = creatures.filter((c) => inDifficulty(c, player.difficulty));

  const entries = slots.map((slot) => {
    const creature = findCreature(slot.creature);
    return { slot, creature, result: creature && evaluate(creature, slot.tier, player) };
  });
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
        <p className="panel border-[var(--reroll)]! px-3 py-2 text-[var(--reroll)]" role="status">
          {player.rerollTokens > 0
            ? `Nenhuma compensa. Sorteie de novo: você tem ${player.rerollTokens} ${player.rerollTokens === 1 ? 'token' : 'tokens'}.`
            : 'Nenhuma compensa e você está sem tokens. Espere o próximo ou vá na de maior score com cuidado.'}
        </p>
      )}
      <div className="grid gap-3 md:grid-cols-3">
        {entries.map((entry, i) => {
          const { slot, creature, result } = entry;
          return (
            <section key={i} className={`panel flex flex-col gap-3 p-3 ${entry === best ? 'is-best' : ''}`} aria-label={`Task ${i + 1}`}>
              <div className="flex min-h-8 items-center justify-between">
                <ShieldPicker name={`shield-${i}`} value={slot.tier} onChange={(tier) => update(i, { tier })} />
                {entry === best && <span className="best-tag">Melhor escolha</span>}
              </div>
              <CreaturePicker label={`Criatura da task ${i + 1}`} value={slot.creature} pool={pool} onChange={(name) => update(i, { creature: name })} />
              {creature && result ? (
                <TaskResultCard creature={creature} result={result} tier={slot.tier} difficulty={player.difficulty} />
              ) : (
                <>
                  <ScoreCompass />
                  <p className="pb-4 text-center text-[var(--mist)]">
                    {slot.creature.trim() ? 'Escolha um nome da lista' : 'Digite o nome da criatura sorteada'}
                  </p>
                </>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
