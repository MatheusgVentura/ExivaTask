import { useEffect, useState } from 'react';
import { CharacterPanel } from './components/CharacterPanel';
import { Icon } from './components/Icon';
import { RouletteBoard } from './components/RouletteBoard';
import { loadState, saveState } from './storage';

export default function App() {
  const [state, setState] = useState(loadState);
  useEffect(() => saveState(state), [state]);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-3 p-3">
      <header className="flex items-center gap-2 text-[var(--brass)]">
        <Icon name="compass" size={34} />
        <h1 className="font-display text-[26px] leading-none">ExivaTask</h1>
        <p className="ml-1 text-[var(--mist)]">Qual bounty vale a pena?</p>
      </header>
      <CharacterPanel player={state.player} onChange={(player) => setState((s) => ({ ...s, player }))} />
      <RouletteBoard player={state.player} slots={state.slots} onChange={(slots) => setState((s) => ({ ...s, slots }))} />
      <footer className="text-[11px] text-[var(--mist)]">
        Levels e elementos vêm do Tibia original (TibiaWiki) e podem ser diferentes no RubinOT. Ícones:{' '}
        <a className="underline" href="https://game-icons.net" target="_blank" rel="noreferrer">game-icons.net</a>, CC BY 3.0.
      </footer>
    </main>
  );
}
