# nassauTickets

Sistema de Controle de Atendimento para um Laboratório de Análises Clínicas.

## Descrição

O nassauTickets controla a emissão, a fila, a chamada e o atendimento de senhas em um laboratório. Três agentes interagem com o sistema:

- **AS (Agente Sistema):** emite as senhas, aplica as regras de prioridade, atualiza o painel e guarda tudo no banco de dados.
- **AA (Agente Atendente):** chama o próximo cliente, inicia e finaliza o atendimento no guichê.
- **AC (Agente Cliente):** retira a senha no totem (de forma anônima) e aguarda a chamada no painel.

Tipos de senha: **SP** (prioritária), **SG** (geral) e **SE** (retirada de exames), numeradas no formato `YYMMDD-PPSQ` (exemplo: `261206-SG001`).

## Objetivo

Organizar o atendimento do laboratório com priorização `[SP] → [SE|SG] → [SP] → [SE|SG]`, painel com áudio, rastreabilidade por auditoria e relatórios diário e mensal. O projeto também demonstra boas práticas de organização, documentação e versionamento.

## Funcionalidades

- Totem para emitir senhas SP, SG e SE (sem coleta de dados pessoais).
- Fila com a regra de prioridade e máquina de estados (EMITIDA → AGUARDANDO → CHAMADA → CHAMADA_NOVAMENTE → EM_ATENDIMENTO → ATENDIDA, ou NÃO_COMPARECEU).
- Painel com as 5 últimas senhas chamadas, **áudio** da chamada e "Última chamada" ao chamar novamente.
- Tela do atendente: chamar próxima, iniciar, finalizar, chamar novamente e registrar não comparecimento.
- Login com perfil de atendente e gestor.
- Expediente das 7h às 17h, com descarte das senhas que sobram na fila.
- Relatórios diário e mensal: emitidas e atendidas (geral e por prioridade), detalhado, tempo médio, desempenho e auditoria.
- Tratamento de concorrência entre guichês e de falhas do backend/banco (veja `docs/requirements`).

## Tecnologias utilizadas

| Camada | Tecnologia | Justificativa |
|---|---|---|
| Frontend | React 19 + Vite + React Router | Exigido pela atividade; componentes, hooks e consumo de API REST |
| Backend | Node.js 22 LTS + Express | Opção prevista na especificação; mesma linguagem do frontend e simples de executar |
| Banco de dados | MySQL 8.0 | Já usado na infraestrutura do laboratório; transações e `SELECT ... FOR UPDATE` resolvem a concorrência |
| Autenticação | JWT + bcrypt | API sem estado, senhas protegidas por hash |
| Testes | `node:test` (nativo do Node) | Testa as regras de negócio (fila, estados, numeração, expediente, relatórios) |

## Arquitetura (visão geral)

```
[Totem]     ──┐
[Painel]    ──┼──> Frontend (React) ──REST/JSON──> Backend (Express) ──> MySQL 8.0
[Atendente] ──┤                                      domain / services / routes
[Gestor]    ──┘
```

O backend é dividido em três camadas: `domain` (regras puras e testadas), `services` (acesso ao banco, em transações) e `routes` (API REST). O painel e o totem consultam a API periodicamente e mantêm a última informação conhecida se o sistema cair.

Estrutura do repositório:

```
nassauTickets/
├── backend/        API REST (Node.js + Express + MySQL)
├── docs/
│   ├── branding/   identidade visual
│   ├── mer/        modelo entidade-relacionamento
│   ├── mockups/    protótipos das telas
│   ├── models/uml/ diagramas UML (estados, classes, sequência)
│   └── requirements/ requisitos, regras de negócio, casos de uso
├── frontend/       aplicação React
├── .gitignore
├── LICENSE
└── README.md
```

## Instalação

Pré-requisitos: **Node.js 22 LTS**, **npm** e **MySQL 8.0** em execução.

```bash
git clone https://github.com/cezaraugusto0/nassauTickets.git
cd nassauTickets
```

### Configuração do backend

```bash
cd backend
npm install
cp .env.example .env        # no Windows (cmd): copy .env.example .env
```

