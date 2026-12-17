/** Lit l'adresse d'écoute du serveur dans les variables d'environnement. */
export function readConfig(env = process.env) {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT invalide : ${env.PORT}`);
  }
  return { host: env.HOST ?? "0.0.0.0", port };
}
