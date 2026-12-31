import type { MetadataRoute } from "next";
import { listarProdutos, urlSite } from "@/lib/loja";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = urlSite();
  return [{ url: base }, { url: `${base}/privacidade` }, ...(await listarProdutos()).map((p) => ({ url: `${base}/produto/${p.slug}` }))];
}
