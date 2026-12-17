import "reflect-metadata";
import { Transform, Type } from "class-transformer";
import {
  Equals,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsUUID,
  Matches,
  Max,
  Min,
  ValidateNested,
} from "class-validator";
import type {
  Answer,
  Continent,
  Coordinates,
  CountryCode,
  CreateGameRequest,
  DragAnswer,
  GameId,
  GameMode,
  MapAnswer,
  QuizAnswer,
} from "@shared/types.js";
import { InvalidInputError } from "../../business/errors.js";
import { CONTINENTS, GAME_MODES, GAME_RULES } from "../../business/domain/rules.js";
import { isOneOf, isRecord } from "../../utils/guards.js";
import { parseInput } from "./validate.js";

const COUNTRY_CODE_PATTERN = /^[A-Z]{2}$/;
const MODE_MESSAGE = `mode doit valoir ${GAME_MODES.join(" ou ")}`;
const CONTINENT_MESSAGE = `continent doit valoir ${CONTINENTS.join(", ")}`;

const Trim = () => Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value));

const NormalizeCountryCode = () =>
  Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim().toUpperCase() : value));

/** Corps de `POST /api/games`. */
export class CreateGameInput implements CreateGameRequest {
  @Trim()
  @IsIn(GAME_MODES, { message: MODE_MESSAGE })
  mode!: GameMode;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(GAME_RULES.minQuestionCount)
  @Max(GAME_RULES.maxQuestionCount)
  questionCount?: number;

  @IsOptional()
  @Trim()
  @IsIn(CONTINENTS, { message: CONTINENT_MESSAGE })
  continent?: Continent;
}

/** Query de `GET /api/countries`. */
export class CountriesQueryInput {
  @IsOptional()
  @IsIn(CONTINENTS, { message: CONTINENT_MESSAGE })
  continent?: Continent;
}

/** Paramètres de route qui désignent une partie. */
export class GameParamsInput {
  @IsUUID("4", { message: "id doit être un identifiant de partie valide" })
  id!: GameId;
}

/** Coordonnées d'un clic sur la carte. */
export class CoordinatesInput implements Coordinates {
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng!: number;
}

/** Corps de `POST /api/games/:id/answers` en mode carte. */
export class MapAnswerInput implements MapAnswer {
  @Equals("map")
  mode!: "map";

  @Type(() => Number)
  @IsInt()
  @Min(0)
  questionIndex!: number;

  @NormalizeCountryCode()
  @Matches(COUNTRY_CODE_PATTERN, { message: "clickedCode doit être un code pays à deux lettres" })
  clickedCode!: CountryCode;

  @ValidateNested()
  @Type(() => CoordinatesInput)
  clicked!: CoordinatesInput;
}

/** Corps de `POST /api/games/:id/answers` en mode quiz. */
export class QuizAnswerInput implements QuizAnswer {
  @Equals("quiz")
  mode!: "quiz";

  @Type(() => Number)
  @IsInt()
  @Min(0)
  questionIndex!: number;

  @NormalizeCountryCode()
  @Matches(COUNTRY_CODE_PATTERN, { message: "selected doit être un code pays à deux lettres" })
  selected!: CountryCode;
}

/** Corps de `POST /api/games/:id/answers` en mode glisser-déposer. */
export class DragAnswerInput implements DragAnswer {
  @Equals("drag")
  mode!: "drag";

  @Type(() => Number)
  @IsInt()
  @Min(0)
  questionIndex!: number;

  @NormalizeCountryCode()
  @Matches(COUNTRY_CODE_PATTERN, { message: "droppedCode doit être un code pays à deux lettres" })
  droppedCode!: CountryCode;
}

/**
 * Valide une réponse avec la classe Input qui correspond à son mode.
 *
 * @param payload - Corps brut de `POST /api/games/:id/answers`.
 * @returns Une réponse carte, quiz ou glisser-déposer validée.
 * @throws {@link InvalidInputError} si `mode` est absent ou inconnu, ou si la réponse est invalide pour ce mode.
 */
export async function parseAnswer(payload: unknown): Promise<Answer> {
  if (!isRecord(payload) || !isOneOf(GAME_MODES, payload.mode)) {
    throw new InvalidInputError("Les données envoyées sont invalides.", [{ field: "mode", messages: [MODE_MESSAGE] }]);
  }
  switch (payload.mode) {
    case "map":
      return parseInput(MapAnswerInput, payload);
    case "quiz":
      return parseInput(QuizAnswerInput, payload);
    case "drag":
      return parseInput(DragAnswerInput, payload);
  }
}
