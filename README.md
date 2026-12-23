# Live LLM API Pricing Dataset & Price Index (488+ Models, Auto-Updated Daily)

[![CostOpsLab Live LLM Prices](https://costopslab.com/badges/models-tracked.svg)](https://costopslab.com/)
[![Cheapest Paid LLM API](https://costopslab.com/badges/cheapest-llm.svg)](https://costopslab.com/guides/cheapest-llm-apis-live-ranking/)
[![Self-Host n8n Save 90% vs Zapier](https://costopslab.com/badges/n8n-vs-zapier.svg)](https://costopslab.com/calculators/automation-cost/)

> **Last automated sync:** `2026-12-23T08:03:56.537Z` • **488 models** across **67 providers**
> **Today's Standardized AI API Price Index:** Median paid model = **$0.75/1M** blended • 25th percentile = **$0.237/1M** • Cheapest paid = **$0.029/1M**
> Interactive calculators & client margin stress-testing: **[costopslab.com](https://costopslab.com/)**

An MIT-licensed, zero-dependency open dataset of public LLM API token pricing (**Input / Output / Prompt Cache Read per 1M tokens**, context windows, `firstSeen` lifecycle dates, and daily historical workload index snapshots), refreshed every 24 hours via GitHub Actions.

> **Caveat:** Public list prices from OpenRouter's public `/api/v1/models` catalog — excludes enterprise committed-use contracts, async batch API tiers, and regional taxes. If upstream fails or returns `<100` models, our safety gate preserves the last verified snapshot rather than publishing corrupt data.

## Direct Raw Data & Workflow Endpoints (No Auth, Free to Fetch)
- **Live CSV (Pandas / DuckDB / Sheets):** [`data/llm-api-pricing.csv`](./data/llm-api-pricing.csv)  
  `https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/llm-api-pricing.csv`
- **Live Models JSON:** [`data/models.json`](./data/models.json)  
  `https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/models.json`
- **Historical AI API Price Index JSON (Daily Snapshots):** [`data/price-index-history.json`](./data/price-index-history.json)  
  `https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/price-index-history.json`
- **Model Lifecycle & Price Diff Log JSON:** [`data/price-changelog.json`](./data/price-changelog.json)  
  `https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/price-changelog.json`
- **Free 18-Node n8n Multi-Provider Spend Alert Workflow:** [`workflows/multi-provider-ai-cost-guard-v2.json`](./workflows/multi-provider-ai-cost-guard-v2.json)

## Quickstart Code Examples (Use Without Leaving Your Terminal)

### JavaScript / TypeScript / Node.js (`fetch`)
```js
const URL = 'https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/models.json';
const { syncedAt, priceIndex, models } = await (await fetch(URL)).json();

// Estimate monthly cost for 5,000 reqs/day (2,000 in / 600 out tokens, 40% prompt cache hit)
function estimateMonthlyUsd(model, reqPerDay = 5000, inTok = 2000, outTok = 600, cacheHit = 0.4) {
  const reqMo = reqPerDay * 30;
  const cacheRate = model.cacheReadPer1M ?? model.promptPer1M;
  const inUsd = ((reqMo * inTok) / 1e6) * ((1 - cacheHit) * model.promptPer1M + cacheHit * cacheRate);
  const outUsd = ((reqMo * outTok) / 1e6) * model.completionPer1M;
  return Number((inUsd + outUsd).toFixed(2));
}

const sub1Dollar = models
  .filter((m) => !m.isFree && !m.id.includes(':') && m.contextLength >= 128000 && m.blendedPer1M <= 1.0)
  .map((m) => ({ id: m.id, monthlyUsd: estimateMonthlyUsd(m) }))
  .sort((a, b) => a.monthlyUsd - b.monthlyUsd);

console.log({ syncedAt, medianBlendedPer1M: priceIndex.medianBlendedPer1M, top5: sub1Dollar.slice(0, 5) });
```

### Python (`requests` or `pandas`)
```python
import pandas as pd

CSV_URL = "https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/llm-api-pricing.csv"
df = pd.read_csv(CSV_URL)

# Filter canonical paid models with >= 200K context window and sort by 3:1 blended price
paid_long_ctx = df[(~df["is_free"]) & (~df["id"].str.contains(":")) & (df["context_length"] >= 200_000)]
print(paid_long_ctx[["id", "prompt_per_1m_usd", "completion_per_1m_usd", "cache_read_per_1m_usd", "blended_3to1_per_1m_usd"]]
      .sort_values("blended_3to1_per_1m_usd")
      .head(10)
      .to_string(index=False))
```

## Data Schema Reference (`data/models.json`)

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Canonical provider/model slug (e.g. `anthropic/claude-sonnet-5.6`). Variants with `:` denote `:free`/`:extended` endpoints. |
| `provider` | `string` | Upstream provider namespace (`openai`, `anthropic`, `google`, `deepseek`, etc.). |
| `promptPer1M` | `number` | Standard uncached input price in USD per 1,000,000 tokens. |
| `completionPer1M` | `number` | Output / completion price in USD per 1,000,000 tokens. |
| `cacheReadPer1M` | `number \| null` | Discounted prompt-cache read price per 1M tokens (`null` if provider lists no cache discount). |
| `blendedPer1M` | `number` | Standardized 3:1 input-to-output blended rate (`0.75 * promptPer1M + 0.25 * completionPer1M`). |
| `contextLength` | `number` | Maximum context window in tokens. |
| `firstSeen` | `string` | ISO date (`YYYY-MM-DD`) when the model first entered the dataset or upstream `created` timestamp. |

## Free Interactive Web Calculators
- **[AI Automation Project Profit & Margin Calculator](https://costopslab.com/calculators/ai-automation-profit/)** — stress-test monthly client retainer margins across LLM calls, retry loops, 2×–5× volume surges, and VPS/support costs.
- **[Live 488+ LLM API Cost Calculator](https://costopslab.com/)** — adjust requests/day, input/output tokens, and prompt cache hit rate.
- **[Zapier vs Make vs Self-Hosted n8n TCO Calculator](https://costopslab.com/calculators/automation-cost/)** — see when self-hosting cuts workflow bills by 90%+.
- **[Free 18-Node n8n Multi-Provider Spend Guard](https://costopslab.com/templates/multi-provider-ai-cost-guard/)** — hourly OpenRouter + OpenAI + Anthropic spend alerts with 6h Slack/Telegram deduplication.
- **[Daily LLM Price Change Radar & Historical Index](https://costopslab.com/price-changes/)** — track daily cuts, new launches, and standardized workload cost trends.

---

## Flagship Lab Models (Updated 2026-12-23)

| Model | Provider | Input / 1M | Output / 1M | Cache Read / 1M | Context | Interactive Calc |
| :--- | :--- | ---: | ---: | ---: | ---: | :--- |
| **GPT-6.2 Cyber** (`openai/gpt-6.2-cyber`) | openai | $40 | $200 | $2 | 1,050K | [Calculate →](https://costopslab.com/pricing/openai-gpt-6-2-cyber/) |
| **GPT-6.3 Astra** (`openai/gpt-6.3-astra`) | openai | $8 | $40 | $0.4 | 1,050K | [Calculate →](https://costopslab.com/pricing/openai-gpt-6-3-astra/) |
| **GPT-6.2 Astra Pro** (`openai/gpt-6.2-astra-pro`) | openai | $8 | $40 | $0.4 | 1,050K | [Calculate →](https://costopslab.com/pricing/openai-gpt-6-2-astra-pro/) |
| **Claude Opus 5.6** (`anthropic/claude-opus-5.6`) | anthropic | $4 | $20 | $0.2 | 1,000K | [Calculate →](https://costopslab.com/pricing/anthropic-claude-opus-5-6/) |
| **Claude Sonnet 5.6** (`anthropic/claude-sonnet-5.6`) | anthropic | $2 | $10 | $0.1 | 1,000K | [Calculate →](https://costopslab.com/pricing/anthropic-claude-sonnet-5-6/) |
| **Claude Fable 5.2** (`anthropic/claude-fable-5.2`) | anthropic | $8 | $40 | $0.2 | 1,000K | [Calculate →](https://costopslab.com/pricing/anthropic-claude-fable-5-2/) |
| **Gemini Helium** (`google/gemini-helium`) | google | $1.5 | $7.5 | $0.075 | 1,049K | [Calculate →](https://costopslab.com/pricing/google-gemini-helium/) |
| **Nano Banana 3** (`google/gemini-nano-banana-3`) | google | $1.5 | $7.5 | — | 131K | [Calculate →](https://costopslab.com/pricing/google-gemini-nano-banana-3/) |
| **Gemini 4 Neon** (`google/gemini-4-neon`) | google | $3 | $15 | $0.15 | 1,049K | [Calculate →](https://costopslab.com/pricing/google-gemini-4-neon/) |
| **DeepSeek V4.1 Flash 1214** (`deepseek/deepseek-v4.1-flash-1214`) | deepseek | $0.019 | $0.13 | $0.0006 | 1,049K | [Calculate →](https://costopslab.com/pricing/deepseek-deepseek-v4-1-flash-1214/) |
| **DeepSeek V4.1 Flash 1017** (`deepseek/deepseek-v4.1-flash-1017`) | deepseek | $0.098 | $0.294 | $0.0029 | 1,049K | [Calculate →](https://costopslab.com/pricing/deepseek-deepseek-v4-1-flash-1017/) |
| **DeepSeek V4.1 Flash** (`deepseek/deepseek-v4.1-flash`) | deepseek | $0.13 | $0.59 | $0.0020 | 1,049K | [Calculate →](https://costopslab.com/pricing/deepseek-deepseek-v4-1-flash/) |
| **Grok 4.7** (`x-ai/grok-4.7`) | x-ai | $2 | $6 | $0.5 | 500K | [Calculate →](https://costopslab.com/pricing/x-ai-grok-4-7/) |
| **Grok 4.6** (`x-ai/grok-4.6`) | x-ai | $2 | $6 | $0.5 | 500K | [Calculate →](https://costopslab.com/pricing/x-ai-grok-4-6/) |
| **Grok 4.5** (`x-ai/grok-4.5`) | x-ai | $2 | $6 | $0.3 | 500K | [Calculate →](https://costopslab.com/pricing/x-ai-grok-4-5/) |
| **Qwen4 35B A3B** (`qwen/qwen4-35b-a3b`) | qwen | $0.02 | $0.15 | — | 1,049K | [Calculate →](https://costopslab.com/pricing/qwen-qwen4-35b-a3b/) |
| **Qwen4 Max** (`qwen/qwen4-max`) | qwen | $1.43 | $4.28 | $0.071 | 1,000K | [Calculate →](https://costopslab.com/pricing/qwen-qwen4-max/) |
| **Qwen3.8 Max Prime** (`qwen/qwen3.8-max-prime`) | qwen | $4 | $12 | $0.5 | 1,000K | [Calculate →](https://costopslab.com/pricing/qwen-qwen3-8-max-prime/) |
| **Mistral 5 Flash** (`mistralai/mistral-5-flash`) | mistralai | $0.084 | $0.24 | $0.01 | 1,049K | [Calculate →](https://costopslab.com/pricing/mistralai-mistral-5-flash/) |
| **Mistral 5 Nano** (`mistralai/mistral-5-nano`) | mistralai | $0.042 | $0.12 | $0.0050 | 1,049K | [Calculate →](https://costopslab.com/pricing/mistralai-mistral-5-nano/) |
| **Pixtral Large 2502** (`mistralai/pixtral-large-2502`) | mistralai | $2 | $6 | — | 128K | [Calculate →](https://costopslab.com/pricing/mistralai-pixtral-large-2502/) |
| **Llama Guard 4 12B** (`meta-llama/llama-guard-4-12b`) | meta-llama | $0.18 | $0.18 | — | 164K | [Calculate →](https://costopslab.com/pricing/meta-llama-llama-guard-4-12b/) |
| **Llama 4 Maverick** (`meta-llama/llama-4-maverick`) | meta-llama | $0.35 | $1 | $0.17 | 524K | [Calculate →](https://costopslab.com/pricing/meta-llama-llama-4-maverick/) |
| **Llama 4 Scout** (`meta-llama/llama-4-scout`) | meta-llama | $0.1 | $0.3 | — | 1,311K | [Calculate →](https://costopslab.com/pricing/meta-llama-llama-4-scout/) |

---

## Top 25 Cheapest Paid LLM APIs Right Now

| # | Model | Provider | Input / 1M | Output / 1M | Blended (3:1) | Context |
| ---: | :--- | :--- | ---: | ---: | ---: | ---: |
| 1 | **Mistral Nemo** (`mistralai/mistral-nemo`) | [mistralai](https://costopslab.com/models/mistralai/) | $0.029 | $0.03 | **$0.029** | 131K |
| 2 | **Summarize** (`scaledown/summarize`) | [scaledown](https://costopslab.com/models/scaledown/) | $0.04 | $0 | **$0.03** | 1,000K |
| 3 | **Extract** (`scaledown/extract`) | [scaledown](https://costopslab.com/models/scaledown/) | $0.04 | $0 | **$0.03** | 1,000K |
| 4 | **Gemma 3 4B** (`google/gemma-3-4b-it`) | [google](https://costopslab.com/models/google/) | $0.04 | $0.05 | **$0.043** | 131K |
| 5 | **Llama 3 8B Lunaris** (`sao10k/l3-lunaris-8b`) | [sao10k](https://costopslab.com/models/sao10k/) | $0.04 | $0.05 | **$0.043** | 8K |
| 6 | **Nemotron 3.5 Lightning** (`nvidia/nemotron-3.5-lightning`) | [nvidia](https://costopslab.com/models/nvidia/) | $0.025 | $0.1 | **$0.044** | 262K |
| 7 | **DeepSeek V4.1 Flash 1214** (`deepseek/deepseek-v4.1-flash-1214`) | [deepseek](https://costopslab.com/models/deepseek/) | $0.019 | $0.13 | **$0.047** | 1,049K |
| 8 | **Qwen4 35B A3B** (`qwen/qwen4-35b-a3b`) | [qwen](https://costopslab.com/models/qwen/) | $0.02 | $0.15 | **$0.052** | 1,049K |
| 9 | **Solar Mini 4.5** (`upstage/solar-mini-4-5`) | [upstage](https://costopslab.com/models/upstage/) | $0.03 | $0.12 | **$0.052** | 524K |
| 10 | **Qwen3.7 Flash** (`qwen/qwen3.7-flash`) | [qwen](https://costopslab.com/models/qwen/) | $0.03 | $0.13 | **$0.055** | 1,000K |
| 11 | **gpt-oss-20b** (`openai/gpt-oss-20b`) | [openai](https://costopslab.com/models/openai/) | $0.03 | $0.13 | **$0.055** | 131K |
| 12 | **Mistral Small 3** (`mistralai/mistral-small-24b-instruct-2501`) | [mistralai](https://costopslab.com/models/mistralai/) | $0.05 | $0.08 | **$0.058** | 33K |
| 13 | **Llama 3.1 8B Instruct** (`meta-llama/llama-3.1-8b-instruct`) | [meta-llama](https://costopslab.com/models/meta-llama/) | $0.05 | $0.08 | **$0.058** | 131K |
| 14 | **Schematron V2 Turbo** (`inference-net/schematron-v2-turbo`) | [inference-net](https://costopslab.com/models/inference-net/) | $0.03 | $0.15 | **$0.06** | 128K |
| 15 | **Nova Micro 1.0** (`amazon/nova-micro-v1`) | [amazon](https://costopslab.com/models/amazon/) | $0.035 | $0.14 | **$0.061** | 128K |
| 16 | **Mistral 5 Nano** (`mistralai/mistral-5-nano`) | [mistralai](https://costopslab.com/models/mistralai/) | $0.042 | $0.12 | **$0.061** | 1,049K |
| 17 | **Command R7B (12-2024)** (`cohere/command-r7b-12-2024`) | [cohere](https://costopslab.com/models/cohere/) | $0.037 | $0.15 | **$0.066** | 128K |
| 18 | **Gemma 3 12B** (`google/gemma-3-12b-it`) | [google](https://costopslab.com/models/google/) | $0.05 | $0.15 | **$0.075** | 131K |
| 19 | **Hy-MT2-1.8B** (`tencent/hy-mt2-1.8b`) | [tencent](https://costopslab.com/models/tencent/) | $0.044 | $0.177 | **$0.077** | 8K |
| 20 | **Granite 4.2 8B** (`ibm-granite/granite-4.2-8b`) | [ibm-granite](https://costopslab.com/models/ibm-granite/) | $0.06 | $0.15 | **$0.083** | 131K |
| 21 | **Phi 4** (`microsoft/phi-4`) | [microsoft](https://costopslab.com/models/microsoft/) | $0.07 | $0.14 | **$0.087** | 16K |
| 22 | **MythoMax 13B** (`gryphe/mythomax-l2-13b`) | [gryphe](https://costopslab.com/models/gryphe/) | $0.08 | $0.11 | **$0.087** | 4K |
| 23 | **DeepSeek V4 Flash 0731** (`deepseek/deepseek-v4-flash-0731`) | [deepseek](https://costopslab.com/models/deepseek/) | $0.06 | $0.18 | **$0.09** | 1,049K |
| 24 | **Ternary Bonsai 2 9B** (`prism-ml/ternary-bonsai-2-9b`) | [prism-ml](https://costopslab.com/models/prism-ml/) | $0.08 | $0.13 | **$0.092** | 262K |
| 25 | **Schematron V2 Small** (`inference-net/schematron-v2-small`) | [inference-net](https://costopslab.com/models/inference-net/) | $0.05 | $0.23 | **$0.095** | 128K |

---

## Self-Hosting & Cost-Guard Templates
- **[Free MIT n8n + Postgres + Caddy Starter](https://github.com/leozhou8966-tech/n8n-docker-caddy-starter)** — minimal Docker Compose setup for a $6/mo VPS (free, MIT).
- **[Free 18-Node n8n Multi-Provider Spend Guard JSON](./workflows/multi-provider-ai-cost-guard-v2.json)** — import directly into n8n (free, MIT).
- **[Optional Production Starter Kits ($19–$39)](https://costopslab.com/packs/)** (also on [Gumroad](https://costopslab.gumroad.com)) — adds automated Postgres backup + restore scripts, a Cloudflare Worker daily USD spend circuit-breaker & fallback router (supports SSE `stream: true`), and 3 operational n8n workflows.

## Embed Live Pricing Badges in Your README
Copy-paste auto-updating SVG badges from **[costopslab.com/badges](https://costopslab.com/badges/)**.

## License
MIT © [CostOpsLab](https://costopslab.com)
