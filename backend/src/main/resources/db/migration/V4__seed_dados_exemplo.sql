-- Dump de dados de exemplo simulando um haras real, para visualização/demo do sistema.
-- Todas as senhas usam o mesmo hash BCrypt de 'admin123' já usado no seed do gerente (V3),
-- para que o README de credenciais valha para todo mundo. Trocar em produção.
USE `haras_db`;

SET @SENHA_PADRAO = '$2a$10$Lvivr.6yo36fIMNH83bWX.xHtBejToii3.BNgpYjCwdLyTmHZ4Hp.';

-- ============================================================
-- PESSOAS (10 novas, além do gerente já seedado em V3)
-- ============================================================
INSERT INTO `Pessoa` (`nome`, `data_nascimento`, `cpf`, `is_gerente`, `email`, `senha`) VALUES
  ('Fernanda Alves',   '1985-03-14', '10000000001', 0, 'vet1@haras.local',          @SENHA_PADRAO),
  ('Ricardo Souza',    '1979-11-02', '10000000002', 0, 'vet2@haras.local',          @SENHA_PADRAO),
  ('Jonas Pereira',    '1992-06-20', '10000000003', 0, 'tratador1@haras.local',     @SENHA_PADRAO),
  ('Marcos Lima',      '1990-09-08', '10000000004', 0, 'tratador2@haras.local',     @SENHA_PADRAO),
  ('Camila Duarte',    '1988-02-17', '10000000005', 0, 'treinador1@haras.local',    @SENHA_PADRAO),
  ('Felipe Rocha',     '1983-12-05', '10000000006', 0, 'treinador2@haras.local',    @SENHA_PADRAO),
  ('Beatriz Nunes',    '1997-04-23', '10000000007', 0, 'competidor1@haras.local',   @SENHA_PADRAO),
  ('Lucas Martins',    '1995-08-30', '10000000008', 0, 'competidor2@haras.local',   @SENHA_PADRAO),
  ('Renata Costa',     '1975-01-11', '10000000009', 0, 'proprietario1@haras.local', @SENHA_PADRAO),
  ('Eduardo Tavares',  '1970-07-25', '10000000010', 0, 'proprietario2@haras.local', @SENHA_PADRAO);

-- Telefones (atributo multivalorado) de alguns exemplos
INSERT INTO `Telefone` (`telefone`, `id_pessoa`)
SELECT '84999990001', id_pessoa FROM `Pessoa` WHERE email = 'vet1@haras.local'
UNION ALL
SELECT '84999990002', id_pessoa FROM `Pessoa` WHERE email = 'tratador1@haras.local'
UNION ALL
SELECT '84999990003', id_pessoa FROM `Pessoa` WHERE email = 'proprietario1@haras.local';

-- ============================================================
-- ESPECIALIZAÇÕES DE PESSOA
-- ============================================================

-- Médicos veterinários
INSERT INTO `MedicoVeterinario` (`id_pessoa`, `num_crmv`, `uf_crmv`)
SELECT id_pessoa, '90001', 'RN' FROM `Pessoa` WHERE email = 'vet1@haras.local';
INSERT INTO `MedicoVeterinario` (`id_pessoa`, `num_crmv`, `uf_crmv`)
SELECT id_pessoa, '90002', 'SP' FROM `Pessoa` WHERE email = 'vet2@haras.local';

-- Proprietários
INSERT INTO `Proprietario` (`id_pessoa`)
SELECT id_pessoa FROM `Pessoa` WHERE email IN ('proprietario1@haras.local', 'proprietario2@haras.local');

-- Colaboradores (tratadores + treinadores + competidores, todos são Colaborador na base)
INSERT INTO `Colaborador` (`id_pessoa`)
SELECT id_pessoa FROM `Pessoa` WHERE email IN (
  'tratador1@haras.local', 'tratador2@haras.local',
  'treinador1@haras.local', 'treinador2@haras.local',
  'competidor1@haras.local', 'competidor2@haras.local'
);

-- Tratadores
INSERT INTO `Tratador` (`id_pessoa`)
SELECT id_pessoa FROM `Pessoa` WHERE email IN ('tratador1@haras.local', 'tratador2@haras.local');

