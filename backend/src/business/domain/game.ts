import type {
  Answer,
  AnswerResult,
  Country,
  CountrySummary,
  DistributiveOmit,
  GameMode,
  GameSession,
  PublicGame,
  PublicQuestion,
  Question,
} from "@shared/types.js";
import { distanceKm } from "../../utils/geo.js";
import { sample, shuffle } from "../../utils/random.js";
import { InvalidInputError } from "../errors.js";
import { GAME_RULES } from "./rules.js";

/** Correction d'une réponse, avant mise à jour du score et du statut. */
export type Correction = DistributiveOmit<AnswerResult, "score" | "status">;

/** Réduit un pays à son code et son nom. */
export const toSummary = ({ code, name }: Country): CountrySummary => ({ code, name });

/** Compte les bonnes réponses d'une partie. */
export const scoreOf = (game: GameSession): number => game.results.filter(({ result }) => result.isCorrect).length;

function toPublicQuestion(question: Question): PublicQuestion {
  const { flagUrl, name } = question.country;
  return question.mode === "map"
    ? { mode: "map", flagUrl, countryName: name }
    : { mode: "quiz", flagUrl, choices: question.choices };
}

/**
 * Construit la vue d'une partie envoyée au client.
 *
 * @param game - Partie complète, telle qu'enregistrée.
 * @returns La partie sans les réponses attendues : en mode carte, seul le nom du pays est donné ;
 * en mode quiz, seuls le drapeau et les propositions.
 * @remarks Fonction pure. C'est le seul point par lequel une partie sort vers le client.
 */
export function toPublicGame(game: GameSession): PublicGame {
  return {
    id: game.id,
    mode: game.mode,
    continent: game.continent,
    questions: game.questions.map(toPublicQuestion),
    answered: game.results.length,
    score: scoreOf(game),
    status: game.results.length === game.questions.length ? "finished" : "in-progress",
  };
}

/**
 * Construit une question sur un pays.
 *
 * @param mode - Mode de la partie.
 * @param country - Pays à faire deviner.
 * @param pool - Pays parmi lesquels tirer les leurres en mode quiz.
 * @returns Une question carte, ou une question quiz avec `GAME_RULES.quizChoiceCount` propositions mélangées.
 * @remarks Aléatoire. Si `pool` contient trop peu de pays, le quiz a moins de propositions.
 */
export function buildQuestion(mode: GameMode, country: Country, pool: readonly Country[]): Question {
  if (mode === "map") return { mode, country };
  const others = pool.filter((candidate) => candidate.code !== country.code);
  const decoys = sample(others, GAME_RULES.quizChoiceCount - 1);
  return { mode, country, choices: shuffle([country, ...decoys]).map(toSummary) };
}

/**
 * Corrige une réponse.
 *
 * @param question - Question posée, avec le pays attendu.
 * @param answer - Réponse du joueur.
 * @param clicked - Pays cliqué en mode carte, ou `null` s'il est inconnu ou en mode quiz.
 * @returns La correction. En mode carte, `distanceKm` vaut 0 si la réponse est juste,
 * sinon la distance entre le clic et le centre du pays attendu.
 * @throws {@link InvalidInputError} si le mode de la réponse diffère de celui de la question,
 * ou si le pays choisi au quiz ne fait pas partie des propositions.
 * @remarks Fonction pure : ne calcule ni le score ni le statut de la partie.
 */
export function gradeAnswer(question: Question, answer: Answer, clicked: Country | null): Correction {
  const correct = toSummary(question.country);

  if (question.mode === "map" && answer.mode === "map") {
    const isCorrect = answer.clickedCode === correct.code;
    return {
      mode: "map",
      isCorrect,
      correct,
      selected: clicked ? toSummary(clicked) : null,
      distanceKm: isCorrect ? 0 : distanceKm(answer.clicked, question.country.center),
    };
  }

  if (question.mode === "quiz" && answer.mode === "quiz") {
    const selected = question.choices.find((choice) => choice.code === answer.selected);
    if (!selected) throw new InvalidInputError(`Le pays ${answer.selected} ne fait pas partie des propositions.`);
    return { mode: "quiz", isCorrect: selected.code === correct.code, correct, selected };
  }

  throw new InvalidInputError(`Cette partie attend une réponse en mode « ${question.mode} ».`);
}
