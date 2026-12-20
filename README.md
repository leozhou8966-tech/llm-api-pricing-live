# Live LLM API Pricing Tracker (479+ Models, Auto-Updated Daily)

[![CostOpsLab Live LLM Prices](https://costopslab.com/badges/models-tracked.svg)](https://costopslab.com/)
[![Cheapest Paid LLM API](https://costopslab.com/badges/cheapest-llm.svg)](https://costopslab.com/guides/cheapest-llm-apis-live-ranking/)
[![Self-Host n8n Save 90% vs Zapier](https://costopslab.com/badges/n8n-vs-zapier.svg)](https://costopslab.com/calculators/automation-cost/)

> **Last automated sync:** `2026-12-20T07:11:53.118Z` • **479 models** across **67 providers**
> Interactive calculators, prompt-cache modeling & side-by-side comparisons: **[costopslab.com](https://costopslab.com/)**

A zero-bloat, MIT-licensed open dataset of live LLM API token pricing (**Input / Output / Prompt Cache Read per 1M tokens** and context windows) refreshed every day via GitHub Actions from official public API metadata.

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

## Flagship Lab Models (Updated 2026-12-20)

| Model | Provider | Input / 1M | Output / 1M | Cache Read / 1M | Context | Interactive Calc |
| :--- | :--- | ---: | ---: | ---: | ---: | :--- |
| **GPT-6.3 Astra** (`openai/gpt-6.3-astra`) | openai | $8 | $40 | $0.4 | 1,050K | [Calculate →](https://costopslab.com/pricing/openai-gpt-6-3-astra/) |
| **GPT-6.2 Astra Pro** (`openai/gpt-6.2-astra-pro`) | openai | $8 | $40 | $0.4 | 1,050K | [Calculate →](https://costopslab.com/pricing/openai-gpt-6-2-astra-pro/) |
| **GPT-6.2 Astra** (`openai/gpt-6.2-astra`) | openai | $8 | $40 | $0.4 | 1,050K | [Calculate →](https://costopslab.com/pricing/openai-gpt-6-2-astra/) |
| **Claude Fable 5.2** (`anthropic/claude-fable-5.2`) | anthropic | $8 | $40 | $0.2 | 1,000K | [Calculate →](https://costopslab.com/pricing/anthropic-claude-fable-5-2/) |
| **Claude Mythos 5.2** (`anthropic/claude-mythos-5.2`) | anthropic | $8 | $40 | $0.2 | 1,000K | [Calculate →](https://costopslab.com/pricing/anthropic-claude-mythos-5-2/) |
| **Claude Mythos 5** (`anthropic/claude-mythos-5`) | anthropic | $10 | $50 | $1 | 1,000K | [Calculate →](https://costopslab.com/pricing/anthropic-claude-mythos-5/) |
| **Gemini Helium** (`google/gemini-helium`) | google | $1.5 | $7.5 | $0.075 | 1,049K | [Calculate →](https://costopslab.com/pricing/google-gemini-helium/) |
| **Nano Banana 3** (`google/gemini-nano-banana-3`) | google | $1.5 | $7.5 | — | 131K | [Calculate →](https://costopslab.com/pricing/google-gemini-nano-banana-3/) |
| **Gemini 4 Neon** (`google/gemini-4-neon`) | google | $3 | $15 | $0.15 | 1,049K | [Calculate →](https://costopslab.com/pricing/google-gemini-4-neon/) |
| **DeepSeek V4.1 Flash 1214** (`deepseek/deepseek-v4.1-flash-1214`) | deepseek | $0.034 | $0.6 | $0.017 | 1,049K | [Calculate →](https://costopslab.com/pricing/deepseek-deepseek-v4-1-flash-1214/) |
| **DeepSeek V4.1 Flash 1017** (`deepseek/deepseek-v4.1-flash-1017`) | deepseek | $0.098 | $0.294 | $0.0029 | 1,049K | [Calculate →](https://costopslab.com/pricing/deepseek-deepseek-v4-1-flash-1017/) |
| **DeepSeek V4.1 Flash** (`deepseek/deepseek-v4.1-flash`) | deepseek | $0.05 | $0.48 | $0.018 | 1,049K | [Calculate →](https://costopslab.com/pricing/deepseek-deepseek-v4-1-flash/) |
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
| 5 | **Nemotron 3.5 Lightning** (`nvidia/nemotron-3.5-lightning`) | [nvidia](https://costopslab.com/models/nvidia/) | $0.02 | $0.096 | **$0.039** | 262K |
| 6 | **Llama 3 8B Lunaris** (`sao10k/l3-lunaris-8b`) | [sao10k](https://costopslab.com/models/sao10k/) | $0.04 | $0.05 | **$0.043** | 8K |
| 7 | **Inkling 2 Mini** (`thinkingmachines/inkling-2-mini`) | [thinkingmachines](https://costopslab.com/models/thinkingmachines/) | $0.025 | $0.099 | **$0.043** | 1,049K |
| 8 | **Qwen4 35B A3B** (`qwen/qwen4-35b-a3b`) | [qwen](https://costopslab.com/models/qwen/) | $0.02 | $0.15 | **$0.052** | 1,049K |
| 9 | **Solar Mini 4.5** (`upstage/solar-mini-4-5`) | [upstage](https://costopslab.com/models/upstage/) | $0.03 | $0.12 | **$0.052** | 524K |
| 10 | **Qwen3.7 Flash** (`qwen/qwen3.7-flash`) | [qwen](https://costopslab.com/models/qwen/) | $0.03 | $0.13 | **$0.055** | 1,000K |
| 11 | **gpt-oss-20b** (`openai/gpt-oss-20b`) | [openai](https://costopslab.com/models/openai/) | $0.03 | $0.13 | **$0.055** | 131K |
| 12 | **Mistral Small 3** (`mistralai/mistral-small-24b-instruct-2501`) | [mistralai](https://costopslab.com/models/mistralai/) | $0.05 | $0.08 | **$0.058** | 33K |
| 13 | **Llama 3.1 8B Instruct** (`meta-llama/llama-3.1-8b-instruct`) | [meta-llama](https://costopslab.com/models/meta-llama/) | $0.05 | $0.08 | **$0.058** | 131K |
| 14 | **Schematron V2 Turbo** (`inference-net/schematron-v2-turbo`) | [inference-net](https://costopslab.com/models/inference-net/) | $0.03 | $0.15 | **$0.06** | 128K |
| 15 | **Nova Micro 1.0** (`amazon/nova-micro-v1`) | [amazon](https://costopslab.com/models/amazon/) | $0.035 | $0.14 | **$0.061** | 128K |
| 16 | **Mistral 5 Nano** (`mistralai/mistral-5-nano`) | [mistralai](https://costopslab.com/models/mistralai/) | $0.042 | $0.12 | **$0.061** | 1,049K |
| 17 | **Gemma 3 4B** (`google/gemma-3-4b-it`) | [google](https://costopslab.com/models/google/) | $0.05 | $0.1 | **$0.063** | 131K |
| 18 | **Command R7B (12-2024)** (`cohere/command-r7b-12-2024`) | [cohere](https://costopslab.com/models/cohere/) | $0.037 | $0.15 | **$0.066** | 128K |
| 19 | **gpt-oss-120b** (`openai/gpt-oss-120b`) | [openai](https://costopslab.com/models/openai/) | $0.037 | $0.17 | **$0.07** | 131K |
| 20 | **Gemma 3 12B** (`google/gemma-3-12b-it`) | [google](https://costopslab.com/models/google/) | $0.05 | $0.15 | **$0.075** | 131K |
| 21 | **Hy-MT2-1.8B** (`tencent/hy-mt2-1.8b`) | [tencent](https://costopslab.com/models/tencent/) | $0.044 | $0.177 | **$0.077** | 8K |
| 22 | **GLM Flash Latest** (`~z-ai/glm-flash-latest`) | [~z-ai](https://costopslab.com/models/~z-ai/) | $0.042 | $0.184 | **$0.077** | 1,049K |
| 23 | **GLM 5.3 Flash** (`z-ai/glm-5.3-flash`) | [z-ai](https://costopslab.com/models/z-ai/) | $0.042 | $0.184 | **$0.077** | 1,049K |
| 24 | **Granite 4.2 8B** (`ibm-granite/granite-4.2-8b`) | [ibm-granite](https://costopslab.com/models/ibm-granite/) | $0.06 | $0.15 | **$0.083** | 131K |
| 25 | **Gemma 4 26B A4B** (`google/gemma-4-26b-a4b-it`) | [google](https://costopslab.com/models/google/) | $0.056 | $0.169 | **$0.084** | 262K |

---

## Production Cost-Control & Self-Hosting Starter Kits
Want to actually cut your AI & automation spend instead of just tracking it?
- **[Free MIT n8n Docker + Caddy Starter Repo](https://github.com/leozhou8966-tech/n8n-docker-caddy-starter)** — self-host n8n with automatic HTTPS on a $5/mo VPS.
- **[AI API Cost Guard & Multi-Model Router Kit ($19)](https://costopslab.com/packs/#ai-cost-guard-kit)** — Cloudflare Worker hard daily USD spend cap + automatic fallback routing.
- **[Self-Hosted n8n Production Starter Pack ($29)](https://costopslab.com/packs/#n8n-production-starter-pack)** — hardened Docker + PostgreSQL + encrypted daily backups + 3 production n8n workflows.
- **[Browse All Kits on CostOpsLab](https://costopslab.com/packs/)** or **[Gumroad Store](https://costopslab.gumroad.com)**.

## Embed Live Pricing Badges in Your README
Copy-paste auto-updating SVG badges from **[costopslab.com/badges](https://costopslab.com/badges/)**.

## License
MIT © [CostOpsLab](https://costopslab.com)
