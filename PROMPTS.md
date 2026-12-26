# Meterline – AI Prompts

## 1. Purpose

Meterline uses an AI-powered intake feature to convert natural-language descriptions of AI workloads into structured workload information.

The AI integration uses the Groq API with the openai/gpt-oss-120b model.

## 2. System Prompt

The backend sends the following system instructions:

- Convert plain-English descriptions into structured LLM workload data.
- Return only valid JSON.
- Include provider, model, monthly requests, input tokens, output tokens, task type, quality, cache share, and batch share.
- Do not invent missing information.
- Use null when information is missing.
- Treat cache share and batch share as percentages from 0 to 100.
- Use Budget, Balanced, or High as quality values.
- Do not include explanations or Markdown.

## 3. User Input

The user enters a plain-English description of their AI application.

The frontend limits the description to 3,000 characters. The backend validates that the trimmed description contains between 20 and 3,000 characters.

## 4. Structured Output

The AI extracts provider, model, monthly requests, average input and output tokens, task type, quality requirement, cache share, and batch share.

Unknown values are represented as null rather than invented.

## 5. Output Validation

The backend parses the AI response as JSON and validates it using the Zod workload schema.

Invalid output is rejected instead of being passed to the frontend.

## 6. Model Configuration

- AI provider: Groq
- Model: openai/gpt-oss-120b
- Response format: JSON object
- Temperature: 0.2
- Maximum completion tokens: 500

## 7. User Review

The frontend displays extracted workload information for review before users apply it to the workload form.

## 8. Error Handling

The application handles empty AI responses, invalid JSON, validation failures, API rate limits, invalid API credentials, and general analysis failures.

## 9. Limitations

AI-generated values depend on the information supplied by the user. Missing information may remain null and should be reviewed by the user.

The AI intake feature assists with workload extraction; it does not replace the deterministic cost calculation engine.
