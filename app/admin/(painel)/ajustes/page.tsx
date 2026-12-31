import type { Metadata } from "next";
import { Formulario } from "@/components/Formulario";
import { exigirAdmin } from "@/lib/auth";
import { paraCampo } from "@/lib/dinheiro";
import { lerConfig } from "@/lib/loja";
import { mostrarTelefone } from "@/lib/telefone";
import { salvarAjustes, trocarSenha } from "../../acoes";

export const metadata: Metadata = { title: "Ajustes" };
export default async function Ajustes() {
  const eu = await exigirAdmin();
  const c = await lerConfig();
  const campo = (id: string, rotulo: string, valor: string, p: React.ComponentProps<"input"> = {}, ajuda = "") => (
    <div><label className="rotulo" htmlFor={id}>{rotulo}</label><input id={id} name={id} defaultValue={valor} aria-describedby={ajuda ? `${id}-ajuda` : undefined} className="campo" {...p} />{ajuda && <p id={`${id}-ajuda`} className="mt-1 text-sm text-cafe-claro">{ajuda}</p>}</div>
  );
  const marca = (id: string, rotulo: string, v: boolean) => <label className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" name={id} defaultChecked={v} className="h-5 w-5 accent-rosa-forte" />{rotulo}</label>;
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl">Ajustes</h1>
      <div className="caixa mt-6"><Formulario acao={salvarAjustes} botao="Salvar ajustes" className="space-y-10">
        <section className="space-y-4"><h2 className="text-2xl">Pix</h2>
          {campo("pix_chave", "Chave Pix", c.pix_chave, { maxLength: 100, autoComplete: "off" }, "CPF, CNPJ, celular com DDD, e-mail ou chave aleatória. Faça um pedido de teste e confira o nome que aparece no banco.")}
          <div className="grid gap-4 sm:grid-cols-2">{campo("pix_nome", "Nome de quem recebe", c.pix_nome, { maxLength: 25 })}{campo("pix_cidade", "Cidade", c.pix_cidade, { maxLength: 15 })}</div>
        </section>
        <section className="space-y-4"><h2 className="text-2xl">Entrega</h2>
          {marca("entrega_ativa", "Fazer entregas", c.entrega_ativa)}
          <div className="grid gap-4 sm:grid-cols-2">{campo("frete", "Valor da entrega (R$)", paraCampo(c.frete_centavos), { inputMode: "decimal" })}{campo("frete_gratis", "Entrega grátis a partir de (R$)", paraCampo(c.frete_gratis_centavos), { inputMode: "decimal" }, "Deixe vazio para sempre cobrar.")}</div>
          {campo("entrega_info", "Aviso sobre a entrega", c.entrega_info, { maxLength: 200, placeholder: "Região atendida e prazo" })}
          {marca("retirada_ativa", "Permitir retirada", c.retirada_ativa)}
          {campo("retirada_info", "Onde e quando retirar", c.retirada_info, { maxLength: 200 })}
        </section>
        <section className="space-y-4"><h2 className="text-2xl">Contato</h2>
          {campo("whatsapp", "WhatsApp da loja", c.whatsapp && mostrarTelefone(c.whatsapp), { type: "tel" }, "Aparece no site e recebe os avisos de pedido novo.")}
          {campo("instagram", "Instagram", c.instagram)}
          <div><label className="rotulo" htmlFor="sobre">Nossa história (opcional)</label><textarea id="sobre" name="sobre" rows={5} maxLength={2000} defaultValue={c.sobre} className="campo" /></div>
        </section>
        <section className="space-y-4"><h2 className="text-2xl">Google</h2>
          {campo("cidade", "Cidade ou região atendida", c.cidade, { maxLength: 60 }, "Aparece no site e no título do Google, para quem busca na sua região. Escreva como em “Belo Horizonte e região”.")}
          {campo("google_verificacao", "Código do Google Search Console", c.google_verificacao, { maxLength: 300, autoComplete: "off" }, "Escolha a opção “Tag HTML” no Search Console e cole aqui a etiqueta inteira.")}
        </section>
      </Formulario></div>
      <section className="caixa mt-6"><h2 className="mb-4 text-2xl">Trocar senha</h2><Formulario acao={trocarSenha} botao="Trocar senha">
        <input type="hidden" name="usuario" autoComplete="username" value={eu.email} />
        <div><label className="rotulo" htmlFor="atual">Senha atual</label><input id="atual" name="atual" type="password" autoComplete="current-password" required className="campo" /></div>
        <div><label className="rotulo" htmlFor="nova">Senha nova (10 caracteres ou mais)</label><input id="nova" name="nova" type="password" autoComplete="new-password" minLength={10} required className="campo" /></div>
      </Formulario></section>
    </div>
  );
}
