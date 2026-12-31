const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const UTC_ISO_TIMESTAMP_REGEX =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

/** Returns the current UTC timestamp in ISO-8601 format (YYYY-MM-DDTHH:mm:ss.sssZ). */
export function nowUtcIso(): string {
  return new Date().toISOString();
}

/**
 * Validates a strict calendar date-only string formatted as YYYY-MM-DD.
 * Rejects malformed strings, timestamps, and impossible dates (e.g. 2026-02-31).
 */
export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) {
    return false;
  }

  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

/**
 * Validates a strict UTC ISO-8601 timestamp ending in `Z`.
 * Accepts both YYYY-MM-DDTHH:mm:ssZ and YYYY-MM-DDTHH:mm:ss.sssZ.
 */
export function isValidUtcIsoTimestamp(value: string): boolean {
  if (!UTC_ISO_TIMESTAMP_REGEX.test(value)) {
    return false;
  }

  const ms = Date.parse(value);
  if (Number.isNaN(ms)) {
    return false;
  }

  // Ensure calendar date components match (rejects overflow like 2026-02-30T00:00:00Z).
  return isValidIsoDate(value.slice(0, 10));
}

export function assertValidIsoDate(value: string, fieldName = "date"): void {
  if (!isValidIsoDate(value)) {
    throw new Error(
      `Invalid ${fieldName}: "${value}". Expected strict calendar date format YYYY-MM-DD.`
    );
  }
}

export function assertValidUtcIsoTimestamp(
  value: string,
  fieldName = "timestamp"
): void {
  if (!isValidUtcIsoTimestamp(value)) {
    throw new Error(
      `Invalid ${fieldName}: "${value}". Expected strict UTC ISO-8601 format ending in Z.`
    );
  }
}
