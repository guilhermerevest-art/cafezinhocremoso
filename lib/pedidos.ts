import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { db } from "./db";
import { lerConfig, podeVender } from "./loja";
import { gerarPix, normalizarChave } from "./pix";
import type { Status } from "./status";
import { normalizarTelefone } from "./telefone";

export type Item = { id: number; qtd: number };
export const itensSchema = z.array(z.object({ id: z.number().int().positive(), qtd: z.number().int().min(1).max(50) })).min(1).max(40)
  .refine((l) => new Set(l.map((i) => i.id)).size === l.length);

export type Endereco = { cep: string; rua: string; numero: string; complemento: string; bairro: string; cidade: string; uf: string };
export type Pedido = {
  id: number; numero: number; token: string; status: Status; cliente_nome: string; cliente_telefone: string; cliente_email: string;
  entrega: "entrega" | "retirada"; endereco: Endereco | null; observacao: string; subtotal_centavos: number; frete_centavos: number;
  total_centavos: number; pix_codigo: string; rastreio: string; criado_em: Date;
};
export type PedidoItem = { id: number; nome: string; preco_centavos: number; quantidade: number };

const texto = (min: number, max: number, msg: string) => z.string().trim().min(min, msg).max(max, msg);
export const pedidoSchema = z
  .object({
    chave: z.uuid(),
    itens: itensSchema,
    totalVisto: z.number().int(),
    nome: texto(3, 100, "Informe seu nome completo.").regex(/^[\p{L}\p{M}\d .'’-]+$/u, "Use só letras no nome."),
    telefone: z.string().max(30).transform((t, ctx) => {
      const n = normalizarTelefone(t);
      if (!n) ctx.addIssue({ code: "custom", message: "Informe o WhatsApp com DDD, como (11) 98765-4321." });
      return n ?? "";
    }),
    email: z.union([z.literal(""), z.email("Confira o e-mail.").max(150)]),
    observacao: z.string().trim().max(500, "A observação pode ter até 500 caracteres."),
    entrega: z.enum(["entrega", "retirada"], "Escolha como quer receber."),
    cep: z.string().trim(), rua: z.string().trim(), numero: z.string().trim(), complemento: z.string().trim(),
    bairro: z.string().trim(), cidade: z.string().trim(), uf: z.string().trim(),
  })
  .superRefine((d, ctx) => {
    if (d.entrega !== "entrega") return;
    const erro = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (!/^\d{5}-?\d{3}$/.test(d.cep)) erro("cep", "O CEP tem 8 números.");
    if (d.rua.length < 3 || d.rua.length > 150) erro("rua", "Informe a rua.");
    if (!d.numero || d.numero.length > 15) erro("numero", "Informe o número ou S/N.");
    if (d.complemento.length > 100) erro("complemento", "Complemento muito longo.");
    if (d.bairro.length < 2 || d.bairro.length > 80) erro("bairro", "Informe o bairro.");
    if (d.cidade.length < 2 || d.cidade.length > 80) erro("cidade", "Informe a cidade.");
    if (!/^[A-Za-z]{2}$/.test(d.uf)) erro("uf", "Use a sigla, como SP.");
  });
export type DadosPedido = z.infer<typeof pedidoSchema>;

export class ErroPedido extends Error {}

export const calcularFrete = (c: { frete_centavos: number; frete_gratis_centavos: number | null }, subtotal: number, entrega: string) =>
  entrega === "retirada" || (c.frete_gratis_centavos != null && subtotal >= c.frete_gratis_centavos) ? 0 : c.frete_centavos;

/** Preços e estoque sempre vêm do banco; do navegador só aceitamos id e quantidade. */
export async function criarPedido(d: DadosPedido): Promise<{ id: number; token: string; novo: boolean; diferente: boolean }> {
  const c = await lerConfig();
  if (!podeVender(c)) throw new ErroPedido("A loja ainda não está recebendo pedidos.");
  if (d.entrega === "entrega" ? !c.entrega_ativa : !c.retirada_ativa) throw new ErroPedido("Essa forma de entrega não está disponível agora.");
  const { chave: _, ...conteudo } = d;
  const resumo = createHash("sha256").update(JSON.stringify(conteudo)).digest("hex");
  return db().begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtext(${d.chave}))`;
    const [ja] = await tx`select id, token, resumo_envio from loja.pedidos where chave_envio = ${d.chave}`;
    if (ja) return { id: ja.id, token: ja.token, novo: false, diferente: ja.resumo_envio !== resumo };

    const ids = d.itens.map((i) => i.id);
    const produtos = await tx`select id, nome || case when tamanho <> '' then ', ' || tamanho else '' end as nome, preco_centavos, estoque from loja.produtos where id in ${tx(ids)} and ativo order by id for update`;
    const linhas = d.itens.map((i) => {
      const p = produtos.find((x) => x.id === i.id);
      if (!p) throw new ErroPedido("Um produto do carrinho saiu da loja. Volte ao carrinho para revisar.");
      if (p.estoque != null && p.estoque < i.qtd)
        throw new ErroPedido(p.estoque === 0 ? `${p.nome} acabou de esgotar. Volte ao carrinho para revisar.` : `Só ${p.estoque === 1 ? "resta 1 unidade" : `restam ${p.estoque} unidades`} de ${p.nome}. Volte ao carrinho para revisar.`);
      return { ...i, nome: p.nome as string, preco: p.preco_centavos as number, limitado: p.estoque != null };
    });
    const subtotal = linhas.reduce((s, l) => s + l.preco * l.qtd, 0);
    const frete = calcularFrete(c, subtotal, d.entrega);
    const total = subtotal + frete;
    if (total !== d.totalVisto) throw new ErroPedido("O valor do pedido mudou. Volte ao carrinho para ver o novo total.");

    const [{ numero }] = await tx`select nextval('loja.pedido_numero')::int as numero`;
    const token = randomBytes(18).toString("base64url");
    const pix = gerarPix({ chave: normalizarChave(c.pix_chave)!, nome: c.pix_nome, cidade: c.pix_cidade, centavos: total, txid: `CC${numero}` });
    const endereco = d.entrega === "entrega"
      ? { cep: d.cep.replace(/^(\d{5})(\d{3})$/, "$1-$2"), rua: d.rua, numero: d.numero, complemento: d.complemento, bairro: d.bairro, cidade: d.cidade, uf: d.uf.toUpperCase() } : null;
    const [{ id }] = await tx`insert into loja.pedidos
      (numero, token, chave_envio, resumo_envio, cliente_nome, cliente_telefone, cliente_email, entrega, endereco, observacao, subtotal_centavos, frete_centavos, total_centavos, pix_codigo)
      values (${numero}, ${token}, ${d.chave}, ${resumo}, ${d.nome}, ${d.telefone}, ${d.email}, ${d.entrega}, ${endereco ? tx.json(endereco) : null}, ${d.observacao}, ${subtotal}, ${frete}, ${total}, ${pix}) returning id`;
    for (const l of linhas) {
      await tx`insert into loja.pedido_itens (pedido_id, produto_id, nome, preco_centavos, quantidade, baixou_estoque) values (${id}, ${l.id}, ${l.nome}, ${l.preco}, ${l.qtd}, ${l.limitado})`;
      if (l.limitado) await tx`update loja.produtos set estoque = estoque - ${l.qtd} where id = ${l.id}`;
    }
    await tx`insert into loja.pedido_historico (pedido_id, status) values (${id}, 'aguardando_pagamento')`;
    return { id, token, novo: true, diferente: false };
  });
}

/** Muda a etapa; cancelar devolve o estoque uma única vez. Devolve false se nada mudou. */
export async function mudarStatus(id: number, status: Status, rastreio: string): Promise<boolean> {
  return db().begin(async (tx) => {
    const [p] = await tx`select status from loja.pedidos where id = ${id} for update`;
    if (!p) throw new ErroPedido("Pedido não encontrado.");
    await tx`update loja.pedidos set rastreio = ${rastreio} where id = ${id}`;
    if (p.status === status) return false;
    if (p.status === "cancelado") throw new ErroPedido("Um pedido cancelado não pode ser reaberto, porque o estoque já foi devolvido.");
    if (status === "cancelado") {
      // Mesma ordem de trava usada na compra, para as duas nunca se bloquearem.
      await tx`select id from loja.produtos where id in (select produto_id from loja.pedido_itens where pedido_id = ${id}) order by id for update`;
      await tx`update loja.produtos p set estoque = p.estoque + i.quantidade from loja.pedido_itens i
        where i.pedido_id = ${id} and i.produto_id = p.id and i.baixou_estoque and p.estoque is not null`;
    }
    await tx`update loja.pedidos set status = ${status} where id = ${id}`;
    await tx`insert into loja.pedido_historico (pedido_id, status) values (${id}, ${status})`;
    return true;
  });
}

export async function lerPedido(por: { token: string } | { id: number }) {
  const sql = db();
  const [pedido] = await sql<Pedido[]>`select * from loja.pedidos where ${"token" in por ? sql`token = ${por.token}` : sql`id = ${por.id}`}`;
  if (!pedido) return null;
  const itens = await sql<PedidoItem[]>`select id, nome, preco_centavos, quantidade from loja.pedido_itens where pedido_id = ${pedido.id} order by id`;
  const historico = await sql<{ status: Status; em: Date }[]>`select status, em from loja.pedido_historico where pedido_id = ${pedido.id} order by id`;
  return { ...pedido, itens, historico };
}
