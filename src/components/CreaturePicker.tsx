import { useId, useState } from 'react';
import { searchCreatures } from '../core/creatures';
import type { Creature } from '../core/types';
import { Icon, classIcon } from './Icon';

interface Props {
  label: string;
  value: string;
  pool: Creature[];
  onChange: (name: string) => void;
}

export function CreaturePicker({ label, value, pool, onChange }: Props) {
  const id = useId();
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
        className="field w-full"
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
          } else if (e.key === 'Escape') {
            setText(null);
          }
        }}
      />
      {open && (
        <ul id={`${id}-list`} role="listbox" aria-label="Criaturas" className="options">
          {options.map((c, i) => (
            <li
              key={c.name}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              // mousedown vem antes do blur, que fecharia a lista.
              onMouseDown={(e) => {
                e.preventDefault();
                choose(c.name);
              }}
            >
              <Icon name={classIcon(c.class)} size={20} />
              {c.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
