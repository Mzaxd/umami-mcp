import { describe, expect, it } from "vitest";
import { UmamiClient } from "../../src/umami-client.js";

const runIntegration = process.env.UMAMI_INTEGRATION_TEST === "1";

describe.skipIf(!runIntegration)("umami integration", () => {
  it("can ping and list websites against a real Umami instance", async () => {
    const client = new UmamiClient(process.env, globalThis.fetch);

    const ping = await client.ping();
    expect(ping.authMode).toBeTruthy();

    const websites = await client.listWebsites();
    expect(Array.isArray(websites)).toBe(true);
  });
});
