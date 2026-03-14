import mongoose from "mongoose";
import { connectDatabase } from "../database/connection";
import { GuildSettingsModel } from "../database/models/GuildSettings";
import { MemberProfileModel } from "../database/models/MemberProfile";
import { TeamMemberModel } from "../database/models/TeamMember";
import { StoreItemModel } from "../database/models/StoreItem";

const connectionString =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/discord-saas";

async function run() {
  await connectDatabase(connectionString);

  await GuildSettingsModel.findOneAndUpdate(
    { guildId: "demo-guild" },
    {
      guildId: "demo-guild",
      name: "مجتمع النخبة",
      iconUrl: "",
      "modules.analytics": true,
      "modules.economy": true,
      "modules.levels": true,
      "modules.welcome": true,
      "stats.memberCount": 1842,
      "stats.channelCount": 48,
      "stats.roleCount": 27,
      "stats.onlineCount": 312
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await MemberProfileModel.deleteMany({ guildId: "demo-guild" });
  await TeamMemberModel.deleteMany({ guildId: "demo-guild" });
  await StoreItemModel.deleteMany({ guildId: "demo-guild" });

  await MemberProfileModel.insertMany(
    Array.from({ length: 10 }).map((_, index) => ({
      guildId: "demo-guild",
      userId: `member-${index + 1}`,
      username: `عضو ${index + 1}`,
      coins: 400 + index * 175,
      xp: 1100 + index * 520,
      level: 2 + index,
      messageCount: 85 + index * 23,
      warns: index % 2
    }))
  );

  await TeamMemberModel.insertMany([
    {
      guildId: "demo-guild",
      userId: "owner-1",
      username: "مالك السيرفر",
      role: "Owner"
    },
    {
      guildId: "demo-guild",
      userId: "dev-1",
      username: "مطوّر المنصة",
      role: "Developer"
    }
  ]);

  await StoreItemModel.insertMany([
    {
      guildId: "demo-guild",
      name: "رتبة VIP",
      description: "رتبة مميزة مع لون خاص.",
      type: "role",
      price: 1500,
      roleId: "vip-role"
    },
    {
      guildId: "demo-guild",
      name: "لون ناري",
      description: "لون خاص داخل قائمة الأعضاء.",
      type: "color",
      price: 800,
      colorHex: "#ff7849"
    }
  ]);

  await mongoose.disconnect();
  console.log("Demo seed completed.");
}

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