-- Competidor_Treinador (nível intermediário da cadeia de herança)
INSERT INTO `Competidor_Treinador` (`id_pessoa`)
SELECT id_pessoa FROM `Pessoa` WHERE email IN (
  'treinador1@haras.local', 'treinador2@haras.local',
  'competidor1@haras.local', 'competidor2@haras.local'
);

INSERT INTO `Treinador` (`id_pessoa`)
SELECT id_pessoa FROM `Pessoa` WHERE email IN ('treinador1@haras.local', 'treinador2@haras.local');

INSERT INTO `Competidor` (`id_pessoa`)
SELECT id_pessoa FROM `Pessoa` WHERE email IN ('competidor1@haras.local', 'competidor2@haras.local');

-- Contratos dos colaboradores
INSERT INTO `Contrato` (`data_inicio`, `data_fim`, `salario`, `id_pessoa`)
SELECT '2023-02-01', NULL, 3200.00, id_pessoa FROM `Pessoa` WHERE email = 'tratador1@haras.local';
INSERT INTO `Contrato` (`data_inicio`, `data_fim`, `salario`, `id_pessoa`)
SELECT '2024-05-15', NULL, 3100.00, id_pessoa FROM `Pessoa` WHERE email = 'tratador2@haras.local';
INSERT INTO `Contrato` (`data_inicio`, `data_fim`, `salario`, `id_pessoa`)
SELECT '2022-08-10', NULL, 4800.00, id_pessoa FROM `Pessoa` WHERE email = 'treinador1@haras.local';
INSERT INTO `Contrato` (`data_inicio`, `data_fim`, `salario`, `id_pessoa`)
SELECT '2023-11-01', NULL, 4600.00, id_pessoa FROM `Pessoa` WHERE email = 'treinador2@haras.local';
INSERT INTO `Contrato` (`data_inicio`, `data_fim`, `salario`, `id_pessoa`)
SELECT '2024-01-20', NULL, 2500.00, id_pessoa FROM `Pessoa` WHERE email = 'competidor1@haras.local';
INSERT INTO `Contrato` (`data_inicio`, `data_fim`, `salario`, `id_pessoa`)
SELECT '2021-03-05', '2025-12-31', 2400.00, id_pessoa FROM `Pessoa` WHERE email = 'competidor2@haras.local';

-- ============================================================
-- EQUINOS
-- ============================================================
INSERT INTO `Equino` (`nome`, `raca`, `peso`, `funcao`, `data_nascimento`, `status`, `registro`, `registro_pai`, `registro_mae`, `pelagem`) VALUES
  ('Trovão',     'Quarto de Milha',       480.5, 'Laço',      '2019-04-12', 'ATIVO', 'REG-0001', 'REG-PAI-01', 'REG-MAE-01', 'Alazão'),
  ('Estrela',    'Mangalarga Marchador',  420.0, 'Passeio',   '2020-01-05', 'ATIVO', 'REG-0002', NULL,         NULL,         'Tordilho'),
  ('Relâmpago',  'Puro Sangue Inglês',    460.0, 'Corrida',   '2018-09-22', 'ATIVO', 'REG-0003', 'REG-PAI-02', NULL,         'Castanho'),
  ('Formosa',    'Crioulo',               440.0, 'Laço',      '2017-06-30', 'ATIVO', 'REG-0004', NULL,         'REG-MAE-02', 'Baio'),
  ('Rei do Vale','Quarto de Milha',       500.0, 'Reprodução','2015-03-18', 'ATIVO', 'REG-0005', NULL,         NULL,         'Alazão'),
  ('Aurora',     'Árabe',                 410.0, 'Salto',     '2021-02-14', 'ATIVO', 'REG-0006', NULL,         NULL,         'Branco'),
  ('Vento Sul',  'Mangalarga Marchador',  430.0, 'Passeio',   '2019-11-09', 'ATIVO', 'REG-0007', NULL,         NULL,         'Zaino'),
  ('Diamante',   'Crioulo',               450.0, 'Corrida',   '2020-07-27', 'INATIVO','REG-0008', NULL,        NULL,         'Rosilho');

