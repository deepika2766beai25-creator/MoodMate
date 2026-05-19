// ============================================================
//  MOODMATE — script.js
//  Chatbot: Google Gemini API (FREE)
//  Syllabus covered: ES6+, var/let/const, data types, operators,
//  control flow, functions, scope, closures, HOFs, destructuring,
//  JSON, DOM manipulation, event handling, BOM, async/promises
// ============================================================

"use strict";

// ─── 1. DATA & CONSTANTS (const — ES6+) ─────────────────────
const MOODS = ["Happy", "Sad", "Energetic", "Calm", "Stressed"];

const MOOD_EMOJIS = {
  Happy: "😊", Sad: "😔", Energetic: "⚡", Calm: "🌊", Stressed: "🌀"
};

const TONE_MESSAGES = {
  Happy:    { low: "A gentle happiness — savour this quiet joy.", mid: "Your happiness is blooming. Share it lightly.", high: "Overflowing joy! Let it inspire kindness." },
  Sad:      { low: "It's okay to feel a little down.", mid: "This sadness carries depth. You're not alone.", high: "Heavy heart. Take a pause and breathe." },
  Energetic:{ low: "A spark of energy is building.", mid: "Great momentum — channel it well!", high: "Boundless drive! Go make something happen." },
  Calm:     { low: "A whisper of calm washes over you.", mid: "You're grounded and present.", high: "Deep serenity — hold onto this feeling." },
  Stressed: { low: "Slight tension. Acknowledge it gently.", mid: "Stress is present. Try the breathing exercise.", high: "Take a deep breath — you've handled worse." }
};

const QUOTES = {
  Happy:    ["Joy is a form of resistance.", "Let your smile change the world."],
  Sad:      ["The night is darkest before dawn.", "Your heart knows the way."],
  Energetic:["Energy flows where attention goes.", "Rise and shine, the day is yours."],
  Calm:     ["Stillness speaks louder than noise.", "Breathe and simply be."],
  Stressed: ["You can't pour from an empty cup.", "Pause — you are enough."]
};

const AFFIRMATIONS = {
  Happy:    ["I radiate joy and gratitude.", "Happiness flows through me freely."],
  Sad:      ["This feeling will pass.", "I allow myself to rest and heal."],
  Energetic:["I am focused and unstoppable.", "Energy and purpose guide me."],
  Calm:     ["I am peaceful inside and out.", "Stillness is my strength."],
  Stressed: ["I release what I cannot control.", "I am allowed to slow down."]
};

const PLAYLISTS = {
  Happy:    [{ name: "Happy — Pharrell Williams", url: "https://www.youtube.com/watch?v=ZbZSe6N_BXs" }, { name: "Walking On Sunshine — Katrina", url: "https://www.youtube.com/watch?v=iPUmE-tne5U" }],
  Sad:      [{ name: "Fix You — Coldplay", url: "https://www.youtube.com/watch?v=k4V3Mo61fJM" }, { name: "Let It Be — The Beatles", url: "https://www.youtube.com/watch?v=QDYfEBY9NM4" }],
  Energetic:[{ name: "Uptown Funk — Bruno Mars", url: "https://www.youtube.com/watch?v=OPf0YbXqDm0" }, { name: "Can't Stop The Feeling — Timberlake", url: "https://www.youtube.com/watch?v=ru0K8uYEZWw" }],
  Calm:     [{ name: "Weightless — Marconi Union", url: "https://www.youtube.com/watch?v=UfcAVejslrU" }, { name: "River Flows In You — Yiruma", url: "https://www.youtube.com/watch?v=7maJOI3QMu0" }],
  Stressed: [{ name: "Breathe — Télépopmusik", url: "https://www.youtube.com/watch?v=5i0LylKQH2M" }, { name: "Sunset Lover — Petit Biscuit", url: "https://www.youtube.com/watch?v=6_uo0jS3dWs" }]
};

const CHATBOT_SYSTEM_PROMPT = `You are Moodly, a warm and empathetic AI mental wellness companion inside the MoodMate app.
Your role: listen actively, offer gentle support, suggest coping strategies, and encourage professional help when needed.
Keep responses concise (2-4 sentences), warm, and never clinical. Use a caring tone.
Never diagnose. If someone seems in crisis, gently suggest they speak to a professional or call a helpline.`;

