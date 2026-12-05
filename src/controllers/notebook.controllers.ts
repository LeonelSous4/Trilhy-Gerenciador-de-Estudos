import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "@/database/prisma";
import { AppError } from "@/utils/AppError";

class NotebookController {
  async create(request: Request, response: Response, next: NextFunction) {
    try {
      const bodySchema = z.object({
        name: z.string().trim().min(1, "O nome do notebook é obrigatório!"),
        collection_id: z.number().int().positive("O ID da coleção é obrigatório!"),
      });
      const { name, collection_id } = bodySchema.parse(request.body);
      const collection = await prisma.collection.findUnique({ where: { id: collection_id } });
      if (!collection) throw new AppError("Coleção não encontrada!", 404);
      await prisma.notebook.create({ data: { name, collection_id } });
      return response.status(201).json({ message: "ok", name });
    } catch (error) {
      next(error);
    }
  }

  async index(request: Request, response: Response, next: NextFunction) {
    try {
      const rawCollectionId = request.query.collection_id;
      const collection_id = rawCollectionId ? Number(rawCollectionId) : undefined;
      const notebooks = await prisma.notebook.findMany({
        where: collection_id ? { collection_id } : undefined,
        include: { collection: { select: { name: true } } },
      });
      return response.json(notebooks.map(({ collection, ...notebook }) => ({
        ...notebook,
        collection_name: collection.name,
      })));
    } catch (error) {
      next(error);
    }
  }

  async show(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const notebook = await prisma.notebook.findUnique({
        where: { id },
        include: { collection: { select: { name: true } } },
      });
      if (!notebook) throw new AppError("Notebook não encontrado.", 404);
      const { collection, ...notebookData } = notebook;
      return response.status(200).json({ notebook: { ...notebookData, collection_name: collection.name } });
    } catch (error) {
      next(error);
    }
  }

  async update(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const bodySchema = z.object({
        name: z.string().trim().min(1, "O nome do notebook é obrigatório!"),
      });
      const { name } = bodySchema.parse(request.body);
      const notebook = await prisma.notebook.findUnique({ where: { id } });
      if (!notebook) throw new AppError("Notebook não encontrado.", 404);
      await prisma.notebook.update({ where: { id }, data: { name } });
      return response.status(200).json({ message: "Notebook atualizado com sucesso!" });
    } catch (error) {
      next(error);
    }
  }

  async delete(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const notebook = await prisma.notebook.findUnique({ where: { id } });
      if (!notebook) throw new AppError("Notebook não encontrado.", 404);
      await prisma.notebook.delete({ where: { id } });
      return response.status(200).json({ message: "Notebook deletado com sucesso!" });
    } catch (error) {
      next(error);
    }
  }
}

export { NotebookController };
