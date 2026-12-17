/** Équivalent de `Omit` qui s'applique séparément à chaque membre d'une union. */
export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/** Code ISO 3166-1 alpha-2 d'un pays, en majuscules. */
export type CountryCode = string;

/** Identifiant public d'une partie, généré par le serveur. */
export type GameId = string;

/** Continent auquel un pays est rattaché pour le jeu. */
export type Continent =
  | "africa"
  | "asia"
  | "europe"
  | "north-america"
  | "south-america"
  | "oceania";

/** Position géographique en degrés décimaux. */
export interface Coordinates {
  lat: number;
  lng: number;
}

/** Pays jouable, tel qu'il est stocké côté serveur. */
export interface Country {
  code: CountryCode;
  name: string;
  continent: Continent;
  flagUrl: string;
  center: Coordinates;
}

/** Vue réduite d'un pays : suffisante pour afficher un nom sans révéler le reste. */
export type CountrySummary = Pick<Country, "code" | "name">;

/** Façon de répondre à une question. */
export type GameMode = "map" | "quiz" | "drag";

/** État d'une partie. */
export type GameStatus = "in-progress" | "finished";

/** Question du mode carte, conservée côté serveur avec la bonne réponse. */
export interface MapQuestion {
  mode: "map";
  country: Country;
}

/** Question du mode quiz, conservée côté serveur avec la bonne réponse. */
export interface QuizQuestion {
  mode: "quiz";
  country: Country;
  choices: CountrySummary[];
}

/** Question du mode glisser-déposer, conservée côté serveur avec la bonne réponse. */
export interface DragQuestion {
  mode: "drag";
  country: Country;
}

/** Union discriminée par `mode` de toutes les questions possibles. */
export type Question = MapQuestion | QuizQuestion | DragQuestion;

/** Question du mode carte envoyée au client : le drapeau et le nom, révélable à la demande. */
export interface PublicMapQuestion {
  mode: "map";
  flagUrl: string;
  countryName: string;
}

/** Question du mode quiz envoyée au client : le drapeau et les propositions, sans la réponse. */
export interface PublicQuizQuestion {
  mode: "quiz";
  flagUrl: string;
  choices: CountrySummary[];
}

/** Question du mode glisser-déposer envoyée au client : seulement le drapeau. */
export interface PublicDragQuestion {
  mode: "drag";
  flagUrl: string;
}

/** Question telle que le client la reçoit, sans jamais contenir la bonne réponse du quiz. */
export type PublicQuestion = PublicMapQuestion | PublicQuizQuestion | PublicDragQuestion;

/** Réponse du mode carte : le pays cliqué et l'endroit exact du clic. */
export interface MapAnswer {
  mode: "map";
  questionIndex: number;
  clickedCode: CountryCode;
  clicked: Coordinates;
}

/** Réponse du mode quiz : le code du pays choisi. */
export interface QuizAnswer {
  mode: "quiz";
  questionIndex: number;
  selected: CountryCode;
}

/** Réponse du mode glisser-déposer : le drapeau déplacé et le pays sur lequel il a été lâché. */
export interface DragAnswer {
  mode: "drag";
  questionIndex: number;
  droppedCode: CountryCode;
}

/** Union discriminée par `mode` des réponses qu'un joueur peut envoyer. */
export type Answer = MapAnswer | QuizAnswer | DragAnswer;

interface AnswerResultBase {
  isCorrect: boolean;
  correct: CountrySummary;
  selected: CountrySummary | null;
  score: number;
  status: GameStatus;
}

/** Correction d'une réponse du mode carte, avec la distance au centre du bon pays. */
export type MapAnswerResult = AnswerResultBase & { mode: "map"; distanceKm: number };

/** Correction d'une réponse du mode quiz. */
export type QuizAnswerResult = AnswerResultBase & { mode: "quiz" };

/** Correction d'une réponse du mode glisser-déposer, avec le centre du bon pays pour y poser le drapeau. */
export type DragAnswerResult = AnswerResultBase & { mode: "drag"; questionIndex: number; center: Coordinates };

/** Correction renvoyée par le serveur après chaque réponse. */
export type AnswerResult = MapAnswerResult | QuizAnswerResult | DragAnswerResult;

/** Historique d'une question : ce qui a été demandé, répondu et corrigé. */
export interface QuestionResult {
  question: Question;
  answer: Answer;
  result: AnswerResult;
}

/** Partie complète conservée côté serveur. Les dates sont au format ISO 8601. */
export interface GameSession {
  id: GameId;
  mode: GameMode;
  continent: Continent | null;
  questions: Question[];
  results: QuestionResult[];
  createdAt: string;
  updatedAt: string;
}

/** Partie telle que le client la reçoit. */
export type PublicGame = Pick<GameSession, "id" | "mode" | "continent"> & {
  questions: PublicQuestion[];
  answered: number;
  score: number;
  status: GameStatus;
};

/** Résumé d'une partie dans l'historique. `updatedAt` est la date de la dernière réponse. */
export type GameSummary = Pick<GameSession, "id" | "mode" | "continent" | "createdAt" | "updatedAt"> & {
  total: number;
  answered: number;
  score: number;
  status: GameStatus;
};

/** Question jouée, telle que l'historique la montre : le drapeau, la bonne réponse et celle du joueur. */
export interface QuestionReview {
  flagUrl: string;
  correct: CountrySummary;
  selected: CountrySummary | null;
  isCorrect: boolean;
}

/** Corps de la requête de création d'une partie. */
export interface CreateGameRequest {
  mode: GameMode;
  questionCount?: number;
  continent?: Continent;
}

/** Problème de validation sur un champ d'une requête. */
export interface ValidationIssue {
  field: string;
  messages: string[];
}

/** Format unique des erreurs renvoyées par l'API. */
export interface ApiError {
  statusCode: 400 | 404 | 409 | 500;
  error: string;
  message: string;
  issues?: ValidationIssue[];
}
