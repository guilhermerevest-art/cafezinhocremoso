"use server";
import { lerVerificacao } from "@/lib/seo";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import type { Retorno } from "@/components/Formulario";
import { abrirSessao, conferirSenha, exigirAdmin, fecharSessao, gerarHash, iguais } from "@/lib/auth";
import { db } from "@/lib/db";
import { paraCentavos } from "@/lib/dinheiro";
import { dentroDoLimite } from "@/lib/limite";
import { ErroPedido, mudarStatus } from "@/lib/pedidos";
import { chaveAmbigua, normalizarChave } from "@/lib/pix";
import { STATUS, type Status } from "@/lib/status";
import { normalizarTelefone } from "@/lib/telefone";
import { avisarStatus, desconectar, enviarTexto, iniciarConexao, lerAcesso, lerConexao } from "@/lib/whatsapp";

const t = (f: FormData, n: string, max = 200) => String(f.get(n) ?? "").trim().slice(0, max);
const slugar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "item";
const inteiro = (v: unknown) => { const n = Number(v); return Number.isInteger(n) && n > 0 && n < 2_000_000_000 ? n : null; };

export async function entrar(f: FormData): Promise<Retorno> {
  if (!(await dentroDoLimite("login", 8, 15))) return { erro: "Muitas tentativas. Aguarde 15 minutos." };
  if (!(await dentroDoLimite("login", 40, 15, t(f, "email").toLowerCase()))) return { erro: "Muitas tentativas. Aguarde 15 minutos." };
  const [a] = await db()`select id, senha_hash from loja.admins where email = ${t(f, "email").toLowerCase()}`;
  if (!(await conferirSenha(String(f.get("senha") ?? "").slice(0, 200), a?.senha_hash))) return { erro: "E-mail ou senha incorretos." };
  await abrirSessao(a.id);
  redirect("/admin");
}
export async function sair() {
  await fecharSessao();
  redirect("/admin/entrar");
}

