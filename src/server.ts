import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerTools } from "./tools/index.js";
import { UmamiClient } from "./umami-client.js";

export const SERVER_NAME = "umami-analytics-mcp";
export const SERVER_VERSION = "0.1.0";

export function createServer(env: NodeJS.ProcessEnv = process.env): McpServer {
  const server = new McpServer(
    {
      name: SERVER_NAME,
      version: SERVER_VERSION,
    },
    {
      instructions:
        "Read-only MCP server for Umami analytics. Use these tools to discover websites and query stats, time-series data, breakdowns, active visitors, and event series. All tools are read-only and call the Umami REST API directly.",
    },
  );

  const client = new UmamiClient(env, globalThis.fetch);
  registerTools(server, { client });

  return server;
}
