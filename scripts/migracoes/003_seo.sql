-- Dados usados no Google: região atendida e código de verificação do Search Console.
alter table loja.config
  add column cidade text not null default '',
  add column google_verificacao text not null default '';
