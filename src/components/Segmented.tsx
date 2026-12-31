import { useId } from 'react';

interface Props<T extends string> {
  legend: string;
  value: T;
  options: { id: T; text: string; title?: string; className?: string }[];
  onChange: (value: T) => void;
  /** Esconde a legenda e divide a largura igualmente. */
  fill?: boolean;
}

/** Fileira de botões de pedra em que só um fica afundado. */
export function Segmented<T extends string>({ legend, value, options, onChange, fill }: Props<T>) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={fill ? 'sr-only' : 'caption'}>{legend}</legend>
      <div className={fill ? 'grid auto-cols-fr grid-flow-col gap-[3px]' : 'flex flex-wrap gap-[3px]'}>
        {options.map((o) => (
          <label key={o.id} title={o.title} className={`tibia-btn ${o.className ?? ''}`}>
            <input type="radio" className="sr-only" name={name} checked={o.id === value} onChange={() => onChange(o.id)} aria-label={o.title} />
            {o.text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
