import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "@/database/prisma";
import { AppError } from "@/utils/AppError";

export class StudySessionController {
  async create(request: Request, response: Response, next: NextFunction) {
    try {
      const bodySchema = z.object({
        notebook_id: z.number().int().positive(),
        type: z.enum(["teoria", "questoes", "revisao"]),
      });
      const { notebook_id, type } = bodySchema.parse(request.body);
      const notebook = await prisma.notebook.findUnique({ where: { id: notebook_id } });
      if (!notebook) throw new AppError("Caderno não encontrado!", 404);
      const session = await prisma.studySession.create({
        data: { notebook_id, type, active_since: new Date() },
      });
      return response.status(201).json({ message: "Cronômetro iniciado!", id: session.id });
    } catch (error) {
      next(error);
    }
  }

  async index(request: Request, response: Response, next: NextFunction) {
    try {
      const rawNotebookId = request.query.notebook_id;
      const notebook_id = rawNotebookId ? Number(rawNotebookId) : undefined;
      const sessions = await prisma.studySession.findMany({
        where: notebook_id ? { notebook_id } : undefined,
        orderBy: notebook_id ? { created_at: "desc" } : undefined,
        include: { notebook: { select: { name: true } } },
      });
      return response.json(sessions.map(({ notebook, ...session }) => ({
        ...session,
        notebook_name: notebook.name,
      })));
    } catch (error) {
      next(error);
    }
  }

  async show(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const session = await prisma.studySession.findUnique({
        where: { id },
        include: { notebook: { select: { name: true } } },
      });
      if (!session) throw new AppError("Sessão não encontrada.", 404);
      const { notebook, ...sessionData } = session;
      return response.json([{ ...sessionData, notebook_name: notebook.name }]);
    } catch (error) {
      next(error);
    }
  }

  async pause(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const session = await prisma.studySession.findUnique({ where: { id } });
      if (!session) throw new AppError("sessão nao existe!", 404);
      if (session.status !== "active") throw new AppError("sessão nao esta ativa para ser pausada!", 400);
      if (!session.active_since) throw new AppError("sessão nao tem tempo de inicio!", 400);
      const elapsedSeconds = Math.floor((Date.now() - session.active_since.getTime()) / 1000);
      const time = session.duration_seconds + elapsedSeconds;
      await prisma.studySession.update({
        where: { id },
        data: { duration_seconds: time, status: "paused", active_since: null },
      });
      return response.json({ message: "Cronômetro pausado!", time });
    } catch (error) {
      next(error);
    }
  }

  async resume(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const session = await prisma.studySession.findUnique({ where: { id } });
      if (!session) throw new AppError("sessão nao existe!", 404);
      if (session.status !== "paused") throw new AppError("sessão nao esta pausada para ser retomada!", 400);
      await prisma.studySession.update({
        where: { id },
        data: { status: "active", active_since: new Date() },
      });
      return response.json({ message: "Cronômetro retomado!" });
    } catch (error) {
      next(error);
    }
  }

  async finish(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const session = await prisma.studySession.findUnique({ where: { id } });
      if (!session) throw new AppError("Sessão não existe!", 404);
      if (session.status === "finished") throw new AppError("Essa sessão já foi finalizada!", 400);
      const elapsedSeconds = session.status === "active" && session.active_since
        ? Math.floor((Date.now() - session.active_since.getTime()) / 1000)
        : 0;
      const duration_seconds = session.duration_seconds + elapsedSeconds;
      await prisma.studySession.update({
        where: { id },
        data: {
          duration_seconds,
          status: "finished",
          active_since: null,
          finished_at: new Date(),
        },
      });
      return response.json({ message: "Cronômetro finalizado!", duration_seconds });
    } catch (error) {
      next(error);
    }
  }

  async delete(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const session = await prisma.studySession.findUnique({ where: { id } });
      if (!session) throw new AppError("Sessão não encontrada!", 404);
      await prisma.studySession.delete({ where: { id } });
      return response.status(200).json({ message: "sessão deletada com sucesso" });
    } catch (error) {
      next(error);
    }
  }

  async today(_request: Request, response: Response, next: NextFunction) {
    try {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      const sessions = await prisma.studySession.findMany({
        where: { created_at: { gte: start, lt: end } },
      });
      const summary = { teoria: 0, questoes: 0, revisao: 0, total: 0 };
      for (const session of sessions) {
        summary[session.type] += session.duration_seconds;
        summary.total += session.duration_seconds;
      }
      return response.json(summary);
    } catch (error) {
      next(error);
    }
  }
}
