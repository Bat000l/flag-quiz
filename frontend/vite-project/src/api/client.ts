import type { Guard } from "../utils/guards";
import { isApiError } from "./schemas";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api";

/** Envoie un corps JSON en `POST` et vérifie que la réponse a la forme attendue. */
export async function postJson<T>(path: string, payload: unknown, isExpected: Guard<T>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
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
