
import type { WorkloadData } from "./WorkloadForm";

export interface ModelPricing {
  provider: string;
  model: string;
  qualityTier: "budget" | "balanced" | "high";
  inputPrice: number;
  outputPrice: number;
  cachedInputPrice?: number;
  batchInputPrice?: number;
  batchOutputPrice?: number;
  source: string;
  unit: string;
  status: string;
  notes?: string;
}

export const MODEL_PRICING: Record<string, ModelPricing> = {
  "gpt-4o": {
    provider: "OpenAI",
    model: "GPT-4o",
    qualityTier: "high",
    inputPrice: 2.50,
    outputPrice: 10.00,
    cachedInputPrice: 1.25,
    batchInputPrice: 1.25,
    batchOutputPrice: 5.00,
    source: "https://developers.openai.com/api/docs/pricing",
    unit: "USD per 1M tokens",
    status: "Deprecated",
  },

  "gpt-4o-mini": {
    provider: "OpenAI",
    model: "GPT-4o mini",
    qualityTier: "budget",
    inputPrice: 0.15,
    outputPrice: 0.60,
    cachedInputPrice: 0.075,
    batchInputPrice: 0.075,
    batchOutputPrice: 0.30,
    source: "https://developers.openai.com/api/docs/pricing",
    unit: "USD per 1M tokens",
    status: "Deprecated",
  },

  "gpt-4.1": {
    provider: "OpenAI",
    model: "GPT-4.1",
    qualityTier: "high",
    inputPrice: 2.00,
    outputPrice: 8.00,
    cachedInputPrice: 0.50,
    batchInputPrice: 1.00,
    batchOutputPrice: 4.00,
    source: "https://developers.openai.com/api/docs/pricing",
    unit: "USD per 1M tokens",
    status: "Deprecated",
  },

  "gpt-5.4-mini": {
    provider: "OpenAI",
    model: "GPT-5.4 mini",
    qualityTier: "balanced",
    inputPrice: 0.75,
    outputPrice: 4.50,
    cachedInputPrice: 0.075,
    batchInputPrice: 0.375,
    batchOutputPrice: 2.25,
    source: "https://developers.openai.com/api/docs/pricing",
    unit: "USD per 1M tokens",
    status: "Active",
  },

  "gpt-5.2": {
    provider: "OpenAI",
    model: "GPT-5.2",
    qualityTier: "high",
    inputPrice: 1.75,
    outputPrice: 14.00,
    cachedInputPrice: 0.175,
    batchInputPrice: 0.875,
    batchOutputPrice: 7.00,
    source: "https://developers.openai.com/api/docs/pricing",
    unit: "USD per 1M tokens",
    status: "Active",
  },

  "claude-sonnet": {
    provider: "Anthropic",
    model: "Claude Sonnet 5.5",
    qualityTier: "high",
    inputPrice: 2.00,
    outputPrice: 10.00,
    cachedInputPrice: 0.10,
    batchInputPrice: 1.00,
    batchOutputPrice: 5.00,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    unit: "USD per 1M tokens",
    status: "Active",
  },

  "claude-haiku": {
    provider: "Anthropic",
    model: "Claude Haiku 5.5",
    qualityTier: "budget",
    inputPrice: 0.10,
    outputPrice: 0.50,
    cachedInputPrice: 0.01,
    batchInputPrice: 0.05,
    batchOutputPrice: 0.25,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    unit: "USD per 1M tokens",
    status: "Active",
    notes:
      "Base rates apply to prompts up to 100K tokens. Higher rates apply to longer prompts.",
  },
};

export interface CostResult {
  provider: string;
  model: string;
  inputTokenTotal: number;
  cachedInputTokenTotal: number;
  inputCost: number;
  cachedInputCost: number;
  outputTokenTotal: number;
  outputCost: number;
  batchInputCost: number;
  batchOutputCost: number;
  totalCost: number;
  pricingStatus: string;
  notes: string[];
}

export interface ModelComparison {
  modelId: string;
  model: string;
  provider: string;
  monthlyCost: number;
  monthlySavings: number;
  savingsPercent: number;
  isCheaper: boolean;
  pricingStatus: string;
  notes: string[];
    qualityTier: "budget" | "balanced" | "high";
}

