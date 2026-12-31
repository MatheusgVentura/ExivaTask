export type Vocation = 'ED' | 'MS' | 'EK' | 'RP' | 'MO';
export type Element = 'physical' | 'earth' | 'fire' | 'death' | 'energy' | 'holy' | 'ice';
export type Tier = 'none' | 'silver' | 'gold' | 'platinum';
export type Difficulty = 'beginner' | 'adept' | 'expert' | 'master';
export type Verdict = 'PEGAR' | 'OK' | 'REROLL';
export type LevelGroup = 'knight' | 'paladin' | 'mage';
export type CreatureTag = 'sense_invis' | 'para_immune' | 'mana_drain' | 'chain' | 'chain_solo_lethal';

export interface Respawn {
  name: string;
  city: string;
  levels: Record<LevelGroup, number | null>;
}

export interface Creature {
  name: string;
  hp: number;
  xp: number;
  /** Classe do Bestiary: Dragon, Undead... */
  class: string;
  bestiary: string;
  occurrence: string;
  /** Dano recebido por elemento, em %. 100 = neutro, 0 = imune, negativo = cura. */
  modifiers: Record<Element, number>;
  tags: CreatureTag[];
  respawns: Respawn[];
}

export interface PlayerState {
  vocation: Vocation;
  level: number;
  difficulty: Difficulty;
  elite: boolean;
  rerollTokens: number;
  tokenCap: 10 | 20;
}

export interface Slot {
  creature: string;
  tier: Tier;
}

export interface Hunt {
  name: string;
  city: string;
}

export type Mark = 'favorite' | 'trap';

/** Ajuste manual de uma criatura para o RubinOT. Vale para todas as vocações. */
export interface Adjustment {
  mark?: Mark;
  /** Substitui o level da wiki. `hunt` é null quando a wiki não tem hunt confiável. */
  level?: { value: number; hunt: Hunt | null };
}

/** Ajustes por nome de criatura. */
export type Adjustments = Record<string, Adjustment>;

export interface Alert {
  severity: 'danger' | 'warning' | 'good' | 'info';
  text: string;
}

export interface EvalResult {
  score: number;
  verdict: Verdict;
  safe: boolean;
  bestElement: { element: Element; percent: number };
  respawn: Hunt | null;
  /** Level de referência antes dos modificadores: o ajustado, se houver, ou o da wiki. */
  baseLevel: number;
  /** Level exigido já com Elite. */
  requiredLevel: number;
  /** Level que a wiki exigiria (já com Elite), só quando foi ajustado. */
  wikiRequiredLevel: number | null;
  alerts: Alert[];
}