Abra o arquivo `.env` e ajuste, se necessário, `DB_USER` e `DB_PASSWORD` (usuário e senha do seu MySQL) e `JWT_SECRET`.

Depois crie o banco, as tabelas, o usuário e os guichês:

```bash
npm run db:init
```

Usuário criado: login `atendente`, senha `atendente123` (atendente com perfil adicional de gestor; troque em `ADMIN_LOGIN` e `ADMIN_SENHA` antes de executar o `db:init`).

> `IGNORAR_EXPEDIENTE=true` permite testar fora do horário das 7h às 17h. Em uso real, defina `false`.

## Execução

Em dois terminais:

```bash
# Terminal 1: backend (http://localhost:3001)
cd backend
npm start

# Terminal 2: frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

Abra `http://localhost:5173`. Telas: `/totem`, `/painel`, `/login` → `/atendente` e `/gestor`.

### Roteiro rápido de teste
1. Abra `/painel` em uma aba e clique em **Ativar áudio**.
2. Em `/totem`, emita algumas senhas (SP, SG e SE).
3. Entre em `/login`, abra `/atendente`, escolha o guichê e clique em **Chamar próxima senha**. O painel mostra a chamada e fala o número.
4. Teste **Chamar novamente** (o painel diz "Última chamada"), **Iniciar**, **Finalizar** e **Não compareceu**.
5. Em `/gestor`, gere o relatório diário.

### Dados de demonstração e testes

```bash
cd backend
npm run db:simular -- 5     # gera 5 dias anteriores de atendimentos para os relatórios
npm test                    # testes automatizados das regras de negócio
```

## API (resumo)

| Método e rota | Acesso | Função |
|---|---|---|
| `GET /api/saude` | público | Saúde do backend e do banco |
| `POST /api/senhas` | público (totem) | Emite uma senha `{ "tipo": "SP|SG|SE" }` |
| `GET /api/painel` | público | 5 últimas senhas chamadas |
| `POST /api/login` | público | Autenticação |
| `GET /api/fila` | atendente | Quantidade aguardando por tipo |
| `POST /api/atendimentos/chamar` | atendente | Chama a próxima senha `{ "guiche": 1 }` |
| `POST /api/atendimentos/:id/chamar-novamente` | atendente | 2ª chamada |
| `POST /api/atendimentos/:id/iniciar` / `finalizar` / `nao-compareceu` | atendente | Ciclo do atendimento |
| `GET/POST/PATCH /api/guiches` | atendente (leitura) / gestor | Guichês |
| `GET /api/relatorios/diario?data=AAAA-MM-DD` | gestor | Relatório diário |
| `GET /api/relatorios/mensal?mes=AAAA-MM` | gestor | Relatório mensal |

## Documentação

- [Requisitos funcionais](docs/requirements/requisitos-funcionais.md)
- [Requisitos não funcionais (segurança, LGPD, acessibilidade, desempenho...)](docs/requirements/requisitos-nao-funcionais.md)
- [Regras de negócio](docs/requirements/regras-de-negocio.md)
- [Casos de uso](docs/requirements/casos-de-uso.md)
- [Concorrência, desempenho e recuperação de desastres](docs/requirements/concorrencia-desempenho-desastres.md)
- [MER](docs/mer/mer.md)
- UML: [estados](docs/models/uml/diagrama-estados.md), [classes](docs/models/uml/diagrama-classes.md), [sequência](docs/models/uml/diagrama-sequencia.md)
- [Mockups](docs/mockups/README.md) e [identidade visual](docs/branding/identidade-visual.md)

## Membros

| Nome | Matrícula | Papel |
|---|---|---|
| Cezar Augusto Gondim Ferreira | 01815891 | Scrum Master, Documentador, Desenvolvedor e Testador |

O grupo tem um único integrante, que acumula todos os papéis.

## Branches

- `main`: versão estável; recebe apenas merges vindos da `dev`.
- `dev`: desenvolvimento; todo código é enviado primeiro para ela e depois integrado à `main` por merge.

Convenção de commits: `feat:`, `fix:`, `docs:`, `chore:` e `test:`.

## Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
