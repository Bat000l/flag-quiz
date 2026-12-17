import cors from "@fastify/cors";
import Fastify, { type FastifyServerOptions } from "fastify";
import type { Country, CountryCode, GameId, GameSession } from "@shared/types.js";
import { countries } from "./data/countries.js";
import { HttpError, toApiError } from "./errors.js";
import { InMemoryRepository } from "./repositories/repository.js";
import { countryRoutes } from "./routes/countries.routes.js";
import { gameRoutes } from "./routes/games.routes.js";
import { GameService } from "./services/game.service.js";

/** Construit l'application Fastify sans la démarrer. */
export async function buildApp(options: FastifyServerOptions = {}) {
  const countryRepository = new InMemoryRepository<Country, CountryCode>((country) => country.code, countries);
  const gameRepository = new InMemoryRepository<GameSession, GameId>((game) => game.id);
  const games = new GameService(countryRepository, gameRepository);

  const app = Fastify(options);
  await app.register(cors, { origin: true });

  app.setErrorHandler((error, request, reply) => {
    const apiError = toApiError(error);
    if (apiError.statusCode === 500) request.log.error(error);
    return reply.status(apiError.statusCode).send(apiError);
  });

  app.setNotFoundHandler((request) => {
    throw new HttpError(404, `Route ${request.method} ${request.url} inconnue.`);
  });

  await app.register(countryRoutes, { prefix: "/api", countries: countryRepository });
  await app.register(gameRoutes, { prefix: "/api", games });
  return app;
}
