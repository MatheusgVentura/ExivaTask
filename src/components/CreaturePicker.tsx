import { useId, useRef, useState } from 'react';
import { searchCreatures } from '../core/creatures';
import type { Creature } from '../core/types';

interface Props {
  label: string;
  value: string;
  pool: Creature[];
  onChange: (name: string) => void;
  onClear: () => void;
  /** Chamado quando a escolha é feita com Enter. */
  onEnter: () => void;
}

export function CreaturePicker({ label, value, pool, onChange, onClear, onEnter }: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const options = text === null ? [] : searchCreatures(text, pool);
  const open = options.length > 0;

  const choose = (name: string) => {
    onChange(name);
    setText(null);
  };

  return (
    <div className="relative">
      <input
        ref={input}
        className="tibia-inset w-full pr-14!"
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        spellCheck={false}
        placeholder="Qual criatura saiu?"
        value={text ?? value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          setText(e.target.value);
          setActive(0);
          onChange(e.target.value);
        }}
        onBlur={() => setText(null)}
        onKeyDown={(e) => {
          if (!open) return;
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((active + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length);
          } else if (e.key === 'Enter') {
            e.preventDefault();
            choose(options[active].name);
            onEnter();
          } else if (e.key === 'Escape') {
            setText(null);
          }
        }}
      />
      <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center gap-1 text-[var(--apagado)]">
        {(text ?? value) !== '' && (
          <button
            type="button"
            className="clear"
            aria-label={`Limpar ${label.toLowerCase()}`}
            title="Limpar esta task"
            onClick={() => {
              setText(null);
              onClear();
              input.current?.focus();
            }}
          >
            <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M2 2L10 10M10 2L2 10" /></svg>
          </button>
        )}
        <svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="6" cy="6" r="4" /><path d="M9 9L13 13" /></svg>
      </div>
      {open && (
        <ul id={`${id}-list`} role="listbox" aria-label="Criaturas" className="options" onMouseDown={(e) => e.preventDefault()}>
          {options.map((c, i) => (
            <li
              key={c.name}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              ref={i === active ? (el) => el?.scrollIntoView({ block: 'nearest' }) : undefined}
              onMouseEnter={() => setActive(i)}
              // mousedown vem antes do blur, que fecharia a lista.
              onMouseDown={(e) => {
                e.preventDefault();
                choose(c.name);
              }}
            >
              {c.name}
              <span>{c.class}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
