
import type { WorkloadData } from "./WorkloadForm";

export interface ModelPricing {
  provider: string;
  model: string;
  inputPrice: number;
  outputPrice: number;
  source: string;
  unit: string;
  status: string;
  notes?: string;
}

// USD per 1 million tokens.
// Dated pricing snapshot: December 21, 2026.
// These are standard text-token rates, not live API prices.

export const MODEL_PRICING: Record<string, ModelPricing> = {
    "gpt-4o": {
    provider: "OpenAI",
    model: "GPT-4o",
    inputPrice: 2.50,
    outputPrice: 10.00,
    source: "https://developers.openai.com/api/docs/pricing",
    unit: "USD per 1M tokens",
    status: "Deprecated",
    notes: "Legacy model. Not recommended for new deployments.",
  },

  "gpt-4o-mini": {
    provider: "OpenAI",
    model: "GPT-4o mini",
    inputPrice: 0.25,
    outputPrice: 1.00,
    source: "https://developers.openai.com/api/docs/pricing",
    unit: "USD per 1M tokens",
    status: "Deprecated",
    notes: "Legacy model. Not recommended for new deployments.",
  },

  "gpt-5.4-mini": {
    provider: "OpenAI",
    model: "GPT-5.4 mini",
    inputPrice: 1.50,
    outputPrice: 9.00,
    source: "https://developers.openai.com/api/docs/pricing",
    unit: "USD per 1M tokens",
    status: "Active",
  },

  "gpt-5.2": {
    provider: "OpenAI",
    model: "GPT-5.2",
    inputPrice: 3.50,
    outputPrice: 28.00,
    source: "https://developers.openai.com/api/docs/pricing",
    unit: "USD per 1M tokens",
    status: "Active",
  },
  "claude-sonnet": {
    provider: "Anthropic",
    model: "Claude Sonnet 5.5",
    inputPrice: 2.00,
    outputPrice: 10.00,
    source: "https://platform.claude.com/docs/en/models/sonnet-5-5/overview",
    unit: "USD per 1M tokens",
    status: "Active",
  },

  "claude-haiku": {
    provider: "Anthropic",
    model: "Claude Haiku 5.5",
    inputPrice: 0.10,
    outputPrice: 0.50,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    unit: "USD per 1M tokens",
    status: "Active",
    notes:
      "Starting rates. Higher rates can apply to prompts exceeding 100,000 tokens.",
  },
};

export interface CostResult {
  provider: string;
  model: string;
  inputTokenTotal: number;
  outputTokenTotal: number;
  inputCost: number;
  outputCost: number;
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
}

function calculateCost(
  workload: WorkloadData,
  pricing: ModelPricing
): CostResult {
  const inputTokenTotal =
    workload.requests * workload.inputTokens;

  const outputTokenTotal =
    workload.requests * workload.outputTokens;

  const inputCost =
    (inputTokenTotal / 1_000_000) * pricing.inputPrice;

  const outputCost =
    (outputTokenTotal / 1_000_000) * pricing.outputPrice;

  const totalCost = inputCost + outputCost;

  return {
    provider: pricing.provider,
    model: pricing.model,
    inputTokenTotal,
    outputTokenTotal,
    inputCost,
    outputCost,
    totalCost,
    pricingStatus: pricing.status,
    notes: pricing.notes ? [pricing.notes] : [],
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

// Compares prices only within the selected provider.
// This does NOT guarantee equivalent model quality.

export function compareModelsByPrice(
  workload: WorkloadData
): ModelComparison[] {
  const baseline = calculateBaselineCost(workload);

  return Object.entries(MODEL_PRICING)
    .filter(([modelId, pricing]) => {
      return (
        modelId !== workload.model &&
        pricing.provider === workload.provider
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
      };
    })
    .sort((a, b) => a.monthlyCost - b.monthlyCost);
}

export function formatUSD(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
