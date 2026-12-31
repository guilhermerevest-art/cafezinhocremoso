// Gera o "copia e cola" do Pix (BR Code estático, padrão EMV do Banco Central).
const campo = (id: string, valor: string) => id + String(valor.length).padStart(2, "0") + valor;
const limpar = (t: string, max: number) =>
  t.normalize("NFD").replace(/[^\x20-\x7e]/g, "").replace(/[^A-Za-z0-9 .\-]/g, "").trim().slice(0, max).trim();

export function crc16(texto: string): string {
  let crc = 0xffff;
  for (let i = 0; i < texto.length; i++) {
    crc ^= texto.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function cpfValido(d: string) {
  if (!/^\d{11}$/.test(d) || /^(\d)\1+$/.test(d)) return false;
  const dv = (n: number) => {
    let s = 0;
    for (let i = 0; i < n; i++) s += Number(d[i]) * (n + 1 - i);
    return ((s * 10) % 11) % 10;
  };
  return dv(9) === Number(d[9]) && dv(10) === Number(d[10]);
}

/** Onze números sem pontuação que servem tanto como CPF quanto como celular: adivinhar mandaria o dinheiro para outra pessoa. */
export const chaveAmbigua = (chave: string) => {
  const d = chave.trim();
  return /^\d{11}$/.test(d) && d[2] === "9" && cpfValido(d);
};

/** Coloca a chave no formato aceito pelos bancos. Devolve null se não parecer uma chave Pix. */
export function normalizarChave(chave: string): string | null {
  const c = chave.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return c.length <= 77 ? c.toLowerCase() : null;
  if (/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(c)) return c.toLowerCase();
  if (/^\+55\d{10,11}$/.test(c.replace(/[\s()\-]/g, ""))) return c.replace(/[\s()\-]/g, "");
  const d = c.replace(/\D/g, "");
  if (!/^[\d\s().\-/]+$/.test(c)) return null;
  if (d.length === 14) return d;
  if (d.length === 11) {
    if (chaveAmbigua(c)) return null;
    // Escrito como CPF (com pontos), nunca vira celular, mesmo com erro de digitação.
    if (c.includes(".")) return cpfValido(d) ? d : null;
    if (!c.includes("(") && cpfValido(d)) return d;
    return d[2] === "9" ? "+55" + d : null;
  }
  return null;
}

export function gerarPix(p: { chave: string; nome: string; cidade: string; centavos: number; txid: string }): string {
  const corpo =
    campo("00", "01") +
    campo("26", campo("00", "br.gov.bcb.pix") + campo("01", p.chave)) +
    campo("52", "0000") +
    campo("53", "986") +
    campo("54", (p.centavos / 100).toFixed(2)) +
    campo("58", "BR") +
    campo("59", limpar(p.nome, 25) || "LOJA") +
    campo("60", limpar(p.cidade, 15) || "BRASIL") +
    campo("62", campo("05", p.txid.replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***")) +
    "6304";
  return corpo + crc16(corpo);
}
