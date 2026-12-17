import { useState } from "react";
import type { AnswerResult, PublicQuestion } from "@shared/types";
import type { PlayingState } from "../game/gameState";
import type { AnswerDraft } from "../game/useGame";
import { MODE_LABELS } from "../labels";
import DragGameScreen from "./DragGameScreen";
import Feedback from "./Feedback";
import QuizChoices from "./QuizChoices";
import WorldMap, { type Highlights } from "./WorldMap";

/** Propriétés de {@link GameScreen}. */
export interface GameScreenProps {
  state: PlayingState;
  onAnswer: (draft: AnswerDraft, questionIndex?: number) => void;
  onNext: () => void;
  onQuit: () => void;
}

function highlightsFor(result: AnswerResult | null): Highlights {
  const highlights: Highlights = {};
  if (result?.selected) highlights[result.selected.code] = "wrong";
  if (result) highlights[result.correct.code] = "correct";
  return highlights;
}

interface QuestionBodyProps {
  question: PublicQuestion;
  result: AnswerResult | null;
  pending: boolean;
  onAnswer: (draft: AnswerDraft) => void;
}

function QuestionBody({ question, result, pending, onAnswer }: QuestionBodyProps) {
  const [nameRevealed, setNameRevealed] = useState(false);

  if (question.mode === "drag") return null;

  if (question.mode === "quiz") {
    return (
      <QuizChoices
        question={question}
        result={result}
        disabled={pending}
        onSelect={(selected) => onAnswer({ mode: "quiz", selected })}
      />
    );
  }

  return (
    <div className="name-slot">
      {nameRevealed || result !== null ? (
        <p className="country-name">{question.countryName}</p>
      ) : (
        <button type="button" className="reveal" onClick={() => setNameRevealed(true)}>
          Afficher le nom du pays
        </button>
      )}
    </div>
  );
}

/** Écran de jeu : carte du monde à gauche, panneau de question à droite. */
export default function GameScreen({ state, onAnswer, onNext, onQuit }: GameScreenProps) {
  if (state.game.mode === "drag") {
    return <DragGameScreen state={state} onAnswer={onAnswer} onNext={onNext} onQuit={onQuit} />;
  }

  const { game, index, result, pending, error } = state;
  const question = game.questions[index];
  if (!question) return null;

  const total = game.questions.length;
  const score = result?.score ?? game.score;
  const answeredCount = index + (result === null ? 0 : 1);
  const canClickMap = question.mode === "map" && result === null && !pending;

  return (
    <div className="map-page">
      <header className="banner">
        <div className="banner-top">
          <div className="status-row">
            <p className="progress">
              Question {index + 1} / {total}
            </p>
            <p className="score">
              Score <strong>{score}</strong>
            </p>
          </div>
          <div className="progress-bar" aria-hidden="true">
            <span style={{ width: `${(answeredCount / total) * 100}%` }} />
          </div>
        </div>

        <div className="flag-card">
          <img className="flag" src={question.flagUrl} alt="Drapeau à deviner" />
        </div>

        <p className="question">{MODE_LABELS[question.mode].prompt}</p>

        <QuestionBody key={index} question={question} result={result} pending={pending} onAnswer={onAnswer} />

        <Feedback result={result} error={error} pending={pending} />

        <div className="banner-bottom">
          {result !== null && (
            <button type="button" className="next" onClick={onNext} autoFocus>
              {result.status === "finished" ? "Voir le résultat" : "Suivant"}
            </button>
          )}
          <button type="button" className="quit" onClick={onQuit}>
            Quitter la partie
          </button>
        </div>
      </header>

      <main className="map-frame">
        <WorldMap
          highlights={highlightsFor(result)}
          onCountryClick={
            canClickMap ? (clickedCode, clicked) => onAnswer({ mode: "map", clickedCode, clicked }) : undefined
          }
        />
      </main>
    </div>
  );
}
