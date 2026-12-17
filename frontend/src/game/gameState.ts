import type { AnswerResult, Continent, CreateGameRequest, DragAnswerResult, PublicGame } from "@shared/types";
import { assertNever } from "../utils/guards";

/** Nombres de questions proposés sur l'écran d'accueil. */
export const QUESTION_COUNTS = [5, 10, 20] as const;

/** Réglages choisis avant de lancer une partie. */
export type GameSettings = Required<Pick<CreateGameRequest, "mode" | "questionCount">> & {
  continent: Continent | null;
};

interface WithSettings {
  settings: GameSettings;
}

interface RequestStatus {
  pending: boolean;
  error: string | null;
}

/** Écran d'accueil : choix des réglages. */
export type SetupState = WithSettings & RequestStatus & { phase: "setup" };

/**
 * Partie en cours. `result` est rempli dès que la question courante est corrigée ; en mode glisser-déposer,
 * c'est la dernière correction reçue et `placements` garde toutes les corrections dans l'ordre d'arrivée.
 */
export type PlayingState = WithSettings &
  RequestStatus & {
    phase: "playing";
    game: PublicGame;
    index: number;
    result: AnswerResult | null;
    placements: DragAnswerResult[];
  };

/** Partie terminée : score final. */
export type FinishedState = WithSettings & { phase: "finished"; game: PublicGame; score: number };

/** Tous les états possibles de l'application, discriminés par `phase`. */
export type GameState = SetupState | PlayingState | FinishedState;

/** Événements qui font évoluer {@link GameState}. */
export type GameAction =
  | { type: "settings-changed"; patch: Partial<GameSettings> }
  | { type: "request-started" }
  | { type: "request-failed"; message: string }
  | { type: "game-started"; game: PublicGame }
  | { type: "answer-graded"; result: AnswerResult }
  | { type: "next-question" }
  | { type: "back-to-setup" };

/** État au lancement de l'application. */
export const INITIAL_STATE: GameState = {
  phase: "setup",
  settings: { mode: "map", questionCount: 10, continent: null },
  pending: false,
  error: null,
};

/** Convertit les réglages en requête de création de partie. En mode glisser-déposer, le nombre de questions n'est pas envoyé. */
export function toCreateGameRequest({ mode, questionCount, continent }: GameSettings): CreateGameRequest {
  const request: CreateGameRequest = mode === "drag" ? { mode } : { mode, questionCount };
  return continent === null ? request : { ...request, continent };
}

/**
 * Calcule l'état suivant.
 *
 * @param state - État courant.
 * @param action - Événement à appliquer.
 * @returns Le nouvel état, ou `state` inchangé si l'action n'a pas de sens dans la phase courante
 * (par exemple `next-question` avant la correction, ou avant le dernier drapeau en mode glisser-déposer).
 * @remarks Fonction pure : aucun appel réseau, aucun effet de bord. Une erreur survenue sur l'écran
 * de fin ramène à l'écran d'accueil.
 */
export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "settings-changed":
      return state.phase === "setup" ? { ...state, settings: { ...state.settings, ...action.patch } } : state;

    case "request-started":
      return state.phase === "finished" ? state : { ...state, pending: true, error: null };

    case "request-failed":
      if (state.phase === "finished") {
        return { phase: "setup", settings: state.settings, pending: false, error: action.message };
      }
      return { ...state, pending: false, error: action.message };

    case "game-started":
      return {
        phase: "playing",
        settings: state.settings,
        game: action.game,
        index: 0,
        result: null,
        placements: [],
        pending: false,
        error: null,
      };

    case "answer-graded":
      if (state.phase !== "playing") return state;
      return {
        ...state,
        result: action.result,
        placements: action.result.mode === "drag" ? [...state.placements, action.result] : state.placements,
        pending: false,
        error: null,
      };

    case "next-question":
      if (state.phase !== "playing" || state.result === null) return state;
      if (state.result.status === "finished") {
        return { phase: "finished", settings: state.settings, game: state.game, score: state.result.score };
      }
      if (state.game.mode === "drag") return state;
      return { ...state, index: state.index + 1, result: null, error: null };

    case "back-to-setup":
      return { phase: "setup", settings: state.settings, pending: false, error: null };

    default:
      return assertNever(action);
  }
}
