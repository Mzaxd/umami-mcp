import { afterEach, describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createServer } from "../src/server.js";

const expectedTools = [
  "umami_find_website",
  "umami_get_active",
  "umami_get_breakdown",
  "umami_get_events_series",
  "umami_get_pageviews",
  "umami_get_stats",
  "umami_list_websites",
  "umami_ping",
];

describe("server smoke", () => {
  let server: McpServer | undefined;
  let client: Client | undefined;

  afterEach(async () => {
    await client?.close();
    await server?.close();
  });

  it("registers the expected tools and returns structured config errors", async () => {
    server = createServer({});
    client = new Client({
      name: "test-client",
      version: "0.0.1",
    });

    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    await Promise.all([
      server.connect(serverTransport),
      client.connect(clientTransport),
    ]);

    const tools = await client.listTools();

    expect(tools.tools.map((tool) => tool.name).sort()).toEqual(expectedTools);

    const pingResult = await client.callTool({
      name: "umami_ping",
      arguments: {},
    });

    expect(pingResult.isError).toBe(true);
    expect(pingResult.structuredContent).toMatchObject({
      ok: false,
      error: {
        type: "config_missing",
      },
    });
  });
});
