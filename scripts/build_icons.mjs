// Copia do pacote game-icons (CC BY 3.0, game-icons.net) só os ícones usados no app.
// Uso: npm run icons
import { readFileSync, writeFileSync } from 'node:fs';

const NAMES = {
  // Emblemas por classe do Bestiary
  Amphibic: 'frog', Aquatic: 'angler-fish', Bird: 'eagle-head', Construct: 'golem-head', Demon: 'daemon-skull',
  Dragon: 'dragon-head', Elemental: 'fire-ring', 'Extra Dimensional': 'magic-portal', Fey: 'fairy', Giant: 'cyclops',
  Human: 'visored-helm', Humanoid: 'orc-head', Inkborn: 'quill-ink', Lycanthrope: 'werewolf', Magical: 'crystal-ball',
  Mammal: 'bear-head', Plant: 'carnivorous-plant', Reptile: 'snake', Slime: 'slime', Undead: 'crowned-skull', Vermin: 'scorpion',
  // Elementos
  physical: 'crossed-swords', earth: 'three-leaves', fire: 'flame', death: 'death-skull', energy: 'lightning-trio',
  holy: 'sunbeams', ice: 'snowflake-1',
  // Interface
  compass: 'compass', respawn: 'position-marker', hp: 'health-normal', token: 'token', elite: 'devil-mask',
};

const { icons } = JSON.parse(readFileSync(new URL('../node_modules/@iconify-json/game-icons/icons.json', import.meta.url)));
const out = Object.fromEntries(Object.entries(NAMES).map(([key, name]) => {
  if (!icons[name]) throw new Error(`Ícone não encontrado: ${name}`);
  return [key, icons[name].body];
}));
writeFileSync(new URL('../src/data/icons.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(`${Object.keys(out).length} ícones gravados`);
