import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionFlagsBits,
  type ButtonInteraction,
  type ChatInputCommandInteraction,
  type GuildTextBasedChannel
} from "discord.js";
import { GuildSettingsModel } from "../../../database/models/GuildSettings";
import { TicketModel } from "../../../database/models/Ticket";
import { recordAction } from "./activity-service";

function buildCloseButton() {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("ticket:close")
      .setLabel("إغلاق التذكرة")
      .setStyle(ButtonStyle.Danger)
  );
}

async function resolveTicketChannel(
  interaction: ButtonInteraction | ChatInputCommandInteraction<"cached">
) {
  const settings = await GuildSettingsModel.findOne({ guildId: interaction.guildId! });
  const guild = interaction.guild;

  if (!guild) {
    throw new Error("Guild context is required.");
  }

  if (!settings?.modules.tickets) {
    throw new Error("نظام التذاكر غير مفعّل حالياً.");
  }

  const ticketsConfig = settings.tickets || {
    categoryId: "",
    supportRoleIds: []
  };
  const categoryId = ticketsConfig.categoryId || undefined;
  const supportRoleIds = ticketsConfig.supportRoleIds || [];

  const channel = await guild.channels.create({
    name: `ticket-${interaction.user.username}`.slice(0, 90),
    type: ChannelType.GuildText,
    parent: categoryId,
    permissionOverwrites: [
      {
        id: guild.roles.everyone.id,
        deny: [PermissionFlagsBits.ViewChannel]
      },
      {
        id: interaction.user.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory
        ]
      },
      ...supportRoleIds.map((roleId: string) => ({
        id: roleId,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory
        ]
      }))
    ]
  });

  await TicketModel.findOneAndUpdate(
    { guildId: interaction.guildId!, channelId: channel.id },
    {
      guildId: interaction.guildId!,
      channelId: channel.id,
      openerId: interaction.user.id,
      openerName: interaction.user.username,
      status: "open"
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await (channel as GuildTextBasedChannel).send({
    content: `مرحباً ${interaction.user}، تم فتح تذكرتك بنجاح. سيقوم الفريق بالرد عليك قريباً.`,
    components: [buildCloseButton()]
  });

  await recordAction({
    guildId: interaction.guildId!,
    actorId: interaction.user.id,
    actorName: interaction.user.username,
    type: "ticket_opened",
    channelId: channel.id
  });

  return channel;
}

export async function sendTicketPanel(interaction: ChatInputCommandInteraction<"cached">) {
  const settings = await GuildSettingsModel.findOneAndUpdate(
    { guildId: interaction.guildId! },
    { $set: { "tickets.panelChannelId": interaction.channelId } },
    { new: true }
  );

  if (!settings?.modules.tickets) {
    throw new Error("فعّل Module التذاكر أولاً من لوحة التحكم.");
  }

  await interaction.channel?.send({
    content: "اضغط على الزر التالي لفتح تذكرة دعم خاصة.",
    components: [
      new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId("ticket:open")
          .setLabel("فتح تذكرة")
          .setStyle(ButtonStyle.Primary)
      )
    ]
  });
}

export async function openTicketFromButton(interaction: ButtonInteraction) {
  const channel = await resolveTicketChannel(interaction);
  await interaction.reply({
    content: `تم إنشاء التذكرة: ${channel}`,
    ephemeral: true
  });
}

export async function closeTicketFromButton(interaction: ButtonInteraction) {
  const channel = interaction.channel;

  if (!channel?.isTextBased()) {
    return;
  }

  const messages = await channel.messages.fetch({ limit: 100 }).catch(() => null);
  const transcript = messages
    ? Array.from(messages.values())
        .reverse()
        .map((message) => `[${message.createdAt.toISOString()}] ${message.author.username}: ${message.content}`)
        .join("\n")
    : "";

  await TicketModel.findOneAndUpdate(
    { guildId: interaction.guildId!, channelId: channel.id },
    { status: "closed", transcript },
    { new: true }
  );

  await recordAction({
    guildId: interaction.guildId!,
    actorId: interaction.user.id,
    actorName: interaction.user.username,
    type: "ticket_closed",
    channelId: channel.id
  });

  await interaction.reply({
    content: "تم إغلاق التذكرة، سيتم حذف الروم بعد لحظات.",
    ephemeral: false
  });

  setTimeout(() => {
    channel.delete("Ticket closed from button").catch(() => null);
  }, 5_000);
}
