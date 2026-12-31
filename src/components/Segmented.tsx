import { useId } from 'react';

interface Props<T extends string> {
  legend: string;
  value: T;
  options: { id: T; text: string; title?: string; className?: string }[];
  onChange: (value: T) => void;
  /** Esconde a legenda e divide a largura igualmente. */
  fill?: boolean;
  /** Legenda ao lado dos botões, em vez de em cima. */
  inline?: boolean;
}

/** Fileira de botões de pedra em que só um fica afundado. */
export function Segmented<T extends string>({ legend, value, options, onChange, fill, inline }: Props<T>) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={fill || inline ? 'sr-only' : 'caption'}>{legend}</legend>
      <div className={fill ? 'grid auto-cols-fr grid-flow-col gap-[3px]' : 'flex flex-wrap items-center gap-[3px]'}>
        {inline && <span className="mr-1.5 text-[var(--apagado)]" aria-hidden="true">{legend}</span>}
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
