import { Router } from "express";
import { z } from "zod";
import { GuildSettingsModel } from "../../../database/models/GuildSettings";
import { MemberProfileModel } from "../../../database/models/MemberProfile";
import { StoreItemModel } from "../../../database/models/StoreItem";
import { requireAuth } from "../middleware/auth";
import { asyncHandler } from "../middleware/async-handler";
import { guildService } from "../services/guild-service";
import { analyticsService } from "../services/analytics-service";
import { economyService } from "../services/economy-service";
import { teamService } from "../services/team-service";
import { ticketService } from "../services/ticket-service";
import { giveawayService } from "../services/giveaway-service";
import { aiService } from "../services/ai-service";
import { discordService } from "../services/discord-service";

const modulePatchSchema = z.object({
  modules: z.record(z.boolean())
});

const teamMemberSchema = z.object({
  userId: z.string(),
  username: z.string(),
  avatarUrl: z.string().optional(),
  role: z.enum(["Owner", "Admin", "Moderator", "Developer"])
});

function param(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value || "";
}

export const guildRouter = Router();

guildRouter.use(requireAuth);

guildRouter.get(
  "/",
  asyncHandler(async (request, response) => {
    const guilds = await guildService.getUserGuilds(request.auth!.userId);
    response.json({ guilds });
  })
);

guildRouter.get(
  "/:guildId/dashboard",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const dashboard = await guildService.getDashboard(guildId);
    response.json(dashboard);
  })
);

guildRouter.get(
  "/:guildId/modules",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const settings = await GuildSettingsModel.findOne({ guildId }).lean();
    response.json({ modules: settings?.modules || {} });
  })
);

guildRouter.patch(
  "/:guildId/modules",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const payload = modulePatchSchema.parse(request.body);
    const settings = await guildService.updateModules(guildId, payload.modules);
    response.json({ modules: settings?.modules || {} });
  })
);

guildRouter.get(
  "/:guildId/roles",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const roles = await discordService.botGetGuildRoles(guildId);
    response.json({ roles });
  })
);

guildRouter.post(
  "/:guildId/roles",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const role = await discordService.createRole(guildId, request.body);
    response.json({ role });
  })
);

guildRouter.patch(
  "/:guildId/roles/:roleId",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    const roleId = param(request.params.roleId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const role = await discordService.updateRole(
      guildId,
      roleId,
      request.body
    );
    response.json({ role });
  })
);

guildRouter.delete(
  "/:guildId/roles/:roleId",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    const roleId = param(request.params.roleId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    await discordService.deleteRole(guildId, roleId);
    response.status(204).send();
  })
);

guildRouter.put(
  "/:guildId/members/:userId/roles/:roleId",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    const userId = param(request.params.userId);
    const roleId = param(request.params.roleId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    await discordService.addRoleToMember(
      guildId,
      userId,
      roleId
    );
    response.status(204).send();
  })
);

guildRouter.delete(
  "/:guildId/members/:userId/roles/:roleId",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    const userId = param(request.params.userId);
    const roleId = param(request.params.roleId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    await discordService.removeRoleFromMember(
      guildId,
      userId,
      roleId
    );
    response.status(204).send();
  })
);

guildRouter.get(
  "/:guildId/channels",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const channels = await discordService.botGetGuildChannels(guildId);
    response.json({ channels });
  })
);

guildRouter.post(
  "/:guildId/channels",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const channel = await discordService.createChannel(guildId, request.body);
    response.json({ channel });
  })
);

guildRouter.patch(
  "/:guildId/channels/:channelId",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    const channelId = param(request.params.channelId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const channel = await discordService.updateChannel(channelId, request.body);
    response.json({ channel });
  })
);

guildRouter.delete(
  "/:guildId/channels/:channelId",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    const channelId = param(request.params.channelId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    await discordService.deleteChannel(channelId);
    response.status(204).send();
  })
);

guildRouter.get(
  "/:guildId/members",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const [discordMembers, memberProfiles] = await Promise.all([
      discordService.botGetMembers(guildId),
      MemberProfileModel.find({ guildId }).lean()
    ]);

    const profileMap = new Map(memberProfiles.map((member) => [member.userId, member]));

    response.json({
      members: discordMembers.map((member) => ({
        id: member.user.id,
        username: member.user.username,
        avatarUrl: member.user.avatar
          ? `https://cdn.discordapp.com/avatars/${member.user.id}/${member.user.avatar}.png`
          : "",
        roles: member.roles,
        mutedUntil: member.communication_disabled_until,
        stats: profileMap.get(member.user.id)
      }))
    });
  })
);

guildRouter.post(
  "/:guildId/members/:userId/actions",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    const userId = param(request.params.userId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const { action } = request.body as { action: string; minutes?: number };

    if (action === "kick") {
      await discordService.kickMember(guildId, userId);
    } else if (action === "ban") {
      await discordService.banMember(guildId, userId, "Dashboard action");
    } else if (action === "mute") {
      const minutes = Number(request.body.minutes || 10);
      const until = new Date(Date.now() + minutes * 60 * 1000).toISOString();
      await discordService.timeoutMember(guildId, userId, until);
    } else {
      response.status(400).json({ message: "الإجراء المطلوب غير مدعوم." });
      return;
    }

    response.status(204).send();
  })
);

