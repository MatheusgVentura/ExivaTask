import { DIFFICULTIES, TIERS, VOCATIONS } from './core/config';
import { TALISMAN_GOALS, TALISMAN_MAX, type TalismanGoal, type TalismanLevels } from './core/talismanMath';
import type { Adjustment, Adjustments, Hunt, PlayerState, Slot } from './core/types';

export interface TalismanState {
  points: number;
  elitePoints: number;
  levels: TalismanLevels;
  goal: TalismanGoal;
}

export interface AppState {
  player: PlayerState;
  slots: Slot[];
  talisman: TalismanState;
}

const KEY = 'exivatask:v1';
const ADJUSTMENTS_KEY = 'exivatask:ajustes:v1';
const DEFAULT: AppState = {
  player: { vocation: 'ED', level: 200, difficulty: 'expert', elite: false, rerollTokens: 5, tokenCap: 10 },
  slots: [0, 1, 2].map(() => ({ creature: '', tier: 'none' as const })),
  talisman: { points: 0, elitePoints: 0, levels: { damage: 0, leech: 0, loot: 0, bestiary: 0 }, goal: 'xp' },
};

const int = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback;

/** Troca qualquer valor inválido pelo padrão. */
function parseState(raw: unknown): AppState {
  const saved = raw as Partial<AppState> | null;
  const p = saved?.player;
  const t = saved?.talisman;
  const upgrades = (stat: keyof TalismanLevels) => int(t?.levels?.[stat], 0, TALISMAN_MAX, 0);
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
    talisman: {
      points: int(t?.points, 0, 9_999_999, 0),
      elitePoints: int(t?.elitePoints, 0, 9_999_999, 0),
      levels: { damage: upgrades('damage'), leech: upgrades('leech'), loot: upgrades('loot'), bestiary: upgrades('bestiary') },
      goal: t && Object.hasOwn(TALISMAN_GOALS, t.goal) ? t.goal : DEFAULT.talisman.goal,
    },
  };
}

const isHunt = (value: unknown): value is Hunt => {
  const hunt = value as Hunt | null;
  return typeof hunt?.name === 'string' && typeof hunt.city === 'string';
};

/** Descarta os ajustes inválidos. */
function parseAdjustments(raw: unknown): Adjustments {
  const result: Adjustments = {};
  if (typeof raw !== 'object' || raw === null) return result;
  for (const [name, saved] of Object.entries(raw) as [string, Adjustment | null][]) {
    const adjustment: Adjustment = {};
    if (saved?.mark === 'favorite' || saved?.mark === 'trap') adjustment.mark = saved.mark;
    const value = int(saved?.level?.value, 1, 9999, 0);
    if (value) adjustment.level = { value, hunt: isHunt(saved?.level?.hunt) ? saved.level.hunt : null };
    if (adjustment.mark || adjustment.level) result[name] = adjustment;
  }
  return result;
}

function load(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem armazenamento disponível: o app continua, só não lembra os valores.
  }
}

export const loadState = () => parseState(load(KEY));
/** Ajustes manuais, guardados à parte da base e do personagem. */
export const loadAdjustments = () => parseAdjustments(load(ADJUSTMENTS_KEY));
export const saveState = (state: AppState) => save(KEY, state);
export const saveAdjustments = (adjustments: Adjustments) => save(ADJUSTMENTS_KEY, adjustments);

export interface Backup {
  state: AppState;
  adjustments: Adjustments;
}

export const createBackup = (backup: Backup) => JSON.stringify({ app: 'exivatask', version: 1, ...backup }, null, 2);

/** Lê um arquivo exportado, ou null se não for do ExivaTask. */
export function parseBackup(text: string): Backup | null {
  try {
    const raw = JSON.parse(text) as { app?: unknown; state?: unknown; adjustments?: unknown } | null;
    if (raw?.app !== 'exivatask' || typeof raw.state !== 'object' || raw.state === null) return null;
    return { state: parseState(raw.state), adjustments: parseAdjustments(raw.adjustments) };
  } catch {
    return null;
  }
}
