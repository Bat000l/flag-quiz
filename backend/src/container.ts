import type { Country, CountryCode, GameId, GameSession } from "@shared/types.js";
import { CountryService } from "./business/country.service.js";
import { GameService } from "./business/game.service.js";
import { countries } from "./data/countries.js";
import { InMemoryRepository } from "./data/repository.js";

/** Services métier exposés à la couche présentation. */
export interface Services {
  countries: CountryService;
  games: GameService;
}

/**
 * Assemble les couches : choisit l'implémentation des repositories et crée les services.
 *
 * @returns Les services, partageant le même stockage.
 * @remarks Stockage en mémoire : les parties sont perdues à l'arrêt du serveur. Pour passer à une base
 * de données, seul ce fichier change.
 */
export function createServices(): Services {
  const countryRepository = new InMemoryRepository<Country, CountryCode>((country) => country.code, countries);
  const gameRepository = new InMemoryRepository<GameSession, GameId>((game) => game.id);
  return {
    countries: new CountryService(countryRepository),
    games: new GameService(countryRepository, gameRepository),
  };
}
