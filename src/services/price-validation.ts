export interface PricePeriod {
  effectiveFrom: string;
  /** Null means the price period is open-ended (currently active). */
  effectiveTo: string | null;
}

/**
 * Checks whether two ISO-8601 price effective periods overlap (inclusive bounds).
 * Use before inserting/updating `variant_prices` inside a transaction because
 * SQLite/libSQL does not support PostgreSQL EXCLUDE range constraints natively.
 */
export function doPricePeriodsOverlap(a: PricePeriod, b: PricePeriod): boolean {
  const aStart = Date.parse(a.effectiveFrom);
  const bStart = Date.parse(b.effectiveFrom);
  const aEnd = a.effectiveTo === null ? Infinity : Date.parse(a.effectiveTo);
  const bEnd = b.effectiveTo === null ? Infinity : Date.parse(b.effectiveTo);

  if (
    Number.isNaN(aStart) ||
    Number.isNaN(bStart) ||
    Number.isNaN(aEnd) ||
    Number.isNaN(bEnd)
  ) {
    throw new Error("Invalid ISO-8601 date in price period validation.");
  }

  return aStart <= bEnd && bStart <= aEnd;
}

/**
 * Validates that a candidate price period is internally ordered and does not
 * overlap any existing period for the same (variant_id, city_id).
 */
export function assertNoOverlappingPricePeriod(
  candidate: PricePeriod,
  existingPeriods: PricePeriod[]
): void {
  const start = Date.parse(candidate.effectiveFrom);
  const end =
    candidate.effectiveTo === null
      ? Infinity
      : Date.parse(candidate.effectiveTo);

  if (Number.isNaN(start) || Number.isNaN(end)) {
    throw new Error("Price period dates must be valid ISO-8601 strings.");
  }

  if (end < start) {
    throw new Error(
      "Invalid price period: effectiveTo cannot be earlier than effectiveFrom."
    );
  }

  const hasOverlap = existingPeriods.some((period) =>
    doPricePeriodsOverlap(candidate, period)
  );

  if (hasOverlap) {
    throw new Error(
      "Overlapping price period detected for the same variant and city."
    );
  }
}
