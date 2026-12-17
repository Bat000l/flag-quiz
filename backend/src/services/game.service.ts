import { randomUUID } from "node:crypto";
import type {
  Answer,
  AnswerResult,
  Country,
  CountryCode,
  CountrySummary,
  CreateGameRequest,
  DistributiveOmit,
  GameId,
  GameMode,
  GameSession,
  PublicGame,
  PublicQuestion,
  Question,
} from "@shared/types.js";
import { GAME_RULES } from "../domain/rules.js";
import { HttpError } from "../errors.js";
import type { Repository } from "../repositories/repository.js";
import { distanceKm } from "../utils/geo.js";
import { sample, shuffle } from "../utils/random.js";

const toSummary = ({ code, name }: Country): CountrySummary => ({ code, name });

const scoreOf = (game: GameSession): number => game.results.filter(({ result }) => result.isCorrect).length;

function toPublicQuestion(question: Question): PublicQuestion {
  const { flagUrl, name } = question.country;
  return question.mode === "map"
    ? { mode: "map", flagUrl, countryName: name }
    : { mode: "quiz", flagUrl, choices: question.choices };
}

function toPublicGame(game: GameSession): PublicGame {
  return {
    id: game.id,
    mode: game.mode,
    continent: game.continent,
    questions: game.questions.map(toPublicQuestion),
    answered: game.results.length,
    score: scoreOf(game),
    status: game.results.length === game.questions.length ? "finished" : "in-progress",
  };
}

function buildQuestion(mode: GameMode, country: Country, pool: Country[]): Question {
  if (mode === "map") return { mode, country };
  const others = pool.filter((candidate) => candidate.code !== country.code);
  const decoys = sample(others, GAME_RULES.quizChoiceCount - 1);
  return { mode, country, choices: shuffle([country, ...decoys]).map(toSummary) };
}

/** Règles du jeu : création des parties, tirage des questions et correction des réponses. */
export class GameService {
  constructor(
    private readonly countries: Repository<Country, CountryCode>,
    private readonly games: Repository<GameSession, GameId>,
  ) {}

  /** Crée une partie et tire ses questions. */
  async createGame({ mode, questionCount, continent }: CreateGameRequest): Promise<PublicGame> {
    const pool = continent
      ? await this.countries.findMany((country) => country.continent === continent)
      : await this.countries.findAll();
    if (pool.length === 0) throw new HttpError(400, "Aucun pays disponible pour ce continent.");

    const targets = sample(pool, questionCount ?? GAME_RULES.defaultQuestionCount);
    const game: GameSession = {
      id: randomUUID(),
      mode,
      continent: continent ?? null,
      questions: targets.map((country) => buildQuestion(mode, country, pool)),
      results: [],
    };
    return toPublicGame(await this.games.save(game));
  }

  /** Récupère une partie existante. */
  async getGame(id: GameId): Promise<PublicGame> {
    return toPublicGame(await this.requireGame(id));
  }

  /** Corrige la réponse à la question en cours et l'enregistre. */
  async submitAnswer(id: GameId, answer: Answer): Promise<AnswerResult> {
    const game = await this.requireGame(id);
    const index = game.results.length;
    const question = game.questions[index];
    if (!question) throw new HttpError(409, "La partie est déjà terminée.");
    if (answer.questionIndex !== index) {
      throw new HttpError(409, `La question en cours est la n°${index}, pas la n°${answer.questionIndex}.`);
    }

    const correction = await this.grade(question, answer);
    const result: AnswerResult = {
      ...correction,
      score: scoreOf(game) + (correction.isCorrect ? 1 : 0),
      status: index + 1 === game.questions.length ? "finished" : "in-progress",
    };
    await this.games.save({ ...game, results: [...game.results, { question, answer, result }] });
    return result;
  }

  private async requireGame(id: GameId): Promise<GameSession> {
    const game = await this.games.findById(id);
    if (!game) throw new HttpError(404, `Aucune partie ne porte l'identifiant ${id}.`);
    return game;
  }

  private async grade(question: Question, answer: Answer): Promise<DistributiveOmit<AnswerResult, "score" | "status">> {
    const correct = toSummary(question.country);

    if (question.mode === "map" && answer.mode === "map") {
      const clicked = await this.countries.findById(answer.clickedCode);
      const isCorrect = answer.clickedCode === correct.code;
      return {
        mode: "map",
        isCorrect,
        correct,
        selected: clicked ? toSummary(clicked) : null,
        distanceKm: isCorrect ? 0 : distanceKm(answer.clicked, question.country.center),
      };
    }

    if (question.mode === "quiz" && answer.mode === "quiz") {
      const selected = question.choices.find((choice) => choice.code === answer.selected);
      if (!selected) throw new HttpError(400, `Le pays ${answer.selected} ne fait pas partie des propositions.`);
      return { mode: "quiz", isCorrect: selected.code === correct.code, correct, selected };
    }

    throw new HttpError(400, `Cette partie attend une réponse en mode « ${question.mode} ».`);
  }
}
