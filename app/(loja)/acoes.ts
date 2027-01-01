"use server";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { db } from "@/lib/db";
import { dentroDoLimite } from "@/lib/limite";
import { fotosNaLoja, lerConfig, podeVender } from "@/lib/loja";
import { criarPedido, ErroPedido, itensSchema, pedidoSchema } from "@/lib/pedidos";
import { normalizarTelefone } from "@/lib/telefone";
import { avisarStatus } from "@/lib/whatsapp";

export type LinhaCarrinho = { id: number; nome: string; slug: string; preco: number; max: number; imagem?: string; ilustracao: string };
export type Resumo = {
  linhas: LinhaCarrinho[]; frete: number; freteGratis: number | null; vendendo: boolean;
  entrega: string | null; retirada: string | null;
};

/** Preço, foto e estoque atuais dos itens do carrinho. */
export async function resumoCarrinho(entrada: unknown): Promise<Resumo> {
  const c = await lerConfig();
  const r = itensSchema.safeParse(entrada);
  const ids = r.success ? r.data.map((i) => i.id) : [];
  const sql = db();
  const ps = ids.length ? await sql`select id, nome || case when tamanho <> '' then ', ' || tamanho else '' end as nome, slug, preco_centavos, estoque, ilustracao, ${fotosNaLoja()} from loja.produtos p where id in ${sql(ids)} and ativo` : [];
  return {
    linhas: ps.map((p) => ({ id: p.id, nome: p.nome, slug: p.slug, preco: p.preco_centavos, max: Math.min(p.estoque ?? 50, 50), imagem: p.imagens[0], ilustracao: p.ilustracao })),
    frete: c.frete_centavos, freteGratis: c.frete_gratis_centavos, vendendo: podeVender(c),
    entrega: c.entrega_ativa ? c.entrega_info : null, retirada: c.retirada_ativa ? c.retirada_info : null,
  };
}

export type EstadoPedido = { erro?: string; campos?: Record<string, string>; token?: string; jaFeito?: boolean };
export async function fazerPedido(entrada: unknown): Promise<EstadoPedido> {
  const r = pedidoSchema.safeParse(entrada);
  if (!r.success) {
    const campos: Record<string, string> = {};
    for (const i of r.error.issues) campos[String(i.path[0])] ??= i.message;
    return { erro: "Confira os campos destacados.", campos };
  }
  try {
    if (!(await dentroDoLimite("pedido", 10, 60)) || !(await dentroDoLimite("pedido", 5, 60, r.data.telefone))) return { erro: "Muitos pedidos em pouco tempo. Tente de novo mais tarde." };
    const p = await criarPedido(r.data);
    if (p.novo) after(() => avisarStatus(p.id, "aguardando_pagamento"));
    return { token: p.token, jaFeito: p.diferente };
  } catch (e) {
    if (e instanceof ErroPedido) return { erro: e.message };
    console.error("Falha ao criar pedido", e instanceof Error ? e.message : e);
    return { erro: "Não foi possível fazer o pedido agora. Tente de novo em instantes." };
  }
}

export async function buscarPedido(_: { erro?: string }, f: FormData): Promise<{ erro?: string }> {
  const numero = Number(String(f.get("numero") ?? "").replace(/\D/g, ""));
  const telefone = normalizarTelefone(String(f.get("telefone") ?? ""));
  if (!numero || numero > 2_000_000_000 || !telefone) return { erro: "Informe o número do pedido e o WhatsApp com DDD." };
  if (!(await dentroDoLimite("busca", 10, 15))) return { erro: "Muitas tentativas. Aguarde 15 minutos e tente de novo." };
  if (!(await dentroDoLimite("busca", 20, 60, telefone))) return { erro: "Muitas tentativas. Aguarde uma hora e tente de novo." };
  const [p] = await db()`select token from loja.pedidos where numero = ${numero} and cliente_telefone = ${telefone}`;
  if (!p) return { erro: "Não achamos um pedido com esse número e WhatsApp. Confira os dois e tente de novo." };
  redirect(`/pedido/${p.token}`);
}
