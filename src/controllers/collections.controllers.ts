import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "@/database/prisma";
import { AppError } from "@/utils/AppError";

class CollectionsController {
  async create(request: Request, response: Response, next: NextFunction) {
    try {
      const bodySchema = z.object({
        name: z.string().trim().min(1, "O nome da coleção é obrigatório!"),
      });
      const { name } = bodySchema.parse(request.body);
      await prisma.collection.create({ data: { name } });
      return response.status(201).json({ message: "ok", name });
    } catch (error) {
      next(error);
    }
  }

  async index(_request: Request, response: Response, next: NextFunction) {
    try {
      const collections = await prisma.collection.findMany();
      return response.status(200).json({ collections });
    } catch (error) {
      next(error);
    }
  }

  async show(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const collection = await prisma.collection.findUnique({ where: { id } });
      if (!collection) throw new AppError("Coleção não encontrada.", 404);
      return response.status(200).json({ collection });
    } catch (error) {
      next(error);
    }
  }

  async update(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const bodySchema = z.object({
        name: z.string().trim().min(1, "O nome da coleção é obrigatório!"),
      });
      const { name } = bodySchema.parse(request.body);
      const collection = await prisma.collection.findUnique({ where: { id } });
      if (!collection) throw new AppError("Coleção não encontrada.", 404);
      await prisma.collection.update({ where: { id }, data: { name } });
      return response.status(200).json({ message: "Coleção atualizada com sucesso!" });
    } catch (error) {
      next(error);
    }
  }

  async delete(request: Request, response: Response, next: NextFunction) {
    try {
      const id = Number(request.params.id);
      const collection = await prisma.collection.findUnique({ where: { id } });
      if (!collection) throw new AppError("Coleção não encontrada.", 404);
      await prisma.collection.delete({ where: { id } });
      return response.status(200).json({ message: "Coleção deletada com sucesso!" });
    } catch (error) {
      next(error);
    }
  }
}

export { CollectionsController };
