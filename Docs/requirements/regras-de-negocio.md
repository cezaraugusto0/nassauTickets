# Regras de Negócio

| ID | Regra |
|---|---|
| RN01 | Existem três tipos de senha: **SP** (prioritária), **SG** (geral) e **SE** (retirada de exames). |
| RN02 | A numeração é `YYMMDD-PPSQ`: ano com 2 dígitos, mês, dia, tipo (2 letras) e sequência de 3 dígitos **por tipo**, reiniciada todo dia. Exemplo: `261206-SG001`. |
| RN03 | A ordem de atendimento segue `[SP] → [SE\|SG] → [SP] → [SE\|SG]`. |
| RN04 | Depois de uma **SP** chama-se uma **SE**, se houver; não havendo, uma **SG**; não havendo nenhuma das duas, outra **SP**. |
| RN05 | Depois de uma **SE** ou **SG** (ou no começo do dia) chama-se uma **SP**, se houver; não havendo, **SE**; depois **SG**. |
| RN06 | Dentro de cada tipo vale a ordem de chegada (FIFO). |
| RN07 | Qualquer guichê atende qualquer tipo de senha. |
| RN08 | Um guichê só chama uma nova senha depois de encerrar a anterior (finalizada ou não comparecida). |
| RN09 | A senha pode ser chamada no máximo **duas vezes**. Sem comparecimento após a 2ª chamada, o estado passa a NÃO_COMPARECEU (senha abandonada) e o sistema passa para a próxima prioridade. |
| RN10 | Cerca de 5% das senhas emitidas, historicamente, não são atendidas por responsabilidade do cliente; essas senhas são descartadas sem atendimento (fluxo de NÃO_COMPARECEU). O simulador de dados reproduz esse percentual. |
| RN11 | O expediente vai das **7h às 17h**. Fora dele não há emissão nem chamada. |
| RN12 | Atendimentos em andamento às 17h devem ser concluídos pelo atendente. |
| RN13 | Ao final do expediente, as senhas que continuam aguardando são **descartadas**. |
| RN14 | O painel mostra as 5 últimas senhas chamadas e **nunca a próxima**, pois uma nova senha (por exemplo, uma SP) pode ser emitida e alterar a sequência. |
| RN15 | "Chamar novamente" repete o áudio precedido de "Última chamada". |
| RN16 | Tempo médio (TM) de referência: **SP** 15 min (±5 min, distribuição uniforme); **SG** 5 min (±3 min, uniforme); **SE** 1 min em 95% dos casos e 5 min em 5%. |
| RN17 | O cliente interage de forma anônima, apenas com o totem. |
| RN18 | Há um único atendente, com perfil adicional de gestor, responsável por cadastros e relatórios. |
| RN19 | Estados permitidos: EMITIDA → AGUARDANDO → CHAMADA → (CHAMADA_NOVAMENTE) → EM_ATENDIMENTO → ATENDIDA; ou CHAMADA_NOVAMENTE → NÃO_COMPARECEU. Qualquer outra transição é recusada. |
| RN20 | Em relatórios, "atendida" é a senha no estado ATENDIDA. Para as demais, os campos de atendimento ficam em branco. |
