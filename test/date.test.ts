import { describe, expect, it } from "vitest";
import { parseTimeInput, resolveTimeRange } from "../src/utils/date.js";

describe("date utils", () => {
  it("parses ISO timestamps", () => {
    const value = parseTimeInput("2026-04-23T00:00:00+08:00", "startAt");
    expect(value).toBe(1776873600000);
  });

  it("parses numeric strings as milliseconds", () => {
    const value = parseTimeInput("1776873600000", "startAt");
    expect(value).toBe(1776873600000);
  });

  it("rejects invalid timestamps", () => {
    expect(() => parseTimeInput("not-a-date", "startAt")).toThrow(
      "startAt must be a valid ISO 8601 string or a millisecond timestamp.",
    );
  });

  it("normalizes a valid time range", () => {
    const range = resolveTimeRange(
      "2026-04-23T00:00:00+08:00",
      "2026-04-23T23:59:59+08:00",
    );

    expect(range.startAtIso).toBe("2026-04-22T16:00:00.000Z");
    expect(range.endAtIso).toBe("2026-04-23T15:59:59.000Z");
  });
});
