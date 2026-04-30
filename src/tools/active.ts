import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { createToolHandler, readOnlyAnnotations, type ToolDependencies } from "./helpers.js";
import { websiteIdSchema } from "./schemas.js";

const getActiveInputSchema = z.object({
  websiteId: websiteIdSchema,
});

export function registerActiveTool(
  server: McpServer,
  dependencies: ToolDependencies,
): void {
  server.registerTool(
    "umami_get_active",
    {
      title: "Get Umami Active Visitors",
      description:
        "Get the number of active visitors on a website during the last 5 minutes.",
      inputSchema: getActiveInputSchema,
      annotations: readOnlyAnnotations,
    },
    createToolHandler(async ({ websiteId }) => {
      const result = await dependencies.client.getActive(websiteId);

      return {
        websiteId,
        activeVisitors: result.visitors,
        visitors: result.visitors,
      };
    }),
  );
}
