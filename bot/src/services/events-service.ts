import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  type Client,
  type TextChannel
} from "discord.js";
import { GuildSettingsModel } from "../../../database/models/GuildSettings";
import { GiveawayModel } from "../../../database/models/Giveaway";
import { ActivityLogModel } from "../../../database/models/ActivityLog";
import { generateEventPlan } from "./ai-service";
import { recordAction } from "./activity-service";

function getAnnouncementChannelId(settings: any) {
  return settings?.giveaway.announcementChannelId || settings?.tickets.panelChannelId || settings?.welcome.channelId;
}

export async function processExpiredGiveaways(client: Client) {
  const giveaways = await GiveawayModel.find({
    status: "active",
    endsAt: { $lte: new Date() }
  });

  for (const giveaway of giveaways) {
    const winners = [...giveaway.participants]
      .sort(() => Math.random() - 0.5)
      .slice(0, giveaway.winnerCount);

    giveaway.status = "completed";
    giveaway.winners = winners;
    await giveaway.save();

    const channel = await client.channels.fetch(giveaway.channelId).catch(() => null);

    if (channel && "send" in channel) {
      await channel.send(
        winners.length > 0
          ? `انتهى السحب على **${giveaway.prize}**. الفائزون: ${winners.map((id) => `<@${id}>`).join(", ")}`
          : `انتهى السحب على **${giveaway.prize}** بدون مشاركين كافيين.`
      );
    }
  }
}

export async function processAiEvents(client: Client) {
  const guildSettings = await GuildSettingsModel.find({ "modules.aiEvents": true });

  for (const settings of guildSettings) {
    const lastEventLog = await ActivityLogModel.findOne({
      guildId: settings.guildId,
      type: "ai_event_announced"
    }).sort({ createdAt: -1 });

    if (lastEventLog && Date.now() - lastEventLog.createdAt.getTime() < 6 * 60 * 60 * 1000) {
      continue;
    }

    const guild = client.guilds.cache.get(settings.guildId);

    if (!guild) {
      continue;
    }

    const eventPlan = await generateEventPlan(settings.guildId);
    const preferredChannelId = getAnnouncementChannelId(settings);
    const channel =
      (preferredChannelId ? guild.channels.cache.get(preferredChannelId) : null) ||
      guild.channels.cache.find((item) => item.isTextBased());

    if (!channel || !("send" in channel)) {
      continue;
    }

    await channel.send({
      embeds: [
        new EmbedBuilder()
          .setColor(0x4fd1c5)
          .setTitle(eventPlan.title || "فعالية ذكية جديدة")
          .setDescription(eventPlan.announcement || eventPlan.description || "تم إنشاء فعالية تلقائية.")
          .addFields(
            { name: "المكافأة", value: eventPlan.reward || "Coins", inline: true },
            { name: "المدة", value: `${eventPlan.durationMinutes || 60} دقيقة`, inline: true }
          )
      ]
    });

    await recordAction({
      guildId: settings.guildId,
      actorId: "system",
      actorName: "AI Events",
      type: "ai_event_announced",
      metadata: eventPlan
    });
  }
}

export function startAutomationLoops(client: Client) {
  setInterval(() => {
    processExpiredGiveaways(client).catch((error) => console.error("giveaway loop", error));
  }, 60_000);

  setInterval(() => {
    processAiEvents(client).catch((error) => console.error("ai events loop", error));
  }, 30 * 60_000);
}

export async function createGiveawayMessage(input: {
  channel: TextChannel;
  guildId: string;
  prize: string;
  durationMinutes: number;
  winnerCount: number;
  authorId: string;
  authorName: string;
}) {
  const giveaway = await GiveawayModel.create({
    guildId: input.guildId,
    channelId: input.channel.id,
    prize: input.prize,
    winnerCount: input.winnerCount,
    endsAt: new Date(Date.now() + input.durationMinutes * 60 * 1000)
  });

  const message = await input.channel.send({
    embeds: [
      new EmbedBuilder()
        .setColor(0xf6ad55)
        .setTitle(`Giveaway: ${input.prize}`)
        .setDescription(
          `اضغط على الزر للمشاركة.\nالمدة: ${input.durationMinutes} دقيقة\nعدد الفائزين: ${input.winnerCount}`
        )
    ],
    components: [
      new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId(`giveaway:join:${giveaway.id}`)
          .setLabel("المشاركة")
          .setStyle(ButtonStyle.Success)
      )
    ]
  });

  giveaway.messageId = message.id;
  await giveaway.save();

  await recordAction({
    guildId: input.guildId,
    actorId: input.authorId,
    actorName: input.authorName,
    type: "giveaway_created",
    channelId: input.channel.id,
    metadata: { prize: input.prize, winnerCount: input.winnerCount }
  });
}

export async function joinGiveaway(giveawayId: string, userId: string) {
  const giveaway = await GiveawayModel.findById(giveawayId);

  if (!giveaway || giveaway.status !== "active") {
    throw new Error("هذا السحب غير متاح حالياً.");
  }

  if (!giveaway.participants.includes(userId)) {
    giveaway.participants.push(userId);
    await giveaway.save();
  }
}
