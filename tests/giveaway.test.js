import test from "node:test";
import assert from "node:assert/strict";

import {
  buildSummary,
  createHistoryEntry,
  drawWinners,
  normalizeParticipants,
  parseParticipantsFile
} from "../src/giveaway.js";

test("removes blank lines and duplicate names when dedupe is enabled", () => {
  const participants = normalizeParticipants("Аня\n\nаня\nМиша\n  Миша  \nОля", { dedupe: true });

  assert.deepEqual(participants, ["Аня", "Миша", "Оля"]);
});

test("keeps duplicates when dedupe is disabled", () => {
  const participants = normalizeParticipants("Аня\nаня\nАня", { dedupe: false });

  assert.deepEqual(participants, ["Аня", "аня", "Аня"]);
});

test("draws distinct winners from the participant pool", () => {
  const winners = drawWinners(["Аня", "Миша", "Оля"], 2, () => 0);

  assert.deepEqual(winners, ["Аня", "Миша"]);
});

test("parses txt and csv style participant files", () => {
  const participants = parseParticipantsFile('Аня,Миша\n"Оля";Игорь');

  assert.deepEqual(participants, ["Аня", "Миша", "Оля", "Игорь"]);
});

test("builds a readable giveaway summary", () => {
  const summary = buildSummary({
    conversationName: "Чат отдела",
    prizeName: "Фирменная кружка",
    winners: ["Аня", "Оля"]
  });

  assert.equal(summary, 'Розыгрыш в беседе "Чат отдела". Приз: Фирменная кружка. Победители: Аня, Оля.');
});

test("creates a history entry with normalized labels", () => {
  const entry = createHistoryEntry({
    conversationName: "",
    prizeName: "",
    winners: ["Аня"],
    createdAt: new Date("2026-03-12T10:15:00.000Z")
  });

  assert.equal(entry.conversationName, "Без названия");
  assert.equal(entry.prizeName, "Приз не указан");
  assert.equal(entry.createdAt, "2026-03-12T10:15:00.000Z");
});
