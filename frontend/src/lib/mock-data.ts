import type { AnalyticsResponse, DashboardResponse, GuildCard, MemberRow, SecuritySettings, TeamMemberRow } from "./types";

export const mockGuilds: GuildCard[] = [
  {
    id: "demo-guild",
    name: "مجتمع النخبة",
    iconUrl: "",
    owner: true,
    admin: true,
    modules: {
      moderation: true,
      tickets: true,
      economy: true,
      levels: true,
      aiAssistant: true,
      aiEvents: false,
      giveaway: true,
      security: true,
      welcome: true,
      analytics: true,
      store: true
    },
    stats: {
      memberCount: 1842,
      onlineCount: 312,
      channelCount: 48,
      roleCount: 27
    }
  }
];

export const mockDashboard: DashboardResponse = {
  guild: {
    id: "demo-guild",
    name: "مجتمع النخبة",
    iconUrl: "",
    stats: {
      memberCount: 1842,
      onlineCount: 312,
      channelCount: 48,
      roleCount: 27
    }
  },
  modules: mockGuilds[0].modules,
  recentLogs: [
    { id: "1", type: "ticket_opened", actorName: "Ahmed", targetName: "Ticket #204", createdAt: new Date().toISOString() },
    { id: "2", type: "security_spam_timeout", actorName: "Spammer", targetName: "", createdAt: new Date().toISOString() },
    { id: "3", type: "giveaway_created", actorName: "Owner", targetName: "Nitro", createdAt: new Date().toISOString() }
  ],
  topMembers: [
    { id: "1", username: "Noor", coins: 2500, xp: 5400, level: 11, messageCount: 842 },
    { id: "2", username: "Sultan", coins: 2120, xp: 4700, level: 10, messageCount: 790 },
    { id: "3", username: "Rama", coins: 1980, xp: 4230, level: 9, messageCount: 742 }
  ],
  snapshots: Array.from({ length: 7 }).map((_, index) => ({
    dateKey: `2026-03-0${index + 7}`,
    messageCount: 260 + index * 42,
    activeUsers: 80 + index * 8,
    topChannelId: "general",
    topChannelName: "العام",
    topMemberId: "1",
    topMemberName: "Noor",
    hourlyActivity: Array.from({ length: 24 }).map((__, hour) => (hour >= 16 && hour <= 23 ? 8 + hour : 2 + (hour % 4)))
  })),
  teamCount: 4,
  storeItems: [
    { _id: "1", name: "رتبة VIP", description: "مزايا خاصة", type: "role", price: 1500, roleId: "vip", colorHex: "", permissionBitfield: "", channelId: "", active: true },
    { _id: "2", name: "لون ذهبي", description: "لون حصري", type: "color", price: 700, roleId: "", colorHex: "#fbbf24", permissionBitfield: "", channelId: "", active: true }
  ],
  activeTickets: 7,
  activeGiveaways: 2
};

export const mockMembers: MemberRow[] = Array.from({ length: 8 }).map((_, index) => ({
  id: `${index + 1}`,
  username: `عضو ${index + 1}`,
  avatarUrl: "",
  roles: ["role-1", "role-2"],
  mutedUntil: null,
  stats: {
    coins: 700 + index * 100,
    level: 2 + index,
    messageCount: 130 + index * 17,
    warns: index % 3
  }
}));

export const mockAnalytics: AnalyticsResponse = {
  heatmap: mockDashboard.snapshots.map((snapshot) => ({
    date: snapshot.dateKey,
    values: snapshot.hourlyActivity
  })),
  dailyMessages: mockDashboard.snapshots.map((snapshot) => ({
    date: snapshot.dateKey,
    messages: snapshot.messageCount,
    activeUsers: snapshot.activeUsers
  })),
  topChannels: [
    { id: "general", name: "العام", count: 2200 },
    { id: "support", name: "الدعم", count: 980 },
    { id: "games", name: "الألعاب", count: 870 }
  ],
  topMembers: mockDashboard.topMembers.map((member) => ({
    id: member.id,
    username: member.username,
    count: member.messageCount,
    level: member.level,
    coins: member.coins
  }))
};

export const mockTeam: TeamMemberRow[] = [
  { _id: "1", userId: "owner", username: "مالك السيرفر", avatarUrl: "", role: "Owner", invitedBy: "" },
  { _id: "2", userId: "admin", username: "مدير المجتمع", avatarUrl: "", role: "Admin", invitedBy: "owner" },
  { _id: "3", userId: "mod", username: "مشرف التذاكر", avatarUrl: "", role: "Moderator", invitedBy: "owner" }
];

export const mockSecurity: SecuritySettings = {
  antiRaidThreshold: 12,
  antiSpamThreshold: 6,
  antiLinkEnabled: true,
  warnLimit: 3,
  autoMuteMinutes: 15,
  lockdownMode: false,
  logsChannelId: ""
};

