import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  specDefinitions,
  specValues,
  variantSpecValues,
  type SpecDataType,
  type SpecValue,
  type VariantSpecValue,
} from "@/db/schema/specifications";

export interface ValidatedSpecValue {
  value: string;
  numericValue: number | null;
}

const RANGE_PATTERN = /^\s*(-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)\s*$/;

/**
 * Validates and normalizes a model-level or variant-level specification value
 * against its `spec_definitions.data_type`.
 *
 * Rules:
 * - `text`: non-empty trimmed string; `numericValue` must be null/omitted.
 * - `number`: valid finite number; `numericValue` is always populated and matches `value`.
 * - `boolean`: strictly normalized to `"true"` or `"false"`; `numericValue` must be null/omitted.
 * - `range`: strictly formatted `"min-max"` with finite numbers and `min <= max`; `numericValue` stores `min`.
 */
export function validateSpecValue(
  dataType: SpecDataType,
  rawValue: string,
  rawNumericValue?: number | null
): ValidatedSpecValue {
  if (typeof rawValue !== "string") {
    throw new Error("Specification value must be a string.");
  }

  const trimmed = rawValue.trim();
  if (trimmed.length === 0) {
    throw new Error("Specification value cannot be empty.");
  }

  switch (dataType) {
    case "text": {
      if (rawNumericValue !== undefined && rawNumericValue !== null) {
        throw new Error(
          'Text specification cannot include a numeric_value.'
        );
      }
      return { value: trimmed, numericValue: null };
    }

    case "number": {
      const parsedFromValue = Number(trimmed);
      if (!Number.isFinite(parsedFromValue)) {
        throw new Error(
          `Invalid numeric specification value: "${rawValue}".`
        );
      }

      if (rawNumericValue !== undefined && rawNumericValue !== null) {
        if (!Number.isFinite(rawNumericValue)) {
          throw new Error("numeric_value must be a finite number.");
        }
        if (Math.abs(rawNumericValue - parsedFromValue) > 1e-9) {
          throw new Error(
            `numeric_value (${rawNumericValue}) does not match value ("${trimmed}").`
          );
        }
      }

      return {
        value: String(parsedFromValue),
        numericValue: parsedFromValue,
      };
    }

    case "boolean": {
      if (rawNumericValue !== undefined && rawNumericValue !== null) {
        throw new Error(
          "Boolean specification cannot include a numeric_value."
        );
      }
      const lower = trimmed.toLowerCase();
      if (lower !== "true" && lower !== "false") {
        throw new Error(
          `Invalid boolean specification value: "${rawValue}". Expected "true" or "false".`
        );
      }
      return { value: lower, numericValue: null };
    }

    case "range": {
      const match = RANGE_PATTERN.exec(trimmed);
      if (!match) {
        throw new Error(
          `Invalid range specification value: "${rawValue}". Expected format "min-max" (e.g. "30-35").`
        );
      }

      const min = Number(match[1]);
      const max = Number(match[2]);
      if (!Number.isFinite(min) || !Number.isFinite(max)) {
        throw new Error(
          `Range specification bounds must be finite numbers: "${rawValue}".`
        );
      }
      if (min > max) {
        throw new Error(
          `Invalid range specification: min (${min}) cannot exceed max (${max}).`
        );
      }

      if (rawNumericValue !== undefined && rawNumericValue !== null) {
        if (!Number.isFinite(rawNumericValue)) {
          throw new Error("numeric_value must be a finite number.");
        }
        if (Math.abs(rawNumericValue - min) > 1e-9) {
          throw new Error(
            `Range numeric_value (${rawNumericValue}) must equal the range minimum (${min}).`
          );
        }
      }

      return {
        value: `${min}-${max}`,
        numericValue: min,
      };
    }
  }
}

export interface UpsertModelSpecValueInput {
  bikeModelId: string;
  specDefinitionId: string;
  value: string;
  numericValue?: number | null;
}

export interface UpsertVariantSpecValueInput {
  variantId: string;
  specDefinitionId: string;
  value: string;
  numericValue?: number | null;
}

/**
 * Validates a model-level specification value against its `spec_definitions.data_type`
 * and atomically inserts or updates `spec_values` inside an IMMEDIATE transaction.
 */
export async function upsertModelSpecValue(
  input: UpsertModelSpecValueInput
): Promise<SpecValue> {
  const db = getDb();

  return db.transaction(
    async (tx) => {
      const [definition] = await tx
        .select({
          id: specDefinitions.id,
          dataType: specDefinitions.dataType,
        })
        .from(specDefinitions)
        .where(eq(specDefinitions.id, input.specDefinitionId))
        .limit(1);

      if (!definition) {
        throw new Error(
          `Specification definition not found for id "${input.specDefinitionId}".`
        );
      }

      const validated = validateSpecValue(
        definition.dataType,
        input.value,
        input.numericValue
      );

      const [row] = await tx
        .insert(specValues)
        .values({
          bikeModelId: input.bikeModelId,
          specDefinitionId: input.specDefinitionId,
          value: validated.value,
          numericValue: validated.numericValue,
        })
        .onConflictDoUpdate({
          target: [specValues.bikeModelId, specValues.specDefinitionId],
          set: {
            value: validated.value,
            numericValue: validated.numericValue,
          },
        })
        .returning();

      return row;
    },
    { behavior: "immediate" }
  );
}

/**
 * Validates a variant-level specification value against its `spec_definitions.data_type`
 * and atomically inserts or updates `variant_spec_values` inside an IMMEDIATE transaction.
 */
export async function upsertVariantSpecValue(
  input: UpsertVariantSpecValueInput
): Promise<VariantSpecValue> {
  const db = getDb();

  return db.transaction(
    async (tx) => {
      const [definition] = await tx
        .select({
          id: specDefinitions.id,
          dataType: specDefinitions.dataType,
        })
        .from(specDefinitions)
        .where(eq(specDefinitions.id, input.specDefinitionId))
        .limit(1);

      if (!definition) {
        throw new Error(
          `Specification definition not found for id "${input.specDefinitionId}".`
        );
      }

      const validated = validateSpecValue(
        definition.dataType,
        input.value,
        input.numericValue
      );

      const [row] = await tx
        .insert(variantSpecValues)
        .values({
          variantId: input.variantId,
          specDefinitionId: input.specDefinitionId,
          value: validated.value,
          numericValue: validated.numericValue,
        })
        .onConflictDoUpdate({
          target: [
            variantSpecValues.variantId,
            variantSpecValues.specDefinitionId,
          ],
          set: {
            value: validated.value,
            numericValue: validated.numericValue,
          },
        })
        .returning();

      return row;
    },
    { behavior: "immediate" }
  );
}
