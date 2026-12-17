import { randomUUID } from "node:crypto";
import type {
  Answer,
  AnswerResult,
  CreateGameRequest,
  GameId,
  GameSession,
  GameSummary,
  PublicGame,
  Question,
  QuestionReview,
} from "@shared/types.js";
import type { CountryRepository, GameRepository } from "../data/repository.js";
import { sample } from "../utils/random.js";
import { buildQuestion, gradeAnswer, scoreOf, toGameSummary, toPublicGame, toReviews } from "./domain/game.js";
import { GAME_RULES } from "./domain/rules.js";
import { ConflictError, InvalidInputError, NotFoundError } from "./errors.js";

/** Cas d'usage d'une partie : création, consultation et correction des réponses. */
export class GameService {
  constructor(
    private readonly countries: CountryRepository,
    private readonly games: GameRepository,
  ) {}

  /**
   * Crée une partie et tire ses questions au hasard.
   *
   * @param request - Mode de jeu, nombre de questions et continent facultatifs.
   * @returns La partie vue par le client, sans les réponses attendues.
   * @throws {@link InvalidInputError} si aucun pays ne correspond au continent demandé.
   * @remarks Enregistre la partie. En mode glisser-déposer, `questionCount` est ignoré : la partie porte sur
   * tous les pays du continent, ou du monde. Sinon, sans `questionCount`, utilise
   * `GAME_RULES.defaultQuestionCount` ; s'il y a moins de pays que de questions demandées, la partie est plus courte.
   * @example
   * ```ts
   * const game = await games.createGame({ mode: "quiz", questionCount: 5, continent: "europe" });
   * ```
   */
  async createGame({ mode, questionCount, continent }: CreateGameRequest): Promise<PublicGame> {
    const pool = continent
      ? await this.countries.findMany((country) => country.continent === continent)
      : await this.countries.findAll();
    if (pool.length === 0) throw new InvalidInputError("Aucun pays disponible pour ce continent.");

    const count = mode === "drag" ? pool.length : (questionCount ?? GAME_RULES.defaultQuestionCount);
    const targets = sample(pool, count);
    const now = new Date().toISOString();
    const game: GameSession = {
      id: randomUUID(),
      mode,
      continent: continent ?? null,
      questions: targets.map((country) => buildQuestion(mode, country, pool)),
      results: [],
      createdAt: now,
      updatedAt: now,
    };
    return toPublicGame(await this.games.save(game));
  }

  /**
   * Récupère une partie existante.
   *
   * @param id - Identifiant de la partie.
   * @returns La partie vue par le client, avec son score et son avancement.
   * @throws {@link NotFoundError} si aucune partie ne porte cet identifiant.
   * @remarks Ne modifie aucune donnée.
   */
  async getGame(id: GameId): Promise<PublicGame> {
    return toPublicGame(await this.requireGame(id));
  }

  /**
   * Liste les parties jouées, de la plus récente à la plus ancienne.
   *
   * @returns Le résumé de chaque partie ayant reçu au moins une réponse, terminée ou non.
   * @remarks Ne modifie aucune donnée. L'ordre suit la date de la dernière réponse.
   */
  async listGames(): Promise<GameSummary[]> {
    const games = await this.games.findMany((game) => game.results.length > 0);
    return games.map(toGameSummary).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  /**
   * Récupère le détail des réponses d'une partie.
   *
   * @param id - Identifiant de la partie.
   * @returns Les questions jouées, dans l'ordre des réponses.
   * @throws {@link NotFoundError} si aucune partie ne porte cet identifiant.
   * @remarks Ne modifie aucune donnée.
   */
  async getReviews(id: GameId): Promise<QuestionReview[]> {
    return toReviews(await this.requireGame(id));
  }

  /**
   * Corrige la réponse à une question et l'enregistre.
   *
   * @param id - Identifiant de la partie.
   * @param answer - Réponse du joueur ; son `mode` doit être celui de la partie.
   * @returns La correction, le nouveau score et le statut de la partie.
   * @throws {@link NotFoundError} si la partie n'existe pas.
   * @throws {@link ConflictError} si la partie est terminée, si `answer.questionIndex` n'est pas la question
   * en cours (modes carte et quiz) ou si ce drapeau a déjà été placé (mode glisser-déposer).
   * @throws {@link InvalidInputError} si le mode ne correspond pas, si la question n'existe pas,
   * ou si le pays choisi au quiz n'est pas proposé.
   * @remarks En modes carte et quiz, les questions se jouent dans l'ordre ; en mode glisser-déposer,
   * dans n'importe quel ordre. Dans tous les cas, une question déjà corrigée ne peut pas être rejouée.
   */
  async submitAnswer(id: GameId, answer: Answer): Promise<AnswerResult> {
    const game = await this.requireGame(id);
    if (game.results.length === game.questions.length) throw new ConflictError("La partie est déjà terminée.");
    const question = this.questionToAnswer(game, answer.questionIndex);

    const targetCode = answer.mode === "map" ? answer.clickedCode : answer.mode === "drag" ? answer.droppedCode : null;
    const target = targetCode === null ? null : await this.countries.findById(targetCode);
    const correction = gradeAnswer(question, answer, target);
    const result: AnswerResult = {
      ...correction,
      score: scoreOf(game) + (correction.isCorrect ? 1 : 0),
      status: game.results.length + 1 === game.questions.length ? "finished" : "in-progress",
    };
    await this.games.save({
      ...game,
      results: [...game.results, { question, answer, result }],
      updatedAt: new Date().toISOString(),
    });
    return result;
  }

  private questionToAnswer(game: GameSession, index: number): Question {
    if (game.mode !== "drag") {
      const current = game.results.length;
      if (index !== current) throw new ConflictError(`La question en cours est la n°${current}, pas la n°${index}.`);
    } else if (game.results.some(({ answer }) => answer.questionIndex === index)) {
      throw new ConflictError(`Le drapeau n°${index} a déjà été placé.`);
    }
    const question = game.questions[index];
    if (!question) throw new InvalidInputError(`La question n°${index} n'existe pas.`);
    return question;
  }

  private async requireGame(id: GameId): Promise<GameSession> {
    const game = await this.games.findById(id);
    if (!game) throw new NotFoundError(`Aucune partie ne porte l'identifiant ${id}.`);
    return game;
  }
}
