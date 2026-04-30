import type { UmamiConfig } from "./config.js";
import { AuthenticationError, UmamiHttpError } from "./errors.js";
import { fetchJson } from "./http.js";
import { loginResponseSchema } from "./types.js";

export class UmamiAuthenticator {
  private token: string | undefined;
  private tokenPromise: Promise<string> | undefined;
  private configSignature: string | undefined;

  constructor(private readonly fetchImpl: typeof fetch = globalThis.fetch) {}

  async getAuthHeaders(
    config: UmamiConfig,
    options?: { forceRefresh?: boolean },
  ): Promise<Record<string, string>> {
    this.resetTokenIfConfigChanged(config);

    if (config.authMode === "api_key") {
      return {
        "x-umami-api-key": config.apiKey!,
      };
    }

    const token = await this.getBearerToken(config, options?.forceRefresh ?? false);

    return {
      Authorization: `Bearer ${token}`,
    };
  }

  invalidateToken(): void {
    this.token = undefined;
  }

  private resetTokenIfConfigChanged(config: UmamiConfig): void {
    const signature = [
      config.authMode,
      config.apiUrl,
      config.username ?? "",
    ].join("|");

    if (this.configSignature !== signature) {
      this.configSignature = signature;
      this.token = undefined;
      this.tokenPromise = undefined;
    }
  }

  private async getBearerToken(
    config: UmamiConfig,
    forceRefresh: boolean,
  ): Promise<string> {
    if (forceRefresh) {
      this.invalidateToken();
    }

    if (this.token) {
      return this.token;
    }

    if (this.tokenPromise) {
      return this.tokenPromise;
    }

    this.tokenPromise = this.login(config);

    try {
      this.token = await this.tokenPromise;
      return this.token;
    } finally {
      this.tokenPromise = undefined;
    }
  }

  private async login(config: UmamiConfig): Promise<string> {
    try {
      const payload = await fetchJson<unknown>(this.fetchImpl, config.apiUrl, "auth/login", {
        method: "POST",
        body: {
          username: config.username,
          password: config.password,
        },
        timeoutMs: config.timeoutMs,
      });

      const parsed = loginResponseSchema.safeParse(payload);

      if (!parsed.success) {
        throw new AuthenticationError(
          "Umami login succeeded but the response did not include a bearer token.",
          {
            issues: parsed.error.issues,
          },
        );
      }

      return parsed.data.token;
    } catch (error) {
      if (error instanceof AuthenticationError) {
        throw error;
      }

      if (error instanceof UmamiHttpError && error.statusCode === 401) {
        throw new AuthenticationError(
          "Umami rejected the username/password credentials.",
          {
            response: error.details?.response,
          },
        );
      }

      throw error;
    }
  }
}
