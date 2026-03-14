import mongoose, { Schema, type InferSchemaType, type HydratedDocument } from "mongoose";

const StoreItemSchema = new Schema(
  {
    guildId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    type: {
      type: String,
      enum: ["role", "color", "permission", "channel-access"],
      required: true
    },
    price: { type: Number, required: true },
    roleId: { type: String, default: "" },
    colorHex: { type: String, default: "" },
    permissionBitfield: { type: String, default: "" },
    channelId: { type: String, default: "" },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export type StoreItem = InferSchemaType<typeof StoreItemSchema>;
export type StoreItemDocument = HydratedDocument<StoreItem>;

export const StoreItemModel =
  (mongoose.models.StoreItem as mongoose.Model<StoreItem>) ||
  mongoose.model<StoreItem>("StoreItem", StoreItemSchema);
