import { reais } from "./dinheiro.ts";

export const enderecoIlustracao = (nome: string) => `/ilustrativas/${nome}.jpg`;

export const textoProduto = (nome: string, centavos: number) => `${nome} por ${reais(centavos).replace(/\u00a0/g, " ")} na Cafezinho Cremoso`;

/** Endereços que abrem cada rede já com o texto e o link prontos. */
export function linksDeCompartilhar(texto: string, url: string) {
  const t = encodeURIComponent(texto), u = encodeURIComponent(url);
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${texto}\n${url}`)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    x: `https://x.com/intent/post?text=${t}&url=${u}`,
    telegram: `https://t.me/share/url?url=${u}&text=${t}`,
  };
}
