import type { Difficulty, Element, LevelGroup, Tier, Vocation } from './types';

/** Elementos que cada vocação usa de verdade para caçar. */
export const VOCATIONS: Record<Vocation, { label: string; elements: Element[]; levelGroup: LevelGroup }> = {
  ED: { label: 'Elder Druid', elements: ['ice', 'earth'], levelGroup: 'mage' },
  MS: { label: 'Master Sorcerer', elements: ['fire', 'energy', 'death'], levelGroup: 'mage' },
  EK: { label: 'Elite Knight', elements: ['physical'], levelGroup: 'knight' },
  RP: { label: 'Royal Paladin', elements: ['holy', 'physical'], levelGroup: 'paladin' },
  // O elemento do Monk vem da arma equipada (elemental bond), então ele pode trocar entre estes três.
  // A wiki não traz level para Monk; usa o de Knight por também lutar corpo a corpo.
  MO: { label: 'Monk', elements: ['physical', 'energy', 'earth'], levelGroup: 'knight' },
};

/**
 * Tier = estrelas do escudo da bounty. No RubinOT, 2 estrelas pagam 4x e sem escudo paga 1x
 * (visto no jogo). 2x e 8x vêm do Tibia original.
 */
export const TIERS: Record<Tier, { label: string; stars: number; multiplier: number; bonus: number }> = {
  none: { label: 'Sem escudo', stars: 0, multiplier: 1, bonus: 0 },
  silver: { label: 'Prata', stars: 1, multiplier: 2, bonus: 6 },
  gold: { label: 'Ouro', stars: 2, multiplier: 4, bonus: 12 },
  platinum: { label: 'Platina', stars: 3, multiplier: 8, bonus: 18 },
};

/** Pontos de uma task sem escudo. Especialista (16) confere com o RubinOT; o resto é do Tibia original. */
export const DIFFICULTIES: Record<Difficulty, { label: string; points: number; bestiary: string[] }> = {
  beginner: { label: 'Iniciante', points: 3, bestiary: ['Easy'] },
  adept: { label: 'Adepto', points: 7, bestiary: ['Easy', 'Medium'] },
  expert: { label: 'Especialista', points: 16, bestiary: ['Medium', 'Hard'] },
  master: { label: 'Mestre', points: 27, bestiary: ['Hard', 'Challenging'] },
};

/** Elite: os 25% aparecem no RubinOT; os 75% vêm do Tibia original. A criatura bate mais e recebe menos dano. */
export const ELITE = { damageTaken: 1.75, damageDealt: 0.75 };

/** Pesos provisórios: ajuste aqui conforme a experiência no RubinOT. */
export const SCORE = {
  weights: { survival: 45, element: 30, efficiency: 25 },
  verdict: { take: 70, ok: 45 },
  /** Quanto o Elite aumenta o level exigido. */
  eliteLevelFactor: 1.5,
  /** level / exigido: abaixo de `zero` a sobrevivência é 0; a partir de `full` é 1. */
  survivalRange: { zero: 0.7, full: 1.2 },
  /** Mínimo de level / exigido para passar no filtro de sobrevivência. */
  safeRatio: 0.9,
  unsafeCap: 35,
  lethalChainCap: 20,
  /** Criatura marcada como armadilha: nunca passa disto. */
  trapCap: 20,
  /** Pontos da favorita, só se ela for segura. */
  favoriteBonus: 5,
  chainPenalty: 6,
  manaDrainPenalty: 4,
  /** % de dano que vale 0 e 1 na nota de elemento. */
  elementRange: { zero: 60, full: 120 },
  /** HP por level do personagem que zera a nota de eficiência. */
  hpPerLevel: 40,
  /** Level mínimo estimado = fator * raiz(HP). Descarta levels de área baixos demais. */
  floorFactor: 1.35,
  /** Sem hunt confiável: level = factor * HP^power, curva ajustada às hunts da wiki. */
  levelCurve: { factor: 1.55, power: 0.57 },
  /** Mediana das hunts da wiki para criaturas Challenging. */
  challengingLevel: 600,
};
