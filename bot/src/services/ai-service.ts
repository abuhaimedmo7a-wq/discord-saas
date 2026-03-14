import OpenAI from "openai";
import type { Guild } from "discord.js";
import { aiEventsPrompt, adminAssistantPrompt, chatAssistantPrompt } from "../../../ai/prompts";
import { AnalyticsSnapshotModel } from "../../../database/models/AnalyticsSnapshot";
import { MemberProfileModel } from "../../../database/models/MemberProfile";
import { env } from "../config";

const openai = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;

function parseJson(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    return match ? JSON.parse(match[0]) : null;
  }
}

export async function generateChatReply(prompt: string) {
  if (!openai) {
    return "المساعد الذكي جاهز، لكن مفتاح OpenAI غير متوفر حالياً.";
  }

  const completion = await openai.chat.completions.create({
    model: env.OPENAI_MODEL,
    messages: [
      { role: "system", content: chatAssistantPrompt },
      { role: "user", content: prompt }
    ],
    temperature: 0.6
  });

  return completion.choices[0]?.message.content || "تعذر إنشاء رد مناسب.";
}

export async function parseAdminIntent(prompt: string) {
  if (!openai) {
    return {
      intent: prompt.includes("نشاط") ? "inspect_activity" : "unknown",
      answer: "تم استخدام المحلل الاحتياطي لعدم وجود مفتاح OpenAI."
    };
  }

  const completion = await openai.chat.completions.create({
    model: env.OPENAI_MODEL,
    messages: [
      { role: "system", content: adminAssistantPrompt },
      { role: "user", content: prompt }
    ],
    response_format: { type: "json_object" },
    temperature: 0.2
  });

  return parseJson(completion.choices[0]?.message.content || "") || { intent: "unknown" };
}

export async function generateEventPlan(guildId: string) {
  const recentSnapshots = await AnalyticsSnapshotModel.find({ guildId }).sort({ dateKey: -1 }).limit(5).lean();
  const topMembers = await MemberProfileModel.find({ guildId }).sort({ messageCount: -1 }).limit(3).lean();

  const context = {
    recentSnapshots,
    topMembers: topMembers.map((member) => ({
      username: member.username,
      messageCount: member.messageCount,
      level: member.level
    }))
  };

  if (!openai) {
    return {
      title: "سباق النشاط",
      description: "فعالية تنافسية لمدة ساعة لأكثر الأعضاء تفاعلاً.",
      reward: "250 Coins",
      durationMinutes: 60,
      announcement: "فعالية سباق النشاط بدأت الآن. شاركوا واربحوا عملة الخادم."
    };
  }

  const completion = await openai.chat.completions.create({
    model: env.OPENAI_MODEL,
    messages: [
      { role: "system", content: aiEventsPrompt },
      { role: "user", content: JSON.stringify(context) }
    ],
    response_format: { type: "json_object" },
    temperature: 0.7
  });

  return parseJson(completion.choices[0]?.message.content || "");
}

export async function describeTopMember(guild: Guild) {
  const member = await MemberProfileModel.findOne({ guildId: guild.id }).sort({ messageCount: -1 }).lean();
  return member ? `${member.username} هو الأكثر نشاطاً حالياً بعدد ${member.messageCount} رسالة.` : "لا توجد بيانات نشاط كافية بعد.";
}
