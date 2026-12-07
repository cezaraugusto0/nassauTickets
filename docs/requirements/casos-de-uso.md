# Casos de Uso

## Diagrama

```mermaid
flowchart LR
  AC([AC - Cliente])
  AA([AA - Atendente])
  GE([Gestor])
  AS([AS - Sistema])

  subgraph nassauTickets
    UC1(Emitir senha)
    UC2(Consultar painel de chamadas)
    UC3(Fazer login)
    UC4(Chamar próxima senha)
    UC5(Chamar novamente)
    UC6(Iniciar atendimento)
    UC7(Finalizar atendimento)
    UC8(Registrar não comparecimento)
    UC9(Gerar relatórios e auditoria)
    UC10(Gerenciar guichês)
    UC11(Descartar senhas no fim do expediente)
  end

  AC --> UC1
  AC --> UC2
  AA --> UC3
  AA --> UC4
  AA --> UC5
  AA --> UC6
  AA --> UC7
  AA --> UC8
  GE --> UC3
  GE --> UC9
  GE --> UC10
  AS --> UC11
```

> O gestor é o mesmo usuário do atendente, com perfil adicional.

## UC01 — Emitir senha
- **Ator:** AC (Agente Cliente).
- **Pré-condição:** expediente aberto; sistema disponível.
- **Fluxo principal:** 1) o cliente toca em SP, SG ou SE; 2) o sistema gera o número `YYMMDD-PPSQ`; 3) a senha fica EMITIDA e logo AGUARDANDO; 4) o totem exibe a senha.
- **Alternativas:** fora do expediente, o totem desabilita os botões; com o backend fora do ar, exibe aviso para procurar a recepção.

## UC02 — Chamar próxima senha
- **Ator:** AA.
- **Pré-condição:** autenticado, guichê livre e senhas aguardando.
- **Fluxo principal:** 1) o AA escolhe o guichê e aciona "Chamar próxima"; 2) o sistema aplica a regra de prioridade (RN03–RN06); 3) a senha vai para CHAMADA; 4) o painel exibe a senha e o guichê e toca o áudio.
- **Concorrência:** pedidos simultâneos são serializados; cada atendente recebe uma senha diferente.

## UC03 — Chamar novamente
- **Pré-condição:** senha em CHAMADA.
- **Fluxo:** o AA aciona "Chamar novamente"; estado CHAMADA_NOVAMENTE; painel repete a chamada com "Última chamada".

## UC04 — Iniciar e finalizar atendimento
- **Fluxo:** o cliente chega ao guichê; o AA aciona "Iniciar" (EM_ATENDIMENTO, registra o horário); ao terminar aciona "Finalizar" (ATENDIDA, registra o horário).

## UC05 — Registrar não comparecimento
- **Pré-condição:** senha em CHAMADA_NOVAMENTE (duas chamadas feitas).
- **Fluxo:** o AA aciona "Não compareceu"; estado NÃO_COMPARECEU; o guichê fica livre.

## UC06 — Gerar relatórios
- **Ator:** Gestor.
- **Fluxo:** escolhe diário ou mensal e o período; o sistema mostra emitidas/atendidas (geral e por prioridade), detalhado, TM, desempenho e auditoria.

## UC07 — Gerenciar guichês
- **Ator:** Gestor. Cadastra novo guichê e ativa/desativa existentes.

## UC08 — Descartar senhas ao fim do expediente
- **Ator:** AS. Rotina automática a cada minuto: após as 17h, senhas AGUARDANDO recebem `descartada_em`.
