# Trilhy — Gerenciador de Estudos

Aplicação web full-stack para **organizar as matérias de estudo** (faculdade, concursos, tecnologia) e **medir o tempo real dedicado a cada uma**, com cronômetro, metas e gráficos.

**Demo:** https://trilhy-gerenciador-de-estudos.vercel.app

> **Sobre a demo:** a API roda em plano gratuito e hiberna por inatividade, então o primeiro acesso pode levar cerca de 1 minuto. Não há login: os dados são compartilhados entre todos os visitantes.

<!--
Adicione prints em docs/screenshots/ e descomente:

![Dashboard](docs/screenshots/dashboard.png)
![Caderno](docs/screenshots/caderno.png)
-->

## O que o Trilhy faz

- **Organização em 4 níveis:** Coleção → Caderno → Tópico, mais Sessões de estudo ligadas ao caderno.
- **Cronômetro de estudo** com tipos (Teoria, Questões, Revisão), pausar, retomar e finalizar. A duração oficial é calculada no servidor.
- **Modo Pomodoro** de 25 minutos no cronômetro do dashboard.
- **Dashboard** com cartões do dia, barras da semana, rosca de distribuição por tipo e evolução dos últimos 30 dias.
- **Meta diária** configurável, com banner de progresso.
- **Calendário e ofensiva (streak)** dos dias estudados.
- **Checklist de tópicos** com progresso por caderno e resumo/anotações em cada tópico.
- **Tema claro e escuro.**

## Stack

| Camada | Tecnologias |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS v4, Axios, Recharts, Day.js, Lucide |
| Backend | Node.js, Express 5, TypeScript, Zod |
| Banco de dados | PostgreSQL, Prisma ORM |
| Hospedagem | Vercel (frontend), Render (API), Neon (PostgreSQL) |

## Arquitetura

```mermaid
flowchart LR
    U["Navegador"] --> FE["Frontend React + Vite<br/>(Vercel)"]
    FE -->|"Axios · VITE_API_URL"| API["API Express<br/>(Render)"]
    API -->|"Prisma · DATABASE_URL (pooler)"| DB[("PostgreSQL<br/>(Neon)")]
    GH["GitHub (main)"] -->|deploy automático| FE
    GH -->|deploy automático| API
```

```text
├── prisma/        schema e migrations
├── src/           API: routes, controllers, middlewares, database
└── frontend/      React + Vite (components, services, utils)
```

## Decisões técnicas

- **Tempo calculado no servidor.** O front só exibe o relógio (`Date.now()` + tempo acumulado, sem depender de `setInterval` somando segundos). A duração oficial é calculada na API a partir de `active_since`, então recarregar a página não corrompe o dado.
- **Validação com Zod** em todos os payloads e **erros centralizados** (`AppError`, `ZodError` e erros inesperados) em um único middleware.
- **Integridade referencial:** `ON DELETE CASCADE` entre coleção, caderno, tópicos e sessões; enums nativos do PostgreSQL para tipo e status da sessão.
- **Duas URLs de banco:** `DATABASE_URL` (pooler) para a aplicação e `DIRECT_URL` (conexão direta) para as migrations do Prisma.
- **Atualização otimista** no checklist de tópicos, com rollback se a API falhar.
- **Camada `services/` no frontend**, isolando o Axios e as URLs dos componentes, e **tokens CSS** para o tema claro/escuro.

## API (resumo)

| Recurso | Rotas |
| --- | --- |
| Coleções | `GET/POST /collections` · `GET/PUT/DELETE /collections/:id` |
| Cadernos | `GET/POST /notebooks` (filtro `?collection_id=`) · `GET/PUT/DELETE /notebooks/:id` |
| Tópicos | `GET/POST /topics` (filtro `?notebook_id=`) · `GET/PUT/DELETE /topics/:id` · `PATCH /topics/:id/toggle` |
| Sessões | `GET/POST /study-sessions` · `GET /study-sessions/today` · `PATCH /study-sessions/:id/pause` · `/resume` · `/finish` · `DELETE /study-sessions/:id` |

## Como rodar localmente

**Pré-requisitos:** Node.js e um PostgreSQL (local ou um projeto gratuito no Neon).

1. Clone o repositório e crie o `.env` a partir do `.env.example`:

   ```env
   DATABASE_URL="postgresql://usuario:senha@localhost:5432/trilhy"
   DIRECT_URL="postgresql://usuario:senha@localhost:5432/trilhy"
   ```

   Em um Postgres local, as duas URLs podem ser iguais.

2. Suba a API (na raiz do projeto):

   ```bash
   npm install
   npm run db:deploy
   npm run dev
   ```

   A API sobe em `http://localhost:7777`.

3. Suba o frontend (em outro terminal):

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   Abra `http://localhost:5173`.

### Scripts da API

| Script | O que faz |
| --- | --- |
| `npm run dev` | API em desenvolvimento (`tsx watch`) |
| `npm start` | Aplica migrations pendentes e inicia a API |
| `npm run db:generate` | Gera o Prisma Client |
| `npm run db:migrate` | Cria/aplica migrations no banco de desenvolvimento |
| `npm run db:deploy` | Aplica migrations já criadas |

> Nunca envie o `.env` ou credenciais para o GitHub.

## Deploy (plano gratuito)

Ordem recomendada: banco → API → frontend.

1. **Neon:** crie um projeto PostgreSQL e copie duas strings de conexão: a **com pooler** (`DATABASE_URL`) e a **direta** (`DIRECT_URL`).
2. **Render (API):** crie um Web Service a partir do repositório, com Root Directory vazio.
   - Build Command: `npm install` (o `postinstall` roda `prisma generate`)
   - Start Command: `npm run start` (roda `prisma migrate deploy` e inicia a API)
   - Variáveis de ambiente: `DATABASE_URL` e `DIRECT_URL`
3. **Vercel (frontend):** importe o repositório com Root Directory `frontend` e defina `VITE_API_URL` com a URL da API na Render. Como variáveis `VITE_*` são embutidas no build, **faça um novo deploy** sempre que alterá-la.

## Limitações e próximos passos

- **Sem autenticação:** a demo é pública e os dados são compartilhados. Próximo passo: login e dados por usuário.
- **Meta diária salva no navegador** (`localStorage`). Próximo passo: endpoint de metas na API.
- **Fuso horário:** o cálculo de "hoje" no servidor deve respeitar o fuso do usuário.
- **Testes automatizados** ainda não implementados.
- **Plano gratuito:** a API e o banco hibernam por inatividade (primeiro acesso mais lento).

## Autor

Feito por Leonel Sousa.
