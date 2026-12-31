"use client";
import { useEffect, useState } from "react";
import { resumoCarrinho, type Resumo } from "@/app/(loja)/acoes";
import { useCarrinho } from "./Carrinho";

/** Une o carrinho do navegador com preço e estoque atuais. */
export function useResumo() {
  const { itens, pronto } = useCarrinho();
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [falhou, setFalhou] = useState(false);
  const ids = itens.map((i) => i.id).sort((a, b) => a - b).join(",");
  useEffect(() => {
    if (!pronto) return;
    let vivo = true;
    resumoCarrinho(ids ? ids.split(",").map((id) => ({ id: Number(id), qtd: 1 })) : [])
      .then((r) => vivo && (setResumo(r), setFalhou(false)), () => vivo && setFalhou(true));
    return () => { vivo = false; };
  }, [ids, pronto]);
  const linhas = resumo ? itens.map((i) => ({ ...i, p: resumo.linhas.find((l) => l.id === i.id) })) : [];
  const problema = linhas.some((l) => !l.p || l.qtd > l.p.max);
  const subtotal = linhas.reduce((s, l) => s + (l.p ? l.p.preco * l.qtd : 0), 0);
  return { resumo, falhou, linhas, problema, subtotal, vazio: pronto && itens.length === 0 };
}
