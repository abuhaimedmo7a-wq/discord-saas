import { ActivityLogModel } from "../../../database/models/ActivityLog";
import { AnalyticsSnapshotModel } from "../../../database/models/AnalyticsSnapshot";
import { MemberProfileModel } from "../../../database/models/MemberProfile";
import { GuildSettingsModel } from "../../../database/models/GuildSettings";
import { calculateLevel, randomXpGain } from "../utils/leveling";

function dateKeyFrom(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function recordAction(input: {
  guildId: string;
  actorId: string;
  actorName: string;
  type: string;
  channelId?: string;
  targetId?: string;
  targetName?: string;
  metadata?: Record<string, unknown>;
}) {
  await ActivityLogModel.create({
    guildId: input.guildId,
    actorId: input.actorId,
    actorName: input.actorName,
    type: input.type,
    channelId: input.channelId || "",
    targetId: input.targetId || "",
    targetName: input.targetName || "",
    metadata: input.metadata || {}
  });
}

export async function recordMessageActivity(input: {
  guildId: string;
  channelId: string;
  channelName: string;
  userId: string;
  username: string;
  avatarUrl?: string;
  economyEnabled: boolean;
  levelsEnabled: boolean;
}) {
  const now = new Date();
  const dateKey = dateKeyFrom(now);
  const hour = now.getHours();
  const xpGain = input.levelsEnabled ? randomXpGain() : 0;
  const coinGain = input.economyEnabled ? 3 : 0;

  const member =
    (await MemberProfileModel.findOne({ guildId: input.guildId, userId: input.userId })) ||
    (await MemberProfileModel.create({
      guildId: input.guildId,
      userId: input.userId,
      username: input.username,
      avatarUrl: input.avatarUrl || ""
    }));

  member.username = input.username;
  member.avatarUrl = input.avatarUrl || member.avatarUrl;
  member.messageCount += 1;
  member.xp += xpGain;
  member.coins += coinGain;
  member.lastSeenAt = now;

  const nextLevel = calculateLevel(member.xp);
  const leveledUp = nextLevel > member.level;
  member.level = nextLevel;
  await member.save();

  await AnalyticsSnapshotModel.findOneAndUpdate(
    { guildId: input.guildId, dateKey },
    {
      $setOnInsert: {
        guildId: input.guildId,
        dateKey,
        hourlyActivity: new Array<number>(24).fill(0)
      },
      $inc: {
        messageCount: 1,
        [`hourlyActivity.${hour}`]: 1
      },
      $set: {
        topChannelId: input.channelId,
        topChannelName: input.channelName,
        topMemberId: input.userId,
        topMemberName: input.username
      }
    },
    { upsert: true, new: true }
  );

  await GuildSettingsModel.updateOne(
    { guildId: input.guildId },
    {
      $set: {
        "stats.memberCount": await MemberProfileModel.countDocuments({ guildId: input.guildId })
      }
    }
  );

  await recordAction({
    guildId: input.guildId,
    actorId: input.userId,
    actorName: input.username,
    type: "message",
    channelId: input.channelId,
    metadata: {
      channelName: input.channelName,
      xpGain,
      coinGain
    }
  });

  return { member, leveledUp, xpGain, coinGain };
}