-- Vínculo Proprietário x Equino
INSERT INTO `Proprietario_has_Equino` (`id_pessoa`, `id_equino`)
SELECT p.id_pessoa, e.id_equino FROM `Pessoa` p, `Equino` e
WHERE (p.email, e.registro) IN (
  ('proprietario1@haras.local', 'REG-0001'),
  ('proprietario1@haras.local', 'REG-0002'),
  ('proprietario1@haras.local', 'REG-0005'),
  ('proprietario1@haras.local', 'REG-0007'),
  ('proprietario2@haras.local', 'REG-0003'),
  ('proprietario2@haras.local', 'REG-0004'),
  ('proprietario2@haras.local', 'REG-0006'),
  ('proprietario2@haras.local', 'REG-0008')
);

-- ============================================================
-- TREINOS
-- ============================================================
INSERT INTO `Treino` (`status`, `observacoes`, `data_hora_inicio`, `data_hora_fim`, `desempenho`, `id_equino`, `id_pessoa`)
SELECT 'CONCLUIDO', 'Bom progresso', '2026-06-01 08:00:00', '2026-06-01 09:30:00', 8.5, e.id_equino, p.id_pessoa
FROM `Equino` e, `Pessoa` p WHERE e.registro = 'REG-0001' AND p.email = 'treinador1@haras.local';
INSERT INTO `Treino` (`status`, `observacoes`, `data_hora_inicio`, `data_hora_fim`, `desempenho`, `id_equino`, `id_pessoa`)
SELECT 'CONCLUIDO', 'Precisa evoluir', '2026-06-08 08:00:00', '2026-06-08 09:00:00', 6.8, e.id_equino, p.id_pessoa
FROM `Equino` e, `Pessoa` p WHERE e.registro = 'REG-0002' AND p.email = 'treinador1@haras.local';
INSERT INTO `Treino` (`status`, `observacoes`, `data_hora_inicio`, `data_hora_fim`, `desempenho`, `id_equino`, `id_pessoa`)
SELECT 'AGENDADO', NULL, '2026-07-10 07:30:00', NULL, NULL, e.id_equino, p.id_pessoa
FROM `Equino` e, `Pessoa` p WHERE e.registro = 'REG-0005' AND p.email = 'treinador1@haras.local';
INSERT INTO `Treino` (`status`, `observacoes`, `data_hora_inicio`, `data_hora_fim`, `desempenho`, `id_equino`, `id_pessoa`)
SELECT 'CONCLUIDO', 'Excelente ritmo', '2026-06-03 14:00:00', '2026-06-03 15:15:00', 9.2, e.id_equino, p.id_pessoa
FROM `Equino` e, `Pessoa` p WHERE e.registro = 'REG-0003' AND p.email = 'treinador2@haras.local';
INSERT INTO `Treino` (`status`, `observacoes`, `data_hora_inicio`, `data_hora_fim`, `desempenho`, `id_equino`, `id_pessoa`)
SELECT 'CONCLUIDO', 'Regular', '2026-06-12 14:00:00', '2026-06-12 15:00:00', 7.0, e.id_equino, p.id_pessoa
FROM `Equino` e, `Pessoa` p WHERE e.registro = 'REG-0004' AND p.email = 'treinador2@haras.local';
INSERT INTO `Treino` (`status`, `observacoes`, `data_hora_inicio`, `data_hora_fim`, `desempenho`, `id_equino`, `id_pessoa`)
SELECT 'EM_ANDAMENTO', 'Fase inicial', '2026-07-01 07:00:00', NULL, NULL, e.id_equino, p.id_pessoa
FROM `Equino` e, `Pessoa` p WHERE e.registro = 'REG-0006' AND p.email = 'treinador2@haras.local';

-- ============================================================
-- COMPETIÇÕES
-- ============================================================
INSERT INTO `Competicao` (`nome`, `data_inicio`, `cidade`, `uf`, `data_fim`) VALUES
  ('Copa Nordeste de Hipismo',      '2026-03-10', 'Natal',    'RN', '2026-03-12'),
  ('Campeonato Regional de Laço',   '2026-05-20', 'Mossoró',  'RN', '2026-05-22');

