# Live LLM API Pricing Tracker (488+ Models, Auto-Updated Daily)

[![CostOpsLab Live LLM Prices](https://costopslab.com/badges/models-tracked.svg)](https://costopslab.com/)
[![Cheapest Paid LLM API](https://costopslab.com/badges/cheapest-llm.svg)](https://costopslab.com/guides/cheapest-llm-apis-live-ranking/)
[![Self-Host n8n Save 90% vs Zapier](https://costopslab.com/badges/n8n-vs-zapier.svg)](https://costopslab.com/calculators/automation-cost/)

> **Last automated sync:** `2026-12-22T04:18:36.194Z` • **488 models** across **68 providers**
> Interactive calculators, prompt-cache modeling & side-by-side comparisons: **[costopslab.com](https://costopslab.com/)**

A minimal, MIT-licensed open dataset of public LLM API token pricing (**Input / Output / Prompt Cache Read per 1M tokens** and context windows), refreshed daily via GitHub Actions from OpenRouter's public models API.

> **Caveat:** Public list prices only — excludes enterprise committed-use discounts, batch API tiers, and regional taxes. Open an issue or PR if any rate looks stale.

## Direct Raw Data Endpoints (Free to Use)
- **CSV (Excel / Pandas / DuckDB):** [`data/llm-api-pricing.csv`](./data/llm-api-pricing.csv) — raw: `https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/llm-api-pricing.csv`
- **JSON (Apps / Scripts):** [`data/models.json`](./data/models.json) — raw: `https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/models.json`
- **AI Agent Reference (`llms-full.txt`):** https://costopslab.com/llms-full.txt

## Interactive Cost Calculators (Free Web Tools)
- **[Live 470+ LLM API Cost Calculator](https://costopslab.com/)** — adjust requests/day, input/output tokens, and prompt cache hit rate.
- **[Zapier vs Make vs Self-Hosted n8n Calculator](https://costopslab.com/calculators/automation-cost/)** — see when self-hosting cuts workflow bills by 90%+.
- **[AI Voice Agent Cost Estimator](https://costopslab.com/calculators/ai-voice-agent-cost/)** — per-minute TCO across TTS, STT, telephony & LLM.
- **[Daily LLM Price Change Radar](https://costopslab.com/price-changes/)** — track recent cuts and newly added models.

---

## Flagship Lab Models (Updated 2026-12-22)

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
| **DeepSeek V4.1 Flash 1214** (`deepseek/deepseek-v4.1-flash-1214`) | deepseek | $0.034 | $0.46 | $0.0090 | 1,049K | [Calculate →](https://costopslab.com/pricing/deepseek-deepseek-v4-1-flash-1214/) |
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
| 4 | **Ling 3.0 Flash** (`inclusionai/ling-3.0-flash`) | [inclusionai](https://costopslab.com/models/inclusionai/) | $0.021 | $0.063 | **$0.032** | 262K |
| 5 | **Gemma 3 4B** (`google/gemma-3-4b-it`) | [google](https://costopslab.com/models/google/) | $0.04 | $0.05 | **$0.043** | 131K |
| 6 | **Llama 3 8B Lunaris** (`sao10k/l3-lunaris-8b`) | [sao10k](https://costopslab.com/models/sao10k/) | $0.04 | $0.05 | **$0.043** | 8K |
| 7 | **Inkling 2 Mini** (`thinkingmachines/inkling-2-mini`) | [thinkingmachines](https://costopslab.com/models/thinkingmachines/) | $0.025 | $0.099 | **$0.043** | 1,049K |
| 8 | **Nemotron 3.5 Lightning** (`nvidia/nemotron-3.5-lightning`) | [nvidia](https://costopslab.com/models/nvidia/) | $0.025 | $0.1 | **$0.044** | 262K |
| 9 | **Qwen4 35B A3B** (`qwen/qwen4-35b-a3b`) | [qwen](https://costopslab.com/models/qwen/) | $0.02 | $0.15 | **$0.052** | 1,049K |
| 10 | **Solar Mini 4.5** (`upstage/solar-mini-4-5`) | [upstage](https://costopslab.com/models/upstage/) | $0.03 | $0.12 | **$0.052** | 524K |
| 11 | **Qwen3.7 Flash** (`qwen/qwen3.7-flash`) | [qwen](https://costopslab.com/models/qwen/) | $0.03 | $0.13 | **$0.055** | 1,000K |
| 12 | **gpt-oss-20b** (`openai/gpt-oss-20b`) | [openai](https://costopslab.com/models/openai/) | $0.03 | $0.13 | **$0.055** | 131K |
| 13 | **Mistral Small 3** (`mistralai/mistral-small-24b-instruct-2501`) | [mistralai](https://costopslab.com/models/mistralai/) | $0.05 | $0.08 | **$0.058** | 33K |
| 14 | **Llama 3.1 8B Instruct** (`meta-llama/llama-3.1-8b-instruct`) | [meta-llama](https://costopslab.com/models/meta-llama/) | $0.05 | $0.08 | **$0.058** | 131K |
| 15 | **Schematron V2 Turbo** (`inference-net/schematron-v2-turbo`) | [inference-net](https://costopslab.com/models/inference-net/) | $0.03 | $0.15 | **$0.06** | 128K |
| 16 | **Nova Micro 1.0** (`amazon/nova-micro-v1`) | [amazon](https://costopslab.com/models/amazon/) | $0.035 | $0.14 | **$0.061** | 128K |
| 17 | **Mistral 5 Nano** (`mistralai/mistral-5-nano`) | [mistralai](https://costopslab.com/models/mistralai/) | $0.042 | $0.12 | **$0.061** | 1,049K |
| 18 | **Command R7B (12-2024)** (`cohere/command-r7b-12-2024`) | [cohere](https://costopslab.com/models/cohere/) | $0.037 | $0.15 | **$0.066** | 128K |
| 19 | **Gemma 3 12B** (`google/gemma-3-12b-it`) | [google](https://costopslab.com/models/google/) | $0.05 | $0.15 | **$0.075** | 131K |
| 20 | **Hy-MT2-1.8B** (`tencent/hy-mt2-1.8b`) | [tencent](https://costopslab.com/models/tencent/) | $0.044 | $0.177 | **$0.077** | 8K |
| 21 | **Granite 4.2 8B** (`ibm-granite/granite-4.2-8b`) | [ibm-granite](https://costopslab.com/models/ibm-granite/) | $0.06 | $0.15 | **$0.083** | 131K |
| 22 | **Phi 4** (`microsoft/phi-4`) | [microsoft](https://costopslab.com/models/microsoft/) | $0.07 | $0.14 | **$0.087** | 16K |
| 23 | **MythoMax 13B** (`gryphe/mythomax-l2-13b`) | [gryphe](https://costopslab.com/models/gryphe/) | $0.08 | $0.11 | **$0.087** | 4K |
| 24 | **DeepSeek V4 Flash Latest** (`~deepseek/deepseek-v4-flash-latest`) | [~deepseek](https://costopslab.com/models/~deepseek/) | $0.06 | $0.18 | **$0.09** | 1,049K |
| 25 | **DeepSeek V4 Flash 0731** (`deepseek/deepseek-v4-flash-0731`) | [deepseek](https://costopslab.com/models/deepseek/) | $0.06 | $0.18 | **$0.09** | 1,049K |

---

## Optional Self-Hosting & Spend-Cap Templates
- **[Free MIT n8n + Postgres + Caddy Starter](https://github.com/leozhou8966-tech/n8n-docker-caddy-starter)** — minimal Docker Compose setup for a $6/mo VPS (free, MIT).
- **[Optional Paid Starter Kits ($19–$49)](https://costopslab.com/packs/)** (also on [Gumroad](https://costopslab.gumroad.com)) — adds automated Postgres backup scripts, a Cloudflare Worker daily USD spend-cap router, and 3 importable n8n workflows if you prefer not to wire those pieces from scratch.

## Embed Live Pricing Badges in Your README
Copy-paste auto-updating SVG badges from **[costopslab.com/badges](https://costopslab.com/badges/)**.

## License
MIT © [CostOpsLab](https://costopslab.com)
