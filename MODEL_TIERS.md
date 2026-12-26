# Meterline – Model Quality Tiers

## 1. Purpose

Meterline classifies supported language models into quality tiers to help users compare costs while respecting their workload quality requirements.

The classifications below reflect the current configuration in src/costEngine.ts. They are application-level classifications, not universal quality benchmarks.

## 2. Quality Tiers

### Budget

Designed for workloads where lower cost is a priority.

Models:
- GPT-4o mini
- Claude Haiku 5.5

### Balanced

Designed to represent a balance between cost and capability.

Models:
- GPT-5.4 mini

### High

Designed for workloads where higher capability is preferred.

Models:
- GPT-4o
- GPT-4.1
- GPT-5.2
- Claude Sonnet 5.5

## 3. Model Selection

The cost engine compares alternative models using:

- Provider compatibility.
- Active pricing status.
- Required quality tier.
- Estimated monthly model cost.

Only models from the same provider as the selected workload are considered by the current comparison function.

## 4. Quality Requirement Mapping

The cost engine maps workload quality requirements to model tiers.

- Budget requirements can consider budget, balanced, and high-tier models.
- Balanced requirements can consider balanced and high-tier models.
- High accuracy requirements consider high-tier models.

This allows the optimizer to consider cheaper models without selecting a model below the configured quality requirement.

## 5. Optimization Approach

The optimizer estimates savings by comparing eligible models using configured pricing data.

It does not claim that a cheaper model will produce identical output quality. Model suitability should be evaluated against the application's actual tasks and quality expectations.

## 6. Limitations

- Quality tiers are simplified classifications configured by Meterline.
- They are not based on a standardized benchmark score.
- Model capabilities can vary by task.
- Pricing status and availability can change.
- Users should validate model quality before switching models in production.

## 7. Maintenance

Model tiers should be reviewed whenever supported models, provider capabilities, or pricing information change.
