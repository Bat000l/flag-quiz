/** Variables d'environnement exposées au client par Vite. */
interface ImportMetaEnv {
  /** URL de base de l'API, `/api` par défaut, ce qui passe par le proxy de Vite. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
