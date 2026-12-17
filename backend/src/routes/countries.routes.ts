import type { FastifyPluginAsync } from "fastify";
import type { Country, CountryCode } from "@shared/types.js";
import type { Repository } from "../repositories/repository.js";
import { CountriesQueryInput } from "../validation/inputs.js";
import { parseInput } from "../validation/validate.js";

/** Routes de consultation des pays. */
export const countryRoutes: FastifyPluginAsync<{ countries: Repository<Country, CountryCode> }> = async (
  app,
  { countries },
) => {
  app.get("/countries", async (request): Promise<Country[]> => {
    const { continent } = await parseInput(CountriesQueryInput, request.query);
    return continent
      ? countries.findMany((country) => country.continent === continent)
      : countries.findAll();
  });
};
