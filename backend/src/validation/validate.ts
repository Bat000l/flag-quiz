import { plainToInstance, type ClassConstructor } from "class-transformer";
import { validate, type ValidationError } from "class-validator";
import type { ValidationIssue } from "@shared/types.js";
import { HttpError } from "../errors.js";
import { isRecord } from "../utils/guards.js";

function toIssues(errors: readonly ValidationError[], parentPath = ""): ValidationIssue[] {
  return errors.flatMap((error) => {
    const field = parentPath ? `${parentPath}.${error.property}` : error.property;
    const own: ValidationIssue[] = error.constraints
      ? [{ field, messages: Object.values(error.constraints) }]
      : [];
    return [...own, ...toIssues(error.children ?? [], field)];
  });
}

/** Transforme une donnée reçue en instance d'une classe Input, puis la valide. */
export async function parseInput<T extends object>(inputClass: ClassConstructor<T>, payload: unknown): Promise<T> {
  if (!isRecord(payload)) {
    throw new HttpError(400, "Les données envoyées doivent être un objet JSON.");
  }
  const instance = plainToInstance(inputClass, payload);
  const errors = await validate(instance, { whitelist: true, forbidNonWhitelisted: true });
  if (errors.length > 0) {
    throw new HttpError(400, "Les données envoyées sont invalides.", toIssues(errors));
  }
  return instance;
}
