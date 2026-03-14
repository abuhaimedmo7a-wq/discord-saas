import OpenAI from "openai";
import { aiEventsPrompt, adminAssistantPrompt, chatAssistantPrompt } from "../../../ai/prompts";
import { analyticsService } from "./analytics-service";
import { env } from "../config/env";

const openai = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;

function extractJson(input: string) {
  try {
    return JSON.parse(input);
  } catch {
    const match = input.match(/\{[\s\S]*\}/);
    return match ? JSON.parse(match[0]) : null;
  }
}

function fallbackAdminIntent(prompt: string) {
  const normalized = prompt.toLowerCase();

  if (normalized.includes("رتبة") && normalized.includes("اعط")) {
    return {
      intent: "assign_role",
      reason: "تحليل افتراضي بدون OpenAI",
      targetUserName: "",
      targetChannelName: "",
      targetRoleName: "",
      answer: "تم فهم الطلب كإسناد رتبة، حدّد العضو والرتبة من اللوحة للتنفيذ."
    };
  }

  if (normalized.includes("احذف") && normalized.includes("روم")) {
    return {
      intent: "delete_channel",
      reason: "تحليل افتراضي بدون OpenAI",
      targetUserName: "",
      targetChannelName: "",
      targetRoleName: "",
      answer: "تم فهم الطلب كحذف روم."
    };
  }

  if (normalized.includes("أكثر عضو نشاط") || normalized.includes("most active")) {
    return {
      intent: "inspect_activity",
      reason: "تحليل افتراضي بدون OpenAI",
      targetUserName: "",
      targetChannelName: "",
      targetRoleName: "",
      answer: "سيتم جلب أكثر عضو نشاطاً من التحليلات الحالية."
    };
  }

  return {
    intent: "unknown",
    reason: "تعذر التحليل الافتراضي",
    targetUserName: "",
    targetChannelName: "",
    targetRoleName: "",
    answer: "تعذر فهم الطلب بدقة."
  };
}

export const aiService = {
  async chatAssistant(prompt: string) {
    if (!openai) {
      return {
        reply: "المساعد الذكي جاهز، لكن مفتاح OpenAI غير مضاف حالياً في ملف البيئة."
      };
    }

    const completion = await openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      messages: [
        { role: "system", content: chatAssistantPrompt },
        { role: "user", content: prompt }
      ],
      temperature: 0.6
    });

    return {
      reply: completion.choices[0]?.message.content || "تعذر توليد رد مناسب."
    };
  },

  async adminAssistant(prompt: string) {
    if (!openai) {
      return fallbackAdminIntent(prompt);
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

    return extractJson(completion.choices[0]?.message.content || "") || fallbackAdminIntent(prompt);
  },

  async planEvent(guildId: string) {
    const analytics = await analyticsService.getGuildAnalytics(guildId);

    if (!openai) {
      return {
        title: "تحدي النشاط المسائي",
        description: "فعالية دردشة ونقاط لأكثر الأعضاء تفاعلاً خلال الساعة القادمة.",
        reward: "250 Coins",
        durationMinutes: 60,
        announcement:
          analytics.topMembers[0]
            ? `فعالية جديدة تبدأ الآن. أكثر الأعضاء نشاطاً حالياً هو ${analytics.topMembers[0].username}.`
            : "فعالية جديدة تبدأ الآن. شاركوا للحصول على نقاط وعملة الخادم."
      };
    }

    const completion = await openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      messages: [
        { role: "system", content: aiEventsPrompt },
        { role: "user", content: JSON.stringify(analytics) }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7
    });

    return extractJson(completion.choices[0]?.message.content || "");
  }
};
