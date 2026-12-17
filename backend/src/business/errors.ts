import type { ValidationIssue } from "@shared/types.js";

/** Donnée reçue invalide, ou contraire aux règles du jeu. */
export class InvalidInputError extends Error {
  constructor(
    message: string,
    readonly issues?: ValidationIssue[],
  ) {
    super(message);
  }
}

/** Ressource introuvable. */
export class NotFoundError extends Error {}

/** Action impossible dans l'état actuel de la ressource. */
export class ConflictError extends Error {}
