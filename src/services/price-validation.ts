import { and, eq, ne } from "drizzle-orm";
import { getDb } from "@/db";
import {
  variantPrices,
  type VariantPrice,
} from "@/db/schema/prices";
import {
  assertValidIsoDate,
  assertValidUtcIsoTimestamp,
  nowUtcIso,
} from "@/lib/dates";

export interface PricePeriod {
  /** Strict calendar date formatted as YYYY-MM-DD. */
  effectiveFrom: string;
  /** Strict calendar date formatted as YYYY-MM-DD, or null for the active price. */
  effectiveTo: string | null;
}

export interface CreateVariantPriceInput {
  variantId: string;
  cityId: string;
  exShowroomPrice: number;
  rtoPrice?: number;
  insurancePrice?: number;
  otherCharges?: number;
  onRoadPrice: number;
  effectiveFrom: string;
  effectiveTo?: string | null;
  dataSourceId?: string | null;
  sourceUrl?: string | null;
  lastVerifiedAt?: string | null;
}

export interface UpdateVariantPriceInput {
  exShowroomPrice?: number;
  rtoPrice?: number;
  insurancePrice?: number;
  otherCharges?: number;
  onRoadPrice?: number;
  effectiveFrom?: string;
  effectiveTo?: string | null;
  dataSourceId?: string | null;
  sourceUrl?: string | null;
  lastVerifiedAt?: string | null;
}

function assertNonNegativeIntegerInr(value: number, fieldName: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(
      `Invalid ${fieldName}: ${value}. Expected a non-negative integer INR amount.`
    );
  }
}

function validatePriceBreakdown(values: {
  exShowroomPrice: number;
  rtoPrice: number;
  insurancePrice: number;
  otherCharges: number;
  onRoadPrice: number;
}): void {
  assertNonNegativeIntegerInr(values.exShowroomPrice, "exShowroomPrice");
  assertNonNegativeIntegerInr(values.rtoPrice, "rtoPrice");
  assertNonNegativeIntegerInr(values.insurancePrice, "insurancePrice");
  assertNonNegativeIntegerInr(values.otherCharges, "otherCharges");
  assertNonNegativeIntegerInr(values.onRoadPrice, "onRoadPrice");

  if (values.onRoadPrice < values.exShowroomPrice) {
    throw new Error(
      `Invalid onRoadPrice (${values.onRoadPrice}): cannot be less than exShowroomPrice (${values.exShowroomPrice}).`
    );
  }
}

/**
 * Validates that a price period uses strict YYYY-MM-DD dates and is properly ordered.
 */
export function assertValidPricePeriod(period: PricePeriod): void {
  assertValidIsoDate(period.effectiveFrom, "effectiveFrom");

  if (period.effectiveTo !== null) {
    assertValidIsoDate(period.effectiveTo, "effectiveTo");

    if (period.effectiveTo < period.effectiveFrom) {
      throw new Error(
        `Invalid price period: effectiveTo (${period.effectiveTo}) cannot be earlier than effectiveFrom (${period.effectiveFrom}).`
      );
    }
  }
}

/**
 * Checks whether two strict YYYY-MM-DD price effective periods overlap (inclusive bounds).
 * Because SQLite/libSQL lacks PostgreSQL EXCLUDE range constraints, run this inside
 * every write transaction for `variant_prices`.
 */
export function doPricePeriodsOverlap(a: PricePeriod, b: PricePeriod): boolean {
  assertValidPricePeriod(a);
  assertValidPricePeriod(b);

  const aEndsAfterBStarts = a.effectiveTo === null || a.effectiveTo >= b.effectiveFrom;
  const bEndsAfterAStarts = b.effectiveTo === null || b.effectiveTo >= a.effectiveFrom;

  return aEndsAfterBStarts && bEndsAfterAStarts;
}

/**
 * Validates that a candidate price period uses strict YYYY-MM-DD dates, is ordered,
 * and does not overlap any existing period for the same (variant_id, city_id).
 */
export function assertNoOverlappingPricePeriod(
  candidate: PricePeriod,
  existingPeriods: PricePeriod[]
): void {
  assertValidPricePeriod(candidate);

  const hasOverlap = existingPeriods.some((period) =>
    doPricePeriodsOverlap(candidate, period)
  );

  if (hasOverlap) {
    throw new Error(
      `Overlapping price period detected for (${candidate.effectiveFrom} to ${candidate.effectiveTo ?? "active"}).`
    );
  }
}

const MAX_BUSY_RETRIES = 3;
const BASE_RETRY_DELAY_MS = 40;

function isSqliteBusyError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toUpperCase();
  return msg.includes("SQLITE_BUSY") || msg.includes("DATABASE IS LOCKED");
}

async function withSqliteBusyRetry<T>(fn: () => Promise<T>): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (error) {
      attempt += 1;
      if (!isSqliteBusyError(error) || attempt > MAX_BUSY_RETRIES) {
        throw error;
      }
      await new Promise((resolve) =>
        setTimeout(resolve, BASE_RETRY_DELAY_MS * attempt)
      );
    }
  }
}

