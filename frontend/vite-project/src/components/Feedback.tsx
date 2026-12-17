import type { AnswerResult } from "@shared/types";
import { assertNever } from "../utils/guards";

/** Propriétés de {@link Feedback}. */
export interface FeedbackProps {
  result: AnswerResult | null;
  error: string | null;
  pending: boolean;
}

function describeMiss(result: AnswerResult): string {
  switch (result.mode) {
    case "map": {
      const clicked = result.selected ? `tu as cliqué sur : ${result.selected.name}, ` : "";
      return `Raté, ${clicked}à ${result.distanceKm.toLocaleString("fr-FR")} km du bon pays.`;
    }
    case "quiz":
      return `Raté, ce n'est pas ${result.selected?.name ?? "ce pays"}.`;
    case "drag": {
      const dropped = result.selected ? ` et non de : ${result.selected.name}` : "";
      return `Raté, c'était le drapeau de : ${result.correct.name}${dropped}.`;
    }
    default:
      return assertNever(result);
  }
}

type Tone = "neutral" | "ok" | "ko";

function messageFor({ result, error, pending }: FeedbackProps): { tone: Tone; text: string } {
  if (error) return { tone: "ko", text: error };
  if (pending) return { tone: "neutral", text: "Vérification…" };
  if (result === null) return { tone: "neutral", text: "À toi de jouer." };
  if (result.isCorrect) return { tone: "ok", text: "Bonne réponse !" };
  return { tone: "ko", text: describeMiss(result) };
}

/** Message d'état sous la question : consigne, envoi en cours, correction ou erreur. */
export default function Feedback(props: FeedbackProps) {
  const { tone, text } = messageFor(props);
  return (
    <p className={tone === "neutral" ? "feedback" : `feedback feedback-${tone}`} aria-live="polite">
      {text}
    </p>
  );
}
