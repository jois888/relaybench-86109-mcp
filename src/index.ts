#!/usr/bin/env node
/**
 * relaybench-86109-mcp — Independent AI API Relay Rankings & Upstream Status MCP Server
 * Official Web Platform: https://86109.com/
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const WEB_ORIGIN = "https://86109.com";
const SUMMARY_URL = `${WEB_ORIGIN}/api/v1/summary.json`;
const PROVIDERS_URL = `${WEB_ORIGIN}/api/v1/providers.json`;
const STATUS_URL = `${WEB_ORIGIN}/api/v1/status.json`;

interface TopProvider {
  rank: number;
  name: string;
  domain: string;
  composite: number;
  uptime: number;
  latency_sec: number;
}

interface SummaryPayload {
  site: string;
  site_name: string;
  generated_at: string;
  stats: {
    total_providers: number;
    healthy_providers: number;
    total_models: number;
    avg_uptime: number;
    avg_latency_ms: number;
  };
  upstream_status: Array<{
    vendor: string;
    state: string;
    detail: string;
    url: string;
  }>;
  community_audit?: Record<string, unknown>;
  top_providers: TopProvider[];
}

interface ProviderDetail {
  slug: string;
  name: string;
  domain: string;
  website: string;
  api_base: string;
  category: string;
  verification: string;
  region: string;
  protocols: string[];
  families: string[];
  price_multiplier: number;
  purity_baseline: number;
  payment: string[];
  refund: boolean;
  invoice: boolean;
  channel_label: string;
  desc?: Record<string, string>;
}

interface StatusPayload {
  updated_at: string;
  upstream: Array<{
    vendor: string;
    state: string;
    detail: string;
    url: string;
  }>;
}

async function fetchJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "relaybench-86109-mcp/1.0.0 (+https://86109.com)",
        Accept: "application/json",
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} fetching ${url}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

const server = new McpServer({
  name: "relaybench-86109-mcp",
  version: "1.0.0",
});

// 1. Live relay station rankings
server.tool(
  "get_relay_rankings",
  "Get the latest independent AI API relay station rankings from 86109.com (benchmarked every 30 minutes across 24 OpenAI, Claude, Gemini & DeepSeek relays) with composite score, uptime %, and response latency.",
  {
    limit: z
      .number()
      .int()
      .min(1)
      .max(24)
      .default(10)
      .describe("Number of top providers to return (1-24)"),
  },
  async ({ limit }) => {
    const data = await fetchJson<SummaryPayload>(SUMMARY_URL);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              source: "86109 AI Relay Review (https://86109.com)",
              generatedAt: data.generated_at,
              overviewStats: data.stats,
              topProviders: (data.top_providers ?? []).slice(0, limit),
              rankingsWebUrl: `${WEB_ORIGIN}/`,
              compareWebUrl: `${WEB_ORIGIN}/compare/`,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// 2. Filter & compare relay providers by model family, protocol, or pricing
server.tool(
  "filter_relay_providers",
  "Filter and compare AI API relay stations by model family (OpenAI, Claude, Gemini, DeepSeek), protocol, max price multiplier, or keyword, returning verified pricing multipliers, purity baselines, and payment/invoice support.",
  {
    family: z
      .string()
      .optional()
      .describe("Model family filter (e.g. OpenAI, Claude, Gemini, DeepSeek, GLM, Qwen)"),
    maxPriceMultiplier: z
      .number()
      .positive()
      .optional()
      .describe("Optional maximum price multiplier vs official pricing (e.g. 1.0)"),
    query: z
      .string()
      .optional()
      .describe("Optional provider name, slug, or domain keyword"),
    limit: z
      .number()
      .int()
      .min(1)
      .max(24)
      .default(10)
      .describe("Maximum providers to return"),
  },
  async ({ family, maxPriceMultiplier, query, limit }) => {
    const providers = await fetchJson<ProviderDetail[]>(PROVIDERS_URL);
    let list = providers;

    if (family) {
      const f = family.toLowerCase();
      list = list.filter((p) =>
        (p.families ?? []).some((x) => x.toLowerCase().includes(f))
      );
    }
    if (maxPriceMultiplier !== undefined) {
      list = list.filter(
        (p) =>
          typeof p.price_multiplier === "number" &&
          p.price_multiplier <= maxPriceMultiplier
      );
    }
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          p.domain.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => (b.purity_baseline ?? 0) - (a.purity_baseline ?? 0));

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              source: "86109 AI Relay Review (https://86109.com/compare/)",
              matchedCount: list.length,
              providers: list.slice(0, limit).map((p) => ({
                slug: p.slug,
                name: p.name,
                domain: p.domain,
                region: p.region,
                verification: p.verification,
                channelLabel: p.channel_label,
                protocols: p.protocols,
                families: p.families,
                priceMultiplier: p.price_multiplier,
                purityBaseline: p.purity_baseline,
                payment: p.payment,
                invoice: p.invoice,
                refund: p.refund,
                summaryEn: p.desc?.en ?? "",
              })),
              compareWebUrl: `${WEB_ORIGIN}/compare/`,
              guidesWebUrl: `${WEB_ORIGIN}/guides/`,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// 3. Upstream API health & community model purity audit
server.tool(
  "get_upstream_status",
  "Check real-time official upstream API status for OpenAI, Anthropic Claude, and Google Gemini along with 86109.com community model purity & anti-spoofing audit metrics.",
  {},
  async () => {
    const [status, summary] = await Promise.all([
      fetchJson<StatusPayload>(STATUS_URL),
      fetchJson<SummaryPayload>(SUMMARY_URL),
    ]);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              source: "86109 AI Relay Review (https://86109.com)",
              updatedAt: status.updated_at,
              upstream: status.upstream,
              communityPurityAudit: summary.community_audit ?? {},
              webUrl: `${WEB_ORIGIN}/`,
              englishWebUrl: `${WEB_ORIGIN}/en/`,
              japaneseWebUrl: `${WEB_ORIGIN}/ja/`,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("relaybench-86109-mcp fatal error:", err);
  process.exit(1);
});
