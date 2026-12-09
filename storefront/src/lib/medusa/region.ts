import { unstable_cache } from "next/cache";
import { DEFAULT_COUNTRY_CODE, hasPublishableKey, medusa } from "./client";

export type StoreRegion = {
  id: string;
  name: string;
  currency_code: string;
  countries?: { iso_2?: string | null }[];
};

async function fetchRegions(): Promise<StoreRegion[]> {
  if (!hasPublishableKey()) return [];
  try {
    const res = await medusa.store.region.list({ limit: 50 });
    return (res.regions || []) as StoreRegion[];
  } catch {
    return [];
  }
}

export const listRegions = unstable_cache(fetchRegions, ["medusa-regions"], {
  revalidate: 300,
  tags: ["regions"],
});

export async function getCanadaRegion(): Promise<StoreRegion | null> {
  const regions = await listRegions();
  const code = DEFAULT_COUNTRY_CODE;
  const match =
    regions.find((r) =>
      r.countries?.some((c) => (c.iso_2 || "").toLowerCase() === code)
    ) ||
    regions.find((r) => (r.currency_code || "").toLowerCase() === "cad") ||
    regions[0] ||
    null;
  return match;
}
