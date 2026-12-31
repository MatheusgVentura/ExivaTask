import { useEffect, useState } from 'react';
import { Backup } from './components/Backup';
import { CharacterPanel } from './components/CharacterPanel';
import { RouletteBoard } from './components/RouletteBoard';
import { TalismanPanel } from './components/TalismanPanel';
import { loadAdjustments, loadState, saveAdjustments, saveState } from './storage';

export default function App() {
  const [state, setState] = useState(loadState);
  const [adjustments, setAdjustments] = useState(loadAdjustments);
  useEffect(() => saveState(state), [state]);
  useEffect(() => saveAdjustments(adjustments), [adjustments]);

  return (
    <div className="mx-auto max-w-[1200px] p-2 sm:p-6">
      <main className="tibia-panel">
        <header className="title-bar justify-center">
          <img src={`${import.meta.env.BASE_URL}icons/logo-64.png`} alt="" width="32" height="32" />
          <h1 className="logo">ExivaTask</h1>
        </header>
        <div className="flex flex-col gap-3 p-3">
          <CharacterPanel
            player={state.player}
            onChange={(player) => setState((s) => ({ ...s, player }))}
            onClear={() => setState((s) => ({ ...s, slots: s.slots.map(() => ({ creature: '', tier: 'none' })) }))}
          />
          <RouletteBoard
            player={state.player}
            slots={state.slots}
            adjustments={adjustments}
            onChange={(slots) => setState((s) => ({ ...s, slots }))}
            onAdjust={(name, adjustment) =>
              setAdjustments(({ [name]: _, ...rest }) => (adjustment ? { ...rest, [name]: adjustment } : rest))
            }
          />
          <TalismanPanel talisman={state.talisman} onChange={(talisman) => setState((s) => ({ ...s, talisman }))} />
        </div>
      </main>
      <footer className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[11px] text-[var(--apagado)]">
        <p>
          Levels e elementos vêm do Tibia original (TibiaWiki) e podem ser diferentes no RubinOT. Caveira:{' '}
        <a className="underline" href="https://game-icons.net" target="_blank" rel="noreferrer">game-icons.net</a>, CC BY 3.0.
        </p>
        <Backup
          data={{ state, adjustments }}
          onRestore={(data) => {
            setState(data.state);
            setAdjustments(data.adjustments);
          }}
        />
      </footer>
    </div>
  );
}
