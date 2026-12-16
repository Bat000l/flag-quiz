export type CountryCode = string;

export type Continent =
  | "africa"
  | "asia"
  | "europe"
  | "north-america"
  | "south-america"
  | "oceania";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Country {
  code: CountryCode;
  name: string;
  continent: Continent;
  flagUrl: string;
  center: Coordinates;
}

export interface MapQuestion {
  mode: "map";
  country: Country;
}

export interface MapAnswer {
  mode: "map";
  clicked: Coordinates;
  distanceKm: number;
}

export interface QuizQuestion {
  mode: "quiz";
  country: Country;
  choices: Country[];
}

export interface QuizAnswer {
  mode: "quiz";
  selected: CountryCode;
}

export type GameMode = "map" | "quiz";

export type Question = MapQuestion | QuizQuestion;
export type Answer = MapAnswer | QuizAnswer;

export interface QuestionResult {
  question: Question;
  answer: Answer;
  isCorrect: boolean;
  score: number;
}

export interface GameSession {
  mode: GameMode;
  results: QuestionResult[];
  totalQuestions: number;
}
