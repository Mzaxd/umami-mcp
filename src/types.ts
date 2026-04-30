import { z } from "zod";

export const authModes = ["api_key", "username_password"] as const;
export type AuthMode = (typeof authModes)[number];

export const timeUnits = ["hour", "day", "month", "year"] as const;
export type TimeUnit = (typeof timeUnits)[number];

export const compareModes = ["prev", "yoy"] as const;
export type CompareMode = (typeof compareModes)[number];

export const breakdownTypes = [
  "path",
  "entry",
  "exit",
  "title",
  "query",
  "referrer",
  "channel",
  "domain",
  "country",
  "region",
  "city",
  "browser",
  "os",
  "device",
  "language",
  "screen",
  "event",
  "hostname",
  "tag",
  "distinctId",
] as const;
export type BreakdownType = (typeof breakdownTypes)[number];

export interface AnalyticsFilters {
  path?: string | undefined;
  referrer?: string | undefined;
  title?: string | undefined;
  query?: string | undefined;
  browser?: string | undefined;
  os?: string | undefined;
  device?: string | undefined;
  country?: string | undefined;
  region?: string | undefined;
  city?: string | undefined;
  hostname?: string | undefined;
}

export type TimeInput = string | number;

export const umamiUserSchema = z
  .object({
    id: z.string(),
    username: z.string().optional(),
    role: z.string().optional(),
    createdAt: z.union([z.string(), z.number()]).optional(),
    isAdmin: z.boolean().optional(),
    email: z.string().optional(),
  })
  .passthrough();
export type UmamiUser = z.infer<typeof umamiUserSchema>;

export const meResponseSchema = z
  .object({
    token: z.string().optional(),
    authKey: z.string().optional(),
    shareToken: z.union([z.string(), z.null()]).optional(),
    user: umamiUserSchema,
  })
  .passthrough();
export type MeResponse = z.infer<typeof meResponseSchema>;

export const loginResponseSchema = z
  .object({
    token: z.string().min(1),
    user: umamiUserSchema.optional(),
  })
  .passthrough();
export type LoginResponse = z.infer<typeof loginResponseSchema>;

export const websiteSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    domain: z.union([z.string(), z.null()]).optional(),
    createdAt: z.union([z.string(), z.number(), z.null()]).optional(),
    updatedAt: z.union([z.string(), z.number(), z.null()]).optional(),
    deletedAt: z.union([z.string(), z.number(), z.null()]).optional(),
  })
  .passthrough();
export type Website = z.infer<typeof websiteSchema>;

export const websiteListResponseSchema = z
  .object({
    data: z.array(websiteSchema),
    count: z.number().int().nonnegative(),
    page: z.number().optional(),
    pageSize: z.number().optional(),
  })
  .passthrough();
export type WebsiteListResponse = z.infer<typeof websiteListResponseSchema>;

export const statsResponseSchema = z
  .object({
    pageviews: z.number(),
    visitors: z.number(),
    visits: z.number(),
    bounces: z.number(),
    totaltime: z.number(),
    comparison: z.record(z.string(), z.unknown()).optional(),
  })
  .passthrough();
export type StatsResponse = z.infer<typeof statsResponseSchema>;

export const seriesPointSchema = z
  .object({
    x: z.union([z.string(), z.null()]),
    y: z.number(),
  })
  .passthrough();
export type SeriesPoint = z.infer<typeof seriesPointSchema>;

export const pageviewsResponseSchema = z
  .object({
    pageviews: z.array(seriesPointSchema),
    sessions: z.array(seriesPointSchema),
  })
  .passthrough();
export type PageviewsResponse = z.infer<typeof pageviewsResponseSchema>;

export const metricItemSchema = z
  .object({
    x: z.union([z.string(), z.null()]),
    y: z.number(),
  })
  .passthrough();
export type MetricItem = z.infer<typeof metricItemSchema>;

export const expandedMetricItemSchema = z
  .object({
    name: z.union([z.string(), z.null()]),
    pageviews: z.number(),
    visitors: z.number(),
    visits: z.number(),
    bounces: z.number(),
    totaltime: z.number(),
  })
  .passthrough();
export type ExpandedMetricItem = z.infer<typeof expandedMetricItemSchema>;

export const activeResponseSchema = z
  .object({
    visitors: z.number(),
  })
  .passthrough();
export type ActiveResponse = z.infer<typeof activeResponseSchema>;

export const eventSeriesItemSchema = z
  .object({
    x: z.union([z.string(), z.null()]),
    t: z.string(),
    y: z.number(),
  })
  .passthrough();
export type EventSeriesItem = z.infer<typeof eventSeriesItemSchema>;
