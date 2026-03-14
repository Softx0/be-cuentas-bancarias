import { Request, Response } from 'express';
import { PrismaClient } from '../../node_modules/@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { createTaskSchema, updateTaskSchema, querySchema } from '../validators/task.validator';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

export class TaskController {
  // GET /tasks
  static async getAll(req: Request, res: Response) {
    try {
      const { error, value } = querySchema.validate(req.query);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const { page, limit, status } = value;
      const skip = (page - 1) * limit;

      const where = status ? { status } : {};

      const [tasks, total] = await Promise.all([
        prisma.task.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.task.count({ where }),
      ]);

      res.json({
        data: tasks,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // GET /tasks/:id
  static async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const taskId = Array.isArray(id) ? id[0] : id;

      const task = await prisma.task.findUnique({
        where: { id: taskId },
      });

      if (!task) {
        return res.status(404).json({ error: 'Task not found' });
      }

      res.json({ data: task });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // POST /tasks
  static async create(req: Request, res: Response) {
    try {
      const { error, value } = createTaskSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const task = await prisma.task.create({
        data: value,
      });

      res.status(201).json({ data: task });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // PUT /tasks/:id
  static async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const taskId = Array.isArray(id) ? id[0] : id;
      const { error, value } = updateTaskSchema.validate(req.body);
      
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const task = await prisma.task.update({
        where: { id: taskId },
        data: value,
      });

      res.json({ data: task });
    } catch (error: any) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Task not found' });
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  }


  // PATCH /tasks/:id
  static async partialUpdate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const taskId = Array.isArray(id) ? id[0] : id;
      const { error, value } = updateTaskSchema.validate(req.body);
      
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const task = await prisma.task.update({
        where: { id: taskId },
        data: value,
      });

      res.json({ data: task });
    } catch (error: any) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Task not found' });
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // DELETE /tasks/:id
  static async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const taskId = Array.isArray(id) ? id[0] : id;

      await prisma.task.delete({
        where: { id: taskId },
      });

      res.status(204).send();
    } catch (error: any) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Task not found' });
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}