import type { UmamiConfig } from "./config.js";
import { resolveUmamiConfig, toPublicConfigSnapshot } from "./config.js";
import { UmamiAuthenticator } from "./auth.js";
import {
  AuthenticationError,
  WebsiteNotFoundError,
  UmamiHttpError,
} from "./errors.js";
import { fetchJson } from "./http.js";
import type {
  AnalyticsFilters,
  BreakdownType,
  CompareMode,
  PageviewsResponse,
  StatsResponse,
  TimeInput,
  TimeUnit,
  Website,
} from "./types.js";
import {
  activeResponseSchema,
  eventSeriesItemSchema,
  expandedMetricItemSchema,
  meResponseSchema,
  metricItemSchema,
  pageviewsResponseSchema,
  statsResponseSchema,
  websiteListResponseSchema,
} from "./types.js";
import { resolveTimeRange, resolveTimezone } from "./utils/date.js";
import { buildFilterQuery } from "./utils/filters.js";

interface RequestOptions {
  method?: "GET" | "POST" | undefined;
  query?: Record<string, unknown> | undefined;
  body?: unknown;
  websiteId?: string | undefined;
  allowReauthRetry?: boolean | undefined;
}

export interface RangeQueryInput {
  websiteId: string;
  startAt: TimeInput;
  endAt: TimeInput;
  filters?: AnalyticsFilters | undefined;
}

export interface PageviewsQueryInput extends RangeQueryInput {
  unit: TimeUnit;
  timezone?: string | undefined;
  compare?: CompareMode | undefined;
}

export interface BreakdownQueryInput extends RangeQueryInput {
  type: BreakdownType;
  limit?: number | undefined;
  offset?: number | undefined;
  expanded?: boolean | undefined;
}

export interface EventsSeriesQueryInput extends RangeQueryInput {
  unit: TimeUnit;
  timezone?: string | undefined;
}

export class UmamiClient {
  private readonly authenticator: UmamiAuthenticator;

  constructor(
    private readonly env: NodeJS.ProcessEnv = process.env,
    private readonly fetchImpl: typeof fetch = globalThis.fetch,
  ) {
    this.authenticator = new UmamiAuthenticator(fetchImpl);
  }

  getConfig(): UmamiConfig {
    return resolveUmamiConfig(this.env);
  }

  async ping(): Promise<Record<string, unknown>> {
    const config = this.getConfig();
    const me = await this.getMe();

    return {
      ...toPublicConfigSnapshot(config),
      user: me.user,
    };
  }

  async getMe() {
    const payload = await this.request<unknown>("me");
    return meResponseSchema.parse(payload);
  }

  async listWebsites(): Promise<Website[]> {
    const websites = await this.getAllWebsites();
    return sortWebsites(websites);
  }

  async findWebsites(query: string): Promise<Website[]> {
    const normalizedQuery = query.trim().toLowerCase();
    const websites = await this.getAllWebsites(query.trim());

    const matches = websites.filter((website) => {
      const name = website.name.toLowerCase();
      const domain = (website.domain ?? "").toLowerCase();
      return name.includes(normalizedQuery) || domain.includes(normalizedQuery);
    });

    return matches.sort((left, right) => {
      const score = scoreWebsiteMatch(left, normalizedQuery) - scoreWebsiteMatch(right, normalizedQuery);
      if (score !== 0) {
        return score;
      }

      return left.name.localeCompare(right.name);
    });
  }

  async getStats(input: RangeQueryInput) {
    const range = resolveTimeRange(input.startAt, input.endAt);
    const payload = await this.request<unknown>(
      `websites/${encodeURIComponent(input.websiteId)}/stats`,
      {
        query: {
          startAt: range.startAt,
          endAt: range.endAt,
          ...buildFilterQuery(input.filters),
        },
        websiteId: input.websiteId,
      },
    );

    return {
      range,
      filters: input.filters,
      stats: statsResponseSchema.parse(payload),
    };
  }

  async getPageviews(input: PageviewsQueryInput) {
    const config = this.getConfig();
    const range = resolveTimeRange(input.startAt, input.endAt);
    const timezone = resolveTimezone(input.timezone, config.defaultTimezone);
    const payload = await this.request<unknown>(
      `websites/${encodeURIComponent(input.websiteId)}/pageviews`,
      {
        query: {
          startAt: range.startAt,
          endAt: range.endAt,
          unit: input.unit,
          timezone,
          compare: input.compare,
          ...buildFilterQuery(input.filters),
        },
        websiteId: input.websiteId,
      },
    );

    return {
      range,
      timezone,
      compare: input.compare,
      filters: input.filters,
      series: pageviewsResponseSchema.parse(payload),
    };
  }

