import { z } from "zod";
import type { AnalyticsFilters } from "../types.js";

const filterStringSchema = z
  .string()
  .trim()
  .min(1, "Filter values must not be empty.");

export const analyticsFiltersSchema = z
  .object({
    path: filterStringSchema
      .optional()
      .describe("Filter by URL path, for example /pricing or /blog/post-1."),
    referrer: filterStringSchema
      .optional()
      .describe("Filter by referrer hostname or URL."),
    title: filterStringSchema
      .optional()
      .describe("Filter by page title."),
    query: filterStringSchema
      .optional()
      .describe("Filter by query parameter value."),
    browser: filterStringSchema
      .optional()
      .describe("Filter by browser name, for example Chrome."),
    os: filterStringSchema
      .optional()
      .describe("Filter by operating system, for example Mac OS."),
    device: filterStringSchema
      .optional()
      .describe("Filter by device type, for example Desktop or Mobile."),
    country: filterStringSchema
      .optional()
      .describe("Filter by country name."),
    region: filterStringSchema
      .optional()
      .describe("Filter by region, state, or province."),
    city: filterStringSchema.optional().describe("Filter by city name."),
    hostname: filterStringSchema
      .optional()
      .describe("Filter by hostname."),
  })
  .strict();

export function normalizeFilters(
  filters?: AnalyticsFilters,
): AnalyticsFilters | undefined {
  if (!filters) {
    return undefined;
  }

  const entries = Object.entries(filters).filter(
    (entry): entry is [string, string] =>
      typeof entry[1] === "string" && entry[1].trim().length > 0,
  );

  if (entries.length === 0) {
    return undefined;
  }

  return Object.fromEntries(entries) as AnalyticsFilters;
}

export function buildFilterQuery(
  filters?: AnalyticsFilters,
): Record<string, string> {
  const normalized = normalizeFilters(filters);

  if (!normalized) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(normalized).map(([key, value]) => [key, value.trim()]),
  );
}
