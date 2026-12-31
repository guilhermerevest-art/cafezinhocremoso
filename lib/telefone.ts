/** Devolve DDD + número (10 ou 11 dígitos) ou null. */
export function normalizarTelefone(t: string): string | null {
  let d = t.replace(/\D/g, "");
  if (d.length >= 12 && d.startsWith("55")) d = d.slice(2);
  return /^[1-9][1-9]\d{8,9}$/.test(d) ? d : null;
}
export const mostrarTelefone = (d: string) => d.replace(/^(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3");
