# Trilhy — Gerenciador de Estudos

**Organize seus estudos, acompanhe seu progresso e transforme seu tempo em evolução.**

O **Trilhy** é uma aplicação web full-stack desenvolvida para ajudar estudantes a organizar suas rotinas de estudo, gerenciar conteúdos e acompanhar o tempo dedicado a cada matéria.

A plataforma permite estruturar os estudos em coleções, cadernos e tópicos, registrar sessões de estudo cronometradas e visualizar estatísticas de desempenho por meio de um dashboard interativo.

🌐 **[Acessar aplicação](https://trilhy-gerenciador-de-estudos.vercel.app)**

> **Sobre a demo:** é uma demonstração pública, sem login, e os dados são compartilhados entre todos os visitantes. As alterações são temporárias: o banco é restaurado diariamente para os dados de demonstração. Não insira informações pessoais. Como a API roda em plano gratuito, o primeiro acesso pode levar cerca de 1 minuto para o servidor "acordar".

## 📸 Telas

### Dashboard

| Tema escuro | Tema claro |
|---|---|
| ![Dashboard no tema escuro](images-readme/Dashboard-dark.png) | ![Dashboard no tema claro](images-readme/Dashboard-light.png) |

### Página do caderno

![Página do caderno com tópicos, resumo, cronômetro e histórico](images-readme/caderno.png)

### Cronômetro

![Cronômetro de estudo](images-readme/cronometro.png)

### Coleções e cadernos

![Coleções e cadernos](images-readme/colecoes-cadernos.png)

---

## ✨ Funcionalidades

![Mapa mental das funcionalidades do Trilhy](images-readme/mapa-mental.png)

- **Organização hierárquica:** crie coleções, cadernos e tópicos para estruturar seus estudos.
- **Gerenciamento de tópicos:** registre assuntos, adicione anotações e acompanhe o progresso de conclusão.
- **Cronômetro de estudos:** registre sessões de Teoria, Questões e Revisão.
- **Controle de sessões:** inicie, pause, retome e finalize sessões de estudo.
- **Modo Pomodoro:** utilize sessões de foco com contagem regressiva de 25 minutos.
- **Metas diárias:** configure uma meta de horas e acompanhe seu progresso.
- **Dashboard:** acompanhe o tempo estudado e visualize indicadores de desempenho.
- **Gráficos:** consulte a distribuição do tempo de estudo, a evolução semanal e o histórico dos últimos 30 dias.
- **Calendário e sequência de estudos:** visualize os dias estudados e acompanhe sua sequência de atividade.
- **Tema claro e escuro:** personalize a aparência da aplicação.

## 🛠️ Tecnologias

### Frontend
- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- Axios
- Recharts
- Day.js
- Lucide React

### Backend
- Node.js
- Express 5
- TypeScript
- Zod
- Prisma ORM

### Banco de dados e infraestrutura
- PostgreSQL
- Neon
- Vercel
- Render

## 🏗️ Arquitetura

O Trilhy utiliza uma arquitetura separada entre frontend e backend, com comunicação por meio de uma API REST.

```text
┌──────────────────────────────┐
│          Frontend            │
│       React + TypeScript     │
│                              │
│       Vercel                 │
└──────────────┬───────────────┘
               │
               │ Axios / HTTP
               ▼
┌──────────────────────────────┐
│          Backend             │
│    Node.js + Express 5       │
│                              │
│  Rotas, Controllers e Zod    │
│                              │
│       Render                 │
└──────────────┬───────────────┘
               │
               │ Prisma ORM
               ▼
┌──────────────────────────────┐
│         PostgreSQL           │
│                              │
│           Neon               │
└──────────────────────────────┘
```

### Fluxo de uma ação

Do clique do usuário até a interface atualizar: a requisição (azul) passa pelo Axios, pelo Express, pelas rotas e pelo controller, onde o Zod valida os dados. O Prisma consulta o PostgreSQL e a resposta (verde) volta ao frontend.

![Fluxo de uma ação no Trilhy, do clique até a atualização da interface](images-readme/fluxo-trilhy.png)

### Organização dos dados

A aplicação possui quatro entidades principais:

- **Collection:** representa uma coleção de estudos.
- **Notebook:** representa um caderno vinculado a uma coleção.
- **Topic:** representa um assunto pertencente a um caderno.
- **StudySession:** registra uma sessão de estudo vinculada a um caderno.

Essa estrutura permite organizar os conteúdos e manter seus relacionamentos no banco de dados.

### Validações e regras de negócio

O backend utiliza Zod para validar os dados recebidos pela API, incluindo campos obrigatórios, identificadores e tipos de sessão.

Também são realizadas verificações de existência dos registros relacionados antes de determinadas operações, preservando a integridade dos dados.

O cálculo oficial da duração das sessões é feito no servidor, somando os trechos ativos a partir de `active_since`, então recarregar a página não altera o tempo registrado.

### Decisões técnicas

- **Relógio do cronômetro sem "atraso":** o frontend calcula o tempo com `Date.now()` e o tempo acumulado, em vez de somar 1 segundo a cada `setInterval`, que sofre atraso quando a aba fica em segundo plano.
- **Duas URLs de banco:** `DATABASE_URL` (com pooler) é usada pela aplicação em execução, e `DIRECT_URL` (conexão direta) é usada pelo Prisma nas migrations.
- **Integridade referencial:** `ON DELETE CASCADE` entre coleção, caderno, tópicos e sessões, e enums nativos do PostgreSQL para o tipo e o status da sessão.
- **Erros centralizados:** `AppError`, `ZodError` e erros inesperados são tratados em um único middleware.
- **Atualização otimista:** o checklist de tópicos muda na hora e volta ao estado anterior se a API falhar.
- **Organização do frontend:** chamadas HTTP isoladas na pasta `services/` e tokens CSS para o tema claro/escuro.

## ☁️ Deploy

A aplicação está distribuída em três serviços:

| Serviço | Plataforma |
|---|---|
| Frontend | Vercel |
| API REST | Render |
| Banco de dados | Neon PostgreSQL |

**API:** https://trilhy-api.onrender.com

> Observação: nos planos gratuitos utilizados, a API e o banco entram em inatividade. A primeira requisição depois de um tempo parado pode levar cerca de 1 minuto.

### Restauração diária dos dados da demo

O workflow `.github/workflows/reset-demo.yml` recria os dados de demonstração diariamente às 06:00 no horário de Brasília. Para ativá-lo no GitHub, configure `DATABASE_URL` como um Actions repository secret com a URL do banco de demonstração. O comando `npm run db:seed -- --reset` apaga todos os registros antes de recriar o seed; use esse banco exclusivamente para a demo. Também é possível executar a restauração manualmente pela aba **Actions** do GitHub.

## 🚀 Executando localmente

### Pré-requisitos

- Node.js
- npm
- Banco de dados PostgreSQL

### 1. Clone o repositório

```bash
git clone https://github.com/LeonelSous4/Gerenciador-de-Estudos.git
cd Gerenciador-de-Estudos
```

### 2. Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto, seguindo o modelo `.env.example`.

```env
DATABASE_URL="sua_url_de_conexao_com_pooler"
DIRECT_URL="sua_url_de_conexao_direta"
```

Em um PostgreSQL local, as duas URLs podem ser iguais.

### 3. Instale as dependências do backend

```bash
npm install
```

### 4. Aplique as migrations

```bash
npm run db:deploy
```

### 5. Inicie o backend

```bash
npm run dev
```

O servidor estará disponível, por padrão, em:

```text
http://localhost:7777
```

### 6. Instale as dependências do frontend

Em outro terminal:

```bash
cd frontend
npm install
```

### 7. Inicie o frontend

```bash
npm run dev
```

O Vite disponibilizará a aplicação, por padrão, em:

```text
http://localhost:5173
```

## 📌 Aprendizados e desenvolvimento

O desenvolvimento do Trilhy proporcionou experiência prática com:

- Construção de aplicações full-stack.
- Desenvolvimento e consumo de APIs REST.
- Gerenciamento de estados e componentes React.
- Tipagem estática com TypeScript.
- Validação de dados e implementação de regras de negócio.
- Modelagem de banco de dados relacional.
- Utilização do Prisma ORM e migrations.
- Integração entre serviços hospedados em diferentes plataformas.
- Configuração de variáveis de ambiente e deploy em produção.
- Diagnóstico e resolução de problemas de conexão e infraestrutura.

## 🔮 Próximos passos

- Implementação de autenticação e suporte a múltiplos usuários.
- Persistência das metas diárias no backend.
- Cálculo de "hoje" respeitando o fuso horário do usuário.
- Ampliação dos testes automatizados.

---

**Desenvolvido por [LeonelSous4](https://github.com/LeonelSous4)**
