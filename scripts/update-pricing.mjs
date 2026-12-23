import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');

const FLAGSHIP_PROVIDERS = [
  'openai',
  'anthropic',
  'google',
  'deepseek',
  'x-ai',
  'qwen',
  'mistralai',
  'meta-llama',
  'meta',
  'moonshotai',
  'z-ai',
  'cohere',
  'perplexity',
  'amazon',
  'nvidia',
];

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function roundPrice(n) {
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Number(n.toFixed(4));
}

function fmtUsd(n) {
  if (!Number.isFinite(n) || n <= 0) return '$0';
  if (n < 0.01) return `$${n.toFixed(4)}`;
  if (n < 1) return `$${Number(n.toFixed(3))}`;
  return `$${Number(n.toFixed(2))}`;
}

function csvEscape(v) {
  const s = String(v ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function cleanName(name) {
  return String(name || '').replace(/^[^:]+:\s*/, '').trim() || String(name || '');
}

async function fetchModelsLive() {
  const res = await fetch('https://openrouter.ai/api/v1/models', {
    headers: { 'User-Agent': 'CostOpsLab-Live-Pricing-Tracker/1.0' },
  });
  if (!res.ok) throw new Error(`OpenRouter HTTP ${res.status}`);
  const payload = await res.json();
  const rows = Array.isArray(payload.data) ? payload.data : [];

  return rows
    .filter((m) => m && m.id && m.pricing)
    .map((m) => {
      const promptPer1M = roundPrice(Number(m.pricing.prompt) * 1e6);
      const completionPer1M = roundPrice(Number(m.pricing.completion) * 1e6);
      const rawCache = m.pricing.input_cache_read;
      const cacheReadPer1M =
        rawCache !== undefined && rawCache !== null && Number(rawCache) >= 0
          ? roundPrice(Number(rawCache) * 1e6)
          : null;
      const blendedPer1M = roundPrice(promptPer1M * 0.75 + completionPer1M * 0.25);
      const provider = String(m.id).split('/')[0] || 'other';
      return {
        id: m.id,
        slug: slugify(m.id),
        name: m.name || m.id,
        provider,
        contextLength: Number(m.context_length) || 0,
        promptPer1M,
        completionPer1M,
        blendedPer1M,
        cacheReadPer1M,
        isFree: promptPer1M === 0 && completionPer1M === 0,
        created: Number(m.created) || 0,
      };
    })
    .filter((m) => m.promptPer1M >= 0 && m.completionPer1M >= 0 && m.promptPer1M < 5000);
}

async function readExistingModels() {
  try {
    const raw = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'models.json'), 'utf8'));
    return Array.isArray(raw.models) ? raw.models : [];
  } catch {
    return [];
  }
}

