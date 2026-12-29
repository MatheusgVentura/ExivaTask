import { TIERS } from '../core/config';
import { evaluate } from '../core/scoreEngine';
import type { Creature, PlayerState, Slot, Tier } from '../core/types';
import data from '../data/creatures.json';
import { TaskResultCard } from './TaskResultCard';

const creatures = [...(data as Creature[])].sort((a, b) => a.name.localeCompare(b.name));
const byName = new Map(creatures.map((c) => [c.name.toLowerCase(), c]));

interface Props {
  player: PlayerState;
  slots: Slot[];
  onChange: (slots: Slot[]) => void;
}

export function RouletteBoard({ player, slots, onChange }: Props) {
  const update = (index: number, patch: Partial<Slot>) =>
    onChange(slots.map((slot, i) => (i === index ? { ...slot, ...patch } : slot)));

  const entries = slots.map((slot) => {
    const creature = byName.get(slot.creature.trim().toLowerCase());
    return { slot, creature, result: creature && evaluate(creature, slot.tier, player) };
  });
  const scores = entries.flatMap((e) => (e.result ? [e.result.score] : []));
  const best = Math.max(...scores);
  const allReroll = scores.length === slots.length && entries.every((e) => e.result?.verdict === 'REROLL');

  return (
    <>
      <datalist id="creatures">
        {creatures.map((c) => <option key={c.name} value={c.name} />)}
      </datalist>
      {allReroll && (
        <p className="tibia-panel text-[#ff8a70]" role="status">
          {player.rerollTokens > 0
            ? `Nenhuma compensa: use um Reroll Token (você tem ${player.rerollTokens}).`
            : 'Nenhuma compensa e você está sem Reroll Tokens: espere o próximo token ou vá na de maior score com cuidado.'}
        </p>
      )}
      <div className="grid gap-2 md:grid-cols-3">
        {entries.map(({ slot, creature, result }, i) => (
          <section key={i} className="tibia-panel flex flex-col gap-2" style={{ borderColor: `var(--tier-${slot.tier})` }} aria-label={`Slot ${i + 1}`}>
            <div className="flex gap-2">
              <input
                className="tibia-inset min-w-0 flex-1"
                list="creatures"
                placeholder="Criatura sorteada"
                aria-label={`Criatura do slot ${i + 1}`}
                value={slot.creature}
                onFocus={(e) => e.target.select()}
                onChange={(e) => update(i, { creature: e.target.value })}
              />
              <select className="tibia-inset" aria-label={`Tier do slot ${i + 1}`} value={slot.tier} onChange={(e) => update(i, { tier: e.target.value as Tier })}>
                {Object.entries(TIERS).map(([id, t]) => (
                  <option key={id} value={id}>{'★'.repeat(t.stars)} {t.label} {t.multiplier}x</option>
                ))}
              </select>
            </div>
            {creature && result ? (
              <TaskResultCard creature={creature} result={result} isBest={scores.length > 1 && result.score === best} />
            ) : (
              <p className="py-6 text-center text-[#9a9a9a]">
                {slot.creature.trim() ? 'Criatura ainda não está na base' : 'Escolha a criatura'}
              </p>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
