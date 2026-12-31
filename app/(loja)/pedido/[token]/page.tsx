import type { Metadata } from "next";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { Atualizar } from "@/components/Atualizar";
import { Copiar } from "@/components/Copiar";
import { reais } from "@/lib/dinheiro";
import { lerConfig } from "@/lib/loja";
import { lerPedido } from "@/lib/pedidos";
import { etapas, STATUS } from "@/lib/status";
import { normalizarTelefone } from "@/lib/telefone";

export const metadata: Metadata = { title: "Meu pedido", robots: { index: false, follow: false }, referrer: "no-referrer" };
const quando = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

export default async function PaginaPedido({ params, searchParams }: PageProps<"/pedido/[token]">) {
  const p = await lerPedido({ token: (await params).token });
  if (!p) notFound();
  const jaFeito = (await searchParams).ja === "1";
  const zap = normalizarTelefone((await lerConfig()).whatsapp);
  const aguardando = p.status === "aguardando_pagamento";
  const lista = etapas(p.entrega);
  const atual = lista.indexOf(p.status);
  const qr = aguardando ? await QRCode.toDataURL(p.pix_codigo, { margin: 1, width: 480, errorCorrectionLevel: "M", color: { dark: "#2f1a13", light: "#ffffff" } }) : "";
  const ajuda = zap && `https://wa.me/55${zap}?text=${encodeURIComponent(aguardando ? `Oi! Segue o comprovante do pedido nº ${p.numero}.` : `Oi! Tenho uma dúvida sobre o pedido nº ${p.numero}.`)}`;
  return (
    <div className="mx-auto max-w-5xl px-4 pt-10">
      <Atualizar />
      <p className="font-semibold text-cafe-claro">Pedido nº {p.numero}</p>
      <h1 className="mt-1 text-4xl sm:text-5xl">{aguardando ? "Falta só o Pix" : STATUS[p.status]}</h1>
      {jaFeito && <p className="aviso mt-5">Este pedido já tinha sido feito na tentativa anterior, com os dados abaixo. Para mudar alguma coisa, fale com a loja antes de pagar.</p>}
      <div className="mt-8 grid items-start gap-6 md:grid-cols-2">
        {aguardando && (
          <section className="caixa" aria-label="Pagamento por Pix">
            <p className="text-3xl font-bold">{reais(p.total_centavos)}</p>
            <p className="mt-1">Aponte a câmera do app do banco ou copie o código.</p>
            <img src={qr} alt="QR Code do Pix deste pedido" width={240} height={240} className="mx-auto my-5" />
            <Copiar texto={p.pix_codigo} rotulo="Copiar código Pix" />
            <textarea readOnly aria-label="Código Pix" rows={3} className="campo font-mono !text-sm" value={p.pix_codigo} />
            <p className="mt-4">Depois que o pagamento for conferido pela loja, a etapa muda aqui nesta página.</p>
            {ajuda && <a href={ajuda} className="botao-leve mt-4 w-full">Enviar comprovante no WhatsApp</a>}
          </section>
        )}
        <section className="caixa" aria-label="Andamento">
          <h2 className="text-2xl">Andamento</h2>
          {p.status === "cancelado" ? <p className="aviso mt-4">Este pedido foi cancelado.</p> : (
            <ol className="mt-5">
              {lista.map((s, i) => {
                const h = p.historico.findLast((x) => x.status === s);
                const feito = i < atual, agora = i === atual;
                return (
                  <li key={s} aria-current={agora ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
                    {i < lista.length - 1 && <span aria-hidden className={`absolute top-6 left-[11px] h-full w-0.5 ${feito ? "bg-rosa-forte" : "bg-linha"}`} />}
                    <span aria-hidden className={`relative mt-0.5 h-6 w-6 shrink-0 rounded-full border-4 ${feito ? "border-rosa-forte bg-rosa-forte" : agora ? "border-rosa-forte bg-white" : "border-linha bg-white"}`} />
                    <span className={agora ? "font-bold" : feito ? "" : "text-cafe-claro"}>{STATUS[s]}{h && i <= atual && <span className="block text-sm font-normal text-cafe-claro">{quando.format(h.em)}</span>}</span>
                  </li>
                );
              })}
            </ol>
          )}
          {p.rastreio && <p className="mt-5">Código de rastreio: <strong className="select-all">{p.rastreio}</strong></p>}
          <p className="aviso mt-6">Guarde o link desta página para voltar quando quiser. Quem tiver o link vê o pedido.</p>
        </section>
        <section className="caixa" aria-label="Resumo do pedido">
          <h2 className="text-2xl">Resumo</h2>
          <ul className="mt-4 space-y-2">{p.itens.map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{i.quantidade}x {i.nome}</span><span className="whitespace-nowrap">{reais(i.preco_centavos * i.quantidade)}</span></li>)}</ul>
          <div className="mt-4 border-t border-linha pt-4">
            <p className="flex justify-between"><span>{p.entrega === "entrega" ? "Entrega" : "Retirada"}</span><span>{p.frete_centavos ? reais(p.frete_centavos) : "Grátis"}</span></p>
            <p className="flex justify-between text-lg font-bold"><span>Total</span><span>{reais(p.total_centavos)}</span></p>
          </div>
          {p.endereco && <p className="mt-4">{p.endereco.rua}, {p.endereco.numero}{p.endereco.complemento && `, ${p.endereco.complemento}`}<br />{p.endereco.bairro}, {p.endereco.cidade}/{p.endereco.uf}, {p.endereco.cep}</p>}
          {p.observacao && <p className="mt-4 whitespace-pre-line">Observação: {p.observacao}</p>}
          {!aguardando && ajuda && <a href={ajuda} className="botao-leve mt-6">Falar com a loja</a>}
        </section>
      </div>
    </div>
  );
}