export interface OptimizationBreakdown {
  baselineCost: number;
  batchSavings: number;
  cachingSavings: number;
  currentModelOptimizedCost: number;
  bestAlternativeModel: string | null;
  modelSwitchSavings: number;
  committedCapacitySavings: number;
  committedCapacityDiscountRate: number;
  costBeforeCommittedCapacity: number;
  finalOptimizedCost: number;
  totalMonthlySavings: number;
  annualSavings: number;
}

const COMMITTED_CAPACITY_DISCOUNT = 0.20;

const QUALITY_RANK = {
  budget: 1,
  balanced: 2,
  high: 3,
} as const;

function meetsQualityRequirement(
  modelTier: ModelPricing["qualityTier"],
  requiredQuality: string
): boolean {
  const requiredTier =
    requiredQuality === "High accuracy"
      ? "high"
      : requiredQuality === "Balanced"
        ? "balanced"
        : "budget";

  return (
    QUALITY_RANK[modelTier] >=
    QUALITY_RANK[requiredTier]
  );
}

function calculateCost(
  workload: WorkloadData,
  pricing: ModelPricing
): CostResult {
  const inputTokenTotal =
    workload.requests * workload.inputTokens;

  const outputTokenTotal =
    workload.requests * workload.outputTokens;

  const cacheShare = Math.min(
    100,
    Math.max(0, workload.cacheShare)
  );

  const batchShare = Math.min(
    100,
    Math.max(0, workload.batchShare)
  );

  const batchRatio = batchShare / 100;
  const realtimeRatio = 1 - batchRatio;

  const realtimeInputTokens =
    inputTokenTotal * realtimeRatio;

  const realtimeOutputTokens =
    outputTokenTotal * realtimeRatio;

  const batchInputTokens =
    inputTokenTotal * batchRatio;

  const batchOutputTokens =
    outputTokenTotal * batchRatio;

  // Cache applies only to real-time input tokens.
  const cachedInputTokenTotal =
    realtimeInputTokens * (cacheShare / 100);

  const uncachedInputTokens =
    realtimeInputTokens - cachedInputTokenTotal;

  const inputCost =
    (uncachedInputTokens / 1_000_000) *
    pricing.inputPrice;

  const cachedInputCost =
    (cachedInputTokenTotal / 1_000_000) *
    (pricing.cachedInputPrice ?? pricing.inputPrice);

  const outputCost =
    (realtimeOutputTokens / 1_000_000) *
    pricing.outputPrice;

  // Batch rates apply only to batch-eligible tokens.
  // Batch and caching discounts are not stacked.
  const batchInputCost =
    (batchInputTokens / 1_000_000) *
    (pricing.batchInputPrice ?? pricing.inputPrice);

  const batchOutputCost =
    (batchOutputTokens / 1_000_000) *
    (pricing.batchOutputPrice ?? pricing.outputPrice);

  const totalCost =
    inputCost +
    cachedInputCost +
    outputCost +
    batchInputCost +
    batchOutputCost;

  const notes: string[] = [];

  if (cacheShare > 0 && realtimeInputTokens > 0) {
    notes.push(
      pricing.cachedInputPrice !== undefined
        ? `${cacheShare}% of real-time input tokens are assumed to be cache hits. Actual cache hits depend on provider requirements.`
        : "Cached-input pricing is unavailable. Standard input pricing was used."
    );
  }

  if (batchShare > 0) {
    notes.push(
      pricing.batchInputPrice !== undefined &&
      pricing.batchOutputPrice !== undefined
        ? `${batchShare}% of requests are assumed to qualify for batch processing. Batch and caching discounts are not stacked.`
        : "Batch-specific pricing is unavailable. Standard rates were used for batch-eligible requests."
    );
  }

  return {
    provider: pricing.provider,
    model: pricing.model,
    inputTokenTotal,
    cachedInputTokenTotal,
    inputCost,
    cachedInputCost,
    outputTokenTotal,
    outputCost,
    batchInputCost,
    batchOutputCost,
    totalCost,
    pricingStatus: pricing.status,
    notes: [
      ...(pricing.notes ? [pricing.notes] : []),
      ...notes,
    ],
  };
}

