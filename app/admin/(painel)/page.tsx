import Link from "next/link";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { reais } from "@/lib/dinheiro";
import type { Pedido } from "@/lib/pedidos";
import { STATUS, type Status } from "@/lib/status";

const quando = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
const cor: Record<Status, string> = { aguardando_pagamento: "bg-rosa-claro", pago: "bg-rosa-forte text-white", em_preparo: "bg-[#d9ebe6]", enviado: "bg-[#d9ebe6]", pronto_retirada: "bg-[#d9ebe6]", entregue: "bg-[#dcefe4]", cancelado: "bg-linha" };

export default async function Pedidos({ searchParams }: PageProps<"/admin">) {
  await exigirAdmin();
  const sp = await searchParams;
  const status = typeof sp.status === "string" && Object.hasOwn(STATUS, sp.status) ? (sp.status as Status) : null;
  const pagina = Math.max(1, Math.min(1000, Number(sp.pagina) || 1) | 0);
  const sql = db();
  const contagem = Object.fromEntries((await sql`select status, count(*)::int as n from loja.pedidos group by status`).map((r) => [r.status, r.n])) as Partial<Record<Status, number>>;
  const linhas = await sql<Pedido[]>`select * from loja.pedidos ${status ? sql`where status = ${status}` : sql``} order by id desc limit 31 offset ${(pagina - 1) * 30}`;
  const pedidos = linhas.slice(0, 30);
  const total = Object.values(contagem).reduce((a, b) => a + b, 0);
  const filtro = (ativo: boolean) => `inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold whitespace-nowrap ${ativo ? "border-rosa-forte bg-rosa-forte text-white" : "border-[#8b8f8e] bg-white"}`;
  const link = (n: number) => `/admin?${new URLSearchParams({ ...(status ? { status } : {}), pagina: String(n) })}`;
  return (
    <>
      <h1 className="text-4xl">Pedidos</h1>
      <nav aria-label="Filtrar por etapa" className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-2 md:flex-wrap">
        <Link href="/admin" className={filtro(!status)}>Todos ({total})</Link>
        {(Object.keys(STATUS) as Status[]).filter((s) => contagem[s] || s === status).map((s) => <Link key={s} href={`/admin?status=${s}`} className={filtro(s === status)}>{STATUS[s]} ({contagem[s] ?? 0})</Link>)}
      </nav>
      {pedidos.length === 0 ? <p className="mt-8 text-lg">{total ? "Nenhum pedido nesta etapa." : "Nenhum pedido ainda. Eles aparecem aqui assim que forem feitos."}</p> : (
        <ul className="mt-4 divide-y divide-linha overflow-hidden rounded-3xl border border-linha bg-white">
          {pedidos.map((p) => (
            <li key={p.id}><Link href={`/admin/pedidos/${p.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 p-4 hover:bg-esmalte md:grid-cols-[6rem_1fr_10rem_8rem_12rem]">
              <span className="font-bold">nº {p.numero}</span>
              <span className="order-3 truncate md:order-none">{p.cliente_nome}</span>
              <span className="order-5 text-sm text-cafe-claro md:order-none">{quando.format(p.criado_em)}{p.status === "aguardando_pagamento" && Date.now() - p.criado_em.getTime() > 86_400_000 && <strong className="block text-alerta">Mais de 1 dia sem Pix</strong>}</span>
              <span className="order-2 text-right font-bold md:order-none">{reais(p.total_centavos)}</span>
              <span className={`order-4 justify-self-end rounded-full px-3 py-1 text-center text-xs font-semibold md:order-none ${cor[p.status]}`}>{STATUS[p.status]}</span>
            </Link></li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex justify-between">{pagina > 1 ? <Link className="link py-2" href={link(pagina - 1)}>Mais recentes</Link> : <span />}{linhas.length > 30 && <Link className="link py-2" href={link(pagina + 1)}>Mais antigos</Link>}</div>
    </>
  );
}
