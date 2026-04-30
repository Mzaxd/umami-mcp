import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { createToolHandler, readOnlyAnnotations, type ToolDependencies } from "./helpers.js";
import {
  breakdownTypeInputSchema,
  filtersInputSchema,
  limitInputSchema,
  offsetInputSchema,
  timeInputSchema,
  websiteIdSchema,
} from "./schemas.js";

const getBreakdownInputSchema = z.object({
  websiteId: websiteIdSchema,
  startAt: timeInputSchema,
  endAt: timeInputSchema,
  type: breakdownTypeInputSchema,
  limit: limitInputSchema,
  offset: offsetInputSchema,
  expanded: z
    .boolean()
    .optional()
    .default(false)
    .describe("Set to true to call /metrics/expanded instead of /metrics."),
  filters: filtersInputSchema,
});

export function registerBreakdownTool(
  server: McpServer,
  dependencies: ToolDependencies,
): void {
  server.registerTool(
    "umami_get_breakdown",
    {
      title: "Get Umami Breakdown",
      description:
        "Get a metric breakdown for a website and time range. Use expanded=true for detailed metrics or expanded=false for x/y breakdown rows.",
      inputSchema: getBreakdownInputSchema,
      annotations: readOnlyAnnotations,
    },
    createToolHandler(async (args) => {
      const result = await dependencies.client.getBreakdown(args);

      return {
        websiteId: args.websiteId,
        range: result.range,
        type: result.type,
        expanded: result.expanded,
        limit: result.limit ?? null,
        offset: result.offset ?? null,
        filters: result.filters ?? null,
        items: result.items,
        total: result.items.length,
      };
    }),
  );
}
