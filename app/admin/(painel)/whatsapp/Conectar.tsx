"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { conectarWhatsapp, estadoWhatsapp } from "../../acoes";

type R = { qr?: string; codigo?: string; erro?: string };
export function Conectar() {
  const [r, setR] = useState<R>({});
  const [ocupado, setOcupado] = useState(false);
  const [tel, setTel] = useState("");
  const router = useRouter();
  const ativo = Boolean(r.qr || r.codigo);
  const pedidos = useRef(0);

  async function pedir(telefone: string | null) {
    setOcupado(true);
    setR(await conectarWhatsapp(telefone).catch(() => ({ erro: "A conexão falhou. Tente de novo." })));
    setOcupado(false);
  }
  // Enquanto o código está na tela, verifica se o aparelho conectou; o QR expira e é renovado.
  useEffect(() => {
    if (!ativo) return;
    let n = 0, vivo = true, consultando = false;
    const t = setInterval(async () => {
      if (consultando || document.visibilityState !== "visible") return;
      consultando = true;
      try {
        n++;
        if ((await estadoWhatsapp()).estado === "conectado") { if (vivo) router.refresh(); return; }
        if (vivo && r.qr && n % 9 === 0) {
          if (++pedidos.current > 6) { setR({ erro: "O QR Code expirou. Gere outro para continuar." }); pedidos.current = 0; return; }
          const novo = await conectarWhatsapp(null);
          if (vivo && novo.qr) setR(novo);
        } else if (vivo && r.codigo && n > 40) setR({ erro: "O código expirou. Gere outro para continuar." });
      } catch { /* tenta de novo na próxima volta */ } finally { consultando = false; }
    }, 4000);
    return () => { vivo = false; clearInterval(t); };
  }, [ativo, r.qr, r.codigo, router]);

  return (
    <div className="mt-4">
      {r.erro && <p role="alert" className="erro mb-4">{r.erro}</p>}
      {r.codigo ? (
        <div>
          <p className="rounded-2xl bg-rosa-claro py-5 text-center font-mono text-3xl font-bold tracking-widest select-all" aria-label="Código de conexão">{r.codigo.length === 8 ? `${r.codigo.slice(0, 4)}-${r.codigo.slice(4)}` : r.codigo}</p>
          <ol className="mt-4 list-decimal space-y-1 pl-5"><li>Abra o WhatsApp e entre em Aparelhos conectados.</li><li>Toque em Conectar aparelho e depois em Conectar com número de telefone.</li><li>Digite o código acima.</li></ol>
        </div>
      ) : r.qr ? (
        <div>
          <img src={r.qr} alt="QR Code para conectar o WhatsApp" className="mx-auto w-full max-w-72 rounded-2xl bg-white" />
          <p className="mt-4">No celular da loja, abra o WhatsApp, entre em Aparelhos conectados, toque em Conectar aparelho e aponte para este código.</p>
        </div>
      ) : null}
      {ativo ? <p role="status" className="mt-4 font-semibold">Aguardando a conexão…</p> : null}
      {ativo ? <button type="button" className="link mt-2 min-h-11" onClick={() => setR({})}>Escolher outra forma</button> : (
        <div>
          <p>Toque no botão e leia o QR Code com o celular da loja.</p>
          <button type="button" className="botao mt-4 w-full sm:w-auto" disabled={ocupado} onClick={() => { pedidos.current = 0; pedir(null); }}>{ocupado ? "Gerando…" : "Conectar WhatsApp"}</button>
          <details className="mt-6 border-t border-linha pt-4">
            <summary className="link inline-block py-2">Estou no próprio celular da loja</summary>
            <form className="mt-3 space-y-3" onSubmit={(e) => { e.preventDefault(); pedir(tel); }}>
              <p>Sem outra tela para mostrar o QR Code, conecte digitando um código no WhatsApp.</p>
              <div><label htmlFor="tel-conectar" className="rotulo">Número do WhatsApp da loja, com DDD</label><input id="tel-conectar" type="tel" required value={tel} onChange={(e) => setTel(e.target.value)} placeholder="(11) 98765-4321" className="campo" /></div>
              <button className="botao-leve w-full sm:w-auto" disabled={ocupado}>{ocupado ? "Gerando…" : "Receber código"}</button>
            </form>
          </details>
        </div>
      )}
    </div>
  );
}
