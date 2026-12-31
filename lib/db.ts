import "server-only";
import postgres from "postgres";

const g = globalThis as unknown as { _sql?: postgres.Sql };

function conectar() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL não definida");
  return postgres(url, {
    max: 3,
    idle_timeout: 20,
    connect_timeout: 10,
    ssl: (process.env.DATABASE_SSL as "require" | undefined) ?? "prefer",
  });
}

/** Conexão criada só no primeiro uso, para o build não precisar do banco. */
export function db() {
  return (g._sql ??= conectar());
}
