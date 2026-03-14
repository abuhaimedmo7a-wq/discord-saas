import mongoose, { Schema, type InferSchemaType, type HydratedDocument } from "mongoose";
import {
  DEFAULT_ANALYTICS_RETENTION_DAYS,
  DEFAULT_AUTO_MUTE_MINUTES,
  DEFAULT_DAILY_REWARD,
  DEFAULT_RAID_THRESHOLD,
  DEFAULT_SPAM_THRESHOLD,
  DEFAULT_WEEKLY_REWARD,
  DEFAULT_CURRENCY_NAME
} from "../../config/constants";
import { defaultModules } from "../../config/modules";

const ModulesSchema = new Schema(
  {
    moderation: { type: Boolean, default: defaultModules.moderation },
    tickets: { type: Boolean, default: defaultModules.tickets },
    economy: { type: Boolean, default: defaultModules.economy },
    levels: { type: Boolean, default: defaultModules.levels },
    aiAssistant: { type: Boolean, default: defaultModules.aiAssistant },
    aiEvents: { type: Boolean, default: defaultModules.aiEvents },
    giveaway: { type: Boolean, default: defaultModules.giveaway },
    security: { type: Boolean, default: defaultModules.security },
    welcome: { type: Boolean, default: defaultModules.welcome },
    analytics: { type: Boolean, default: defaultModules.analytics },
    store: { type: Boolean, default: defaultModules.store }
  },
  { _id: false }
);

const GuildSettingsSchema = new Schema(
  {
    guildId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    iconUrl: { type: String, default: "" },
    modules: { type: ModulesSchema, default: () => ({ ...defaultModules }) },
    welcome: {
      channelId: { type: String, default: "" },
      messageTemplate: {
        type: String,
        default: "أهلاً {user} في {server}، نتمنى لك وقتاً رائعاً معنا."
      },
      imageBackground: { type: String, default: "" }
    },
    economy: {
      currencyName: { type: String, default: DEFAULT_CURRENCY_NAME },
      dailyReward: { type: Number, default: DEFAULT_DAILY_REWARD },
      weeklyReward: { type: Number, default: DEFAULT_WEEKLY_REWARD }
    },
    levels: {
      roleRewards: [
        {
          level: { type: Number, required: true },
          roleId: { type: String, required: true }
        }
      ]
    },
    security: {
      antiRaidThreshold: { type: Number, default: DEFAULT_RAID_THRESHOLD },
      antiSpamThreshold: { type: Number, default: DEFAULT_SPAM_THRESHOLD },
      antiLinkEnabled: { type: Boolean, default: true },
      warnLimit: { type: Number, default: 3 },
      autoMuteMinutes: { type: Number, default: DEFAULT_AUTO_MUTE_MINUTES },
      lockdownMode: { type: Boolean, default: false },
      logsChannelId: { type: String, default: "" }
    },
    analytics: {
      retentionDays: { type: Number, default: DEFAULT_ANALYTICS_RETENTION_DAYS }
    },
    ai: {
      autoReplyChannels: [{ type: String }],
      adminLogChannelId: { type: String, default: "" },
      preferredLanguage: { type: String, default: "ar" }
    },
    tickets: {
      panelChannelId: { type: String, default: "" },
      categoryId: { type: String, default: "" },
      supportRoleIds: [{ type: String }]
    },
    giveaway: {
      announcementChannelId: { type: String, default: "" }
    },
    store: {
      featuredItemIds: [{ type: Schema.Types.ObjectId, ref: "StoreItem" }]
    },
    stats: {
      memberCount: { type: Number, default: 0 },
      onlineCount: { type: Number, default: 0 },
      channelCount: { type: Number, default: 0 },
      roleCount: { type: Number, default: 0 }
    }
  },
  { timestamps: true }
);

export type GuildSettings = InferSchemaType<typeof GuildSettingsSchema>;
export type GuildSettingsDocument = HydratedDocument<GuildSettings>;

export const GuildSettingsModel =
  (mongoose.models.GuildSettings as mongoose.Model<GuildSettings>) ||
  mongoose.model<GuildSettings>("GuildSettings", GuildSettingsSchema);


