import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { createToolHandler, readOnlyAnnotations, type ToolDependencies } from "./helpers.js";
import {
  filtersInputSchema,
  timeInputSchema,
  timezoneInputSchema,
  unitInputSchema,
  websiteIdSchema,
} from "./schemas.js";

const getEventsSeriesInputSchema = z.object({
  websiteId: websiteIdSchema,
  startAt: timeInputSchema,
  endAt: timeInputSchema,
  unit: unitInputSchema,
  timezone: timezoneInputSchema,
  filters: filtersInputSchema,
});

export function registerEventsTool(
  server: McpServer,
  dependencies: ToolDependencies,
): void {
  server.registerTool(
    "umami_get_events_series",
    {
      title: "Get Umami Events Series",
      description:
        "Get custom event counts for a website over time. Returns event name, timestamp, and count rows.",
      inputSchema: getEventsSeriesInputSchema,
      annotations: readOnlyAnnotations,
    },
    createToolHandler(async (args) => {
      const result = await dependencies.client.getEventsSeries(args);

      return {
        websiteId: args.websiteId,
        range: result.range,
        timezone: result.timezone,
        filters: result.filters ?? null,
        series: result.series,
        total: result.series.length,
      };
    }),
  );
}
