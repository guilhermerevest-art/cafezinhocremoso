import "server-only";
import { db } from "./db";
import { reais } from "./dinheiro";
import { lerConfig, urlSite } from "./loja";
import type { Status } from "./status";
import { normalizarTelefone } from "./telefone";

type Acesso = { url: string; chave: string; instancia: string };
/** Com as variáveis de ambiente definidas, o painel não pede nada sobre o servidor. */
export function acessoDoAmbiente(): Acesso | null {
  const { EVOLUTION_API_URL: url, EVOLUTION_API_KEY: chave, EVOLUTION_INSTANCE: instancia } = process.env;
  if (!url || !chave) return null;
  return { url: url.trim().replace(/\/(manager\/?)?$/, ""), chave: chave.trim(), instancia: instancia?.trim() || "cafezinhocremoso" };
}
export async function lerAcesso(): Promise<Acesso | null> {
  const ambiente = acessoDoAmbiente();
  if (ambiente) return ambiente;
  const [a] = await db()<Acesso[]>`select url, chave, instancia from loja.whatsapp where id = 1`;
  return a?.url && a.chave && a.instancia ? a : null;
}

type Resposta = { status: number; dados: Record<string, any>; erro: string };
/** Chamada à Evolution API v2. Nunca lança erro e nunca devolve a chave. status 0 = sem resposta. */
export async function evolution(a: Acesso, metodo: "GET" | "POST" | "DELETE", caminho: string, corpo?: object): Promise<Resposta> {
  try {
    const r = await fetch(`${a.url}${caminho}`, {
      method: metodo,
      headers: { apikey: a.chave, ...(corpo ? { "Content-Type": "application/json" } : {}) },
      body: corpo ? JSON.stringify(corpo) : undefined,
      signal: AbortSignal.timeout(15_000),
      redirect: "error",
      cache: "no-store",
    });
    const dados = await r.json().catch(() => ({}));
    const erro = r.ok ? "" : r.status === 401 ? "A Evolution API recusou a chave. Confira a chave de acesso." : `A Evolution API respondeu com erro ${r.status}.`;
    return { status: r.status, dados: dados && typeof dados === "object" ? dados : {}, erro };
  } catch (e) {
    return { status: 0, dados: {}, erro: e instanceof Error && e.name === "TimeoutError" ? "A Evolution API demorou demais para responder." : "Não foi possível conectar à Evolution API. Confira o endereço." };
  }
}

export type Conexao = { estado: "sem_acesso" | "sem_instancia" | "desconectado" | "conectado" | "erro"; erro?: string };
export async function lerConexao(): Promise<Conexao> {
  const a = await lerAcesso();
  if (!a) return { estado: "sem_acesso" };
  const r = await evolution(a, "GET", `/instance/connectionState/${encodeURIComponent(a.instancia)}`);
  if (r.status === 404) return { estado: "sem_instancia" };
  if (r.erro) return { estado: "erro", erro: r.erro };
  return { estado: (r.dados.instance?.state ?? r.dados.state) === "open" ? "conectado" : "desconectado" };
}

/** Cria a instância se ainda não existir e pede o QR Code ou, com telefone, o código de 8 letras. */
export async function iniciarConexao(telefone: string | null): Promise<{ qr?: string; codigo?: string; erro?: string }> {
  const a = await lerAcesso();
  if (!a) return { erro: "Salve primeiro o endereço e a chave da Evolution API." };
  const inst = encodeURIComponent(a.instancia);
  const existe = await evolution(a, "GET", `/instance/connectionState/${inst}`);
  if (existe.status === 404) {
    const c = await evolution(a, "POST", "/instance/create", { instanceName: a.instancia, integration: "WHATSAPP-BAILEYS", qrcode: !telefone, ...(telefone ? { number: `55${telefone}` } : {}) });
    if (c.erro) return { erro: `Não foi possível criar a instância. ${c.erro}` };
    const qr = telefone ? null : imagemQr(c.dados.qrcode?.base64);
    if (qr) return { qr };
  } else if (existe.erro) return { erro: existe.erro };
  const r = await evolution(a, "GET", `/instance/connect/${inst}${telefone ? `?number=55${telefone}` : ""}`);
  if (r.erro) return { erro: r.erro };
  if (telefone) {
    const codigo = r.dados.pairingCode ?? r.dados.qrcode?.pairingCode;
    return typeof codigo === "string" && codigo ? { codigo } : { erro: "O código ainda não ficou pronto. Aguarde alguns segundos e tente de novo." };
  }
  const qr = imagemQr(r.dados.base64 ?? r.dados.qrcode?.base64);
  return qr ? { qr } : { erro: "O QR Code ainda não ficou pronto. Aguarde alguns segundos e tente de novo." };
}
function imagemQr(v: unknown) {
  if (typeof v !== "string") return null;
  const b = v.replace(/^data:image\/png;base64,/, "");
  return /^[A-Za-z0-9+/=]{100,}$/.test(b) ? `data:image/png;base64,${b}` : null;
}

