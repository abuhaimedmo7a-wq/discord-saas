import { connectDatabase } from "../../database/connection";
import { env } from "./config/env";
import { createApp } from "./app";

async function main() {
  await connectDatabase(env.MONGODB_URI);
  const app = createApp();

  app.listen(env.PORT, () => {
    console.log(`API listening on http://localhost:${env.PORT}`);
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
