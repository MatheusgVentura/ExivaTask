import { useState } from 'react';
import { VOCATIONS } from '../core/config';
import type { PlayerState, Vocation } from '../core/types';

interface Props {
  player: PlayerState;
  onChange: (player: PlayerState) => void;
}

function NumberInput({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (v: number) => void }) {
  // Guarda o texto durante a digitação para permitir apagar o campo.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      type="number"
      className="tibia-inset w-20"
      min={min}
      max={max}
      value={draft ?? value}
      onChange={(e) => {
        setDraft(e.target.value);
        const next = Math.round(Number(e.target.value));
        if (e.target.value !== '' && next >= min && next <= max) onChange(next);
      }}
      onBlur={() => setDraft(null)}
    />
  );
}

export function CharacterPanel({ player, onChange }: Props) {
  const set = (patch: Partial<PlayerState>) => onChange({ ...player, ...patch });
  return (
    <section className="tibia-panel flex flex-wrap items-center gap-x-5 gap-y-2" aria-label="Personagem">
      <label className="tibia-field">
        Vocação
        <select className="tibia-inset" value={player.vocation} onChange={(e) => set({ vocation: e.target.value as Vocation })}>
          {Object.entries(VOCATIONS).map(([id, v]) => (
            <option key={id} value={id}>{v.label}</option>
          ))}
        </select>
      </label>
      <label className="tibia-field">
        Level
        <NumberInput value={player.level} min={1} max={9999} onChange={(level) => set({ level })} />
      </label>
      <label className="tibia-field">
        <input type="checkbox" checked={player.elite} onChange={(e) => set({ elite: e.target.checked })} />
        Elite
      </label>
      <label className="tibia-field">
        Reroll Tokens
        <NumberInput value={player.rerollTokens} min={0} max={player.tokenCap} onChange={(rerollTokens) => set({ rerollTokens })} />
      </label>
      <label className="tibia-field">
        Limite
        <select
          className="tibia-inset"
          value={player.tokenCap}
          onChange={(e) => {
            const tokenCap = Number(e.target.value) as 10 | 20;
            set({ tokenCap, rerollTokens: Math.min(player.rerollTokens, tokenCap) });
          }}
        >
          <option value={10}>10</option>
          <option value={20}>20</option>
        </select>
      </label>
    </section>
  );
}
