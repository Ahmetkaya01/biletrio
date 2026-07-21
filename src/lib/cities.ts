// path: src/lib/cities.ts
export const FEATURED_CITIES = [
  "İstanbul",
  "Ankara",
  "İzmir",
  "Antalya",
  "Bursa",
  "Nevşehir",
  "Tokat",
  "Sivas",
  "Amasya",
] as const;

export type FeaturedCity = (typeof FEATURED_CITIES)[number];

export function citySlug(city: string): string {
  return city
    .toLocaleLowerCase("tr")
    .replaceAll("ı", "i")
    .replaceAll("ğ", "g")
    .replaceAll("ü", "u")
    .replaceAll("ş", "s")
    .replaceAll("ö", "o")
    .replaceAll("ç", "c")
    .replaceAll(/\s+/g, "-");
}
