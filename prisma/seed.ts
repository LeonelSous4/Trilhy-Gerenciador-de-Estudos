import "dotenv/config";
import { PrismaClient, StudyStatus, StudyType } from "@prisma/client";

const prisma = new PrismaClient();

function buildSessionTimestamps(daysAgo: number, hour: number, minute: number, durationSeconds: number) {
  const createdAt = new Date();
  createdAt.setDate(createdAt.getDate() - daysAgo);
  createdAt.setHours(hour, minute, 0, 0);

  const finishedAt = new Date(createdAt.getTime() + durationSeconds * 1000);
  return { createdAt, finishedAt };
}

async function main() {
  const shouldReset = process.argv.includes("--reset");
  const demoCollection = await prisma.collection.findFirst({
    where: { name: "Demonstração — Desenvolvimento Full-Stack" },
  });

  if (demoCollection && !shouldReset) {
    console.log(
      "Os dados de demonstração já existem. Nenhuma alteração feita. (Use \"npm run db:seed -- --reset\" para recriar todos os dados.)"
    );
    return;
  }

  if (shouldReset) {
    await prisma.studySession.deleteMany();
    await prisma.topic.deleteMany();
    await prisma.notebook.deleteMany();
    await prisma.collection.deleteMany();
  }

  // 1. Coleções
  const fullStack = await prisma.collection.create({
    data: { name: "Demonstração — Desenvolvimento Full-Stack" },
  });
  const bancoCloud = await prisma.collection.create({
    data: { name: "Demonstração — Banco de Dados & Cloud" },
  });
  const cienciaComp = await prisma.collection.create({
    data: { name: "Demonstração — Ciência da Computação" },
  });

  // 2. Cadernos
  const reactTs = await prisma.notebook.create({
    data: { name: "React & TypeScript", collection_id: fullStack.id },
  });
  const nodeExpress = await prisma.notebook.create({
    data: { name: "Node.js & Express", collection_id: fullStack.id },
  });
  const postgresPrisma = await prisma.notebook.create({
    data: { name: "PostgreSQL & Prisma", collection_id: bancoCloud.id },
  });
  const deployNuvem = await prisma.notebook.create({
    data: { name: "Deploy na Nuvem", collection_id: bancoCloud.id },
  });
  const algoritmos = await prisma.notebook.create({
    data: { name: "Estruturas de Dados", collection_id: cienciaComp.id },
  });
  const arquitetura = await prisma.notebook.create({
    data: { name: "Arquitetura de Software", collection_id: cienciaComp.id },
  });

  // 3. Tópicos (mistura de concluídos e pendentes, com resumos)
  await prisma.topic.createMany({
    data: [
      {
        notebook_id: reactTs.id,
        name: "Hooks essenciais (useState, useEffect, useRef)",
        content:
          "useState controla estado local; useEffect sincroniza efeitos externos com o ciclo de renderização; useRef guarda referências mutáveis e nós do DOM sem causar re-render.",
        is_completed: true,
      },
      {
        notebook_id: reactTs.id,
        name: "Componentização e tipagem de Props com TypeScript",
        content:
          "Definir interfaces explícitas para props e eventos (ex: FormEvent<HTMLFormElement>) garante autocomplete e evita erros em runtime.",
        is_completed: true,
      },
      {
        notebook_id: reactTs.id,
        name: "Atualização otimista na interface",
        content:
          "Atualizar o estado visual imediatamente antes da resposta da API e reverter no catch melhora a sensação de velocidade para o usuário.",
        is_completed: false,
      },
      {
        notebook_id: nodeExpress.id,
        name: "Rotas, Controllers e Middlewares no Express",
        content:
          "Separar rotas da lógica dos controllers e centralizar o tratamento de erros em um middleware final mantém a API limpa e previsível.",
        is_completed: true,
      },
      {
        notebook_id: nodeExpress.id,
        name: "Validação de payloads com Zod",
        content:
          "Validar request.body com schemas Zod antes de acessar o banco evita dados inválidos e padroniza respostas HTTP 400.",
        is_completed: true,
      },
      {
        notebook_id: nodeExpress.id,
        name: "Testes automatizados de endpoints REST",
        content:
          "Testar status HTTP, validações e regras de negócio usando node:test e mocks do Prisma.",
        is_completed: false,
      },
      {
        notebook_id: postgresPrisma.id,
        name: "Modelagem relacional 1:N e ON DELETE CASCADE",
        content:
          "Cada coleção possui vários cadernos, e cada caderno possui tópicos e sessões com exclusão em cascata para manter integridade.",
        is_completed: true,
      },
      {
        notebook_id: postgresPrisma.id,
        name: "Pooler vs. Direct URL (Neon + Prisma)",
        content:
          "DATABASE_URL usa o host -pooler para consultas rápidas da API em runtime; DIRECT_URL usa conexão direta para prisma migrate deploy.",
        is_completed: true,
      },
      {
        notebook_id: postgresPrisma.id,
        name: "Índices e otimização de queries",
        content:
          "Criar índices nas chaves estrangeiras (collection_id, notebook_id) acelera filtros e joins.",
        is_completed: false,
      },
      {
        notebook_id: deployNuvem.id,
        name: "Deploy do Frontend na Vercel com VITE_API_URL",
        content:
          "Variáveis VITE_* são injetadas durante o build; após alterar na Vercel é necessário fazer redeploy.",
        is_completed: true,
      },
      {
        notebook_id: deployNuvem.id,
        name: "Deploy da API Node na Render com Prisma Migrate",
        content:
          "Build com npm install (dispara postinstall prisma generate) e start com prisma migrate deploy && tsx src/server.ts.",
        is_completed: false,
      },
      {
        notebook_id: algoritmos.id,
        name: "Complexidade Big-O e busca binária",
        content:
          "Comparação entre O(1), O(log n), O(n) e O(n log n) aplicada a coleções ordenadas.",
        is_completed: true,
      },
      {
        notebook_id: algoritmos.id,
        name: "Árvores, grafos e travessias (BFS / DFS)",
        content:
          "Revisar fila para BFS (menor caminho em grafo não ponderado) e pilha/recursão para DFS.",
        is_completed: false,
      },
      {
        notebook_id: arquitetura.id,
        name: "Separação de camadas e Design Tokens CSS",
        content:
          "Uso de variáveis CSS semânticas (--surface, --ink, --brand) para alternar tema claro e escuro sem duplicar componentes.",
        is_completed: true,
      },
      {
        notebook_id: arquitetura.id,
        name: "Autenticação JWT e controle de acesso",
        content:
          "Próximo passo planejado para suportar múltiplos usuários na plataforma.",
        is_completed: false,
      },
    ],
  });

  // 4. Sessões de estudo distribuídas ao longo de hoje, semana e últimos 24 dias
  const sessionPlan: Array<{
    notebookId: number;
    type: StudyType;
    daysAgo: number;
    hour: number;
    minute: number;
    durationSeconds: number;
  }> = [
    // Hoje (total = 1h 45m)
    { notebookId: reactTs.id, type: StudyType.teoria, daysAgo: 0, hour: 9, minute: 30, durationSeconds: 2700 },
    { notebookId: postgresPrisma.id, type: StudyType.questoes, daysAgo: 0, hour: 14, minute: 15, durationSeconds: 2100 },
    { notebookId: nodeExpress.id, type: StudyType.revisao, daysAgo: 0, hour: 16, minute: 40, durationSeconds: 1500 },

    // Sequência ativa dos últimos 9 dias anteriores (garantindo 10 dias seguidos de streak)
    { notebookId: nodeExpress.id, type: StudyType.teoria, daysAgo: 1, hour: 10, minute: 0, durationSeconds: 4200 },
    { notebookId: postgresPrisma.id, type: StudyType.questoes, daysAgo: 1, hour: 19, minute: 0, durationSeconds: 3000 },

    { notebookId: reactTs.id, type: StudyType.teoria, daysAgo: 2, hour: 8, minute: 45, durationSeconds: 5400 },
    { notebookId: algoritmos.id, type: StudyType.questoes, daysAgo: 2, hour: 15, minute: 30, durationSeconds: 3600 },

    { notebookId: deployNuvem.id, type: StudyType.teoria, daysAgo: 3, hour: 11, minute: 0, durationSeconds: 3900 },
    { notebookId: arquitetura.id, type: StudyType.revisao, daysAgo: 3, hour: 18, minute: 20, durationSeconds: 2400 },

    { notebookId: postgresPrisma.id, type: StudyType.teoria, daysAgo: 4, hour: 9, minute: 15, durationSeconds: 6000 },
    { notebookId: reactTs.id, type: StudyType.questoes, daysAgo: 4, hour: 16, minute: 0, durationSeconds: 4800 },
    { notebookId: nodeExpress.id, type: StudyType.revisao, daysAgo: 4, hour: 20, minute: 10, durationSeconds: 2700 },

    { notebookId: algoritmos.id, type: StudyType.questoes, daysAgo: 5, hour: 14, minute: 0, durationSeconds: 4500 },
    { notebookId: arquitetura.id, type: StudyType.teoria, daysAgo: 6, hour: 10, minute: 30, durationSeconds: 3600 },
    { notebookId: reactTs.id, type: StudyType.revisao, daysAgo: 7, hour: 17, minute: 0, durationSeconds: 3300 },
    { notebookId: nodeExpress.id, type: StudyType.teoria, daysAgo: 8, hour: 9, minute: 0, durationSeconds: 5100 },
    { notebookId: postgresPrisma.id, type: StudyType.questoes, daysAgo: 9, hour: 19, minute: 30, durationSeconds: 3000 },

    // Dias extras nos últimos 30 dias para o gráfico Evolução do Mês e Calendário
    { notebookId: algoritmos.id, type: StudyType.teoria, daysAgo: 11, hour: 10, minute: 0, durationSeconds: 4800 },
    { notebookId: reactTs.id, type: StudyType.questoes, daysAgo: 12, hour: 15, minute: 0, durationSeconds: 3900 },
    { notebookId: deployNuvem.id, type: StudyType.revisao, daysAgo: 14, hour: 18, minute: 0, durationSeconds: 2700 },
    { notebookId: nodeExpress.id, type: StudyType.teoria, daysAgo: 16, hour: 9, minute: 45, durationSeconds: 5400 },
    { notebookId: postgresPrisma.id, type: StudyType.questoes, daysAgo: 18, hour: 14, minute: 20, durationSeconds: 4200 },
    { notebookId: arquitetura.id, type: StudyType.teoria, daysAgo: 21, hour: 11, minute: 10, durationSeconds: 3600 },
    { notebookId: reactTs.id, type: StudyType.revisao, daysAgo: 24, hour: 16, minute: 30, durationSeconds: 3000 },
  ];

  await prisma.studySession.createMany({
    data: sessionPlan.map((session) => {
      const { createdAt, finishedAt } = buildSessionTimestamps(
        session.daysAgo,
        session.hour,
        session.minute,
        session.durationSeconds
      );
      return {
        notebook_id: session.notebookId,
        type: session.type,
        status: StudyStatus.finished,
        duration_seconds: session.durationSeconds,
        active_since: null,
        finished_at: finishedAt,
        created_at: createdAt,
      };
    }),
  });

  console.log("Dados de demonstração criados com sucesso! (3 coleções, 6 cadernos, 15 tópicos, 24 sessões)");
}

main()
  .catch((error) => {
    console.error("Erro ao popular o banco:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
