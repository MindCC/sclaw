# OpenClaw 轻量化改动说明

## 目标

在尽量少改动主架构的前提下，为这个项目提供一个更轻量、对本地开发和中国网络环境更友好的运行方式，重点解决：

- 默认启动内容过重
- 通道和插件加载过多
- 默认联网搜索依赖 Brave，不适合国内使用
- 缺少可选的 MCP 搜索接入方式

## 一、轻量运行模式

为项目增加了一个可直接使用的 `lite profile`，启动时自动注入轻量环境变量：

- `OPENCLAW_SKIP_CHANNELS=1`
- `CLAWDBOT_SKIP_CHANNELS=1`
- `OPENCLAW_LITE_MODE=1`

对应效果：

- 跳过 channels/provider 的默认启动
- 降低本地启动时的资源占用
- 更适合只跑本地网关、控制台 UI、配置验证和开发调试

相关实现：

- [src/cli/profile.ts](/E:/workspace/claw/src/cli/profile.ts)
- [src/cli/profile.test.ts](/E:/workspace/claw/src/cli/profile.test.ts)

## 二、插件默认加载面收缩

在 `OPENCLAW_LITE_MODE=1` 时，如果用户没有显式配置 `plugins.allow`，默认只允许：

- `memory-core`

同时支持通过环境变量覆盖：

- `OPENCLAW_LITE_PLUGIN_ALLOW="memory-core,telegram"`

这样做的目的：

- 避免启动时加载大量不必要插件
- 降低冷启动复杂度
- 保留按需放开插件的能力

相关实现：

- [src/plugins/loader.ts](/E:/workspace/claw/src/plugins/loader.ts)
- [src/plugins/loader.test.ts](/E:/workspace/claw/src/plugins/loader.test.ts)

## 三、增加轻量启动脚本

新增了两个快捷脚本：

- `pnpm gateway:lite`
- `pnpm gateway:watch:lite`

用途：

- 直接以轻量模式启动网关
- 方便本地调试和热更新开发

相关实现：

- [package.json](/E:/workspace/claw/package.json)

## 四、默认联网搜索从 Brave 切换为 Kimi

原项目默认偏向 Brave Search。为了更适合中国环境，我将默认 provider 调整为 `kimi`。

调整后策略：

- 默认 provider: `kimi`
- 自动检测优先级：`Kimi > Gemini > Perplexity > Grok > Brave`
- onboarding 和配置向导默认优先引导 `kimi`

这样做的原因：

- Kimi 在国内更容易申请和访问
- 配置门槛更低
- 保持原项目的 provider 抽象，不破坏整体结构

相关实现：

- [src/agents/tools/web-search.ts](/E:/workspace/claw/src/agents/tools/web-search.ts)
- [src/commands/onboard-search.ts](/E:/workspace/claw/src/commands/onboard-search.ts)
- [src/commands/configure.wizard.ts](/E:/workspace/claw/src/commands/configure.wizard.ts)
- [src/agents/system-prompt.ts](/E:/workspace/claw/src/agents/system-prompt.ts)
- [src/config/config.web-search-provider.test.ts](/E:/workspace/claw/src/config/config.web-search-provider.test.ts)

## 五、增加 MCP 搜索 provider

除了 Kimi 以外，我还增加了一个可选的 `mcp` 搜索 provider。

使用方式：

- 在 `tools.web.search.provider` 中设置为 `mcp`
- 通过 `mcporter call ...` 调用 MCP 搜索服务

支持的配置项包括：

- `command`
- `args`
- `selector`
- `env`

这样做的意义：

- 不把搜索能力绑死在某个 SaaS 平台
- 可以接入 Tavily、Exa、SearXNG 或自定义 MCP 搜索服务
- 更适合后续扩展企业内网搜索或国内可用搜索聚合

相关实现：

- [src/agents/tools/web-search.ts](/E:/workspace/claw/src/agents/tools/web-search.ts)
- [src/config/types.tools.ts](/E:/workspace/claw/src/config/types.tools.ts)
- [src/config/zod-schema.agent-runtime.ts](/E:/workspace/claw/src/config/zod-schema.agent-runtime.ts)
- [src/secrets/runtime-config-collectors-core.ts](/E:/workspace/claw/src/secrets/runtime-config-collectors-core.ts)
- [src/agents/tools/web-search.mcp.test.ts](/E:/workspace/claw/src/agents/tools/web-search.mcp.test.ts)

## 六、配置向导与文档同步更新

为了让这些轻量化改动真正可用，我同步更新了配置向导和文档。

包括：

- 配置向导中可直接选 `Kimi` 或 `MCP Search`
- MCP 模式不再强制走 API key 录入
- 文档从“Brave 优先”改成“默认 Kimi，MCP 可选”

涉及文档：

- [docs/tools/web.md](/E:/workspace/claw/docs/tools/web.md)
- [docs/zh-CN/tools/web.md](/E:/workspace/claw/docs/zh-CN/tools/web.md)
- [docs/tools/index.md](/E:/workspace/claw/docs/tools/index.md)
- [docs/start/wizard.md](/E:/workspace/claw/docs/start/wizard.md)
- [docs/reference/wizard.md](/E:/workspace/claw/docs/reference/wizard.md)
- [docs/brave-search.md](/E:/workspace/claw/docs/brave-search.md)
- [docs/zh-CN/brave-search.md](/E:/workspace/claw/docs/zh-CN/brave-search.md)

## 七、本地启动链路优化

在实际落地时，还额外处理了几个轻量运行相关问题：

- 构建了缺失的 Control UI 静态资源
- 使用工作区内状态目录，避免写入用户主目录失败
- 通过轻量参数启动本地网关
- 解决了 Control UI 首次连接缺少 token 的问题

当前本地运行方式使用了：

- `OPENCLAW_STATE_DIR=E:\workspace\claw\.openclaw-state`
- `OPENCLAW_SKIP_CHANNELS=1`
- `CLAWDBOT_SKIP_CHANNELS=1`
- `OPENCLAW_LITE_MODE=1`

## 八、当前实际效果

现在这套“轻量版”具备以下特点：

- 默认不启动重型 channels
- 插件默认只保留最核心部分
- 可以直接跑本地网关和控制台 UI
- 默认联网搜索更适合中国环境
- 额外支持 MCP 搜索扩展
- 本地配置已切到智谱 `zai/glm-4.7`

## 九、适合后续继续轻量化的方向

如果后续还要继续做更彻底的轻量版，可以继续往这几个方向收缩：

- 把 Control UI 改成按需构建或预构建分发
- 为 lite 模式增加更严格的 tools allowlist
- 把默认模型、搜索、embedding 都切成国内优先
- 提供单文件配置模板，例如 `openclaw.lite.json`
- 增加一个真正独立的 `lite` 发布入口，而不是基于现有 profile 注入环境变量

## 十、文档位置

本说明文件位置：

- [LIGHTWEIGHT_CHANGES.md](/E:/workspace/claw/LIGHTWEIGHT_CHANGES.md)
