import { DISCORD_API_BASE_URL } from "../../../config/constants";
import { env } from "../config/env";

type DiscordGuild = {
  id: string;
  name: string;
  icon: string | null;
  permissions: string;
  owner: boolean;
};

const ADMINISTRATOR_PERMISSION = 0x8n;
const MANAGE_GUILD_PERMISSION = 0x20n;

async function discordRequest<T>(
  path: string,
  init: RequestInit,
  token: string,
  tokenType: "Bearer" | "Bot"
) {
  const response = await fetch(`${DISCORD_API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init.headers || {}),
      Authorization: `${tokenType} ${token}`
    }
  });

  if (!response.ok) {
    const text = await response.text();
    throw Object.assign(new Error(`Discord API error: ${text}`), { statusCode: response.status });
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

function hasManagementAccess(permissions: string) {
  const value = BigInt(permissions);

  return (
    (value & ADMINISTRATOR_PERMISSION) === ADMINISTRATOR_PERMISSION ||
    (value & MANAGE_GUILD_PERMISSION) === MANAGE_GUILD_PERMISSION
  );
}

export const discordService = {
  createLoginUrl() {
    const params = new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID,
      redirect_uri: env.DISCORD_REDIRECT_URI,
      response_type: "code",
      scope: "identify guilds guilds.members.read"
    });

    return `${DISCORD_API_BASE_URL}/oauth2/authorize?${params.toString()}`;
  },

  async exchangeCode(code: string) {
    const response = await fetch(`${DISCORD_API_BASE_URL}/oauth2/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID,
        client_secret: env.DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
        redirect_uri: env.DISCORD_REDIRECT_URI
      })
    });

    if (!response.ok) {
      throw new Error("فشل إكمال تسجيل الدخول عبر Discord.");
    }

    return (await response.json()) as {
      access_token: string;
      refresh_token: string;
      expires_in: number;
    };
  },

  async fetchCurrentUser(accessToken: string) {
    const user = await discordRequest<{
      id: string;
      username: string;
      global_name: string | null;
      avatar: string | null;
    }>("/users/@me", { method: "GET" }, accessToken, "Bearer");

    return {
      id: user.id,
      username: user.username,
      globalName: user.global_name || user.username,
      avatarUrl: user.avatar
        ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`
        : ""
    };
  },

  async fetchUserGuilds(accessToken: string) {
    const guilds = await discordRequest<DiscordGuild[]>(
      "/users/@me/guilds",
      { method: "GET" },
      accessToken,
      "Bearer"
    );

    return guilds.map((guild) => ({
      id: guild.id,
      name: guild.name,
      icon: guild.icon
        ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png`
        : "",
      permissions: guild.permissions,
      owner: guild.owner,
      admin: guild.owner || hasManagementAccess(guild.permissions)
    }));
  },

  async botGetGuild(guildId: string) {
    return discordRequest<{ id: string; name: string; icon: string | null; approximate_member_count?: number }>(
      `/guilds/${guildId}`,
      { method: "GET" },
      env.DISCORD_BOT_TOKEN,
      "Bot"
    );
  },

  async botGetGuildChannels(guildId: string) {
    return discordRequest<
      Array<{
        id: string;
        name: string;
        type: number;
        parent_id?: string | null;
      }>
    >(`/guilds/${guildId}/channels`, { method: "GET" }, env.DISCORD_BOT_TOKEN, "Bot");
  },

  async botGetGuildRoles(guildId: string) {
    return discordRequest<
      Array<{
        id: string;
        name: string;
        color: number;
        permissions: string;
        position: number;
      }>
    >(`/guilds/${guildId}/roles`, { method: "GET" }, env.DISCORD_BOT_TOKEN, "Bot");
  },

  async botGetMembers(guildId: string) {
    return discordRequest<
      Array<{
        user: { id: string; username: string; avatar: string | null };
        roles: string[];
        communication_disabled_until?: string | null;
      }>
    >(`/guilds/${guildId}/members?limit=1000`, { method: "GET" }, env.DISCORD_BOT_TOKEN, "Bot");
  },

  async createRole(guildId: string, body: Record<string, unknown>) {
    return discordRequest(`/guilds/${guildId}/roles`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }, env.DISCORD_BOT_TOKEN, "Bot");
  },

  async updateRole(guildId: string, roleId: string, body: Record<string, unknown>) {
    return discordRequest(`/guilds/${guildId}/roles/${roleId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }, env.DISCORD_BOT_TOKEN, "Bot");
  },

  async deleteRole(guildId: string, roleId: string) {
    await discordRequest(`/guilds/${guildId}/roles/${roleId}`, { method: "DELETE" }, env.DISCORD_BOT_TOKEN, "Bot");
  },

  async addRoleToMember(guildId: string, userId: string, roleId: string) {
    await discordRequest(
      `/guilds/${guildId}/members/${userId}/roles/${roleId}`,
      { method: "PUT" },
      env.DISCORD_BOT_TOKEN,
      "Bot"
    );
  },

  async removeRoleFromMember(guildId: string, userId: string, roleId: string) {
    await discordRequest(
      `/guilds/${guildId}/members/${userId}/roles/${roleId}`,
      { method: "DELETE" },
      env.DISCORD_BOT_TOKEN,
      "Bot"
    );
  },

  async createChannel(guildId: string, body: Record<string, unknown>) {
    return discordRequest(`/guilds/${guildId}/channels`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }, env.DISCORD_BOT_TOKEN, "Bot");
  },

  async updateChannel(channelId: string, body: Record<string, unknown>) {
    return discordRequest(`/channels/${channelId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }, env.DISCORD_BOT_TOKEN, "Bot");
  },

  async deleteChannel(channelId: string) {
    await discordRequest(`/channels/${channelId}`, { method: "DELETE" }, env.DISCORD_BOT_TOKEN, "Bot");
  },

  async kickMember(guildId: string, userId: string) {
    await discordRequest(`/guilds/${guildId}/members/${userId}`, { method: "DELETE" }, env.DISCORD_BOT_TOKEN, "Bot");
  },

  async banMember(guildId: string, userId: string, reason?: string) {
    await discordRequest(`/guilds/${guildId}/bans/${userId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delete_message_seconds: 0, reason })
    }, env.DISCORD_BOT_TOKEN, "Bot");
  },

  async timeoutMember(guildId: string, userId: string, untilIsoString: string) {
    await discordRequest(`/guilds/${guildId}/members/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ communication_disabled_until: untilIsoString })
    }, env.DISCORD_BOT_TOKEN, "Bot");
  }
};

