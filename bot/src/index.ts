import {
  Client,
  EmbedBuilder,
  GatewayIntentBits,
  PermissionFlagsBits,
  type ButtonInteraction,
  type ChatInputCommandInteraction,
  type GuildMember,
  type Message,
  type TextChannel
} from "discord.js";
import { connectDatabase } from "../../database/connection";
import { GuildSettingsModel } from "../../database/models/GuildSettings";
import { env } from "./config";
import { registerCommands } from "./handlers/register-commands";
import { ensureGuildSettings, getGuildSettings } from "./services/module-service";
import { recordAction, recordMessageActivity } from "./services/activity-service";
import { claimReward, getBalance, getLeaderboard } from "./services/economy-service";
import { generateChatReply, parseAdminIntent, describeTopMember, generateEventPlan } from "./services/ai-service";
import { inspectMessageSecurity, inspectRaid, toggleLockdown } from "./services/security-service";
import { closeTicketFromButton, openTicketFromButton, sendTicketPanel } from "./services/ticket-service";
import { createGiveawayMessage, joinGiveaway, startAutomationLoops } from "./services/events-service";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

async function ensureGuildContext(guildId: string) {
  return getGuildSettings(guildId);
}

async function handleEconomyCommand(
  interaction: ChatInputCommandInteraction<"cached">,
  type: "daily" | "weekly"
) {
  const settings = await ensureGuildContext(interaction.guildId);

  if (!settings?.modules.economy) {
    await interaction.reply({ content: "نظام الاقتصاد غير مفعّل حالياً.", ephemeral: true });
    return;
  }

  try {
    const reward = await claimReward(interaction.guildId, interaction.user.id, interaction.user.username, type);
    await interaction.reply(
      `تم استلام ${reward.amount} ${reward.currencyName}. رصيدك الحالي: ${reward.balance}`
    );
  } catch (error) {
    await interaction.reply({
      content: error instanceof Error ? error.message : "تعذر تنفيذ الطلب.",
      ephemeral: true
    });
  }
}

async function handleAiAdmin(interaction: ChatInputCommandInteraction<"cached">) {
  const settings = await ensureGuildContext(interaction.guildId);

  if (!settings?.modules.aiAssistant) {
    await interaction.reply({ content: "AI Assistant غير مفعّل لهذا السيرفر.", ephemeral: true });
    return;
  }

  const prompt = interaction.options.getString("prompt", true);
  const parsed = await parseAdminIntent(prompt);

  if (parsed.intent === "inspect_activity") {
    await interaction.reply(await describeTopMember(interaction.guild));
    return;
  }

  if (parsed.intent === "delete_channel") {
    const channelName = String(parsed.targetChannelName || "").toLowerCase();
    const channel = interaction.guild.channels.cache.find((item) =>
      channelName ? item.name.toLowerCase().includes(channelName) : prompt.includes(item.name)
    );

    if (channel) {
      await channel.delete("AI admin assistant");
      await interaction.reply(`تم حذف الروم ${channel.name} عبر AI Admin Assistant.`);
      return;
    }
  }

  if (["assign_role", "mute_member", "kick_member", "ban_member"].includes(parsed.intent)) {
    const roleName = String(parsed.targetRoleName || "").toLowerCase();
    const userName = String(parsed.targetUserName || "").toLowerCase();
    const member =
      interaction.guild.members.cache.find((item) =>
        userName
          ? item.user.username.toLowerCase().includes(userName) ||
            item.displayName.toLowerCase().includes(userName)
          : prompt.includes(item.user.username) || prompt.includes(item.displayName)
      ) || null;

    if (parsed.intent === "assign_role") {
      const role = interaction.guild.roles.cache.find((item) =>
        roleName ? item.name.toLowerCase().includes(roleName) : prompt.includes(item.name)
      );

      if (member && role) {
        await member.roles.add(role, "AI admin assistant");
        await interaction.reply(`تم إعطاء ${member.displayName} رتبة ${role.name}.`);
        return;
      }
    }

    if (member && parsed.intent === "mute_member" && member.moderatable) {
      const muteMinutes = settings.security?.autoMuteMinutes ?? 15;
      await member.timeout(muteMinutes * 60 * 1000, "AI admin assistant");
      await interaction.reply(`تم كتم ${member.displayName} مؤقتاً.`);
      return;
    }

    if (member && parsed.intent === "kick_member" && member.kickable) {
      await member.kick("AI admin assistant");
      await interaction.reply(`تم طرد ${member.displayName}.`);
      return;
    }

    if (member && parsed.intent === "ban_member" && member.bannable) {
      await member.ban({ reason: "AI admin assistant" });
      await interaction.reply(`تم حظر ${member.displayName}.`);
      return;
    }
  }

  await interaction.reply(parsed.answer || "تم تحليل الطلب، لكن تعذر تنفيذه تلقائياً.");
}

