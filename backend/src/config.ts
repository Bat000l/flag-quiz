/**
 * Lit l'adresse d'écoute du serveur dans les variables d'environnement.
 *
 * @param env - Variables à lire, `process.env` par défaut.
 * @returns `HOST` (par défaut `0.0.0.0`) et `PORT` (par défaut 3000).
 * @throws `Error` si `PORT` n'est pas un entier entre 1 et 65535.
 */
export function readConfig(env = process.env) {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT invalide : ${env.PORT}`);
  }
  return { host: env.HOST ?? "0.0.0.0", port };
}
