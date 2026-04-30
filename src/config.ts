import type { AuthMode } from "./types.js";
import { ConfigError } from "./errors.js";

const DEFAULT_TIMEZONE = "Asia/Shanghai";
const DEFAULT_TIMEOUT_MS = 10_000;

export interface UmamiConfig {
  apiUrl: string;
  instanceUrl: string;
  authMode: AuthMode;
  apiKey: string | undefined;
  username: string | undefined;
  password: string | undefined;
  defaultTimezone: string;
  timeoutMs: number;
}

export function resolveUmamiConfig(
  env: NodeJS.ProcessEnv = process.env,
): UmamiConfig {
  const apiUrlInput = env.UMAMI_API_URL?.trim();
  const apiKey = env.UMAMI_API_KEY?.trim() || undefined;
  const username = env.UMAMI_USERNAME?.trim() || undefined;
  const password = env.UMAMI_PASSWORD?.trim() || undefined;

  const missingVariables: string[] = [];

  if (!apiUrlInput) {
    missingVariables.push("UMAMI_API_URL");
  }

  if ((username && !password) || (!username && password)) {
    throw new ConfigError(
      "UMAMI_USERNAME and UMAMI_PASSWORD must be provided together.",
      {
        missingVariables: username ? ["UMAMI_PASSWORD"] : ["UMAMI_USERNAME"],
      },
    );
  }

  let authMode: AuthMode | undefined;

  if (apiKey) {
    authMode = "api_key";
  } else if (username && password) {
    authMode = "username_password";
  } else {
    missingVariables.push(
      "UMAMI_API_KEY or both UMAMI_USERNAME and UMAMI_PASSWORD",
    );
  }

  if (missingVariables.length > 0) {
    throw new ConfigError("Missing required Umami configuration.", {
      missingVariables,
      apiUrl: apiUrlInput ?? null,
    });
  }

  const apiUrl = normalizeApiUrl(apiUrlInput!);
  const parsedUrl = parseUrl(apiUrl);
  const defaultTimezone = validateTimezone(
    env.UMAMI_DEFAULT_TIMEZONE?.trim() || DEFAULT_TIMEZONE,
  );

  return {
    apiUrl,
    instanceUrl: parsedUrl.origin,
    authMode: authMode!,
    apiKey,
    username,
    password,
    defaultTimezone,
    timeoutMs: DEFAULT_TIMEOUT_MS,
  };
}

export function toPublicConfigSnapshot(config: UmamiConfig): Record<string, unknown> {
  return {
    apiUrl: config.apiUrl,
    instanceUrl: config.instanceUrl,
    authMode: config.authMode,
    defaultTimezone: config.defaultTimezone,
    timeoutMs: config.timeoutMs,
  };
}

function normalizeApiUrl(value: string): string {
  return value.replace(/\/+$/, "");
}

function parseUrl(value: string): URL {
  try {
    return new URL(value);
  } catch {
    throw new ConfigError(
      "UMAMI_API_URL must be a valid absolute URL, for example https://umami.example.com/api or https://api.umami.is/v1.",
      { value },
    );
  }
}

export function validateTimezone(timezone: string): string {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone }).format(new Date());
    return timezone;
  } catch {
    throw new ConfigError(
      "UMAMI_DEFAULT_TIMEZONE must be a valid IANA timezone, for example Asia/Shanghai or America/Los_Angeles.",
      { timezone },
    );
  }
}
