import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "@/database/prisma";
import { AppError } from "@/utils/AppError";

class TopicsController {
  async create(request: Request, response: Response, next: NextFunction) {
    try {
      const bodySchema = z.object({
        name: z.string().trim().min(1, "O nome do tópico é obrigatório!"),
        notebook_id: z.number().int().positive("O ID do caderno é obrigatório!"),
        content: z.string().optional(),
      });
      const { name, notebook_id, content } = bodySchema.parse(request.body);
      const notebook = await prisma.notebook.findUnique({ where: { id: notebook_id } });
      if (!notebook) throw new AppError("Caderno não encontrado!", 404);
      await prisma.topic.create({ data: { name, notebook_id, content: content || null } });
      return response.status(201).json({ message: "Tópico criado com sucesso!" });
    } catch (error) {
      next(error);
    }
  }

  async index(request: Request, response: Response, next: NextFunction) {
    try {
      const rawNotebookId = request.query.notebook_id;
      const notebook_id = rawNotebookId ? Number(rawNotebookId) : undefined;
      const topics = await prisma.topic.findMany({
        where: notebook_id ? { notebook_id } : undefined,
        orderBy: notebook_id ? { created_at: "desc" } : undefined,
        include: { notebook: { select: { name: true } } },
      });
      return response.json(topics.map(({ notebook, ...topic }) => ({
        ...topic,
        notebook_name: notebook.name,
      })));
    } catch (error) {
      next(error);
    }
  }

  async show(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const topic = await prisma.topic.findUnique({
        where: { id },
        include: { notebook: { select: { name: true } } },
      });
      if (!topic) throw new AppError("Tópico não encontrado!", 404);
      const { notebook, ...topicData } = topic;
      return response.json({ ...topicData, notebook_name: notebook.name });
    } catch (error) {
      next(error);
    }
  }

  async update(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const bodySchema = z.object({
        name: z.string().trim().min(1, "O nome do tópico é obrigatório!"),
        content: z.string().optional(),
      });
      const { name, content } = bodySchema.parse(request.body);
      const topic = await prisma.topic.findUnique({ where: { id } });
      if (!topic) throw new AppError("Tópico não encontrado!", 404);
      await prisma.topic.update({
        where: { id },
        data: { name, content: content !== undefined ? content : topic.content },
      });
      return response.json({ message: "Tópico atualizado com sucesso!" });
    } catch (error) {
      next(error);
    }
  }

  async delete(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const topic = await prisma.topic.findUnique({ where: { id } });
      if (!topic) throw new AppError("Tópico não encontrado!", 404);
      await prisma.topic.delete({ where: { id } });
      return response.json({ message: "Tópico deletado com sucesso!" });
    } catch (error) {
      next(error);
    }
  }

  async toggle(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const topic = await prisma.topic.findUnique({ where: { id } });
      if (!topic) throw new AppError("Tópico não encontrado!", 404);
      const is_completed = !topic.is_completed;
      await prisma.topic.update({ where: { id }, data: { is_completed } });
      return response.json({
        message: is_completed ? "Tópico concluído! Parabéns!" : "Tópico desmarcado como pendente.",
        is_completed,
      });
    } catch (error) {
      next(error);
    }
  }
}

export { TopicsController };
