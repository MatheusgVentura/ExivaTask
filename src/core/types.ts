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

export interface Alert {
  severity: 'danger' | 'warning' | 'info';
  text: string;
}

export interface EvalResult {
  score: number;
  verdict: Verdict;
  safe: boolean;
  bestElement: { element: Element; percent: number };
  respawn: { name: string; city: string } | null;
  /** Level de referência antes dos modificadores. */
  baseLevel: number;
  /** Level exigido já com Elite. */
  requiredLevel: number;
  alerts: Alert[];
}
