import {
  buildSummary,
  createHistoryEntry,
  drawWinners,
  normalizeParticipants,
  parseParticipantsFile
} from "./giveaway.js";

const form = document.querySelector("#giveaway-form");
const conversationNameInput = document.querySelector("#conversation-name");
const prizeNameInput = document.querySelector("#prize-name");
const participantsInput = document.querySelector("#participants");
const winnerCountInput = document.querySelector("#winner-count");
const dedupeInput = document.querySelector("#dedupe");
const participantsFileInput = document.querySelector("#participants-file");
const fillDemoButton = document.querySelector("#fill-demo");
const resetButton = document.querySelector("#reset-button");
const copyButton = document.querySelector("#copy-button");
const drawButton = document.querySelector("#draw-button");
const clearHistoryButton = document.querySelector("#clear-history");

const totalElement = document.querySelector("#participant-total");
const uniqueElement = document.querySelector("#participant-unique");
const targetElement = document.querySelector("#participant-target");

const resultStageElement = document.querySelector(".result-stage");
const spotlightElement = document.querySelector("#spotlight");
const statusElement = document.querySelector("#status");
const conversationResultElement = document.querySelector("#result-conversation");
const prizeResultElement = document.querySelector("#result-prize");
const winnerListElement = document.querySelector("#winner-list");
const historyListElement = document.querySelector("#history-list");

const demoParticipants = [
  "Аня",
  "Миша",
  "Катя",
  "Руслан",
  "Саша",
  "Оля",
  "Илья",
  "Надя",
  "Лера",
  "Тимур"
];

let currentSummary = "";
let rollingTimer = null;
let drawTimeout = null;
const historyStorageKey = "giveaway-history";
let historyEntries = loadHistory();

function getRawLines() {
  return participantsInput.value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function getNormalizedParticipants() {
  return normalizeParticipants(participantsInput.value, { dedupe: dedupeInput.checked });
}

function getWinnerCount() {
  return Number.parseInt(winnerCountInput.value, 10) || 1;
}

function updateStats() {
  const rawLines = getRawLines();
  const normalized = getNormalizedParticipants();
  const winnerCount = getWinnerCount();

  totalElement.textContent = String(rawLines.length);
  uniqueElement.textContent = String(normalized.length);
  targetElement.textContent = String(winnerCount);
}

function updateMeta() {
  conversationResultElement.textContent = conversationNameInput.value.trim() || "Не указана";
  prizeResultElement.textContent = prizeNameInput.value.trim() || "Не указан";
}

function renderWinners(winners) {
  winnerListElement.replaceChildren(
    ...winners.map((winner, index) => {
      const item = document.createElement("li");
      const title = document.createElement("strong");
      const meta = document.createElement("span");

      title.textContent = winner;
      meta.textContent = `Победитель #${index + 1}`;

      item.append(title, meta);
      return item;
    })
  );
}

function formatHistoryDate(isoString) {
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(isoString));
}

