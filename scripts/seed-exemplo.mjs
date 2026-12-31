// Produtos de EXEMPLO, só para testar a loja no computador. Recusa qualquer banco que não seja local.
import postgres from "postgres";
const url = process.env.DATABASE_URL ?? "";
if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname)) throw new Error("Os exemplos só podem ser criados em um banco local.");
const sql = postgres(url, { max: 1 });
const [a] = await sql`insert into loja.categorias (nome, slug, ordem) values ('Canecas','canecas',1) returning id`;
const [b] = await sql`insert into loja.categorias (nome, slug, ordem) values ('Cafés','cafes',2) returning id`;
for (const p of [
  { nome: "Caneca exemplo azul", slug: "caneca-azul", resumo: "Produto de exemplo", preco_centavos: 5990, preco_antigo_centavos: 6990, estoque: 3, categoria_id: a.id, destaque: true, descricao: "Descrição de exemplo.\nAltura e capacidade." },
  { nome: "Cafezinho cremoso exemplo 200 g", slug: "cafezinho", resumo: "Produto de exemplo", preco_centavos: 2490, preco_antigo_centavos: null, estoque: null, categoria_id: b.id, destaque: true, descricao: "" },
  { nome: "Porta-xícara exemplo", slug: "porta-xicara", resumo: "Produto de exemplo", preco_centavos: 1850, preco_antigo_centavos: null, estoque: 1, categoria_id: a.id, destaque: false, descricao: "" },
  { nome: "Kit presente exemplo", slug: "kit", resumo: "Produto de exemplo", preco_centavos: 9900, preco_antigo_centavos: null, estoque: 0, categoria_id: null, destaque: false, descricao: "" },
]) await sql`insert into loja.produtos ${sql(p)}`;
await sql.end();
