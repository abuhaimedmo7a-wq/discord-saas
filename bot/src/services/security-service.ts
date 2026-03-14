import type { GuildMember, Message } from "discord.js";
import { GuildSettingsModel } from "../../../database/models/GuildSettings";
import { MemberProfileModel } from "../../../database/models/MemberProfile";
import { recordAction } from "./activity-service";

const messageWindow = new Map<string, number[]>();
const joinWindow = new Map<string, number[]>();

function trackWindow(bucket: Map<string, number[]>, key: string, windowMs: number) {
  const now = Date.now();
  const timestamps = bucket.get(key) || [];
  const next = [...timestamps.filter((value) => now - value < windowMs), now];
  bucket.set(key, next);
  return next.length;
}

export async function inspectMessageSecurity(message: Message<true>) {
  const settings = await GuildSettingsModel.findOne({ guildId: message.guild.id });

  if (!settings?.modules.security) {
    return { blocked: false };
  }

  const security = settings.security || {
    antiSpamThreshold: 6,
    autoMuteMinutes: 15,
    antiLinkEnabled: true,
    antiRaidThreshold: 12,
    lockdownMode: false
  };

  const key = `${message.guild.id}:${message.author.id}`;
  const currentCount = trackWindow(messageWindow, key, 10_000);

  if (security.antiLinkEnabled && /(https?:\/\/|discord\.gg)/i.test(message.content)) {
    await message.delete().catch(() => null);
    await MemberProfileModel.findOneAndUpdate(
      { guildId: message.guild.id, userId: message.author.id },
      { $inc: { warns: 1 }, $setOnInsert: { username: message.author.username } },
      { upsert: true, new: true }
    );

    await recordAction({
      guildId: message.guild.id,
      actorId: message.author.id,
      actorName: message.author.username,
      type: "security_link_blocked",
      channelId: message.channel.id
    });

    return { blocked: true, reason: "anti-link" };
  }

  if (currentCount >= security.antiSpamThreshold) {
    const member = message.member;

    if (member?.moderatable) {
      await member.timeout(security.autoMuteMinutes * 60 * 1000, "Anti Spam");
    }

    await MemberProfileModel.findOneAndUpdate(
      { guildId: message.guild.id, userId: message.author.id },
      { $inc: { warns: 1 }, $setOnInsert: { username: message.author.username } },
      { upsert: true, new: true }
    );

    await recordAction({
      guildId: message.guild.id,
      actorId: message.author.id,
      actorName: message.author.username,
      type: "security_spam_timeout",
      channelId: message.channel.id
    });

    return { blocked: true, reason: "anti-spam" };
  }

  return { blocked: false };
}

export async function inspectRaid(member: GuildMember) {
  const settings = await GuildSettingsModel.findOne({ guildId: member.guild.id });

  if (!settings?.modules.security) {
    return;
  }

  const security = settings.security || {
    antiRaidThreshold: 12,
    lockdownMode: false
  };

  const count = trackWindow(joinWindow, member.guild.id, 60_000);

  if (count < security.antiRaidThreshold || security.lockdownMode) {
    return;
  }

  settings.security!.lockdownMode = true;
  await settings.save();

  const everyoneRole = member.guild.roles.everyone;
  const channels = member.guild.channels.cache.filter((channel) => channel.isTextBased());

  await Promise.all(
    channels.map(async (channel) => {
      if ("permissionOverwrites" in channel) {
        await channel.permissionOverwrites.edit(everyoneRole, {
          SendMessages: false
        }).catch(() => null);
      }
    })
  );

  await recordAction({
    guildId: member.guild.id,
    actorId: member.id,
    actorName: member.user.username,
    type: "security_lockdown_enabled"
  });
}

export async function toggleLockdown(guildId: string, enabled: boolean) {
  await GuildSettingsModel.updateOne(
    { guildId },
    { $set: { "security.lockdownMode": enabled } }
  );
}
