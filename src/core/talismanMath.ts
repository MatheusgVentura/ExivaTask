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

export type TalismanGoal = 'xp' | 'profit' | 'bestiary' | 'survival';

/** Quanto vale um nível de cada atributo para o objetivo. Quem não aparece fica fora do plano. */
export const TALISMAN_GOALS: Record<TalismanGoal, { label: string; weights: Partial<TalismanLevels> }> = {
  xp: { label: 'XP rápida', weights: { damage: 4, leech: 1 } },
  profit: { label: 'Lucro', weights: { loot: 4, damage: 1 } },
  bestiary: { label: 'Bestiary', weights: { bestiary: 4, damage: 1 } },
  survival: { label: 'Sobrevivência', weights: { leech: 4, damage: 1 } },
};

export interface TalismanPlan {
  /** Compras agrupadas por atributo, do mais importante para o menos. */
  steps: { stat: TalismanStat; from: number; to: number; cost: number }[];
  levels: TalismanLevels;
  spent: number;
  left: number;
  /** Próxima compra ideal, ou null se os atributos do objetivo estão no máximo. */
  next: { stat: TalismanStat; missing: number } | null;
}

/**
 * Compra sempre o nível com mais valor por ponto. Quando os pontos não pagam o melhor,
 * para e guarda, em vez de gastar em algo pior.
 */
export function planUpgrades(levels: TalismanLevels, points: number, goal: TalismanGoal): TalismanPlan {
  const weights = Object.entries(TALISMAN_GOALS[goal].weights) as [TalismanStat, number][];
  const after = { ...levels };
  let left = points;
  const best = () => {
    let pick: { stat: TalismanStat; cost: number; value: number } | null = null;
    for (const [stat, weight] of weights) {
      const cost = nextCost(after[stat]);
      if (cost !== null && (!pick || weight / cost > pick.value)) pick = { stat, cost, value: weight / cost };
    }
    return pick;
  };

  const spentOn: Partial<TalismanLevels> = {};
  let pick = best();
  while (pick && pick.cost <= left) {
    left -= pick.cost;
    after[pick.stat] += 1;
    spentOn[pick.stat] = (spentOn[pick.stat] ?? 0) + pick.cost;
    pick = best();
  }

  return {
    steps: weights.flatMap(([stat]) => {
      const cost = spentOn[stat];
      return cost ? [{ stat, from: levels[stat], to: after[stat], cost }] : [];
    }),
    levels: after,
    spent: points - left,
    left,
    next: pick && { stat: pick.stat, missing: pick.cost - left },
  };
}
