# Documentação Completa — Trilhy (Gerenciador de Estudos)

> **Guia definitivo de arquitetura, código, regras de negócio, frontend, backend, banco de dados e deploy em produção.**  
> Documento estruturado para servir como **roteiro de apresentação técnica**, **referência para entrevistas** e **modelo de estudo para próximos projetos full-stack**.

---

## Sumário

1. [Visão Geral do Projeto e Regra de Negócio](#1-visão-geral-do-projeto-e-regra-de-negócio)
2. [Stack Tecnológica e Ferramentas](#2-stack-tecnológica-e-ferramentas)
3. [Estrutura de Pastas do Repositório](#3-estrutura-de-pastas-do-repositório)
4. [Frontend em Profundidade (React + TypeScript + Vite + Tailwind)](#4-frontend-em-profundidade)
   - [4.1. Entrada, Fontes e Build (`index.html`, `main.tsx`, `vite.config.ts`)](#41-entrada-fontes-e-build)
   - [4.2. Design System, Tokens CSS e Tema Claro/Escuro (`index.css`)](#42-design-system-tokens-css-e-tema-claroescuro)
   - [4.3. Camada de Serviços HTTP, Tipos e Utilitários](#43-camada-de-serviços-http-tipos-e-utilitários)
   - [4.4. Orquestração Central e Navegação (`App.tsx`)](#44-orquestração-central-e-navegação-apptsx)
   - [4.5. Anatomia Detalhada de Cada Componente](#45-anatomia-detalhada-de-cada-componente)
5. [Backend em Profundidade (Node.js + Express + Zod + TypeScript)](#5-backend-em-profundidade)
   - [5.1. Inicialização do Servidor e App Express](#51-inicialização-do-servidor-e-app-express)
   - [5.2. Tratamento Centralizado de Erros (`AppError` e `errorHandling`)](#52-tratamento-centralizado-de-erros)
   - [5.3. Rotas, Validações e Regras de Negócio dos Controllers](#53-rotas-validações-e-regras-de-negócio-dos-controllers)
6. [Banco de Dados (PostgreSQL + Prisma ORM)](#6-banco-de-dados-postgresql--prisma-orm)
   - [6.1. Modelagem Relacional e Enums (`schema.prisma`)](#61-modelagem-relacional-e-enums)
   - [6.2. Migration SQL e Integridade Referencial](#62-migration-sql-e-integridade-referencial)
   - [6.3. Singleton do PrismaClient (`src/database/prisma.ts`)](#63-singleton-do-prismaclient)
   - [6.4. `DATABASE_URL` (Pooler) vs. `DIRECT_URL` (Direta)](#64-database_url-pooler-vs-direct_url-direta)
7. [Deploy em Produção e Comunicação entre Serviços](#7-deploy-em-produção-e-comunicação-entre-serviços)
   - [7.1. Topologia dos 3 Serviços (Vercel + Render + Neon)](#71-topologia-dos-3-serviços)
   - [7.2. Como as Partes se Comunicam](#72-como-as-partes-se-comunicam)
   - [7.3. Passo a Passo Real do Deploy da API na Render](#73-passo-a-passo-real-do-deploy-da-api-na-render)
   - [7.4. Caso Real de Troubleshooting: O Erro `P1001` do Prisma](#74-caso-real-de-troubleshooting-o-erro-p1001-do-prisma)
   - [7.5. Decisões Arquiteturais e Aprendizados](#75-decisões-arquiteturais-e-aprendizados)
   - [7.6. Roteiro Pronto para Entrevistas](#76-roteiro-pronto-para-entrevistas)
8. [Como Rodar Localmente e Checklist para Próximos Projetos](#8-como-rodar-localmente-e-checklist-para-próximos-projetos)

---

## 1. Visão Geral do Projeto e Regra de Negócio

O **Trilhy – Gerenciador de Estudos** (cujo título HTML e chaves de armazenamento também referenciam o codinome **Foco**) é uma aplicação web full-stack criada para resolver um problema real de quem estuda para faculdade, concursos, certificações ou tecnologia: **organizar matérias em uma hierarquia clara e medir o tempo real dedicado a cada frente de estudo**.

### Hierarquia do domínio (Regra de Negócio)

O sistema organiza todo o estudo em **4 entidades conectadas**:

1. **Coleção (`Collection`)**: o nível macro de organização (ex.: *"Concursos"*, *"Faculdade"*, *"Programação"*).
2. **Caderno (`Notebook`)**: pertence a uma Coleção e representa uma matéria ou disciplina (ex.: *"Direito Constitucional"*, *"Node.js"*, *"Cálculo I"*).
3. **Tópico (`Topic`)**: pertence a um Caderno e representa um assunto específico dentro da matéria. Possui:
   - título (`name`),
   - status de conclusão (`is_completed`, formando um checklist e calculando a porcentagem de progresso do caderno),
   - conteúdo de resumo/anotações (`content`).
4. **Sessão de Estudo (`StudySession`)**: pertence a um Caderno e registra um bloco cronometrado de estudo, classificado em:
   - **Tipo (`StudyType`)**: `teoria`, `questoes` ou `revisao`.
   - **Estado (`StudyStatus`)**: `active` (em andamento), `paused` (pausada) ou `finished` (finalizada).
   - **Duração (`duration_seconds`)**: calculada no servidor a partir de carimbos de tempo (`active_since` e `finished_at`), garantindo consistência mesmo se o usuário recarregar a página.

### Arquitetura geral em produção

```mermaid
flowchart LR
    U["Navegador do Usuário"] -->|HTTPS| FE["Frontend React + Vite\n(Vercel Hobby)\ntrilhy-gerenciador-de-estudos.vercel.app"]
    FE -->|"Axios + VITE_API_URL\n(JSON / REST)"| API["API Node.js + Express 5\n(Render Free)\ntrilhy-api.onrender.com"]
    API -->|"Prisma Client\nDATABASE_URL (Pooler)"| DB[("PostgreSQL\n(Neon Free - São Paulo)")]
    CLI["Prisma Migrate Deploy\n(Start na Render)"] -->|"DIRECT_URL\n(Conexão Direta)"| DB
    GH["GitHub (branch main)"] -->|Auto Deploy| FE
    GH -->|Auto Deploy| API
```

---

## 2. Stack Tecnológica e Ferramentas

### Frontend (`frontend/package.json`)
| Tecnologia | Versão no projeto | Papel na aplicação |
| --- | --- | --- |
| **React** | `^19.3.1` | Construção da interface declarativa baseada em componentes e hooks (`useState`, `useEffect`, `useRef`, `useCallback`). |
| **TypeScript** | `~6.0.3` | Tipagem estática de props, estados, contratos da API e prevenção de erros em tempo de desenvolvimento. |
| **Vite** | `^8.3.6` | Bundler moderno e servidor de desenvolvimento com HMR rápido e injeção de variáveis `VITE_*` no build. |
| **Tailwind CSS** (`@tailwindcss/vite`) | `^4.3.5` | Estilização utilitária v4 integrada diretamente via plugin do Vite, combinada com tokens CSS para temas. |
| **Axios** | `^1.21.1` | Cliente HTTP centralizado para consumir a API REST do backend. |
| **Recharts** | `^3.10.1` | Renderização dos gráficos responsivos do dashboard (barras empilhadas da semana, rosca de distribuição e linha de evolução de 30 dias). |
| **Day.js** | `^1.11.23` | Formatação da data atual por extenso em português (`pt-br`) no cabeçalho. |
| **Lucide React** | `^1.73.0` | Biblioteca de ícones vetoriais leves e consistentes em toda a UI. |
| **ESLint** | `^10.14.0` | Análise estática e padronização de código no frontend. |

### Backend e Banco de Dados (`package.json`)
| Tecnologia | Versão no projeto | Papel na aplicação |
| --- | --- | --- |
| **Node.js + Express** | `^5.2.1` | Servidor HTTP REST estruturado em rotas, controllers e middleware de erro. |
| **TypeScript + tsx** | `^7.0.2` / `^4.23.15` | Execução direta de TypeScript no servidor (`tsx watch` em dev e `tsx src/server.ts` em produção) com suporte a path alias `@/*`. |
| **Prisma ORM / Client** | `^6.19.3` | Modelagem declarativa do banco, geração de cliente tipado (`prisma generate`) e versionamento de schema (`prisma migrate deploy`). |
| **PostgreSQL** | Neon (cloud) | Banco de dados relacional que armazena coleções, cadernos, tópicos e sessões. |
| **Zod** | `^4.6.7` | Validação de payloads recebidos nos controllers (ex.: nomes obrigatórios, IDs inteiros positivos, enums válidos). |
| **CORS** | `^2.8.6` | Liberação de requisições cross-origin entre o domínio da Vercel e o domínio da Render. |
| **dotenv** | `^18.0.4` | Carregamento de variáveis de ambiente do arquivo `.env` no ambiente local. |

### Infraestrutura e Deploy
- **GitHub (`main`)**: fonte única de verdade conectada ao deploy contínuo da Vercel e da Render.
- **Vercel (Hobby)**: hospedagem do frontend estático gerado pelo Vite.
- **Render (Free Web Service)**: execução contínua da API Express na raiz do repositório.
- **Neon (Free PostgreSQL — São Paulo)**: banco PostgreSQL gerenciado na nuvem com endpoints *pooled* e *direct*.

---

## 3. Estrutura de Pastas do Repositório

```text
Gerenciador de Estudos/
├── api/
│   └── index.ts                      # Entrypoint alternativo que reexporta `app` (configurado inicialmente para Vercel)
├── prisma/
│   ├── schema.prisma                 # Definição do datasource PostgreSQL, enums e modelos do Prisma
│   └── migrations/
│       └── 20261204000000_init/
│           └── migration.sql         # SQL inicial criando tipos ENUM, tabelas, índices e FKs
├── src/                              # Código-fonte do Backend (API Express)
│   ├── app.ts                        # Instância do Express, middlewares globais (cors, json, routes, errorHandling)
│   ├── server.ts                     # Ponto de entrada que carrega dotenv e sobe o servidor na porta PORT || 7777
│   ├── database/
│   │   └── prisma.ts                 # Instância singleton do PrismaClient
│   ├── middlewares/
│   │   └── error-handling.ts         # Tratamento global de AppError, ZodError e erros 500
│   ├── utils/
│   │   └── AppError.ts               # Classe de erro de domínio com statusCode HTTP
│   ├── routes/
│   │   ├── index.ts                  # Agregador central das rotas (/collections, /notebooks, /topics, /study-sessions, /goals)
│   │   ├── collections.routes.ts     # Endpoints CRUD de coleções
│   │   ├── notebooks.routes.ts       # Endpoints CRUD de cadernos
│   │   ├── topics.routes.ts          # Endpoints CRUD de tópicos + PATCH /:id/toggle
│   │   ├── study-sessions.routes.ts  # Endpoints do ciclo de vida do cronômetro e resumo diário
│   │   └── goals.routes.ts           # Arquivo reservado (função vazia, ainda sem rotas implementadas)
│   └── controllers/
│       ├── collections.controllers.ts
│       ├── notebook.controllers.ts
│       ├── topics.controllers.ts
│       └── studySessions.controllers.ts
├── frontend/                         # Aplicação React + Vite
│   ├── index.html                    # HTML base, fontes Google e título "Foco — Dashboard de Estudos"
│   ├── package.json                  # Dependências e scripts específicos do frontend
│   ├── vite.config.ts                # Plugins React e Tailwind CSS v4
│   └── src/
│       ├── main.tsx                  # Montagem do React no DOM (#root)
│       ├── index.css                 # Design Tokens (tema escuro/claro), tipografia e regras base
│       ├── App.tsx                   # Shell principal, navegação entre telas e estado de atualização global
│       ├── types/
│       │   └── studySummary.ts       # Interface StudySummary
│       ├── utils/
│       │   └── formatTime.ts         # Funções puras de formatação de segundos, minutos, horas e datas
│       ├── services/
│       │   ├── api.ts                # Instância Axios com VITE_API_URL
│       │   ├── collections.ts        # Chamadas HTTP para /collections
│       │   ├── notebooks.ts          # Chamadas HTTP para /notebooks
│       │   ├── topics.ts             # Chamadas HTTP para /topics
│       │   ├── studySessions.ts      # Chamadas HTTP para /study-sessions
│       │   └── SumaryCards.ts        # Chamadas HTTP para /study-sessions/today
│       └── components/
│           ├── header.tsx            # Saudação, data, toggle de tema e modal de meta diária
│           ├── sidebar.tsx           # Navegação lateral esquerda e card "Meta do dia"
│           ├── SidebarRight.tsx      # Perfil, calendário mensal, streak (ofensiva) e checklist rápido
│           ├── goalBanner.tsx        # Banner principal de progresso da meta diária
│           ├── SummaryCards.tsx      # 4 cartões de resumo do dia (Total, Teoria, Questões, Revisão)
│           ├── WeekStudy.tsx         # Gráfico de barras empilhadas da semana atual (Seg–Dom)
│           ├── Timer.tsx             # Cronômetro completo do dashboard com localStorage e Modo Pomodoro
│           ├── TimeDistribuition.tsx # Gráfico de rosca (Hoje vs. 7 dias)
│           ├── MonthEvolution.tsx    # Gráfico de linha dos últimos 30 dias
│           ├── Collections.tsx       # Faixa horizontal de coleções + 3 cadernos recentes + modal de criação
│           ├── TodaySessions.tsx     # Lista cronológica das sessões criadas hoje
│           ├── AllCollections.tsx    # Tela "Minhas coleções" com menu de renomear/excluir
│           ├── CollectionNotebooks.tsx # Tela de cadernos filtrados por uma coleção + modal de criação
│           ├── AllNotebooks.tsx      # Tela "Meus cadernos" listando todos os cadernos
│           └── NotebookPage.tsx      # Workspace completo do caderno (tópicos, resumo, cronômetro e histórico)
├── package.json                      # Dependências e scripts da API (dev, start, db:generate, db:migrate, db:deploy)
├── tsconfig.json                     # Configuração TS base com path alias @/* -> ./src/*
├── tsconfig.server.json              # Configuração TS estendida para checagem do backend (NodeNext)
├── vercel.json                       # Rewrite de /api/(.*) para /api/index
├── .env.example                      # Modelo de variáveis DATABASE_URL e DIRECT_URL
└── README.md                         # Instruções resumidas de setup local
```

---

## 4. Frontend em Profundidade

O frontend fica isolado na pasta `frontend/`, com seu próprio `package.json` (usando `"type": "module"`). Na Vercel, o build roda sobre essa aplicação Vite, gerando os arquivos estáticos servidos ao navegador.

### 4.1. Entrada, Fontes e Build

- **`frontend/index.html`**:
  - Define `lang="pt-BR"` e carrega do Google Fonts duas famílias tipográficas complementares:
    - **Inter** (`400`, `500`, `600`, `700`): usada para textos corridos, labels, botões e tabelas.
    - **Plus Jakarta Sans** (`600`, `700`, `800`): usada para títulos (`h1`, `h2`, `h3`, `.font-display`) e números de destaque (`.num`).
  - Monta o React no `<div id="root"></div>` via `/src/main.tsx`.
- **`frontend/src/main.tsx`**:
  - Importa `./index.css` e renderiza `<App />` envolvido em `<StrictMode>` para detectar efeitos colaterais ou problemas em desenvolvimento.
- **`frontend/vite.config.ts`**:
  - Registra apenas dois plugins: `react()` (`@vitejs/plugin-react`) e `tailwindcss()` (`@tailwindcss/vite`), que no Tailwind CSS v4 dispensa arquivo `tailwind.config.js` separado.

### 4.2. Design System, Tokens CSS e Tema Claro/Escuro

Em `frontend/src/index.css`, o visual inteiro da aplicação é governado por **CSS Custom Properties (Design Tokens)**. Em vez de espalhar cores fixas como `bg-zinc-900` nos componentes, quase todas as classes usam tokens semânticos via sintaxe arbitrária do Tailwind (`bg-[var(--surface)]`, `text-[var(--ink)]`, `border-[var(--line)]`).

#### Grupos de Tokens
| Grupo | Variáveis | Função visual |
| --- | --- | --- |
| **Superfícies** | `--page`, `--shell`, `--surface`, `--surface-2`, `--line` | Hierarquia de profundidade: fundo externo, moldura do app, cards principais, inputs/badges e bordas. |
| **Tipografia** | `--ink`, `--muted`, `--faint` | Contraste graduado entre texto principal, secundário e rótulos/placeholders. |
| **Marca** | `--brand`, `--brand-text`, `--on-brand`, `--brand-tint` | Verde-limão (`#BEF264` no escuro; `#A3E635` com texto `#3F6212` no claro para manter contraste acessível). |
| **Tipos de Estudo** | `--teoria` (azul), `--questoes` (roxo), `--revisao` (turquesa) + versões `-tint` e `--on-type` | Identidade visual consistente nos cards, gráficos, pílulas do cronômetro, barras proporcionais e lista de sessões. |
| **Semântica e Banner** | `--success`, `--danger`, `--warning`, `--track`, `--ring`, `--banner-bg`, `--banner-ink`, `--banner-glow`, `--shadow` | Estados de erro/sucesso, trilhas de progresso, foco de teclado (`:focus-visible`) e gradiente do banner de meta. |

#### Como funciona a troca de tema
No componente `Header` (`frontend/src/components/header.tsx`):
1. Ao inicializar o estado `theme`, lê `localStorage.getItem("foco-theme")` dentro de um `try/catch` (protegendo caso o navegador bloqueie storage). Se não houver `"light"` ou `"dark"`, inicia em `"dark"`.
2. Um `useEffect` dependente de `[theme]` atualiza `document.documentElement.dataset.theme = theme` (aplicando `[data-theme="dark"]` ou `[data-theme="light"]` no `<html>`) e persiste o valor no `localStorage`.
3. O `body` possui `transition: background-color 200ms ease, color 200ms ease`, suavizando a troca de tema.

### 4.3. Camada de Serviços HTTP, Tipos e Utilitários

Toda comunicação com o backend passa pela pasta `frontend/src/services/`, isolando os componentes React dos detalhes do Axios e das URLs.

#### `frontend/src/services/api.ts`
```ts
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:7777",
});
```
- **Por que isso é fundamental:** em desenvolvimento local, sem `VITE_API_URL`, todas as requisições vão automaticamente para `http://localhost:7777`. Em produção na Vercel, basta configurar `VITE_API_URL=https://trilhy-api.onrender.com` no painel da Vercel e refazer o build.

#### Serviços disponíveis
| Arquivo | Tipos exportados | Funções e Endpoints chamados |
| --- | --- | --- |
| `collections.ts` | `Collection` (`id`, `name`) | `getCollections()` (`GET /collections`), `createCollection(name)` (`POST /collections`), `renameCollection(id, name)` (`PUT /collections/:id`), `deleteCollection(id)` (`DELETE /collections/:id`). |
| `notebooks.ts` | `Notebook` (`id`, `name`, `collection_id`, `collection_name`, `created_at?`) | `getNotebooks(collectionId?)` (`GET /notebooks` ou `GET /notebooks?collection_id=...`), `createNotebook(name, collectionId)` (`POST /notebooks`), `renameNotebook(id, name)` (`PUT /notebooks/:id`), `deleteNotebook(id)` (`DELETE /notebooks/:id`). |
| `topics.ts` | `Topic` (`id`, `name`, `notebook_id`, `notebook_name?`, `content`, `is_completed`) | `getTopics(notebookId?)` (`GET /topics` ou `?notebook_id=...`), `createTopic(name, notebookId, content?)` (`POST /topics`), `updateTopic(id, name, content?)` (`PUT /topics/:id`), `deleteTopic(id)` (`DELETE /topics/:id`), `toggleTopic(id)` (`PATCH /topics/:id/toggle`). |
| `studySessions.ts` | `StudyType`, `StudySession` (`status`, `duration_seconds`, `created_at`, `finished_at`, `notebook_name`) | `getStudySessions(notebookId?)` (`GET /study-sessions`), `initTimer(notebookId, type)` (`POST /study-sessions`), `pauseTimer(id)` (`PATCH /study-sessions/:id/pause`), `resumeTimer(id)` (`PATCH /study-sessions/:id/resume`), `finishTimer(id)` (`PATCH /study-sessions/:id/finish`). |
| `SumaryCards.ts` | `SummaryCardsData` (`teoria`, `questoes`, `revisao`, `total`) | `getSummaryCards()` (`GET /study-sessions/today`). |

#### Utilitário `frontend/src/utils/formatTime.ts`
Centraliza toda a lógica de tempo e datas em funções puras:
- `formatarDuracao(segundos, mostrarSoMinutosQuandoMenorQue1h = false)`: converte segundos para `"1h 05m"` (ou `"15m"` quando menor que 1h e a flag estiver `true`).
- `formatarMinutos(minutos)`: converte minutos para `"45m"` ou `"1h 30m"`.
- `ehMesmoDia(dataA, dataB)`: compara ano, mês e dia no fuso local do navegador.
- `formatarHora(dataIso)`: converte ISO timestamp em `"HH:MM"`.
- `formatarHMS(totalSegundos)`: converte segundos em relógio digital `"HH:MM:SS"`.
- `formatarDataSessao(dataIso)`: gera rótulos amigáveis como `"Hoje, 14:00"`, `"Ontem, 16:30"` ou `"24/11, 15:00"`.

### 4.4. Orquestração Central e Navegação (`App.tsx`)

O `App.tsx` funciona como o **cérebro de navegação e sincronização** do frontend sem depender de uma biblioteca de roteamento externo (como React Router).

#### Estados principais no `App`
1. `paginaAtiva`: `"dashboard" | "colecoes" | "cadernos"` — controla qual visão aparece na área central.
2. `colecaoAberta`: `Collection | null` — quando preenchido dentro de `"colecoes"`, exibe os cadernos daquela coleção (`CollectionNotebooks`).
3. `cadernoAberto`: `Notebook | null` — quando preenchido, abre o workspace do caderno (`NotebookPage`).
4. `metaHoras`: inicializado por lazy initializer lendo `localStorage.getItem("foco-meta-horas")`, aceitando valores finitos entre `1` e `16` (padrão `4`). Quando o usuário salva uma nova meta no `Header`, o valor é salvo no estado e no `localStorage`.
5. `atualizacaoDashboard`: contador numérico iniciado em `0`. **Padrão-chave do projeto:** toda vez que o `Timer` do dashboard finaliza uma sessão ou que a `NotebookPage` altera tópicos, nome do caderno ou sessões, eles chamam `() => setAtualizacaoDashboard((n) => n + 1)`. Como `atualizacaoDashboard` é passado via prop `atualizacao` para quase todos os widgets do dashboard e para as duas sidebars, todos disparam seus `useEffect([atualizacao])` automaticamente e refletem o novo estado do banco em tempo real.
6. `mainRef`: `useRef<HTMLDivElement>(null)` — um `useEffect([paginaAtiva])` redefine `mainRef.current.scrollTop = 0` ao trocar de aba para a nova tela sempre começar do topo.

#### Árvore de decisão de renderização no `App.tsx`
```text
paginaAtiva === "colecoes":
  ├── cadernoAberto != null  --> <NotebookPage />
  ├── colecaoAberta != null  --> <CollectionNotebooks />
  └── nenhum selecionado     --> <AllCollections />

paginaAtiva === "cadernos":
  ├── cadernoAberto != null  --> <NotebookPage />
  └── nenhum selecionado     --> <AllNotebooks />

paginaAtiva === "dashboard":
  └── <Header />, <GoalBanner />, <SummaryCards />, <WeekStudy />, <Timer />,
      <TimeDistribuition />, <MonthEvolution />, <Collections />, <TodaySessions />
```

### 4.5. Anatomia Detalhada de Cada Componente

#### 1. `Header` (`frontend/src/components/header.tsx`)
- **O que exibe:** Saudação (`Olá! 👋`), data atual por extenso em português via `dayjs().format("dddd, D [de] MMMM [de] YYYY")`, botão de alternância de tema (`Claro`/`Escuro`) e botão `"Crie sua meta"`.
- **Modal de Meta Diária:**
  - Abre com `modalMetaAberto = true`.
  - Fecha clicando fora do formulário (`event.target === event.currentTarget`) ou em `"Cancelar"`.
  - Campo numérico (`min="1"`, `max="16"`, `step="0.5"`) sincronizado com a prop `metaHoras` via `useEffect`.
  - Botão `"Salvar meta"` fica desabilitado se `horasMeta < 1 || horasMeta > 16`. Ao enviar, chama `onSalvarMeta(horasMeta)` e fecha o modal.

#### 2. `Sidebar` (`frontend/src/components/sidebar.tsx`)
- **Visibilidade:** `hidden md:flex w-[240px]` (aparece em telas médias e grandes).
- **Conteúdo:**
  - Marca **Trilhy** com ícone `T`.
  - Campo visual de busca com atalho `⌘K` (input `readOnly` preparado como placeholder visual de busca rápida).
  - Grupo **Dashboards**: botões funcionais para `Dashboard`, `Coleções` e `Cadernos` (destacando a aba ativa com `--brand`), além de botões visuais reservados (`Histórico`, `Estatísticas`).
  - Grupo **Configurações**: botões visuais reservados (`Configurações`, `Ajuda`).
  - Card **"Meta do dia"** no rodapé: consulta `getSummaryCards()` sempre que `atualizacao` muda, calcula `progressoMeta` e `faltam` em segundos e mostra barra de progresso.

#### 3. `GoalBanner` (`frontend/src/components/goalBanner.tsx`)
- **Responsabilidade:** Destaque visual do progresso da meta diária no topo do dashboard.
- **Lógica:** Busca `resumo.total` via `getSummaryCards()` (recarrega com `[atualizacao]`), calcula `progresso = Math.min(100, Math.round((segundosEstudados / (metaHoras * 3600)) * 100))` e exibe `"Meta concluída!"` ou `"No seu ritmo."`.

#### 4. `SummaryCards` (`frontend/src/components/SummaryCards.tsx`)
- **Responsabilidade:** Grid responsivo (`grid-cols-2 lg:grid-cols-4`) com 4 cartões:
  1. **Total hoje**: soma total do dia em `formatarDuracao(summary.total)` + badge `% da meta` + mini barra de progresso.
  2. **Teoria**: tempo do dia em `teoria` (cor azul `--teoria`).
  3. **Questões**: tempo do dia em `questoes` (cor roxa `--questoes`).
  4. **Revisão**: tempo do dia em `revisao` (cor turquesa `--revisao`).
- **Fonte de dados:** chama `getSummaryCards()` (`GET /study-sessions/today`), onde o cálculo de soma já vem pronto do backend.

#### 5. `WeekStudy` (`frontend/src/components/WeekStudy.tsx`)
- **Responsabilidade:** Gráfico de barras empilhadas (`BarChart` do Recharts) mostrando as horas estudadas de **Segunda a Domingo** da semana corrente, divididas por `teoria`, `questoes` e `revisao`.
- **Cálculo da semana:**
  - Pega `hoje.getDay()` (`0 = Dom`, `1 = Seg`, ..., `6 = Sáb`) e calcula `diferencaParaSegunda = diaSemana === 0 ? -6 : 1 - diaSemana`.
  - Itera pelos 7 dias (`NOMES_DIAS`), filtrando as sessões cujo `created_at` cai no respectivo dia (`ehMesmoDia`), acumulando segundos por tipo e convertendo para horas com 2 casas decimais (`segundosParaHoras`).
  - Calcula `totalSemanaSeg`, `mediaDiaSeg` (`totalSemanaSeg / 7`) e descobre o melhor dia da semana (`melhorIndice` / `melhorDiaSeg`).
  - Desenha uma linha tracejada de referência fixa em `y={4}` (`Meta 4h`).

#### 6. `Timer` (`frontend/src/components/Timer.tsx`)
É um dos componentes mais sofisticados do frontend porque precisa manter precisão mesmo se o usuário trocar de aba ou recarregar a página, além de sincronizar cada estado com o banco de dados.

- **Máquina de estados (`Status`):** `"parado"` → `"rodando"` ↔ `"pausado"` → `"parado"`.
- **Estrutura persistida no `localStorage` (`"foco-timer-v2"`):**
  ```ts
  interface TimerState {
    sessaoId: number | null;
    status: "parado" | "rodando" | "pausado";
    tipo: "Teoria" | "Questões" | "Revisão";
    materiaId: string;
    acumuladoMs: number;
    iniciadoEm: number | null;
    pomodoro: boolean;
  }
  ```
- **Por que o relógio não "atrasa":**
  - Em vez de somar `+1` segundo a cada `setInterval` (que sofre atraso quando o navegador reduz frequência de timers em abas em segundo plano), o componente guarda `iniciadoEm = Date.now()` e `acumuladoMs`.
  - A cada 250ms (`tick`), calcula o tempo real decorrido via `acumuladoMs + (Date.now() - iniciadoEm)`.
  - Usa a **Page Visibility API** (`document.addEventListener("visibilitychange", ...)`) para atualizar o display imediatamente quando a aba volta a ficar visível.
- **Ciclo de integração com a API:**
  1. **Seleção inicial:** ao montar, busca `getNotebooks()` e agrupa os cadernos por `collection_name` dentro de `<optgroup>`. Se estiver `"parado"` e nenhum caderno válido estiver selecionado, pré-seleciona o primeiro caderno.
  2. **Iniciar (`iniciar()`):** chama `initTimer(Number(ts.materiaId), TIPO_API[ts.tipo])` (`POST /study-sessions`), recebe o `id` da sessão criada no PostgreSQL e salva no `localStorage`. Enquanto não está `"parado"`, os controles de matéria, tipo e modo Pomodoro ficam bloqueados (`disabled={ts.status !== "parado"}`).
  3. **Pausar (`pausar()`):** chama `pauseTimer(ts.sessaoId)` (`PATCH /study-sessions/:id/pause`). Recebe do backend os `segundos` oficiais persistidos no banco e atualiza `acumuladoMs = segundos * 1000`.
  4. **Retomar (`retomar()`):** chama `resumeTimer(ts.sessaoId)` (`PATCH /study-sessions/:id/resume`) e define um novo `iniciadoEm = Date.now()`.
  5. **Finalizar (`finalizar()`):** chama `finishTimer(ts.sessaoId)` (`PATCH /study-sessions/:id/finish`), limpa o `localStorage` (`limparStorage()`), reseta o timer para `estadoInicial()` e dispara `onSessaoFinalizada?.()` para atualizar todo o dashboard.
- **Modo Pomodoro:** quando ativado (`POMODORO_MS = 25 * 60 * 1000`), exibe contagem regressiva `MM:SS` (`formatPomodoro`), barra de progresso e um `useEffect([displayMs])` dispara `finalizar()` automaticamente ao atingir 25 minutos.

#### 7. `TimeDistribuition` (`frontend/src/components/TimeDistribuition.tsx`)
- **Responsabilidade:** Gráfico de rosca (`PieChart` + `Pie` com `innerRadius={52}` e `outerRadius={76}`) comparando a proporção entre `Teoria`, `Questões` e `Revisão`.
- **Filtro de período:** alterna entre `"hoje"` e `"7 dias"` (calculando `hoje - 6 dias` às `00:00:00`).
- **Estado vazio elegante:** quando `totalMinutos === 0`, injeta `[{ tipo: "Sem dados", minutos: 1 }]` preenchido com `var(--track)` para o anel cinza continuar visível com `0m estudados` ao centro.
- **Legenda:** lista abaixo com minutos e porcentagem de cada tipo.

#### 8. `MonthEvolution` (`frontend/src/components/MonthEvolution.tsx`)
- **Responsabilidade:** Gráfico de linha (`LineChart`) mostrando a carga diária de estudo dos últimos **30 dias** em ordem cronológica (`Array.from({ length: 30 })`).
- **Detalhes visuais:** exibe o total acumulado no período (`formatarDuracao(totalPeriodoSeg)`), eixo X espaçado (`interval={4}`), linha de referência da meta (`4h`) e tooltip formatado em horas.

#### 9. `Collections` (`frontend/src/components/Collections.tsx`)
- **Responsabilidade:** Faixa horizontal rolável de coleções + grade dos 3 cadernos mais recentes no dashboard.
- **Carregamento em paralelo:** usa `Promise.all([getCollections(), getNotebooks(), getTopics(), getStudySessions()])` para cruzar dados e montar `cadernosComResumo` (com contagem de tópicos concluídos, tempo total e qual tipo foi mais estudado naquele caderno, definindo a cor do gradiente da capa).
- **Cards de coleção:** inclui um card sintético `"Todas"` seguido das coleções vindas do banco, mostrando quantidade de cadernos e tempo total estudado em cada coleção.
- **Modal `"Nova coleção"`:**
  - Valida se o nome não está vazio e verifica duplicidade no cliente (`toLowerCase()`).
  - Envia `createCollection(nome)`, recarrega `getCollections()`, fecha com `Escape` ou clique no fundo e permite excluir coleções via `window.confirm` + `deleteCollection(id)` (filtrando também os cadernos daquela coleção na UI).

#### 10. `TodaySessions` (`frontend/src/components/TodaySessions.tsx`)
- **Responsabilidade:** Lista das sessões criadas na data de hoje, ordenadas da mais recente para a mais antiga.
- **Exibição:** bolinha colorida conforme o tipo (`CORES_TIPO`), título `notebook_name — Tipo`, intervalo `horaInicio – horaFim` (`"Em andamento"` caso `finished_at` ainda seja `null`) e badge de duração.

#### 11. `SidebarRight` (`frontend/src/components/SidebarRight.tsx`)
- **Responsabilidade:** Painel lateral direito (ou inferior em telas menores que `xl`) com 4 blocos:
  1. **Perfil estático de demonstração:** avatar `LN`, nome `Leonel` (`Estudante`).
  2. **Calendário Mensal Interativo:**
     - Navega entre meses (`changeMonth(-1)` / `changeMonth(1)`).
     - Calcula `firstWeekday` e `daysInMonth` para montar uma grade completa de 7 colunas.
     - Marca **hoje** em destaque (`--brand`) e os **dias que possuem sessões de estudo** (usando um `Set<string>` de `studyDates` no formato `YYYY-MM-DD`) com fundo suave `--brand-tint` e ponto indicador.
  3. **Card de Sequência (Streak / Ofensiva):**
     - `countCurrentStreak`: verifica se há estudo hoje; se não houver, verifica a partir de ontem, contando quantos dias consecutivos existem no `Set`.
     - `countBestStreak`: percorre os últimos 31 dias (`offset = 30` até `0`) e encontra a maior sequência consecutiva.
  4. **Checklist Rápido de Tópicos Pendentes:**
     - Filtra `topics` não concluídos e exibe contador `completedTopics de topics.length concluídos`.
     - **Atualização Otimista (`handleToggleTopic`):** marca/desmarca o tópico imediatamente no estado local antes mesmo da resposta do servidor; se `toggleTopic(topic.id)` falhar, reverte para o estado anterior (`previous`).

#### 12. `AllCollections`, `CollectionNotebooks` e `AllNotebooks`
- **`AllCollections` (`frontend/src/components/AllCollections.tsx`):** página completa `"Minhas coleções"`, com grade responsiva, criação via modal, menu dropdown de 3 pontinhos em cada card com ações **Renomear** (`window.prompt` + `renameCollection`) e **Excluir** (`window.confirm` + `deleteCollection`).
- **`CollectionNotebooks` (`frontend/src/components/CollectionNotebooks.tsx`):** exibe os cadernos de uma coleção específica (`getNotebooks(colecao.id)`), calcula o progresso de tópicos por caderno (`concluidos / total` e barra de progresso) e oferece o modal `"Novo caderno"` com checagem de nome duplicado na coleção.
- **`AllNotebooks` (`frontend/src/components/AllNotebooks.tsx`):** grade direta de todos os cadernos do usuário com o nome da coleção pai e acesso direto ao workspace do caderno.

#### 13. `NotebookPage` (`frontend/src/components/NotebookPage.tsx`)
É a tela mais completa de estudo focado, dividida em cabeçalho + layout de 2 colunas (`3/5` esquerda e `2/5` direita):
- **Cabeçalho:** botão voltar, pill da coleção, edição inline do nome do caderno (`Enter` salva, `Escape` cancela), exclusão com confirmação inline (avisa que tópicos e histórico serão removidos), e 2 cards de resumo (Tempo estudado acumulado e Progresso percentual dos tópicos).
- **Coluna Esquerda — Tópicos e Resumo:**
  - Input rápido `"+ Novo tópico"` (também aceita `Enter`) + textarea expansível opcional para resumo inicial.
  - Lista de tópicos com: checkbox de conclusão (`toggleTopic`), seleção do tópico ativo (borda `--brand`), edição inline do título (`updateTopic`), ícone `FileText` quando o tópico possui resumo, e botão de exclusão (`deleteTopic`).
  - Ao abrir o caderno, o primeiro tópico é selecionado automaticamente (`setTopicoSelecionadoId(listaTopicos[0].id)`).
  - Editor de **Resumo / anotações** com contador de caracteres (`rascunhoResumo.length caracteres`), badge `"Resumo salvo"` e botão `"Salvar alterações"`.
- **Coluna Direita — Cronômetro do Caderno e Histórico:**
  - Card **"Estudar agora"**: o caderno vem travado (`<Lock />` + `nomeCaderno`). Permite escolher `Teoria`, `Questões` ou `Revisão`, iniciar/pausar/continuar/finalizar usando os mesmos endpoints de `studySessions.ts` e exibe um relógio `HH:MM:SS` incrementado a cada 1 segundo enquanto `statusTimer === "rodando"`.
  - **Quebra por tipo neste caderno**: barra segmentada proporcional em cores diferentes para Teoria, Questões e Revisão.
  - **Histórico**: lista todas as sessões deste caderno ordenadas da mais recente para a mais antiga.
- **Toast de feedback:** `mostrarAviso(mensagem)` exibe uma notificação flutuante fixa na base da tela por 3 segundos.

---

## 5. Backend em Profundidade

O backend é uma API REST construída em **Node.js + TypeScript + Express 5**, localizada na pasta `src/`.

### 5.1. Inicialização do Servidor e App Express

- **`src/server.ts`**:
  - Importa `"dotenv/config"` logo na linha 1 para disponibilizar as variáveis do `.env` antes de inicializar qualquer módulo.
  - Lê `const PORT = Number(process.env.PORT) || 7777;` (na Render, a plataforma injeta automaticamente `process.env.PORT`).
  - Executa `app.listen(PORT, "0.0.0.0", ...)` — o bind em `"0.0.0.0"` é obrigatório em hospedagens na nuvem como a Render para aceitar tráfego externo ao container.
- **`src/app.ts`**:
  - Cria a instância do Express.
  - Registra `cors()` (liberando chamadas do domínio da Vercel).
  - Registra `express.json()` (parsing do corpo JSON das requisições).
  - Registra `routes` na raiz (`/`).
  - Registra `errorHandling` por último (padrão do Express para middlewares de erro com 4 parâmetros).
- **`src/routes/index.ts`**:
  - Monta os módulos de rota:
    - `/collections` → `collectionsRoutes`
    - `/notebooks` → `notebooksRoutes`
    - `/topics` → `topicsRoutes`
    - `/study-sessions` → `studySessionsRoutes`
    - `/goals` → `goalsRoutes` *(função ainda vazia em `src/routes/goals.routes.ts`, reservada para evolução futura — o controle de meta atual funciona via `localStorage` no frontend)*.

### 5.2. Tratamento Centralizado de Erros

- **`src/utils/AppError.ts`**: classe simples com `message` e `statusCode` (padrão `400`), lançada nos controllers para erros previstos de regra de negócio (ex.: recurso não encontrado `404`, estado inválido `400`).
- **`src/middlewares/error-handling.ts`**:
  - Todo controller envolve sua lógica em `try { ... } catch (error) { next(error); }`.
  - O middleware verifica em ordem:
    1. `error instanceof AppError` → responde com `error.statusCode` e `{ message: error.message }`.
    2. `error instanceof ZodError` → responde com status `400`, `{ message: "Validation error", issues: error.issues }`.
    3. Qualquer outro erro inesperado (ex.: falha do Prisma/banco) → responde com status `500` e `{ message: error.message }`.

### 5.3. Rotas, Validações e Regras de Negócio dos Controllers

#### Coleções (`src/controllers/collections.controllers.ts`)
| Método & Rota | Validação / Regra de Negócio | Resposta |
| --- | --- | --- |
| `GET /collections` | Lista todas via `prisma.collection.findMany()`. | `200 { collections }` |
| `POST /collections` | Zod exige `name` string com `trim().min(1)`. Cria no banco. | `201 { message: "ok", name }` |
| `GET /collections/:id` | Busca por `id`. Se não existir, lança `AppError("Coleção não encontrada.", 404)`. | `200 { collection }` |
| `PUT /collections/:id` | Valida `name`, checa existência (`404`) e atualiza. | `200 { message: "Coleção atualizada com sucesso!" }` |
| `DELETE /collections/:id` | Checa existência (`404`) e deleta (remove cadernos/tópicos/sessões vinculados via `CASCADE`). | `200 { message: "Coleção deletada com sucesso!" }` |

#### Cadernos (`src/controllers/notebook.controllers.ts`)
| Método & Rota | Validação / Regra de Negócio | Resposta |
| --- | --- | --- |
| `GET /notebooks` | Aceita query opcional `?collection_id=`. Faz `include` do nome da coleção pai e achata para retornar `collection_name`. | `200 [...]` |
| `POST /notebooks` | Zod valida `name` e `collection_id` (`int().positive()`). Verifica se a coleção pai existe (`404`) antes de criar. | `201 { message: "ok", name }` |
| `GET /notebooks/:id` | Busca com `collection.name`; `404` se não existir. | `200 { notebook }` |
| `PUT /notebooks/:id` | Valida `name`, checa existência (`404`) e atualiza. | `200 { message: "Notebook atualizado com sucesso!" }` |
| `DELETE /notebooks/:id` | Checa existência (`404`) e deleta. | `200 { message: "Notebook deletado com sucesso!" }` |

#### Tópicos (`src/controllers/topics.controllers.ts`)
| Método & Rota | Validação / Regra de Negócio | Resposta |
| --- | --- | --- |
| `GET /topics` | Aceita `?notebook_id=` (quando informado, ordena por `created_at: "desc"`). Inclui `notebook_name`. | `200 [...]` |
| `POST /topics` | Zod valida `name`, `notebook_id` e `content` opcional. Verifica se o caderno existe (`404`). | `201 { message: "Tópico criado com sucesso!" }` |
| `GET /topics/:id` | Busca com `notebook.name`; `404` se não existir. | `200 { ...topicData, notebook_name }` |
| `PUT /topics/:id` | Atualiza `name` e preserva `topic.content` caso `content` venha `undefined`. | `200 { message: "Tópico atualizado com sucesso!" }` |
| `DELETE /topics/:id` | Checa existência (`404`) e exclui. | `200 { message: "Tópico deletado com sucesso!" }` |
| `PATCH /topics/:id/toggle` | Inverte `!topic.is_completed` e salva no banco. | `200 { message, is_completed }` |

#### Sessões de Estudo (`src/controllers/studySessions.controllers.ts`)
Este controller garante que o **tempo real seja calculado no servidor**, evitando manipulação pelo navegador:
| Método & Rota | Validação / Regra de Negócio | Resposta |
| --- | --- | --- |
| `POST /study-sessions` | Valida `notebook_id` e `type` (`"teoria" \| "questoes" \| "revisao"`). Verifica caderno (`404`). Cria sessão com `status: "active"` e `active_since: new Date()`. | `201 { message: "Cronômetro iniciado!", id }` |
| `GET /study-sessions` | Aceita `?notebook_id=` (ordena desc quando filtrado). Inclui `notebook_name`. | `200 [...]` |
| `GET /study-sessions/today` | Calcula intervalo de `00:00:00` de hoje até `00:00:00` de amanhã (`gte: start, lt: end`), soma `duration_seconds` por tipo e total. | `200 { teoria, questoes, revisao, total }` |
| `GET /study-sessions/:id` | Retorna array com a sessão e `notebook_name`; `404` se não existir. | `200 [{ ... }]` |
| `PATCH /study-sessions/:id/pause` | Exige `status === "active"` e `active_since` preenchido (`400`). Calcula `elapsedSeconds = Math.floor((Date.now() - active_since.getTime()) / 1000)`, soma a `duration_seconds`, muda status para `"paused"` e zera `active_since: null`. | `200 { message: "Cronômetro pausado!", time }` |
| `PATCH /study-sessions/:id/resume` | Exige `status === "paused"` (`400`). Volta `status` para `"active"` e define novo `active_since: new Date()`. | `200 { message: "Cronômetro retomado!" }` |
| `PATCH /study-sessions/:id/finish` | Impede finalizar sessão já `"finished"` (`400`). Se estiver `"active"`, soma o tempo decorrido desde `active_since`; se já estiver `"paused"`, mantém o `duration_seconds` já acumulado. Marca `status: "finished"`, `active_since: null` e `finished_at: new Date()`. | `200 { message: "Cronômetro finalizado!", duration_seconds }` |
| `DELETE /study-sessions/:id` | Checa existência (`404`) e exclui. | `200 { message: "sessão deletada com sucesso" }` |

---

## 6. Banco de Dados (PostgreSQL + Prisma ORM)

Anteriormente o projeto utilizava **Knex + MySQL**. A migração para **Prisma + PostgreSQL** trouxe tipagem automática nas consultas (`@prisma/client`), schema declarativo único (`prisma/schema.prisma`), migrations versionadas em SQL puro e compatibilidade direta com bancos PostgreSQL gerenciados na nuvem como o **Neon**.

### 6.1. Modelagem Relacional e Enums

```mermaid
erDiagram
    collections ||--o{ notebooks : "1:N (onDelete: Cascade)"
    notebooks ||--o{ topics : "1:N (onDelete: Cascade)"
    notebooks ||--o{ study_sessions : "1:N (onDelete: Cascade)"

    collections {
        Int id PK
        VarChar name
        Timestamp created_at
        Timestamp updated_at
    }

    notebooks {
        Int id PK
        VarChar name
        Int collection_id FK
        Timestamp created_at
        Timestamp updated_at
    }

    topics {
        Int id PK
        VarChar name
        Text content
        Boolean is_completed
        Int notebook_id FK
        Timestamp created_at
        Timestamp updated_at
    }

    study_sessions {
        Int id PK
        StudyType type
        StudyStatus status
        Int duration_seconds
        Timestamp active_since
        Timestamp finished_at
        Int notebook_id FK
        Timestamp created_at
        Timestamp updated_at
    }
```

- **Enums nativos no PostgreSQL:**
  - `StudyType`: `teoria`, `questoes`, `revisao`.
  - `StudyStatus`: `active`, `paused`, `finished`.
- **Mapeamento `@@map` e `@@index`:** os nomes dos modelos em PascalCase no código TypeScript (`Collection`, `Notebook`, `Topic`, `StudySession`) mapeiam para nomes em snake_case no PostgreSQL (`collections`, `notebooks`, `topics`, `study_sessions`), com índices explícitos nas chaves estrangeiras (`collection_id` e `notebook_id`) para acelerar filtros e joins.

### 6.2. Migration SQL e Integridade Referencial

O arquivo `prisma/migrations/20261204000000_init/migration.sql` cria:
- Os dois tipos `ENUM` (`"StudyType"` e `"StudyStatus"`).
- As 4 tabelas com `SERIAL` como chave primária auto-incremental.
- Índices em `notebooks("collection_id")`, `topics("notebook_id")` e `study_sessions("notebook_id")`.
- Foreign Keys com `ON DELETE CASCADE ON UPDATE CASCADE` — garantindo que, ao excluir uma coleção, todos os seus cadernos, tópicos e sessões sejam removidos de forma limpa sem deixar registros órfãos.

### 6.3. Singleton do PrismaClient

Em `src/database/prisma.ts`:
```ts
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```
- **Por que usar esse padrão?** Em desenvolvimento com `tsx watch`, cada salvamento de arquivo recarrega módulos. Sem guardar a instância em `globalThis`, o Node abriria novas conexões com o PostgreSQL a cada reload até esgotar o limite de conexões do banco. Em produção, a instância única é criada uma vez e reutilizada em todas as requisições.

### 6.4. `DATABASE_URL` (Pooler) vs. `DIRECT_URL` (Direta)

No `prisma/schema.prisma`:
```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```
Essa separação é uma boa prática essencial ao usar PostgreSQL com Connection Pooler (como **PgBouncer** no Neon):
- **`DATABASE_URL` (host com `-pooler`):** usada em tempo de execução pela aplicação (`prisma.collection.findMany()`, etc.). O pooler reutiliza conexões eficientes para suportar múltiplas requisições simultâneas sem esgotar conexões do Postgres.
- **`DIRECT_URL` (host sem `-pooler`):** usada pela CLI do Prisma ao rodar migrations (`prisma migrate deploy` / `prisma migrate dev`), pois comandos DDL e advisory locks de migration precisam de uma conexão direta sem intermediário de pool.

---

## 7. Deploy em Produção e Comunicação entre Serviços

### 7.1. Topologia dos 3 Serviços

O projeto **Trilhy – Gerenciador de Estudos** foi publicado com o frontend, a API e o banco de dados em **três serviços diferentes**, todos em planos gratuitos para demonstração de portfólio:

- **Frontend:** **Vercel** (plano Hobby) — `https://trilhy-gerenciador-de-estudos.vercel.app`
- **API:** **Render** (plano Free Web Service) — `https://trilhy-api.onrender.com`
- **Banco de dados:** **Neon** (plano Free PostgreSQL) — região **São Paulo**

O código fica no **GitHub**. Tanto a Vercel quanto a Render estão conectadas ao repositório e fazem o deploy automaticamente a partir da branch `main`.

### 7.2. Como as Partes se Comunicam

1. **Frontend → API:** a interface React/Vite na Vercel chama a API Express na Render utilizando a variável de ambiente `VITE_API_URL`, configurada na Vercel com o endereço `https://trilhy-api.onrender.com` (lida por `frontend/src/services/api.ts` no momento do build do Vite).
2. **API → Banco:** a API Node.js/TypeScript na Render usa o Prisma Client para se comunicar com o PostgreSQL hospedado no Neon. As credenciais nunca ficam no código-fonte — ficam protegidas nas variáveis de ambiente da Render (`DATABASE_URL` e `DIRECT_URL`).

### 7.3. Passo a Passo Real do Deploy da API na Render

Na Render, foi criado um **Web Service** conectado ao repositório no GitHub:
- **Root Directory:** deixado em branco (pois a API e o `package.json` principal ficam na raiz do repositório).
- **Build Command:** `npm install` (o script `postinstall` do `package.json` dispara automaticamente `prisma generate`, gerando o `@prisma/client` tipado).
- **Start Command:** `npm run start` — que executa `prisma migrate deploy && tsx src/server.ts`, aplicando eventuais migrations pendentes antes de subir o servidor Express.
- **Environment Variables:** configuração de `DATABASE_URL` e `DIRECT_URL` com as strings de conexão do Neon.
- **Conexão final com o Frontend:** configuração de `VITE_API_URL` na Vercel seguida de um novo deploy (redeploy) do frontend para que o bundle do Vite incorporasse o endereço da Render em vez do fallback local `http://localhost:7777`.

### 7.4. Caso Real de Troubleshooting: O Erro `P1001` do Prisma

Durante o deploy inicial na Render, o build terminava com sucesso, mas a API falhava ao iniciar: o Prisma retornava o erro **`P1001`** (`Can't reach database server`), indicando que não conseguia alcançar o servidor do banco de dados.

- **Diagnóstico:** comparando o host exibido nos logs de erro da Render com o host mostrado no painel do projeto correto no Neon, percebeu-se que as URLs configuradas apontavam para **endpoints diferentes** (outro endpoint/branch).
- **Solução aplicada:**
  1. As URLs foram copiadas novamente diretamente do **projeto e da branch corretos** no Neon.
  2. A string de conexão **com pooler** foi colocada em `DATABASE_URL` (usada pela aplicação em execução).
  3. A string de conexão **direta** foi colocada em `DIRECT_URL` (usada pelo Prisma para aplicar migrations).
- **Resultado:** após atualizar as variáveis e reiniciar o serviço, a migration inicial (`20261204000000_init`) foi aplicada com sucesso no Neon e a API entrou no ar normalmente.

### 7.5. Decisões Arquiteturais e Aprendizados

- **Por que 3 serviços gratuitos (Vercel Hobby + Render Free + Neon Free):** permite manter uma demonstração pública funcional no LinkedIn **sem custo mensal**.
  - *Trade-off conhecido:* no plano Free da Render, o servidor hiberna após um período de inatividade e pode levar alguns segundos para "acordar" na primeira requisição de um visitante; no Neon Free, o compute também entra em suspensão após inatividade e acorda rapidamente na próxima conexão. Para demonstrações e portfólio, esse compromisso é totalmente aceitável.
- **Por que migrar de MySQL + Knex para PostgreSQL + Prisma:** além de ganhar tipagem forte com Prisma Client e migrations declarativas, o ecossistema gratuito de hospedagem em nuvem para PostgreSQL (como o Neon em São Paulo) é muito mais acessível para portfólio do que MySQL gerenciado.
- **Principais aprendizados práticos:**
  1. Sempre validar nos logs qual host/endpoint o serviço realmente está tentando alcançar ao investigar erros como `P1001`.
  2. Separar corretamente `DATABASE_URL` (*pooled*) e `DIRECT_URL` (*direct*) no Prisma com Neon.
  3. Nunca deixar o frontend acoplado a `localhost`: parametrizar via `VITE_API_URL` e lembrar de fazer **redeploy** após alterar variáveis `VITE_*`, pois elas são compiladas em tempo de build.

### 7.6. Roteiro Pronto para Entrevistas

#### Versão curta (para pitch rápido ou pergunta inicial)
> “Publiquei o frontend React/Vite na Vercel, a API Node/Express na Render e o PostgreSQL no Neon. A API acessa o banco por meio do Prisma, e o frontend chama a API usando uma variável de ambiente. Durante o deploy, encontrei um erro de conexão do Prisma: as URLs da Render apontavam para um endpoint diferente do projeto correto no Neon. Comparei os hosts nos logs e na tela de conexão, atualizei as variáveis, apliquei as migrations e o serviço entrou no ar. Escolhi os planos gratuitos para manter o projeto disponível como demonstração de portfólio.”

#### Pontos técnicos fortes para destacar se o entrevistador aprofundar
- **Consistência do cronômetro:** o frontend usa `Date.now()` + `Page Visibility API` para nunca atrasar o relógio visual e persiste estado no `localStorage`, mas quem calcula e valida a duração oficial gravada é o **backend** usando `active_since` no banco.
- **UX otimista e reatividade:** no checklist lateral (`SidebarRight`), o clique altera a UI instantaneamente (com rollback se a API falhar), e o estado `atualizacaoDashboard` sincroniza cards, gráficos, calendário e streak sem precisar recarregar a página.
- **Integridade de dados:** validação de entrada com **Zod**, erros padronizados com `AppError` e exclusão em cascata no PostgreSQL (`ON DELETE CASCADE`).
- **Transparência sobre próximos passos (maturidade técnica):** se perguntarem o que evoluiria na v2, você pode citar com naturalidade: implementar autenticação de usuários (multi-tenant), ativar o endpoint de metas no backend (aproveitando `goals.routes.ts` que hoje é um placeholder, substituindo o `localStorage`) e adicionar testes automatizados nos arquivos `src/__tests__/*.spec.ts`.

---

## 8. Como Rodar Localmente e Checklist para Próximos Projetos

### Rodando o projeto localmente
1. **Variáveis de ambiente:** crie um `.env` na raiz baseado no `.env.example` com `DATABASE_URL` e `DIRECT_URL` válidos (ex.: de uma branch de desenvolvimento no Neon ou Postgres local).
2. **Backend (na raiz do projeto):**
   ```bash
   npm install
   npm run db:deploy
   npm run dev
   ```
   *(No Windows PowerShell, caso a execução de scripts `.ps1` esteja bloqueada, use `npm.cmd` e `npx.cmd`.)*
3. **Frontend (em outro terminal, dentro de `frontend/`):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   A interface abrirá no Vite (padrão `http://localhost:5173`) apontando para `http://localhost:7777`.

### Modelo / Checklist reutilizável para seus próximos projetos
1. **Banco & ORM:** modele entidades e `onDelete: Cascade` no `schema.prisma`, configure `DATABASE_URL` + `DIRECT_URL` desde o início e use o singleton em `globalThis` para o `PrismaClient`.
2. **API:** separe `app.ts` (middlewares, rotas, `errorHandling`) de `server.ts` (`listen` em `"0.0.0.0"` usando `process.env.PORT`), valide todo payload com **Zod** e nunca confie em cálculos sensíveis vindos apenas do cliente.
3. **Frontend:** centralize o Axios em `services/api.ts` com `import.meta.env.VITE_API_URL`, defina tokens CSS no `index.css` desde o dia 1 para facilitar dark/light mode e isole chamadas HTTP em arquivos `services/` separados dos componentes React.
4. **Deploy:** suba primeiro o banco (Neon), depois a API (Render com `postinstall: prisma generate` e `start: prisma migrate deploy && ...`), confira os logs de endpoint/host e só então configure `VITE_API_URL` na Vercel com redeploy do frontend.
