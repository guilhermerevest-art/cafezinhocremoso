const fmt = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const reais = (centavos: number) => fmt.format(centavos / 100);

/** "1.234,56", "29,9", "29.90" ou "R$ 30" viram centavos; texto inválido vira null. */
export function paraCentavos(texto: string): number | null {
  let t = texto.replace(/[R$\s\u00a0]/g, "");
  if (t.includes(",")) {
    if (!/^(\d+|\d{1,3}(\.\d{3})+),\d{1,2}$/.test(t)) return null;
    t = t.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(t)) return null;
  return Math.round(Number(t) * 100);
}
export const paraCampo = (c: number | null | undefined) => (c == null ? "" : (c / 100).toFixed(2).replace(".", ","));
