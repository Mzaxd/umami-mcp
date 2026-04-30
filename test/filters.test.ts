import { describe, expect, it } from "vitest";
import { buildFilterQuery, normalizeFilters } from "../src/utils/filters.js";

describe("filter utils", () => {
  it("drops empty filters", () => {
    const filters = normalizeFilters({
      path: " /pricing ",
      country: "",
      city: undefined,
    });

    expect(filters).toEqual({
      path: " /pricing ",
    });
  });

  it("builds query params from normalized filters", () => {
    const query = buildFilterQuery({
      path: " /pricing ",
      browser: "Chrome",
    });

    expect(query).toEqual({
      path: "/pricing",
      browser: "Chrome",
    });
  });
});