export async function desconectar() {
  const a = await lerAcesso();
  if (!a) return { erro: "Nada para desconectar." };
  return { erro: (await evolution(a, "DELETE", `/instance/logout/${encodeURIComponent(a.instancia)}`)).erro };
}

/** Um aviso que falha não pode derrubar o pedido, então o erro volta como texto. */
export async function enviarTexto(a: Acesso, telefone: string, text: string) {
  return (await evolution(a, "POST", `/message/sendText/${encodeURIComponent(a.instancia)}`, { number: `55${telefone}`, text })).erro;
}

type PedidoAviso = { id: number; numero: number; token: string; cliente_nome: string; cliente_telefone: string; total_centavos: number; entrega: string; rastreio: string; pix_codigo: string };

function textoCliente(p: PedidoAviso, status: Status, retirada: string): string {
  const nome = p.cliente_nome.trim().split(/\s+/)[0].slice(0, 30).replace(/\./g, "");
  const link = `${urlSite()}/pedido/${p.token}`;
  const t: Record<Status, string> = {
    aguardando_pagamento: `Oi, ${nome}! Recebemos seu pedido nº ${p.numero} no Cafezinho Cremoso, no valor de ${reais(p.total_centavos)}.\n\nPara confirmar, pague com o Pix que está na página do pedido. Lá você também acompanha cada etapa:\n${link}`,
    pago: `${nome}, o pagamento do pedido nº ${p.numero} foi confirmado. Obrigado! Avisaremos quando ele entrar em preparo.\n${link}`,
    em_preparo: `${nome}, seu pedido nº ${p.numero} já está sendo preparado.\n${link}`,
    enviado: `${nome}, seu pedido nº ${p.numero} foi enviado.${p.rastreio ? `\nCódigo de rastreio: ${p.rastreio}` : ""}\n${link}`,
    pronto_retirada: `${nome}, seu pedido nº ${p.numero} está pronto para retirada.${retirada ? `\n${retirada}` : ""}\n${link}`,
    entregue: `${nome}, seu pedido nº ${p.numero} foi entregue. Esperamos que você goste! Se algo não estiver certo, é só responder aqui.`,
    cancelado: `${nome}, seu pedido nº ${p.numero} foi cancelado. Se tiver alguma dúvida, é só responder aqui.`,
  };
  return t[status];
}

export async function avisarStatus(pedidoId: number, status: Status) {
  try {
    const acesso = await lerAcesso();
    if (!acesso) return;
    const sql = db();
    const [p] = await sql<PedidoAviso[]>`select * from loja.pedidos where id = ${pedidoId}`;
    if (!p) return;
    const c = await lerConfig();
    const envios: [string, string, string][] = [["cliente", p.cliente_telefone, textoCliente(p, status, c.retirada_info)]];
    const loja = normalizarTelefone(c.whatsapp);
    if (status === "aguardando_pagamento" && loja)
      envios.push(["loja", loja, `Novo pedido nº ${p.numero}: ${p.cliente_nome}, ${reais(p.total_centavos)} (${p.entrega}).\n${urlSite()}/admin/pedidos/${p.id}`]);
    for (const [destino, tel, texto] of envios) {
      const erro = await enviarTexto(acesso, tel, texto);
      await sql`insert into loja.mensagens (pedido_id, destino, evento, ok, erro) values (${p.id}, ${destino}, ${status}, ${!erro}, ${erro})`;
    }
  } catch (e) {
    console.error("Aviso de pedido falhou", pedidoId, status, e instanceof Error ? e.message : "");
  }
}
