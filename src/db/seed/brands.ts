import { getDb } from "../index";
import { brands, type NewBrand } from "../schema/brands";

/**
 * Verified brand seed entries.
 * Populate this array only with verified brand records before running seeds.
 */
export const brandSeeds: NewBrand[] = [];

export async function seedBrands(): Promise<number> {
  if (brandSeeds.length === 0) {
    return 0;
  }

  const db = getDb();
  await db.insert(brands).values(brandSeeds).onConflictDoNothing({
    target: brands.slug,
  });

  return brandSeeds.length;
}
