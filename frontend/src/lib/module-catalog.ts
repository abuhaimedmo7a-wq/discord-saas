export const moduleCatalog = [
  { key: "moderation", label: "الإشراف", summary: "حظر وكتم وطرد وتحذيرات." },
  { key: "tickets", label: "التذاكر", summary: "فتح وإغلاق التذاكر وسجلها." },
  { key: "economy", label: "الاقتصاد", summary: "عملة ومكافآت ومتجر ولوحة متصدرين." },
  { key: "levels", label: "المستويات", summary: "XP ورسائل ومستويات ورتب تلقائية." },
  { key: "aiAssistant", label: "المساعد الذكي", summary: "رد ذكي بالعربية والإنجليزية." },
  { key: "aiEvents", label: "فعاليات الذكاء", summary: "فعاليات ذكية وإعلانات تلقائية." },
  { key: "giveaway", label: "السحوبات", summary: "إدارة Giveaways والفائزين." },
  { key: "security", label: "الحماية", summary: "Anti Raid وAnti Spam وLockdown." },
  { key: "welcome", label: "الترحيب", summary: "رسائل وصور ترحيب آلية." },
  { key: "analytics", label: "التحليلات", summary: "Heatmap ورسوم النشاط اليومية." },
  { key: "store", label: "المتجر", summary: "بيع الرتب والألوان والصلاحيات." }
] as const;

export type ModuleKey = (typeof moduleCatalog)[number]["key"];
export type ModuleState = Record<ModuleKey, boolean>;

