
import { describe, it, expect } from "vitest";
import {
  descriptionSchema,
  workloadSchema,
} from "./validation.js";

describe("Meterline AI Validation", () => {

  // TEST 1: Reject invalid descriptions
  it("rejects descriptions shorter than 20 characters", () => {
    const result = descriptionSchema.safeParse({
      description: "Build an AI app",
    });

    expect(result.success).toBe(false);
  });

  // TEST 2: Accept valid descriptions
  it("accepts valid workload descriptions", () => {
    const result = descriptionSchema.safeParse({
      description:
        "I need 10000 monthly customer support requests using OpenAI.",
    });

    expect(result.success).toBe(true);
  });

  // TEST 3: Accept valid AI-generated workload
  it("accepts a correctly structured AI workload", () => {
    const workload = {
      provider: "OpenAI",
      model: "gpt-4o",
      requests: 10000,
      inputTokens: 1000,
      outputTokens: 500,
      taskType: "Customer support",
      quality: "Balanced",
      cacheShare: 40,
      batchShare: 20,
    };

    const result = workloadSchema.safeParse(workload);

    expect(result.success).toBe(true);
  });

  // TEST 4: Reject invalid AI-generated workload
  it("rejects an invalid AI-generated workload", () => {
    const workload = {
      provider: "OpenAI",
      model: "gpt-4o",
      requests: 10000,
      inputTokens: 1000,
      outputTokens: 500,
      taskType: "Customer support",
      quality: "Excellent",
      cacheShare: 40,
      batchShare: 20,
    };

    const result = workloadSchema.safeParse(workload);

    expect(result.success).toBe(false);
  });
});
