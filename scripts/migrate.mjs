// Cria as tabelas da loja no schema "loja", separado de tudo que já existe no banco.
// Se houver outras tabelas e a loja ainda não tiver sido criada, só lista e para,
// até DB_MIGRATE=1 confirmar que pode continuar.
import { readFileSync, readdirSync } from "node:fs";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("[banco] DATABASE_URL não definida: nenhuma tabela criada.");
  process.exit(0);
}
const sql = postgres(url, { max: 1, connect_timeout: 15, ssl: process.env.DATABASE_SSL ?? "prefer", onnotice: () => {} });
try {
  const [con] = await sql`select current_database() as banco, version() as versao,
    coalesce((select ssl from pg_stat_ssl where pid = pg_backend_pid()), false) as ssl`;
  console.log(`[banco] conectado a ${con.banco} (${con.versao.split(" on ")[0]}), conexão criptografada: ${con.ssl ? "sim" : "não"}`);
  const outras = await sql`
    select n.nspname || '.' || c.relname as nome, c.reltuples::bigint as linhas
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where c.relkind in ('r','p') and n.nspname not in ('pg_catalog','information_schema','loja') and n.nspname not like 'pg_%'
    order by 1`;
  const [{ existe }] = await sql`select to_regclass('loja._migracoes') is not null as existe`;
  const [{ schema }] = await sql`select exists(select 1 from pg_namespace where nspname = 'loja') as schema`;
  console.log(`[banco] tabelas já existentes fora da loja: ${outras.length ? outras.map((t) => `${t.nome} (~${t.linhas})`).join(", ") : "nenhuma"}`);

  if (!existe && (outras.length || schema) && process.env.DB_MIGRATE !== "1") {
    throw new Error("O banco já tem conteúdo. Nada foi criado. Confira a lista acima e defina DB_MIGRATE=1 para continuar.");
  }
  await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(724001)`;
    await tx`create schema if not exists loja`;
    await tx`create table if not exists loja._migracoes (nome text primary key, em timestamptz not null default now())`;
    const feitas = new Set((await tx`select nome from loja._migracoes`).map((r) => r.nome));
    const pasta = new URL("./migracoes/", import.meta.url);
    for (const nome of readdirSync(pasta).filter((n) => n.endsWith(".sql")).sort()) {
      if (feitas.has(nome)) continue;
      await tx.unsafe(readFileSync(new URL(nome, pasta), "utf8"));
      await tx`insert into loja._migracoes (nome) values (${nome})`;
      console.log(`[banco] aplicada ${nome}`);
    }
  });
  console.log("[banco] pronto.");
} catch (e) {
  console.error("[banco] falhou:", e.code ?? "", e.message);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
