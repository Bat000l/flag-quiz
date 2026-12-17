import { useEffect, useState } from "react";
import type { GameId, GameSummary, QuestionReview } from "@shared/types";
import { getGameReviews, listGames } from "../api/games";
import { CONTINENT_LABELS, MODE_LABELS } from "../labels";

/** Propriétés de {@link HistoryScreen}. */
export interface HistoryScreenProps {
  onBack: () => void;
}

type Load<T> = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; data: T };

const DATE_FORMAT = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" });

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : "Erreur inconnue.");

function progressLabel(game: GameSummary): string {
  return game.status === "finished" ? "Terminée" : `Inachevée (${game.answered} / ${game.total})`;
}

function Reviews({ reviews }: { reviews: Load<QuestionReview[]> | undefined }) {
  if (!reviews || reviews.status === "loading") return <p className="history-note">Chargement…</p>;
  if (reviews.status === "error") return <p className="feedback feedback-ko">{reviews.message}</p>;

  return (
    <ul className="review-list">
      {reviews.data.map((review, index) => (
        <li key={index} className={review.isCorrect ? "review review-ok" : "review review-ko"}>
          <img src={review.flagUrl} alt="" />
          <span className="review-name">{review.correct.name}</span>
          <span className="review-answer">
            {review.isCorrect ? "✓" : `✗ ${review.selected?.name ?? "aucun pays"}`}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Historique des parties jouées : un résumé par partie, et le détail des réponses à la demande. */
export default function HistoryScreen({ onBack }: HistoryScreenProps) {
  const [games, setGames] = useState<Load<GameSummary[]>>({ status: "loading" });
  const [openId, setOpenId] = useState<GameId | null>(null);
  const [reviews, setReviews] = useState<Partial<Record<GameId, Load<QuestionReview[]>>>>({});

  useEffect(() => {
    listGames()
      .then((data) => setGames({ status: "ready", data }))
      .catch((error: unknown) => setGames({ status: "error", message: errorMessage(error) }));
  }, []);

  const toggle = (id: GameId) => {
    if (openId === id) {
      setOpenId(null);
      return;
    }
    setOpenId(id);
    if (reviews[id]?.status === "ready") return;
    setReviews((current) => ({ ...current, [id]: { status: "loading" } }));
    getGameReviews(id)
      .then((data) => setReviews((current) => ({ ...current, [id]: { status: "ready", data } })))
      .catch((error: unknown) =>
        setReviews((current) => ({ ...current, [id]: { status: "error", message: errorMessage(error) } })),
      );
  };

  return (
    <div className="setup-page">
      <section className="setup-card history-card">
        <div className="history-header">
          <h1>Historique</h1>
          <button type="button" className="quit" onClick={onBack}>
            Retour
          </button>
        </div>

        {games.status === "loading" && <p className="history-note">Chargement…</p>}
        {games.status === "error" && <p className="feedback feedback-ko">{games.message}</p>}
        {games.status === "ready" && games.data.length === 0 && (
          <p className="history-note">Aucune partie jouée pour l'instant.</p>
        )}

        {games.status === "ready" && games.data.length > 0 && (
          <ul className="history-list">
            {games.data.map((game) => (
              <li key={game.id} className="history-item">
                <button
                  type="button"
                  className="history-row"
                  aria-expanded={openId === game.id}
                  onClick={() => toggle(game.id)}
                >
                  <span className="history-main">
                    <strong>{MODE_LABELS[game.mode].title}</strong>
                    <span>{game.continent ? CONTINENT_LABELS[game.continent] : "Monde entier"}</span>
                  </span>
                  <span className="history-meta">
                    <span>{DATE_FORMAT.format(new Date(game.updatedAt))}</span>
                    <span>{progressLabel(game)}</span>
                  </span>
                  <span className="history-score">
                    {game.score} / {game.answered}
                  </span>
                </button>
                {openId === game.id && <Reviews reviews={reviews[game.id]} />}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
