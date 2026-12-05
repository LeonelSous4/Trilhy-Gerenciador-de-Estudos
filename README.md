# Gerenciador de Estudos

API em Express com PostgreSQL e Prisma, mais o frontend em React/Vite.

## Banco de dados local

1. Crie um banco PostgreSQL e copie `.env.example` para `.env`.
2. Ajuste `DATABASE_URL` com usuário, senha, host, porta e nome do banco.
3. Instale as dependências e aplique a migration inicial:

   ```bash
   npm install
   npm run db:migrate
   ```

4. Inicie a API em desenvolvimento:

   ```bash
   npm run dev
   ```

O comando `npm start` executa `prisma migrate deploy` antes de iniciar a API, para aplicar migrations pendentes no deploy.

## Prisma

- `npm run db:generate`: gera o Prisma Client.
- `npm run db:migrate`: cria/aplica migrations no banco de desenvolvimento.
- `npm run db:deploy`: aplica migrations já criadas, sem gerar uma nova.

Nunca envie `.env` ou credenciais de banco para o GitHub. Configure `DATABASE_URL` como variável de ambiente no serviço que hospeda a API.

## Publicar de graça

Uma opção para o portfólio é hospedar o PostgreSQL no Neon e a API como Express na Vercel. O frontend pode continuar no projeto Vercel que já existe.

1. Crie um projeto PostgreSQL no plano Free do Neon.
2. No Neon, copie a URL com pooler para `DATABASE_URL` e a URL direta para `DIRECT_URL`. Crie essas duas variáveis no `.env` local usando `.env.example` como modelo. Não envie o `.env` ao GitHub.
3. Aplique as migrations ao banco remoto:

   ```bash
   npm run db:deploy
   ```

4. Na Vercel, importe o mesmo repositório como um segundo projeto para a API. Deixe o Root Directory como `.` (raiz do repositório); o Express é exportado em `src/app.ts`.
5. No projeto da API na Vercel, configure `DATABASE_URL` e `DIRECT_URL` em Environment Variables. Use os mesmos valores copiados do Neon.
6. Depois do deploy, confira `https://URL-DA-API/health`; a resposta esperada é `{"status":"ok"}`.
7. No projeto Vercel do frontend, configure `VITE_API_URL` com a URL base da API, sem `/api` no final, e faça um novo deploy.

O plano gratuito do banco tem limites de armazenamento e uso. A API não salva o banco em arquivo local: os dados ficam no PostgreSQL do Neon.
