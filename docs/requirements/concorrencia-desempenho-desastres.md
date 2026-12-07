# Concorrência, Desempenho e Recuperação de Desastres

## 1. Concorrência: dois atendentes pedem a próxima senha ao mesmo tempo

**Problema:** se dois atendentes chamam "próxima" quase juntos, ambos poderiam ler a mesma senha como a primeira da fila.

**Solução adotada:**
1. Cada chamada acontece dentro de uma **transação** MySQL.
2. A primeira instrução é `SELECT ... FROM controle_fila WHERE id = 1 FOR UPDATE`, que funciona como uma **trava global** curta: apenas uma transação por vez decide a próxima senha.
3. A segunda transação espera a primeira terminar (milissegundos). Ao entrar, já enxerga a senha tomada e recebe a seguinte.
4. O guichê de cada atendimento é o que foi informado na requisição; não há troca entre guichês.
5. A numeração das senhas usa `INSERT ... ON DUPLICATE KEY UPDATE` em `sequencias` e índice único em `senhas.numero`.
6. Em caso de *deadlock* (código 1213) a transação é repetida até 3 vezes.

**Resultado:** nunca há duas chamadas para a mesma senha, e a alternância SP → (SE|SG) permanece correta mesmo com vários guichês.

## 2. Proposta para quantificar e acompanhar o desempenho

Indicadores calculados nos relatórios (diário e mensal):

| Indicador | Cálculo | Uso |
|---|---|---|
| Tempo médio de atendimento (TM), geral e por tipo | média de `fim − início` das senhas ATENDIDAS | comparar com o TM de referência (SP 15 min, SG 5 min, SE ~1 min) |
| Tempo médio de espera | média de `1ª chamada − emissão` | medir a fila percebida pelo cliente |
| Taxa de atendimento | atendidas ÷ emitidas | produtividade |
| Taxa de não comparecimento | NÃO_COMPARECEU ÷ emitidas | comparar com os ~5% históricos |
| Senhas descartadas no fim do expediente | contagem | indicar falta de capacidade |

**Acompanhamento:** o gestor consulta os relatórios por dia e por mês; o comando `npm run db:simular` gera dias de demonstração para comparar cenários. Como evolução, podem-se definir metas (por exemplo, espera média de SG abaixo de 20 min) e alertas quando forem excedidas.

## 3. Recuperação de desastres: falha do backend ou do banco

**Detecção:**
- A rota `GET /api/saude` testa o banco (`SELECT 1`) e responde 503 se ele falhar.
- Erros de conexão com o MySQL viram respostas `503 Banco de dados indisponível`.
- No frontend, qualquer falta de resposta ou status 502/503/504 é tratada como **indisponibilidade** (`ApiError.indisponivel`).

**Comportamento das telas:**

| Tela | Comportamento durante a falha |
|---|---|
| **Painel** | Mantém na tela as últimas chamadas conhecidas, mostra um aviso "Sistema temporariamente indisponível" com o horário da última atualização e tenta reconectar a cada 2 s. Ao voltar, atualiza sozinho; não repete áudio antigo. |
| **Totem** | Desabilita os botões e orienta o cliente a procurar a recepção. Reabilita automaticamente quando o sistema volta (verificação a cada 10 s). |
| **Atendente** | Mostra o aviso, bloqueia "Chamar próxima" e mantém o estado do atendimento atual quando a conexão volta (o estado vive no banco). |
| **Gestor** | Mostra o aviso e permite gerar o relatório novamente quando o sistema voltar. |

**Estratégia de recuperação:**
- Todo o estado das filas fica no MySQL, e não na memória; reiniciar o backend não perde senhas.
- Operações são transacionais: uma falha no meio da chamada desfaz tudo (`ROLLBACK`).
- Contingência operacional: com o sistema fora do ar, a recepção atende manualmente (senhas de papel) e, depois, o gestor registra o ocorrido.
- Recomendações de infraestrutura: backup diário do banco (`mysqldump`), reinício automático do serviço (systemd/PM2/Docker) e, quando possível, réplica do MySQL.
- Ao fim do expediente, a rotina de descarte também roda na próxima partida do servidor, tratando dias anteriores.
