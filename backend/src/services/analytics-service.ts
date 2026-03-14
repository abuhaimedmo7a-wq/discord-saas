import { ActivityLogModel } from "../../../database/models/ActivityLog";
import { AnalyticsSnapshotModel } from "../../../database/models/AnalyticsSnapshot";
import { MemberProfileModel } from "../../../database/models/MemberProfile";

function getLastNDates(days: number) {
  return Array.from({ length: days }).map((_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (days - index - 1));
    return date.toISOString().slice(0, 10);
  });
}

export const analyticsService = {
  async getGuildAnalytics(guildId: string) {
    const dates = getLastNDates(14);
    const snapshots = await AnalyticsSnapshotModel.find({
      guildId,
      dateKey: { $in: dates }
    })
      .sort({ dateKey: 1 })
      .lean();

    const topChannels = await ActivityLogModel.aggregate([
      { $match: { guildId, type: "message" } },
      {
        $group: {
          _id: "$channelId",
          name: { $last: "$metadata.channelName" },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    const topMembers = await MemberProfileModel.find({ guildId })
      .sort({ messageCount: -1 })
      .limit(5)
      .lean();

    const heatmap = dates.map((dateKey) => {
      const snapshot = snapshots.find((item) => item.dateKey === dateKey);

      return {
        date: dateKey,
        values: snapshot?.hourlyActivity || new Array<number>(24).fill(0)
      };
    });

    const dailyMessages = dates.map((dateKey) => {
      const snapshot = snapshots.find((item) => item.dateKey === dateKey);

      return {
        date: dateKey,
        messages: snapshot?.messageCount || 0,
        activeUsers: snapshot?.activeUsers || 0
      };
    });

    return {
      heatmap,
      dailyMessages,
      topChannels: topChannels.map((channel) => ({
        id: channel._id,
        name: channel.name || "قناة غير معروفة",
        count: channel.count
      })),
      topMembers: topMembers.map((member) => ({
        id: member.userId,
        username: member.username,
        count: member.messageCount,
        level: member.level,
        coins: member.coins
      }))
    };
  }
};
