import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { toErrorPayload } from "../errors.js";
import type { UmamiClient } from "../umami-client.js";

export interface ToolDependencies {
  client: UmamiClient;
}

export const readOnlyAnnotations = {
  readOnlyHint: true,
} as const;

export function createToolHandler<Args extends object>(
  handler: (args: Args) => Promise<Record<string, unknown>>,
): (args: Args) => Promise<CallToolResult> {
  return async (args: Args) => {
    try {
      const payload = {
        ok: true,
        ...await handler(args),
      };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(payload, null, 2),
          },
        ],
        structuredContent: payload,
      };
    } catch (error) {
      const payload = {
        ok: false,
        error: toErrorPayload(error),
      };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(payload, null, 2),
          },
        ],
        structuredContent: payload,
        isError: true,
      };
    }
  };
}