guildRouter.get(
  "/:guildId/tickets",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const tickets = await ticketService.list(guildId);
    response.json({ tickets });
  })
);

guildRouter.post(
  "/:guildId/tickets/:channelId/close",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    const channelId = param(request.params.channelId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const ticket = await ticketService.close(
      guildId,
      channelId,
      String(request.body.transcript || "")
    );
    response.json({ ticket });
  })
);

guildRouter.get(
  "/:guildId/giveaways",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const giveaways = await giveawayService.list(guildId);
    response.json({ giveaways });
  })
);

guildRouter.post(
  "/:guildId/giveaways",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const giveaway = await giveawayService.create(guildId, request.body);
    response.json({ giveaway });
  })
);

guildRouter.post(
  "/:guildId/giveaways/:giveawayId/draw",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    const giveawayId = param(request.params.giveawayId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const giveaway = await giveawayService.draw(giveawayId);
    response.json({ giveaway });
  })
);

guildRouter.get(
  "/:guildId/economy",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const economy = await economyService.getEconomyOverview(guildId);
    response.json(economy);
  })
);

guildRouter.post(
  "/:guildId/economy/claim",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const result = await economyService.claimReward(
      guildId,
      request.auth!.userId,
      request.auth!.username,
      request.body.type
    );
    response.json(result);
  })
);

guildRouter.post(
  "/:guildId/store/:itemId/purchase",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    const itemId = param(request.params.itemId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const result = await economyService.purchaseItem(
      guildId,
      request.auth!.userId,
      request.auth!.username,
      itemId
    );
    response.json(result);
  })
);

guildRouter.get(
  "/:guildId/store",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const items = await StoreItemModel.find({ guildId }).sort({ price: 1 }).lean();
    response.json({ items });
  })
);

guildRouter.post(
  "/:guildId/store",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const item = await StoreItemModel.create({
      guildId,
      ...request.body
    });
    response.json({ item });
  })
);

guildRouter.get(
  "/:guildId/analytics",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const analytics = await analyticsService.getGuildAnalytics(guildId);
    response.json(analytics);
  })
);

guildRouter.get(
  "/:guildId/team",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const team = await teamService.list(guildId);
    response.json({ team });
  })
);

guildRouter.post(
  "/:guildId/team",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const payload = teamMemberSchema.parse(request.body);
    const teamMember = await teamService.add(guildId, {
      ...payload,
      invitedBy: request.auth!.userId
    });
    response.json({ teamMember });
  })
);

guildRouter.delete(
  "/:guildId/team/:userId",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    const userId = param(request.params.userId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    await teamService.remove(guildId, userId);
    response.status(204).send();
  })
);

guildRouter.get(
  "/:guildId/security",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const settings = await GuildSettingsModel.findOne({ guildId }).lean();
    response.json({ security: settings?.security || null });
  })
);

guildRouter.patch(
  "/:guildId/security",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const settings = await GuildSettingsModel.findOneAndUpdate(
      { guildId },
      {
        $set: Object.fromEntries(
          Object.entries(request.body || {}).map(([key, value]) => [`security.${key}`, value])
        )
      },
      { new: true }
    ).lean();

    response.json({ security: settings?.security || null });
  })
);

guildRouter.get(
  "/:guildId/welcome",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const settings = await GuildSettingsModel.findOne({ guildId }).lean();
    response.json({ welcome: settings?.welcome || null });
  })
);

guildRouter.patch(
  "/:guildId/welcome",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const settings = await GuildSettingsModel.findOneAndUpdate(
      { guildId },
      {
        $set: Object.fromEntries(
          Object.entries(request.body || {}).map(([key, value]) => [`welcome.${key}`, value])
        )
      },
      { new: true }
    ).lean();

    response.json({ welcome: settings?.welcome || null });
  })
);

guildRouter.post(
  "/:guildId/ai/chat",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const result = await aiService.chatAssistant(String(request.body.prompt || ""));
    response.json(result);
  })
);

guildRouter.post(
  "/:guildId/ai/admin",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const result = await aiService.adminAssistant(String(request.body.prompt || ""));

    if (result.intent === "inspect_activity") {
      const analytics = await analyticsService.getGuildAnalytics(guildId);
      response.json({ ...result, analytics });
      return;
    }

    response.json(result);
  })
);

guildRouter.post(
  "/:guildId/ai/events",
  asyncHandler(async (request, response) => {
    const guildId = param(request.params.guildId);
    await guildService.assertAccess(request.auth!.userId, guildId);
    const eventPlan = await aiService.planEvent(guildId);
    response.json({ eventPlan });
  })
);
