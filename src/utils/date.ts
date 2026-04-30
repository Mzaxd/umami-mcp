import { validateTimezone } from "../config.js";
import { InvalidInputError } from "../errors.js";
import type { TimeInput } from "../types.js";

export interface ResolvedTimeRange {
  startAt: number;
  endAt: number;
  startAtIso: string;
  endAtIso: string;
}

export function parseTimeInput(value: TimeInput, fieldName: string): number {
  if (typeof value === "number") {
    if (!Number.isInteger(value) || value < 0) {
      throw new InvalidInputError(
        `${fieldName} must be a non-negative millisecond timestamp or an ISO 8601 string.`,
        { fieldName, value },
      );
    }

    return value;
  }

  const trimmed = value.trim();

  if (!trimmed) {
    throw new InvalidInputError(
      `${fieldName} must not be empty. Use an ISO 8601 string or a millisecond timestamp.`,
      { fieldName, value },
    );
  }

  if (/^\d+$/.test(trimmed)) {
    const timestamp = Number(trimmed);

    if (!Number.isSafeInteger(timestamp) || timestamp < 0) {
      throw new InvalidInputError(
        `${fieldName} must be a valid non-negative millisecond timestamp.`,
        { fieldName, value },
      );
    }

    return timestamp;
  }

  const parsed = Date.parse(trimmed);

  if (Number.isNaN(parsed)) {
    throw new InvalidInputError(
      `${fieldName} must be a valid ISO 8601 string or a millisecond timestamp.`,
      { fieldName, value },
    );
  }

  return parsed;
}

export function resolveTimeRange(
  startAt: TimeInput,
  endAt: TimeInput,
): ResolvedTimeRange {
  const parsedStartAt = parseTimeInput(startAt, "startAt");
  const parsedEndAt = parseTimeInput(endAt, "endAt");

  if (parsedStartAt > parsedEndAt) {
    throw new InvalidInputError("startAt must be less than or equal to endAt.", {
      startAt,
      endAt,
      parsedStartAt,
      parsedEndAt,
    });
  }

  return {
    startAt: parsedStartAt,
    endAt: parsedEndAt,
    startAtIso: new Date(parsedStartAt).toISOString(),
    endAtIso: new Date(parsedEndAt).toISOString(),
  };
}

export function resolveTimezone(
  timezone: string | undefined,
  fallbackTimezone: string,
): string {
  return validateTimezone(timezone?.trim() || fallbackTimezone);
}
