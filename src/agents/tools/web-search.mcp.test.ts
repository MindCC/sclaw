import { afterEach, describe, expect, it, vi } from "vitest";

const runCommandWithTimeoutMock = vi.fn();

vi.mock("../../process/exec.js", () => ({
  runCommandWithTimeout: runCommandWithTimeoutMock,
}));

const { createWebSearchTool } = await import("./web-tools.js");

describe("web_search mcp provider", () => {
  afterEach(() => {
    runCommandWithTimeoutMock.mockReset();
  });

  it("calls mcporter and returns structured MCP results", async () => {
    runCommandWithTimeoutMock.mockResolvedValue({
      code: 0,
      stdout: JSON.stringify({
        structuredContent: {
          results: [
            {
              title: "OpenClaw Docs",
              url: "https://docs.openclaw.ai/tools/web",
              description: "web_search setup",
            },
          ],
        },
      }),
      stderr: "",
      signal: null,
      killed: false,
      termination: "exit",
    });

    const tool = createWebSearchTool({
      config: {
        tools: {
          web: {
            search: {
              provider: "mcp",
              mcp: {
                selector: "search.web",
              },
            },
          },
        },
      },
      sandboxed: true,
    });

    const result = await tool?.execute?.("call-1", {
      query: "openclaw docs",
      count: 3,
      language: "zh",
      domain_filter: ["openclaw.ai"],
    });

    expect(runCommandWithTimeoutMock).toHaveBeenCalledWith(
      [
        "mcporter",
        "call",
        "search.web",
        "--args",
        JSON.stringify({
          query: "openclaw docs",
          count: 3,
          language: "zh",
          domain_filter: ["openclaw.ai"],
        }),
        "--output",
        "json",
      ],
      expect.objectContaining({ timeoutMs: 30000 }),
    );

    expect(result?.details).toMatchObject({
      provider: "mcp",
      selector: "search.web",
      results: [
        {
          url: "https://docs.openclaw.ai/tools/web",
          description: expect.stringContaining("web_search setup"),
        },
      ],
      citations: ["https://docs.openclaw.ai/tools/web"],
    });
  });
});
