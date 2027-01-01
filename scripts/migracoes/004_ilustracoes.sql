-- Imagem provisória de cada produto, guardada em public/ilustrativas. Só aparece enquanto ele não tem foto própria.
alter table loja.produtos add column ilustracao text not null default '';
update loja.produtos set ilustracao = regexp_replace(slug, '-(1kg|500g)$', '')
where regexp_replace(slug, '-(1kg|500g)$', '') in (
  'cafe-tradicional', 'cafe-canela', 'cafe-doce-de-leite', 'cafe-ovomaltine', 'cafe-ninho', 'cafe-pacoca', 'cafe-nutella',
  'cafe-nutella-e-ninho', 'cafe-chocolate-70', 'cafe-raspas-chocolate-preto', 'cafe-raspas-chocolate-branco', 'cafe-cappuccino',
  'capsulas-de-cappuccino', 'fit-zero-acucar', 'fit-whey', 'fit-chocolate-70', 'fit-cappuccino',
  'pao-de-queijo', 'biscoito-de-queijo', 'palito-de-queijo', 'pao-de-queijo-goiabada', 'pao-de-queijo-doce-de-leite',
  'pao-de-queijo-requeijao', 'pao-de-queijo-calabresa', 'pao-de-queijo-4-queijos', 'palitinho-de-provolone',
  'broa-doce', 'broa-salgada', 'dadinho-de-tapioca'
);
