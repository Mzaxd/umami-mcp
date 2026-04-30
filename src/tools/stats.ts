import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { createToolHandler, readOnlyAnnotations, type ToolDependencies } from "./helpers.js";
import {
  compareInputSchema,
  filtersInputSchema,
  timeInputSchema,
  timezoneInputSchema,
  unitInputSchema,
  websiteIdSchema,
} from "./schemas.js";

const getStatsInputSchema = z.object({
  websiteId: websiteIdSchema,
  startAt: timeInputSchema,
  endAt: timeInputSchema,
  filters: filtersInputSchema,
});

const getPageviewsInputSchema = z.object({
  websiteId: websiteIdSchema,
  startAt: timeInputSchema,
  endAt: timeInputSchema,
  unit: unitInputSchema,
  timezone: timezoneInputSchema,
  compare: compareInputSchema,
  filters: filtersInputSchema,
});

export function registerStatsTools(
  server: McpServer,
  dependencies: ToolDependencies,
): void {
  server.registerTool(
    "umami_get_stats",
    {
      title: "Get Umami Stats",
      description:
        "Get summarized Umami stats for a website and time range. Returns pageviews, visitors, visits, bounces, totaltime, and comparison data.",
      inputSchema: getStatsInputSchema,
      annotations: readOnlyAnnotations,
    },
    createToolHandler(async (args) => {
      const result = await dependencies.client.getStats(args);

      return {
        websiteId: args.websiteId,
        range: result.range,
        filters: result.filters ?? null,
        stats: result.stats,
      };
    }),
  );

  server.registerTool(
    "umami_get_pageviews",
    {
      title: "Get Umami Pageviews Series",
      description:
        "Get pageview and session time series for a website. Supports time bucketing, timezone, period comparison, and shared filters.",
      inputSchema: getPageviewsInputSchema,
      annotations: readOnlyAnnotations,
    },
    createToolHandler(async (args) => {
      const result = await dependencies.client.getPageviews(args);

      return {
        websiteId: args.websiteId,
        range: result.range,
        timezone: result.timezone,
        compare: result.compare ?? null,
        filters: result.filters ?? null,
        pageviews: result.series.pageviews,
        sessions: result.series.sessions,
      };
    }),
  );
}
