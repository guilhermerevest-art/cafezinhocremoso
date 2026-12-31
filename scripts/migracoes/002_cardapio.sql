-- Cardápio enviado pela loja em 31/12/2026. Depois disto, tudo é editado pelo painel.
insert into loja.categorias (nome, slug, ordem) values
  ('Café com açúcar', 'cafe', 1), ('Café fit, sem açúcar', 'cafe-fit', 2), ('Quitandas congeladas', 'quitandas', 3);

insert into loja.produtos (nome, tamanho, slug, resumo, preco_centavos, categoria_id)
select v.nome, v.tamanho, v.slug, v.resumo, v.preco, c.id
from (values
  (1, 'cafe', 'Café tradicional', '', 'cafe-tradicional', '', 1100),
  (2, 'cafe', 'Café com canela', '', 'cafe-canela', '', 1200),
  (3, 'cafe', 'Café com doce de leite', '', 'cafe-doce-de-leite', '', 1300),
  (4, 'cafe', 'Café com Ovomaltine', '', 'cafe-ovomaltine', '', 1500),
  (5, 'cafe', 'Café com Ninho', '', 'cafe-ninho', '', 1500),
  (6, 'cafe', 'Café com paçoca', '', 'cafe-pacoca', '', 1300),
  (7, 'cafe', 'Café com Nutella', '', 'cafe-nutella', '', 1600),
  (8, 'cafe', 'Café com Nutella e Ninho', '', 'cafe-nutella-e-ninho', '', 1600),
  (9, 'cafe', 'Café com chocolate 70%', '', 'cafe-chocolate-70', '', 1600),
  (10, 'cafe', 'Café com raspas de chocolate preto', '', 'cafe-raspas-chocolate-preto', '', 1500),
  (11, 'cafe', 'Café com raspas de chocolate branco', '', 'cafe-raspas-chocolate-branco', '', 1500),
  (12, 'cafe', 'Cappuccino', '', 'cafe-cappuccino', 'Chocolate 70%, Ninho e canela', 1600),
  (13, 'cafe', 'Cápsulas de cappuccino', '', 'capsulas-de-cappuccino', '5 unidades', 1800),
  (14, 'cafe-fit', 'Café fit zero açúcar', '', 'fit-zero-acucar', '', 1400),
  (15, 'cafe-fit', 'Café Fit Whey', '', 'fit-whey', '', 1600),
  (16, 'cafe-fit', 'Café fit chocolate 70%', '', 'fit-chocolate-70', '', 1500),
  (17, 'cafe-fit', 'Cappuccino fit', '', 'fit-cappuccino', 'Chocolate 70%, Ninho e canela', 1800),
  (18, 'quitandas', 'Pão de queijo tradicional', '1 kg', 'pao-de-queijo-1kg', '', 2200),
  (19, 'quitandas', 'Pão de queijo tradicional', '500 g', 'pao-de-queijo-500g', '', 1400),
  (20, 'quitandas', 'Biscoito de queijo', '1 kg', 'biscoito-de-queijo-1kg', '', 2200),
  (21, 'quitandas', 'Biscoito de queijo', '500 g', 'biscoito-de-queijo-500g', '', 1400),
  (22, 'quitandas', 'Palito de queijo', '1 kg', 'palito-de-queijo-1kg', '', 2200),
  (23, 'quitandas', 'Palito de queijo', '500 g', 'palito-de-queijo-500g', '', 1400),
  (24, 'quitandas', 'Pão de queijo com goiabada', '1 kg', 'pao-de-queijo-goiabada-1kg', 'Recheado', 3500),
  (25, 'quitandas', 'Pão de queijo com goiabada', '500 g', 'pao-de-queijo-goiabada-500g', 'Recheado', 2200),
  (26, 'quitandas', 'Pão de queijo com doce de leite', '1 kg', 'pao-de-queijo-doce-de-leite-1kg', 'Recheado', 3500),
  (27, 'quitandas', 'Pão de queijo com doce de leite', '500 g', 'pao-de-queijo-doce-de-leite-500g', 'Recheado', 2200),
  (28, 'quitandas', 'Pão de queijo com requeijão', '1 kg', 'pao-de-queijo-requeijao-1kg', 'Recheado', 3500),
  (29, 'quitandas', 'Pão de queijo com requeijão', '500 g', 'pao-de-queijo-requeijao-500g', 'Recheado', 2200),
  (30, 'quitandas', 'Pão de queijo com calabresa', '1 kg', 'pao-de-queijo-calabresa-1kg', 'Recheado', 2700),
  (31, 'quitandas', 'Pão de queijo com calabresa', '500 g', 'pao-de-queijo-calabresa-500g', 'Recheado', 1900),
  (32, 'quitandas', 'Pão de queijo com 4 queijos', '1 kg', 'pao-de-queijo-4-queijos-1kg', 'Recheado', 4000),
  (33, 'quitandas', 'Pão de queijo com 4 queijos', '500 g', 'pao-de-queijo-4-queijos-500g', 'Recheado', 3000),
  (34, 'quitandas', 'Palitinho de provolone', '1 kg', 'palitinho-de-provolone-1kg', '', 3400),
  (35, 'quitandas', 'Palitinho de provolone', '500 g', 'palitinho-de-provolone-500g', '', 2200),
  (36, 'quitandas', 'Broa doce', '1 kg', 'broa-doce-1kg', '', 2200),
  (37, 'quitandas', 'Broa doce', '500 g', 'broa-doce-500g', '', 1400),
  (38, 'quitandas', 'Broa salgada', '1 kg', 'broa-salgada-1kg', '', 2200),
  (39, 'quitandas', 'Broa salgada', '500 g', 'broa-salgada-500g', '', 1400),
  (40, 'quitandas', 'Dadinho de tapioca', '500 g', 'dadinho-de-tapioca-500g', '', 2900)
) as v(ordem, categoria, nome, tamanho, slug, resumo, preco)
join loja.categorias c on c.slug = v.categoria
order by v.ordem;
