import { describe, expect, it } from "vitest";
import { resolveUmamiConfig } from "../src/config.js";

describe("config", () => {
  it("prefers API key auth when available", () => {
    const config = resolveUmamiConfig({
      UMAMI_API_URL: "https://api.umami.is/v1",
      UMAMI_API_KEY: "test-key",
      UMAMI_USERNAME: "admin",
      UMAMI_PASSWORD: "secret",
      UMAMI_DEFAULT_TIMEZONE: "Asia/Shanghai",
    });

    expect(config.authMode).toBe("api_key");
    expect(config.apiKey).toBe("test-key");
  });

  it("requires full username/password pair", () => {
    expect(() =>
      resolveUmamiConfig({
        UMAMI_API_URL: "https://umami.example.com/api",
        UMAMI_USERNAME: "admin",
      }),
    ).toThrow("UMAMI_USERNAME and UMAMI_PASSWORD must be provided together.");
  });
});
