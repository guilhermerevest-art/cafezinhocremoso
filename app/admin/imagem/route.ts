import { lerAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

function tipo(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  const s = String.fromCharCode(...b.slice(0, 12));
  return s.startsWith("RIFF") && s.endsWith("WEBP") ? "image/webp" : null;
}

export async function POST(req: Request) {
  if (!(await lerAdmin())) return Response.json({ erro: "Entre de novo no painel." }, { status: 401 });
  if (Number(req.headers.get("content-length") ?? 0) > 3_000_000) return Response.json({ erro: "Foto muito grande." }, { status: 413 });
  const b = new Uint8Array(await req.arrayBuffer());
  const t = tipo(b);
  if (!t || b.length > 3_000_000) return Response.json({ erro: "Envie uma foto JPG, PNG ou WebP." }, { status: 400 });
  const sql = db();
  // Fotos enviadas e nunca usadas em um produto saem depois de um dia.
  await sql`delete from loja.imagens i where criada_em < now() - interval '1 day' and not exists (select 1 from loja.produtos p where i.id = any(p.imagens))`;
  const [{ id }] = await sql`insert into loja.imagens (tipo, dados) values (${t}, ${Buffer.from(b)}) returning id`;
  return Response.json({ id });
}
