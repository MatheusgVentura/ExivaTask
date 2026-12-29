import { DIFFICULTIES, TIERS, VOCATIONS } from './core/config';
import type { PlayerState, Slot } from './core/types';

export interface AppState {
  player: PlayerState;
  slots: Slot[];
}

const KEY = 'exivatask:v1';
const DEFAULT: AppState = {
  player: { vocation: 'ED', level: 200, difficulty: 'expert', elite: false, rerollTokens: 5, tokenCap: 10 },
  slots: [0, 1, 2].map(() => ({ creature: '', tier: 'none' as const })),
};

const int = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback;

/** Lê o estado salvo e troca qualquer valor inválido pelo padrão. */
export function loadState(): AppState {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<AppState> | null;
    const p = saved?.player;
    const tokenCap = p?.tokenCap === 20 ? 20 : 10;
    return {
      player: {
        vocation: p && Object.hasOwn(VOCATIONS, p.vocation) ? p.vocation : DEFAULT.player.vocation,
        level: int(p?.level, 1, 9999, DEFAULT.player.level),
        difficulty: p && Object.hasOwn(DIFFICULTIES, p.difficulty) ? p.difficulty : DEFAULT.player.difficulty,
        elite: p?.elite === true,
        tokenCap,
        rerollTokens: int(p?.rerollTokens, 0, tokenCap, DEFAULT.player.rerollTokens),
      },
      slots: DEFAULT.slots.map((fallback, i) => {
        const slot = saved?.slots?.[i];
        return {
          creature: typeof slot?.creature === 'string' ? slot.creature : fallback.creature,
          tier: slot && Object.hasOwn(TIERS, slot.tier) ? slot.tier : fallback.tier,
        };
      }),
    };
  } catch {
    return DEFAULT;
  }
}

export function saveState(state: AppState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Sem armazenamento disponível: o app continua, só não lembra os valores.
  }
}
