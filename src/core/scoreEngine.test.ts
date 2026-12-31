import { describe, expect, it } from 'vitest';
import data from '../data/creatures.json';
import { DIFFICULTIES, TIERS, VOCATIONS } from './config';
import { spriteSlug } from './creatures';
import { bountyPoints, estimateFloor, estimateLevel, evaluate, inDifficulty } from './scoreEngine';
import type { Creature, Difficulty, PlayerState, Tier, Vocation } from './types';

const creatures = data as Creature[];
const get = (name: string) => creatures.find((c) => c.name === name)!;
const player = (over: Partial<PlayerState> = {}): PlayerState => ({
  vocation: 'ED', level: 200, difficulty: 'expert', elite: false, rerollTokens: 5, tokenCap: 10, ...over,
});

describe('sobrevivência', () => {
  it('ignora o level de área baixo demais para a criatura', () => {
    for (const name of ['Dragon Lord', 'Warlock', 'Demon']) {
      const result = evaluate(get(name), 'none', player({ vocation: 'EK' }));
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
    expect(evaluate(get('Demon'), 'platinum', p).score).toBe(evaluate(get('Demon'), 'none', p).score);
  });

  it('Elite aumenta o level exigido e baixa o score perto do limite', () => {
    const base = evaluate(get('Demon'), 'none', player({ level: 150 }));
    const elite = evaluate(get('Demon'), 'none', player({ level: 150, elite: true }));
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
    const result = evaluate({ ...get('Demon'), respawns: [] }, 'none', player());
    expect(result.respawn).toBeNull();
    expect(result.baseLevel).toBe(estimateLevel(get('Demon')));
  });

  it('nunca trata criatura Challenging como segura em level baixo', () => {
    const challenging = creatures.filter((c) => c.bestiary === 'Challenging');
    expect(challenging.length).toBeGreaterThan(50);
    for (const creature of challenging) {
      expect(evaluate(creature, 'platinum', player({ level: 250 })).verdict, creature.name).toBe('REROLL');
    }
  });
});

describe('elementos', () => {
  it('escolhe o melhor elemento da vocação', () => {
    expect(evaluate(get('Demon'), 'none', player()).bestElement).toEqual({ element: 'ice', percent: 112 });
    expect(evaluate(get('Demon'), 'none', player({ vocation: 'MS' })).bestElement).toEqual({ element: 'death', percent: 80 });
  });

  it('avisa quando a criatura é imune à vocação', () => {
    const result = evaluate(get('Burster Spectre'), 'none', player({ vocation: 'EK', level: 600 }));
    expect(result.alerts.some((a) => a.text.startsWith('Imune a todos'))).toBe(true);
    expect(result.verdict).not.toBe('PEGAR');
  });
});

describe('tier', () => {
  it('melhora o score de uma criatura segura', () => {
    const p = player({ level: 150 });
    const scores = (['none', 'silver', 'gold', 'platinum'] as Tier[]).map((t) => evaluate(get('Demon'), t, p).score);
    expect(scores).toEqual([...scores].sort((a, b) => a - b));
    expect(scores[3]).toBeGreaterThan(scores[0]);
  });
});

it('fica entre 0 e 100 para toda a base, e mais level nunca piora o score', () => {
  for (const creature of creatures) {
    for (const vocation of Object.keys(VOCATIONS) as Vocation[]) {
      let previous = 0;
      for (const level of [1, 8, 50, 100, 200, 400, 1000]) {
        const { score } = evaluate(creature, 'none', player({ vocation, level }));
        expect(score).toBeGreaterThanOrEqual(previous);
        expect(score).toBeLessThanOrEqual(100);
        previous = score;
      }
    }
  }
});

describe('ajuste manual', () => {
  const p = player({ level: 300 });
  const bulltaur = get('Bulltaur Forgepriest');
  const hunt = { name: 'Bulltaur Lair', city: 'Venore' };

  it('troca o level da wiki e muda o veredito', () => {
    expect(evaluate(bulltaur, 'none', p)).toMatchObject({ score: 31, verdict: 'REROLL', wikiRequiredLevel: null });
    const result = evaluate(bulltaur, 'none', p, { level: { value: 280, hunt } });
    expect(result).toMatchObject({ score: 66, verdict: 'OK', requiredLevel: 280, wikiRequiredLevel: 400, respawn: hunt });
  });

  it('vale igual para todas as vocações e ainda soma o Elite', () => {
    for (const vocation of Object.keys(VOCATIONS) as Vocation[]) {
      const over = { level: { value: 280, hunt } };
      expect(evaluate(bulltaur, 'none', player({ vocation }), over).requiredLevel).toBe(280);
      expect(evaluate(bulltaur, 'none', player({ vocation, elite: true }), over).requiredLevel).toBe(420);
    }
  });

  it('armadilha é sempre Reroll', () => {
    for (const creature of creatures) {
      const result = evaluate(creature, 'platinum', player({ level: 1000 }), { mark: 'trap' });
      expect(result.score).toBeLessThanOrEqual(20);
      expect(result.verdict).toBe('REROLL');
    }
  });

  it('favorita só ganha pontos se for segura', () => {
    expect(evaluate(get('Vulcongra'), 'none', p, { mark: 'favorite' }).score).toBe(evaluate(get('Vulcongra'), 'none', p).score + 5);
    expect(evaluate(bulltaur, 'none', p, { mark: 'favorite' }).score).toBe(evaluate(bulltaur, 'none', p).score);
  });
});

it('gera o nome do arquivo do sprite', () => {
  expect(['Demon', "Knight's Apparition", 'Butterfly (Blue)'].map(spriteSlug)).toEqual(['demon', 'knight-s-apparition', 'butterfly']);
});

describe('recompensa', () => {
  it('bate com a janela de Bounty Tasks do RubinOT', () => {
    expect(bountyPoints(get('Crypt Warden'), 'gold', 'expert')).toBe(64);
    expect(bountyPoints(get('Vulcongra'), 'none', 'expert')).toBe(16);
    expect(bountyPoints(get('Bulltaur Forgepriest'), 'none', 'expert')).toBe(16);
    expect(bountyPoints(get('Rotworm'), 'none', 'expert')).toBeNull();
  });

  it('toda criatura cai em pelo menos uma dificuldade', () => {
    const all = Object.keys(DIFFICULTIES) as Difficulty[];
    for (const creature of creatures) expect(all.some((d) => inDifficulty(creature, d)), creature.name).toBe(true);
  });
});
