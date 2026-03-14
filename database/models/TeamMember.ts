import mongoose, { Schema, type InferSchemaType, type HydratedDocument } from "mongoose";
import { teamRoles } from "../../config/modules";

const TeamMemberSchema = new Schema(
  {
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    username: { type: String, required: true },
    avatarUrl: { type: String, default: "" },
    role: { type: String, enum: teamRoles, default: "Moderator" },
    invitedBy: { type: String, default: "" }
  },
  { timestamps: true }
);

TeamMemberSchema.index({ guildId: 1, userId: 1 }, { unique: true });

export type TeamMember = InferSchemaType<typeof TeamMemberSchema>;
export type TeamMemberDocument = HydratedDocument<TeamMember>;

export const TeamMemberModel =
  (mongoose.models.TeamMember as mongoose.Model<TeamMember>) ||
  mongoose.model<TeamMember>("TeamMember", TeamMemberSchema);
