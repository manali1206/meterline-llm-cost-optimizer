
import { z } from "zod";

// Validate the user's description
export const descriptionSchema = z.object({
  description: z.string().trim().min(20).max(3000),
});

// Validate the AI-generated workload
export const workloadSchema = z.object({
  provider: z.string().nullable(),
  model: z.string().nullable(),
  requests: z.number().nullable(),
  inputTokens: z.number().nullable(),
  outputTokens: z.number().nullable(),
  taskType: z.string().nullable(),
  quality: z.enum(["Budget", "Balanced", "High"]).nullable(),
  cacheShare: z.number().nullable(),
  batchShare: z.number().nullable(),
});
