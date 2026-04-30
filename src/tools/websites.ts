import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { createToolHandler, readOnlyAnnotations, type ToolDependencies } from "./helpers.js";
import { emptyInputSchema } from "./schemas.js";

const findWebsiteInputSchema = z.object({
  query: z
    .string()
    .trim()
    .min(1)
    .describe("Website name or domain fragment to search for."),
});

export function registerWebsiteTools(
  server: McpServer,
  dependencies: ToolDependencies,
): void {
  server.registerTool(
    "umami_list_websites",
    {
      title: "List Umami Websites",
      description:
        "List accessible Umami websites. Returns id, name, domain, and createdAt for each website.",
      inputSchema: emptyInputSchema,
      annotations: readOnlyAnnotations,
    },
    createToolHandler(async () => {
      const websites = await dependencies.client.listWebsites();

      return {
        websites: websites.map((website) => ({
          id: website.id,
          name: website.name,
          domain: website.domain ?? null,
          createdAt: website.createdAt ?? null,
        })),
        total: websites.length,
      };
    }),
  );

  server.registerTool(
    "umami_find_website",
    {
      title: "Find Umami Website",
      description:
        "Search Umami websites by name or domain using fuzzy matching. Useful before calling other analytics tools.",
      inputSchema: findWebsiteInputSchema,
      annotations: readOnlyAnnotations,
    },
    createToolHandler(async ({ query }) => {
      const matches = await dependencies.client.findWebsites(query);

      return {
        query,
        matches: matches.map((website) => ({
          id: website.id,
          name: website.name,
          domain: website.domain ?? null,
          createdAt: website.createdAt ?? null,
        })),
        total: matches.length,
      };
    }),
  );
}
