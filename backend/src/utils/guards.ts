/** Vérifie qu'une valeur inconnue est un objet simple, indexable par chaîne. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Vérifie qu'une valeur inconnue fait partie d'une liste de valeurs autorisées. */
export function isOneOf<const T extends string>(allowed: readonly T[], value: unknown): value is T {
  return typeof value === "string" && allowed.some((candidate) => candidate === value);
}
