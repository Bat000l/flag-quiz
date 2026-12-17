import { plainToInstance, type ClassConstructor } from "class-transformer";
import { validate, type ValidationError } from "class-validator";
import type { ValidationIssue } from "@shared/types.js";
import { InvalidInputError } from "../../business/errors.js";
import { isRecord } from "../../utils/guards.js";

function toIssues(errors: readonly ValidationError[], parentPath = ""): ValidationIssue[] {
  return errors.flatMap((error) => {
    const field = parentPath ? `${parentPath}.${error.property}` : error.property;
    const own: ValidationIssue[] = error.constraints
      ? [{ field, messages: Object.values(error.constraints) }]
      : [];
    return [...own, ...toIssues(error.children ?? [], field)];
  });
}

/**
 * Transforme une donnée reçue en instance d'une classe Input, puis la valide.
 *
 * @param inputClass - Classe Input décorée avec class-validator.
 * @param payload - Donnée brute : corps, query ou paramètres de la requête.
 * @returns Une instance typée et validée de `inputClass`.
 * @throws {@link InvalidInputError} si `payload` n'est pas un objet, s'il contient un champ inconnu,
 * ou si une contrainte n'est pas respectée ; `issues` donne alors les messages par champ.
 * @remarks Les décorateurs de transformation (`@Type`, `@Transform`) s'appliquent avant la validation.
 * @example
 * ```ts
 * const { id } = await parseInput(GameParamsInput, request.params);
 * ```
 */
export async function parseInput<T extends object>(inputClass: ClassConstructor<T>, payload: unknown): Promise<T> {
  if (!isRecord(payload)) {
    throw new InvalidInputError("Les données envoyées doivent être un objet JSON.");
  }
  const instance = plainToInstance(inputClass, payload);
  const errors = await validate(instance, { whitelist: true, forbidNonWhitelisted: true });
  if (errors.length > 0) {
    throw new InvalidInputError("Les données envoyées sont invalides.", toIssues(errors));
  }
  return instance;
}
