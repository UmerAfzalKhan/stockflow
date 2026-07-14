
import { z } from 'zod';

export const adjustStockSchema = z.object({
  delta: z.number().int().refine(val => val !== 0, 'Delta must be a non-zero integer'),
  reason: z.string().min(3, 'Reason must be at least 3 characters').max(200, 'Reason must not exceed 200 characters'),
});

export type AdjustStockInput = z.infer<typeof adjustStockSchema>;