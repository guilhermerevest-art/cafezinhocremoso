import type { Metadata } from "next";
import { metadados } from "@/lib/seo";
import { lerConfig } from "@/lib/loja";
import { mostrarTelefone, normalizarTelefone } from "@/lib/telefone";

export const metadata: Metadata = metadados({ titulo: "Privacidade e trocas", descricao: "Como a Cafezinho Cremoso usa seus dados e como pedir troca ou ajuda com um pedido.", caminho: "/privacidade" });
export default async function Privacidade() {
  const zap = normalizarTelefone((await lerConfig()).whatsapp);
  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 pt-10 leading-relaxed">
      <h1 className="text-4xl sm:text-5xl">Privacidade e trocas</h1>
      <h2 className="pt-4 text-2xl">Seus dados</h2>
      <p>Para atender o pedido, guardamos seu nome, WhatsApp, e-mail (se informado), endereço de entrega e os itens comprados. Usamos esses dados para preparar, entregar e avisar sobre o pedido, inclusive por mensagem no WhatsApp.</p>
      <p>O pagamento é feito no app do seu banco. O site não recebe dados da sua conta.</p>
      <p>O carrinho fica salvo no seu próprio navegador. O site não usa cookies de publicidade.</p>
      <h2 className="pt-4 text-2xl">Desistência e trocas</h2>
      <p>Em compras pela internet, o Código de Defesa do Consumidor garante 7 dias, contados do recebimento, para desistir da compra. Se o produto chegar com defeito, fale com a gente.</p>
      <h2 className="pt-4 text-2xl">Contato</h2>
      <p>Para pedir uma cópia, a correção ou a exclusão dos seus dados, ou falar sobre uma troca, {zap ? <>chame no <a className="link" href={`https://wa.me/55${zap}`}>WhatsApp {mostrarTelefone(zap)}</a>.</> : "fale com a loja pelo Instagram."}</p>
    </div>
  );
}
