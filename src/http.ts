import {
  NetworkError,
  TimeoutError,
  UmamiHttpError,
} from "./errors.js";

export interface FetchJsonOptions {
  method?: "GET" | "POST" | undefined;
  headers?: Record<string, string> | undefined;
  query?: Record<string, unknown> | undefined;
  body?: unknown;
  timeoutMs: number;
}

export async function fetchJson<T>(
  fetchImpl: typeof fetch,
  baseUrl: string,
  path: string,
  options: FetchJsonOptions,
): Promise<T> {
  const url = buildUrl(baseUrl, path, options.query);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs);

  try {
    const requestInit: RequestInit = {
      method: options.method ?? (options.body ? "POST" : "GET"),
      headers: buildHeaders(options.headers, options.body),
      signal: controller.signal,
    };

    if (options.body !== undefined) {
      requestInit.body = JSON.stringify(options.body);
    }

    const response = await fetchImpl(url, requestInit);

    const payload = await parseResponseBody(response);

    if (!response.ok) {
      throw new UmamiHttpError(
        response.status,
        extractErrorMessage(payload, response.statusText),
        {
          url,
          method: options.method ?? (options.body ? "POST" : "GET"),
          response: payload,
        },
      );
    }

    return payload as T;
  } catch (error) {
    if (error instanceof UmamiHttpError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new TimeoutError(
        `Request to ${url} timed out after ${options.timeoutMs}ms.`,
        {
          url,
          timeoutMs: options.timeoutMs,
        },
      );
    }

    if (error instanceof Error) {
      throw new NetworkError(`Network request to ${url} failed.`, {
        url,
        reason: error.message,
      });
    }

    throw new NetworkError(`Network request to ${url} failed.`, { url });
  } finally {
    clearTimeout(timeoutId);
  }
}

export function buildUrl(
  baseUrl: string,
  path: string,
  query?: Record<string, unknown>,
): string {
  const url = new URL(path.replace(/^\/+/, ""), `${baseUrl}/`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") {
        continue;
      }

      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

function buildHeaders(
  headers: Record<string, string> | undefined,
  body: unknown,
): Headers {
  const result = new Headers(headers);
  result.set("Accept", "application/json");

  if (body !== undefined && !result.has("Content-Type")) {
    result.set("Content-Type", "application/json");
  }

  return result;
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return {};
  }

  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (typeof payload === "string" && payload.trim()) {
    return payload;
  }

  if (payload && typeof payload === "object") {
    const maybeMessage = (payload as Record<string, unknown>).message;
    if (typeof maybeMessage === "string" && maybeMessage.trim()) {
      return maybeMessage;
    }

    const maybeError = (payload as Record<string, unknown>).error;
    if (typeof maybeError === "string" && maybeError.trim()) {
      return maybeError;
    }
  }

  return fallback || "The Umami API request failed.";
}
