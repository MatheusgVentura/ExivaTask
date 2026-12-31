import { describe, expect, it } from 'vitest';
import { TALISMAN_GOALS, TALISMAN_MAX, affordableUpgrades, nextCost, planUpgrades, talismanBonus } from './talismanMath';
import type { TalismanGoal } from './talismanMath';

it('segue a progressão de custo 5, 17, 29, 41 e para no máximo', () => {
  expect([0, 1, 2, 3].map(nextCost)).toEqual([5, 17, 29, 41]);
  expect(nextCost(TALISMAN_MAX)).toBeNull();
});

it('do zero ao máximo custa 54.055 pontos', () => {
  expect(affordableUpgrades(0, 54_055)).toBe(TALISMAN_MAX);
  expect(affordableUpgrades(0, 54_054)).toBe(TALISMAN_MAX - 1);
  expect(affordableUpgrades(0, 9_999_999)).toBe(TALISMAN_MAX);
});

it('conta quantos upgrades os pontos pagam', () => {
  expect(affordableUpgrades(0, 4)).toBe(0);
  expect(affordableUpgrades(0, 22)).toBe(2);
  expect(affordableUpgrades(3, 240)).toBe(4);
  expect(affordableUpgrades(20, 240)).toBe(0);
});

it('calcula o bônus do início ao máximo', () => {
  expect([talismanBonus('damage', 0), talismanBonus('damage', 15), talismanBonus('damage', TALISMAN_MAX)]).toEqual([2.5, 10, 50]);
  expect([talismanBonus('bestiary', 0), talismanBonus('bestiary', TALISMAN_MAX)]).toEqual([5, 100]);
});

describe('otimizador', () => {
  const zero = { damage: 0, leech: 0, loot: 0, bestiary: 0 };
  const goals = Object.keys(TALISMAN_GOALS) as TalismanGoal[];

  it('monta o plano de XP do desenho', () => {
    expect(planUpgrades({ damage: 15, leech: 3, loot: 0, bestiary: 20 }, 240, 'xp')).toEqual({
      steps: [{ stat: 'damage', from: 15, to: 16, cost: 185 }, { stat: 'leech', from: 3, to: 4, cost: 41 }],
      levels: { damage: 16, leech: 4, loot: 0, bestiary: 20 },
      spent: 226,
      left: 14,
      next: { stat: 'damage', missing: 183 },
    });
  });

  it('nunca gasta mais do que tem nem compra fora do objetivo', () => {
    for (const goal of goals) {
      for (const points of [0, 4, 5, 100, 2500, 60_000]) {
        const plan = planUpgrades(zero, points, goal);
        expect(plan.spent + plan.left).toBe(points);
        expect(plan.left).toBeGreaterThanOrEqual(0);
        expect(plan.steps.reduce((sum, s) => sum + s.cost, 0)).toBe(plan.spent);
        for (const step of plan.steps) expect(TALISMAN_GOALS[goal].weights[step.stat]).toBeGreaterThan(0);
        if (plan.next) expect(plan.next.missing).toBeGreaterThan(0);
      }
    }
  });

  it('nenhuma outra divisão do mesmo gasto vale mais', () => {
    for (const points of [100, 700, 3000]) {
      const plan = planUpgrades(zero, points, 'xp');
      const total = (level: number) => 6 * level * level - level;
      let best = 0;
      for (let damage = 0; total(damage) <= plan.spent; damage++) {
        for (let leech = 0; total(damage) + total(leech) <= plan.spent; leech++) best = Math.max(best, 4 * damage + leech);
      }
      expect(4 * plan.levels.damage + plan.levels.leech).toBe(best);
    }
  });

  it('para quando os atributos do objetivo chegam ao máximo', () => {
    const plan = planUpgrades(zero, 200_000, 'xp');
    expect(plan.levels).toEqual({ damage: TALISMAN_MAX, leech: TALISMAN_MAX, loot: 0, bestiary: 0 });
    expect(plan.next).toBeNull();
  });
});
