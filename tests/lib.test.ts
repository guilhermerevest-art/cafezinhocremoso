import test from "node:test";
import assert from "node:assert/strict";
import { crc16, gerarPix, normalizarChave } from "../lib/pix.ts";
import { paraCentavos } from "../lib/dinheiro.ts";
import { normalizarTelefone } from "../lib/telefone.ts";
import { linksDeCompartilhar, textoProduto } from "../lib/compartilhar.ts";
import { encurtar, lerVerificacao, paraScript } from "../lib/seo.ts";

test("crc16 bate com o valor de referência CCITT-FALSE", () => assert.equal(crc16("123456789"), "29B1"));

test("código Pix tem campos com tamanho certo, valor e CRC válido", () => {
  const c = gerarPix({ chave: "loja@exemplo.com", nome: "Café da Ação & Cia Muito Comprido", cidade: "São João del-Rei", centavos: 4590, txid: "CC1001" });
  const ler = (s: string) => {
    const r: Record<string, string> = {};
    for (let i = 0; i < s.length; ) { const n = Number(s.slice(i + 2, i + 4)); r[s.slice(i, i + 2)] = s.slice(i + 4, i + 4 + n); i += 4 + n; }
    return r;
  };
  const f = ler(c);
  assert.equal(f["54"], "45.90");
  assert.equal(ler(f["26"])["01"], "loja@exemplo.com");
  assert.equal(ler(f["62"])["05"], "CC1001");
  assert.ok(f["59"].length <= 25 && f["60"].length <= 15 && /^[\x20-\x7e]+$/.test(c));
  assert.equal(f["63"], crc16(c.slice(0, -4)));
});

test("chaves Pix", () => {
  assert.equal(normalizarChave("529.982.247-25"), "52998224725");
  assert.equal(normalizarChave("(11) 98765-4321"), "+5511987654321");
  assert.equal(normalizarChave("11987654321"), "+5511987654321");
  assert.equal(normalizarChave("+55 11 98765-4321"), "+5511987654321");
  assert.equal(normalizarChave("Loja@Exemplo.com"), "loja@exemplo.com");
  assert.equal(normalizarChave("qualquer coisa"), null);
  // 11912454890 é CPF válido e também tem formato de celular.
  assert.equal(normalizarChave("11912454890"), null);
  assert.equal(normalizarChave("119.124.548-90"), "11912454890");
  assert.equal(normalizarChave("(11) 91245-4890"), "+5511912454890");
  assert.equal(normalizarChave("119.124.548-91"), null);
});

test("preços digitados", () => {
  assert.equal(paraCentavos("29,90"), 2990);
  assert.equal(paraCentavos("R$ 1.234,5"), 123450);
  assert.equal(paraCentavos("1.234"), 123400);
  assert.equal(paraCentavos("29.90"), 2990);
  for (const ruim of ["", "abc", "-5", "1,234", "1.2.3"]) assert.equal(paraCentavos(ruim), null);
});

test("telefones", () => {
  assert.equal(normalizarTelefone("+55 (11) 98765-4321"), "11987654321");
  assert.equal(normalizarTelefone("55 98765-4321"), "55987654321");
  assert.equal(normalizarTelefone("98765-4321"), null);
});

test("código do Search Console", () => {
  const codigo = "abcDEF123_-abcDEF123_-xyz";
  assert.equal(lerVerificacao(`<meta name="google-site-verification" content="${codigo}" />`), codigo);
  assert.equal(lerVerificacao(` ${codigo} `), codigo);
  assert.equal(lerVerificacao(""), "");
  assert.equal(lerVerificacao('"><script>'), null);
});

test("SEO: descrição cabe no Google e dados do painel não fecham o script", () => {
  const curto = encurtar("palavra ".repeat(40));
  assert.ok(curto.length <= 159 && curto.endsWith("palavra…"));
  assert.ok(!paraScript({ a: "</script><script>alert(1)</script>" }).includes("<"));
});

test("compartilhar: texto e link chegam inteiros ao WhatsApp", () => {
  const texto = textoProduto("Café & canela 70%", 1200), url = "https://loja.exemplo/produto/cafe";
  assert.equal(texto, "Café & canela 70% por R$ 12,00 na Cafezinho Cremoso");
  const l = linksDeCompartilhar(texto, url);
  assert.equal(new URL(l.whatsapp).searchParams.get("text"), `${texto}\n${url}`);
  assert.equal(new URL(l.facebook).searchParams.get("u"), url);
});
