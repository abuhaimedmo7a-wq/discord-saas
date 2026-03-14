import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import type { Client } from "discord.js";

const commands = [
  new SlashCommandBuilder().setName("daily").setDescription("استلام المكافأة اليومية"),
  new SlashCommandBuilder().setName("weekly").setDescription("استلام المكافأة الأسبوعية"),
  new SlashCommandBuilder()
    .setName("balance")
    .setDescription("عرض رصيد العضو")
    .addUserOption((option) => option.setName("user").setDescription("العضو المستهدف").setRequired(false)),
  new SlashCommandBuilder().setName("leaderboard").setDescription("عرض قائمة أعلى الأعضاء رصيداً"),
  new SlashCommandBuilder()
    .setName("ticket-panel")
    .setDescription("إرسال لوحة فتح التذاكر")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder()
    .setName("giveaway")
    .setDescription("إنشاء سحب جديد")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption((option) => option.setName("prize").setDescription("الجائزة").setRequired(true))
    .addIntegerOption((option) => option.setName("duration").setDescription("المدة بالدقائق").setRequired(true))
    .addIntegerOption((option) => option.setName("winners").setDescription("عدد الفائزين").setRequired(true)),
  new SlashCommandBuilder()
    .setName("ai-admin")
    .setDescription("تنفيذ طلب إداري باللغة الطبيعية")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption((option) => option.setName("prompt").setDescription("الأمر الإداري").setRequired(true)),
  new SlashCommandBuilder()
    .setName("lockdown")
    .setDescription("تفعيل أو إيقاف Lockdown")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addBooleanOption((option) => option.setName("enabled").setDescription("تشغيل أو إيقاف").setRequired(true)),
  new SlashCommandBuilder()
    .setName("event-plan")
    .setDescription("إنشاء فعالية ذكية يدوياً")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
].map((command) => command.toJSON());

export async function registerCommands(client: Client) {
  if (!client.application) {
    return;
  }

  await client.application.commands.set(commands);
}

