import { useState } from 'react';

interface Props {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  label?: string;
  className?: string;
}

export function NumberField({ value, min, max, onChange, label, className = 'w-16' }: Props) {
  // Guarda o texto durante a digitação para permitir apagar o campo.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      type="number"
      className={`tibia-inset ${className}`}
      aria-label={label}
      min={min}
      max={max}
      value={draft ?? value}
      onChange={(e) => {
        setDraft(e.target.value);
        const next = Math.round(Number(e.target.value));
        if (e.target.value !== '' && next >= min && next <= max) onChange(next);
      }}
      onBlur={() => setDraft(null)}
    />
  );
}
