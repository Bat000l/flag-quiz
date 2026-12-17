import type { Continent, GameMode } from "@shared/types";
import type { Guard } from "./utils/guards";

/** Nom français de chaque continent. `Record` oblige à n'en oublier aucun. */
export const CONTINENT_LABELS: Record<Continent, string> = {
  africa: "Afrique",
  asia: "Asie",
  europe: "Europe",
  "north-america": "Amérique du Nord",
  "south-america": "Amérique du Sud",
  oceania: "Océanie",
};

/** Présentation de chaque mode de jeu sur l'écran d'accueil. */
export const MODE_LABELS: Record<GameMode, { title: string; description: string; prompt: string }> = {
  map: {
    title: "Carte",
    description: "Trouve le pays du drapeau sur la carte du monde.",
    prompt: "Clique sur le pays de ce drapeau.",
  },
  quiz: {
    title: "Quiz",
    description: "Choisis le bon nom parmi quatre propositions.",
    prompt: "À quel pays appartient ce drapeau ?",
  },
  drag: {
    title: "Glisser-déposer",
    description: "Fais glisser chaque drapeau sur son pays, dans l'ordre que tu veux.",
    prompt: "Fais glisser chaque drapeau sur son pays.",
  },
};

/** Garde pour les continents, tirée des clés de {@link CONTINENT_LABELS}. */
export const isContinent: Guard<Continent> = (value): value is Continent =>
  typeof value === "string" && Object.hasOwn(CONTINENT_LABELS, value);

/** Garde pour les modes de jeu, tirée des clés de {@link MODE_LABELS}. */
export const isGameMode: Guard<GameMode> = (value): value is GameMode =>
  typeof value === "string" && Object.hasOwn(MODE_LABELS, value);