// ─── 2. STATE (let — mutable) ────────────────────────────────
let currentMood      = null;
let timerInterval    = null;
let timerSeconds     = 25 * 60;
let timerRunning     = false;
let breathingActive  = false;
let breathingInterval= null;
let chatHistory      = [];      // Array — stores conversation turns

// ─── 3. DOM SELECTORS ────────────────────────────────────────
const $ = (id)  => document.getElementById(id);
const $$ = (sel) => document.querySelectorAll(sel);

const moodGrid         = $("moodGrid");
const intensitySlider  = $("intensitySlider");
const intensityValue   = $("intensityValue");
const resultPlaceholder= $("resultPlaceholder");
const resultContent    = $("resultContent");
const activeMoodBadge  = $("activeMoodBadge");
const smartMessage     = $("smartMessage");
const quoteMini        = $("quoteMini");
const affirmationDiv   = $("affirmation");
const playlistLinks    = $("playlistLinks");
const logMoodBtn       = $("logMoodBtn");
const journalInput     = $("journalInput");
const saveJournalBtn   = $("saveJournalBtn");
const journalList      = $("journalList");
const freqMood         = $("freqMood");
const totalMoods       = $("totalMoods");
const streakInfo       = $("streakInfo");
const dateInfo         = $("dateInfo");
const gratitudeInput   = $("gratitudeInput");
const saveGratitudeBtn = $("saveGratitudeBtn");
const gratitudesList   = $("gratitudesList");
const moodHistoryMini  = $("moodHistoryMini");
const breathingCircle  = $("breathingCircle");
const breathingText    = $("breathingText");
const breathingTimer   = $("breathingTimer");
const toggleBreathing  = $("toggleBreathing");
const focusBtn         = $("focusBtn");
const focusModal       = $("focusModal");
const closeFocusModal  = $("closeFocusModal");
const timerDisplay     = $("timerDisplay");
const timerStartPause  = $("timerStartPause");
const timerReset       = $("timerReset");
const darkModeToggle   = $("darkModeToggle");
const toast            = $("toast");
const hamburger        = $("hamburger");
const navLinks         = $("navLinks");
const totalLogsHero    = $("totalLogsHero");
const streakHero       = $("streakHero");
// Chatbot
const apiSetupBanner   = $("apiSetupBanner");
const showApiInputBtn  = $("showApiInputBtn");
const apiKeyForm       = $("apiKeyForm");
const apiKeyInput      = $("apiKeyInput");
const saveApiKeyBtn    = $("saveApiKeyBtn");
const chatMessages     = $("chatMessages");
const chatInput        = $("chatInput");
const sendChatBtn      = $("sendChatBtn");
const clearChatBtn     = $("clearChatBtn");
const chatStatus       = $("chatStatus");

// ─── 4. UTILITY FUNCTIONS ────────────────────────────────────

// Pure function — ternary operator chaining
function getIntensityLevel(val) {
  return val <= 3 ? "low" : val <= 7 ? "mid" : "high";
}

// Default parameter (ES6)
function showToast(message, duration = 3000) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), duration); // BOM: setTimeout
}

// Arrow function + template literal (ES6)
const formatDate = (timestamp) => {
  const d = new Date(timestamp); // BOM: Date
  return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
};

// ─── 5. LOCAL STORAGE HELPERS (JSON) ─────────────────────────

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value)); // JSON.stringify
  } catch (e) {
    console.error("Storage save failed:", e);
  }
}

function loadFromStorage(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback; // JSON.parse
  } catch (e) {
    console.warn("Storage load failed:", e);
    return fallback;
  }
}

// ─── 6. MOOD CARDS — DOM creation + Event Delegation ─────────

function buildMoodCards() {
  // for...of loop (ES6)
  for (const mood of MOODS) {
    const card = document.createElement("div");   // DOM: createElement
    card.className = "mood-card";
    card.dataset.mood = mood;
    card.innerHTML = `<span>${MOOD_EMOJIS[mood]}</span><h3>${mood}</h3>`; // DOM: innerHTML
    moodGrid.appendChild(card);                   // DOM: appendChild
  }

  // Event Delegation — one listener on parent
  moodGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".mood-card");
    if (!card) return;

    $$(".mood-card").forEach(c => c.classList.remove("active")); // HOF: forEach
    card.classList.add("active");
    currentMood = card.dataset.mood;

    resultPlaceholder.classList.add("hidden");
    resultContent.classList.remove("hidden");

    updateSmartResponse();
    updatePlaylist();

    logMoodBtn.style.opacity = "1";
    logMoodBtn.style.pointerEvents = "auto";
  });
}

