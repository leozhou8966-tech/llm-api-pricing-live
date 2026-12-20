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

  // Detect real price drops and new models vs previous snapshot
  const prevMap = new Map(prevModels.map((m) => [m.id, m]));
  const priceDrops = [];
  const newModels = [];
  if (prevModels.length > 0) {
    for (const m of models) {
      if (m.id.includes(':')) continue;
      const old = prevMap.get(m.id);
      if (!old) {
        newModels.push(m);
      } else if (old.blendedPer1M > 0 && m.blendedPer1M > 0 && m.blendedPer1M < old.blendedPer1M * 0.95) {
        const pct = Math.round((1 - m.blendedPer1M / old.blendedPer1M) * 100);
        priceDrops.push({ model: m, oldBlended: old.blendedPer1M, pct });
      }
    }
  }

  const providers = Array.from(new Set(models.map((m) => m.provider))).sort();

  // Save clean JSON
  const jsonOut = {
    source: 'OpenRouter Public Models API via CostOpsLab',
    website: 'https://costopslab.com',
    syncedAt,
    totalModels: models.length,
    totalProviders: providers.length,
    models,
  };
  await fs.writeFile(path.join(DATA_DIR, 'models.json'), JSON.stringify(jsonOut, null, 2) + '\n', 'utf8');

  // Select flagship models (top 3 newest canonical paid per major lab — matches CostOpsLab /pricing/<slug>/)
  const canonicalPaid = models.filter((m) => !m.isFree && m.blendedPer1M > 0 && !m.id.includes(':'));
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
  const csvHeader = 'id,name,provider,prompt_per_1m_usd,completion_per_1m_usd,blended_3to1_per_1m_usd,cache_read_per_1m_usd,context_length,is_free,calculator_url';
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

  const readme = `# Live LLM API Pricing Tracker (${models.length}+ Models, Auto-Updated Daily)

[![CostOpsLab Live LLM Prices](https://costopslab.com/badges/models-tracked.svg)](https://costopslab.com/)
[![Cheapest Paid LLM API](https://costopslab.com/badges/cheapest-llm.svg)](https://costopslab.com/guides/cheapest-llm-apis-live-ranking/)
[![Self-Host n8n Save 90% vs Zapier](https://costopslab.com/badges/n8n-vs-zapier.svg)](https://costopslab.com/calculators/automation-cost/)

> **Last automated sync:** \`${syncedAt}\` • **${models.length} models** across **${providers.length} providers**
> Interactive calculators, prompt-cache modeling & side-by-side comparisons: **[costopslab.com](https://costopslab.com/)**

A zero-bloat, MIT-licensed open dataset of live LLM API token pricing (**Input / Output / Prompt Cache Read per 1M tokens** and context windows) refreshed every day via GitHub Actions from official public API metadata.

## Direct Raw Data Endpoints (Free to Use)
- **CSV (Excel / Pandas / DuckDB):** [\`data/llm-api-pricing.csv\`](./data/llm-api-pricing.csv) — raw: \`https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/llm-api-pricing.csv\`
- **JSON (Apps / Scripts):** [\`data/models.json\`](./data/models.json) — raw: \`https://raw.githubusercontent.com/leozhou8966-tech/llm-api-pricing-live/main/data/models.json\`
- **AI Agent Reference (\`llms-full.txt\`):** https://costopslab.com/llms-full.txt

## Interactive Cost Calculators (Free Web Tools)
- **[Live 470+ LLM API Cost Calculator](https://costopslab.com/)** — adjust requests/day, input/output tokens, and prompt cache hit rate.
- **[Zapier vs Make vs Self-Hosted n8n Calculator](https://costopslab.com/calculators/automation-cost/)** — see when self-hosting cuts workflow bills by 90%+.
- **[AI Voice Agent Cost Estimator](https://costopslab.com/calculators/ai-voice-agent-cost/)** — per-minute TCO across TTS, STT, telephony & LLM.
- **[Daily LLM Price Change Radar](https://costopslab.com/price-changes/)** — track recent cuts and newly added models.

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

## Production Cost-Control & Self-Hosting Starter Kits
Want to actually cut your AI & automation spend instead of just tracking it?
- **[Free MIT n8n Docker + Caddy Starter Repo](https://github.com/leozhou8966-tech/n8n-docker-caddy-starter)** — self-host n8n with automatic HTTPS on a \$5/mo VPS.
- **[AI API Cost Guard & Multi-Model Router Kit (\$19)](https://costopslab.com/packs/#ai-cost-guard-kit)** — Cloudflare Worker hard daily USD spend cap + automatic fallback routing.
- **[Self-Hosted n8n Production Starter Pack (\$29)](https://costopslab.com/packs/#n8n-production-starter-pack)** — hardened Docker + PostgreSQL + encrypted daily backups + 3 production n8n workflows.
- **[Browse All Kits on CostOpsLab](https://costopslab.com/packs/)** or **[Gumroad Store](https://costopslab.gumroad.com)**.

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
