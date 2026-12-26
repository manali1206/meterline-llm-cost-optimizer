
import { describe, it, expect } from "vitest";

import type { WorkloadData } from "./WorkloadForm";

import {
  calculateBaselineCost,
  compareModelsByPrice,
  calculateOptimizationBreakdown,
} from "./costEngine";

// Default test workload. Individual tests can override these values.
const makeWorkload = (
  overrides: Partial<WorkloadData> = {}
): WorkloadData => ({
  provider: "OpenAI",
  model: "gpt-5.4-mini",
  requests: 1,
  inputTokens: 1_000_000,
  outputTokens: 1_000_000,
  taskType: "Customer support",
  quality: "Balanced",
  cacheShare: 0,
  batchShare: 0,
  committedCapacity: false,
  ...overrides,
});

describe("Meterline Cost Engine", () => {
  // TEST 1: Standard baseline cost calculation
  it("calculates the baseline monthly cost correctly", () => {
    const workload = makeWorkload();

    const result = calculateBaselineCost(workload);

    // GPT-5.4 mini: $0.75 input + $4.50 output
    expect(result.totalCost).toBeCloseTo(5.25, 5);
    expect(result.inputCost).toBeCloseTo(0.75, 5);
    expect(result.outputCost).toBeCloseTo(4.50, 5);
  });

 // TEST 2: Cached input pricing
it("calculates cached input token costs correctly", () => {
  const workload = makeWorkload({
    inputTokens: 1_000_000,
    outputTokens: 0,
    cacheShare: 50,
  });

  const result = calculateBaselineCost(workload);

  expect(result.cachedInputTokenTotal).toBe(500_000);
  expect(result.inputCost).toBeCloseTo(0.375, 5);
  expect(result.cachedInputCost).toBeCloseTo(0.0375, 5);
  expect(result.totalCost).toBeCloseTo(0.4125, 5);
});
  // TEST 3: Batch and caching must not overlap
  it("does not apply caching discounts to batch tokens", () => {
    const workload = makeWorkload({
      inputTokens: 1_000_000,
      outputTokens: 1_000_000,
      cacheShare: 100,
      batchShare: 100,
    });

    const result = calculateBaselineCost(workload);

    expect(result.cachedInputTokenTotal).toBe(0);
    expect(result.inputCost).toBe(0);
    expect(result.cachedInputCost).toBe(0);

    expect(result.batchInputCost).toBeCloseTo(0.375, 5);
    expect(result.batchOutputCost).toBeCloseTo(2.25, 5);
    expect(result.totalCost).toBeCloseTo(2.625, 5);
  });

  // TEST 4: Percentage limits
  it("keeps cache and batch percentages within valid limits", () => {
    const workload = makeWorkload({
      inputTokens: 1_000_000,
      outputTokens: 0,
      cacheShare: 150,
      batchShare: -20,
    });

    const result = calculateBaselineCost(workload);

    // Cache is capped at 100%; negative batch share becomes 0%.
    expect(result.cachedInputTokenTotal).toBe(1_000_000);
    expect(result.totalCost).toBeCloseTo(0.075, 5);
  });

  // TEST 5: Invalid model
  it("throws an error when model pricing is unavailable", () => {
    const workload = makeWorkload({
      model: "unknown-model",
    });

    expect(() => calculateBaselineCost(workload)).toThrow(
      "Pricing is not available for model: unknown-model"
    );
  });

  // TEST 6: Provider and model mismatch
  it("throws an error when provider does not match the model", () => {
    const workload = makeWorkload({
      provider: "Anthropic",
      model: "gpt-5.4-mini",
    });

    expect(() => calculateBaselineCost(workload)).toThrow(
      "The selected model does not match the selected provider."
    );
  });

  // TEST 7: Quality-based model filtering
  it("recommends only models that meet the requested quality tier", () => {
    const workload = makeWorkload({
      model: "gpt-4o",
      quality: "High accuracy",
    });

    const results = compareModelsByPrice(workload);

    expect(results.length).toBeGreaterThan(0);

    for (const item of results) {
      expect(item.qualityTier).toBe("high");
    }

    expect(
      results.some((item) => item.model === "GPT-5.4 mini")
    ).toBe(false);
  });

  // TEST 8: Cheaper model recommendations
  it("identifies cheaper active alternatives", () => {
    const workload = makeWorkload({
      model: "gpt-4o",
      quality: "Balanced",
      cacheShare: 0,
      batchShare: 0,
    });

    const results = compareModelsByPrice(workload);

    const cheaperModels = results.filter(
      (item) => item.isCheaper
    );

    expect(cheaperModels.length).toBeGreaterThan(0);

    expect(cheaperModels[0].model).toBe("GPT-5.4 mini");

    expect(cheaperModels[0].monthlySavings).toBeGreaterThan(0);
  });

  // TEST 9: Optimization savings and no double-counting
  it("calculates optimization savings without double-counting discounts", () => {
    const workload = makeWorkload({
      model: "gpt-4o",
      quality: "Balanced",
      cacheShare: 50,
      batchShare: 50,
      committedCapacity: false,
    });

    const result = calculateOptimizationBreakdown(workload);

    expect(result.baselineCost).toBeCloseTo(12.5, 5);

    expect(result.batchSavings).toBeCloseTo(3.125, 5);

    expect(result.cachingSavings).toBeCloseTo(0.3125, 5);

    expect(result.currentModelOptimizedCost).toBeCloseTo(
      9.0625,
      5
    );

    expect(result.finalOptimizedCost).toBeCloseTo(
      3.76875,
      5
    );

    expect(result.totalMonthlySavings).toBeCloseTo(
      8.73125,
      5
    );

    expect(result.annualSavings).toBeCloseTo(
      8.73125 * 12,
      5
    );
  });

  // TEST 10: Commitment discount is applied last
  it("applies the commitment discount after other optimizations", () => {
    const workload = makeWorkload({
      model: "gpt-4o",
      quality: "Balanced",
      cacheShare: 50,
      batchShare: 50,
      committedCapacity: true,
    });

    const result = calculateOptimizationBreakdown(workload);

    expect(result.committedCapacityDiscountRate).toBe(0.20);

    expect(result.committedCapacitySavings).toBeCloseTo(
      result.costBeforeCommittedCapacity * 0.20,
      5
    );

    expect(result.finalOptimizedCost).toBeCloseTo(
      result.costBeforeCommittedCapacity * 0.80,
      5
    );
  });
});
