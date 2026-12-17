import type { FinishedState } from "../game/gameState";

/** Propriétés de {@link EndScreen}. */
export interface EndScreenProps {
  state: FinishedState;
  onReplay: () => void;
  onSetup: () => void;
}

function verdict(ratio: number): string {
  if (ratio === 1) return "Sans faute !";
  if (ratio >= 0.7) return "Très bien joué.";
  if (ratio >= 0.4) return "Pas mal, encore un effort.";
  return "Il y a de quoi réviser.";
}

/** Écran de fin de partie : score final, puis rejouer ou changer de réglages. */
export default function EndScreen({ state, onReplay, onSetup }: EndScreenProps) {
  const total = state.game.questions.length;

  return (
    <div className="end-screen">
      <div className="end-card" role="dialog" aria-modal="true" aria-labelledby="end-title">
        <h2 id="end-title">Partie terminée</h2>
        <p className="end-score">
          {state.score} / {total}
        </p>
        <p>{verdict(state.score / total)}</p>
        <button type="button" className="next" onClick={onReplay} autoFocus>
          Rejouer
        </button>
        <button type="button" className="quit" onClick={onSetup}>
          Changer de mode
        </button>
      </div>
    </div>
  );
}
