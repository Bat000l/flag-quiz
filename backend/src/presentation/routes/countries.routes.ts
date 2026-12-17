import type { FastifyPluginAsync } from "fastify";
import type { Country } from "@shared/types.js";
import type { CountryService } from "../../business/country.service.js";
import { CountriesQueryInput } from "../validation/inputs.js";
import { parseInput } from "../validation/validate.js";

/** Routes de consultation des pays. */
export const countryRoutes: FastifyPluginAsync<{ countries: CountryService }> = async (app, { countries }) => {
  app.get("/countries", async (request): Promise<Country[]> => {
    const { continent } = await parseInput(CountriesQueryInput, request.query);
    return countries.listCountries(continent);
  });
};
