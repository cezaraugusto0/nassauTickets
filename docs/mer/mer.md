# Modelo Entidade-Relacionamento (MER)

Banco: MySQL 8.0 — script completo em [`backend/sql/schema.sql`](../../backend/sql/schema.sql).

```mermaid
erDiagram
  USUARIOS ||--o{ ATENDIMENTOS : realiza
  SENHAS ||--o| ATENDIMENTOS : "gera (1 por senha chamada)"
  ATENDIMENTOS ||--|{ CHAMADAS : "tem 1 ou 2"
  SENHAS ||--|{ CHAMADAS : recebe
  SENHAS ||--|{ HISTORICO_ESTADOS : registra
  USUARIOS ||--o{ HISTORICO_ESTADOS : "executa"
  GUICHES ||--o{ ATENDIMENTOS : "usado em (guiche_numero)"

  USUARIOS {
    int id PK
    varchar nome
    varchar login UK
    varchar senha_hash
    tinyint eh_gestor
    tinyint ativo
    datetime criado_em
  }
  GUICHES {
    int id PK
    int numero UK
    tinyint ativo
  }
  SENHAS {
    bigint id PK
    varchar numero UK "YYMMDD-PPSQ"
    enum tipo "SP, SG, SE"
    int sequencia
    enum estado
    date data_emissao
    datetime emitida_em
    datetime descartada_em
  }
  SEQUENCIAS {
    date data PK
    enum tipo PK
    int ultimo
  }
  CONTROLE_FILA {
    tinyint id PK "trava de concorrencia"
  }
  ATENDIMENTOS {
    bigint id PK
    bigint senha_id FK, UK
    int usuario_id FK
    int guiche_numero
    datetime inicio_em
    datetime fim_em
    datetime criado_em
  }
  CHAMADAS {
    bigint id PK
    bigint atendimento_id FK
    bigint senha_id FK
    tinyint ordem "1 ou 2"
    int guiche_numero
    datetime em
  }
  HISTORICO_ESTADOS {
    bigint id PK
    bigint senha_id FK
    varchar estado
    int usuario_id
    datetime em
  }
```

## Dicionário resumido

| Tabela | Finalidade |
|---|---|
| `usuarios` | Atendente (com flag `eh_gestor` para o perfil adicional de gestor). |
| `guiches` | Guichês de atendimento cadastrados pelo gestor. |
| `senhas` | Cada senha emitida, com tipo, número e estado atual. |
| `sequencias` | Último sequencial do dia por tipo (reinício diário). |
| `controle_fila` | Linha única usada como trava para evitar chamadas simultâneas da mesma senha. |
| `atendimentos` | Liga a senha ao atendente e ao guichê; guarda início e fim do atendimento. |
| `chamadas` | Cada chamada (1ª e 2ª); alimenta o painel, o áudio e a auditoria. |
| `historico_estados` | Trilha de auditoria de todas as mudanças de estado. |

## Observações
- `guiche_numero` guarda o número exibido no painel; `guiches.numero` é único.
- `descartada_em` marca senhas que ficaram na fila ao fim do expediente (o estado permanece AGUARDANDO).
- `estado` usa `NAO_COMPARECEU` (sem acento) no banco.