  async getBreakdown(input: BreakdownQueryInput) {
    const range = resolveTimeRange(input.startAt, input.endAt);
    const expanded = input.expanded ?? false;
    const endpoint = expanded ? "metrics/expanded" : "metrics";
    const payload = await this.request<unknown[]>(
      `websites/${encodeURIComponent(input.websiteId)}/${endpoint}`,
      {
        query: {
          startAt: range.startAt,
          endAt: range.endAt,
          type: input.type,
          limit: input.limit,
          offset: input.offset,
          ...buildFilterQuery(input.filters),
        },
        websiteId: input.websiteId,
      },
    );

    return {
      range,
      filters: input.filters,
      expanded,
      type: input.type,
      limit: input.limit,
      offset: input.offset,
      items: expanded
        ? expandedMetricItemSchema.array().parse(payload)
        : metricItemSchema.array().parse(payload),
    };
  }

  async getActive(websiteId: string): Promise<{ visitors: number }> {
    const payload = await this.request<unknown>(
      `websites/${encodeURIComponent(websiteId)}/active`,
      { websiteId },
    );

    return activeResponseSchema.parse(payload);
  }

  async getEventsSeries(input: EventsSeriesQueryInput) {
    const config = this.getConfig();
    const range = resolveTimeRange(input.startAt, input.endAt);
    const timezone = resolveTimezone(input.timezone, config.defaultTimezone);
    const payload = await this.request<unknown[]>(
      `websites/${encodeURIComponent(input.websiteId)}/events/series`,
      {
        query: {
          startAt: range.startAt,
          endAt: range.endAt,
          unit: input.unit,
          timezone,
          ...buildFilterQuery(input.filters),
        },
        websiteId: input.websiteId,
      },
    );

    return {
      range,
      timezone,
      filters: input.filters,
      series: eventSeriesItemSchema.array().parse(payload),
    };
  }

  private async getAllWebsites(search?: string): Promise<Website[]> {
    const results: Website[] = [];
    let page = 1;
    const pageSize = 100;
    let total = 0;

    do {
      const payload = await this.request<unknown>("websites", {
        query: {
          includeTeams: true,
          page,
          pageSize,
          search: search?.trim() || undefined,
        },
      });

      const response = websiteListResponseSchema.parse(payload);
      results.push(...response.data);
      total = response.count;
      page += 1;

      if (response.data.length === 0) {
        break;
      }
    } while (results.length < total);

    return results;
  }

  private async request<T>(
    path: string,
    options?: RequestOptions,
  ): Promise<T> {
    const config = this.getConfig();
    const allowReauthRetry = options?.allowReauthRetry ?? true;

    try {
      return await this.requestWithConfig<T>(config, path, options);
    } catch (error) {
      if (
        error instanceof UmamiHttpError &&
        error.statusCode === 401 &&
        config.authMode === "username_password" &&
        allowReauthRetry
      ) {
        this.authenticator.invalidateToken();
        return this.request<T>(path, {
          ...options,
          allowReauthRetry: false,
        });
      }

      if (error instanceof UmamiHttpError && error.statusCode === 404 && options?.websiteId) {
        throw new WebsiteNotFoundError(
          `Website ${options.websiteId} was not found or is not accessible with the current credentials.`,
          {
            websiteId: options.websiteId,
            path,
          },
        );
      }

      if (error instanceof UmamiHttpError && error.statusCode === 401) {
        throw new AuthenticationError(
          config.authMode === "api_key"
            ? "Umami rejected the configured API key."
            : "Umami rejected the bearer token generated from the configured username/password.",
          {
            path,
            response: error.details?.response,
          },
        );
      }

      throw error;
    }
  }

  private async requestWithConfig<T>(
    config: UmamiConfig,
    path: string,
    options?: RequestOptions,
  ): Promise<T> {
    const authHeaders = await this.authenticator.getAuthHeaders(config);

    return fetchJson<T>(this.fetchImpl, config.apiUrl, path, {
      method: options?.method,
      query: options?.query,
      body: options?.body,
      headers: authHeaders,
      timeoutMs: config.timeoutMs,
    });
  }
}

function sortWebsites(websites: Website[]): Website[] {
  return [...websites].sort((left, right) => left.name.localeCompare(right.name));
}

function scoreWebsiteMatch(website: Website, query: string): number {
  const name = website.name.toLowerCase();
  const domain = (website.domain ?? "").toLowerCase();

  if (name === query || domain === query) {
    return 0;
  }

  if (name.startsWith(query) || domain.startsWith(query)) {
    return 1;
  }

  return 2;
}
