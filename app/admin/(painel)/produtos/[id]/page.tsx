import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Formulario } from "@/components/Formulario";
import { Fotos } from "@/components/Fotos";
import { exigirAdmin } from "@/lib/auth";
import { paraCampo } from "@/lib/dinheiro";
import { lerCategorias, lerProdutoPorId } from "@/lib/loja";
import { excluirProduto, salvarProduto } from "../../../acoes";

export const metadata: Metadata = { title: "Produto" };
export default async function EditarProduto({ params }: PageProps<"/admin/produtos/[id]">) {
  await exigirAdmin();
  const { id } = await params;
  const p = id === "novo" ? undefined : /^\d{1,9}$/.test(id) ? await lerProdutoPorId(Number(id)) : undefined;
  if (id !== "novo" && !p) notFound();
  const categorias = await lerCategorias();
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/admin/produtos" className="link inline-block py-2">Produtos</Link>
      <h1 className="mt-1 text-4xl">{p ? p.nome : "Novo produto"}</h1>
      <div className="caixa mt-6">
        <Formulario acao={salvarProduto} botao="Salvar produto" className="space-y-5">
          {p && <><input type="hidden" name="id" value={p.id} /><input type="hidden" name="estoque_visto" value={p.estoque ?? ""} /></>}
          <Fotos iniciais={p?.imagens ?? []} ilustracao={p?.ilustracao} />
          <div><label className="rotulo" htmlFor="nome">Nome</label><input id="nome" name="nome" required maxLength={120} defaultValue={p?.nome} className="campo" /></div>
          <div><label className="rotulo" htmlFor="tamanho">Tamanho (opcional)</label><input id="tamanho" name="tamanho" maxLength={30} defaultValue={p?.tamanho} placeholder="500 g" aria-describedby="tamanho-ajuda" className="campo" /><p id="tamanho-ajuda" className="mt-1 text-sm text-cafe-claro">Para vender em 1 kg e 500 g, cadastre dois produtos com o mesmo nome e a mesma categoria. Eles aparecem juntos na loja.</p></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="rotulo" htmlFor="preco">Preço (R$)</label><input id="preco" name="preco" required inputMode="decimal" placeholder="29,90" defaultValue={paraCampo(p?.preco_centavos)} className="campo" /></div>
            <div><label className="rotulo" htmlFor="preco_antigo">Preço antes da oferta (opcional)</label><input id="preco_antigo" name="preco_antigo" inputMode="decimal" defaultValue={paraCampo(p?.preco_antigo_centavos)} className="campo" /></div>
            <div><label className="rotulo" htmlFor="estoque">Estoque</label><input id="estoque" name="estoque" inputMode="numeric" defaultValue={p?.estoque ?? ""} aria-describedby="estoque-ajuda" className="campo" /><p id="estoque-ajuda" className="mt-1 text-sm text-cafe-claro">Deixe vazio para não controlar.</p></div>
            <div><label className="rotulo" htmlFor="categoria_id">Categoria</label><select id="categoria_id" name="categoria_id" defaultValue={p?.categoria_id ?? ""} className="campo"><option value="">Sem categoria</option>{categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></div>
          </div>
          <div><label className="rotulo" htmlFor="resumo">Resumo</label><input id="resumo" name="resumo" maxLength={200} defaultValue={p?.resumo} placeholder="Uma frase que aparece na vitrine" className="campo" /></div>
          <div><label className="rotulo" htmlFor="descricao">Descrição</label><textarea id="descricao" name="descricao" rows={6} maxLength={5000} defaultValue={p?.descricao} placeholder="Ingredientes, modo de preparo, validade" className="campo" /></div>
          <div>
            <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="ativo" defaultChecked={p?.ativo ?? true} className="h-5 w-5 accent-rosa-forte" />Mostrar na loja</label>
            <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="destaque" defaultChecked={p?.destaque} className="h-5 w-5 accent-rosa-forte" />Mostrar entre os primeiros</label>
          </div>
        </Formulario>
      </div>
      {p && <div className="mt-6"><Formulario acao={excluirProduto} botao="Excluir produto" enviando="Excluindo…" perigo confirmar="Isso apaga o produto de vez. Os pedidos já feitos continuam guardados. Para só esconder, desmarque Mostrar na loja."><input type="hidden" name="id" value={p.id} /></Formulario></div>}
    </div>
  );
}
