import { describe, expect, it } from 'vitest';
import data from '../data/creatures.json';
import { TIERS, VOCATIONS } from './config';
import { estimateFloor, evaluate } from './scoreEngine';
import type { Creature, PlayerState, Tier, Vocation } from './types';

const creatures = data as Creature[];
const get = (name: string) => creatures.find((c) => c.name === name)!;
const player = (over: Partial<PlayerState> = {}): PlayerState => ({
  vocation: 'ED', level: 200, elite: false, rerollTokens: 5, tokenCap: 10, ...over,
});

describe('sobrevivência', () => {
  it('ignora o level de área baixo demais para a criatura', () => {
    for (const name of ['Dragon Lord', 'Warlock', 'Demon']) {
      const result = evaluate(get(name), 'bronze', player({ vocation: 'EK' }));
      expect(result.baseLevel).toBeGreaterThanOrEqual(estimateFloor(get(name).hp));
    }
  });

  it('manda reroll quando o level é muito baixo, em qualquer tier', () => {
    for (const tier of Object.keys(TIERS) as Tier[]) {
      const result = evaluate(get('Demon'), tier, player({ level: 60 }));
      expect(result.safe).toBe(false);
      expect(result.verdict).toBe('REROLL');
    }
  });

  it('não dá bônus de tier a uma criatura insegura', () => {
    const p = player({ level: 60 });
    expect(evaluate(get('Demon'), 'platinum', p).score).toBe(evaluate(get('Demon'), 'bronze', p).score);
  });

  it('Elite aumenta o level exigido e baixa o score perto do limite', () => {
    const base = evaluate(get('Demon'), 'bronze', player({ level: 150 }));
    const elite = evaluate(get('Demon'), 'bronze', player({ level: 150, elite: true }));
    expect(elite.requiredLevel).toBeGreaterThan(base.requiredLevel);
    expect(elite.score).toBeLessThan(base.score);
  });

  it('Elite nunca melhora o score', () => {
    for (const creature of creatures) {
      for (const level of [50, 150, 400, 1000]) {
        const base = evaluate(creature, 'gold', player({ level })).score;
        expect(evaluate(creature, 'gold', player({ level, elite: true })).score).toBeLessThanOrEqual(base);
      }
    }
  });

  it('corta criaturas com chain letal mesmo em level alto', () => {
    const lethal: Creature = { ...get('Dragon Lord'), tags: ['chain_solo_lethal'] };
    const result = evaluate(lethal, 'platinum', player({ level: 1000 }));
    expect(result.score).toBeLessThanOrEqual(20);
    expect(result.verdict).toBe('REROLL');
  });

  it('usa o level estimado quando não há respawn', () => {
    const result = evaluate({ ...get('Demon'), respawns: [] }, 'bronze', player());
    expect(result.respawn).toBeNull();
    expect(result.baseLevel).toBe(estimateFloor(8200));
  });
});

describe('elementos', () => {
  it('escolhe o melhor elemento da vocação', () => {
    expect(evaluate(get('Demon'), 'bronze', player()).bestElement).toEqual({ element: 'ice', percent: 112 });
    expect(evaluate(get('Demon'), 'bronze', player({ vocation: 'MS' })).bestElement).toEqual({ element: 'death', percent: 80 });
  });

  it('avisa quando a criatura é imune à vocação', () => {
    const result = evaluate(get('Burster Spectre'), 'bronze', player({ vocation: 'EK', level: 600 }));
    expect(result.alerts.some((a) => a.text.startsWith('Imune a todos'))).toBe(true);
    expect(result.verdict).not.toBe('PEGAR');
  });
});

describe('tier', () => {
  it('melhora o score de uma criatura segura', () => {
    const p = player({ level: 150 });
    const scores = (['bronze', 'silver', 'gold', 'platinum'] as Tier[]).map((t) => evaluate(get('Demon'), t, p).score);
    expect(scores).toEqual([...scores].sort((a, b) => a - b));
    expect(scores[3]).toBeGreaterThan(scores[0]);
  });
});

it('fica entre 0 e 100 para toda a base, e mais level nunca piora o score', () => {
  for (const creature of creatures) {
    for (const vocation of Object.keys(VOCATIONS) as Vocation[]) {
      let previous = 0;
      for (const level of [1, 8, 50, 100, 200, 400, 1000]) {
        const { score } = evaluate(creature, 'bronze', player({ vocation, level }));
        expect(score).toBeGreaterThanOrEqual(previous);
        expect(score).toBeLessThanOrEqual(100);
        previous = score;
      }
    }
  }
});
