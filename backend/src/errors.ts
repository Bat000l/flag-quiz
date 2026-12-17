import type { ApiError, ValidationIssue } from "@shared/types.js";
import { isRecord } from "./utils/guards.js";

type HttpStatus = ApiError["statusCode"];

const STATUS_LABELS: Record<HttpStatus, string> = {
  400: "Bad Request",
  404: "Not Found",
  409: "Conflict",
  500: "Internal Server Error",
};

/** Erreur métier qui porte le code HTTP à renvoyer au client. */
export class HttpError extends Error {
  constructor(
    readonly statusCode: HttpStatus,
    message: string,
    readonly issues?: ValidationIssue[],
  ) {
    super(message);
  }
}

/** Convertit n'importe quelle erreur levée en réponse {@link ApiError}. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof HttpError) {
    const apiError: ApiError = { statusCode: error.statusCode, error: STATUS_LABELS[error.statusCode], message: error.message };
    if (error.issues) apiError.issues = error.issues;
    return apiError;
  }
  if (isRecord(error) && error.statusCode === 400 && typeof error.message === "string") {
    return { statusCode: 400, error: STATUS_LABELS[400], message: error.message };
  }
  return { statusCode: 500, error: STATUS_LABELS[500], message: "Erreur interne du serveur." };
}
