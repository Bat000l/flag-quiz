import { useReducer } from "react";
import type { Answer, DistributiveOmit } from "@shared/types";
import { createGame, submitAnswer } from "../api/games";
import { gameReducer, INITIAL_STATE, toCreateGameRequest, type GameSettings } from "./gameState";

/** Réponse saisie par le joueur. Le hook ajoute lui-même `questionIndex`. */
export type AnswerDraft = DistributiveOmit<Answer, "questionIndex">;

/**
 * Pilote une partie : réglages, création côté serveur, envoi des réponses et passage aux questions suivantes.
 *
 * @returns L'état courant et les actions `updateSettings`, `start`, `answer`, `next` et `backToSetup`.
 * @remarks Une seule requête à la fois : `start` et `answer` sont ignorés tant qu'une requête est en cours,
 * et `answer` l'est aussi une fois la question corrigée, sauf en mode glisser-déposer où chaque drapeau
 * est une question à part, désignée par le second argument de `answer`. Les erreurs réseau ne sont pas levées :
 * elles sont placées dans `state.error`.
 * @example
 * ```tsx
 * const { state, start, answer } = useGame();
 * answer({ mode: "quiz", selected: "FR" });
 * ```
 */
export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, INITIAL_STATE);

  const run = async (task: () => Promise<void>) => {
    if (state.phase !== "finished" && state.pending) return;
    dispatch({ type: "request-started" });
    try {
      await task();
    } catch (error) {
      dispatch({ type: "request-failed", message: error instanceof Error ? error.message : "Erreur inconnue." });
    }
  };

  const start = () => {
    void run(async () => {
      const game = await createGame(toCreateGameRequest(state.settings));
      dispatch({ type: "game-started", game });
    });
  };

  const answer = (draft: AnswerDraft, questionIndex?: number) => {
    if (state.phase !== "playing") return;
    if (draft.mode !== "drag" && state.result !== null) return;
    const { game, index } = state;
    void run(async () => {
      const result = await submitAnswer(game.id, { ...draft, questionIndex: questionIndex ?? index });
      dispatch({ type: "answer-graded", result });
    });
  };

  return {
    state,
    updateSettings: (patch: Partial<GameSettings>) => dispatch({ type: "settings-changed", patch }),
    start,
    answer,
    next: () => dispatch({ type: "next-question" }),
    backToSetup: () => dispatch({ type: "back-to-setup" }),
  };
}
