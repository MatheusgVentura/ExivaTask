import { useState } from 'react';
import { spriteSlug } from '../core/creatures';

/** Sprite animado de public/sprites/. Sem arquivo, mostra um "?" de pedra. */
export function Sprite({ name }: { name?: string }) {
  const [missing, setMissing] = useState(false);
  return (
    <div className="sprite">
      {name && !missing && (
        <img src={`${import.meta.env.BASE_URL}sprites/${spriteSlug(name)}.gif`} alt="" width="128" height="128" onError={() => setMissing(true)} />
      )}
      {name && missing && (
        <>
          <strong aria-hidden="true">?</strong>
          <span>Sem imagem</span>
        </>
      )}
    </div>
  );
}
