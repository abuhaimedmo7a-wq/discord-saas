import { TicketModel } from "../../../database/models/Ticket";

export const ticketService = {
  async list(guildId: string) {
    return TicketModel.find({ guildId }).sort({ createdAt: -1 }).lean();
  },

  async close(guildId: string, channelId: string, transcript = "") {
    return TicketModel.findOneAndUpdate(
      { guildId, channelId },
      { status: "closed", transcript },
      { new: true }
    ).lean();
  }
};

