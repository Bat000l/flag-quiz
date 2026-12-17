import { randomUUID } from "node:crypto";
import type { Answer, AnswerResult, CreateGameRequest, GameId, GameSession, PublicGame } from "@shared/types.js";
import type { CountryRepository, GameRepository } from "../data/repository.js";
import { sample } from "../utils/random.js";
import { buildQuestion, gradeAnswer, scoreOf, toPublicGame } from "./domain/game.js";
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
   * @remarks Enregistre la partie. Sans `questionCount`, utilise `GAME_RULES.defaultQuestionCount` ;
   * s'il y a moins de pays que de questions demandées, la partie est plus courte.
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
   * Corrige la réponse à la question en cours et l'enregistre.
   *
   * @param id - Identifiant de la partie.
   * @param answer - Réponse du joueur ; son `mode` doit être celui de la partie.
   * @returns La correction, le nouveau score et le statut de la partie.
   * @throws {@link NotFoundError} si la partie n'existe pas.
   * @throws {@link ConflictError} si la partie est terminée ou si `answer.questionIndex` n'est pas la question en cours.
   * @throws {@link InvalidInputError} si le mode ne correspond pas, ou si le pays choisi au quiz n'est pas proposé.
   * @remarks Les questions se jouent dans l'ordre : une question déjà corrigée ne peut pas être rejouée.
   */
  async submitAnswer(id: GameId, answer: Answer): Promise<AnswerResult> {
    const game = await this.requireGame(id);
    const index = game.results.length;
    const question = game.questions[index];
    if (!question) throw new ConflictError("La partie est déjà terminée.");
    if (answer.questionIndex !== index) {
      throw new ConflictError(`La question en cours est la n°${index}, pas la n°${answer.questionIndex}.`);
    }

    const clicked = answer.mode === "map" ? await this.countries.findById(answer.clickedCode) : null;
    const correction = gradeAnswer(question, answer, clicked);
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
    if (!game) throw new NotFoundError(`Aucune partie ne porte l'identifiant ${id}.`);
    return game;
  }
}
