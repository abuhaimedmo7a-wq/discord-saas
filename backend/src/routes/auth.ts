import { Router } from "express";
import { asyncHandler } from "../middleware/async-handler";
import { requireAuth } from "../middleware/auth";
import { authService } from "../services/auth-service";
import { discordService } from "../services/discord-service";

export const authRouter = Router();

authRouter.get("/discord/login", (_request, response) => {
  response.redirect(discordService.createLoginUrl());
});

authRouter.post(
  "/discord/callback",
  asyncHandler(async (request, response) => {
    const code = String(request.body.code || "");

    if (!code) {
      response.status(400).json({ message: "رمز OAuth مفقود." });
      return;
    }

    const session = await authService.loginWithDiscordCode(code);
    response.json(session);
  })
);

authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (request, response) => {
    const profile = await authService.getUserProfile(request.auth!.userId);
    response.json({ user: profile });
  })
);

