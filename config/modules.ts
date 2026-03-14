export const moduleCatalog = [
  {
    key: "moderation",
    label: "الإشراف",
    summary: "إدارة الطرد والحظر والمهل والتحذيرات.",
    accent: "from-red-500/20 to-orange-500/20"
  },
  {
    key: "tickets",
    label: "التذاكر",
    summary: "إنشاء تذاكر خاصة مع سجل كامل وإغلاق آلي.",
    accent: "from-blue-500/20 to-cyan-500/20"
  },
  {
    key: "economy",
    label: "الاقتصاد",
    summary: "عملة داخلية ومكافآت يومية وأسبوعية ومتجر.",
    accent: "from-amber-500/20 to-yellow-500/20"
  },
  {
    key: "levels",
    label: "المستويات",
    summary: "XP لكل رسالة ولوحة متصدرين ورتب تلقائية.",
    accent: "from-fuchsia-500/20 to-pink-500/20"
  },
  {
    key: "aiAssistant",
    label: "المساعد الذكي",
    summary: "رد تلقائي بالعربية والإنجليزية داخل الخادم.",
    accent: "from-violet-500/20 to-sky-500/20"
  },
  {
    key: "aiEvents",
    label: "فعاليات الذكاء",
    summary: "اقتراح فعاليات تلقائية وإعلانها ومتابعة المشاركين.",
    accent: "from-emerald-500/20 to-teal-500/20"
  },
  {
    key: "giveaway",
    label: "السحوبات",
    summary: "إدارة Giveaway مع اختيار فائزين تلقائياً.",
    accent: "from-pink-500/20 to-rose-500/20"
  },
  {
    key: "security",
    label: "الحماية",
    summary: "Anti Raid وAnti Spam وAuto Mute وLockdown.",
    accent: "from-red-500/20 to-pink-500/20"
  },
  {
    key: "welcome",
    label: "الترحيب",
    summary: "رسائل وصور ترحيب تلقائية عند انضمام الأعضاء.",
    accent: "from-sky-500/20 to-indigo-500/20"
  },
  {
    key: "analytics",
    label: "التحليلات",
    summary: "Heatmap ورسوم بيانية وأكثر الأعضاء نشاطاً.",
    accent: "from-cyan-500/20 to-emerald-500/20"
  },
  {
    key: "store",
    label: "المتجر",
    summary: "بيع الرتب والألوان والصلاحيات والدخول الخاص.",
    accent: "from-orange-500/20 to-amber-500/20"
  }
] as const;

export type ModuleKey = (typeof moduleCatalog)[number]["key"];

export type ModuleState = Record<ModuleKey, boolean>;

export const defaultModules = moduleCatalog.reduce((accumulator, moduleItem) => {
  accumulator[moduleItem.key] = false;
  return accumulator;
}, {} as ModuleState);

export const teamRoles = ["Owner", "Admin", "Moderator", "Developer"] as const;

export type TeamRole = (typeof teamRoles)[number];

