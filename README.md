# Web3 Explainer Agent

> A thinking aid that turns messy Web3 info into a structured risk checklist and the right questions to ask — so beginners slow down and investigate before risking money.

## What it does

Paste any Web3 content — a whitepaper excerpt, tokenomics description, smart contract snippet, or project pitch — and get back a structured, hype-free analysis instantly.

The AI always returns exactly five sections:

1. **Summary** — plain English explanation of what the project is
2. **What to verify** — a checklist of things to independently confirm
3. **Red flags / Risks** — warning signs present in the content
4. **Questions to ask the team** — sharp, specific questions to pressure-test claims
5. **Safe next steps** — cautious actions before committing any money

Every analysis ends with a "Not financial advice" disclaimer.

## Stack

| Layer | Tech |
|---|---|
| Frontend | React + Vite + Tailwind CSS + shadcn/ui |
| Backend | Express 5 (Node.js 24) |
| AI | OpenRouter API (OpenAI-compatible SDK) |
| Monorepo | pnpm workspaces |
| API contract | OpenAPI 3.1 + Orval codegen |

## Project structure

```
artifacts/
  api-server/        Express API — POST /api/analyze
  web3-explainer/    React frontend
lib/
  api-spec/          OpenAPI YAML + Orval config
  api-client-react/  Generated React Query hooks
  api-zod/           Generated Zod schemas
```

## Getting started

### Prerequisites

- Node.js 24+
- pnpm
- An [OpenRouter](https://openrouter.ai) API key

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `OPENROUTER_API_KEY` | Yes | Your OpenRouter API key |
| `OPENROUTER_MODEL` | No | Model ID to use (default: `openai/gpt-oss-120b:free`) |

### Run locally

```bash
# Install dependencies
pnpm install

# Start the API server (port 5000)
pnpm --filter @workspace/api-server run dev

# Start the frontend (in a separate terminal)
pnpm --filter @workspace/web3-explainer run dev
```

### Regenerate API hooks after spec changes

```bash
pnpm --filter @workspace/api-spec run codegen
```

## API

### `POST /api/analyze`

**Request body**
```json
{
  "input": "Your Web3 content here...",
  "model": "openai/gpt-oss-120b:free"
}
```

- `input` or `content` — the text to analyze (required)
- `model` — OpenRouter model ID (optional, overrides server default)

**Response**
```json
{
  "text": "1) Summary (plain English)\n...",
  "model": "openai/gpt-oss-120b:free"
}
```

## Free models (verified working)

These models are available on OpenRouter's free tier and are selectable in the UI:

- `openai/gpt-oss-120b:free`
- `moonshotai/kimi-k2.6:free`
- `google/gemma-4-31b-it:free`
- `qwen/qwen3-next-80b-a3b-instruct:free`
- `nvidia/nemotron-3-super-120b-a12b:free`

If a free model is rate-limited (429), switch to another in the dropdown.

## Features

- Paste any Web3 text and get structured AI analysis
- 3 one-click example prompts to get started instantly
- Model selector — choose from 5 free + 3 paid OpenRouter models
- Copy analysis to clipboard
- Download analysis as `.txt`
- API key never exposed to the browser (server-side only)

## License

MIT
