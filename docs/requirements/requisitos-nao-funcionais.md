# Requisitos Não Funcionais

| ID | Categoria | Requisito | Como é atendido |
|---|---|---|---|
| RNF01 | Segurança | O acesso do AA e do gestor exige autenticação. | Login com JWT (validade de 8 h); senhas guardadas com hash `bcrypt`. |
| RNF02 | Segurança | Operações do gestor (relatórios, guichês) exigem perfil de gestor. | Middleware `exigirGestor`; rotas protegidas no frontend. |
| RNF03 | Segurança | Proteger contra tentativa de adivinhar senhas. | Limite de 5 falhas de login por IP a cada 15 minutos. |
| RNF04 | Segurança | Evitar injeção de SQL. | Consultas parametrizadas (`mysql2` com `?`). |
| RNF05 | Segurança | Segredos fora do código. | Variáveis em `.env` (não versionado); modelo em `.env.example`. |
| RNF06 | Disponibilidade | O frontend não deve "quebrar" se o backend/banco cair. | Detecção de falha, avisos e retentativa automática (ver documento de desastres). |
| RNF07 | Disponibilidade | O estado das filas deve sobreviver a reinício do servidor. | Todo o estado fica no MySQL, e não na memória do backend. |
| RNF08 | Auditoria | Toda chamada e mudança de estado deve ser rastreável. | Tabelas `chamadas` e `historico_estados`; relatório de auditoria. |
| RNF09 | Desempenho | Painel atualizado em poucos segundos. | Consulta leve (5 registros, índices) a cada 2 s. |
| RNF10 | Desempenho | Chamada da próxima senha em menos de 1 s com a fila normal. | Consultas indexadas (`idx_fila`). |
| RNF11 | Concorrência | Dois atendentes não podem receber a mesma senha. | Trava de linha `SELECT ... FOR UPDATE` em `controle_fila`. |
| RNF12 | Concorrência | A numeração das senhas não pode repetir. | `UPSERT` em `sequencias` + índice único em `senhas.numero`. |
| RNF13 | LGPD | O cliente não é identificado. | O totem não coleta nome, CPF ou outro dado pessoal. |
| RNF14 | LGPD | Coletar apenas o necessário (minimização). | O sistema guarda somente dados da senha e do atendimento; dados do atendente limitam-se a nome e login. |
| RNF15 | LGPD | Retenção e finalidade. | Dados usados só para controle do atendimento e relatórios; política de retenção definida pelo laboratório. |
| RNF16 | Acessibilidade | Atender às recomendações de acessibilidade (Lei Brasileira de Inclusão e WCAG 2.1 AA). | Contraste alto, fonte grande, alvos de toque ≥ 44 px, navegação por teclado, foco visível, rótulos ARIA, `aria-live` no painel, áudio das chamadas, respeito a `prefers-reduced-motion`. |
| RNF17 | Usabilidade | Totem simples, com 3 botões grandes. | Tela `Totem`. |
| RNF18 | Portabilidade | Executar em Windows, Linux e macOS. | Node.js 22 LTS + MySQL 8.0. |
| RNF19 | Manutenibilidade | Código separado em camadas e com testes das regras. | `domain` (regras puras e testadas), `services`, `routes`; `npm test`. |
| RNF20 | Compatibilidade | Navegadores atuais (Chrome, Edge, Firefox). | React 19 + Vite. |

> A Lei de acessibilidade citada na especificação corresponde à Lei Brasileira de Inclusão (Lei nº 13.146/2015); a LGPD é a Lei nº 13.709/2018.
