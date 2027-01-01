"use client";
import { useEffect, useId, useRef, useState } from "react";
import { linksDeCompartilhar } from "@/lib/compartilhar";

type Dados = { titulo: string; texto: string; url: string };

function Icone() {
  return <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>;
}

function Opcoes({ titulo, texto, url }: Dados) {
  const [msg, setMsg] = useState("");
  const [nativo, setNativo] = useState(false);
  useEffect(() => setNativo(typeof navigator.share === "function"), []);
  const l = linksDeCompartilhar(texto, url);
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <a href={l.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-[#1c6b43] bg-[#1c6b43] px-5 font-semibold text-white hover:bg-[#14502f]">WhatsApp</a>
        <a href={l.facebook} target="_blank" rel="noopener noreferrer" className="botao-leve">Facebook</a>
        <a href={l.x} target="_blank" rel="noopener noreferrer" className="botao-leve">X</a>
        <a href={l.telegram} target="_blank" rel="noopener noreferrer" className="botao-leve">Telegram</a>
        {nativo && <button type="button" className="botao-leve" onClick={() => navigator.share({ title: titulo, text: texto, url }).catch(() => { /* a pessoa fechou */ })}>Instagram e outros</button>}
        <button type="button" className="botao-leve" onClick={() => navigator.clipboard.writeText(url).then(() => setMsg("Link copiado."), () => setMsg(`Não foi possível copiar. O link é ${url}`))}>Copiar link</button>
      </div>
      <p role="status" className="mt-2 min-h-6 text-sm font-semibold break-words">{msg}</p>
    </>
  );
}

/** Opções abertas, para a página do produto. */
export function Compartilhar(d: Dados) {
  return <section className="mt-6 border-t border-linha pt-6"><h2 className="mb-3 !font-texto text-base !font-semibold">Compartilhar</h2><Opcoes {...d} /></section>;
}

/** Botão que abre as opções em uma janela. Sem rótulo, mostra só o ícone. */
export function BotaoCompartilhar({ rotulo, ...d }: Dados & { rotulo?: string }) {
  const janela = useRef<HTMLDialogElement>(null);
  const [aberta, setAberta] = useState(false);
  const id = useId();
  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-label={rotulo ? undefined : `Compartilhar ${d.titulo}`} onClick={() => { setAberta(true); janela.current?.showModal(); }}
        className={rotulo ? "botao-leve" : "-mt-2 -mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-rosa-forte hover:bg-rosa-claro"}><Icone />{rotulo}</button>
      <dialog ref={janela} aria-labelledby={id} onClose={() => setAberta(false)} onClick={(e) => { if (e.target === e.currentTarget) janela.current?.close(); }}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-3xl bg-white text-cafe backdrop:bg-cafe/50">
        {aberta && (
          <div className="p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <h2 id={id} className="text-2xl">Compartilhar {d.titulo}</h2>
              <button type="button" className="link min-h-11 shrink-0" onClick={() => janela.current?.close()}>Fechar</button>
            </div>
            <Opcoes {...d} />
          </div>
        )}
      </dialog>
    </>
  );
}
