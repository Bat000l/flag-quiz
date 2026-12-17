import type { Guard } from "../utils/guards";
import { isApiError } from "./schemas";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api";

async function requestJson<T>(path: string, init: RequestInit, isExpected: Guard<T>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, init);
  } catch {
    throw new Error("Serveur injoignable : le backend est-il démarré ?");
  }

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    if (!isApiError(body)) throw new Error(`Erreur HTTP ${response.status}.`);
    const details = body.issues?.flatMap((issue) => issue.messages) ?? [];
    throw new Error(details.length > 0 ? `${body.message} (${details.join(" ; ")})` : body.message);
  }
  if (!isExpected(body)) throw new Error("Réponse inattendue du serveur.");
  return body;
}

/**
 * Envoie un corps JSON en `POST` et vérifie que la réponse a la forme attendue.
 *
 * @param path - Chemin relatif à l'URL de l'API, par exemple `/games`.
 * @param payload - Corps de la requête, sérialisé en JSON.
 * @param isExpected - Garde de type qui vérifie la réponse à l'exécution.
 * @returns La réponse, typée et vérifiée.
 * @throws `Error` avec un message lisible si le serveur est injoignable, s'il renvoie une erreur
 * (message et détails de validation inclus), ou si la réponse n'a pas la forme attendue.
 * @remarks L'URL de l'API vient de `VITE_API_URL`, ou `/api` par défaut.
 */
export function postJson<T>(path: string, payload: unknown, isExpected: Guard<T>): Promise<T> {
  return requestJson(
    path,
    { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) },
    isExpected,
  );
}

/**
 * Lit une ressource en `GET` et vérifie que la réponse a la forme attendue.
 *
 * @param path - Chemin relatif à l'URL de l'API, par exemple `/games`.
 * @param isExpected - Garde de type qui vérifie la réponse à l'exécution.
 * @returns La réponse, typée et vérifiée.
 * @throws `Error` dans les mêmes cas que {@link postJson}.
 */
export function getJson<T>(path: string, isExpected: Guard<T>): Promise<T> {
  return requestJson(path, { method: "GET" }, isExpected);
}
