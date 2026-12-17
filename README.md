# Drapeaux du monde

Jeu de géographie : retrouver le pays d'un drapeau, sur une carte (mode carte), parmi quatre choix (mode quiz) ou en faisant glisser tous les drapeaux sur la carte (mode glisser-déposer).

## Lancement

Prérequis : Node.js 22+.

```bash
cd backend && npm install && npm run dev
cd frontend/vite-project && npm install && npm run dev
```

Puis ouvrir http://localhost:5173.

## Architecture du backend (n-tier)

Chaque couche ne dépend que de celle du dessous.

| Couche | Dossier | Rôle |
| --- | --- | --- |
| Présentation | `backend/src/presentation/` | Fastify, routes, validation des entrées, traduction des erreurs en codes HTTP |
| Métier | `backend/src/business/` | Services (cas d'usage), règles et logique du jeu, erreurs métier |
| Données | `backend/src/data/` | Interfaces des repositories, implémentation en mémoire, liste des pays |

`backend/src/container.ts` assemble les couches et `backend/src/index.ts` démarre le serveur.

## API

Préfixe `/api`.

| Route | Rôle |
| --- | --- |
| `GET /countries?continent=` | Liste des pays |
| `POST /games` | Crée une partie (`mode`, `questionCount?`, `continent?`) |
| `GET /games/:id` | État d'une partie |
| `POST /games/:id/answers` | Envoie une réponse |