// ─── 7. SMART RESPONSE ───────────────────────────────────────

function updateSmartResponse() {
  if (!currentMood) return;

  const intensity = parseInt(intensitySlider.value, 10);
  const level = getIntensityLevel(intensity);

  // Array destructuring + spread + sort (HOF)
  const [quote]       = [...QUOTES[currentMood]].sort(() => Math.random() - 0.5);
  const [affirmation] = [...AFFIRMATIONS[currentMood]].sort(() => Math.random() - 0.5);

  smartMessage.textContent    = TONE_MESSAGES[currentMood][level];
  quoteMini.textContent       = `✨ "${quote}"`;
  affirmationDiv.textContent  = `💚 ${affirmation}`;
  activeMoodBadge.textContent = `${MOOD_EMOJIS[currentMood]} ${currentMood} · ${intensity}/10`;
}

// ─── 8. PLAYLIST (HOF: map + sort) ───────────────────────────

function updatePlaylist() {
  if (!currentMood) return;

  const songs = [...PLAYLISTS[currentMood]]
    .sort(() => Math.random() - 0.5)       // HOF: sort
    .map(song =>                            // HOF: map
      `<a href="${song.url}" target="_blank" rel="noopener">🎧 ${song.name}</a>`
    )
    .join("");

  playlistLinks.innerHTML = songs;          // DOM: write innerHTML
}

// ─── 9. INTENSITY SLIDER ─────────────────────────────────────

intensitySlider.addEventListener("input", function () {
  intensityValue.textContent = this.value;  // DOM: write textContent
  if (currentMood) updateSmartResponse();
});

// ─── 10. LOG MOOD ─────────────────────────────────────────────

logMoodBtn.addEventListener("click", () => {
  if (!currentMood) return;

  const logs = loadFromStorage("moodLogs", []);

  // Object shorthand (ES6)
  const entry = {
    mood: currentMood,
    intensity: parseInt(intensitySlider.value, 10),
    timestamp: Date.now()  // BOM: Date.now()
  };

  logs.push(entry);
  saveToStorage("moodLogs", logs);
  updateInsights();
  showToast(`${MOOD_EMOJIS[currentMood]} Mood logged!`);
});

// ─── 11. INSIGHTS (HOF: reduce, filter, map) ─────────────────

function updateInsights() {
  const logs = loadFromStorage("moodLogs", []);

  // HOF: reduce — count mood frequency
  const freq = logs.reduce((acc, { mood }) => { // Destructuring in param
    acc[mood] = (acc[mood] || 0) + 1;
    return acc;
  }, {});

  // Object.entries + sort — find most frequent
  const sorted  = Object.entries(freq).sort(([, a], [, b]) => b - a);
  const topMood = sorted.length > 0 ? sorted[0][0] : null;

  freqMood.textContent   = topMood ? `${MOOD_EMOJIS[topMood]} ${topMood}` : "—";
  totalMoods.textContent = logs.length;
  totalLogsHero.textContent = logs.length;

  // HOF: filter — last 7 days
  const weekAgo    = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recentLogs = logs.filter(l => l.timestamp > weekAgo); // HOF: filter

  // HOF: map — mood history dots
  const historyHTML = Object.entries(
    recentLogs.reduce((acc, { mood }) => {
      acc[mood] = (acc[mood] || 0) + 1;
      return acc;
    }, {})
  )
    .map(([mood, count]) =>  // HOF: map + destructuring
      `<div class="mood-history-dot">${MOOD_EMOJIS[mood]} ${mood} <strong>${count}x</strong></div>`
    )
    .join("");

  moodHistoryMini.innerHTML = historyHTML;

  updateStreak(logs);
  console.table(logs.slice(-5)); // console.table
}

// ─── 12. STREAK CALCULATION ───────────────────────────────────

function updateStreak(logs) {
  if (logs.length === 0) {
    streakInfo.textContent = "🔥 Streak: 0 days";
    streakHero.textContent = "0";
    return;
  }

  // Set — unique days (ES6 data structure)
  const uniqueDays = new Set(
    logs.map(l => new Date(l.timestamp).toDateString())
  );

  let streak = 0;
  const today = new Date(); // BOM: Date

  // for loop + break
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (uniqueDays.has(d.toDateString())) {
      streak++;
    } else {
      break; // break — stop when streak ends
    }
  }

  streakInfo.textContent = `🔥 Streak: ${streak} day${streak !== 1 ? "s" : ""}`;
  streakHero.textContent = streak;
}

