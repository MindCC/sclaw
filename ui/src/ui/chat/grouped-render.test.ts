import { render } from "lit";
import { describe, expect, it } from "vitest";
import { extractMessageRuntimeMeta, renderMessageGroup } from "./grouped-render.ts";

describe("grouped-render runtime meta", () => {
  it("extracts provider/model and runtime error from assistant messages", () => {
    expect(
      extractMessageRuntimeMeta({
        role: "assistant",
        provider: "google",
        model: "gemini-3-flash-preview",
        stopReason: "error",
        errorMessage: "fetch failed",
      }),
    ).toEqual({
      modelRef: "google/gemini-3-flash-preview",
      stopReason: "error",
      errorMessage: "fetch failed",
    });
  });

  it("renders a runtime badge for the actual assistant model", () => {
    const container = document.createElement("div");
    render(
      renderMessageGroup(
        {
          kind: "group",
          key: "g1",
          role: "assistant",
          messages: [
            {
              key: "m1",
              message: {
                role: "assistant",
                content: [{ type: "text", text: "Hello" }],
                provider: "zai",
                model: "glm-4.7",
                timestamp: 1000,
              },
            },
          ],
          timestamp: 1000,
          isStreaming: false,
        },
        {
          showReasoning: false,
          assistantName: "OpenClaw",
          assistantAvatar: null,
        },
      ),
      container,
    );

    const badge = container.querySelector(".chat-message-meta__badge");
    expect(badge?.textContent).toContain("zai/glm-4.7");
  });

  it("renders an error badge when the assistant run fails", () => {
    const container = document.createElement("div");
    render(
      renderMessageGroup(
        {
          kind: "group",
          key: "g2",
          role: "assistant",
          messages: [
            {
              key: "m2",
              message: {
                role: "assistant",
                content: [{ type: "text", text: "" }],
                provider: "google",
                model: "gemini-3-flash-preview",
                stopReason: "error",
                errorMessage: "fetch failed",
                timestamp: 1000,
              },
            },
          ],
          timestamp: 1000,
          isStreaming: false,
        },
        {
          showReasoning: false,
          assistantName: "OpenClaw",
          assistantAvatar: null,
        },
      ),
      container,
    );

    const badges = Array.from(container.querySelectorAll(".chat-message-meta__badge")).map((node) =>
      node.textContent?.trim(),
    );
    expect(badges).toContain("google/gemini-3-flash-preview");
    expect(badges.some((text) => text?.includes("fetch failed"))).toBe(true);
  });
});
