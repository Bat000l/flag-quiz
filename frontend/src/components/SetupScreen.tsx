import { QUESTION_COUNTS, type GameSettings, type SetupState } from "../game/gameState";
import { CONTINENT_LABELS, isContinent, isGameMode, MODE_LABELS } from "../labels";

/** Propriétés de {@link SetupScreen}. */
export interface SetupScreenProps {
  state: SetupState;
  onChange: (patch: Partial<GameSettings>) => void;
  onStart: () => void;
  onShowHistory: () => void;
}

const MODES = Object.keys(MODE_LABELS).filter(isGameMode);
const CONTINENTS = Object.keys(CONTINENT_LABELS).filter(isContinent);

/** Écran d'accueil : choix du mode, du continent et du nombre de questions, accès à l'historique. */
export default function SetupScreen({ state, onChange, onStart, onShowHistory }: SetupScreenProps) {
  const { settings, pending, error } = state;

  return (
    <div className="setup-page">
      <form
        className="setup-card"
        onSubmit={(event) => {
          event.preventDefault();
          onStart();
        }}
      >
        <h1>Drapeaux du monde</h1>

        <fieldset className="mode-picker">
          <legend>Mode de jeu</legend>
          {MODES.map((mode) => (
            <label key={mode} className={`mode-option${settings.mode === mode ? " selected" : ""}`}>
              <input
                type="radio"
                name="mode"
                value={mode}
                checked={settings.mode === mode}
                onChange={() => onChange({ mode })}
              />
              <strong>{MODE_LABELS[mode].title}</strong>
              <span>{MODE_LABELS[mode].description}</span>
            </label>
          ))}
        </fieldset>

        <div className="setup-row">
          <label className="field">
            <span>Région</span>
            <select
              value={settings.continent ?? ""}
              onChange={(event) => {
                const value = event.target.value;
                onChange({ continent: isContinent(value) ? value : null });
              }}
            >
              <option value="">Monde entier</option>
              {CONTINENTS.map((continent) => (
                <option key={continent} value={continent}>
                  {CONTINENT_LABELS[continent]}
                </option>
              ))}
            </select>
          </label>

          {settings.mode !== "drag" && (
            <label className="field">
              <span>Questions</span>
              <select
                value={settings.questionCount}
                onChange={(event) => onChange({ questionCount: Number(event.target.value) })}
              >
                {QUESTION_COUNTS.map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {error && (
          <p className="feedback feedback-ko" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="next" disabled={pending}>
          {pending ? "Création de la partie…" : "Jouer"}
        </button>
        <button type="button" className="quit" onClick={onShowHistory}>
          Historique des parties
        </button>
      </form>
    </div>
  );
}
