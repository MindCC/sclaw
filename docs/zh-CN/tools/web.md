---
summary: "Web 搜索与抓取工具（默认 Kimi，并支持 Brave、Gemini、Grok、MCP、Perplexity）"
read_when:
  - 你想启用 web_search 或 web_fetch
  - 你想把默认搜索切到更适合国内的方案
  - 你想通过 mcporter 接入 MCP 搜索服务
title: "Web 工具"
---

# Web 工具

OpenClaw 提供两个轻量 Web 工具：

- `web_search`：使用配置好的搜索 provider 联网搜索
- `web_fetch`：直接抓取网页并提取可读正文

它们不是浏览器自动化。遇到强依赖 JavaScript 或登录态的网站，请改用 [浏览器工具](/tools/browser)。

## 搜索 provider

这个版本现在默认推荐并优先使用 **Kimi（Moonshot）**。

| Provider | 返回形式 | 说明 | 凭据 |
| --- | --- | --- | --- |
| **Kimi** | AI 汇总答案 + 引用 | 当前默认方案，更适合国内网络环境 | `KIMI_API_KEY` / `MOONSHOT_API_KEY` |
| **MCP Search** | 结构化结果或文本 | 通过 `mcporter` 接你自己的 MCP 搜索服务 | OpenClaw 本身不要求 API Key |
| **Brave** | 结构化结果 | 过滤参数最完整 | `BRAVE_API_KEY` |
| **Perplexity** | 结构化结果或 AI 答案 | 可走原生 Search API，也可走 OpenRouter 兼容路径 | `PERPLEXITY_API_KEY` / `OPENROUTER_API_KEY` |
| **Gemini** | AI 汇总答案 + 引用 | 使用 Google Search grounding | `GEMINI_API_KEY` |
| **Grok** | AI 汇总答案 + 引用 | 使用 xAI 联网搜索 | `XAI_API_KEY` |

### 自动检测顺序

如果没有显式设置 `tools.web.search.provider`，运行时会按下面顺序自动检测：

1. `kimi`
2. `gemini`
3. `perplexity`
4. `grok`
5. `brave`

如果都没检测到，就回退到 `kimi`，并返回配置提示。

## 推荐配置方式

直接运行：

`openclaw configure --section web`

现在向导里可以直接选择：

- `Kimi (Moonshot)`：默认推荐
- `MCP Search`：接你自己的 MCP 搜索服务
- `Brave`、`Perplexity`、`Gemini`、`Grok`

## 配置示例

### Kimi

```json5
{
  tools: {
    web: {
      search: {
        enabled: true,
        provider: "kimi",
        kimi: {
          apiKey: "sk-...",
          baseUrl: "https://api.moonshot.ai/v1",
          model: "moonshot-v1-128k"
        }
      }
    }
  }
}
```

### MCP Search

```json5
{
  tools: {
    web: {
      search: {
        enabled: true,
        provider: "mcp",
        mcp: {
          command: "mcporter",
          selector: "web.search"
        }
      }
    }
  }
}
```

如果你的 MCP 工具需要包一层启动器，也可以这样写：

```json5
{
  tools: {
    web: {
      search: {
        provider: "mcp",
        mcp: {
          command: "pnpm",
          args: ["dlx", "mcporter"],
          selector: "search.web",
          env: {
            SEARCH_API_KEY: "..."
          }
        }
      }
    }
  }
}
```

## web_search 的要求

- `tools.web.search.enabled` 不能为 `false`
- 不同 provider 的要求：
  - `kimi`：配置 `KIMI_API_KEY`、`MOONSHOT_API_KEY` 或 `tools.web.search.kimi.apiKey`
  - `mcp`：配置 `tools.web.search.mcp.selector`，并保证 `mcporter` 可用
  - `brave`：配置 `BRAVE_API_KEY` 或 `tools.web.search.apiKey`
  - `perplexity`：配置 `PERPLEXITY_API_KEY`、`OPENROUTER_API_KEY` 或 `tools.web.search.perplexity.apiKey`
  - `gemini`：配置 `GEMINI_API_KEY` 或 `tools.web.search.gemini.apiKey`
  - `grok`：配置 `XAI_API_KEY` 或 `tools.web.search.grok.apiKey`

## web_search 参数

通用参数：

- `query`
- `count`
- `country`
- `language`
- `freshness`
- `date_after`
- `date_before`

额外说明：

- Brave 还支持 `ui_lang` 和 `llm-context` 模式。
- Perplexity 原生 Search API 还支持 `domain_filter`、`max_tokens`、`max_tokens_per_page`。
- MCP provider 会把 `query`、`count`、`country`、`language`、`freshness`、`date_after`、`date_before`、`domain_filter` 原样转发给你的 MCP 搜索工具（前提是你的 MCP 服务支持这些参数）。

## web_fetch

`web_fetch` 仍然默认免 key，可选接入 Firecrawl 作为回退。

另见：

- [Brave Search](/brave-search)
- [Perplexity Search](/perplexity)
- [工具总览](/tools)
