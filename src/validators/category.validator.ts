import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().trim().min(1).max(100),
  defaultPrice: z.number().min(0).optional().default(0),
  description: z.string().trim().max(500).optional().default(''),
  isActive: z.boolean().optional().default(true),
});

export const updateCategorySchema = createCategorySchema.partial();
