# Meterline – LLM Cost Optimizer

Meterline helps developers and businesses estimate LLM API expenses, compare models, and explore cost-saving opportunities.

## Features
- Manual LLM workload calculator
- AI workload analysis using Groq
- Model cost comparison
- Caching and batch optimization estimates
- Supabase lead capture
- Shareable public reports
- Workload persistence

## Tech Stack
- React, TypeScript, Vite
- Node.js, Express
- Supabase
- Groq API
- Zod, Vitest, ESLint
- GitHub Actions

## Quick Start

### Requirements
Node.js 20+, npm, Groq API key and Supabase credentials.

### Installation

```bash
git clone https://github.com/manali1206/meterline-llm-cost-optimizer.git
cd meterline-llm-cost-optimizer
npm install
```

Create `.env`:

```env
PORT=5000
GROQ_API_KEY=your_groq_api_key
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
```

Create `.env.local`:

```env
VITE_API_URL=http://localhost:5000
```

### Run

Backend:

```bash
npm run server
```

Frontend in another terminal:

```bash
npm run dev
```

Open http://localhost:5173.

## Quality Checks

```bash
npm run lint
npm run test -- --run
npm run build
```

Previously verified: 14 tests passed, lint passed, production build passed.

## Documentation
- ARCHITECTURE.md
- BUILD_LOG.md
- RETRO.md
- TESTS.md
- PROMPTS.md
- MODEL_TIERS.md
- PRICING_SOURCES.md
- GTM.md
- UNIT_ECONOMICS.md
- CUSTOMER_CONVERSATIONS.md
- LANDING_COPY.md
- METRICS.md

## Screenshots
Application screenshots to be added before final submission.

## Project Links
- GitHub: https://github.com/manali1206/meterline-llm-cost-optimizer
- Live Demo: To be added after deployment.
- Demo Video: To be added.

## Pricing Disclaimer
Estimates use configured model pricing and assumptions. Actual provider billing may vary. Verify official pricing before making purchasing decisions.
