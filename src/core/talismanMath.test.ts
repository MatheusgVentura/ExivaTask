import { expect, it } from 'vitest';
import { TALISMAN_MAX, affordableUpgrades, nextCost, talismanBonus } from './talismanMath';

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
