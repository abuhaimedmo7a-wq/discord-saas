import mongoose, { Schema, type InferSchemaType, type HydratedDocument } from "mongoose";

const ActivityLogSchema = new Schema(
  {
    guildId: { type: String, required: true, index: true },
    actorId: { type: String, required: true },
    actorName: { type: String, required: true },
    type: { type: String, required: true, index: true },
    channelId: { type: String, default: "" },
    targetId: { type: String, default: "" },
    targetName: { type: String, default: "" },
    metadata: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

export type ActivityLog = InferSchemaType<typeof ActivityLogSchema>;
export type ActivityLogDocument = HydratedDocument<ActivityLog>;

export const ActivityLogModel =
  (mongoose.models.ActivityLog as mongoose.Model<ActivityLog>) ||
  mongoose.model<ActivityLog>("ActivityLog", ActivityLogSchema);
