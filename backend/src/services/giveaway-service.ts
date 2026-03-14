import { GiveawayModel } from "../../../database/models/Giveaway";

function sampleWinners(participants: string[], winnerCount: number) {
  const pool = [...participants];
  const winners: string[] = [];

  while (pool.length > 0 && winners.length < winnerCount) {
    const index = Math.floor(Math.random() * pool.length);
    winners.push(pool.splice(index, 1)[0]);
  }

  return winners;
}

export const giveawayService = {
  async list(guildId: string) {
    return GiveawayModel.find({ guildId }).sort({ createdAt: -1 }).lean();
  },

  async create(guildId: string, payload: { channelId: string; prize: string; winnerCount: number; endsAt: string }) {
    return GiveawayModel.create({
      guildId,
      channelId: payload.channelId,
      prize: payload.prize,
      winnerCount: payload.winnerCount,
      endsAt: new Date(payload.endsAt)
    });
  },

  async draw(giveawayId: string) {
    const giveaway = await GiveawayModel.findById(giveawayId);

    if (!giveaway) {
      throw Object.assign(new Error("السحب غير موجود."), { statusCode: 404 });
    }

    const winners = sampleWinners(giveaway.participants, giveaway.winnerCount);

    giveaway.status = "completed";
    giveaway.winners = winners;
    await giveaway.save();

    return giveaway.toObject();
  }
};

