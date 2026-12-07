-- nassauTickets - esquema do banco (MySQL 8.0)
-- Uso: "npm run db:init" (cria o banco, as tabelas, o usuário e os guichês)

CREATE DATABASE IF NOT EXISTS nassautickets CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE nassautickets;

CREATE TABLE IF NOT EXISTS usuarios (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(120) NOT NULL,
  login       VARCHAR(60)  NOT NULL UNIQUE,
  senha_hash  VARCHAR(100) NOT NULL,
  eh_gestor   TINYINT(1)   NOT NULL DEFAULT 0,
  ativo       TINYINT(1)   NOT NULL DEFAULT 1,
  criado_em   DATETIME     NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS guiches (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  numero INT NOT NULL UNIQUE,
  ativo  TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS senhas (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  numero        VARCHAR(16) NOT NULL UNIQUE,                 -- YYMMDD-PPSQ
  tipo          ENUM('SP','SG','SE') NOT NULL,
  sequencia     INT NOT NULL,
  estado        ENUM('EMITIDA','AGUARDANDO','CHAMADA','CHAMADA_NOVAMENTE',
                     'EM_ATENDIMENTO','ATENDIDA','NAO_COMPARECEU') NOT NULL,
  data_emissao  DATE NOT NULL,
  emitida_em    DATETIME NOT NULL,
  descartada_em DATETIME NULL,                               -- descartada ao fim do expediente
  INDEX idx_fila (data_emissao, estado, tipo, id),
  INDEX idx_data (data_emissao)
) ENGINE=InnoDB;

-- Sequência por tipo, com reinício diário
CREATE TABLE IF NOT EXISTS sequencias (
  data   DATE NOT NULL,
  tipo   ENUM('SP','SG','SE') NOT NULL,
  ultimo INT NOT NULL,
  PRIMARY KEY (data, tipo)
) ENGINE=InnoDB;

-- Linha única usada como "trava" para serializar a chamada da próxima senha (concorrência)
CREATE TABLE IF NOT EXISTS controle_fila (
  id TINYINT PRIMARY KEY
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS atendimentos (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  senha_id      BIGINT NOT NULL UNIQUE,
  usuario_id    INT NOT NULL,
  guiche_numero INT NOT NULL,
  inicio_em     DATETIME NULL,
  fim_em        DATETIME NULL,
  criado_em     DATETIME NOT NULL,
  CONSTRAINT fk_atend_senha   FOREIGN KEY (senha_id)   REFERENCES senhas(id),
  CONSTRAINT fk_atend_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  INDEX idx_atend_guiche (guiche_numero)
) ENGINE=InnoDB;

-- Cada chamada (1ª e 2ª) é um evento; o painel e a auditoria usam esta tabela
CREATE TABLE IF NOT EXISTS chamadas (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  atendimento_id BIGINT NOT NULL,
  senha_id      BIGINT NOT NULL,
  ordem         TINYINT NOT NULL,                            -- 1 = primeira, 2 = chamar novamente
  guiche_numero INT NOT NULL,
  em            DATETIME NOT NULL,
  CONSTRAINT fk_cham_atend FOREIGN KEY (atendimento_id) REFERENCES atendimentos(id),
  CONSTRAINT fk_cham_senha FOREIGN KEY (senha_id)       REFERENCES senhas(id),
  UNIQUE KEY uq_senha_ordem (senha_id, ordem)
) ENGINE=InnoDB;

-- Histórico de mudanças de estado (auditoria)
CREATE TABLE IF NOT EXISTS historico_estados (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  senha_id   BIGINT NOT NULL,
  estado     VARCHAR(20) NOT NULL,
  usuario_id INT NULL,
  em         DATETIME NOT NULL,
  CONSTRAINT fk_hist_senha FOREIGN KEY (senha_id) REFERENCES senhas(id),
  INDEX idx_hist_senha (senha_id)
) ENGINE=InnoDB;
