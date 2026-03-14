import { GuildSettingsModel } from "../../../database/models/GuildSettings";
import { MemberProfileModel } from "../../../database/models/MemberProfile";
import { StoreItemModel } from "../../../database/models/StoreItem";

function isSameCalendarDay(left: Date, right: Date) {
  return left.toISOString().slice(0, 10) === right.toISOString().slice(0, 10);
}

function isSameCalendarWeek(left: Date, right: Date) {
  const weekStart = (date: Date) => {
    const clone = new Date(date);
    const weekday = clone.getDay() || 7;
    clone.setDate(clone.getDate() - weekday + 1);
    clone.setHours(0, 0, 0, 0);
    return clone.toISOString().slice(0, 10);
  };

  return weekStart(left) === weekStart(right);
}

export const economyService = {
  async getEconomyOverview(guildId: string) {
    const [settings, leaderboard, storeItems] = await Promise.all([
      GuildSettingsModel.findOne({ guildId }).lean(),
      MemberProfileModel.find({ guildId }).sort({ coins: -1 }).limit(10).lean(),
      StoreItemModel.find({ guildId, active: true }).sort({ price: 1 }).lean()
    ]);

    const economy = settings?.economy || {
      currencyName: "Coins",
      dailyReward: 0,
      weeklyReward: 0
    };

    return {
      currencyName: economy.currencyName,
      dailyReward: economy.dailyReward,
      weeklyReward: economy.weeklyReward,
      leaderboard: leaderboard.map((member) => ({
        userId: member.userId,
        username: member.username,
        coins: member.coins,
        level: member.level
      })),
      storeItems
    };
  },

  async claimReward(guildId: string, userId: string, username: string, type: "daily" | "weekly") {
    const settings = await GuildSettingsModel.findOne({ guildId }).lean();

    if (!settings) {
      throw Object.assign(new Error("تعذر العثور على إعدادات السيرفر."), { statusCode: 404 });
    }

    const economy = settings.economy || {
      currencyName: "Coins",
      dailyReward: 0,
      weeklyReward: 0
    };
    const rewardAmount = type === "daily" ? economy.dailyReward : economy.weeklyReward;
    const now = new Date();

    const member =
      (await MemberProfileModel.findOne({ guildId, userId })) ||
      (await MemberProfileModel.create({ guildId, userId, username }));

    const lastClaim = type === "daily" ? member.rewardClaims.dailyAt : member.rewardClaims.weeklyAt;
    const alreadyClaimed =
      !!lastClaim &&
      (type === "daily" ? isSameCalendarDay(lastClaim, now) : isSameCalendarWeek(lastClaim, now));

    if (alreadyClaimed) {
      throw Object.assign(new Error("تم استلام هذه المكافأة بالفعل."), { statusCode: 400 });
    }

    member.coins += rewardAmount;

    if (type === "daily") {
      member.rewardClaims.dailyAt = now;
    } else {
      member.rewardClaims.weeklyAt = now;
    }

    await member.save();

    return {
      rewardAmount,
      coins: member.coins
    };
  },

  async purchaseItem(guildId: string, userId: string, username: string, itemId: string) {
    const item = await StoreItemModel.findOne({ _id: itemId, guildId, active: true });

    if (!item) {
      throw Object.assign(new Error("العنصر المطلوب غير موجود."), { statusCode: 404 });
    }

    const member =
      (await MemberProfileModel.findOne({ guildId, userId })) ||
      (await MemberProfileModel.create({ guildId, userId, username }));

    if (member.coins < item.price) {
      throw Object.assign(new Error("رصيدك الحالي غير كافٍ لإتمام عملية الشراء."), {
        statusCode: 400
      });
    }

    member.coins -= item.price;
    await member.save();

    return {
      item,
      remainingCoins: member.coins
    };
  }
};
