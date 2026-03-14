import mongoose, { Schema, type InferSchemaType, type HydratedDocument } from "mongoose";

const GiveawaySchema = new Schema(
  {
    guildId: { type: String, required: true, index: true },
    channelId: { type: String, required: true },
    messageId: { type: String, default: "" },
    prize: { type: String, required: true },
    winnerCount: { type: Number, default: 1 },
    endsAt: { type: Date, required: true },
    status: { type: String, enum: ["active", "completed"], default: "active" },
    participants: [{ type: String }],
    winners: [{ type: String }]
  },
  { timestamps: true }
);

export type Giveaway = InferSchemaType<typeof GiveawaySchema>;
export type GiveawayDocument = HydratedDocument<Giveaway>;

export const GiveawayModel =
  (mongoose.models.Giveaway as mongoose.Model<Giveaway>) ||
  mongoose.model<Giveaway>("Giveaway", GiveawaySchema);
