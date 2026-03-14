import mongoose, { Schema, type InferSchemaType, type HydratedDocument } from "mongoose";

const AnalyticsSnapshotSchema = new Schema(
  {
    guildId: { type: String, required: true, index: true },
    dateKey: { type: String, required: true },
    messageCount: { type: Number, default: 0 },
    activeUsers: { type: Number, default: 0 },
    topChannelId: { type: String, default: "" },
    topChannelName: { type: String, default: "" },
    topMemberId: { type: String, default: "" },
    topMemberName: { type: String, default: "" },
    hourlyActivity: {
      type: [Number],
      default: () => new Array<number>(24).fill(0)
    }
  },
  { timestamps: true }
);

AnalyticsSnapshotSchema.index({ guildId: 1, dateKey: 1 }, { unique: true });

export type AnalyticsSnapshot = InferSchemaType<typeof AnalyticsSnapshotSchema>;
export type AnalyticsSnapshotDocument = HydratedDocument<AnalyticsSnapshot>;

export const AnalyticsSnapshotModel =
  (mongoose.models.AnalyticsSnapshot as mongoose.Model<AnalyticsSnapshot>) ||
  mongoose.model<AnalyticsSnapshot>("AnalyticsSnapshot", AnalyticsSnapshotSchema);
