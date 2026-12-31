import { useState } from 'react';

interface Props {
  value: number;
  onChange: (value: number) => void;
  label?: string;
}

export function LevelInput({ value, onChange, label }: Props) {
  // Guarda o texto durante a digitação para permitir apagar o campo.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      type="number"
      className="field w-16"
      aria-label={label}
      min={1}
      max={9999}
      value={draft ?? value}
      onChange={(e) => {
        setDraft(e.target.value);
        const next = Math.round(Number(e.target.value));
        if (e.target.value !== '' && next >= 1 && next <= 9999) onChange(next);
      }}
      onBlur={() => setDraft(null)}
    />
  );
}
