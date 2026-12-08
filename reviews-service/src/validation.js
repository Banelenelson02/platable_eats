import { z } from 'zod';
export const reviewInput = z.object({
  displayName: z.string().trim().min(2).max(40),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5).max(500),
}).strict();
