export function normalizeParticipants(rawText, { dedupe = true } = {}) {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (!dedupe) {
    return lines;
  }

  const seen = new Set();
  return lines.filter((name) => {
    const key = name.toLocaleLowerCase();
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

export function parseParticipantsFile(content) {
  return content
    .split(/\r?\n/)
    .flatMap((line) => line.split(/[;,]/))
    .map((value) => value.trim().replace(/^"|"$/g, ""))
    .filter(Boolean);
}

export function drawWinners(participants, winnerCount, random = Math.random) {
  const pool = [...participants];
  const total = Math.max(1, Math.min(winnerCount, pool.length));
  const winners = [];

  for (let index = 0; index < total; index += 1) {
    const nextIndex = Math.floor(random() * pool.length);
    winners.push(pool.splice(nextIndex, 1)[0]);
  }

  return winners;
}

export function buildSummary({ conversationName, prizeName, winners }) {
  const chat = conversationName?.trim() || "Без названия";
  const prize = prizeName?.trim() || "приз не указан";
  const names = winners.join(", ");

  return `Розыгрыш в беседе "${chat}". Приз: ${prize}. Победители: ${names}.`;
}

export function createHistoryEntry({ conversationName, prizeName, winners, createdAt = new Date() }) {
  return {
    id: `${createdAt.getTime()}-${winners.join("-")}`,
    conversationName: conversationName?.trim() || "Без названия",
    prizeName: prizeName?.trim() || "Приз не указан",
    winners,
    createdAt: createdAt.toISOString()
  };
}