async function handleSlashCommand(interaction: ChatInputCommandInteraction<"cached">) {
  if (interaction.commandName === "daily") {
    await handleEconomyCommand(interaction, "daily");
    return;
  }

  if (interaction.commandName === "weekly") {
    await handleEconomyCommand(interaction, "weekly");
    return;
  }

  if (interaction.commandName === "balance") {
    const user = interaction.options.getUser("user") || interaction.user;
    const balance = await getBalance(interaction.guildId, user.id, user.username);
    await interaction.reply(`رصيد ${user.username}: ${balance}`);
    return;
  }

  if (interaction.commandName === "leaderboard") {
    const settings = await ensureGuildContext(interaction.guildId);

    if (!settings?.modules.economy) {
      await interaction.reply({ content: "نظام الاقتصاد غير مفعّل حالياً.", ephemeral: true });
      return;
    }

    const leaderboard = await getLeaderboard(interaction.guildId);
    const description = leaderboard
      .map((member, index) => `${index + 1}. ${member.username} - ${member.coins}`)
      .join("\n");

    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xf6ad55)
          .setTitle("قائمة المتصدرين")
          .setDescription(description || "لا توجد بيانات حتى الآن.")
      ]
    });
    return;
  }

  if (interaction.commandName === "ticket-panel") {
    try {
      await sendTicketPanel(interaction);
      await interaction.reply({ content: "تم نشر لوحة التذاكر.", ephemeral: true });
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "تعذر إرسال لوحة التذاكر.",
        ephemeral: true
      });
    }
    return;
  }

  if (interaction.commandName === "giveaway") {
    const settings = await ensureGuildContext(interaction.guildId);

    if (!settings?.modules.giveaway) {
      await interaction.reply({ content: "نظام السحوبات غير مفعّل حالياً.", ephemeral: true });
      return;
    }

    if (!interaction.channel || !interaction.channel.isTextBased()) {
      await interaction.reply({ content: "يجب تنفيذ الأمر داخل روم نصي.", ephemeral: true });
      return;
    }

    await createGiveawayMessage({
      channel: interaction.channel as TextChannel,
      guildId: interaction.guildId,
      prize: interaction.options.getString("prize", true),
      durationMinutes: interaction.options.getInteger("duration", true),
      winnerCount: interaction.options.getInteger("winners", true),
      authorId: interaction.user.id,
      authorName: interaction.user.username
    });

    await interaction.reply({ content: "تم إنشاء السحب.", ephemeral: true });
    return;
  }

  if (interaction.commandName === "ai-admin") {
    await handleAiAdmin(interaction);
    return;
  }

  if (interaction.commandName === "lockdown") {
    const enabled = interaction.options.getBoolean("enabled", true);
    await toggleLockdown(interaction.guildId, enabled);

    const everyone = interaction.guild.roles.everyone;
    const channels = interaction.guild.channels.cache.filter((item) => item.isTextBased());

    await Promise.all(
      channels.map(async (channel) => {
        if ("permissionOverwrites" in channel) {
          await channel.permissionOverwrites.edit(everyone, {
            SendMessages: enabled ? false : null
          }).catch(() => null);
        }
      })
    );

    await interaction.reply(enabled ? "تم تفعيل Lockdown." : "تم إيقاف Lockdown.");
    return;
  }

  if (interaction.commandName === "event-plan") {
    const settings = await ensureGuildContext(interaction.guildId);

    if (!settings?.modules.aiEvents) {
      await interaction.reply({ content: "AI Events غير مفعّل حالياً.", ephemeral: true });
      return;
    }

    const eventPlan = await generateEventPlan(interaction.guildId);
    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x4fd1c5)
          .setTitle(eventPlan.title || "فعالية ذكية")
          .setDescription(eventPlan.announcement || eventPlan.description || "لا يوجد وصف.")
          .addFields(
            { name: "المكافأة", value: eventPlan.reward || "Coins", inline: true },
            { name: "المدة", value: `${eventPlan.durationMinutes || 60} دقيقة`, inline: true }
          )
      ]
    });
  }
}

