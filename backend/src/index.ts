import { buildApp } from "./app.js";
import { readConfig } from "./config.js";

const app = await buildApp({ logger: true });

try {
  await app.listen(readConfig());
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
