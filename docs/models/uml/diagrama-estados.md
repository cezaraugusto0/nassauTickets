# Diagrama de Estados da Senha

```mermaid
stateDiagram-v2
  [*] --> EMITIDA : cliente retira a senha no totem
  EMITIDA --> AGUARDANDO : entra na fila
  AGUARDANDO --> CHAMADA : atendente chama a próxima
  AGUARDANDO --> AGUARDANDO : descartada ao fim do expediente
  CHAMADA --> CHAMADA_NOVAMENTE : "Chamar novamente" (Última chamada)
  CHAMADA --> EM_ATENDIMENTO : cliente chega e atendente inicia
  CHAMADA_NOVAMENTE --> EM_ATENDIMENTO : cliente chega e atendente inicia
  CHAMADA_NOVAMENTE --> NAO_COMPARECEU : cliente não comparece após 2 chamadas
  EM_ATENDIMENTO --> ATENDIDA : atendente finaliza
  ATENDIDA --> [*]
  NAO_COMPARECEU --> [*]
```

`NAO_COMPARECEU` corresponde ao estado NÃO_COMPARECEU da especificação.
Senhas descartadas ao fim do expediente permanecem em AGUARDANDO com `descartada_em` preenchido.
