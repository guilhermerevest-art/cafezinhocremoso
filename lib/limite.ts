import "server-only";
import { headers } from "next/headers";
import { db } from "./db";

/** Registra uma tentativa e diz se ainda está dentro do limite. */
export async function dentroDoLimite(acao: string, max: number, minutos: number, alvo?: string) {
  // Com alvo (telefone, e-mail), o limite vale para todos os visitantes somados.
  const h = await headers();
  // Na Vercel, x-real-ip é definido pela plataforma e não pode ser forjado pelo visitante.
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const chave = alvo === undefined ? `${acao}:${ip}` : `${acao}>${alvo.slice(0, 200)}`;
  const sql = db();
  await sql`delete from loja.tentativas where em < now() - interval '1 day'`;
  await sql`insert into loja.tentativas (chave) values (${chave})`;
  const [{ n }] = await sql`select count(*)::int as n from loja.tentativas where chave = ${chave} and em > now() - make_interval(mins => ${minutos})`;
  return n <= max;
}
