create table loja.config (
  id int primary key default 1 check (id = 1),
  pix_chave text not null default '',
  pix_nome text not null default '',
  pix_cidade text not null default '',
  whatsapp text not null default '',
  instagram text not null default 'cafezinhocremoso',
  frete_centavos int not null default 0 check (frete_centavos >= 0),
  frete_gratis_centavos int check (frete_gratis_centavos > 0),
  entrega_ativa boolean not null default true,
  entrega_info text not null default '',
  retirada_ativa boolean not null default false,
  retirada_info text not null default '',
  sobre text not null default ''
);
insert into loja.config (id) values (1);

-- A chave da Evolution API fica só no servidor e nunca é mostrada no painel.
create table loja.whatsapp (
  id int primary key default 1 check (id = 1),
  url text not null default '',
  chave text not null default '',
  instancia text not null default ''
);
insert into loja.whatsapp (id) values (1);

create table loja.categorias (
  id serial primary key,
  nome text not null,
  slug text not null unique,
  ordem int not null default 0
);

create table loja.imagens (
  id uuid primary key default gen_random_uuid(),
  tipo text not null,
  dados bytea not null,
  criada_em timestamptz not null default now()
);

create table loja.produtos (
  id serial primary key,
  nome text not null,
  tamanho text not null default '', -- produtos com o mesmo nome e tamanhos diferentes aparecem juntos
  slug text not null unique,
  resumo text not null default '',
  descricao text not null default '',
  preco_centavos int not null check (preco_centavos > 0),
  preco_antigo_centavos int check (preco_antigo_centavos > 0),
  estoque int check (estoque >= 0), -- null = sem controle de estoque
  categoria_id int references loja.categorias(id) on delete set null,
  imagens uuid[] not null default '{}',
  ativo boolean not null default true,
  destaque boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create sequence loja.pedido_numero start 1001;
create table loja.pedidos (
  id serial primary key,
  numero int not null unique default nextval('loja.pedido_numero'),
  token text not null unique,
  chave_envio uuid not null unique, -- evita pedido repetido em clique duplo
  resumo_envio text not null,
  status text not null default 'aguardando_pagamento'
    check (status in ('aguardando_pagamento','pago','em_preparo','enviado','pronto_retirada','entregue','cancelado')),
  cliente_nome text not null,
  cliente_telefone text not null,
  cliente_email text not null default '',
  entrega text not null check (entrega in ('entrega','retirada')),
  endereco jsonb,
  observacao text not null default '',
  subtotal_centavos int not null,
  frete_centavos int not null,
  total_centavos int not null,
  pix_codigo text not null,
  rastreio text not null default '',
  criado_em timestamptz not null default now()
);
create index on loja.pedidos (status, criado_em desc);

create table loja.pedido_itens (
  id serial primary key,
  pedido_id int not null references loja.pedidos(id) on delete cascade,
  produto_id int references loja.produtos(id) on delete set null,
  nome text not null,
  preco_centavos int not null,
  quantidade int not null check (quantidade > 0),
  baixou_estoque boolean not null default false
);
create index on loja.pedido_itens (pedido_id);

create table loja.pedido_historico (
  id serial primary key,
  pedido_id int not null references loja.pedidos(id) on delete cascade,
  status text not null,
  em timestamptz not null default now()
);
create index on loja.pedido_historico (pedido_id);

create table loja.mensagens (
  id serial primary key,
  pedido_id int references loja.pedidos(id) on delete cascade,
  destino text not null check (destino in ('cliente','loja')),
  evento text not null,
  ok boolean not null,
  erro text not null default '',
  em timestamptz not null default now()
);
create index on loja.mensagens (pedido_id);

create table loja.admins (
  id serial primary key,
  email text not null unique,
  senha_hash text not null,
  criado_em timestamptz not null default now()
);
create table loja.sessoes (
  token_hash text primary key,
  admin_id int not null references loja.admins(id) on delete cascade,
  expira_em timestamptz not null
);

create table loja.tentativas (
  id bigserial primary key,
  chave text not null,
  em timestamptz not null default now()
);
create index on loja.tentativas (chave, em);
