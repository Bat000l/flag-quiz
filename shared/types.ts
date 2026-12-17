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
export type GameMode = "map" | "quiz";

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

/** Union discriminée par `mode` de toutes les questions possibles. */
export type Question = MapQuestion | QuizQuestion;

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

/** Question telle que le client la reçoit, sans jamais contenir la bonne réponse du quiz. */
export type PublicQuestion = PublicMapQuestion | PublicQuizQuestion;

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

/** Union discriminée par `mode` des réponses qu'un joueur peut envoyer. */
export type Answer = MapAnswer | QuizAnswer;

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

/** Correction renvoyée par le serveur après chaque réponse. */
export type AnswerResult = MapAnswerResult | QuizAnswerResult;

/** Historique d'une question : ce qui a été demandé, répondu et corrigé. */
export interface QuestionResult {
  question: Question;
  answer: Answer;
  result: AnswerResult;
}

/** Partie complète conservée côté serveur. */
export interface GameSession {
  id: GameId;
  mode: GameMode;
  continent: Continent | null;
  questions: Question[];
  results: QuestionResult[];
}

/** Partie telle que le client la reçoit. */
export type PublicGame = Pick<GameSession, "id" | "mode" | "continent"> & {
  questions: PublicQuestion[];
  answered: number;
  score: number;
  status: GameStatus;
};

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
