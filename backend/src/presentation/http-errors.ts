import type { ApiError } from "@shared/types.js";
import { ConflictError, InvalidInputError, NotFoundError } from "../business/errors.js";
import { isRecord } from "../utils/guards.js";

type HttpStatus = ApiError["statusCode"];

const STATUS_LABELS: Record<HttpStatus, string> = {
  400: "Bad Request",
  404: "Not Found",
  409: "Conflict",
  500: "Internal Server Error",
};

function apiError(statusCode: HttpStatus, message: string): ApiError {
  return { statusCode, error: STATUS_LABELS[statusCode], message };
}

/**
 * Traduit n'importe quelle erreur levée en réponse HTTP {@link ApiError}.
 *
 * @param error - Erreur levée par une route, un service ou Fastify.
 * @returns 400 pour {@link InvalidInputError} et les JSON mal formés, 404 pour {@link NotFoundError},
 * 409 pour {@link ConflictError}, 500 pour tout le reste.
 * @remarks Seul endroit où les erreurs métier deviennent des codes HTTP. En 500, le message d'origine
 * n'est pas renvoyé au client.
 */
export function toApiError(error: unknown): ApiError {
  if (error instanceof InvalidInputError) {
    const response = apiError(400, error.message);
    if (error.issues) response.issues = error.issues;
    return response;
  }
  if (error instanceof NotFoundError) return apiError(404, error.message);
  if (error instanceof ConflictError) return apiError(409, error.message);
  if (isRecord(error) && error.statusCode === 400 && typeof error.message === "string") {
    return apiError(400, error.message);
  }
  return apiError(500, "Erreur interne du serveur.");
}
