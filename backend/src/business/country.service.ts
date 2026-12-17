import type { Continent, Country } from "@shared/types.js";
import type { CountryRepository } from "../data/repository.js";

/** Cas d'usage de consultation des pays. */
export class CountryService {
  constructor(private readonly countries: CountryRepository) {}

  /**
   * Liste les pays, éventuellement filtrés par continent.
   *
   * @param continent - Continent à garder ; tous les pays si absent.
   * @returns Les pays correspondants, éventuellement aucun.
   * @remarks Ne modifie aucune donnée.
   */
  async listCountries(continent?: Continent): Promise<Country[]> {
    return continent
      ? this.countries.findMany((country) => country.continent === continent)
      : this.countries.findAll();
  }
}
