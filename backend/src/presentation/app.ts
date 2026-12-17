import cors from "@fastify/cors";
import Fastify, { type FastifyServerOptions } from "fastify";
import { NotFoundError } from "../business/errors.js";
import type { Services } from "../container.js";
import { toApiError } from "./http-errors.js";
import { countryRoutes } from "./routes/countries.routes.js";
import { gameRoutes } from "./routes/games.routes.js";

/**
 * Construit l'application Fastify autour des services métier, sans la démarrer.
 *
 * @param services - Services créés par `createServices` (voir `container.ts`), ou des doublures pour les tests.
 * @param options - Options Fastify, par exemple `{ logger: true }`.
 * @returns L'application prête, à démarrer avec `listen` ou à tester avec `inject`.
 * @remarks Les routes sont servies sous `/api`. Toute erreur passe par {@link toApiError}.
 */
export async function buildApp(services: Services, options: FastifyServerOptions = {}) {
  const app = Fastify(options);
  await app.register(cors, { origin: true });

  app.setErrorHandler((error, request, reply) => {
    const apiError = toApiError(error);
    if (apiError.statusCode === 500) request.log.error(error);
    return reply.status(apiError.statusCode).send(apiError);
  });

  app.setNotFoundHandler((request) => {
    throw new NotFoundError(`Route ${request.method} ${request.url} inconnue.`);
  });

  await app.register(countryRoutes, { prefix: "/api", countries: services.countries });
  await app.register(gameRoutes, { prefix: "/api", games: services.games });
  return app;
}
