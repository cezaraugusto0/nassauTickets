# Requisitos Funcionais

Projeto **nassauTickets** — Sistema de Controle de Atendimento de um Laboratório de Análises Clínicas.

Agentes: **AS** (Agente Sistema), **AA** (Agente Atendente), **AC** (Agente Cliente).
Tipos de senha: **SP** (Prioritária), **SG** (Geral), **SE** (Retirada de Exames).

| ID | Requisito | Agente | Prioridade |
|---|---|---|---|
| RF01 | O AC deve emitir uma senha SP, SG ou SE no totem, sem se identificar. | AC / AS | Alta |
| RF02 | O AS deve numerar cada senha no padrão `YYMMDD-PPSQ`, com sequência por tipo e reinício diário. | AS | Alta |
| RF03 | O AS deve manter uma fila de senhas aguardando e escolher a próxima conforme a regra `[SP] → [SE\|SG] → [SP] → [SE\|SG]`. | AS | Alta |
| RF04 | Qualquer guichê deve poder atender qualquer tipo de senha. | AA | Alta |
| RF05 | O AA deve acionar a chamada da próxima senha por uma função específica, informando o seu guichê. | AA | Alta |
| RF06 | O AA deve iniciar o atendimento quando o AC chegar ao guichê. | AA | Alta |
| RF07 | O AA deve finalizar (encerrar) o atendimento. | AA | Alta |
| RF08 | O AA deve poder **chamar novamente** a senha; o painel repete a chamada indicando "Última chamada". | AA | Alta |
| RF09 | Após duas chamadas sem comparecimento, a senha passa a **NÃO_COMPARECEU** (abandonada) e o sistema segue para a próxima. | AA / AS | Alta |
| RF10 | O painel deve exibir as **5 últimas senhas chamadas** e o guichê de cada uma, atualizando-se automaticamente. | AS | Alta |
| RF11 | O painel **não** deve exibir a próxima senha da fila. | AS | Alta |
| RF12 | A cada chamada o painel deve emitir **áudio** com a prioridade, o sequencial da senha e o guichê. | AS | Média |
| RF13 | As senhas devem seguir a máquina de estados: EMITIDA → AGUARDANDO → CHAMADA → CHAMADA_NOVAMENTE → EM_ATENDIMENTO → ATENDIDA, ou NÃO_COMPARECEU. | AS | Alta |
| RF14 | O sistema só deve emitir e chamar senhas entre 7h e 17h. | AS | Alta |
| RF15 | Atendimentos já iniciados devem poder ser concluídos pelo AA após as 17h. | AA | Média |
| RF16 | Ao fim do expediente, as senhas que continuarem na fila devem ser descartadas. | AS | Alta |
| RF17 | O sistema deve oferecer login para o AA; o único AA possui perfil adicional de **gestor**. | AA | Alta |
| RF18 | O gestor deve cadastrar e ativar/desativar guichês. | Gestor | Média |
| RF19 | O sistema deve gerar relatório **diário** e **mensal** com: senhas emitidas e atendidas (geral e por prioridade). | Gestor | Alta |
| RF20 | O relatório deve trazer o detalhamento das senhas (número, tipo, data/hora de emissão, data/hora do atendimento, guichê); campos de atendimento em branco para senhas não atendidas. | Gestor | Alta |
| RF21 | O relatório deve informar o **tempo médio de atendimento (TM)**. | Gestor | Alta |
| RF22 | O relatório de **auditoria** deve registrar atendente, guichê, senha, 1ª chamada, 2ª chamada (se houver), início e fim do atendimento. | Gestor | Alta |
| RF23 | O sistema deve apresentar indicadores de desempenho (tempo médio de espera, taxas de atendimento e de não comparecimento). | Gestor | Média |
| RF24 | Frontend e painel devem tratar falhas do backend/banco com avisos claros e manter a última informação conhecida (ver `concorrencia-desempenho-desastres.md`). | Todos | Alta |

## Observação sobre o estado NÃO_COMPARECEU

No banco de dados e na API o estado é gravado como `NAO_COMPARECEU` (sem acento, para evitar problemas de codificação). Nas telas ele é exibido como **NÃO_COMPARECEU**.
