import { useState } from "react";
import WorldMap, { type Highlights } from "./components/WorldMap";
import { countries, countriesByCode } from "./data/countries";
import type { Country, CountryCode } from "./types";
import "./App.css";

const QUESTIONS_PER_GAME = 10;

function drawCountries(): Country[] {
  const pool = [...countries];
  return Array.from({ length: QUESTIONS_PER_GAME }, () => {
    const [country] = pool.splice(Math.floor(Math.random() * pool.length), 1);
    return country!;
  });
}

export default function App() {
  const [questions, setQuestions] = useState(drawCountries);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<CountryCode | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const target = questions[index]!;
  const isCorrect = answer === target.code;
  const isLastQuestion = index === questions.length - 1;

  const highlights: Highlights = {};
  if (answer !== null) {
    highlights[answer] = "wrong";
    highlights[target.code] = "correct";
  }

  const handleCountryClick = (code: CountryCode) => {
    if (answer !== null) return;
    setAnswer(code);
    if (code === target.code) setScore((n) => n + 1);
  };

  const nextQuestion = () => {
    if (isLastQuestion) {
      setFinished(true);
      return;
    }
    setIndex(index + 1);
    setAnswer(null);
  };

  const restart = () => {
    setQuestions(drawCountries());
    setIndex(0);
    setAnswer(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="map-page">
      <header className="banner">
        <div>
          <p className="progress">
            Question {index + 1} / {questions.length}
          </p>
          <p className="question">
            Trouve sur la carte : <strong>{target.name}</strong>
          </p>
          <p className="feedback" aria-live="polite">
            {answer === null && "Clique sur un pays."}
            {answer !== null && isCorrect && "Bonne réponse !"}
            {answer !== null &&
              !isCorrect &&
              `Raté${countriesByCode[answer] ? `, tu as cliqué sur : ${countriesByCode[answer].name}` : ""}.`}
          </p>
        </div>

        <div className="banner-side">
          {answer !== null && (
            <button type="button" className="next" onClick={nextQuestion}>
              {isLastQuestion ? "Voir le résultat" : "Suivant"}
            </button>
          )}
          <p className="score">
            Score : <strong>{score}</strong>
          </p>
        </div>
      </header>

      <main className="map-frame">
        <WorldMap highlights={highlights} onCountryClick={handleCountryClick} />
      </main>

      {finished && (
        <div className="end-screen">
          <div className="end-card" role="dialog" aria-modal="true" aria-labelledby="end-title">
            <h2 id="end-title">Partie terminée</h2>
            <p className="end-score">
              {score} / {questions.length}
            </p>
            <button type="button" className="next" onClick={restart} autoFocus>
              Rejouer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
