
# Meterline – LLM Cost Optimizer

Meterline is an AI-powered LLM cost optimization platform that helps businesses estimate their monthly LLM API expenses and identify opportunities to reduce costs without significantly affecting response quality.

## Features

- **Manual Workload Calculator:** Enter provider, model, monthly requests, input/output tokens, and workload settings.
- **AI Workload Analyzer:** Convert plain-English workload descriptions into structured workload configurations.
- **Cost Optimization:** Compare model costs and estimate savings through model switching, prompt caching, batch processing, and committed capacity assumptions.
- **Model Comparison:** Compare available models and their estimated monthly costs.
- **Lead Capture:** Save interested users' information securely.
- **Public Reports:** Generate shareable optimization reports without requiring viewers to log in.
- **Workload Persistence:** Retain workload information across page refreshes.

## Tech Stack

- Frontend: React, TypeScript, Vite
- Backend: Node.js, Express
- Database: Supabase
- AI: Groq API
- Testing: Vitest
- Code Quality: ESLint

## Getting Started

### Prerequisites

- Node.js 20 or later
- npm
- Supabase project
- Groq API key

### Installation

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd llm-cost-optimizer
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
PORT=5000
GROQ_API_KEY=your_groq_api_key
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
```

Create `.env.local` for the frontend:

```env
VITE_API_URL=http://localhost:5000
```

Never commit actual API keys or secret credentials.

### Run the Application

Start the backend:

```bash
npm run server
```

Start the frontend in another terminal:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Quality Checks

Run lint:

```bash
npm run lint
```

Run tests:

```bash
npm run test -- --run
```

Build for production:

```bash
npm run build
```

Current test result: 14 tests passed.

## Project Structure

```text
llm-cost-optimizer/
├── public/
├── server/
│   ├── index.js
│   ├── validation.js
│   └── validation.test.js
├── src/
│   ├── AIIntake.tsx
│   ├── App.tsx
│   ├── PublicReport.tsx
│   ├── WorkloadForm.tsx
│   ├── costEngine.ts
│   └── costEngine.test.ts
├── .env.example
├── package.json
└── README.md
```

## Project Links

- Live Demo: [ADD DEPLOYED URL]
- GitHub Repository: [ADD GITHUB URL]
- Demo Video: [ADD VIDEO URL]

## Important Notes

Cost estimates are based on configured model pricing and optimization assumptions. Actual provider billing may vary. Verify current provider pricing before making purchasing decisions.

## Author

Developed as an LLM Cost Optimizer project.
