import jwt from "jsonwebtoken";
import { UserProfileModel } from "../../../database/models/UserProfile";
import { env } from "../config/env";
import { discordService } from "./discord-service";

export const authService = {
  async loginWithDiscordCode(code: string) {
    const tokens = await discordService.exchangeCode(code);
    const user = await discordService.fetchCurrentUser(tokens.access_token);
    const guilds = await discordService.fetchUserGuilds(tokens.access_token);

    const manageableGuildIds = guilds.filter((guild) => guild.admin).map((guild) => guild.id);

    await UserProfileModel.findOneAndUpdate(
      { userId: user.id },
      {
        userId: user.id,
        username: user.username,
        globalName: user.globalName,
        avatarUrl: user.avatarUrl,
        discordAccessToken: tokens.access_token,
        discordRefreshToken: tokens.refresh_token,
        guilds
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const appToken = jwt.sign(
      { sub: user.id, username: user.username, guildIds: manageableGuildIds },
      env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return {
      token: appToken,
      user: {
        id: user.id,
        username: user.username,
        globalName: user.globalName,
        avatarUrl: user.avatarUrl,
        guilds
      }
    };
  },

  async getUserProfile(userId: string) {
    return UserProfileModel.findOne({ userId }).lean();
  }
};

