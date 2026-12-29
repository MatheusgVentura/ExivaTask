import { useState } from 'react';
import { DIFFICULTIES, VOCATIONS } from '../core/config';
import type { Difficulty, PlayerState, Vocation } from '../core/types';
import { Icon } from './Icon';

interface Props {
  player: PlayerState;
  onChange: (player: PlayerState) => void;
}

function Segmented<T extends string>({ legend, value, options, onChange }: {
  legend: string;
  value: T;
  options: { id: T; text: string; title?: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="caption">{legend}</legend>
      <div className="segmented">
        {options.map((o) => (
          <label key={o.id} title={o.title}>
            <input type="radio" className="sr-only" name={legend} checked={o.id === value} onChange={() => onChange(o.id)} aria-label={o.title} />
            {o.text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function LevelInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  // Guarda o texto durante a digitação para permitir apagar o campo.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      type="number"
      className="field w-20 num"
      min={1}
      max={9999}
      value={draft ?? value}
      onChange={(e) => {
        setDraft(e.target.value);
        const next = Math.round(Number(e.target.value));
        if (e.target.value !== '' && next >= 1 && next <= 9999) onChange(next);
      }}
      onBlur={() => setDraft(null)}
    />
  );
}

export function CharacterPanel({ player, onChange }: Props) {
  const set = (patch: Partial<PlayerState>) => onChange({ ...player, ...patch });
  const { rerollTokens, tokenCap } = player;
  return (
    <section className="panel flex flex-wrap items-end gap-x-6 gap-y-3 p-3" aria-label="Personagem">
      <Segmented
        legend="Vocação"
        value={player.vocation}
        options={(Object.keys(VOCATIONS) as Vocation[]).map((id) => ({ id, text: id, title: VOCATIONS[id].label }))}
        onChange={(vocation) => set({ vocation })}
      />
      <label>
        <span className="caption">Level</span>
        <LevelInput value={player.level} onChange={(level) => set({ level })} />
      </label>
      <Segmented
        legend="Dificuldade"
        value={player.difficulty}
        options={(Object.keys(DIFFICULTIES) as Difficulty[]).map((id) => ({ id, text: DIFFICULTIES[id].label }))}
        onChange={(difficulty) => set({ difficulty })}
      />
      <button type="button" className="elite" aria-pressed={player.elite} title="A criatura causa +75% de dano e recebe 25% menos" onClick={() => set({ elite: !player.elite })}>
        <Icon name="elite" size={18} /> Elite
      </button>
      <div role="group" aria-label="Reroll Tokens">
        <span className="caption">Reroll Tokens</span>
        <div className="flex items-center gap-1">
          <button type="button" className="step" aria-label="Menos um token" disabled={rerollTokens <= 0} onClick={() => set({ rerollTokens: rerollTokens - 1 })}>−</button>
          <output className="w-7 text-center num">{rerollTokens}</output>
          <button type="button" className="step" aria-label="Mais um token" disabled={rerollTokens >= tokenCap} onClick={() => set({ rerollTokens: rerollTokens + 1 })}>+</button>
          <button
            type="button"
            className="step px-2"
            title="Trocar o limite entre 10 e 20"
            onClick={() => {
              const cap = tokenCap === 10 ? 20 : 10;
              set({ tokenCap: cap, rerollTokens: Math.min(rerollTokens, cap) });
            }}
          >
            limite {tokenCap}
          </button>
        </div>
      </div>
    </section>
  );
}
