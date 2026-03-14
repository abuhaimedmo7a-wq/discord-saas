import { TeamMemberModel } from "../../../database/models/TeamMember";
import { teamRoles, type TeamRole } from "../../../config/modules";

export const teamService = {
  async list(guildId: string) {
    return TeamMemberModel.find({ guildId }).sort({ createdAt: 1 }).lean();
  },

  async add(
    guildId: string,
    payload: { userId: string; username: string; avatarUrl?: string; role: TeamRole; invitedBy: string }
  ) {
    if (!teamRoles.includes(payload.role)) {
      throw Object.assign(new Error("الدور المختار غير صالح."), { statusCode: 400 });
    }

    return TeamMemberModel.findOneAndUpdate(
      { guildId, userId: payload.userId },
      {
        guildId,
        userId: payload.userId,
        username: payload.username,
        avatarUrl: payload.avatarUrl || "",
        role: payload.role,
        invitedBy: payload.invitedBy
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();
  },

  async remove(guildId: string, userId: string) {
    await TeamMemberModel.deleteOne({ guildId, userId });
  }
};

