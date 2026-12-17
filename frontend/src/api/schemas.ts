import type {
  AnswerResult,
  ApiError,
  Coordinates,
  CountrySummary,
  DragAnswerResult,
  GameSummary,
  MapAnswerResult,
  PublicDragQuestion,
  PublicGame,
  PublicMapQuestion,
  PublicQuestion,
  PublicQuizQuestion,
  QuestionReview,
  QuizAnswerResult,
  ValidationIssue,
} from "@shared/types";
import { isContinent, isGameMode } from "../labels";
import {
  hasShape,
  isArrayOf,
  isBoolean,
  isLiteral,
  isNullable,
  isNumber,
  isOptional,
  isString,
  isUnionOf,
  type Guard,
} from "../utils/guards";

const isStatus = isLiteral("in-progress", "finished");

const isCountrySummary = hasShape<CountrySummary>({ code: isString, name: isString });

const isPublicMapQuestion = hasShape<PublicMapQuestion>({
  mode: isLiteral("map"),
  flagUrl: isString,
  countryName: isString,
});

const isPublicQuizQuestion = hasShape<PublicQuizQuestion>({
  mode: isLiteral("quiz"),
  flagUrl: isString,
  choices: isArrayOf(isCountrySummary),
});

const isPublicDragQuestion = hasShape<PublicDragQuestion>({ mode: isLiteral("drag"), flagUrl: isString });

const isPublicQuestion: Guard<PublicQuestion> = isUnionOf(
  isPublicMapQuestion,
  isPublicQuizQuestion,
  isPublicDragQuestion,
);

/** Garde pour une partie reçue de `POST /api/games` ou `GET /api/games/:id`. */
export const isPublicGame = hasShape<PublicGame>({
  id: isString,
  mode: isGameMode,
  continent: isNullable(isContinent),
  questions: isArrayOf(isPublicQuestion),
  answered: isNumber,
  score: isNumber,
  status: isStatus,
});

const isMapAnswerResult = hasShape<MapAnswerResult>({
  mode: isLiteral("map"),
  isCorrect: isBoolean,
  correct: isCountrySummary,
  selected: isNullable(isCountrySummary),
  distanceKm: isNumber,
  score: isNumber,
  status: isStatus,
});

const isQuizAnswerResult = hasShape<QuizAnswerResult>({
  mode: isLiteral("quiz"),
  isCorrect: isBoolean,
  correct: isCountrySummary,
  selected: isNullable(isCountrySummary),
  score: isNumber,
  status: isStatus,
});

const isCoordinates = hasShape<Coordinates>({ lat: isNumber, lng: isNumber });

const isDragAnswerResult = hasShape<DragAnswerResult>({
  mode: isLiteral("drag"),
  isCorrect: isBoolean,
  correct: isCountrySummary,
  selected: isNullable(isCountrySummary),
  questionIndex: isNumber,
  center: isCoordinates,
  score: isNumber,
  status: isStatus,
});

/** Garde pour une correction reçue de `POST /api/games/:id/answers`. */
export const isAnswerResult: Guard<AnswerResult> = isUnionOf(
  isMapAnswerResult,
  isQuizAnswerResult,
  isDragAnswerResult,
);

/** Garde pour une partie de l'historique reçue de `GET /api/games`. */
export const isGameSummary = hasShape<GameSummary>({
  id: isString,
  mode: isGameMode,
  continent: isNullable(isContinent),
  createdAt: isString,
  updatedAt: isString,
  total: isNumber,
  answered: isNumber,
  score: isNumber,
  status: isStatus,
});

/** Garde pour une question jouée reçue de `GET /api/games/:id/results`. */
export const isQuestionReview = hasShape<QuestionReview>({
  flagUrl: isString,
  correct: isCountrySummary,
  selected: isNullable(isCountrySummary),
  isCorrect: isBoolean,
});

const isValidationIssue = hasShape<ValidationIssue>({ field: isString, messages: isArrayOf(isString) });

/** Garde pour le format d'erreur commun de l'API. */
export const isApiError = hasShape<ApiError>({
  statusCode: isLiteral(400, 404, 409, 500),
  error: isString,
  message: isString,
  issues: isOptional(isArrayOf(isValidationIssue)),
});