INSERT INTO `Categoria` (`nome`) VALUES
  ('Adulto Iniciante'),
  ('Adulto Avançado'),
  ('Livre');

-- Senhas (participação: competidor + equino + competição + categoria)
INSERT INTO `Senha` (`valor`, `numero`, `id_pessoa`, `id_competicao`, `id_categoria`, `id_equino`)
SELECT 88.5, 101, p.id_pessoa, c.id_competicao, cat.id_categoria, e.id_equino
FROM `Pessoa` p, `Competicao` c, `Categoria` cat, `Equino` e
WHERE p.email = 'competidor1@haras.local' AND c.nome = 'Copa Nordeste de Hipismo'
  AND cat.nome = 'Adulto Avançado' AND e.registro = 'REG-0001';
INSERT INTO `Resultado` (`valor_premiacao`, `colocacao`, `id_senha`)
VALUES (5000.00, 1, LAST_INSERT_ID());

INSERT INTO `Senha` (`valor`, `numero`, `id_pessoa`, `id_competicao`, `id_categoria`, `id_equino`)
SELECT 91.0, 102, p.id_pessoa, c.id_competicao, cat.id_categoria, e.id_equino
FROM `Pessoa` p, `Competicao` c, `Categoria` cat, `Equino` e
WHERE p.email = 'competidor1@haras.local' AND c.nome = 'Campeonato Regional de Laço'
  AND cat.nome = 'Livre' AND e.registro = 'REG-0005';

INSERT INTO `Senha` (`valor`, `numero`, `id_pessoa`, `id_competicao`, `id_categoria`, `id_equino`)
SELECT 79.2, 201, p.id_pessoa, c.id_competicao, cat.id_categoria, e.id_equino
FROM `Pessoa` p, `Competicao` c, `Categoria` cat, `Equino` e
WHERE p.email = 'competidor2@haras.local' AND c.nome = 'Copa Nordeste de Hipismo'
  AND cat.nome = 'Adulto Iniciante' AND e.registro = 'REG-0003';
INSERT INTO `Resultado` (`valor_premiacao`, `colocacao`, `id_senha`)
VALUES (1500.00, 3, LAST_INSERT_ID());

INSERT INTO `Senha` (`valor`, `numero`, `id_pessoa`, `id_competicao`, `id_categoria`, `id_equino`)
SELECT 84.0, 202, p.id_pessoa, c.id_competicao, cat.id_categoria, e.id_equino
FROM `Pessoa` p, `Competicao` c, `Categoria` cat, `Equino` e
WHERE p.email = 'competidor2@haras.local' AND c.nome = 'Campeonato Regional de Laço'
  AND cat.nome = 'Adulto Avançado' AND e.registro = 'REG-0006';

-- ============================================================
-- ATENDIMENTOS + TRATAMENTOS
-- ============================================================
INSERT INTO `Atendimento` (`valor`, `data_hora`, `diagnostico`, `motivo`, `id_pessoa`, `id_equino`)
SELECT 350.00, '2026-06-01 10:00:00', 'Verminose leve', 'Check-up de rotina', p.id_pessoa, e.id_equino
FROM `Pessoa` p, `Equino` e WHERE p.email = 'vet1@haras.local' AND e.registro = 'REG-0001';
INSERT INTO `Tratamento` (`tratamento`, `id_atendimento`) VALUES ('Aplicação de vermífugo', LAST_INSERT_ID());

INSERT INTO `Atendimento` (`valor`, `data_hora`, `diagnostico`, `motivo`, `id_pessoa`, `id_equino`)
SELECT 420.00, '2026-06-15 09:00:00', 'Ferimento superficial na pata', 'Lesão observada pelo tratador', p.id_pessoa, e.id_equino
FROM `Pessoa` p, `Equino` e WHERE p.email = 'vet1@haras.local' AND e.registro = 'REG-0002';
INSERT INTO `Tratamento` (`tratamento`, `id_atendimento`) VALUES ('Curativo diário por 5 dias', LAST_INSERT_ID());

