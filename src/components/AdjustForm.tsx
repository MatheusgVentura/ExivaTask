import type { Hunt, Mark } from '../core/types';
import { NumberField } from './NumberField';
import { Segmented } from './Segmented';

export interface Draft {
  mark: Mark | 'normal';
  level: number;
}

interface Props {
  draft: Draft;
  hunt: Hunt | null;
  wikiLevel: number;
  onChange: (draft: Draft) => void;
  onSave: () => void;
  onCancel: () => void;
}

const STEP = 10;

export function AdjustForm({ draft, hunt, wikiLevel, onChange, onSave, onCancel }: Props) {
  const setLevel = (level: number) => onChange({ ...draft, level: Math.min(9999, Math.max(1, level)) });
  return (
    <form
      className="flex grow flex-col gap-2.5"
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
      onKeyDown={(e) => e.key === 'Escape' && onCancel()}
    >
      <Segmented
        fill
        legend="Como você vê esta criatura"
        value={draft.mark}
        options={[
          { id: 'normal', text: 'Normal' },
          { id: 'favorite', text: 'Favorita', className: 'favorite' },
          { id: 'trap', text: 'Armadilha', className: 'trap' },
        ]}
        onChange={(mark) => onChange({ ...draft, mark })}
      />
      <div className="flex items-center justify-between gap-2 bg-[var(--campo)] p-2">
        <div className="min-w-0">
          <p className="text-[var(--branco)]">{hunt ? [hunt.name, hunt.city].filter(Boolean).join(', ') : 'Qualquer hunt'}</p>
          <p className="text-[11px] text-[var(--apagado)]">{hunt ? 'Na wiki' : 'Estimado pela vida'}: {wikiLevel}</p>
        </div>
        <div className="flex shrink-0 gap-[3px]">
          <button type="button" className="tibia-btn" aria-label={`Menos ${STEP} levels`} onClick={() => setLevel(draft.level - STEP)}>−</button>
          <NumberField min={1} max={9999} label="Level da hunt no RubinOT" value={draft.level} onChange={setLevel} />
          <button type="button" className="tibia-btn" aria-label={`Mais ${STEP} levels`} onClick={() => setLevel(draft.level + STEP)}>+</button>
        </div>
      </div>
      <p className="text-[11px] text-[var(--apagado)]">Use o level que o HuntFinder do jogo mostra, sem Elite. Vale para todas as vocações.</p>
      <div className="mt-auto flex flex-wrap justify-end gap-1 pt-2">
        <button type="button" className="tibia-btn ghost" disabled={draft.level === wikiLevel} onClick={() => setLevel(wikiLevel)}>Voltar ao da wiki</button>
        <button type="button" className="tibia-btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="tibia-btn save">Salvar</button>
      </div>
    </form>
  );
}
