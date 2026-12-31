"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useCarrinho } from "@/components/Carrinho";
import { useResumo } from "@/components/useResumo";
import { reais } from "@/lib/dinheiro";
import { fazerPedido } from "../acoes";

const CAMPOS = ["nome", "telefone", "email", "cep", "rua", "numero", "complemento", "bairro", "cidade", "uf", "observacao"] as const;

function Campo({ nome, rotulo, erro, className = "", ...p }: { nome: string; rotulo: string; erro?: string } & React.ComponentProps<"input">) {
  return (
    <div className={className}>
      <label htmlFor={nome} className="rotulo">{rotulo}</label>
      <input id={nome} name={nome} className="campo" aria-invalid={erro ? true : undefined} aria-describedby={erro ? `${nome}-erro` : undefined} {...p} />
      {erro && <p id={`${nome}-erro`} className="mt-1 text-sm font-semibold text-alerta">{erro}</p>}
    </div>
  );
}

export default function Finalizar() {
  const { itens, limpar } = useCarrinho();
  const { resumo, falhou, linhas, problema, subtotal, vazio } = useResumo();
  const [escolha, setEscolha] = useState<"entrega" | "retirada" | null>(null);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const chave = useRef("");
  const router = useRouter();

  if (enviando === false && vazio) return <div className="mx-auto max-w-4xl px-4 pt-10"><h1 className="text-4xl">Finalizar pedido</h1><p className="mt-6">Seu carrinho está vazio. <Link className="link" href="/#cardapio">Ver cardápio</Link></p></div>;
  if (falhou) return <p role="alert" className="erro mx-auto mt-10 max-w-4xl">Não foi possível carregar o pedido. Recarregue a página.</p>;
  if (!resumo) return <p role="status" className="mx-auto max-w-4xl px-4 pt-10">Carregando…</p>;
  if (!resumo.vendendo || problema) return <p className="mx-auto max-w-4xl px-4 pt-10 text-lg">{problema ? "Alguns itens mudaram." : "A loja ainda não está recebendo pedidos."} <Link className="link" href="/carrinho">Voltar ao carrinho</Link></p>;

  const entrega = escolha ?? (resumo.entrega !== null ? "entrega" : "retirada");
  const frete = entrega === "retirada" || (resumo.freteGratis != null && subtotal >= resumo.freteGratis) ? 0 : resumo.frete;
  const total = subtotal + frete;

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    const form = e.currentTarget;
    const f = new FormData(form);
    setEnviando(true); setErro(""); setErros({});
    // A chave sobrevive a recarregar a página, para uma nova tentativa não virar um segundo pedido.
    try { chave.current ||= sessionStorage.getItem("cc_envio") ?? ""; } catch { /* sem armazenamento */ }
    chave.current ||= crypto.randomUUID();
    try { sessionStorage.setItem("cc_envio", chave.current); } catch { /* sem armazenamento */ }
    try {
      const r = await fazerPedido({ ...Object.fromEntries(CAMPOS.map((c) => [c, String(f.get(c) ?? "")])), entrega, itens, totalVisto: total, chave: chave.current });
      if (r.token) { try { sessionStorage.removeItem("cc_envio"); } catch { /* sem armazenamento */ } router.push(`/pedido/${r.token}${r.jaFeito ? "?ja=1" : ""}`); limpar(); return; }
      setErro(r.erro ?? ""); setErros(r.campos ?? {}); setEnviando(false);
      const primeiro = CAMPOS.find((c) => r.campos?.[c]);
      if (primeiro) requestAnimationFrame(() => form.querySelector<HTMLElement>(`#${primeiro}`)?.focus());
    } catch {
      setErro("A conexão falhou. Tente de novo: se o pedido já foi feito, ele não será repetido."); setEnviando(false);
    }
  }

  const opcao = (v: "entrega" | "retirada", titulo: string, preco: string, info: string) => (
    <label className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 ${entrega === v ? "border-rosa-forte bg-white" : "border-linha bg-white"}`}>
      <input type="radio" name="entrega" value={v} checked={entrega === v} onChange={() => setEscolha(v)} className="mt-1 h-5 w-5 shrink-0 accent-rosa-forte" />
      <span><span className="font-semibold">{titulo}, {preco}</span>{info && <span className="block text-sm">{info}</span>}</span>
    </label>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 pt-10">
      <title>Finalizar pedido | Cafezinho Cremoso</title>
      <h1 className="text-4xl sm:text-5xl">Finalizar pedido</h1>
      <form onSubmit={enviar} onChange={(e) => { const n = (e.target as unknown as HTMLInputElement).name; if (erros[n]) setErros(({ [n]: _, ...resto }) => resto); }} noValidate className="mt-8 grid gap-8 md:grid-cols-[1fr_20rem]">
        <div className="space-y-10">
          <fieldset>
            <legend className="text-xl font-bold">Seus dados</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Campo nome="nome" rotulo="Nome completo" autoComplete="name" erro={erros.nome} className="sm:col-span-2" />
              <Campo nome="telefone" rotulo="WhatsApp com DDD" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(11) 98765-4321" erro={erros.telefone} />
              <Campo nome="email" rotulo="E-mail (opcional)" type="email" autoComplete="email" erro={erros.email} />
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-xl font-bold">Como quer receber</legend>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {resumo.entrega !== null && opcao("entrega", "Entrega", resumo.frete && !(resumo.freteGratis != null && subtotal >= resumo.freteGratis) ? reais(resumo.frete) : "grátis", resumo.entrega)}
              {resumo.retirada !== null && opcao("retirada", "Retirada", "grátis", resumo.retirada)}
            </div>
            {entrega === "entrega" && (
              <div className="mt-5 grid grid-cols-6 gap-4">
                <Campo nome="cep" rotulo="CEP" inputMode="numeric" autoComplete="postal-code" maxLength={9} erro={erros.cep} className="col-span-6 sm:col-span-2" />
                <Campo nome="rua" rotulo="Rua" autoComplete="address-line1" erro={erros.rua} className="col-span-6 sm:col-span-4" />
                <Campo nome="numero" rotulo="Número" erro={erros.numero} className="col-span-2" />
                <Campo nome="complemento" rotulo="Complemento" autoComplete="address-line2" erro={erros.complemento} className="col-span-4" />
                <Campo nome="bairro" rotulo="Bairro" autoComplete="address-level3" erro={erros.bairro} className="col-span-6 sm:col-span-2" />
                <Campo nome="cidade" rotulo="Cidade" autoComplete="address-level2" erro={erros.cidade} className="col-span-4 sm:col-span-3" />
                <Campo nome="uf" rotulo="UF" autoComplete="address-level1" maxLength={2} erro={erros.uf} className="col-span-2 sm:col-span-1" />
              </div>
            )}
          </fieldset>
          <div>
            <label htmlFor="observacao" className="rotulo">Observação (opcional)</label>
            <textarea id="observacao" name="observacao" rows={3} maxLength={500} className="campo" placeholder="Ponto de referência, melhor horário, recado" />
          </div>
        </div>
        <aside className="self-start rounded-3xl bg-rosa-claro p-6 md:sticky md:top-4">
          <h2 className="text-2xl">Resumo</h2>
          <ul className="mt-4 space-y-2">{linhas.map((l) => <li key={l.id} className="flex justify-between gap-3"><span>{l.qtd}x {l.p!.nome}</span><span className="whitespace-nowrap">{reais(l.p!.preco * l.qtd)}</span></li>)}</ul>
          <div className="mt-4 space-y-1 border-t border-rosa pt-4">
            <p className="flex justify-between"><span>{entrega === "entrega" ? "Entrega" : "Retirada"}</span><span>{frete ? reais(frete) : "Grátis"}</span></p>
            <p className="flex justify-between text-xl font-bold"><span>Total</span><span>{reais(total)}</span></p>
          </div>
          {erro && <p role="alert" className="erro mt-4">{erro}</p>}
          <button className="botao mt-5 w-full" disabled={enviando}>{enviando ? "Enviando pedido…" : "Fazer pedido e pagar com Pix"}</button>
          <p className="mt-3 text-sm">Usamos seus dados só para preparar e entregar o pedido. <Link href="/privacidade" className="underline">Saiba mais</Link></p>
        </aside>
      </form>
    </div>
  );
}