export async function primeiroAcesso(f: FormData): Promise<Retorno> {
  if (!(await dentroDoLimite("setup", 8, 15))) return { erro: "Muitas tentativas. Aguarde 15 minutos." };
  const segredo = process.env.SETUP_TOKEN;
  if (!segredo || segredo.length < 20 || !iguais(t(f, "token"), segredo)) return { erro: "Este link de primeiro acesso não é válido." };
  const email = t(f, "email").toLowerCase(), senha = String(f.get("senha") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: "Confira o e-mail." };
  if (senha.length < 10 || senha.length > 200) return { erro: "Use uma senha com pelo menos 10 caracteres." };
  const hash = await gerarHash(senha);
  // A trava impede que dois envios ao mesmo tempo criem dois donos.
  const id = await db().begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(724002)`;
    if ((await tx`select 1 from loja.admins limit 1`).length) return null;
    return (await tx`insert into loja.admins (email, senha_hash) values (${email}, ${hash}) returning id`)[0].id as number;
  });
  if (!id) return { erro: "O primeiro acesso já foi feito. Entre com seu e-mail e senha." };
  await abrirSessao(id);
  redirect("/admin/ajustes");
}

export async function trocarSenha(f: FormData): Promise<Retorno> {
  const eu = await exigirAdmin();
  if (!(await dentroDoLimite("senha", 8, 15))) return { erro: "Muitas tentativas. Aguarde 15 minutos." };
  const nova = String(f.get("nova") ?? "");
  if (nova.length < 10 || nova.length > 200) return { erro: "Use uma senha nova com pelo menos 10 caracteres." };
  const sql = db();
  const [a] = await sql`select senha_hash from loja.admins where id = ${eu.id}`;
  if (!(await conferirSenha(String(f.get("atual") ?? "").slice(0, 200), a.senha_hash))) return { erro: "A senha atual está incorreta." };
  await sql`update loja.admins set senha_hash = ${await gerarHash(nova)} where id = ${eu.id}`;
  await sql`delete from loja.sessoes where admin_id = ${eu.id}`;
  await abrirSessao(eu.id);
  return { ok: "Senha trocada. Os outros aparelhos foram desconectados." };
}

export async function salvarProduto(f: FormData): Promise<Retorno> {
  await exigirAdmin();
  const visto = t(f, "estoque_visto");
  const nome = t(f, "nome", 120), preco = paraCentavos(t(f, "preco"));
  if (nome.length < 2) return { erro: "Informe o nome do produto." };
  if (!preco) return { erro: "Informe o preço, como 29,90." };
  const antigoTxt = t(f, "preco_antigo"), antigo = antigoTxt ? paraCentavos(antigoTxt) : null;
  if (antigoTxt && (!antigo || antigo <= preco)) return { erro: "O preço antes da oferta precisa ser maior que o preço atual." };
  const estTxt = t(f, "estoque"), estoque = estTxt === "" ? null : Number(estTxt);
  if (estoque !== null && (!/^\d{1,6}$/.test(estTxt))) return { erro: "O estoque precisa ser um número inteiro, ou vazio para não controlar." };
  const imagens = f.getAll("imagens").map(String).filter((i) => /^[0-9a-f-]{36}$/.test(i)).slice(0, 8);
  const tamanho = t(f, "tamanho", 30);
  const dados = { nome, tamanho, resumo: t(f, "resumo", 200), descricao: t(f, "descricao", 5000), preco_centavos: preco, preco_antigo_centavos: antigo, estoque, categoria_id: inteiro(f.get("categoria_id")), imagens, ativo: f.has("ativo"), ...(f.has("sem_ilustracao") && { ilustracao: "" }), destaque: f.has("destaque") };
  const sql = db();
  const id = inteiro(f.get("id"));
  if (id) {
    // Estoque só é gravado quando foi alterado no formulário, e nunca por cima de uma venda feita no meio tempo.
    const { estoque: _, ...resto } = dados;
    const r = estTxt === visto
      ? await sql`update loja.produtos set ${sql(resto)}, atualizado_em = now() where id = ${id} returning id`
      : await sql`update loja.produtos set ${sql(dados)}, atualizado_em = now() where id = ${id} and coalesce(estoque::text, '') = ${visto} returning id`;
    if (!r.length) return { erro: "O estoque mudou enquanto você editava, provavelmente por uma venda. Recarregue a página e refaça a alteração." };
    revalidatePath("/admin/produtos");
    redirect("/admin/produtos?salvo=1");
  }
  const base = slugar(`${nome} ${tamanho}`);
  for (let n = 1; n < 50; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const r = await sql`insert into loja.produtos ${sql({ ...dados, slug })} on conflict (slug) do nothing returning id`;
    if (r.length) redirect("/admin/produtos?salvo=1");
  }
  return { erro: "Já existem muitos produtos com esse nome. Escolha outro." };
}
export async function excluirProduto(f: FormData): Promise<Retorno> {
  await exigirAdmin();
  const id = inteiro(f.get("id"));
  if (id) await db()`delete from loja.produtos where id = ${id}`;
  redirect("/admin/produtos");
}

export async function salvarCategoria(f: FormData): Promise<Retorno> {
  await exigirAdmin();
  const nome = t(f, "nome", 50), id = inteiro(f.get("id"));
  if (nome.length < 2) return { erro: "Informe o nome da categoria." };
  const ordem = Math.min(999, Math.max(0, Math.trunc(Number(f.get("ordem")) || 0)));
  const sql = db();
  if (id) await sql`update loja.categorias set nome = ${nome}, ordem = ${ordem} where id = ${id}`;
  else if (!(await sql`insert into loja.categorias (nome, slug, ordem) values (${nome}, ${slugar(nome)}, ${ordem}) on conflict do nothing returning id`).length) return { erro: "Já existe uma categoria com esse nome." };
  return { ok: "Salvo." };
}
export async function excluirCategoria(f: FormData): Promise<Retorno> {
  await exigirAdmin();
  const id = inteiro(f.get("id"));
  if (id) await db()`delete from loja.categorias where id = ${id}`;
  return {};
}

export async function salvarPedido(f: FormData): Promise<Retorno> {
  await exigirAdmin();
  const id = inteiro(f.get("id")), status = t(f, "status") as Status;
  if (!id || !Object.hasOwn(STATUS, status)) return { erro: "Etapa inválida." };
  try {
    const mudou = await mudarStatus(id, status, t(f, "rastreio", 60));
    const avisar = mudou && f.has("avisar");
    if (avisar) after(() => avisarStatus(id, status));
    return { ok: avisar ? "Salvo. O aviso está sendo enviado." : "Salvo." };
  } catch (e) {
    if (e instanceof ErroPedido) return { erro: e.message };
    throw e;
  }
}

export async function salvarAjustes(f: FormData): Promise<Retorno> {
  await exigirAdmin();
  const chave = t(f, "pix_chave", 100);
  if (chave && !normalizarChave(chave)) return { erro: chaveAmbigua(chave) ? "Este número pode ser um CPF ou um celular. Se for celular, digite com +55 na frente. Se for CPF, use pontos e traço, como 123.456.789-09." : "A chave Pix não parece válida. Use CPF, CNPJ, celular com DDD, e-mail ou chave aleatória." };
  if (chave && (!t(f, "pix_nome") || !t(f, "pix_cidade"))) return { erro: "Informe também o nome e a cidade de quem recebe o Pix." };
  const zapTxt = t(f, "whatsapp"), zap = zapTxt ? normalizarTelefone(zapTxt) : "";
  if (zap === null) return { erro: "Confira o WhatsApp da loja, com DDD." };
  const frete = paraCentavos(t(f, "frete") || "0"), gratisTxt = t(f, "frete_gratis"), gratis = gratisTxt ? paraCentavos(gratisTxt) : null;
  if (frete === null || (gratisTxt && !gratis)) return { erro: "Confira os valores de entrega." };
  if (!f.has("entrega_ativa") && !f.has("retirada_ativa")) return { erro: "Ative a entrega, a retirada ou as duas." };
  const verificacao = lerVerificacao(t(f, "google_verificacao", 300));
  if (verificacao === null) return { erro: "O código do Google não parece certo. Copie de novo a etiqueta do Search Console." };
  const sql = db();
  await sql`update loja.config set ${sql({
    pix_chave: chave, pix_nome: t(f, "pix_nome", 25), pix_cidade: t(f, "pix_cidade", 15), whatsapp: zap,
    instagram: t(f, "instagram", 200).replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/[^A-Za-z0-9._]/g, "").slice(0, 30),
    frete_centavos: frete, frete_gratis_centavos: gratis, entrega_ativa: f.has("entrega_ativa"), entrega_info: t(f, "entrega_info", 200),
    retirada_ativa: f.has("retirada_ativa"), retirada_info: t(f, "retirada_info", 200), sobre: t(f, "sobre", 2000),
    cidade: t(f, "cidade", 60), google_verificacao: verificacao,
  })} where id = 1`;
  return { ok: "Ajustes salvos." };
}

export async function salvarAcessoWhatsapp(f: FormData): Promise<Retorno> {
  await exigirAdmin();
  let url: URL;
  try { url = new URL(t(f, "url", 300)); } catch { return { erro: "Informe o endereço completo, como https://evolution.seusite.com.br" }; }
  if (!/^https?:$/.test(url.protocol) || url.username || url.password) return { erro: "O endereço precisa começar com https:// ou http://." };
  const base = (url.origin + url.pathname).replace(/\/(manager\/?)?$/, "");
  const instancia = t(f, "instancia", 50), chave = t(f, "chave", 300);
  if (!/^[\p{L}\d_ .-]+$/u.test(instancia) || /^\.+$/.test(instancia)) return { erro: "O nome da instância só pode ter letras, números, espaço, ponto, _ e -." };
  const sql = db();
  const [atual] = await sql`select url, chave from loja.whatsapp where id = 1`;
  // A chave salva só vale para o servidor em que foi cadastrada: outro endereço exige digitá-la de novo.
  if (!chave && (!atual.chave || atual.url !== base)) return { erro: "Informe a chave da Evolution API." };
  await sql`update loja.whatsapp set url = ${base}, chave = ${chave || atual.chave}, instancia = ${instancia} where id = 1`;
  const c = await lerConexao();
  return c.erro ? { erro: `Salvo, mas o teste falhou. ${c.erro}` } : { ok: "Acesso salvo e testado." };
}
export async function conectarWhatsapp(telefone: string | null) {
  await exigirAdmin();
  if (telefone === null) return iniciarConexao(null);
  const n = normalizarTelefone(String(telefone));
  return n ? iniciarConexao(n) : { erro: "Informe o número com DDD." };
}
export async function estadoWhatsapp() {
  await exigirAdmin();
  return lerConexao();
}
export async function desconectarWhatsapp(): Promise<Retorno> {
  await exigirAdmin();
  const r = await desconectar();
  return r.erro ? { erro: r.erro } : { ok: "WhatsApp desconectado." };
}
export async function testarWhatsapp(f: FormData): Promise<Retorno> {
  await exigirAdmin();
  const n = normalizarTelefone(t(f, "telefone")), a = await lerAcesso();
  if (!n) return { erro: "Informe o número com DDD." };
  if (!a) return { erro: "Salve primeiro o acesso à Evolution API." };
  const erro = await enviarTexto(a, n, "Teste do Cafezinho Cremoso: os avisos de pedido estão funcionando.");
  return erro ? { erro } : { ok: "Mensagem enviada." };
}
