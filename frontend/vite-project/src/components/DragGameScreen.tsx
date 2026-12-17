import type { DragAnswerResult, PublicGame } from "@shared/types";
import type { PlayingState } from "../game/gameState";
import type { AnswerDraft } from "../game/useGame";
import { MODE_LABELS } from "../labels";
import Feedback from "./Feedback";
import WorldMap, { FLAG_DRAG_TYPE, type Highlights, type PlacedFlag } from "./WorldMap";

/** Propriétés de {@link DragGameScreen}. */
export interface DragGameScreenProps {
  state: PlayingState;
  onAnswer: (draft: AnswerDraft, questionIndex: number) => void;
  onNext: () => void;
  onQuit: () => void;
}

function placedFlags(game: PublicGame, placements: DragAnswerResult[]): PlacedFlag[] {
  return placements.flatMap(({ questionIndex, correct, center, isCorrect }) => {
    const question = game.questions[questionIndex];
    if (!question) return [];
    return [
      {
        key: String(questionIndex),
        flagUrl: question.flagUrl,
        code: correct.code,
        center,
        status: isCorrect ? "correct" : "wrong",
      },
    ];
  });
}

function highlightsFor(placements: DragAnswerResult[]): Highlights {
  const highlights: Highlights = {};
  for (const { correct, isCorrect } of placements) highlights[correct.code] = isCorrect ? "correct" : "wrong";
  return highlights;
}

/** Écran du mode glisser-déposer : tous les drapeaux dans le panneau, à faire glisser sur la carte. */
export default function DragGameScreen({ state, onAnswer, onNext, onQuit }: DragGameScreenProps) {
  const { game, result, placements, pending, error } = state;
  const total = game.questions.length;
  const placed = new Set(placements.map((placement) => placement.questionIndex));
  const remaining = game.questions.flatMap((question, index) => (placed.has(index) ? [] : [{ question, index }]));
  const finished = result?.status === "finished";

  return (
    <div className="map-page">
      <header className="banner">
        <div className="banner-top">
          <div className="status-row">
            <p className="progress">
              Placés {placements.length} / {total}
            </p>
            <p className="score">
              Score <strong>{result?.score ?? game.score}</strong>
            </p>
          </div>
          <div className="progress-bar" aria-hidden="true">
            <span style={{ width: `${(placements.length / total) * 100}%` }} />
          </div>
        </div>

        <p className="question">{MODE_LABELS.drag.prompt}</p>

        {remaining.length > 0 && (
          <ul className="flag-tray">
            {remaining.map(({ question, index }) => (
              <li key={index}>
                <img
                  className="tray-flag"
                  src={question.flagUrl}
                  alt={`Drapeau n°${index + 1}`}
                  draggable={!pending}
                  onDragStart={(event) => {
                    event.dataTransfer.setData(FLAG_DRAG_TYPE, String(index));
                    event.dataTransfer.effectAllowed = "move";
                  }}
                />
              </li>
            ))}
          </ul>
        )}

        <Feedback result={result} error={error} pending={pending} />

        <div className="banner-bottom">
          {finished && (
            <button type="button" className="next" onClick={onNext} autoFocus>
              Voir le résultat
            </button>
          )}
          <button type="button" className="quit" onClick={onQuit}>
            Quitter la partie
          </button>
        </div>
      </header>

      <main className="map-frame">
        <WorldMap
          highlights={highlightsFor(placements)}
          flags={placedFlags(game, placements)}
          onFlagDrop={
            finished ? undefined : (droppedCode, questionIndex) => onAnswer({ mode: "drag", droppedCode }, questionIndex)
          }
        />
      </main>
    </div>
  );
}
