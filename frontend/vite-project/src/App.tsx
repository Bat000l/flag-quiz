import { useState } from "react";
import WorldMap, { type Highlights } from "./components/WorldMap";
import { countries, countriesByCode } from "./data/countries";
import type { Country, CountryCode } from "./types";
import "./App.css";

function pickCountry(previous?: Country): Country {
  const pool = countries.filter((country) => country.code !== previous?.code);
  return pool[Math.floor(Math.random() * pool.length)]!;
}

export default function App() {
  const [target, setTarget] = useState(() => pickCountry());
  const [answer, setAnswer] = useState<CountryCode | null>(null);
  const [score, setScore] = useState(0);
  const [played, setPlayed] = useState(0);

  const isCorrect = answer === target.code;

  const highlights: Highlights = {};
  if (answer !== null) {
    highlights[answer] = "wrong";
    highlights[target.code] = "correct";
  }

  const handleCountryClick = (code: CountryCode) => {
    if (answer !== null) return;
    setAnswer(code);
    setPlayed((n) => n + 1);
    if (code === target.code) setScore((n) => n + 1);
  };

  const nextQuestion = () => {
    setTarget(pickCountry(target));
    setAnswer(null);
  };

  return (
    <div className="map-page">
      <header className="banner">
        <div>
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
              Suivant
            </button>
          )}
          <p className="score">
            Score : <strong>{score}</strong> / {played}
          </p>
        </div>
      </header>

      <main className="map-frame">
        <WorldMap highlights={highlights} onCountryClick={handleCountryClick} />
      </main>
    </div>
  );
}