INSERT INTO `Atendimento` (`valor`, `data_hora`, `diagnostico`, `motivo`, `id_pessoa`, `id_equino`)
SELECT 280.00, '2026-06-25 11:00:00', 'Saudável', 'Avaliação pré-competição', p.id_pessoa, e.id_equino
FROM `Pessoa` p, `Equino` e WHERE p.email = 'vet1@haras.local' AND e.registro = 'REG-0005';

INSERT INTO `Atendimento` (`valor`, `data_hora`, `diagnostico`, `motivo`, `id_pessoa`, `id_equino`)
SELECT 400.00, '2026-06-05 08:30:00', 'Infecção respiratória leve', 'Tosse recorrente', p.id_pessoa, e.id_equino
FROM `Pessoa` p, `Equino` e WHERE p.email = 'vet2@haras.local' AND e.registro = 'REG-0003';
INSERT INTO `Tratamento` (`tratamento`, `id_atendimento`) VALUES ('Antibiótico por 7 dias', LAST_INSERT_ID());

INSERT INTO `Atendimento` (`valor`, `data_hora`, `diagnostico`, `motivo`, `id_pessoa`, `id_equino`)
SELECT 300.00, '2026-06-20 13:00:00', 'Saudável', 'Vacinação anual', p.id_pessoa, e.id_equino
FROM `Pessoa` p, `Equino` e WHERE p.email = 'vet2@haras.local' AND e.registro = 'REG-0004';

INSERT INTO `Atendimento` (`valor`, `data_hora`, `diagnostico`, `motivo`, `id_pessoa`, `id_equino`)
SELECT 450.00, '2026-06-28 16:00:00', 'Cólica leve', 'Comportamento de dor abdominal', p.id_pessoa, e.id_equino
FROM `Pessoa` p, `Equino` e WHERE p.email = 'vet2@haras.local' AND e.registro = 'REG-0006';
INSERT INTO `Tratamento` (`tratamento`, `id_atendimento`) VALUES ('Repouso e dieta leve por 3 dias', LAST_INSERT_ID());

-- ============================================================
-- ESTOQUE (ItemEstoque + especializações Medicamento/Alimento)
-- ============================================================
INSERT INTO `ItemEstoque` (`unidade_medida`, `data_validade`, `nome`, `quantidade_atual`) VALUES ('ML', '2027-08-01', 'Penicilina Veterinária', 45.0);
INSERT INTO `Medicamento` (`id_item_estoque`) VALUES (LAST_INSERT_ID());

INSERT INTO `ItemEstoque` (`unidade_medida`, `data_validade`, `nome`, `quantidade_atual`) VALUES ('ML', '2027-05-15', 'Antiparasitário Ivermectina', 30.0);
INSERT INTO `Medicamento` (`id_item_estoque`) VALUES (LAST_INSERT_ID());

INSERT INTO `ItemEstoque` (`unidade_medida`, `data_validade`, `nome`, `quantidade_atual`) VALUES ('ML', '2027-02-20', 'Anti-inflamatório Flunixina', 8.0);
INSERT INTO `Medicamento` (`id_item_estoque`) VALUES (LAST_INSERT_ID());

INSERT INTO `ItemEstoque` (`unidade_medida`, `data_validade`, `nome`, `quantidade_atual`) VALUES ('KG', '2026-12-01', 'Ração Premium Equina', 320.0);
INSERT INTO `Alimento` (`id_item_estoque`) VALUES (LAST_INSERT_ID());

INSERT INTO `ItemEstoque` (`unidade_medida`, `data_validade`, `nome`, `quantidade_atual`) VALUES ('KG', '2026-09-15', 'Feno Tifton', 500.0);
INSERT INTO `Alimento` (`id_item_estoque`) VALUES (LAST_INSERT_ID());

INSERT INTO `ItemEstoque` (`unidade_medida`, `data_validade`, `nome`, `quantidade_atual`) VALUES ('KG', '2027-01-10', 'Sal Mineral', 6.0);
INSERT INTO `Alimento` (`id_item_estoque`) VALUES (LAST_INSERT_ID());

