import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  createToolHandler,
  readOnlyAnnotations,
  type ToolDependencies,
} from "./helpers.js";
import { emptyInputSchema } from "./schemas.js";

export function registerPingTool(
  server: McpServer,
  dependencies: ToolDependencies,
): void {
  server.registerTool(
    "umami_ping",
    {
      title: "Umami Ping",
      description:
        "Validate Umami configuration and authentication. Returns the auth mode, API base URL, instance URL, default timezone, and current user info.",
      inputSchema: emptyInputSchema,
      annotations: readOnlyAnnotations,
    },
    createToolHandler(async () => dependencies.client.ping()),
  );
}
