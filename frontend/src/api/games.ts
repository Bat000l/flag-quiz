import type {
  Answer,
  AnswerResult,
  CreateGameRequest,
  GameId,
  GameSummary,
  PublicGame,
  QuestionReview,
} from "@shared/types";
import { isArrayOf } from "../utils/guards";
import { getJson, postJson } from "./client";
import { isAnswerResult, isGameSummary, isPublicGame, isQuestionReview } from "./schemas";

/**
 * Crée une partie côté serveur.
 *
 * @param request - Mode, nombre de questions et continent facultatif.
 * @returns La partie créée, sans les réponses attendues.
 * @throws `Error` si le serveur refuse les réglages ou est injoignable.
 */
export function createGame(request: CreateGameRequest): Promise<PublicGame> {
  return postJson("/games", request, isPublicGame);
}

/**
 * Envoie la réponse à la question en cours.
 *
 * @param gameId - Identifiant de la partie.
 * @param answer - Réponse du joueur, avec l'indice de la question en cours.
 * @returns La correction, le nouveau score et le statut de la partie.
 * @throws `Error` si la partie n'existe pas, si la question n'est pas la question en cours,
 * si la réponse est invalide ou si le serveur est injoignable.
 */
export function submitAnswer(gameId: GameId, answer: Answer): Promise<AnswerResult> {
  return postJson(`/games/${gameId}/answers`, answer, isAnswerResult);
}

/**
 * Récupère l'historique des parties jouées.
 *
 * @returns Les parties ayant reçu au moins une réponse, de la plus récente à la plus ancienne.
 * @throws `Error` si le serveur est injoignable ou renvoie une erreur.
 */
export function listGames(): Promise<GameSummary[]> {
  return getJson("/games", isArrayOf(isGameSummary));
}

/**
 * Récupère les réponses données dans une partie.
 *
 * @param gameId - Identifiant de la partie.
 * @returns Les questions jouées, dans l'ordre des réponses.
 * @throws `Error` si la partie n'existe pas ou si le serveur est injoignable.
 */
export function getGameReviews(gameId: GameId): Promise<QuestionReview[]> {
  return getJson(`/games/${gameId}/results`, isArrayOf(isQuestionReview));
}
