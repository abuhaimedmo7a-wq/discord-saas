"use client";

import { mockAnalytics, mockDashboard, mockGuilds, mockMembers, mockSecurity, mockTeam } from "./mock-data";
import type { AnalyticsResponse, DashboardResponse, GuildCard, MemberRow, SecuritySettings, SessionUser, TeamMemberRow } from "./types";
import type { ModuleState } from "./module-catalog";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function request<T>(path: string, token?: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {})
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error((await response.json().catch(() => null))?.message || "API request failed");
  }

  return response.json() as Promise<T>;
}

export async function exchangeDiscordCode(code: string) {
  return request<{ token: string; user: SessionUser }>("/api/auth/discord/callback", undefined, {
    method: "POST",
    body: JSON.stringify({ code })
  });
}

export async function fetchMe(token: string) {
  try {
    const response = await request<{ user: SessionUser }>("/api/auth/me", token);
    return response.user;
  } catch {
    return null;
  }
}

export async function fetchGuilds(token: string): Promise<GuildCard[]> {
  try {
    const response = await request<{ guilds: GuildCard[] }>("/api/guilds", token);
    return response.guilds;
  } catch {
    return mockGuilds;
  }
}

export async function fetchDashboard(token: string, guildId: string): Promise<DashboardResponse> {
  try {
    return await request<DashboardResponse>(`/api/guilds/${guildId}/dashboard`, token);
  } catch {
    return mockDashboard;
  }
}

export async function fetchModules(token: string, guildId: string): Promise<ModuleState> {
  try {
    const response = await request<{ modules: ModuleState }>(`/api/guilds/${guildId}/modules`, token);
    return response.modules;
  } catch {
    return mockDashboard.modules;
  }
}

export async function updateModules(token: string, guildId: string, modules: Partial<ModuleState>) {
  const response = await request<{ modules: ModuleState }>(`/api/guilds/${guildId}/modules`, token, {
    method: "PATCH",
    body: JSON.stringify({ modules })
  });

  return response.modules;
}

export async function fetchMembers(token: string, guildId: string): Promise<MemberRow[]> {
  try {
    const response = await request<{ members: MemberRow[] }>(`/api/guilds/${guildId}/members`, token);
    return response.members;
  } catch {
    return mockMembers;
  }
}

export async function fetchRoles(token: string, guildId: string) {
  try {
    const response = await request<{ roles: Array<{ id: string; name: string; color: number; permissions: string; position: number }> }>(
      `/api/guilds/${guildId}/roles`,
      token
    );
    return response.roles;
  } catch {
    return [
      { id: "1", name: "Admin", color: 0xff6b6b, permissions: "8", position: 3 },
      { id: "2", name: "Moderator", color: 0x60a5fa, permissions: "32", position: 2 },
      { id: "3", name: "Member", color: 0x4ade80, permissions: "0", position: 1 }
    ];
  }
}

export async function fetchChannels(token: string, guildId: string) {
  try {
    const response = await request<{ channels: Array<{ id: string; name: string; type: number; parent_id?: string | null }> }>(
      `/api/guilds/${guildId}/channels`,
      token
    );
    return response.channels;
  } catch {
    return [
      { id: "1", name: "العام", type: 0, parent_id: null },
      { id: "2", name: "الدعم", type: 0, parent_id: null },
      { id: "3", name: "الإعلانات", type: 0, parent_id: null }
    ];
  }
}

export async function fetchAnalytics(token: string, guildId: string): Promise<AnalyticsResponse> {
  try {
    return await request<AnalyticsResponse>(`/api/guilds/${guildId}/analytics`, token);
  } catch {
    return mockAnalytics;
  }
}

export async function fetchEconomy(token: string, guildId: string) {
  try {
    return await request<{ currencyName: string; dailyReward: number; weeklyReward: number; leaderboard: DashboardResponse["topMembers"]; storeItems: DashboardResponse["storeItems"] }>(
      `/api/guilds/${guildId}/economy`,
      token
    );
  } catch {
    return {
      currencyName: "Coins",
      dailyReward: 120,
      weeklyReward: 700,
      leaderboard: mockDashboard.topMembers,
      storeItems: mockDashboard.storeItems
    };
  }
}

export async function fetchTeam(token: string, guildId: string): Promise<TeamMemberRow[]> {
  try {
    const response = await request<{ team: TeamMemberRow[] }>(`/api/guilds/${guildId}/team`, token);
    return response.team;
  } catch {
    return mockTeam;
  }
}

export async function fetchSecurity(token: string, guildId: string): Promise<SecuritySettings> {
  try {
    const response = await request<{ security: SecuritySettings }>(`/api/guilds/${guildId}/security`, token);
    return response.security;
  } catch {
    return mockSecurity;
  }
}

export async function fetchTickets(token: string, guildId: string) {
  try {
    const response = await request<{ tickets: Array<{ _id: string; channelId: string; openerName: string; status: string; createdAt: string }> }>(
      `/api/guilds/${guildId}/tickets`,
      token
    );
    return response.tickets;
  } catch {
    return [
      { _id: "1", channelId: "support-1", openerName: "عضو 1", status: "open", createdAt: new Date().toISOString() },
      { _id: "2", channelId: "support-2", openerName: "عضو 2", status: "closed", createdAt: new Date().toISOString() }
    ];
  }
}

export async function runAiChat(token: string, guildId: string, prompt: string) {
  return request<{ reply: string }>(`/api/guilds/${guildId}/ai/chat`, token, {
    method: "POST",
    body: JSON.stringify({ prompt })
  });
}

export async function runAiAdmin(token: string, guildId: string, prompt: string) {
  return request<{ intent: string; answer: string; analytics?: AnalyticsResponse }>(
    `/api/guilds/${guildId}/ai/admin`,
    token,
    {
      method: "POST",
      body: JSON.stringify({ prompt })
    }
  );
}

export async function runAiEvent(token: string, guildId: string) {
  return request<{ eventPlan: { title: string; description: string; reward: string; durationMinutes: number; announcement: string } }>(
    `/api/guilds/${guildId}/ai/events`,
    token,
    { method: "POST" }
  );
}
