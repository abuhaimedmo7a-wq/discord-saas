import { GuildSettingsModel } from "../../../database/models/GuildSettings";
import { MemberProfileModel } from "../../../database/models/MemberProfile";

function sameDay(left?: Date | null, right = new Date()) {
  return !!left && left.toISOString().slice(0, 10) === right.toISOString().slice(0, 10);
}

function sameWeek(left?: Date | null, right = new Date()) {
  if (!left) {
    return false;
  }

  const start = (value: Date) => {
    const copy = new Date(value);
    const weekday = copy.getDay() || 7;
    copy.setDate(copy.getDate() - weekday + 1);
    copy.setHours(0, 0, 0, 0);
    return copy.toISOString().slice(0, 10);
  };

  return start(left) === start(right);
}

async function getOrCreateMember(guildId: string, userId: string, username: string) {
  return (
    (await MemberProfileModel.findOne({ guildId, userId })) ||
    (await MemberProfileModel.create({ guildId, userId, username }))
  );
}

export async function claimReward(guildId: string, userId: string, username: string, type: "daily" | "weekly") {
  const settings = await GuildSettingsModel.findOne({ guildId });

  if (!settings) {
    throw new Error("تعذر العثور على إعدادات السيرفر.");
  }

  const economy = settings.economy || {
    dailyReward: 0,
    weeklyReward: 0,
    currencyName: "Coins"
  };

  const member = await getOrCreateMember(guildId, userId, username);
  const now = new Date();

  if (type === "daily" && sameDay(member.rewardClaims.dailyAt, now)) {
    throw new Error("تم استلام المكافأة اليومية بالفعل.");
  }

  if (type === "weekly" && sameWeek(member.rewardClaims.weeklyAt, now)) {
    throw new Error("تم استلام المكافأة الأسبوعية بالفعل.");
  }

  const amount = type === "daily" ? economy.dailyReward : economy.weeklyReward;
  member.coins += amount;

  if (type === "daily") {
    member.rewardClaims.dailyAt = now;
  } else {
    member.rewardClaims.weeklyAt = now;
  }

  await member.save();

  return {
    amount,
    balance: member.coins,
    currencyName: economy.currencyName
  };
}

export async function getBalance(guildId: string, userId: string, username: string) {
  const member = await getOrCreateMember(guildId, userId, username);
  return member.coins;
}

export async function getLeaderboard(guildId: string) {
  return MemberProfileModel.find({ guildId }).sort({ coins: -1 }).limit(10).lean();
}
