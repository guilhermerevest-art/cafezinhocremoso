import type { Metadata } from "next";
import { Formulario } from "@/components/Formulario";
import { exigirAdmin } from "@/lib/auth";
import { lerCategorias } from "@/lib/loja";
import { excluirCategoria, salvarCategoria } from "../../acoes";

export const metadata: Metadata = { title: "Categorias" };
export default async function Categorias() {
  await exigirAdmin();
  const categorias = await lerCategorias();
  const campos = (c?: { id: number; nome: string; ordem: number }) => (
    <div className="grid grid-cols-[1fr_5rem] gap-3">
      {c && <input type="hidden" name="id" value={c.id} />}
      <label className="rotulo">Nome<input name="nome" required maxLength={50} defaultValue={c?.nome} className="campo font-normal" /></label>
      <label className="rotulo">Ordem<input name="ordem" inputMode="numeric" defaultValue={c?.ordem ?? categorias.length + 1} className="campo font-normal" /></label>
    </div>
  );
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl">Categorias</h1>
      <p className="mt-2">Elas viram os filtros da vitrine, na ordem que você definir.</p>
      <section className="caixa mt-6"><h2 className="mb-4 text-2xl">Nova categoria</h2><Formulario key={categorias.length} acao={salvarCategoria} botao="Criar categoria">{campos()}</Formulario></section>
      {categorias.map((c) => (
        <section key={c.id} className="caixa mt-4" aria-label={c.nome}>
          <Formulario acao={salvarCategoria} botao="Salvar">{campos(c)}</Formulario>
          <div className="mt-4"><Formulario acao={excluirCategoria} botao="Excluir" enviando="Excluindo…" perigo confirmar="Os produtos desta categoria ficam sem categoria."><input type="hidden" name="id" value={c.id} /></Formulario></div>
        </section>
      ))}
    </div>
  );
}
