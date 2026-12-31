import { DIFFICULTIES, VOCATIONS } from '../core/config';
import type { Difficulty, PlayerState, Vocation } from '../core/types';
import { NumberField } from './NumberField';
import { Segmented } from './Segmented';

interface Props {
  player: PlayerState;
  onChange: (player: PlayerState) => void;
  onClear: () => void;
}

/** Caveira "death-skull" do game-icons.net (CC BY 3.0). */
const Skull = () => (
  <svg viewBox="0 0 512 512" width="14" height="14" fill="#f07a7a" aria-hidden="true">
    <path d="M255.997 16.004c-120 0-239.997 60-239.997 149.998C16 226.002 61 256 61 316c0 45-15 45-15 75c0 14.998 48.01 32.002 89.998 44.998v60h239.997v-60s90.567-27.957 90-45c-.933-27.947-15-30-15-74.998c0-30 45.642-91.42 44.998-149.998c0-90-119.998-149.998-239.996-149.998m-90 179.997c33.137 0 60 26.864 60 60s-26.863 60-60 60C132.863 316 106 289.136 106 256s26.862-60 59.998-60zm179.998 0c33.136 0 60 26.864 60 60s-26.864 60-60 60s-60-26.864-60-60s26.864-60 60-60m-89.998 105c15 0 45 60 45 75c0 29.998 0 29.998-15 29.998h-60c-15 0-15 0-15-30c0-15 30-74.998 45-74.998" />
  </svg>
);

export function CharacterPanel({ player, onChange, onClear }: Props) {
  const set = (patch: Partial<PlayerState>) => onChange({ ...player, ...patch });
  const { rerollTokens, tokenCap } = player;
  return (
    <section className="flex flex-wrap items-end gap-x-5 gap-y-3" aria-label="Personagem">
      <Segmented
        legend="Vocação"
        value={player.vocation}
        options={(Object.keys(VOCATIONS) as Vocation[]).map((id) => ({ id, text: id, title: VOCATIONS[id].label }))}
        onChange={(vocation) => set({ vocation })}
      />
      <div role="group" aria-label="Level">
        <span className="caption">Level</span>
        <div className="flex gap-[3px]">
          <button type="button" className="tibia-btn" aria-label="Menos um level" disabled={player.level <= 1} onClick={() => set({ level: player.level - 1 })}>−</button>
          <NumberField label="Level" min={1} max={9999} value={player.level} onChange={(level) => set({ level })} />
          <button type="button" className="tibia-btn" aria-label="Mais um level" disabled={player.level >= 9999} onClick={() => set({ level: player.level + 1 })}>+</button>
        </div>
      </div>
      <Segmented
        legend="Dificuldade"
        value={player.difficulty}
        options={(Object.keys(DIFFICULTIES) as Difficulty[]).map((id) => ({ id, text: DIFFICULTIES[id].label }))}
        onChange={(difficulty) => set({ difficulty })}
      />
      <div>
        <span className="caption" aria-hidden="true">Risco</span>
        <button type="button" className="tibia-btn elite" aria-pressed={player.elite} title="A criatura causa +75% de dano e recebe 25% menos" onClick={() => set({ elite: !player.elite })}>
          {player.elite && <Skull />} Elite
        </button>
      </div>
      <div role="group" aria-label="Reroll Tokens">
        <span className="caption">Reroll Tokens</span>
        <div className="flex gap-[3px]">
          <button type="button" className="tibia-btn" aria-label="Menos um token" disabled={rerollTokens <= 0} onClick={() => set({ rerollTokens: rerollTokens - 1 })}>−</button>
          <output className={`tibia-inset flex w-11 items-center ${rerollTokens === 0 ? 'is-empty' : ''}`} title={rerollTokens === 0 ? 'Você está sem tokens' : undefined}>{rerollTokens}</output>
          <button type="button" className="tibia-btn" aria-label="Mais um token" disabled={rerollTokens >= tokenCap} onClick={() => set({ rerollTokens: rerollTokens + 1 })}>+</button>
          <button
            type="button"
            className="tibia-btn ghost"
            title="Trocar o limite entre 10 e 20"
            onClick={() => {
              const cap = tokenCap === 10 ? 20 : 10;
              set({ tokenCap: cap, rerollTokens: Math.min(rerollTokens, cap) });
            }}
          >
            Limite {tokenCap}
          </button>
          <button type="button" className="tibia-btn" title="Limpa as três tasks" onClick={onClear}>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M2.5 9.5L9 3L13.5 7.5L8 13H5.5ZM6 6L10.5 10.5M7 13.2H14" /></svg>
            Limpar
          </button>
        </div>
      </div>
    </section>
  );
}
