import type { FastifyPluginAsync } from "fastify";
import type { AnswerResult, GameSummary, PublicGame, QuestionReview } from "@shared/types.js";
import type { GameService } from "../../business/game.service.js";
import { CreateGameInput, GameParamsInput, parseAnswer } from "../validation/inputs.js";
import { parseInput } from "../validation/validate.js";

/** Routes de déroulement d'une partie. */
export const gameRoutes: FastifyPluginAsync<{ games: GameService }> = async (app, { games }) => {
  app.post("/games", async (request, reply): Promise<PublicGame> => {
    const input = await parseInput(CreateGameInput, request.body ?? {});
    reply.code(201);
    return games.createGame(input);
  });

  app.get("/games", async (): Promise<GameSummary[]> => games.listGames());

  app.get("/games/:id/results", async (request): Promise<QuestionReview[]> => {
    const { id } = await parseInput(GameParamsInput, request.params);
    return games.getReviews(id);
  });

  app.get("/games/:id", async (request): Promise<PublicGame> => {
    const { id } = await parseInput(GameParamsInput, request.params);
    return games.getGame(id);
  });

  app.post("/games/:id/answers", async (request): Promise<AnswerResult> => {
    const { id } = await parseInput(GameParamsInput, request.params);
    const answer = await parseAnswer(request.body);
    return games.submitAnswer(id, answer);
  });
};
