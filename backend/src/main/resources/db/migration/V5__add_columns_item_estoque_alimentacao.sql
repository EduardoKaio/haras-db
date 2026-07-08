USE `haras_db`;

ALTER TABLE `haras_db`.`ItemEstoque`
  ADD COLUMN `conteudo` DOUBLE NOT NULL DEFAULT 0.0;

ALTER TABLE `haras_db`.`Alimentacao`
  ADD COLUMN `unidade_medida` CHAR(2) NOT NULL DEFAULT 'KG';