-- Medicamentos aplicados nos atendimentos
INSERT INTO `Atendimento_has_Medicamento` (`id_atendimento`, `id_item_estoque`, `dosagem`)
SELECT a.id_atendimento, i.id_item_estoque, 10.5
FROM `Atendimento` a, `Equino` e, `ItemEstoque` i
WHERE a.id_equino = e.id_equino AND e.registro = 'REG-0001' AND i.nome = 'Penicilina Veterinária';

INSERT INTO `Atendimento_has_Medicamento` (`id_atendimento`, `id_item_estoque`, `dosagem`)
SELECT a.id_atendimento, i.id_item_estoque, 5.0
FROM `Atendimento` a, `Equino` e, `ItemEstoque` i
WHERE a.id_equino = e.id_equino AND e.registro = 'REG-0003' AND i.nome = 'Antiparasitário Ivermectina';

-- Movimentações de estoque (histórico de entrada/saída)
INSERT INTO `Movimentacao` (`valor_unitario`, `quantidade_movimentada`, `data_hora`, `tipo_movimento`, `motivo_movimento`, `id_item_estoque`)
SELECT 8.50, 50.0, '2026-05-02 09:00:00', 'ENTRADA', 'Compra mensal', id_item_estoque FROM `ItemEstoque` WHERE nome = 'Penicilina Veterinária';
INSERT INTO `Movimentacao` (`valor_unitario`, `quantidade_movimentada`, `data_hora`, `tipo_movimento`, `motivo_movimento`, `id_item_estoque`)
SELECT 8.50, 15.5, '2026-06-01 10:30:00', 'SAIDA', 'Uso em atendimento', id_item_estoque FROM `ItemEstoque` WHERE nome = 'Penicilina Veterinária';
INSERT INTO `Movimentacao` (`valor_unitario`, `quantidade_movimentada`, `data_hora`, `tipo_movimento`, `motivo_movimento`, `id_item_estoque`)
SELECT 12.00, 40.0, '2026-05-05 09:00:00', 'ENTRADA', 'Compra mensal', id_item_estoque FROM `ItemEstoque` WHERE nome = 'Antiparasitário Ivermectina';
INSERT INTO `Movimentacao` (`valor_unitario`, `quantidade_movimentada`, `data_hora`, `tipo_movimento`, `motivo_movimento`, `id_item_estoque`)
SELECT 12.00, 10.0, '2026-06-05 09:00:00', 'SAIDA', 'Uso em atendimento', id_item_estoque FROM `ItemEstoque` WHERE nome = 'Antiparasitário Ivermectina';
INSERT INTO `Movimentacao` (`valor_unitario`, `quantidade_movimentada`, `data_hora`, `tipo_movimento`, `motivo_movimento`, `id_item_estoque`)
SELECT 3.20, 400.0, '2026-06-01 07:00:00', 'ENTRADA', 'Compra mensal', id_item_estoque FROM `ItemEstoque` WHERE nome = 'Ração Premium Equina';
INSERT INTO `Movimentacao` (`valor_unitario`, `quantidade_movimentada`, `data_hora`, `tipo_movimento`, `motivo_movimento`, `id_item_estoque`)
SELECT 2.10, 600.0, '2026-06-01 07:10:00', 'ENTRADA', 'Compra mensal', id_item_estoque FROM `ItemEstoque` WHERE nome = 'Feno Tifton';
INSERT INTO `Movimentacao` (`valor_unitario`, `quantidade_movimentada`, `data_hora`, `tipo_movimento`, `motivo_movimento`, `id_item_estoque`)
SELECT 3.20, 80.0, '2026-06-20 07:00:00', 'SAIDA', 'Consumo diário', id_item_estoque FROM `ItemEstoque` WHERE nome = 'Ração Premium Equina';
INSERT INTO `Movimentacao` (`valor_unitario`, `quantidade_movimentada`, `data_hora`, `tipo_movimento`, `motivo_movimento`, `id_item_estoque`)
SELECT 5.00, 4.0, '2026-06-10 08:00:00', 'SAIDA', 'Consumo diário', id_item_estoque FROM `ItemEstoque` WHERE nome = 'Sal Mineral';

