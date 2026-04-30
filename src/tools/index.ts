import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolDependencies } from "./helpers.js";
import { registerActiveTool } from "./active.js";
import { registerBreakdownTool } from "./breakdown.js";
import { registerEventsTool } from "./events.js";
import { registerPingTool } from "./ping.js";
import { registerStatsTools } from "./stats.js";
import { registerWebsiteTools } from "./websites.js";

export function registerTools(
  server: McpServer,
  dependencies: ToolDependencies,
): void {
  registerPingTool(server, dependencies);
  registerWebsiteTools(server, dependencies);
  registerStatsTools(server, dependencies);
  registerBreakdownTool(server, dependencies);
  registerActiveTool(server, dependencies);
  registerEventsTool(server, dependencies);
}