function loadHistory() {
  try {
    const rawValue = window.localStorage.getItem(historyStorageKey);
    const parsed = rawValue ? JSON.parse(rawValue) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory() {
  window.localStorage.setItem(historyStorageKey, JSON.stringify(historyEntries));
}

function renderHistory() {
  if (historyEntries.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "history-empty";
    emptyItem.textContent = "История пока пустая. Первый розыгрыш появится здесь.";
    historyListElement.replaceChildren(emptyItem);
    return;
  }

  historyListElement.replaceChildren(
    ...historyEntries.map((entry) => {
      const item = document.createElement("li");
      const title = document.createElement("strong");
      const meta = document.createElement("span");
      const time = document.createElement("time");

      title.textContent = `${entry.conversationName} • ${entry.prizeName}`;
      meta.textContent = `Победители: ${entry.winners.join(", ")}`;
      time.dateTime = entry.createdAt;
      time.textContent = formatHistoryDate(entry.createdAt);

      item.append(title, meta, time);
      return item;
    })
  );
}

function addHistoryEntry(entry) {
  historyEntries = [entry, ...historyEntries].slice(0, 12);
  saveHistory();
  renderHistory();
}

function stopRolling() {
  if (rollingTimer) {
    window.clearInterval(rollingTimer);
    rollingTimer = null;
  }

  if (drawTimeout) {
    window.clearTimeout(drawTimeout);
    drawTimeout = null;
  }

  spotlightElement.classList.remove("is-rolling");
  resultStageElement.classList.remove("is-celebrating");
  drawButton.disabled = false;
}

function startRolling(participants) {
  stopRolling();
  spotlightElement.classList.add("is-rolling");

  rollingTimer = window.setInterval(() => {
    const randomName = participants[Math.floor(Math.random() * participants.length)];
    spotlightElement.textContent = randomName;
  }, 90);
}

async function copySummary() {
  if (!currentSummary) {
    statusElement.textContent = "Сначала проведи розыгрыш, потом результат можно будет скопировать.";
    return;
  }

  try {
    await navigator.clipboard.writeText(currentSummary);
    statusElement.textContent = "Результат скопирован в буфер обмена.";
  } catch {
    statusElement.textContent = "Не удалось скопировать автоматически. Текст результата уже показан на странице.";
  }
}

async function handleFileImport(event) {
  const [file] = event.target.files || [];
  if (!file) {
    return;
  }

  try {
    const content = await file.text();
    const importedParticipants = parseParticipantsFile(content);
    participantsInput.value = importedParticipants.join("\n");
    updateStats();
    statusElement.textContent = `Импортировано участников: ${importedParticipants.length}.`;
  } catch {
    statusElement.textContent = "Не удалось прочитать файл с участниками.";
  } finally {
    participantsFileInput.value = "";
  }
}

function handleReset() {
  stopRolling();
  form.reset();
  dedupeInput.checked = true;
  winnerCountInput.value = "1";
  spotlightElement.textContent = "Ждём запуск розыгрыша";
  statusElement.textContent = "Добавь список участников и нажми «Запустить розыгрыш».";
  winnerListElement.replaceChildren();
  conversationResultElement.textContent = "Не указана";
  prizeResultElement.textContent = "Не указан";
  currentSummary = "";
  updateStats();
}

function handleDemoFill() {
  participantsInput.value = demoParticipants.join("\n");
  conversationNameInput.value = "Беседа участников";
  prizeNameInput.value = "Подарочный сертификат";
  winnerCountInput.value = "3";
  updateStats();
  updateMeta();
  statusElement.textContent = "Демо-данные заполнены. Можно запускать розыгрыш.";
}

function handleSubmit(event) {
  event.preventDefault();

  const participants = getNormalizedParticipants();
  const requestedWinners = getWinnerCount();

  updateMeta();

  if (participants.length < 2) {
    stopRolling();
    spotlightElement.textContent = "Нужно больше участников";
    statusElement.textContent = "Добавь хотя бы двух участников, чтобы провести розыгрыш.";
    winnerListElement.replaceChildren();
    currentSummary = "";
    return;
  }

  if (requestedWinners > participants.length) {
    stopRolling();
    spotlightElement.textContent = "Слишком много победителей";
    statusElement.textContent = "Количество победителей не может быть больше числа участников.";
    winnerListElement.replaceChildren();
    currentSummary = "";
    return;
  }

  startRolling(participants);
  drawButton.disabled = true;
  statusElement.textContent = "Случайный выбор идёт прямо сейчас...";
  winnerListElement.replaceChildren();

  drawTimeout = window.setTimeout(() => {
    stopRolling();

    const winners = drawWinners(participants, requestedWinners);
    spotlightElement.textContent = winners[0];
    resultStageElement.classList.add("is-celebrating");
    renderWinners(winners);

    currentSummary = buildSummary({
      conversationName: conversationNameInput.value,
      prizeName: prizeNameInput.value,
      winners
    });

    addHistoryEntry(
      createHistoryEntry({
        conversationName: conversationNameInput.value,
        prizeName: prizeNameInput.value,
        winners
      })
    );

    statusElement.textContent = currentSummary;
  }, 1800);
}

function handleClearHistory() {
  historyEntries = [];
  saveHistory();
  renderHistory();
  statusElement.textContent = "История розыгрышей очищена.";
}

[participantsInput, winnerCountInput, dedupeInput].forEach((element) => {
  element.addEventListener("input", updateStats);
  element.addEventListener("change", updateStats);
});

[conversationNameInput, prizeNameInput].forEach((element) => {
  element.addEventListener("input", updateMeta);
});

form.addEventListener("submit", handleSubmit);
fillDemoButton.addEventListener("click", handleDemoFill);
resetButton.addEventListener("click", handleReset);
copyButton.addEventListener("click", copySummary);
participantsFileInput.addEventListener("change", handleFileImport);
clearHistoryButton.addEventListener("click", handleClearHistory);

updateStats();
updateMeta();
renderHistory();
