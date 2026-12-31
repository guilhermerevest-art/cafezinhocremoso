import { db } from "@/lib/db";

export async function GET(_: Request, { params }: RouteContext<"/imagem/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const [img] = await db()`select tipo, dados from loja.imagens where id::text = ${id}`;
  if (!img) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(img.dados), {
    headers: { "Content-Type": img.tipo, "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable", "Content-Security-Policy": "default-src 'none'" },
  });
}