// ─── 13. JOURNAL ──────────────────────────────────────────────

saveJournalBtn.addEventListener("click", () => {
  const text = journalInput.value.trim();
  if (!text) { showToast("✍️ Write something first!"); return; }

  const entries = loadFromStorage("journalEntries", []);
  entries.unshift({ text, timestamp: Date.now(), mood: currentMood });
  saveToStorage("journalEntries", entries);

  journalInput.value = "";
  renderJournal();
  showToast("📓 Entry saved!");
});

function renderJournal() {
  const entries = loadFromStorage("journalEntries", []);
  journalList.innerHTML = ""; // DOM: clear

  if (entries.length === 0) {
    journalList.innerHTML = `<li style="color:var(--text3);font-style:italic;">No entries yet.</li>`;
    return;
  }

  // for...of + destructuring
  for (const { text, timestamp, mood } of entries.slice(0, 8)) {
    const li = document.createElement("li");  // DOM: createElement
    li.innerHTML = `
      <span style="font-size:0.75rem;color:var(--text3);">
        ${mood ? MOOD_EMOJIS[mood] + " " : ""}${formatDate(timestamp)}
      </span><br>${text}`;
    journalList.appendChild(li); // DOM: appendChild
  }
}

// ─── 14. GRATITUDE LOG ────────────────────────────────────────

saveGratitudeBtn.addEventListener("click", () => {
  const text = gratitudeInput.value.trim();
  if (!text) return;

  const list = loadFromStorage("gratitudes", []);
  list.unshift({ text, timestamp: Date.now() });
  saveToStorage("gratitudes", list);

  gratitudeInput.value = "";
  renderGratitudes();
  showToast("💜 Gratitude saved!");
});

function renderGratitudes() {
  const list = loadFromStorage("gratitudes", []);
  gratitudesList.innerHTML = ""; // DOM: clear

  // HOF: forEach + destructuring
  list.slice(0, 5).forEach(({ text, timestamp }) => {
    const p = document.createElement("p"); // DOM: createElement
    p.textContent = `✨ ${text}`;
    p.title = formatDate(timestamp);
    gratitudesList.appendChild(p);         // DOM: appendChild
  });
}

// ─── 15. DATE INFO (BOM: Date) ────────────────────────────────

function updateDateInfo() {
  const now = new Date(); // BOM: Date object
  const options = { weekday: "long", month: "long", day: "numeric" };
  dateInfo.textContent = `📅 ${now.toLocaleDateString(undefined, options)}`;
}

// ─── 16. DARK MODE ────────────────────────────────────────────

darkModeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  darkModeToggle.textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("darkMode", isDark); // BOM: localStorage
});

// ─── 17. HAMBURGER MENU ───────────────────────────────────────

hamburger.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

navLinks.addEventListener("click", (e) => {
  if (e.target.tagName === "A") navLinks.classList.remove("open");
});

// ─── 18. NAVBAR SCROLL (BOM: window) ─────────────────────────

window.addEventListener("scroll", () => {
  document.querySelector(".navbar").classList.toggle("scrolled", window.scrollY > 60);
});

// ─── 19. BREATHING EXERCISE ───────────────────────────────────

const BREATHING_PHASES = [
  { label: "Inhale",  duration: 4, scale: 1.6 },
  { label: "Hold",    duration: 4, scale: 1.6 },
  { label: "Exhale",  duration: 6, scale: 1.0 }
];

let breathPhaseIndex   = 0;
let breathPhaseSeconds = 0;

function runBreathing() {
  // Object destructuring
  const { label, duration, scale } = BREATHING_PHASES[breathPhaseIndex];

  breathingText.textContent  = label;
  breathingTimer.textContent = duration - breathPhaseSeconds;
  breathingCircle.style.transform = `scale(${scale})`;

  breathPhaseSeconds++;

  if (breathPhaseSeconds >= duration) {
    breathPhaseSeconds = 0;
    breathPhaseIndex = (breathPhaseIndex + 1) % BREATHING_PHASES.length;
  }
}

