USE `haras_db`;

-- V5 adicionou a coluna `conteudo` com DEFAULT 0.0, então todo ItemEstoque
-- cadastrado antes dela (seed de V4) ficou com conteudo = 0. Como o cálculo de
-- estoque multiplica quantidade_atual * conteudo, isso zera o estoque
-- disponível e faz qualquer aplicação de medicamento/alimentação falhar com
-- "quantidade em estoque insuficiente", mesmo havendo saldo real.
-- Para esses itens antigos, quantidade_atual já representa o total direto na
-- unidade_medida (sem conceito de conteúdo por embalagem), então o valor
-- neutro correto é 1.0.
UPDATE `ItemEstoque` SET `conteudo` = 1.0 WHERE `conteudo` = 0.0;
