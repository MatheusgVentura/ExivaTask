import { useEffect, useState } from 'react';
import { CharacterPanel } from './components/CharacterPanel';
import { RouletteBoard } from './components/RouletteBoard';
import { loadState, saveState } from './storage';

export default function App() {
  const [state, setState] = useState(loadState);
  useEffect(() => saveState(state), [state]);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-2 p-2">
      <h1 className="tibia-title">ExivaTask: Bounty Tasks do RubinOT</h1>
      <CharacterPanel player={state.player} onChange={(player) => setState({ ...state, player })} />
      <RouletteBoard player={state.player} slots={state.slots} onChange={(slots) => setState({ ...state, slots })} />
      <p className="text-[10px] text-[#9a9a9a]">
        Levels, elementos e multiplicadores vêm do Tibia original e podem ser diferentes no RubinOT.
      </p>
    </main>
  );
}
