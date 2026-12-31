"use client";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Item } from "@/lib/pedidos";

type Ctx = { itens: Item[]; pronto: boolean; somar: (id: number, qtd: number, max: number) => void; definir: (id: number, qtd: number) => void; limpar: () => void };
const C = createContext<Ctx | null>(null);
const CHAVE = "cc_carrinho";

function ler(): Item[] {
  try {
    const l = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
    return Array.isArray(l) ? l.filter((i) => Number.isInteger(i?.id) && Number.isInteger(i?.qtd) && i.qtd > 0 && i.qtd <= 50).slice(0, 40) : [];
  } catch { return []; }
}

export function CarrinhoProvider({ children }: { children: React.ReactNode }) {
  const [itens, setItens] = useState<Item[]>([]);
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    const atualizar = () => setItens(ler());
    atualizar();
    setPronto(true);
    window.addEventListener("storage", atualizar);
    return () => window.removeEventListener("storage", atualizar);
  }, []);
  const mudar = useCallback((f: (l: Item[]) => Item[]) => {
    const novo = f(ler());
    try { localStorage.setItem(CHAVE, JSON.stringify(novo)); } catch { /* navegação privada: vale só nesta página */ }
    setItens(novo);
  }, []);
  const somar = useCallback((id: number, qtd: number, max: number) => mudar((l) => {
    const atual = l.find((i) => i.id === id)?.qtd ?? 0;
    const nova = Math.min(atual + qtd, max, 50);
    return atual ? l.map((i) => (i.id === id ? { id, qtd: nova } : i)) : [...l, { id, qtd: nova }].slice(0, 40);
  }), [mudar]);
  const definir = useCallback((id: number, qtd: number) => mudar((l) => (qtd < 1 ? l.filter((i) => i.id !== id) : l.map((i) => (i.id === id ? { id, qtd: Math.min(qtd, 50) } : i)))), [mudar]);
  const limpar = useCallback(() => mudar(() => []), [mudar]);
  return <C.Provider value={{ itens, pronto, somar, definir, limpar }}>{children}</C.Provider>;
}
export const useCarrinho = () => useContext(C)!;

export function BotaoCarrinho() {
  const { itens } = useCarrinho();
  const n = itens.reduce((s, i) => s + i.qtd, 0);
  return (
    <Link href="/carrinho" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-rosa-forte px-4 font-semibold text-white hover:bg-rosa-forte-escuro">
      Carrinho
      {n > 0 && <span className="min-w-6 rounded-full bg-white px-1.5 text-center text-sm leading-6 text-rosa-forte">{n}<span className="sr-only"> itens</span></span>}
    </Link>
  );
}

export function Quantidade({ valor, max, mudar, nome }: { valor: number; max: number; mudar: (n: number) => void; nome: string }) {
  const b = "h-11 w-11 rounded-full text-xl font-semibold text-rosa-forte hover:bg-rosa-claro disabled:opacity-30";
  return (
    <div role="group" aria-label={`Quantidade de ${nome}`} className="inline-flex items-center rounded-full border border-[#8b8f8e] bg-white">
      <button type="button" className={b} onClick={() => mudar(valor - 1)} disabled={valor <= 1} aria-label="Diminuir">−</button>
      <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">{valor}</span>
      <button type="button" className={b} onClick={() => mudar(valor + 1)} disabled={valor >= max} aria-label="Aumentar">+</button>
    </div>
  );
}

export function Comprar({ id, nome, max }: { id: number; nome: string; max: number }) {
  const { somar, itens } = useCarrinho();
  const [qtd, setQtd] = useState(1);
  const [ok, setOk] = useState(false);
  const noCarrinho = itens.find((i) => i.id === id)?.qtd ?? 0;
  const cheio = noCarrinho >= max;
  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        <Quantidade valor={qtd} max={Math.max(1, max - noCarrinho)} mudar={setQtd} nome={nome} />
        <button type="button" className="botao grow" disabled={cheio} onClick={() => { somar(id, qtd, max); setQtd(1); setOk(true); }}>Adicionar ao carrinho</button>
      </div>
      <p role="status" className="mt-3 min-h-6">
        {ok ? <>Adicionado ao carrinho. <Link className="link" href="/carrinho">Ver carrinho</Link></> : cheio ? "Todas as unidades disponíveis já estão no seu carrinho." : ""}
      </p>
    </div>
  );
}

/** Botão da lista: adiciona uma unidade e mostra quantas já estão no carrinho. */
export function AdicionarRapido({ id, nome, max }: { id: number; nome: string; max: number }) {
  const { somar, definir, itens } = useCarrinho();
  const n = itens.find((i) => i.id === id)?.qtd ?? 0;
  if (max === 0) return <span className="px-2 text-sm font-semibold text-cafe-claro">Esgotado</span>;
  const b = "h-11 w-11 rounded-full text-xl font-semibold disabled:opacity-40";
  return n === 0 ? (
    <button type="button" className="min-h-11 rounded-full bg-rosa-forte px-4 text-sm font-semibold text-white hover:bg-rosa-forte-escuro" onClick={() => somar(id, 1, max)} aria-label={`Adicionar ${nome}`}>Adicionar</button>
  ) : (
    <span role="group" aria-label={`Quantidade de ${nome}`} className="inline-flex items-center rounded-full bg-rosa-forte text-white">
      <button type="button" className={b} onClick={() => definir(id, n - 1)} aria-label={n === 1 ? "Remover" : "Diminuir"}>−</button>
      <span className="min-w-5 text-center font-semibold tabular-nums" aria-live="polite">{n}</span>
      <button type="button" className={b} onClick={() => somar(id, 1, max)} disabled={n >= max} aria-label="Aumentar">+</button>
    </span>
  );
}

/** No celular, mantém o caminho para o pedido sempre à mão. */
export function BarraCarrinho() {
  const { itens } = useCarrinho();
  const n = itens.reduce((s, i) => s + i.qtd, 0);
  if (!n) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 bg-white p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgb(59_34_25/.12)] md:hidden">
      <Link href="/carrinho" className="botao w-full">Ver carrinho ({n} {n === 1 ? "item" : "itens"})</Link>
    </div>
  );
}