-- Alimentações registradas
INSERT INTO `Alimentacao` (`quantidade`, `data_hora`, `id_equino`, `id_item_estoque`)
SELECT 8.0, '2026-07-01 07:00:00', e.id_equino, i.id_item_estoque
FROM `Equino` e, `ItemEstoque` i WHERE e.registro = 'REG-0001' AND i.nome = 'Ração Premium Equina';
INSERT INTO `Alimentacao` (`quantidade`, `data_hora`, `id_equino`, `id_item_estoque`)
SELECT 10.0, '2026-07-01 07:05:00', e.id_equino, i.id_item_estoque
FROM `Equino` e, `ItemEstoque` i WHERE e.registro = 'REG-0002' AND i.nome = 'Feno Tifton';
INSERT INTO `Alimentacao` (`quantidade`, `data_hora`, `id_equino`, `id_item_estoque`)
SELECT 7.5, '2026-07-02 07:00:00', e.id_equino, i.id_item_estoque
FROM `Equino` e, `ItemEstoque` i WHERE e.registro = 'REG-0003' AND i.nome = 'Ração Premium Equina';
INSERT INTO `Alimentacao` (`quantidade`, `data_hora`, `id_equino`, `id_item_estoque`)
SELECT 9.0, '2026-07-02 07:05:00', e.id_equino, i.id_item_estoque
FROM `Equino` e, `ItemEstoque` i WHERE e.registro = 'REG-0005' AND i.nome = 'Feno Tifton';
INSERT INTO `Alimentacao` (`quantidade`, `data_hora`, `id_equino`, `id_item_estoque`)
SELECT 8.5, '2026-07-03 07:00:00', e.id_equino, i.id_item_estoque
FROM `Equino` e, `ItemEstoque` i WHERE e.registro = 'REG-0006' AND i.nome = 'Ração Premium Equina';

-- ============================================================
-- LIMPEZAS
-- ============================================================
INSERT INTO `Limpeza` (`data_hora`) VALUES ('2026-06-28 06:30:00');
SET @limpeza1 = LAST_INSERT_ID();
INSERT INTO `Limpeza_has_Equino` (`id_limpeza`, `id_equino`)
SELECT @limpeza1, id_equino FROM `Equino` WHERE registro IN ('REG-0001', 'REG-0002');
INSERT INTO `Tratador_has_Limpeza` (`id_pessoa`, `id_limpeza`)
SELECT id_pessoa, @limpeza1 FROM `Pessoa` WHERE email = 'tratador1@haras.local';

INSERT INTO `Limpeza` (`data_hora`) VALUES ('2026-06-29 06:30:00');
SET @limpeza2 = LAST_INSERT_ID();
INSERT INTO `Limpeza_has_Equino` (`id_limpeza`, `id_equino`)
SELECT @limpeza2, id_equino FROM `Equino` WHERE registro IN ('REG-0003', 'REG-0004');
INSERT INTO `Tratador_has_Limpeza` (`id_pessoa`, `id_limpeza`)
SELECT id_pessoa, @limpeza2 FROM `Pessoa` WHERE email = 'tratador2@haras.local';

INSERT INTO `Limpeza` (`data_hora`) VALUES ('2026-07-01 06:30:00');
SET @limpeza3 = LAST_INSERT_ID();
INSERT INTO `Limpeza_has_Equino` (`id_limpeza`, `id_equino`)
SELECT @limpeza3, id_equino FROM `Equino` WHERE registro IN ('REG-0005', 'REG-0007');
INSERT INTO `Tratador_has_Limpeza` (`id_pessoa`, `id_limpeza`)
SELECT id_pessoa, @limpeza3 FROM `Pessoa` WHERE email = 'tratador1@haras.local';

INSERT INTO `Limpeza` (`data_hora`) VALUES ('2026-07-02 06:30:00');
SET @limpeza4 = LAST_INSERT_ID();
INSERT INTO `Limpeza_has_Equino` (`id_limpeza`, `id_equino`)
SELECT @limpeza4, id_equino FROM `Equino` WHERE registro IN ('REG-0006', 'REG-0008');
INSERT INTO `Tratador_has_Limpeza` (`id_pessoa`, `id_limpeza`)
SELECT id_pessoa, @limpeza4 FROM `Pessoa` WHERE email = 'tratador2@haras.local';
