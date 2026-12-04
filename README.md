# nassauTickets

Sistema de Controle de Atendimento para um Laboratório de Análises Clínicas.

## Descrição

O nassauTickets controla a emissão, a fila, a chamada e o atendimento de senhas em um laboratório de análises clínicas. Três agentes interagem com o sistema:

- **AS (Agente Sistema):** emite senhas, aplica as regras de prioridade, atualiza o painel e persiste os dados.
- **AA (Agente Atendente):** chama o próximo cliente, inicia e finaliza o atendimento no guichê.
- **AC (Agente Cliente):** emite a senha no totem (de forma anônima) e aguarda a chamada no painel.

## Objetivo

Organizar o atendimento do laboratório com priorização de senhas (SP, SE, SG), rastreabilidade por auditoria e relatórios diário e mensal, demonstrando boas práticas de desenvolvimento Web, documentação e versionamento.

## Tecnologias utilizadas

| Camada | Tecnologia | Justificativa |
|---|---|---|
| Frontend | React 19 + Vite | Exigido pela atividade; componentes, hooks e consumo de API REST |
| Backend | Node.js 22 LTS + Express | Mesma linguagem do frontend, simples de executar e de testar |
| Banco de dados | MySQL 8.0 | Suportado pela infraestrutura do laboratório; transações e `SELECT ... FOR UPDATE` para concorrência |
| Autenticação | JWT | API sem estado, perfis Atendente e Gestor |

## Arquitetura (visão geral)

```
[Totem]──┐                       ┌── [Painel de chamadas]
[Atendente]──> Frontend (React) ──REST/JSON──> Backend (Express) ──> MySQL 8.0
[Gestor]─┘
```

Estrutura do repositório:

```
nassauTickets/
├── backend/      API REST (Node.js + Express)
├── docs/
│   ├── branding/
│   ├── mer/
│   ├── mockups/
│   ├── models/uml/
│   └── requirements/
├── frontend/     Aplicação React
├── .gitignore
├── LICENSE
└── README.md
```

## Instalação

Pré-requisitos: Node.js 22 LTS, npm e MySQL 8.0.

```bash
git clone https://github.com/<usuario>/nassauTickets.git
cd nassauTickets
```

## Execução

```bash
# Backend
cd backend
npm install
npm start

# Frontend (em outro terminal)
cd frontend
npm install
npm run dev
```

## Configuração

As variáveis de ambiente do backend ficam em `backend/.env` (modelo em `backend/.env.example`, a ser adicionado junto ao backend). O arquivo `.env` não é versionado.

## Membros

| Nome | Matrícula | Papel |
|---|---|---|
| Cezar Augusto Gondim Ferreira | 01815891 | Scrum Master, Documentador, Desenvolvedor e Testador |

## Branches

- `main`: versão estável, recebe somente merges vindos da `dev`.
- `dev`: desenvolvimento; todo código é enviado primeiro para ela.

## Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
