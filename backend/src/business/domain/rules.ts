import type { Continent, GameMode } from "@shared/types.js";

type ExhaustiveCheck<T extends string, L extends readonly string[]> = [Exclude<T, L[number]>] extends [never]
  ? unknown
  : { missing: Exclude<T, L[number]> };

/** Crée une liste d'exécution qui doit contenir toutes les valeurs d'une union littérale. */
export function listAll<T extends string>() {
  return <const L extends readonly T[]>(values: L & ExhaustiveCheck<T, L>): L => values;
}

/** Tous les continents, utilisables à l'exécution pour la validation. */
export const CONTINENTS = listAll<Continent>()([
  "africa",
  "asia",
  "europe",
  "north-america",
  "south-america",
  "oceania",
]);

/** Tous les modes de jeu, utilisables à l'exécution pour la validation. */
export const GAME_MODES = listAll<GameMode>()(["map", "quiz", "drag"]);

/** Règles chiffrées d'une partie. */
export const GAME_RULES = {
  defaultQuestionCount: 10,
  minQuestionCount: 1,
  maxQuestionCount: 30,
  quizChoiceCount: 4,
} as const;
