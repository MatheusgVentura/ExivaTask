import { expect, it } from 'vitest';
import { createBackup, parseBackup, type Backup } from './storage';

const backup: Backup = {
  state: {
    player: { vocation: 'EK', level: 326, difficulty: 'master', elite: true, rerollTokens: 16, tokenCap: 20 },
    slots: [{ creature: 'Demon', tier: 'gold' }, { creature: '', tier: 'none' }, { creature: 'Vulcongra', tier: 'platinum' }],
    talisman: { points: 240, elitePoints: 1400, levels: { damage: 15, leech: 3, loot: 0, bestiary: 20 }, goal: 'profit' },
  },
  adjustments: { Demon: { mark: 'favorite' }, 'Crypt Warden': { level: { value: 220, hunt: null } } },
};

it('importa exatamente o que exportou', () => {
  expect(parseBackup(createBackup(backup))).toEqual(backup);
});

it('recusa o que não é backup do ExivaTask', () => {
  for (const text of ['', 'oi', 'null', '[]', '3', '{}', '{"app":"outro","state":{}}', '{"app":"exivatask"}']) {
    expect(parseBackup(text), text).toBeNull();
  }
});

it('troca valores inválidos pelo padrão', () => {
  const result = parseBackup(JSON.stringify({
    app: 'exivatask',
    state: { player: { vocation: 'XX', level: 'a' }, slots: 5, talisman: { levels: { damage: 999 }, goal: 'x' } },
    adjustments: { Demon: { mark: 'x' }, Dragon: null, Hydra: { mark: 'trap', level: { value: -5 } } },
  }));
  expect(result?.state.player).toMatchObject({ vocation: 'ED', level: 200 });
  expect(result?.state.slots).toHaveLength(3);
  expect(result?.state.talisman).toMatchObject({ goal: 'xp', levels: { damage: 95 } });
  expect(result?.adjustments).toEqual({ Hydra: { mark: 'trap', level: { value: 1, hunt: null } } });
});
