import type { ModuleState } from "./module-catalog";

export type SessionUser = {
  userId?: string;
  id?: string;
  username: string;
  globalName?: string;
  avatarUrl: string;
  guilds?: GuildCard[];
};

export type GuildCard = {
  id: string;
  name: string;
  iconUrl: string;
  owner: boolean;
  admin: boolean;
  modules: ModuleState;
  stats: {
    memberCount: number;
    onlineCount: number;
    channelCount: number;
    roleCount: number;
  };
};

export type DashboardResponse = {
  guild: {
    id: string;
    name: string;
    iconUrl: string;
    stats: GuildCard["stats"];
  };
  modules: ModuleState;
  recentLogs: Array<{
    id: string;
    type: string;
    actorName: string;
    targetName?: string;
    createdAt: string;
  }>;
  topMembers: Array<{
    id: string;
    username: string;
    coins: number;
    xp: number;
    level: number;
    messageCount: number;
  }>;
  snapshots: Array<{
    dateKey: string;
    messageCount: number;
    activeUsers: number;
    topChannelId: string;
    topChannelName: string;
    topMemberId: string;
    topMemberName: string;
    hourlyActivity: number[];
  }>;
  teamCount: number;
  storeItems: StoreItem[];
  activeTickets: number;
  activeGiveaways: number;
};

export type MemberRow = {
  id: string;
  username: string;
  avatarUrl: string;
  roles: string[];
  mutedUntil: string | null;
  stats?: {
    coins: number;
    level: number;
    messageCount: number;
    warns: number;
  };
};

export type AnalyticsResponse = {
  heatmap: Array<{ date: string; values: number[] }>;
  dailyMessages: Array<{ date: string; messages: number; activeUsers: number }>;
  topChannels: Array<{ id: string; name: string; count: number }>;
  topMembers: Array<{ id: string; username: string; count: number; level: number; coins: number }>;
};

export type TeamMemberRow = {
  _id: string;
  userId: string;
  username: string;
  avatarUrl: string;
  role: "Owner" | "Admin" | "Moderator" | "Developer";
  invitedBy: string;
};

export type SecuritySettings = {
  antiRaidThreshold: number;
  antiSpamThreshold: number;
  antiLinkEnabled: boolean;
  warnLimit: number;
  autoMuteMinutes: number;
  lockdownMode: boolean;
  logsChannelId: string;
};

export type StoreItem = {
  _id: string;
  name: string;
  description: string;
  type: string;
  price: number;
  roleId: string;
  colorHex: string;
  permissionBitfield: string;
  channelId: string;
  active: boolean;
};
