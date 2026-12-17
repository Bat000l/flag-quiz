import { useState } from "react";
import EndScreen from "./components/EndScreen";
import GameScreen from "./components/GameScreen";
import HistoryScreen from "./components/HistoryScreen";
import SetupScreen from "./components/SetupScreen";
import { useGame } from "./game/useGame";
import { assertNever } from "./utils/guards";
import "./App.css";

/** Racine de l'application : affiche l'écran qui correspond à la phase de jeu, ou l'historique. */
export default function App() {
  const { state, updateSettings, start, answer, next, backToSetup } = useGame();
  const [showHistory, setShowHistory] = useState(false);

  switch (state.phase) {
    case "setup":
      if (showHistory) return <HistoryScreen onBack={() => setShowHistory(false)} />;
      return (
        <SetupScreen
          state={state}
          onChange={updateSettings}
          onStart={start}
          onShowHistory={() => setShowHistory(true)}
        />
      );
    case "playing":
      return (
        <GameScreen state={state} onAnswer={answer} onNext={next} onQuit={backToSetup} />
      );
    case "finished":
      return <EndScreen state={state} onReplay={start} onSetup={backToSetup} />;
    default:
      return assertNever(state);
  }
}
