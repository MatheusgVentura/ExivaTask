import data from '../data/creatures.json';
import type { Creature } from './types';

export const creatures = data as Creature[];
const byName = new Map(creatures.map((c) => [c.name.toLowerCase(), c]));

export const findCreature = (name: string) => byName.get(name.trim().toLowerCase());

/** Quem começa com o texto vem antes de quem só o contém. */
export function searchCreatures(text: string, pool: Creature[], limit = 8) {
  const term = text.trim().toLowerCase();
  const starts = pool.filter((c) => c.name.toLowerCase().startsWith(term));
  const contains = pool.filter((c) => c.name.toLowerCase().indexOf(term) > 0);
  return [...starts, ...contains].slice(0, limit);
}
