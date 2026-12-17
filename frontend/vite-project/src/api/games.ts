import type { Answer, AnswerResult, CreateGameRequest, GameId, PublicGame } from "@shared/types";
import { postJson } from "./client";
import { isAnswerResult, isPublicGame } from "./schemas";

/** Crée une partie côté serveur. */
export function createGame(request: CreateGameRequest): Promise<PublicGame> {
  return postJson("/games", request, isPublicGame);
}

/** Envoie la réponse à la question en cours. */
export function submitAnswer(gameId: GameId, answer: Answer): Promise<AnswerResult> {
  return postJson(`/games/${gameId}/answers`, answer, isAnswerResult);
}
