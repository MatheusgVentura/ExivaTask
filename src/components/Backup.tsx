import { useRef, useState } from 'react';
import { createBackup, parseBackup, type Backup as Data } from '../storage';

const today = () => new Date().toLocaleDateString('sv');

/** Exporta e importa tudo que fica salvo no navegador. Importar pode ser desfeito. */
export function Backup({ data, onRestore }: { data: Data; onRestore: (data: Data) => void }) {
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ text: string; error?: boolean; undo?: Data } | null>(null);

  const download = () => {
    const url = URL.createObjectURL(new Blob([createBackup(data)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `exivatask-${today()}.json`;
    link.click();
    // Dá tempo de o navegador começar o download antes de liberar o arquivo.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({ text: 'Arquivo exportado.' });
  };

  const restore = async (selected: File) => {
    const backup = parseBackup(await selected.text().catch(() => ''));
    if (!backup) return setMessage({ text: 'Este arquivo não é um backup do ExivaTask.', error: true });
    onRestore(backup);
    setMessage({ text: 'Configurações importadas.', undo: data });
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 text-xs text-[var(--texto)]">
      <span role="status" className={message?.error ? 'text-[#ff8f8f]' : undefined}>{message?.text}</span>
      {message?.undo && (
        <button
          type="button"
          className="tibia-btn ghost"
          onClick={() => {
            onRestore(message.undo!);
            setMessage({ text: 'Importação desfeita.' });
          }}
        >
          Desfazer
        </button>
      )}
      <div className="flex gap-[3px]">
        <button type="button" className="tibia-btn" title="Salva personagem, tasks, ajustes e Talisman em um arquivo" onClick={download}>Exportar</button>
        <button type="button" className="tibia-btn" title="Troca tudo pelo conteúdo de um arquivo exportado" onClick={() => file.current?.click()}>Importar</button>
      </div>
      <input
        ref={file}
        type="file"
        accept=".json,application/json"
        hidden
        aria-label="Arquivo de backup"
        onChange={(e) => {
          const selected = e.target.files?.[0];
          e.target.value = '';
          if (selected) void restore(selected);
        }}
      />
    </div>
  );
}
