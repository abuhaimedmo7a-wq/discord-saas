import cors from "cors";
import express from "express";
import morgan from "morgan";
import { env } from "./config/env";
import { authRouter } from "./routes/auth";
import { guildRouter } from "./routes/guilds";
import { errorHandler } from "./middleware/error-handler";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true
    })
  );
  app.use(express.json({ limit: "2mb" }));
  app.use(morgan("dev"));

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/guilds", guildRouter);
  app.use(errorHandler);

  return app;
}

