# Cafezinho Cremoso

Loja online de cafezinho cremoso e quitandas congeladas: vitrine, carrinho, pedido com Pix, acompanhamento e painel de administração. Feita com Next.js e Postgres.

## Rodar no computador

1. Copie `.env.example` para `.env.local` e preencha `DATABASE_URL` com um banco **local**.
2. `npm install`
3. `node --env-file=.env.local scripts/migrate.mjs` cria as tabelas no schema `loja` e cadastra o cardápio inicial.
4. `npm run dev`

O primeiro acesso ao painel é criado em `/admin/primeiro-acesso?token=<SETUP_TOKEN>` e só funciona uma vez.

## Publicação

Na Vercel, cada build roda `scripts/migrate.mjs` antes de compilar. As tabelas ficam no schema `loja`, separadas do resto do banco. Se o banco já tiver outras tabelas, o script lista o que encontrou e para até `DB_MIGRATE=1`.

Este repositório é público: senhas e chaves ficam nas variáveis de ambiente da Vercel. O acesso à Evolution API vem de `EVOLUTION_API_URL` e `EVOLUTION_API_KEY`; sem elas, pode ser cadastrado uma vez no painel, em WhatsApp.

## Como funciona

- **Tamanhos:** produtos com o mesmo nome e categoria, e tamanhos diferentes, aparecem juntos na loja.
- **Fotos:** são enviadas em Produtos, no painel. Sem foto própria, o produto usa a de outro tamanho dele ou a imagem provisória de `public/ilustrativas`, que não vai para os dados do Google.
- **Compartilhar:** o cardápio e cada produto têm botões para WhatsApp e redes sociais. O link abre sempre o endereço público da loja.
- **Pix:** o código é gerado com a chave cadastrada em Ajustes. A confirmação é manual: confira no banco e mude a etapa do pedido.
- **Estoque:** o item é reservado quando o pedido é feito e volta quando ele é cancelado.
- **WhatsApp:** cada mudança de etapa pode avisar o cliente. Se o envio falhar, o pedido continua normal e a falha aparece no histórico.
- **Google:** títulos, descrições, dados estruturados e `sitemap.xml` saem do cadastro (`lib/seo.ts`). A região atendida e o código do Search Console ficam em Ajustes.

`npm test` roda os testes de Pix, preços, telefones e SEO. `npm run typecheck` confere os tipos.