async function main() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const prevModels = await readExistingModels();

  let models;
  try {
    models = await fetchModelsLive();
    console.log(`[update] Fetched ${models.length} live models from OpenRouter API`);
  } catch (err) {
    if (prevModels.length > 0) {
      console.warn(`[update] Live fetch failed (${err.message}); rebuilding from existing snapshot (${prevModels.length} models).`);
      models = prevModels;
    } else {
      throw err;
    }
  }

  if (models.length < 100) {
    throw new Error(`Safety gate: refusing to publish suspiciously small catalog (${models.length} models).`);
  }

  const syncedAt = new Date().toISOString();
  const syncDate = syncedAt.slice(0, 10);

  // Detect real price drops, hikes, delistings, and preserve model firstSeen dates
  const prevMap = new Map(prevModels.map((m) => [m.id, m]));
  const currIds = new Set(models.map((m) => m.id));
  for (const m of models) {
    const old = prevMap.get(m.id);
    m.firstSeen = old?.firstSeen || (m.created > 1_600_000_000 ? new Date(m.created * 1000).toISOString().slice(0, 10) : syncDate);
  }

  const priceDrops = [];
  const priceHikes = [];
  const newModels = [];
  const delistedModels = [];
  if (prevModels.length > 0) {
    for (const m of models) {
      if (m.id.includes(':')) continue;
      const old = prevMap.get(m.id);
      if (!old) {
        newModels.push(m);
      } else if (old.blendedPer1M > 0 && m.blendedPer1M > 0) {
        if (m.blendedPer1M < old.blendedPer1M * 0.95) {
          const pct = Math.round((1 - m.blendedPer1M / old.blendedPer1M) * 100);
          priceDrops.push({ model: m, oldBlended: old.blendedPer1M, pct });
        } else if (m.blendedPer1M > old.blendedPer1M * 1.05) {
          const pct = Math.round((m.blendedPer1M / old.blendedPer1M - 1) * 100);
          priceHikes.push({ model: m, oldBlended: old.blendedPer1M, pct });
        }
      }
    }
    for (const old of prevModels) {
      if (!old.id.includes(':') && !currIds.has(old.id)) {
        delistedModels.push({ id: old.id, name: old.name, provider: old.provider, lastBlendedPer1M: old.blendedPer1M });
      }
    }
  }

  const providers = Array.from(new Set(models.map((m) => m.provider))).sort();

  // Compute Standardized Daily AI API Price Index (fixed methodology across canonical paid models)
  const canonicalPaid = models.filter((m) => !m.isFree && m.blendedPer1M > 0 && !m.id.includes(':') && !m.id.startsWith('~'));
  const sortedBlended = [...canonicalPaid].map((m) => m.blendedPer1M).sort((a, b) => a - b);
  const medianBlendedPer1M = sortedBlended.length ? sortedBlended[Math.floor(sortedBlended.length / 2)] : 0;
  const p25BlendedPer1M = sortedBlended.length ? sortedBlended[Math.floor(sortedBlended.length * 0.25)] : 0;
  const cheapestPaidPer1M = sortedBlended[0] || 0;
  const calcMonthly = (m, reqDay, inTok, outTok, cacheHit) => {
    const reqMo = reqDay * 30;
    const cRate = m.cacheReadPer1M !== null ? m.cacheReadPer1M : m.promptPer1M;
    return Number(
      (
        ((reqMo * inTok * (1 - cacheHit)) / 1e6) * m.promptPer1M +
        ((reqMo * inTok * cacheHit) / 1e6) * cRate +
        ((reqMo * outTok) / 1e6) * m.completionPer1M
      ).toFixed(2)
    );
  };
  const medianOf = (vals) => {
    const s = [...vals].sort((a, b) => a - b);
    return s.length ? s[Math.floor(s.length / 2)] : 0;
  };
  const supportMonthlyMedianUsd = medianOf(canonicalPaid.map((m) => calcMonthly(m, 5000, 1500, 400, 0.5)));
  const codingMonthlyMedianUsd = medianOf(canonicalPaid.map((m) => calcMonthly(m, 1000, 8000, 1500, 0.65)));
  const ragMonthlyMedianUsd = medianOf(canonicalPaid.map((m) => calcMonthly(m, 3000, 4000, 600, 0.4)));

  let indexHistory = [];
  try {
    indexHistory = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'price-index-history.json'), 'utf8'));
    if (!Array.isArray(indexHistory)) indexHistory = [];
  } catch {
    indexHistory = [];
  }
  const todaySnapshot = {
    date: syncDate,
    syncedAt,
    canonicalPaidCount: canonicalPaid.length,
    medianBlendedPer1M,
    p25BlendedPer1M,
    cheapestPaidPer1M,
    workloads: {
      supportBot5kDayUsd: supportMonthlyMedianUsd,
      codingAgent1kDayUsd: codingMonthlyMedianUsd,
      ragPipeline3kDayUsd: ragMonthlyMedianUsd,
    },
  };
  const existingIdx = indexHistory.findIndex((x) => x.date === syncDate);
  if (existingIdx >= 0) indexHistory[existingIdx] = todaySnapshot;
  else indexHistory.push(todaySnapshot);
  indexHistory = indexHistory.slice(-365);
  await fs.writeFile(path.join(DATA_DIR, 'price-index-history.json'), JSON.stringify(indexHistory, null, 2) + '\n', 'utf8');

  // Append structured lifecycle changelog JSON
  let lifecycleLog = { updatedAt: syncedAt, entries: [] };
  try {
    const rawLog = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'price-changelog.json'), 'utf8'));
    if (Array.isArray(rawLog.entries)) lifecycleLog.entries = rawLog.entries;
  } catch {
    // initialize fresh
  }
  if (priceDrops.length || priceHikes.length || newModels.length || delistedModels.length || lifecycleLog.entries.length === 0) {
    lifecycleLog.entries = lifecycleLog.entries.filter((e) => e.date !== syncDate);
    lifecycleLog.entries.unshift({
      date: syncDate,
      totalModels: models.length,
      priceDrops: priceDrops.slice(0, 25).map((d) => ({ id: d.model.id, oldBlended: d.oldBlended, newBlended: d.model.blendedPer1M, pct: -d.pct })),
      priceHikes: priceHikes.slice(0, 25).map((d) => ({ id: d.model.id, oldBlended: d.oldBlended, newBlended: d.model.blendedPer1M, pct: d.pct })),
      added: newModels.slice(0, 40).map((m) => ({ id: m.id, promptPer1M: m.promptPer1M, completionPer1M: m.completionPer1M })),
      delisted: delistedModels.slice(0, 40),
    });
    lifecycleLog.entries = lifecycleLog.entries.slice(0, 180);
  }
  lifecycleLog.updatedAt = syncedAt;
  await fs.writeFile(path.join(DATA_DIR, 'price-changelog.json'), JSON.stringify(lifecycleLog, null, 2) + '\n', 'utf8');

  // Save clean JSON
  const jsonOut = {
    source: 'OpenRouter Public Models API via CostOpsLab',
    website: 'https://costopslab.com',
    syncedAt,
    totalModels: models.length,
    totalProviders: providers.length,
    priceIndex: todaySnapshot,
    models,
  };
  await fs.writeFile(path.join(DATA_DIR, 'models.json'), JSON.stringify(jsonOut, null, 2) + '\n', 'utf8');

  // Select flagship models (top 3 newest canonical paid per major lab — matches CostOpsLab /pricing/<slug>/)
  const flagshipRows = [];
  const flagshipSlugs = new Set();
  for (const prov of ['openai', 'anthropic', 'google', 'deepseek', 'x-ai', 'qwen', 'mistralai', 'meta-llama']) {
    const byProv = canonicalPaid
      .filter((m) => m.provider === prov)
      .sort((a, b) => (b.created || 0) - (a.created || 0))
      .slice(0, 3);
    for (const m of byProv) {
      flagshipRows.push(m);
      flagshipSlugs.add(m.slug);
    }
  }

  // Save clean CSV
  const csvHeader = 'id,name,provider,prompt_per_1m_usd,completion_per_1m_usd,blended_3to1_per_1m_usd,cache_read_per_1m_usd,context_length,is_free,first_seen,calculator_url';
  const csvLines = [csvHeader];
  for (const m of models) {
    const calcUrl = flagshipSlugs.has(m.slug)
      ? `https://costopslab.com/pricing/${m.slug}/`
      : `https://costopslab.com/models/${m.provider}/`;
    csvLines.push(
      [
        m.id,
        m.name,
        m.provider,
        m.promptPer1M,
        m.completionPer1M,
        m.blendedPer1M,
        m.cacheReadPer1M ?? '',
        m.contextLength,
        m.isFree,
        m.firstSeen || syncDate,
        calcUrl,
      ]
        .map(csvEscape)
        .join(',')
    );
  }
  await fs.writeFile(path.join(DATA_DIR, 'llm-api-pricing.csv'), csvLines.join('\n') + '\n', 'utf8');

  const cheapest25 = [...canonicalPaid]
    .sort((a, b) => a.blendedPer1M - b.blendedPer1M)
    .slice(0, 25);

  const readme = `# Live LLM API Pricing Dataset & Price Index (${models.length}+ Models, Auto-Updated Daily)

[![CostOpsLab Live LLM Prices](https://costopslab.com/badges/models-tracked.svg)](https://costopslab.com/)
[![Cheapest Paid LLM API](https://costopslab.com/badges/cheapest-llm.svg)](https://costopslab.com/guides/cheapest-llm-apis-live-ranking/)
[![Self-Host n8n Save 90% vs Zapier](https://costopslab.com/badges/n8n-vs-zapier.svg)](https://costopslab.com/calculators/automation-cost/)

> **Last automated sync:** \`${syncedAt}\` • **${models.length} models** across **${providers.length} providers**
> **Today's Standardized AI API Price Index:** Median paid model = **${fmtUsd(medianBlendedPer1M)}/1M** blended • 25th percentile = **${fmtUsd(p25BlendedPer1M)}/1M** • Cheapest paid = **${fmtUsd(cheapestPaidPer1M)}/1M**
> Interactive calculators & client margin stress-testing: **[costopslab.com](https://costopslab.com/)**

An MIT-licensed, zero-dependency open dataset of public LLM API token pricing (**Input / Output / Prompt Cache Read per 1M tokens**, context windows, \`firstSeen\` lifecycle dates, and daily historical workload index snapshots), refreshed every 24 hours via GitHub Actions.

> **Caveat:** Public list prices from OpenRouter's public \`/api/v1/models\` catalog — excludes enterprise committed-use contracts, async batch API tiers, and regional taxes. If upstream fails or returns \`<100\` models, our safety gate preserves the last verified snapshot rather than publishing corrupt data.

## Direct Raw Data & Workflow Endpoints (No Auth, Free to Fetch)
- **Live CSV (Pandas / DuckDB / Sheets):** [\`data/llm-api-pricing.csv\`](./data/llm-api-pricing.csv)  
  \`https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/llm-api-pricing.csv\`
- **Live Models JSON:** [\`data/models.json\`](./data/models.json)  
  \`https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/models.json\`
- **Historical AI API Price Index JSON (Daily Snapshots):** [\`data/price-index-history.json\`](./data/price-index-history.json)  
  \`https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/price-index-history.json\`
- **Model Lifecycle & Price Diff Log JSON:** [\`data/price-changelog.json\`](./data/price-changelog.json)  
  \`https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/price-changelog.json\`
- **Free 18-Node n8n Multi-Provider Spend Alert Workflow:** [\`workflows/multi-provider-ai-cost-guard-v2.json\`](./workflows/multi-provider-ai-cost-guard-v2.json)

## Quickstart Code Examples (Use Without Leaving Your Terminal)

### JavaScript / TypeScript / Node.js (\`fetch\`)
\`\`\`js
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
\`\`\`

### Python (\`requests\` or \`pandas\`)
\`\`\`python
import pandas as pd

CSV_URL = "https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/llm-api-pricing.csv"
df = pd.read_csv(CSV_URL)

# Filter canonical paid models with >= 200K context window and sort by 3:1 blended price
paid_long_ctx = df[(~df["is_free"]) & (~df["id"].str.contains(":")) & (df["context_length"] >= 200_000)]
print(paid_long_ctx[["id", "prompt_per_1m_usd", "completion_per_1m_usd", "cache_read_per_1m_usd", "blended_3to1_per_1m_usd"]]
      .sort_values("blended_3to1_per_1m_usd")
      .head(10)
      .to_string(index=False))
\`\`\`

## Data Schema Reference (\`data/models.json\`)

| Field | Type | Description |
| :--- | :--- | :--- |
| \`id\` | \`string\` | Canonical provider/model slug (e.g. \`anthropic/claude-sonnet-5.6\`). Variants with \`:\` denote \`:free\`/\`:extended\` endpoints. |
| \`provider\` | \`string\` | Upstream provider namespace (\`openai\`, \`anthropic\`, \`google\`, \`deepseek\`, etc.). |
| \`promptPer1M\` | \`number\` | Standard uncached input price in USD per 1,000,000 tokens. |
| \`completionPer1M\` | \`number\` | Output / completion price in USD per 1,000,000 tokens. |
| \`cacheReadPer1M\` | \`number \\| null\` | Discounted prompt-cache read price per 1M tokens (\`null\` if provider lists no cache discount). |
| \`blendedPer1M\` | \`number\` | Standardized 3:1 input-to-output blended rate (\`0.75 * promptPer1M + 0.25 * completionPer1M\`). |
| \`contextLength\` | \`number\` | Maximum context window in tokens. |
| \`firstSeen\` | \`string\` | ISO date (\`YYYY-MM-DD\`) when the model first entered the dataset or upstream \`created\` timestamp. |

## Free Interactive Web Calculators
- **[AI Automation Project Profit & Margin Calculator](https://costopslab.com/calculators/ai-automation-profit/)** — stress-test monthly client retainer margins across LLM calls, retry loops, 2×–5× volume surges, and VPS/support costs.
- **[Live ${models.length}+ LLM API Cost Calculator](https://costopslab.com/)** — adjust requests/day, input/output tokens, and prompt cache hit rate.
- **[Zapier vs Make vs Self-Hosted n8n TCO Calculator](https://costopslab.com/calculators/automation-cost/)** — see when self-hosting cuts workflow bills by 90%+.
- **[Free 18-Node n8n Multi-Provider Spend Guard](https://costopslab.com/templates/multi-provider-ai-cost-guard/)** — hourly OpenRouter + OpenAI + Anthropic spend alerts with 6h Slack/Telegram deduplication.
- **[Daily LLM Price Change Radar & Historical Index](https://costopslab.com/price-changes/)** — track daily cuts, new launches, and standardized workload cost trends.

---

## Flagship Lab Models (Updated ${syncDate})

| Model | Provider | Input / 1M | Output / 1M | Cache Read / 1M | Context | Interactive Calc |
| :--- | :--- | ---: | ---: | ---: | ---: | :--- |
${flagshipRows
  .map(
    (m) =>
      `| **${cleanName(m.name)}** (\`${m.id}\`) | ${m.provider} | ${fmtUsd(m.promptPer1M)} | ${fmtUsd(m.completionPer1M)} | ${m.cacheReadPer1M !== null ? fmtUsd(m.cacheReadPer1M) : '—'} | ${m.contextLength ? `${Math.round(m.contextLength / 1000).toLocaleString('en-US')}K` : '—'} | [Calculate →](https://costopslab.com/pricing/${m.slug}/) |`
  )
  .join('\n')}