toggleBreathing.addEventListener("click", () => {
  if (!breathingActive) {
    breathingActive    = true;
    toggleBreathing.textContent = "⏹ Stop";
    breathPhaseIndex   = 0;
    breathPhaseSeconds = 0;
    breathingInterval  = setInterval(runBreathing, 1000); // BOM: setInterval
  } else {
    breathingActive    = false;
    toggleBreathing.textContent = "▶ Start";
    clearInterval(breathingInterval); // BOM: clearInterval
    breathingCircle.style.transform = "scale(1)";
    breathingText.textContent  = "Inhale";
    breathingTimer.textContent = "4";
  }
});

// ─── 20. FOCUS TIMER ──────────────────────────────────────────

function formatTime(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

focusBtn.addEventListener("click", () => {
  focusModal.classList.remove("hidden");
});

closeFocusModal.addEventListener("click", () => {
  focusModal.classList.add("hidden");
});

focusModal.addEventListener("click", (e) => {
  if (e.target === focusModal) focusModal.classList.add("hidden");
});

timerStartPause.addEventListener("click", () => {
  if (!timerRunning) {
    timerRunning = true;
    timerStartPause.textContent = "Pause";
    timerInterval = setInterval(() => { // BOM: setInterval
      timerSeconds--;
      timerDisplay.textContent = formatTime(timerSeconds);
      if (timerSeconds <= 0) {
        clearInterval(timerInterval);   // BOM: clearInterval
        timerRunning = false;
        timerStartPause.textContent = "Start";
        timerDisplay.textContent = "Done! 🎉";
        showToast("🔥 Focus session complete!");
      }
    }, 1000);
  } else {
    timerRunning = false;
    timerStartPause.textContent = "Resume";
    clearInterval(timerInterval);
  }
});

timerReset.addEventListener("click", () => {
  clearInterval(timerInterval);
  timerRunning = false;
  timerSeconds = 25 * 60;
  timerDisplay.textContent = formatTime(timerSeconds);
  timerStartPause.textContent = "Start";
});

// ─── 21. SCROLL ANIMATIONS (IntersectionObserver) ────────────

function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => { // HOF: forEach
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  $$(".fade-in-up, .fade-in-right, .fade-in-left").forEach(el => {
    observer.observe(el);
  });
}

// ─── 22. API KEY MANAGER (IIFE Closure) ───────────────────────

const ApiKeyManager = (() => {
  const STORAGE_KEY = "mm_gemini_key"; // private via closure

  const get    = () => localStorage.getItem(STORAGE_KEY) || "";
  const set    = (key) => localStorage.setItem(STORAGE_KEY, key);
  const exists = () => Boolean(get());

  return { get, set, exists }; // public interface
})(); // IIFE

showApiInputBtn.addEventListener("click", () => {
  apiKeyForm.classList.toggle("hidden");
  if (ApiKeyManager.exists()) {
    apiKeyInput.value = ApiKeyManager.get();
  }
});

saveApiKeyBtn.addEventListener("click", () => {
  const key = apiKeyInput.value.trim();

  // Validation — if/else + logical operators
  if (!key || !key.startsWith("AIza")) {
    showToast("⚠️ Invalid key! Gemini keys start with AIza...");
    return;
  }

  ApiKeyManager.set(key);
  apiKeyForm.classList.add("hidden");
  apiSetupBanner.classList.add("hidden");
  showToast("🔑 API key saved! AI Companion is ready. 🎉");
  chatStatus.textContent = "● Ready to chat";
});

// ─── 23. GEMINI CHATBOT (Async/Await + Promises) ─────────────

async function sendMessage(userText) {
  const apiKey = ApiKeyManager.get();

  // Guard clause — if/else
  if (!apiKey) {
    appendMessage("bot", "Please set up your Gemini API key first! Click 'Setup API Key' above. 🔑");
    return;
  }

  // Push user message to history array
  chatHistory.push({
    role: "user",
    parts: [{ text: userText }]
  });

  // Show typing indicator + update status
  const typingEl = appendTypingIndicator();
  chatStatus.textContent = "● Moodly is typing...";
  chatStatus.className   = "chat-status typing";
  sendChatBtn.disabled   = true;

  // Gemini API URL — template literal
  const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

  try {
    // Fetch API — Promise based (Async JS)
    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({                    // JSON.stringify
        system_instruction: {
          parts: [{ text: CHATBOT_SYSTEM_PROMPT }]
        },
        contents: chatHistory                   // full conversation history
      })
    });

    // if/else — check response status
    if (!response.ok) {
      const errData = await response.json();   // Promise resolved
      throw new Error(
        errData?.error?.message || `HTTP Error ${response.status}`
      );
    }

    const data = await response.json();         // JSON.parse internally

    // Optional chaining (ES2020) — safe access
    const replyText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "I'm here for you. 💚";

    // Push assistant reply to history
    chatHistory.push({
      role: "model",
      parts: [{ text: replyText }]
    });

    typingEl.remove();                          // DOM: remove node
    appendMessage("bot", replyText);

  } catch (err) {
    // catch — Promise rejection handling
    typingEl.remove();
    console.error("Gemini error:", err);        // console.error

    // switch — different error messages
    let msg;
    switch (true) {
      case err.message.includes("400"):
        msg = "❌ Bad request. Please check your API key.";
        break;
      case err.message.includes("403"):
        msg = "❌ Invalid API key. Please re-enter your Gemini key.";
        break;
      case err.message.includes("429"):
        msg = "⏳ Too many requests. Please wait a moment.";
        break;
      case err.message.includes("Failed to fetch"):
        msg = "🌐 Network error. Check your internet connection.";
        break;
      default:
        msg = `⚠️ Something went wrong: ${err.message}`;
    }

    appendMessage("bot", msg);

  } finally {
    // finally — always runs after try/catch
    sendChatBtn.disabled   = false;
    chatStatus.textContent = "● Ready to chat";
    chatStatus.className   = "chat-status";
  }
}