export function calculateBaselineCost(
  workload: WorkloadData
): CostResult {
  const pricing = MODEL_PRICING[workload.model];

  if (!pricing) {
    throw new Error(
      `Pricing is not available for model: ${workload.model}`
    );
  }

  if (pricing.provider !== workload.provider) {
    throw new Error(
      "The selected model does not match the selected provider."
    );
  }

  return calculateCost(workload, pricing);
}

export function compareModelsByPrice(
  workload: WorkloadData
): ModelComparison[] {
  const baseline = calculateBaselineCost(workload);

  return Object.entries(MODEL_PRICING)
    .filter(([modelId, pricing]) => {
      return (
        modelId !== workload.model &&
        pricing.provider === workload.provider &&
        pricing.status === "Active" &&
        meetsQualityRequirement(
          pricing.qualityTier,
          workload.quality
        )
      );
    })
    .map(([modelId, pricing]) => {
      const result = calculateCost(workload, pricing);

      const monthlySavings =
        baseline.totalCost - result.totalCost;

      const savingsPercent =
        baseline.totalCost > 0
          ? (monthlySavings / baseline.totalCost) * 100
          : 0;

      return {
        modelId,
        model: result.model,
        provider: result.provider,
        monthlyCost: result.totalCost,
        monthlySavings,
        savingsPercent,
        isCheaper: monthlySavings > 0,
        pricingStatus: result.pricingStatus,
        notes: result.notes,
        qualityTier: pricing.qualityTier,
      };
    })
    .sort((a, b) => a.monthlyCost - b.monthlyCost);
}

export function calculateOptimizationBreakdown(
  workload: WorkloadData
): OptimizationBreakdown {
  // Stage 1: Baseline with no optimization.
  const baselineWorkload: WorkloadData = {
    ...workload,
    cacheShare: 0,
    batchShare: 0,
    committedCapacity: false,
  };

  const baselineCost =
    calculateBaselineCost(baselineWorkload).totalCost;

  // Stage 2: Apply batch pricing only.
  const batchOnlyWorkload: WorkloadData = {
    ...workload,
    cacheShare: 0,
    committedCapacity: false,
  };

  const batchOnlyCost =
    calculateBaselineCost(batchOnlyWorkload).totalCost;

  const batchSavings = Math.max(
    0,
    baselineCost - batchOnlyCost
  );

  // Stage 3: Apply caching to real-time input.
  const currentModelOptimizedCost =
    calculateBaselineCost(workload).totalCost;

  const cachingSavings = Math.max(
    0,
    batchOnlyCost - currentModelOptimizedCost
  );

  // Stage 4: Compare alternative models meeting quality.
  const comparisons = compareModelsByPrice(workload);

  const bestAlternative = comparisons.find(
    (item) => item.monthlySavings > 0
  );

  const modelSwitchSavings = bestAlternative
    ? bestAlternative.monthlySavings
    : 0;

  const costBeforeCommittedCapacity = Math.max(
    0,
    currentModelOptimizedCost - modelSwitchSavings
  );

  // Stage 5: Apply the optional commitment discount last.
  const committedCapacitySavings =
    workload.committedCapacity
      ? costBeforeCommittedCapacity *
        COMMITTED_CAPACITY_DISCOUNT
      : 0;

  const finalOptimizedCost = Math.max(
    0,
    costBeforeCommittedCapacity -
      committedCapacitySavings
  );

  const totalMonthlySavings = Math.max(
    0,
    baselineCost - finalOptimizedCost
  );

  return {
    baselineCost,
    batchSavings,
    cachingSavings,
    currentModelOptimizedCost,
    bestAlternativeModel:
      bestAlternative?.model ?? null,
    modelSwitchSavings,
    committedCapacitySavings,
    committedCapacityDiscountRate:
      COMMITTED_CAPACITY_DISCOUNT,
    costBeforeCommittedCapacity,
    finalOptimizedCost,
    totalMonthlySavings,
    annualSavings: totalMonthlySavings * 12,
  };
}

export function formatUSD(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
