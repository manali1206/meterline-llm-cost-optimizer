# Meterline – Pricing Sources

## 1. Purpose

Meterline uses model pricing data to estimate monthly AI workload costs and compare optimization opportunities.

All prices in the cost engine are represented in USD per one million tokens unless otherwise stated.

## 2. Official Pricing Sources

| Provider | Official Source |
|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing |

Official provider pricing pages are the primary references for model pricing.

## 3. Pricing Data Used

The following values are the pricing entries currently represented in the cost engine.

| Model | Input Price | Output Price | Cached Input | Batch Input | Batch Output |
|---|---:|---:|---:|---:|---:|
| GPT-4o | .50 | .00 | .25 | .25 | .00 |
| GPT-4o mini | .15 | .60 | .075 | .075 | .30 |
| GPT-4.1 | .00 | .00 | .50 | .00 | .00 |
| GPT-5.4 mini | .75 | .50 | .075 | .375 | .25 |
| GPT-5.2 | .75 | .00 | .175 | .875 | .00 |
| Claude Sonnet 5.5 | .00 | .00 | .10 | .00 | .00 |
| Claude Haiku 5.5 | .10 | .50 | .01 | .05 | .25 |

All values are USD per million tokens.

## 4. Pricing Status

The cost engine identifies the following older OpenAI models as deprecated:

- GPT-4o
- GPT-4o mini
- GPT-4.1

The following entries are marked active in the current pricing data:

- GPT-5.4 mini
- GPT-5.2
- Claude Sonnet 5.5
- Claude Haiku 5.5

Pricing status should be checked against the provider before making production decisions.

## 5. Pricing Assumptions and Limitations

- Pricing is represented as a reference snapshot in the application.
- Actual API costs may vary due to provider pricing updates and usage conditions.
- Claude Haiku 5.5 has a higher pricing tier for prompts exceeding 100,000 tokens. The current flat-rate cost engine represents its base pricing and does not model that higher tier.
- Batch pricing is applied only to the batch-eligible share of workload tokens.
- Cached input pricing is applied to eligible real-time input tokens.
- Batch and caching discounts are not stacked on the same tokens.
- The committed-capacity discount is a 20% illustrative assumption, not a guaranteed provider discount.

## 6. Pricing Maintenance

Before releasing pricing updates:

1. Check the official provider pricing pages.
2. Confirm model availability and pricing status.
3. Update the relevant entries in src/costEngine.ts.
4. Run the automated test suite.
5. Build the application and verify the cost calculations.

## 7. Disclaimer

Meterline provides cost estimates based on configured pricing assumptions. Actual invoices may differ because of provider-specific billing rules, additional fees, usage patterns, and pricing changes.
