---
summary: "Web search + fetch tools (Kimi default, plus Brave, Gemini, Grok, MCP, and Perplexity providers)"
read_when:
  - You want to enable web_search or web_fetch
  - You need to choose a search provider for web_search
  - You want to wire an MCP search service through mcporter
title: "Web Tools"
---

# Web tools

OpenClaw ships two lightweight web tools:

- `web_search` - Search the web using your configured provider.
- `web_fetch` - HTTP fetch + readable extraction (HTML to markdown/text).

These are not browser automation. For JS-heavy sites or logins, use the [Browser tool](/tools/browser).

## Search providers

OpenClaw now defaults to **Kimi (Moonshot)** when no provider is explicitly set.

| Provider | Result shape | Notes | Credentials |
| --- | --- | --- | --- |
| **Kimi** | AI answer + citations | Default in this build; works well in mainland China | `KIMI_API_KEY` / `MOONSHOT_API_KEY` |
| **MCP Search** | Structured results or text | Bring your own MCP search tool via `mcporter` | No API key required by OpenClaw |
| **Brave** | Structured results | Best built-in filters (`country`, `language`, `ui_lang`, time) | `BRAVE_API_KEY` |
| **Perplexity** | Structured results or AI answer | Native Search API or OpenRouter/Sonar compatibility | `PERPLEXITY_API_KEY` / `OPENROUTER_API_KEY` |
| **Gemini** | AI answer + citations | Uses Google Search grounding | `GEMINI_API_KEY` |
| **Grok** | AI answer + citations | Uses xAI web-grounded responses | `XAI_API_KEY` |

### Auto-detection order

If `tools.web.search.provider` is omitted, OpenClaw checks providers in this order:

1. `kimi`
2. `gemini`
3. `perplexity`
4. `grok`
5. `brave`

If no keys are found, it falls back to `kimi` and returns a setup hint.

## Recommended setup

Use `openclaw configure --section web`.

The wizard now lets you choose:

- `Kimi (Moonshot)` for the default China-friendly path
- `MCP Search` if you already have an MCP search service
- `Brave`, `Perplexity`, `Gemini`, or `Grok` when those better fit your stack

## Config examples

### Kimi (default)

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
          model: "moonshot-v1-128k",
        },
      },
    },
  },
}
```

### MCP Search via mcporter

```json5
{
  tools: {
    web: {
      search: {
        enabled: true,
        provider: "mcp",
        mcp: {
          command: "mcporter",
          selector: "web.search",
        },
      },
    },
  },
}
```

If your MCP tool is launched through a wrapper, add `args`:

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

### Brave

```json5
{
  tools: {
    web: {
      search: {
        provider: "brave",
        apiKey: "YOUR_BRAVE_API_KEY",
        brave: {
          mode: "web"
        }
      }
    }
  }
}
```

## web_search requirements

- `tools.web.search.enabled` must not be `false`
- Provider setup:
  - `kimi`: `KIMI_API_KEY`, `MOONSHOT_API_KEY`, or `tools.web.search.kimi.apiKey`
  - `mcp`: `tools.web.search.mcp.selector` and a working `mcporter` command path
  - `brave`: `BRAVE_API_KEY` or `tools.web.search.apiKey`
  - `perplexity`: `PERPLEXITY_API_KEY`, `OPENROUTER_API_KEY`, or `tools.web.search.perplexity.apiKey`
  - `gemini`: `GEMINI_API_KEY` or `tools.web.search.gemini.apiKey`
  - `grok`: `XAI_API_KEY` or `tools.web.search.grok.apiKey`

## web_search parameters

Common parameters:

- `query` (required)
- `count` (1-10)
- `country`
- `language`
- `freshness`
- `date_after`
- `date_before`

Provider-specific notes:

- Brave also supports `ui_lang` and `llm-context` mode.
- Perplexity native Search API supports `domain_filter`, `max_tokens`, and `max_tokens_per_page`.
- MCP forwards `query`, `count`, `country`, `language`, `freshness`, `date_after`, `date_before`, and `domain_filter` to your MCP tool when provided.

## web_fetch

`web_fetch` remains keyless by default and can optionally use Firecrawl as a fallback.

See also:

- [Brave Search](/brave-search)
- [Perplexity Search](/perplexity)
- [Tools overview](/tools)
