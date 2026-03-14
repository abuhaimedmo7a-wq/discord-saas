import { GuildSettingsModel } from "../../../database/models/GuildSettings";
import { UserProfileModel } from "../../../database/models/UserProfile";
import { TeamMemberModel } from "../../../database/models/TeamMember";
import { ActivityLogModel } from "../../../database/models/ActivityLog";
import { AnalyticsSnapshotModel } from "../../../database/models/AnalyticsSnapshot";
import { MemberProfileModel } from "../../../database/models/MemberProfile";
import { StoreItemModel } from "../../../database/models/StoreItem";
import { GiveawayModel } from "../../../database/models/Giveaway";
import { TicketModel } from "../../../database/models/Ticket";
import { defaultModules, type ModuleState } from "../../../config/modules";
import { discordService } from "./discord-service";

async function syncGuildMetadata(guildId: string) {
  try {
    const [guild, channels, roles] = await Promise.all([
      discordService.botGetGuild(guildId),
      discordService.botGetGuildChannels(guildId),
      discordService.botGetGuildRoles(guildId)
    ]);

    return {
      name: guild.name,
      iconUrl: guild.icon
        ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png`
        : "",
      stats: {
        memberCount: guild.approximate_member_count || 0,
        channelCount: channels.length,
        roleCount: roles.length
      }
    };
  } catch {
    return null;
  }
}

export const guildService = {
  async ensureGuild(guildSummary: {
    id: string;
    name: string;
    icon: string;
    owner: boolean;
    admin: boolean;
  }) {
    const liveMetadata = await syncGuildMetadata(guildSummary.id);

    return GuildSettingsModel.findOneAndUpdate(
      { guildId: guildSummary.id },
      {
        guildId: guildSummary.id,
        name: liveMetadata?.name || guildSummary.name,
        iconUrl: liveMetadata?.iconUrl || guildSummary.icon || "",
        ...(liveMetadata?.stats
          ? {
              "stats.memberCount": liveMetadata.stats.memberCount,
              "stats.channelCount": liveMetadata.stats.channelCount,
              "stats.roleCount": liveMetadata.stats.roleCount
            }
          : {})
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  },

  async ensureOwnerTeamMember(guildId: string, user: { userId: string; username: string; avatarUrl: string }) {
    await TeamMemberModel.findOneAndUpdate(
      { guildId, userId: user.userId },
      {
        guildId,
        userId: user.userId,
        username: user.username,
        avatarUrl: user.avatarUrl,
        role: "Owner"
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  },

  async getUserGuilds(userId: string) {
    const profile = await UserProfileModel.findOne({ userId }).lean();

    if (!profile) {
      return [];
    }

    const manageableGuilds = profile.guilds.filter((guild) => guild.admin);

    await Promise.all(
      manageableGuilds.map(async (guild) => {
        await this.ensureGuild(guild);
        if (guild.owner) {
          await this.ensureOwnerTeamMember(guild.id, {
            userId,
            username: profile.globalName || profile.username,
            avatarUrl: profile.avatarUrl
          });
        }
      })
    );

    const settings = await GuildSettingsModel.find({
      guildId: { $in: manageableGuilds.map((guild) => guild.id) }
    }).lean();

    const settingsMap = new Map(settings.map((item) => [item.guildId, item]));

    return manageableGuilds.map((guild) => ({
      id: guild.id,
      name: guild.name,
      iconUrl: guild.icon,
      owner: guild.owner,
      admin: guild.admin,
      modules: settingsMap.get(guild.id)?.modules || defaultModules,
      stats: settingsMap.get(guild.id)?.stats || {
        memberCount: 0,
        onlineCount: 0,
        channelCount: 0,
        roleCount: 0
      }
    }));
  },

  async assertAccess(userId: string, guildId: string) {
    const profile = await UserProfileModel.findOne({ userId }).lean();

    if (!profile) {
      throw Object.assign(new Error("المستخدم غير موجود."), { statusCode: 404 });
    }

    const guild = profile.guilds.find((item) => item.id === guildId && item.admin);

    if (!guild) {
      throw Object.assign(new Error("ليس لديك صلاحية الوصول إلى هذا السيرفر."), {
        statusCode: 403
      });
    }

    return guild;
  },

  async updateModules(guildId: string, modules: Partial<ModuleState>) {
    return GuildSettingsModel.findOneAndUpdate(
      { guildId },
      {
        $set: Object.fromEntries(
          Object.entries(modules).map(([key, value]) => [`modules.${key}`, value])
        )
      },
      { new: true }
    ).lean();
  },

  async getDashboard(guildId: string) {
    const [settings, recentLogs, topMembers, teamMembers, storeItems, activeTickets, activeGiveaways, snapshots] =
      await Promise.all([
        GuildSettingsModel.findOne({ guildId }).lean(),
        ActivityLogModel.find({ guildId }).sort({ createdAt: -1 }).limit(8).lean(),
        MemberProfileModel.find({ guildId })
          .sort({ messageCount: -1, xp: -1 })
          .limit(5)
          .lean(),
        TeamMemberModel.find({ guildId }).sort({ createdAt: 1 }).lean(),
        StoreItemModel.find({ guildId, active: true }).limit(4).lean(),
        TicketModel.countDocuments({ guildId, status: "open" }),
        GiveawayModel.countDocuments({ guildId, status: "active" }),
        AnalyticsSnapshotModel.find({ guildId }).sort({ dateKey: -1 }).limit(7).lean()
      ]);

    if (!settings) {
      throw Object.assign(new Error("إعدادات السيرفر غير موجودة."), { statusCode: 404 });
    }

    return {
      guild: {
        id: settings.guildId,
        name: settings.name,
        iconUrl: settings.iconUrl,
        stats: settings.stats
      },
      modules: settings.modules,
      recentLogs: recentLogs.map((log) => ({
        id: log._id.toString(),
        type: log.type,
        actorName: log.actorName,
        targetName: log.targetName,
        createdAt: log.createdAt
      })),
      topMembers: topMembers.map((member) => ({
        id: member.userId,
        username: member.username,
        coins: member.coins,
        xp: member.xp,
        level: member.level,
        messageCount: member.messageCount
      })),
      snapshots: snapshots.reverse(),
      teamCount: teamMembers.length,
      storeItems,
      activeTickets,
      activeGiveaways
    };
  }
};

