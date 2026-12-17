# Drapeaux du monde

Jeu de géographie : retrouver le pays d'un drapeau, sur une carte (mode carte) ou parmi quatre choix (mode quiz).

## Lancement

Prérequis : Node.js 22+.

```bash
cd backend && npm install && npm run dev
cd frontend/vite-project && npm install && npm run dev
```

Puis ouvrir http://localhost:5173.

## API

Préfixe `/api`.

| Route | Rôle |
| --- | --- |
| `GET /countries?continent=` | Liste des pays |
| `POST /games` | Crée une partie (`mode`, `questionCount?`, `continent?`) |
| `GET /games/:id` | État d'une partie |
| `POST /games/:id/answers` | Envoie une réponse |