---

## Top 25 Cheapest Paid LLM APIs Right Now

| # | Model | Provider | Input / 1M | Output / 1M | Blended (3:1) | Context |
| ---: | :--- | :--- | ---: | ---: | ---: | ---: |
${cheapest25
  .map(
    (m, i) =>
      `| ${i + 1} | **${cleanName(m.name)}** (\`${m.id}\`) | [${m.provider}](https://costopslab.com/models/${m.provider}/) | ${fmtUsd(m.promptPer1M)} | ${fmtUsd(m.completionPer1M)} | **${fmtUsd(m.blendedPer1M)}** | ${m.contextLength ? `${Math.round(m.contextLength / 1000).toLocaleString('en-US')}K` : '—'} |`
  )
  .join('\n')}

---

## Self-Hosting & Cost-Guard Templates
- **[Free MIT n8n + Postgres + Caddy Starter](https://github.com/leozhou8966-tech/n8n-docker-caddy-starter)** — minimal Docker Compose setup for a \$6/mo VPS (free, MIT).
- **[Free 18-Node n8n Multi-Provider Spend Guard JSON](./workflows/multi-provider-ai-cost-guard-v2.json)** — import directly into n8n (free, MIT).
- **[Optional Production Starter Kits (\$19–\$39)](https://costopslab.com/packs/)** (also on [Gumroad](https://costopslab.gumroad.com)) — adds automated Postgres backup + restore scripts, a Cloudflare Worker daily USD spend circuit-breaker & fallback router (supports SSE \`stream: true\`), and 3 operational n8n workflows.

## Embed Live Pricing Badges in Your README
Copy-paste auto-updating SVG badges from **[costopslab.com/badges](https://costopslab.com/badges/)**.

## License
MIT © [CostOpsLab](https://costopslab.com)
`;

  await fs.writeFile(path.join(ROOT, 'README.md'), readme, 'utf8');

  // Maintain CHANGELOG.md
  let changelog = '';
  try {
    changelog = await fs.readFile(path.join(ROOT, 'CHANGELOG.md'), 'utf8');
  } catch {
    changelog = '# Live LLM API Pricing Changelog\n\nAutomatically tracks notable model launches and >5% price cuts detected during daily syncs.\n\n';
  }
  if (priceDrops.length > 0 || newModels.length > 0 || !changelog.includes(`## ${syncDate}`)) {
    const entryLines = [`## ${syncDate} (${models.length} models tracked)`];
    if (priceDrops.length > 0) {
      entryLines.push('### Price Cuts Detected (>5%)');
      for (const d of priceDrops.slice(0, 10)) {
        entryLines.push(`- **${d.model.name}** (\`${d.model.id}\`): blended ${fmtUsd(d.oldBlended)} -> **${fmtUsd(d.model.blendedPer1M)}**/1M (-${d.pct}%)`);
      }
    }
    if (newModels.length > 0) {
      entryLines.push(`### Newly Added Models (${newModels.length})`);
      for (const nm of newModels.slice(0, 10)) {
        entryLines.push(`- **${nm.name}** (\`${nm.id}\`): ${fmtUsd(nm.promptPer1M)} in / ${fmtUsd(nm.completionPer1M)} out per 1M`);
      }
    }
    if (priceDrops.length === 0 && newModels.length === 0) {
      entryLines.push(`- Initialized live tracker snapshot with **${models.length} models** across **${providers.length} providers** ([CSV](./data/llm-api-pricing.csv) | [JSON](./data/models.json)).`);
    }
    const headerEnd = changelog.indexOf('\n\n') + 2;
    changelog =
      changelog.slice(0, headerEnd) +
      entryLines.join('\n') +
      '\n\n' +
      changelog.slice(headerEnd);
    await fs.writeFile(path.join(ROOT, 'CHANGELOG.md'), changelog, 'utf8');
  }

  console.log(`[update] Generated README.md, data/models.json, data/llm-api-pricing.csv, CHANGELOG.md`);
}

main().catch((err) => {
  console.error('[update] Fatal:', err);
  process.exit(1);
});