// ─── 24. CHAT DOM HELPERS ─────────────────────────────────────

function appendMessage(role, text) {
  const div    = document.createElement("div");    // DOM: createElement
  div.className = `chat-msg ${role}`;

  const bubble = document.createElement("div");    // DOM: createElement
  bubble.className  = "msg-bubble";
  bubble.textContent = text;

  div.appendChild(bubble);                          // DOM: appendChild
  chatMessages.appendChild(div);                    // DOM: appendChild
  chatMessages.scrollTop = chatMessages.scrollHeight; // BOM: scroll
  return div;
}

function appendTypingIndicator() {
  const div = document.createElement("div");
  div.className = "chat-msg bot typing-indicator";
  div.innerHTML = `
    <div class="msg-bubble">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>`;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}

// ─── 25. CHAT INPUT EVENTS ────────────────────────────────────

sendChatBtn.addEventListener("click", handleChatSend);

// Keyboard event — Enter to send, Shift+Enter for new line
chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handleChatSend();
  }
});

function handleChatSend() {
  const text = chatInput.value.trim();
  if (!text) return;

  appendMessage("user", text);    // DOM: add user bubble
  chatInput.value = "";
  chatInput.style.height = "auto";

  sendMessage(text);              // async — returns Promise
}

// Auto resize textarea
chatInput.addEventListener("input", function () {
  this.style.height = "auto";
  this.style.height = Math.min(this.scrollHeight, 120) + "px";
});

// Global — called from HTML onclick
function sendQuickPrompt(text) {
  appendMessage("user", text);
  sendMessage(text);
}

// Clear chat
clearChatBtn.addEventListener("click", () => {
  chatHistory = []; // reset array
  while (chatMessages.children.length > 1) {
    chatMessages.removeChild(chatMessages.lastChild); // DOM: removeChild
  }
  showToast("🗑️ Chat cleared.");
});

// ─── 26. GET STARTED BUTTON ───────────────────────────────────

const getStartedBtn = $("getStartedBtn");
if (getStartedBtn) {
  getStartedBtn.addEventListener("click", () => {
    $("dashboard").scrollIntoView({ behavior: "smooth" }); // BOM
  });
}

// ─── 27. INIT ─────────────────────────────────────────────────

function init() {
  buildMoodCards();
  renderJournal();
  renderGratitudes();
  updateInsights();
  updateDateInfo();

  // Dark mode restore (BOM: localStorage)
  if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
    darkModeToggle.textContent = "☀️";
  }

  // API key check
  if (ApiKeyManager.exists()) {
    apiSetupBanner.classList.add("hidden");
  }

  initScrollAnimations();

  // console methods
  console.log("%cMoodMate 🌿 Loaded!", "color:#c17b3f; font-size:1.2rem; font-weight:bold;");
  console.log("Navigator:", window.navigator.userAgent); // BOM: navigator
  console.log("Mood logs:", loadFromStorage("moodLogs", []));
}

// DOMContentLoaded — document event
document.addEventListener("DOMContentLoaded", init);