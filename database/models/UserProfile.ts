import mongoose, { Schema, type InferSchemaType, type HydratedDocument } from "mongoose";

const GuildSummarySchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    icon: { type: String, default: "" },
    permissions: { type: String, required: true },
    owner: { type: Boolean, default: false },
    admin: { type: Boolean, default: false }
  },
  { _id: false }
);

const UserProfileSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    username: { type: String, required: true },
    globalName: { type: String, default: "" },
    avatarUrl: { type: String, default: "" },
    discordAccessToken: { type: String, default: "" },
    discordRefreshToken: { type: String, default: "" },
    guilds: { type: [GuildSummarySchema], default: [] }
  },
  { timestamps: true }
);

export type UserProfile = InferSchemaType<typeof UserProfileSchema>;
export type UserProfileDocument = HydratedDocument<UserProfile>;

export const UserProfileModel =
  (mongoose.models.UserProfile as mongoose.Model<UserProfile>) ||
  mongoose.model<UserProfile>("UserProfile", UserProfileSchema);
