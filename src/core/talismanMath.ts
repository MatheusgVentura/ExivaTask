/**
 * Bounty Talisman. Os quatro atributos seguem a mesma curva de custo: 5, 17, 29, 41...
 * Valores do Tibia original, ainda não conferidos no RubinOT.
 */
export type TalismanStat = 'damage' | 'leech' | 'loot' | 'bestiary';

/** Upgrades já comprados em cada atributo. */
export type TalismanLevels = Record<TalismanStat, number>;

export const TALISMAN_STATS: Record<TalismanStat, { label: string; base: number; step: number }> = {
  damage: { label: 'Damage Boost', base: 2.5, step: 0.5 },
  leech: { label: 'Life Leech', base: 2.5, step: 0.5 },
  loot: { label: 'Loot Boost', base: 2.5, step: 0.5 },
  bestiary: { label: 'Bestiary Boost', base: 5, step: 1 },
};

/** 95 upgrades levam 2,5% a 50% (Bestiary: 5% a 100%). */
export const TALISMAN_MAX = 95;
const FIRST_COST = 5;
const COST_STEP = 12;

export const ELITE_GOALS = [
  { label: 'Limite de 20 Reroll Tokens', cost: 1000 },
  { label: 'Talisman nas Weekly Tasks', cost: 2500 },
];

/** Bônus em % com `level` upgrades. */
export const talismanBonus = (stat: TalismanStat, level: number) =>
  TALISMAN_STATS[stat].base + TALISMAN_STATS[stat].step * level;

/** Custo do próximo upgrade, ou null se já está no máximo. */
export const nextCost = (level: number) => (level >= TALISMAN_MAX ? null : FIRST_COST + COST_STEP * level);

/** Quantos upgrades seguidos do mesmo atributo os pontos pagam. */
export function affordableUpgrades(level: number, points: number) {
  let count = 0;
  let left = points;
  for (let cost = nextCost(level); cost !== null && cost <= left; cost = nextCost(level + count)) {
    left -= cost;
    count += 1;
  }
  return count;
}
