import { GuildSettingsModel } from "../../../database/models/GuildSettings";
import { defaultModules, type ModuleKey } from "../../../config/modules";

export async function ensureGuildSettings(guild: { id: string; name: string; iconURL?: string | null }) {
  return GuildSettingsModel.findOneAndUpdate(
    { guildId: guild.id },
    {
      $set: {
        name: guild.name,
        iconUrl: guild.iconURL || ""
      },
      $setOnInsert: {
        guildId: guild.id,
        modules: defaultModules
      }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

export async function getGuildSettings(guildId: string) {
  return GuildSettingsModel.findOne({ guildId });
}

export async function isModuleEnabled(guildId: string, moduleKey: ModuleKey) {
  const settings = await GuildSettingsModel.findOne({ guildId }).lean();
  return !!settings?.modules?.[moduleKey];
}
