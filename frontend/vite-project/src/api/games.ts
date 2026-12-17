import type { Answer, AnswerResult, CreateGameRequest, GameId, PublicGame } from "@shared/types";
import { postJson } from "./client";
import { isAnswerResult, isPublicGame } from "./schemas";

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
