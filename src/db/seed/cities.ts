import { getDb } from "../index";
import { cities, type NewCity } from "../schema/cities";

/**
 * Verified launch city seed entries.
 * Populate this array only with verified city and state codes before running seeds.
 */
export const citySeeds: NewCity[] = [];

export async function seedCities(): Promise<number> {
  if (citySeeds.length === 0) {
    return 0;
  }

  const db = getDb();
  await db.insert(cities).values(citySeeds).onConflictDoNothing({
    target: cities.slug,
  });

  return citySeeds.length;
}