async function handleButton(interaction: ButtonInteraction) {
  if (interaction.customId === "ticket:open") {
    await openTicketFromButton(interaction);
    return;
  }

  if (interaction.customId === "ticket:close") {
    await closeTicketFromButton(interaction);
    return;
  }

  if (interaction.customId.startsWith("giveaway:join:")) {
    try {
      await joinGiveaway(interaction.customId.split(":")[2], interaction.user.id);
      await interaction.reply({ content: "تم تسجيل مشاركتك في السحب.", ephemeral: true });
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "تعذر التسجيل في السحب.",
        ephemeral: true
      });
    }
  }
}

async function handleMessage(message: Message) {
  if (!message.inGuild() || message.author.bot) {
    return;
  }

  const settings = await ensureGuildContext(message.guild.id);

  if (!settings) {
    return;
  }

  const securityResult = await inspectMessageSecurity(message as Message<true>);

  if (securityResult.blocked) {
    return;
  }

  const activity = await recordMessageActivity({
    guildId: message.guild.id,
    channelId: message.channel.id,
    channelName: "name" in message.channel ? message.channel.name : "unknown",
    userId: message.author.id,
    username: message.author.username,
    avatarUrl: message.author.displayAvatarURL(),
    economyEnabled: settings.modules.economy,
    levelsEnabled: settings.modules.levels
  });

  if (settings.modules.levels && activity.leveledUp) {
    await message.reply(`مبروك، وصلت إلى المستوى ${activity.member.level}.`);
  }

  if (
    settings.modules.aiAssistant &&
    (message.mentions.has(client.user!.id) ||
      settings.ai?.autoReplyChannels?.includes(message.channel.id))
  ) {
    const reply = await generateChatReply(message.content);
    await message.reply(reply.slice(0, 1800));
  }
}

async function handleGuildMemberAdd(member: GuildMember) {
  await ensureGuildSettings({
    id: member.guild.id,
    name: member.guild.name,
    iconURL: member.guild.iconURL()
  });

  await inspectRaid(member);

  const settings = await getGuildSettings(member.guild.id);
  await GuildSettingsModel.updateOne(
    { guildId: member.guild.id },
    { $set: { "stats.memberCount": member.guild.memberCount } }
  );

  await recordAction({
    guildId: member.guild.id,
    actorId: member.id,
    actorName: member.user.username,
    type: "member_join"
  });

  if (!settings?.modules.welcome) {
    return;
  }

  const welcomeChannelId = settings.welcome?.channelId || member.guild.systemChannelId;

  if (!welcomeChannelId) {
    return;
  }

  const channel = await member.guild.channels.fetch(welcomeChannelId).catch(() => null);

  if (channel?.isTextBased()) {
    const message = (settings.welcome?.messageTemplate ||
      "أهلاً {user} في {server}، نتمنى لك وقتاً رائعاً معنا.")
      .replaceAll("{user}", `<@${member.id}>`)
      .replaceAll("{server}", member.guild.name);

    await channel.send({
      embeds: [
        new EmbedBuilder()
          .setColor(0x60a5fa)
          .setTitle("عضو جديد")
          .setDescription(message)
          .setThumbnail(member.user.displayAvatarURL())
      ]
    });
  }
}

client.once("ready", async () => {
  console.log(`Bot ready as ${client.user?.tag}`);
  client.user?.setActivity(env.BOT_STATUS_TEXT);
  await registerCommands(client);
  startAutomationLoops(client);

  for (const guild of client.guilds.cache.values()) {
    await ensureGuildSettings({
      id: guild.id,
      name: guild.name,
      iconURL: guild.iconURL()
    });
  }
});

client.on("guildCreate", async (guild) => {
  await ensureGuildSettings({
    id: guild.id,
    name: guild.name,
    iconURL: guild.iconURL()
  });
});

client.on("guildMemberAdd", (member) => {
  handleGuildMemberAdd(member).catch((error) => console.error("guildMemberAdd", error));
});

client.on("messageCreate", (message) => {
  handleMessage(message).catch((error) => console.error("messageCreate", error));
});

client.on("interactionCreate", async (interaction) => {
  try {
    if (interaction.isChatInputCommand() && interaction.inCachedGuild()) {
      await handleSlashCommand(interaction);
    }

    if (interaction.isButton()) {
      await handleButton(interaction);
    }
  } catch (error) {
    console.error("interactionCreate", error);

    if (interaction.isRepliable()) {
      const content = error instanceof Error ? error.message : "حدث خطأ أثناء تنفيذ الأمر.";

      if (interaction.deferred || interaction.replied) {
        await interaction.followUp({ content, ephemeral: true }).catch(() => null);
      } else {
        await interaction.reply({ content, ephemeral: true }).catch(() => null);
      }
    }
  }
});

async function main() {
  await connectDatabase(env.MONGODB_URI);
  await client.login(env.DISCORD_BOT_TOKEN);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
