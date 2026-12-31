import { getDb } from "../index";
import {
  specDefinitions,
  type NewSpecDefinition,
} from "../schema/specifications";

/**
 * Verified specification definition seed entries.
 * Populate this array only with approved spec keys, units, and categories before running seeds.
 */
export const specDefinitionSeeds: NewSpecDefinition[] = [];

export async function seedSpecDefinitions(): Promise<number> {
  if (specDefinitionSeeds.length === 0) {
    return 0;
  }

  const db = getDb();
  await db
    .insert(specDefinitions)
    .values(specDefinitionSeeds)
    .onConflictDoNothing({
      target: specDefinitions.slug,
    });

  return specDefinitionSeeds.length;
}
