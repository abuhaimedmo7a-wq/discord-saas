export function calculateLevel(totalXp: number) {
  return Math.max(1, Math.floor(Math.sqrt(totalXp / 90)) + 1);
}

export function randomXpGain() {
  return 8 + Math.floor(Math.random() * 11);
}

