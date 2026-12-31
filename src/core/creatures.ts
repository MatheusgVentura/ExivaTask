import data from '../data/creatures.json';
import type { Creature } from './types';

export const creatures = data as Creature[];
const byName = new Map(creatures.map((c) => [c.name.toLowerCase(), c]));

export const findCreature = (name: string) => byName.get(name.trim().toLowerCase());

/** Nome do arquivo do sprite. Mesma regra de scripts/fetch_sprites.py. */
export const spriteSlug = (name: string) =>
  name.toLowerCase().replace(/\s*\(.*\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Quem começa com o texto vem antes de quem só o contém. */
export function searchCreatures(text: string, pool: Creature[], limit = 40) {
  const term = text.trim().toLowerCase();
  const starts = pool.filter((c) => c.name.toLowerCase().startsWith(term));
  const contains = pool.filter((c) => c.name.toLowerCase().indexOf(term) > 0);
  return [...starts, ...contains].slice(0, limit);
}
