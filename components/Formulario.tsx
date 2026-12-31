"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export type Retorno = { ok?: string; erro?: string };
/** Envia o formulário sem apagar o que foi digitado quando há erro. */
export function Formulario({ acao, botao, enviando = "Salvando…", confirmar, children, className = "space-y-4", perigo }: {
  acao: (f: FormData) => Promise<Retorno | void>; botao: string; enviando?: string; confirmar?: string; children?: React.ReactNode; className?: string; perigo?: boolean;
}) {
  const [r, setR] = useState<Retorno>({});
  const [perguntar, setPerguntar] = useState(false);
  const [ocupado, iniciar] = useTransition();
  const router = useRouter();
  return (
    <form className={className} onSubmit={(e) => {
      e.preventDefault();
      if (confirmar && !perguntar) { setPerguntar(true); return; }
      const f = new FormData(e.currentTarget);
      setR({});
      iniciar(async () => {
        try { const v = (await acao(f)) ?? {}; setR(v); if (!v.erro) router.refresh(); }
        catch (erro) { if (String((erro as { digest?: string })?.digest).startsWith("NEXT_REDIRECT")) throw erro; setR({ erro: "Não foi possível concluir. Verifique a conexão e tente de novo." }); }
        setPerguntar(false);
      });
    }}>
      {children}
      {r.erro && <p role="alert" className="erro">{r.erro}</p>}
      {perguntar && <p role="alert" className="aviso">{confirmar}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button disabled={ocupado} className={perigo ? "botao-leve !border-alerta !text-alerta hover:!bg-alerta hover:!text-white" : "botao"}>{ocupado ? enviando : perguntar ? `Sim, ${botao.toLowerCase()}` : botao}</button>
        {perguntar && !ocupado && <button type="button" className="link min-h-11 px-2" onClick={() => setPerguntar(false)}>Voltar</button>}
        <span role="status" className="font-semibold text-[#1c6b43]">{r.ok}</span>
      </div>
    </form>
  );
}
