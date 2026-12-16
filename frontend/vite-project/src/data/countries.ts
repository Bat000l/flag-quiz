import type { Continent, Country, CountryCode } from "../types";

type CountryEntry = [code: string, name: string, continent: Continent, lat: number, lng: number];

const entries: CountryEntry[] = [
  ["FR", "France", "europe", 46.6, 2.2],
  ["DE", "Allemagne", "europe", 51.2, 10.4],
  ["ES", "Espagne", "europe", 40.4, -3.7],
  ["IT", "Italie", "europe", 41.9, 12.6],
  ["PT", "Portugal", "europe", 39.4, -8.2],
  ["GB", "Royaume-Uni", "europe", 54.0, -2.0],
  ["IE", "Irlande", "europe", 53.4, -8.2],
  ["BE", "Belgique", "europe", 50.5, 4.5],
  ["NL", "Pays-Bas", "europe", 52.1, 5.3],
  ["CH", "Suisse", "europe", 46.8, 8.2],
  ["AT", "Autriche", "europe", 47.5, 14.6],
  ["PL", "Pologne", "europe", 51.9, 19.1],
  ["SE", "Suède", "europe", 62.0, 15.0],
  ["NO", "Norvège", "europe", 61.0, 8.5],
  ["FI", "Finlande", "europe", 64.0, 26.0],
  ["DK", "Danemark", "europe", 56.0, 10.0],
  ["GR", "Grèce", "europe", 39.1, 22.0],
  ["UA", "Ukraine", "europe", 49.0, 32.0],
  ["RU", "Russie", "europe", 61.5, 99.0],
  ["TR", "Turquie", "asia", 39.0, 35.0],
  ["CN", "Chine", "asia", 35.0, 103.0],
  ["JP", "Japon", "asia", 36.2, 138.3],
  ["KR", "Corée du Sud", "asia", 36.5, 127.9],
  ["IN", "Inde", "asia", 22.0, 79.0],
  ["TH", "Thaïlande", "asia", 15.0, 101.0],
  ["VN", "Vietnam", "asia", 16.0, 107.8],
  ["ID", "Indonésie", "asia", -2.5, 118.0],
  ["SA", "Arabie saoudite", "asia", 24.0, 45.0],
  ["IR", "Iran", "asia", 32.4, 53.7],
  ["EG", "Égypte", "africa", 26.8, 30.8],
  ["MA", "Maroc", "africa", 31.8, -7.1],
  ["DZ", "Algérie", "africa", 28.0, 3.0],
  ["NG", "Nigeria", "africa", 9.1, 8.7],
  ["ZA", "Afrique du Sud", "africa", -29.0, 24.0],
  ["KE", "Kenya", "africa", 0.0, 38.0],
  ["ET", "Éthiopie", "africa", 9.1, 40.5],
  ["SN", "Sénégal", "africa", 14.5, -14.5],
  ["US", "États-Unis", "north-america", 39.8, -98.6],
  ["CA", "Canada", "north-america", 56.1, -106.3],
  ["MX", "Mexique", "north-america", 23.6, -102.5],
  ["CU", "Cuba", "north-america", 21.5, -78.0],
  ["BR", "Brésil", "south-america", -10.0, -55.0],
  ["AR", "Argentine", "south-america", -34.0, -64.0],
  ["CL", "Chili", "south-america", -30.0, -71.0],
  ["CO", "Colombie", "south-america", 4.0, -72.0],
  ["PE", "Pérou", "south-america", -10.0, -76.0],
  ["AU", "Australie", "oceania", -25.0, 134.0],
  ["NZ", "Nouvelle-Zélande", "oceania", -41.0, 174.0],
];

export function getFlagUrl(code: string): string {
  return `https://flagcdn.com/w320/${code.toLowerCase()}.png`;
}

export const countries: Country[] = entries.map(([code, name, continent, lat, lng]) => ({
  code,
  name,
  continent,
  flagUrl: getFlagUrl(code),
  center: { lat, lng },
}));

export const countriesByCode: Partial<Record<CountryCode, Country>> = Object.fromEntries(
  countries.map((country) => [country.code, country]),
);
