---
summary: "Brave Search 作为可选 web_search provider 的配置说明"
read_when:
  - 你想使用 Brave Search 进行 web_search
  - 你需要配置 BRAVE_API_KEY
title: "Brave Search"
---

# Brave Search

OpenClaw 支持把 Brave Search 作为 `web_search` 的可选 provider；当前这个版本默认 provider 是 Kimi。

## 获取 API Key

1. 打开 [https://brave.com/search/api/](https://brave.com/search/api/)
2. 创建 Brave Search API 账户
3. 选择 **Search** 计划并生成 API key
4. 将它写入配置，或在 Gateway 环境中设置 `BRAVE_API_KEY`

## 配置示例

```json5
{
  tools: {
    web: {
      search: {
        provider: "brave",
        apiKey: "BRAVE_API_KEY_HERE",
        maxResults: 5,
        timeoutSeconds: 30,
      },
    },
  },
}
```

## 说明

- Brave 仍然适合需要更完整过滤参数的场景。
- 如果你更关注国内可达性，优先建议使用 Kimi 或你自己的 MCP 搜索服务。
- 完整的 `web_search` 配置说明见 [Web 工具](/tools/web)。
