# Diagramas de Sequência

## Emissão de senha

```mermaid
sequenceDiagram
  actor AC as Cliente (AC)
  participant T as Totem (React)
  participant API as Backend (AS)
  participant DB as MySQL
  AC->>T: toca em SG
  T->>API: POST /api/senhas {tipo: SG}
  API->>DB: BEGIN, UPSERT sequencias, INSERT senhas
  DB-->>API: sequência 12
  API->>DB: estado EMITIDA -> AGUARDANDO, COMMIT
  API-->>T: 201 {numero: 261206-SG012}
  T-->>AC: exibe a senha
```

## Chamada da próxima senha com concorrência

```mermaid
sequenceDiagram
  actor A1 as Atendente guichê 1
  actor A2 as Atendente guichê 2
  participant API as Backend
  participant DB as MySQL
  par chamadas quase simultâneas
    A1->>API: POST /atendimentos/chamar {guiche: 1}
    A2->>API: POST /atendimentos/chamar {guiche: 2}
  end
  API->>DB: T1: SELECT controle_fila FOR UPDATE (obtém a trava)
  API->>DB: T2: SELECT controle_fila FOR UPDATE (espera)
  API->>DB: T1: escolhe a próxima (regra de prioridade) e marca CHAMADA
  API->>DB: T1: COMMIT (libera a trava)
  API->>DB: T2: obtém a trava, vê a fila já atualizada
  API->>DB: T2: escolhe a seguinte e marca CHAMADA, COMMIT
  API-->>A1: senha X, guichê 1
  API-->>A2: senha Y, guichê 2
```

## Chamada, painel e áudio

```mermaid
sequenceDiagram
  actor AA as Atendente
  participant API as Backend
  participant P as Painel (React)
  actor AC as Cliente
  AA->>API: chamar próxima / chamar novamente
  loop a cada 2 s
    P->>API: GET /api/painel
    API-->>P: 5 últimas chamadas + último evento
  end
  P->>P: evento novo? toca o áudio (com "Última chamada" na 2ª vez)
  AC->>AA: chega ao guichê
  AA->>API: iniciar atendimento
  AA->>API: finalizar atendimento
```
