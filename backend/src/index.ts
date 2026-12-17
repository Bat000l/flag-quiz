import { readConfig } from "./config.js";
import { createServices } from "./container.js";
import { buildApp } from "./presentation/app.js";

const app = await buildApp(createServices(), { logger: true });

try {
  await app.listen(readConfig());
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
