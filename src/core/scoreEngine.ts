import { DIFFICULTIES, ELITE, SCORE, TIERS, VOCATIONS } from './config';
import type { Alert, Creature, Difficulty, EvalResult, PlayerState, Tier, Verdict } from './types';

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const scale = (value: number, range: { zero: number; full: number }) =>
  clamp01((value - range.zero) / (range.full - range.zero));

export const estimateFloor = (hp: number) => Math.round(SCORE.floorFactor * Math.sqrt(hp));

/** Level estimado quando a wiki não tem uma hunt confiável. */
export const estimateLevel = ({ hp, bestiary }: Creature) =>
  bestiary === 'Challenging'
    ? SCORE.challengingLevel
    : Math.round(SCORE.levelCurve.factor * hp ** SCORE.levelCurve.power);

export const inDifficulty = (creature: Creature, difficulty: Difficulty) =>
  DIFFICULTIES[difficulty].bestiary.includes(creature.bestiary) &&
  !(difficulty === 'beginner' && creature.occurrence === 'Rare');

/** Bounty Points da task, ou null se a criatura não cai nessa dificuldade. */
export const bountyPoints = (creature: Creature, tier: Tier, difficulty: Difficulty) =>
  inDifficulty(creature, difficulty) ? DIFFICULTIES[difficulty].points * TIERS[tier].multiplier : null;

/**
 * O level da wiki é da área inteira (Dragon Lord aparece em hunt de level 9).
 * Por isso só valem respawns a partir do level mínimo estimado pela vida.
 */
function pickRespawn(creature: Creature, player: PlayerState) {
  const group = VOCATIONS[player.vocation].levelGroup;
  const floor = estimateFloor(creature.hp);
  const reliable = creature.respawns
    .flatMap((r) => {
      const level = r.levels[group];
      return level !== null && level >= floor ? [{ name: r.name, city: r.city, level }] : [];
    })
    .sort((a, b) => a.level - b.level);
  return { respawn: reliable[0] ?? null, baseLevel: reliable[0]?.level ?? estimateLevel(creature) };
}

export function evaluate(creature: Creature, tier: Tier, player: PlayerState): EvalResult {
  const alerts: Alert[] = [];
  const { respawn, baseLevel } = pickRespawn(creature, player);

  const requiredLevel = Math.round(baseLevel * (player.elite ? SCORE.eliteLevelFactor : 1));
  const ratio = player.level / requiredLevel;
  const lethalChain = creature.tags.includes('chain_solo_lethal');
  const safe = ratio >= SCORE.safeRatio && !lethalChain;
  const survival = scale(ratio, SCORE.survivalRange);

  const bestElement = VOCATIONS[player.vocation].elements
    .map((element) => ({ element, percent: creature.modifiers[element] }))
    .reduce((best, current) => (current.percent > best.percent ? current : best));

  const effectiveHp = creature.hp / (player.elite ? ELITE.damageDealt : 1);
  const efficiency = clamp01(1 - effectiveHp / (player.level * SCORE.hpPerLevel)) * survival;

  let score =
    SCORE.weights.survival * survival +
    SCORE.weights.element * scale(bestElement.percent, SCORE.elementRange) +
    SCORE.weights.efficiency * efficiency;

  if (creature.tags.includes('chain')) score -= SCORE.chainPenalty;
  if (creature.tags.includes('mana_drain')) score -= SCORE.manaDrainPenalty;
  if (safe) score += TIERS[tier].bonus;
  else score = Math.min(score, SCORE.unsafeCap);
  if (lethalChain) score = Math.min(score, SCORE.lethalChainCap);
  score = Math.round(Math.min(100, Math.max(0, score)));

  if (!safe && !lethalChain) {
    alerts.push({ severity: 'danger', text: `Risco de morte: o level seguro estimado é ${requiredLevel}` });
  }
  if (lethalChain) alerts.push({ severity: 'danger', text: 'Chain letal para quem caça solo' });
  if (!safe && tier !== 'none') {
    alerts.push({ severity: 'warning', text: `Bônus de ${TIERS[tier].label} ignorado: não passou no filtro de sobrevivência` });
  }
  if (bestElement.percent <= 0) {
    alerts.push({ severity: 'danger', text: 'Imune a todos os elementos da sua vocação' });
  } else if (bestElement.percent < 80) {
    alerts.push({ severity: 'warning', text: 'Resistente aos elementos da sua vocação' });
  }
  if (creature.tags.includes('chain')) alerts.push({ severity: 'warning', text: 'Tem ataque em chain' });
  if (creature.tags.includes('mana_drain')) alerts.push({ severity: 'warning', text: 'Drena mana' });
  if (creature.tags.includes('sense_invis')) alerts.push({ severity: 'info', text: 'Vê invisível' });
  if (creature.tags.includes('para_immune')) alerts.push({ severity: 'info', text: 'Imune a paralyze' });
  if (!respawn) alerts.push({ severity: 'info', text: 'Sem respawn confiável: level estimado pela vida' });

  const verdict: Verdict =
    score >= SCORE.verdict.take ? 'PEGAR' : score >= SCORE.verdict.ok ? 'OK' : 'REROLL';

  return {
    score,
    verdict,
    safe,
    bestElement,
    respawn: respawn && { name: respawn.name, city: respawn.city },
    baseLevel,
    requiredLevel,
    alerts,
  };
}