/**
 * Inserts a verified city-specific price record inside a transaction after
 * checking for overlapping historical or active periods for the same variant and city.
 */
export async function insertVariantPrice(
  input: CreateVariantPriceInput
): Promise<VariantPrice> {
  const rtoPrice = input.rtoPrice ?? 0;
  const insurancePrice = input.insurancePrice ?? 0;
  const otherCharges = input.otherCharges ?? 0;
  const effectiveTo = input.effectiveTo ?? null;
  const lastVerifiedAt = input.lastVerifiedAt ?? null;

  validatePriceBreakdown({
    exShowroomPrice: input.exShowroomPrice,
    rtoPrice,
    insurancePrice,
    otherCharges,
    onRoadPrice: input.onRoadPrice,
  });

  assertValidPricePeriod({
    effectiveFrom: input.effectiveFrom,
    effectiveTo,
  });

  if (lastVerifiedAt !== null) {
    assertValidUtcIsoTimestamp(lastVerifiedAt, "lastVerifiedAt");
  }

  const db = getDb();

  return withSqliteBusyRetry(() =>
    db.transaction(
      async (tx) => {
        const existing = await tx
          .select({
            effectiveFrom: variantPrices.effectiveFrom,
            effectiveTo: variantPrices.effectiveTo,
          })
          .from(variantPrices)
          .where(
            and(
              eq(variantPrices.variantId, input.variantId),
              eq(variantPrices.cityId, input.cityId)
            )
          );

        assertNoOverlappingPricePeriod(
          { effectiveFrom: input.effectiveFrom, effectiveTo },
          existing
        );

        const timestamp = nowUtcIso();
        const [inserted] = await tx
          .insert(variantPrices)
          .values({
            variantId: input.variantId,
            cityId: input.cityId,
            exShowroomPrice: input.exShowroomPrice,
            rtoPrice,
            insurancePrice,
            otherCharges,
            onRoadPrice: input.onRoadPrice,
            effectiveFrom: input.effectiveFrom,
            effectiveTo,
            dataSourceId: input.dataSourceId ?? null,
            sourceUrl: input.sourceUrl ?? null,
            lastVerifiedAt,
            createdAt: timestamp,
            updatedAt: timestamp,
          })
          .returning();

        return inserted;
      },
      { behavior: "immediate" }
    )
  );
}

/**
 * Updates an existing city-specific price record inside a transaction,
 * excluding the current record from overlap validation.
 */
export async function updateVariantPrice(
  id: string,
  input: UpdateVariantPriceInput
): Promise<VariantPrice> {
  const db = getDb();

  return withSqliteBusyRetry(() =>
    db.transaction(
      async (tx) => {
        const [current] = await tx
          .select()
          .from(variantPrices)
          .where(eq(variantPrices.id, id))
          .limit(1);

        if (!current) {
          throw new Error(`Variant price record not found for id "${id}".`);
        }

        const nextValues = {
          exShowroomPrice: input.exShowroomPrice ?? current.exShowroomPrice,
          rtoPrice: input.rtoPrice ?? current.rtoPrice,
          insurancePrice: input.insurancePrice ?? current.insurancePrice,
          otherCharges: input.otherCharges ?? current.otherCharges,
          onRoadPrice: input.onRoadPrice ?? current.onRoadPrice,
          effectiveFrom: input.effectiveFrom ?? current.effectiveFrom,
          effectiveTo:
            input.effectiveTo === undefined ? current.effectiveTo : input.effectiveTo,
          dataSourceId:
            input.dataSourceId === undefined
              ? current.dataSourceId
              : input.dataSourceId,
          sourceUrl:
            input.sourceUrl === undefined ? current.sourceUrl : input.sourceUrl,
          lastVerifiedAt:
            input.lastVerifiedAt === undefined
              ? current.lastVerifiedAt
              : input.lastVerifiedAt,
        };

        validatePriceBreakdown(nextValues);
        assertValidPricePeriod({
          effectiveFrom: nextValues.effectiveFrom,
          effectiveTo: nextValues.effectiveTo,
        });

        if (nextValues.lastVerifiedAt !== null) {
          assertValidUtcIsoTimestamp(nextValues.lastVerifiedAt, "lastVerifiedAt");
        }

        const otherPeriods = await tx
          .select({
            effectiveFrom: variantPrices.effectiveFrom,
            effectiveTo: variantPrices.effectiveTo,
          })
          .from(variantPrices)
          .where(
            and(
              eq(variantPrices.variantId, current.variantId),
              eq(variantPrices.cityId, current.cityId),
              ne(variantPrices.id, id)
            )
          );

        assertNoOverlappingPricePeriod(
          {
            effectiveFrom: nextValues.effectiveFrom,
            effectiveTo: nextValues.effectiveTo,
          },
          otherPeriods
        );

        const [updated] = await tx
          .update(variantPrices)
          .set({
            ...nextValues,
            updatedAt: nowUtcIso(),
          })
          .where(eq(variantPrices.id, id))
          .returning();

        return updated;
      },
      { behavior: "immediate" }
    )
  );
}
