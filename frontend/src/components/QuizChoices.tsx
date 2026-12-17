import type { AnswerResult, CountryCode, PublicQuizQuestion } from "@shared/types";

/** Propriétés de {@link QuizChoices}. */
export interface QuizChoicesProps {
  question: PublicQuizQuestion;
  result: AnswerResult | null;
  disabled: boolean;
  onSelect: (code: CountryCode) => void;
}

function choiceClass(code: CountryCode, result: AnswerResult | null): string {
  if (result === null) return "choice";
  if (code === result.correct.code) return "choice choice-correct";
  if (code === result.selected?.code) return "choice choice-wrong";
  return "choice";
}

/** Propositions du mode quiz, colorées une fois la réponse corrigée. */
export default function QuizChoices({ question, result, disabled, onSelect }: QuizChoicesProps) {
  return (
    <div className="choices">
      {question.choices.map(({ code, name }) => (
        <button
          key={code}
          type="button"
          className={choiceClass(code, result)}
          disabled={disabled || result !== null}
          onClick={() => onSelect(code)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
