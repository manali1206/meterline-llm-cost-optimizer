# Meterline – System Architecture

## 1. Project Overview

Meterline is an LLM Cost Optimizer that helps users estimate AI application costs and identify opportunities to reduce monthly and annual spending.

The application combines a React frontend, an Express backend, Groq-powered workload analysis, a deterministic cost calculation engine, and Supabase for data storage.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express |
| AI integration | Groq API |
| AI model | openai/gpt-oss-120b |
| Input validation | Zod |
| Database | Supabase |
| Testing | Vitest |
| Code quality | ESLint |
| CI | GitHub Actions |

## 3. High-Level Architecture

The application follows a client-server architecture.

1. The user interacts with the React frontend.
2. The frontend sends API requests to the Express backend.
3. The backend validates incoming data.
4. The backend communicates with Groq when AI workload analysis is requested.
5. The deterministic cost engine calculates costs and optimization opportunities in the frontend.
6. Supabase stores submitted leads and public report data.
7. Public reports can be retrieved using their unique report IDs.

## 4. Frontend

The React frontend provides:

- Manual workload configuration.
- Natural-language AI workload intake.
- Workload review and editing.
- Cost estimation and model comparisons.
- Optimization and savings breakdowns.
- Lead capture.
- Public report sharing.

The frontend uses the `VITE_API_URL` environment variable to configure the backend API address.

## 5. Backend

The Express backend exposes the following API endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/analyze` | Analyze a natural-language workload |
| POST | `/api/leads` | Save lead information |
| POST | `/api/reports` | Create a public report |
| GET | `/api/reports/:id` | Retrieve a public report |

The backend uses Zod schemas to validate incoming descriptions, AI-generated workload data, lead submissions, and report data.

JSON request bodies are limited to 10 KB.

## 6. AI Workload Analysis

1. The user enters a description of their AI application.
2. The frontend sends the description to `/api/analyze`.
3. The backend validates the description.
4. The backend sends the description to Groq using `openai/gpt-oss-120b`.
5. The AI is instructed to return structured JSON without inventing missing information.
6. The backend parses and validates the AI response.
7. The structured workload is returned to the frontend.
8. The user reviews the extracted information before using it in the workload form.

Missing values are represented as null so users can review and complete them.

## 7. Cost Calculation Engine

The cost calculation engine is implemented separately from the AI analysis service.

It estimates workload costs using model pricing data and workload inputs, including:

- Monthly request volume.
- Average input tokens per request.
- Average output tokens per request.
- Cache share.
- Batch share.
- Quality requirements.
- Committed-capacity assumptions.

The engine compares model costs and calculates optimization opportunities. Its calculations are deterministic for the same inputs and pricing data.

## 8. Database

Supabase is used for persistent storage.

### Leads

The `leads` table stores submitted lead information, including email, company, role, and monthly spending information.

### Reports

The `reports` table stores validated public report data in a JSONB field, together with a unique report ID and creation timestamp.

Only approved report fields are stored in public reports. Lead email and company information are not included.

## 9. API Protection and Validation

- AI descriptions must contain between 20 and 3,000 characters.
- JSON request bodies are limited to 10 KB.
- Lead submissions are limited to 5 requests per 15 minutes per IP address.
- Public report creation is limited to 10 requests per 15 minutes per IP address.
- Report IDs are validated as UUIDs before retrieval.
- AI-generated workload data is validated before being returned to the frontend.

## 10. Environment Configuration

The backend uses environment variables for:

- `PORT`
- `GROQ_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`

The frontend uses:

- `VITE_API_URL`

Actual credentials must remain in local environment files and must not be committed to GitHub.

## 11. Error Handling

The backend returns appropriate HTTP status codes for invalid input, missing configuration, rate limits, failed AI requests, and database errors.

The frontend displays AI analysis errors and loading states so users can understand the request status.

## 12. Current Scope

The implemented application includes workload analysis, cost optimization, lead capture, and public report sharing.

Transactional email automation and production deployment are not described as completed features in this document.
