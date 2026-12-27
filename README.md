# relaybench-86109-mcp — Independent AI API Relay Station Benchmark MCP Server

[![Website](https://img.shields.io/badge/Live%20Rankings-86109.com-0ea5e9?style=flat-square)](https://86109.com/)
[![JSON API](https://img.shields.io/badge/30m%20Benchmark-summary.json-10b981?style=flat-square)](https://86109.com/api/v1/summary.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

> **Benchmark 24 live OpenAI, Anthropic Claude, Google Gemini & DeepSeek API relay providers every 30 minutes — directly inside Claude Code, Cursor, Windsurf, Cline, or Antigravity.**  
> Powered by **[86109 AI Relay Review (86109.com)](https://86109.com/)**.

- **简体中文综合测评榜**: [https://86109.com/](https://86109.com/)
- **English Live Benchmarks**: [https://86109.com/en/](https://86109.com/en/)
- **繁體中文測評榜**: [https://86109.com/zh-tw/](https://86109.com/zh-tw/)
- **日本語 AI API 中継ベンチマーク**: [https://86109.com/ja/](https://86109.com/ja/)
- **Side-by-Side Relay Comparison**: [https://86109.com/compare/](https://86109.com/compare/)
- **API Guides & Anti-Spoofing Docs**: [https://86109.com/guides/](https://86109.com/guides/)

---

## 3 Built-in MCP Tools

| Tool Name | What It Does | Direct Web Page |
| :--- | :--- | :--- |
| `get_relay_rankings` | Top live AI API relay stations ranked by composite score, uptime %, and response latency | [86109.com](https://86109.com/) |
| `filter_relay_providers` | Filter providers by model family (`OpenAI`/`Claude`/`Gemini`/`DeepSeek`), price multiplier, purity & payment methods | [86109.com/compare/](https://86109.com/compare/) |
| `get_upstream_status` | Live official OpenAI / Claude / Gemini upstream status + community model purity pass rates | [86109.com/en/](https://86109.com/en/) |

---

## Quick Start (Claude Desktop / Cursor / Windsurf / Antigravity)

Add to your MCP configuration (`claude_desktop_config.json` or `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "relaybench-86109": {
      "command": "npx",
      "args": ["-y", "relaybench-86109-mcp"]
    }
  }
}
```

### Local Development

```bash
npm install
npm run build
npm start
```

## License

MIT © [86109 AI Relay Review](https://86109.com/)
