import { z } from "zod";
import { breakdownTypes, compareModes, timeUnits } from "../types.js";
import { analyticsFiltersSchema } from "../utils/filters.js";

export const emptyInputSchema = z.object({});

export const websiteIdSchema = z
  .string()
  .trim()
  .min(1)
  .describe(
    "Umami website ID. Use umami_list_websites or umami_find_website first if you do not know it.",
  );

export const timeInputSchema = z
  .union([z.string().trim().min(1), z.number().int().nonnegative()])
  .describe(
    "An ISO 8601 datetime string or a millisecond timestamp. Example: 2026-04-23T00:00:00+08:00 or 1776873600000.",
  );

export const filtersInputSchema = analyticsFiltersSchema
  .optional()
  .describe("Optional filter object shared by Umami analytics endpoints.");

export const timezoneInputSchema = z
  .string()
  .trim()
  .min(1)
  .optional()
  .describe(
    "IANA timezone, for example Asia/Shanghai. Defaults to UMAMI_DEFAULT_TIMEZONE when omitted.",
  );

export const unitInputSchema = z
  .enum(timeUnits)
  .describe("Time bucket unit. Allowed values: hour, day, month, year.");

export const compareInputSchema = z
  .enum(compareModes)
  .optional()
  .describe("Optional comparison mode. Use prev for previous period or yoy for year-over-year.");

export const breakdownTypeInputSchema = z
  .enum(breakdownTypes)
  .describe(
    "Breakdown dimension. Supported values: path, entry, exit, title, query, referrer, channel, domain, country, region, city, browser, os, device, language, screen, event, hostname, tag, distinctId.",
  );

export const limitInputSchema = z
  .number()
  .int()
  .positive()
  .max(5000)
  .optional()
  .describe("Maximum number of rows to return. Umami defaults to 500 when omitted.");

export const offsetInputSchema = z
  .number()
  .int()
  .min(0)
  .optional()
  .describe("Number of rows to skip. Defaults to 0 when omitted.");
