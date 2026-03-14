import mongoose, { Schema, type InferSchemaType, type HydratedDocument } from "mongoose";

const RewardClaimsSchema = new Schema(
  {
    dailyAt: { type: Date },
    weeklyAt: { type: Date }
  },
  { _id: false }
);

const MemberProfileSchema = new Schema(
  {
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    username: { type: String, required: true },
    avatarUrl: { type: String, default: "" },
    roleIds: [{ type: String }],
    coins: { type: Number, default: 0 },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    messageCount: { type: Number, default: 0 },
    warns: { type: Number, default: 0 },
    mutedUntil: { type: Date },
    rewardClaims: { type: RewardClaimsSchema, default: () => ({}) },
    lastSeenAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

MemberProfileSchema.index({ guildId: 1, userId: 1 }, { unique: true });

export type MemberProfile = InferSchemaType<typeof MemberProfileSchema>;
export type MemberProfileDocument = HydratedDocument<MemberProfile>;

export const MemberProfileModel =
  (mongoose.models.MemberProfile as mongoose.Model<MemberProfile>) ||
  mongoose.model<MemberProfile>("MemberProfile", MemberProfileSchema);
