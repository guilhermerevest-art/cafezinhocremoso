import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";

const COOKIE = "cc_admin";
const DIAS = 14;
const sha = (t: string) => createHash("sha256").update(t).digest("hex");
const derivar = (senha: string, sal: Buffer) =>
  new Promise<Buffer>((ok, erro) => scrypt(senha, sal, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? erro(e) : ok(k))));

export async function gerarHash(senha: string) {
  const sal = randomBytes(16);
  return `${sal.toString("hex")}:${(await derivar(senha, sal)).toString("hex")}`;
}
export async function conferirSenha(senha: string, hash: string | undefined) {
  // Sem usuário, faz o mesmo trabalho para não revelar quais e-mails existem.
  const [sal, chave] = (hash ?? `${"0".repeat(32)}:${"0".repeat(128)}`).split(":").map((h) => Buffer.from(h, "hex"));
  return timingSafeEqual(await derivar(senha, sal), chave) && Boolean(hash);
}
export function iguais(a: string, b: string) {
  return timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));
}

export async function abrirSessao(adminId: number) {
  const token = randomBytes(32).toString("base64url");
  const sql = db();
  await sql`delete from loja.sessoes where expira_em < now()`;
  await sql`insert into loja.sessoes values (${sha(token)}, ${adminId}, now() + make_interval(days => ${DIAS}))`;
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DIAS * 86400 });
}
export async function fecharSessao() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await db()`delete from loja.sessoes where token_hash = ${sha(t)}`;
  jar.delete(COOKIE);
}
export const lerAdmin = cache(async () => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const [a] = await db()<{ id: number; email: string }[]>`select a.id, a.email from loja.sessoes s join loja.admins a on a.id = s.admin_id
    where s.token_hash = ${sha(t)} and s.expira_em > now()`;
  return a ?? null;
});
/** Toda página e toda ação do painel chama isto: o layout sozinho não protege as ações. */
export async function exigirAdmin() {
  return (await lerAdmin()) ?? redirect("/admin/entrar");
}
