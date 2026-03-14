import mongoose, { Schema, type InferSchemaType, type HydratedDocument } from "mongoose";

const TicketSchema = new Schema(
  {
    guildId: { type: String, required: true, index: true },
    channelId: { type: String, required: true, unique: true },
    openerId: { type: String, required: true },
    openerName: { type: String, required: true },
    status: { type: String, enum: ["open", "closed"], default: "open" },
    claimedById: { type: String, default: "" },
    transcript: { type: String, default: "" }
  },
  { timestamps: true }
);

export type Ticket = InferSchemaType<typeof TicketSchema>;
export type TicketDocument = HydratedDocument<Ticket>;

export const TicketModel =
  (mongoose.models.Ticket as mongoose.Model<Ticket>) ||
  mongoose.model<Ticket>("Ticket", TicketSchema);
