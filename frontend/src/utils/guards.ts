/** Fonction qui vérifie à l'exécution qu'une valeur inconnue a le type `T`. */
export type Guard<T> = (value: unknown) => value is T;

type Literal = string | number | boolean | null;

/** Vérifie qu'une valeur est un objet simple, indexable par chaîne. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Garde pour les chaînes de caractères. */
export const isString: Guard<string> = (value): value is string => typeof value === "string";

/** Garde pour les nombres finis. `NaN` et `Infinity` sont refusés. */
export const isNumber: Guard<number> = (value): value is number => typeof value === "number" && Number.isFinite(value);

/** Garde pour les booléens. */
export const isBoolean: Guard<boolean> = (value): value is boolean => typeof value === "boolean";

/** Crée une garde qui accepte seulement certaines valeurs littérales. */
export function isLiteral<const T extends readonly Literal[]>(...values: T): Guard<T[number]> {
  return (value): value is T[number] => values.some((candidate) => candidate === value);
}

/** Crée une garde pour un tableau dont chaque élément satisfait `guard`. */
export function isArrayOf<T>(guard: Guard<T>): Guard<T[]> {
  return (value): value is T[] => Array.isArray(value) && value.every(guard);
}

/** Étend une garde pour qu'elle accepte aussi `null`. */
export function isNullable<T>(guard: Guard<T>): Guard<T | null> {
  return (value): value is T | null => value === null || guard(value);
}

/** Étend une garde pour qu'elle accepte aussi `undefined`, utile pour une propriété optionnelle. */
export function isOptional<T>(guard: Guard<T>): Guard<T | undefined> {
  return (value): value is T | undefined => value === undefined || guard(value);
}

/** Crée une garde pour un objet à partir d'une garde par propriété. */
export function hasShape<T extends object>(shape: { [K in keyof T]-?: Guard<T[K]> }): Guard<T> {
  return (value): value is T => {
    if (!isRecord(value)) return false;
    for (const key in shape) {
      if (!shape[key](value[key])) return false;
    }
    return true;
  };
}

/** Combine plusieurs gardes : la valeur doit satisfaire au moins l'une d'elles. */
export function isUnionOf<T extends unknown[]>(...guards: { [I in keyof T]: Guard<T[I]> }): Guard<T[number]> {
  return (value): value is T[number] => guards.some((guard) => guard(value));
}

/** Marque un cas que le typage déclare impossible, pour rendre un `switch` exhaustif. */
export function assertNever(value: never): never {
  throw new Error(`Cas non géré : ${JSON.stringify(value)}`);
}
