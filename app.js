
if (/;\s*wv\)/i.test(navigator.userAgent) || window.matchMedia?.("(display-mode: standalone)").matches) {
  document.documentElement.classList.add("is-webview-edge");
}

import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL =
  "https://diyjgvhzztisojzagafn.supabase.co";

const SUPABASE_ANON_KEY =
  "sb_publishable_T4tIuKg4nePVGKE6yP_v8w_rUMEwzLQ";

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

const $ = (id) => document.getElementById(id);

// =========================
// RANDOM ID & PROFILE STATE (stranger_profiles)
// =========================

const USER_PROFILES_TABLE = "stranger_profiles";
const ACTIVE_PROFILE_ID_KEY = "stranger_active_profile_id";
const SAVED_PROFILE_IDS_KEY = "stranger_saved_profile_ids";
const KEYBOARD_PREF_KEY = "stranger_keyboard_mode"; // "default" | "stranger"
const THEME_PREF_KEY = "stranger_theme_mode"; // "dark" | "light"
const BLOCKED_USERS_KEY_PREFIX = "stranger_blocked_users_";

function applyThemePreference() {
  document.documentElement.setAttribute("data-theme", "light");
}

function getBlockedUsersStorageKey() {
  return BLOCKED_USERS_KEY_PREFIX + (currentProfile?.id || "guest");
}

function getBlockedUsers() {
  try {
    const raw = localStorage.getItem(getBlockedUsersStorageKey());
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBlockedUsers(list) {
  try {
    localStorage.setItem(getBlockedUsersStorageKey(), JSON.stringify(list));
  } catch {
    // ignore
  }
}

function isUserBlocked(userId) {
  const cleanId = String(userId || "").trim();
  if (!cleanId) return false;
  return getBlockedUsers().some((u) => u.id === cleanId);
}

function blockUser(userId, displayName) {
  const cleanId = String(userId || "").trim();
  if (!cleanId || cleanId === currentProfile?.id) return;
  const list = getBlockedUsers().filter((u) => u.id !== cleanId);
  list.unshift({
    id: cleanId,
    name: String(displayName || "").trim() || "Stranger",
    blockedAt: new Date().toISOString()
  });
  saveBlockedUsers(list);

  document.querySelectorAll(".message:not(.mine)").forEach((el) => {
    const id = el.dataset.messageId;
    const msg = id ? messageCache.get(id) : null;
    if (msg && String(msg.sender_id || "").trim() === cleanId) {
      el.remove();
    }
  });

  // Remove follower/following both ways on the server immediately
  if (typeof callFriendsApi === "function" && currentProfile?.id) {
    Promise.resolve()
      .then(() => callFriendsApi("block_user", { targetId: cleanId }).catch(() => null))
      .then(() => callFriendsApi("unfollow", { targetId: cleanId }).catch(() => null))
      .then(() => callFriendsApi("respond_request", { requestId: cleanId, decision: "reject" }).catch(() => null))
      .then(() => {
        if (typeof refreshFriendsOverview === "function") return refreshFriendsOverview().catch(() => null);
      })
      .then(() => {
        if (typeof renderFriendsScreenList === "function") renderFriendsScreenList();
        if (typeof renderContactsScreen === "function") renderContactsScreen();
      });
  }
}

function unblockUser(userId) {
  const cleanId = String(userId || "").trim();
  const list = getBlockedUsers().filter((u) => u.id !== cleanId);
  saveBlockedUsers(list);
  if (typeof callFriendsApi === "function" && currentProfile?.id && cleanId) {
    callFriendsApi("unblock_user", { targetId: cleanId }).catch(() => null);
  }
}

applyThemePreference();
const ID_REGEX = /^str-[a-z0-9]{6,10}$/;
const RANDOM_ID_CHARS = "abcdefghjkmnpqrstuvwxyz23456789";
const MIN_PASSWORD_LENGTH = 6;

const BOREDOM_SEARCH_TIPS = [
  "Looking for someone out there...",
  "Tip: prepare a fun or random icebreaker!",
  "Connecting to the random chat queue...",
  "Fun fact: the best conversations often start with a simple hello.",
  "Still searching for a match for you...",
  "Keep your privacy safe and enjoy the chat."
];
const BOREDOM_SEARCH_TIPS_ID = [
  "Mencari seseorang di luar sana...",
  "Tips: siapkan pembuka obrolan yang seru!",
  "Menghubungkan ke antrean obrolan acak...",
  "Fakta seru: obrolan terbaik sering dimulai dari sapaan sederhana.",
  "Masih mencarikan teman bicara untukmu...",
  "Jaga privasimu dan selamat mengobrol."
];
function getSearchTips() {
  return getAppLang() === "id" ? BOREDOM_SEARCH_TIPS_ID : BOREDOM_SEARCH_TIPS;
}

let currentProfile = null;
let partnerProfile = null;
let partnerProfileSyncTimer = null;
let partnerProfileFetchedForId = null;
let activeChatMode = "random"; // "random" | "global" | "friend" | "group"
let activeFriendChat = null;
let friendChannel = null;
let friendRealtimeReady = false;
let friendPollTimer = null;
let activeGroupChat = null;
let groupChannel = null;
let groupRealtimeReady = false;
let groupPollTimer = null;
let friendsOverviewCache = { friends: [], groups: [], incomingRequests: [], outgoingIds: [] };
let appPresenceChannel = null;
const onlineUsersSet = new Set();

function syncFriendOnlineIndicators() {
  if ($("hubScreen")?.classList.contains("active") && activeHubTab === "chats") {
    renderFriendsScreenList();
  }
  if (activeChatMode === "friend" && activeFriendChat?.id) {
    const isOnline = onlineUsersSet.has(activeFriendChat.id);
    if ($("chatStatus")) $("chatStatus").textContent = isOnline ? "Online" : "Offline";
    const dot = document.querySelector("#chatScreen .online-dot");
    const ind = document.querySelector("#chatScreen .connection-indicator");
    if (dot) dot.classList.toggle("is-offline", !isOnline);
    if (ind) ind.classList.toggle("is-offline", !isOnline);
  }
}

function connectAppPresenceChannel() {
  connectUserInboxChannel();
  if (!currentProfile?.id) return;
  if (appPresenceChannel) {
    const st = appPresenceChannel.state;
    if (st === "joined" || st === "joining") return;
    try { supabase.removeChannel(appPresenceChannel).catch(() => {}); } catch {}
    appPresenceChannel = null;
  }
  const ch = supabase.channel("stranger-app-online", {
    config: { presence: { key: currentProfile.id } }
  });
  ch.on("presence", { event: "sync" }, () => {
    const state = ch.presenceState ? ch.presenceState() : {};
    onlineUsersSet.clear();
    for (const key of Object.keys(state)) {
      onlineUsersSet.add(key);
    }
    syncFriendOnlineIndicators();
  });
  appPresenceChannel = ch;
  ch.subscribe(async (status) => {
    if (status === "SUBSCRIBED") {
      try {
        await ch.track({ id: currentProfile.id, at: Date.now() });
      } catch {}
    }
  });
}

let userInboxChannel = null;
let knownChatTimestamps = null;
let lastNotifiedPingKey = "";
let incomingToastTimer = null;

const SOUND_TAP_PREF_KEY = "stranger_tap_sound_enabled";
const SOUND_NOTIF_PREF_KEY = "stranger_notif_sound_enabled";
let sharedAudioCtx = null;
let sharedAudioUnlocked = false;
let lastTapSoundAt = 0;

function isTapSoundEnabled() {
  try {
    const raw = localStorage.getItem(SOUND_TAP_PREF_KEY);
    return raw === null ? true : raw === "1";
  } catch {
    return true;
  }
}

function setTapSoundEnabled(enabled) {
  try {
    localStorage.setItem(SOUND_TAP_PREF_KEY, enabled ? "1" : "0");
  } catch {}
}

function isNotifSoundEnabled() {
  try {
    const raw = localStorage.getItem(SOUND_NOTIF_PREF_KEY);
    return raw === null ? true : raw === "1";
  } catch {
    return true;
  }
}

function setNotifSoundEnabled(enabled) {
  try {
    localStorage.setItem(SOUND_NOTIF_PREF_KEY, enabled ? "1" : "0");
  } catch {}
}

function getSharedAudioContext() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
      sharedAudioCtx = new AudioCtx();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function withAudioContext(fn) {
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  const run = () => {
    try {
      fn(ctx);
    } catch {}
  };
  if (ctx.state === "suspended") {
    ctx.resume().then(run).catch(run);
  } else {
    run();
  }
}

function unlockSharedAudio() {
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  if (!sharedAudioUnlocked) {
    try {
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      sharedAudioUnlocked = true;
    } catch {}
  }
}

let lastActionSoundAt = 0;

function playTapSound({ force = false } = {}) {
  if (!force && !isTapSoundEnabled()) return;
  const nowMs = Date.now();
  if (!force && nowMs - lastTapSoundAt < 55) return;
  lastTapSoundAt = nowMs;
  withAudioContext((ctx) => {
    const t = ctx.currentTime + 0.001;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    // Soft, clear mobile tap tuned for phone speakers (pure sine in mid-range)
    osc.type = "sine";
    osc.frequency.setValueAtTime(760, t);
    osc.frequency.exponentialRampToValueAtTime(440, t + 0.038);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.36, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.048);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.052);
  });
}

function playBackSound({ force = false } = {}) {
  if (!force && !isTapSoundEnabled()) return;
  const nowMs = Date.now();
  if (!force && nowMs - lastActionSoundAt < 70) return;
  lastActionSoundAt = nowMs;
  withAudioContext((ctx) => {
    const t = ctx.currentTime + 0.001;
    // Distinct smooth descending step-back sound (640Hz -> 330Hz)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(640, t);
    osc.frequency.exponentialRampToValueAtTime(330, t + 0.085);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.32, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.105);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.11);
  });
}

function playCancelSound({ force = false } = {}) {
  if (!force && !isTapSoundEnabled()) return;
  const nowMs = Date.now();
  if (!force && nowMs - lastActionSoundAt < 70) return;
  lastActionSoundAt = nowMs;
  withAudioContext((ctx) => {
    const t = ctx.currentTime + 0.001;
    // Distinct double descending soft tone for Cancel / Close / Decline
    const n1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    n1.type = "sine";
    n1.frequency.setValueAtTime(520, t);
    g1.gain.setValueAtTime(0.001, t);
    g1.gain.linearRampToValueAtTime(0.28, t + 0.005);
    g1.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    n1.connect(g1);
    g1.connect(ctx.destination);
    n1.start(t);
    n1.stop(t + 0.055);

    const n2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    n2.type = "sine";
    n2.frequency.setValueAtTime(390, t + 0.055);
    g2.gain.setValueAtTime(0.001, t + 0.055);
    g2.gain.linearRampToValueAtTime(0.30, t + 0.062);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    n2.connect(g2);
    g2.connect(ctx.destination);
    n2.start(t + 0.055);
    n2.stop(t + 0.135);
  });
}

function playDeleteSound({ force = false } = {}) {
  if (!force && !isTapSoundEnabled()) return;
  const nowMs = Date.now();
  if (!force && nowMs - lastActionSoundAt < 70) return;
  lastActionSoundAt = nowMs;
  withAudioContext((ctx) => {
    const t = ctx.currentTime + 0.001;
    // Distinct crisp low drop for Delete / Remove / Kick actions
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(560, t);
    osc.frequency.exponentialRampToValueAtTime(210, t + 0.095);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.28, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.125);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.13);

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(300, t + 0.03);
    sub.frequency.exponentialRampToValueAtTime(140, t + 0.115);
    subGain.gain.setValueAtTime(0.001, t + 0.03);
    subGain.gain.linearRampToValueAtTime(0.22, t + 0.038);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.135);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(t + 0.03);
    sub.stop(t + 0.14);
  });
}

function playSendSound({ force = false } = {}) {
  if (!force && !isTapSoundEnabled()) return;
  const nowMs = Date.now();
  if (!force && nowMs - lastActionSoundAt < 55) return;
  lastActionSoundAt = nowMs;
  withAudioContext((ctx) => {
    const t = ctx.currentTime + 0.001;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(480, t);
    osc.frequency.exponentialRampToValueAtTime(940, t + 0.068);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.30, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.09);
  });
}

function playSuccessSound({ force = false } = {}) {
  if (!force && !isTapSoundEnabled()) return;
  const nowMs = Date.now();
  if (!force && nowMs - lastActionSoundAt < 70) return;
  lastActionSoundAt = nowMs;
  withAudioContext((ctx) => {
    const t = ctx.currentTime + 0.001;
    const n1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    n1.type = "sine";
    n1.frequency.setValueAtTime(523.25, t);
    g1.gain.setValueAtTime(0.001, t);
    g1.gain.linearRampToValueAtTime(0.26, t + 0.008);
    g1.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    n1.connect(g1);
    g1.connect(ctx.destination);
    n1.start(t);
    n1.stop(t + 0.095);

    const n2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    n2.type = "sine";
    n2.frequency.setValueAtTime(659.25, t + 0.06);
    g2.gain.setValueAtTime(0.001, t + 0.06);
    g2.gain.linearRampToValueAtTime(0.28, t + 0.07);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
    n2.connect(g2);
    g2.connect(ctx.destination);
    n2.start(t + 0.06);
    n2.stop(t + 0.20);
  });
}

function playToggleSound(isOn = true, { force = false } = {}) {
  if (!force && !isTapSoundEnabled()) return;
  const nowMs = Date.now();
  if (!force && nowMs - lastActionSoundAt < 40) return;
  lastActionSoundAt = nowMs;
  withAudioContext((ctx) => {
    const t = ctx.currentTime + 0.001;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    if (isOn) {
      osc.frequency.setValueAtTime(580, t);
      osc.frequency.exponentialRampToValueAtTime(840, t + 0.036);
    } else {
      osc.frequency.setValueAtTime(580, t);
      osc.frequency.exponentialRampToValueAtTime(380, t + 0.036);
    }
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.26, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.044);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.048);
  });
}

function playTabSound({ force = false } = {}) {
  if (!force && !isTapSoundEnabled()) return;
  const nowMs = Date.now();
  if (!force && nowMs - lastTapSoundAt < 45) return;
  lastTapSoundAt = nowMs;
  withAudioContext((ctx) => {
    const t = ctx.currentTime + 0.001;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(600, t);
    osc.frequency.exponentialRampToValueAtTime(500, t + 0.028);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.24, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.034);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.038);
  });
}

function playReactionSound({ force = false } = {}) {
  if (!force && !isTapSoundEnabled()) return;
  const nowMs = Date.now();
  if (!force && nowMs - lastActionSoundAt < 50) return;
  lastActionSoundAt = nowMs;
  withAudioContext((ctx) => {
    const t = ctx.currentTime + 0.001;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(460, t);
    osc.frequency.exponentialRampToValueAtTime(860, t + 0.032);
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.064);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.28, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.072);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.076);
  });
}

function playMatchSound({ force = false } = {}) {
  if (!force && !isNotifSoundEnabled()) return;
  withAudioContext((ctx) => {
    const t = ctx.currentTime + 0.002;
    const freqs = [523.25, 659.25, 783.99];
    freqs.forEach((freq, idx) => {
      const start = t + idx * 0.068;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.24, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.23);
    });
  });
}

function playErrorSound({ force = false } = {}) {
  if (!force && !isTapSoundEnabled()) return;
  const nowMs = Date.now();
  if (!force && nowMs - lastActionSoundAt < 90) return;
  lastActionSoundAt = nowMs;
  withAudioContext((ctx) => {
    const t = ctx.currentTime + 0.001;
    [0, 0.075].forEach((offset) => {
      const start = t + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(290, start);
      osc.frequency.exponentialRampToValueAtTime(240, start + 0.055);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.20, start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.07);
    });
  });
}

function classifyInteractiveSound(el) {
  if (!el) return "tap";
  const id = String(el.id || "").toLowerCase();
  const cls = String(typeof el.className === "string" ? el.className : "").toLowerCase();
  const aria = String(el.getAttribute?.("aria-label") || el.getAttribute?.("title") || "").toLowerCase();
  const txt = String(el.textContent || "").trim().toLowerCase().slice(0, 40);

  if (id === "sendbtn" && !el.classList?.contains("is-mic")) {
    return "send";
  }
  if (id === "searchbackbtn" || id === "contactsbackbtn" || id === "backtohubbtn" || id === "userprofilebackbtn") {
    return "back";
  }
  if (cls.includes("is-unfollow") || cls.includes("is-block")) {
    return "delete";
  }

  if (
    /reaction-emoji|reaction-option|reaction-chip/.test(cls) ||
    el.closest?.(".reaction-picker")
  ) {
    return "reaction";
  }

  if (
    /delete|remove|kick|trash|destroy|clear-chat|unsend/.test(id) ||
    /delete|remove|kick|trash|danger-confirm/.test(cls) ||
    /\b(delete|hapus|remove|kick|unsend|clear)\b/.test(aria) ||
    /^(delete|hapus|remove|kick|unsend|clear chat|delete group|delete message|delete story|remove photo)$/.test(txt)
  ) {
    return "delete";
  }

  if (
    /cancel|decline|reject|dismiss|close/.test(id) ||
    /cancel|decline|reject|close-btn|modal-close/.test(cls) ||
    /\b(cancel|batal|decline|reject|close|tutup)\b/.test(aria) ||
    /^(cancel|batal|decline|reject|close|tutup|cancel rejoin)$/.test(txt)
  ) {
    return "cancel";
  }

  if (
    /back/.test(id) ||
    /back-btn|backbtn|header-back/.test(cls) ||
    /\bback\b|kembali/.test(aria) ||
    txt === "←" || txt === "back" || txt === "kembali"
  ) {
    return "back";
  }

  if (
    /hub-bottom-tab|friends-tab-btn|group-room-tab/.test(cls) ||
    el.getAttribute?.("role") === "tab"
  ) {
    return "tab";
  }

  if (
    /copyid|copy-id|applybtn|savepassword|creategroup/.test(id) ||
    /accept-btn|approve-btn/.test(cls) ||
    /\b(copy id|save changes|use photo|accept|approve|create group)\b/.test(aria) ||
    /^(save changes|use photo|save|copy|copy id|accept|approve|create group|follow|follow back)$/.test(txt)
  ) {
    return "success";
  }

  return "tap";
}

function playNotificationChime({ force = false } = {}) {
  if (!force && !isNotifSoundEnabled()) return;
  withAudioContext((ctx) => {
    const t = ctx.currentTime + 0.002;

    const note1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    note1.type = "sine";
    note1.frequency.setValueAtTime(659.25, t);
    gain1.gain.setValueAtTime(0.001, t);
    gain1.gain.linearRampToValueAtTime(0.30, t + 0.015);
    gain1.gain.exponentialRampToValueAtTime(0.001, t + 0.20);
    note1.connect(gain1);
    gain1.connect(ctx.destination);
    note1.start(t);
    note1.stop(t + 0.21);

    const note2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    note2.type = "sine";
    note2.frequency.setValueAtTime(880, t + 0.095);
    gain2.gain.setValueAtTime(0.001, t + 0.095);
    gain2.gain.linearRampToValueAtTime(0.34, t + 0.115);
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    note2.connect(gain2);
    gain2.connect(ctx.destination);
    note2.start(t + 0.095);
    note2.stop(t + 0.40);
  });
}

if (typeof document !== "undefined") {
  const interactiveSelector = [
    'button:not(:disabled)',
    'a[href]',
    '[role="button"]',
    '.friend-row',
    '.discover-action-card',
    '.hub-bottom-tab',
    '.settings-group-row',
    '.staff-room-entry-btn',
    '.group-action-row-btn',
    '.edit-avatar-opt',
    '.sp-icon-btn',
    '.sp-action-icon-btn',
    '#userProfileBackBtn',
    '.message',
    '.message-context-option',
    '.delete-choice-btn',
    '.message-reply-box',
    '.reply-quote-box',
    '.reaction-chip',
    '.reaction-picker button',
    '.friends-tab-btn',
    '.group-room-tab',
    '.msg-sender-bar',
    '.story-item',
    '.hub-story-item',
    '.group-member-row',
    '.blocked-user-row button',
    '.incoming-msg-toast',
    '.chat-header-info',
    '.chat-brand',
    '.msg-avatar',
    '.msg-avatar-btn',
    '.msg-sender-name',
    '#userProfAvatarWrap',
    '#profileAvatarWrap',
    '.group-info-member-row',
    '.group-member-pick-row',
    '.sp-avatar-circle',
    '.avatar-preview-circle',
    '.friend-list-row',
    '.story-tray-item',
    '.stories-toggle-btn',
    '.hub-chat-fab',
    '.contacts-action-tile',
    '.contact-act-btn',
    '.search-result-card',
    '.message-context-menu button',
    '.group-req-btn',
    '.subpage-header button'
  ].join(', ');
  let tapStartX = 0;
  let tapStartY = 0;
  let tapMoved = false;

  document.addEventListener("pointerdown", (e) => {
    unlockSharedAudio();
    tapStartX = e.clientX || 0;
    tapStartY = e.clientY || 0;
    tapMoved = false;
  }, { passive: true, capture: true });

  document.addEventListener("pointermove", (e) => {
    if (tapMoved) return;
    const dx = Math.abs((e.clientX || 0) - tapStartX);
    const dy = Math.abs((e.clientY || 0) - tapStartY);
    if (dx > 8 || dy > 8) tapMoved = true;
  }, { passive: true, capture: true });

  document.addEventListener("click", (e) => {
    if (tapMoved) {
      tapMoved = false;
      return;
    }
    if (e.isTrusted === false || isHandlingPopstate) return;
    const target = e.target;
    if (!target || typeof target.closest !== "function") return;
    if (target.closest("[data-sound-toggle]") || target.closest(".settings-switch") || target.closest(".settings-toggle-row")) return;
    const el = target.closest(interactiveSelector);
    if (!el || el.disabled || el.getAttribute("aria-disabled") === "true") return;
    const kind = classifyInteractiveSound(el);
    if (kind === "send") playSendSound();
    else if (kind === "reaction") playReactionSound();
    else if (kind === "delete") playDeleteSound();
    else if (kind === "cancel") playCancelSound();
    else if (kind === "back") playBackSound();
    else if (kind === "tab") playTabSound();
    else if (kind === "success") playSuccessSound();
    else playTapSound();
  }, { passive: true, capture: true });

  document.addEventListener("touchstart", unlockSharedAudio, { passive: true, capture: true });
}

function showIncomingMessageToast({ title, preview, mode, chatId, senderId, createdAt, staffOnly }) {
  if (senderId && currentProfile?.id && String(senderId) === String(currentProfile.id)) return;
  const dedupeKey = `${mode}:${chatId}:${createdAt || ""}:${title}:${preview}`;
  if (lastNotifiedPingKey === dedupeKey) return;
  lastNotifiedPingKey = dedupeKey;
  setTimeout(() => {
    if (lastNotifiedPingKey === dedupeKey) lastNotifiedPingKey = "";
  }, 1200);

  playNotificationChime();
  const staleToast = $("incomingMsgToast");
  if (staleToast) staleToast.hidden = true;
}

const outboundInboxChannels = new Map();

function sendUserInboxPing(targetIds, payload) {
  const ids = Array.isArray(targetIds) ? targetIds.filter((id) => id && id !== currentProfile?.id) : [];
  if (ids.length === 0) return;
  ids.forEach((tid) => {
    try {
      let entry = outboundInboxChannels.get(tid);
      if (entry && entry.ready && entry.ch && entry.ch.state === "joined") {
        entry.ch.send({
          type: "broadcast",
          event: "new_message_ping",
          payload
        }).catch(() => {});
        return;
      }
      if (entry && entry.ch && (entry.ch.state === "closed" || entry.ch.state === "errored")) {
        try { supabase.removeChannel(entry.ch).catch(() => {}); } catch {}
        outboundInboxChannels.delete(tid);
        entry = null;
      }
      if (!entry) {
        const ch = supabase.channel("user-inbox-" + tid);
        entry = { ch, ready: false, queue: [payload] };
        outboundInboxChannels.set(tid, entry);
        ch.subscribe((status) => {
          if (status === "SUBSCRIBED") {
            entry.ready = true;
            const pending = entry.queue.splice(0, entry.queue.length);
            pending.forEach((p) => {
              ch.send({ type: "broadcast", event: "new_message_ping", payload: p }).catch(() => {});
            });
          } else if (status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            entry.ready = false;
            outboundInboxChannels.delete(tid);
          }
        });
      } else {
        entry.queue.push(payload);
      }
    } catch {}
  });
}

function connectUserInboxChannel() {
  if (!currentProfile?.id) return;
  if (userInboxChannel) {
    const st = userInboxChannel.state;
    if (st === "joined" || st === "joining") return;
    try { supabase.removeChannel(userInboxChannel).catch(() => {}); } catch {}
    userInboxChannel = null;
  }
  const ch = supabase.channel("user-inbox-" + currentProfile.id);
  ch.on("broadcast", { event: "new_message_ping" }, ({ payload }) => {
    if (!payload || (payload.senderId && currentProfile?.id && String(payload.senderId) === String(currentProfile.id))) return;

    if (payload.mode === "group_event") {
      refreshFriendsOverview();
      if (activeChatMode === "group" && activeGroupChat?.id === payload.chatId) {
        if (payload.eventType === "kicked") {
          activeGroupChat.myStatus = "kicked";
          syncGroupMembershipBar("kicked");
        } else if (payload.eventType === "rejoin_accepted") {
          activeGroupChat.myStatus = "active";
          syncGroupMembershipBar("active");
          loadGroupMessages();
        } else if (payload.eventType === "muted_changed") {
          activeGroupChat.isMuted = Boolean(payload.isMuted);
          syncGroupMembershipBar(activeGroupChat.myStatus || "active");
          loadGroupMessages();
        }
      }
      showIncomingMessageToast({
        title: payload.title || payload.groupName || (getAppLang() === "id" ? "Pembaruan Grup" : "Group Update"),
        preview: payload.preview || (getAppLang() === "id" ? "Ketuk untuk lihat" : "Tap to view"),
        mode: "group",
        chatId: payload.chatId,
        senderId: payload.senderId
      });
      return;
    }

    const pingIsStaff = payload.mode === "group" && Boolean(payload.staffOnly);
    const isViewingSameFriend = payload.mode === "friend" && activeChatMode === "friend" && activeFriendChat?.conversationId === payload.chatId;
    const isViewingSameGroupRoom =
      payload.mode === "group" &&
      activeChatMode === "group" &&
      activeGroupChat?.id === payload.chatId &&
      (activeGroupRoom === "staff") === pingIsStaff;
    if (isViewingSameFriend || isViewingSameGroupRoom) {
      if (isViewingSameFriend) loadFriendMessages();
      if (isViewingSameGroupRoom) loadGroupMessages();
      return;
    }

    const nowIso = new Date().toISOString();
    const isViewingOtherTabInSameGroup =
      payload.mode === "group" &&
      activeChatMode === "group" &&
      activeGroupChat?.id === payload.chatId &&
      !isViewingSameGroupRoom;

    if (payload.mode === "group") {
      if (pingIsStaff) {
        incrementGroupStaffUnread(payload.chatId);
        if (isViewingOtherTabInSameGroup) {
          groupStaffPrefetchDoneFor.delete(payload.chatId);
          prefetchGroupRoomMessages(payload.chatId, "staff");
          syncGroupRoomTabs();
  if (typeof syncGlobalMentionJumpButton === 'function') syncGlobalMentionJumpButton();
  if (typeof closeGroupMentionPicker === 'function') closeGroupMentionPicker();
        }
      } else {
        const grp = (friendsOverviewCache?.groups || []).find((g) => g.id === payload.chatId);
        if (grp) {
          grp.lastMessage = `${payload.senderName || "Member"}: ${payload.preview || (getAppLang() === "id" ? "Pesan baru" : "New message")}`;
          grp.lastMessageAt = nowIso;
          grp.lastSenderId = payload.senderId;
          grp.unreadCount = (Number(grp.unreadCount) || 0) + 1;
        }
        if (isViewingOtherTabInSameGroup) {
          groupMainReadCooldown.delete(payload.chatId);
          if (activeGroupChat) activeGroupChat.unreadCount = (Number(activeGroupChat.unreadCount) || 0) + 1;
          syncGroupRoomTabs();
        }
      }
    } else if (payload.mode === "friend") {
      const fr = (friendsOverviewCache?.friends || []).find((f) => f.conversationId === payload.chatId || f.id === payload.senderId);
      if (fr) {
        fr.lastMessage = payload.preview || (getAppLang() === "id" ? "Pesan baru" : "New message");
        fr.lastMessageAt = nowIso;
        fr.lastSenderId = payload.senderId;
      }
    }
    updateFriendsBadgeUI();
    if ($("hubScreen")?.classList.contains("active") && activeHubTab === "chats") {
      renderFriendsScreenList();
    }
    try { navigator.vibrate?.(100); } catch {}
    if (!pingIsStaff) refreshFriendsOverview();
    const senderDisplay = (payload.senderName || "").trim() || payload.senderId || "Someone";
    const title = payload.mode === "group"
      ? `${payload.groupName || "Group"} · ${senderDisplay}`
      : senderDisplay;
    showIncomingMessageToast({
      title,
      preview: payload.preview || (getAppLang() === "id" ? "Pesan baru" : "New message"),
      mode: payload.mode,
      chatId: payload.chatId,
      senderId: payload.senderId,
      createdAt: payload.createdAt || nowIso,
      staffOnly: pingIsStaff
    });
  });
  userInboxChannel = ch;
  ch.subscribe((status) => {
    if (status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
      if (userInboxChannel === ch) {
        userInboxChannel = null;
        setTimeout(() => {
          if (currentProfile?.id && !document.hidden) connectUserInboxChannel();
        }, 2000);
      }
    }
  });
}

const RANDOM_SEARCH_PERSIST_KEY = "stranger_random_searching_v1";

function saveRandomSearchState(active) {
  try {
    if (active) {
      localStorage.setItem(RANDOM_SEARCH_PERSIST_KEY, JSON.stringify({
        active: true,
        startedAt: searchStartedAt || Date.now(),
        token: token || ""
      }));
    } else {
      localStorage.removeItem(RANDOM_SEARCH_PERSIST_KEY);
    }
  } catch {}
}

function getSavedRandomSearchState() {
  try {
    const raw = localStorage.getItem(RANDOM_SEARCH_PERSIST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.active) return null;
    if (Date.now() - (Number(parsed.startedAt) || 0) > 10 * 60 * 1000) {
      localStorage.removeItem(RANDOM_SEARCH_PERSIST_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function resumeRandomSearchIfNeeded() {
  if (conversationId) {
    saveRandomSearchState(false);
    return;
  }
  if (searching) {
    const overlay = $("randomMatchOverlay");
    if (overlay) overlay.hidden = false;
    if (token) {
      try {
        const res = await callFunction("check-match", { token });
        if (res?.matched && res?.conversationId) {
          playMatchSound();
          updatePartnerProfileFromPayload(res);
          await openChat(res.conversationId);
        }
      } catch {}
    }
    return;
  }
  const saved = getSavedRandomSearchState();
  if (!saved) return;
  if (!token && saved.token) {
    token = saved.token;
  }
  if (!token) {
    saveRandomSearchState(false);
    return;
  }
  cancelRequested = false;
  searchReady = true;
  setSearchingUI(true);
  if (saved.startedAt) {
    searchStartedAt = Number(saved.startedAt);
  }
  setSearchStatusText((getAppLang() === "id" ? "Mencari seseorang..." : "Looking for someone..."));
  try {
    const res = await callFunction("check-match", { token });
    if (res?.matched && res?.conversationId) {
      playMatchSound();
      updatePartnerProfileFromPayload(res);
      await openChat(res.conversationId);
      return;
    }
  } catch {}
  waitForMatch();
}

function handleAppForegroundSync() {
  if (!currentProfile?.id || document.hidden) return;
  connectUserInboxChannel();
  connectAppPresenceChannel();
  refreshFriendsOverview();
  if (activeChatMode === "friend") loadFriendMessages();
  if (activeChatMode === "group") loadGroupMessages();
  resumeRandomSearchIfNeeded();
}
document.addEventListener("visibilitychange", handleAppForegroundSync);
window.addEventListener("focus", handleAppForegroundSync);
window.addEventListener("online", handleAppForegroundSync);

async function disconnectUserInboxChannel() {
  knownChatTimestamps = null;
  outboundInboxChannels.forEach((entry) => {
    if (entry?.ch) supabase.removeChannel(entry.ch).catch(() => {});
  });
  outboundInboxChannels.clear();
  if (userInboxChannel) {
    const old = userInboxChannel;
    userInboxChannel = null;
    try {
      await supabase.removeChannel(old);
    } catch {}
  }
}

async function disconnectAppPresenceChannel() {
  onlineUsersSet.clear();
  disconnectUserInboxChannel().catch(() => {});
  if (appPresenceChannel) {
    const old = appPresenceChannel;
    appPresenceChannel = null;
    try {
      await supabase.removeChannel(old);
    } catch {}
  }
}
let friendsOverviewTimer = null;
const GLOBAL_CHANNEL_NAME = "stranger-global-room";
const GLOBAL_MESSAGES_TABLE = "global_messages";
const GLOBAL_LOCAL_CACHE_KEY = "stranger_global_messages_cache";
let globalChannel = null;
let globalRealtimeReady = false;
let globalDbAvailable = null;
let globalEdgeAvailable = null;
let globalPollTimer = null;
let globalReconnectTimer = null;
let pendingGlobalBroadcasts = [];
let globalTagWatcherChannel = null;
let globalTagPollTimer = null;
let globalUnreadTagCount = 0;
const globalProfileCache = new Map();
const globalProfileFetchPending = new Set();
const globalProfileFetchAttempted = new Set();
let pendingRegisterAvatarDataUrl = null;
let searchElapsedInterval = null;
let searchTipInterval = null;
let searchStartedAt = 0;
let homeStatusTimer = null;
let homeStatusFadeTimer = null;

function setHomeStatus(text, autoHideMs = 5000) {
  clearTimeout(homeStatusTimer);
  clearTimeout(homeStatusFadeTimer);
  homeStatusTimer = null;
  homeStatusFadeTimer = null;

  const el = $("homeStatus");
  if (!el) return;

  const cleanText = String(text || "").trim();
  if (!cleanText) {
    el.classList.remove("is-visible", "is-hiding");
    el.textContent = "";
    return;
  }

  el.classList.remove("is-visible", "is-hiding");
  el.textContent = cleanText;
  void el.offsetWidth;
  el.classList.add("is-visible");

  if (autoHideMs > 0) {
    homeStatusTimer = setTimeout(() => {
      el.classList.remove("is-visible");
      el.classList.add("is-hiding");
      homeStatusFadeTimer = setTimeout(() => {
        if (el.textContent === cleanText) {
          el.textContent = "";
          el.classList.remove("is-hiding");
        }
        homeStatusFadeTimer = null;
      }, 260);
      homeStatusTimer = null;
    }, autoHideMs);
  }
}

function getKeyboardPreference() {
  try {
    const val = localStorage.getItem(KEYBOARD_PREF_KEY);
    return val === "default" ? "default" : "stranger";
  } catch {
    return "stranger";
  }
}

function setKeyboardPreference(mode) {
  const normalized = mode === "default" ? "default" : "stranger";
  try {
    localStorage.setItem(KEYBOARD_PREF_KEY, normalized);
  } catch {
    // Abaikan jika storage diblokir
  }
  applyKeyboardPreference();
}

function applyKeyboardPreference() {
  const inputEl = $("messageInput");
  if (inputEl) inputEl.removeAttribute("inputmode");
}

function generateRandomProfileId(length = 7) {
  let suffix = "";
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const arr = new Uint32Array(length);
    crypto.getRandomValues(arr);
    for (let i = 0; i < length; i++) {
      suffix += RANDOM_ID_CHARS[arr[i] % RANDOM_ID_CHARS.length];
    }
  } else {
    for (let i = 0; i < length; i++) {
      suffix += RANDOM_ID_CHARS[Math.floor(Math.random() * RANDOM_ID_CHARS.length)];
    }
  }
  return `str-${suffix}`;
}

function normalizeProfileId(raw) {
  return String(raw || "").trim().toLowerCase();
}

async function hashPasswordForProfile(profileId, plainPassword) {
  const cleanId = normalizeProfileId(profileId);
  const pw = String(plainPassword || "");
  const payload = `${cleanId}::stranger_salt_v1::${pw}`;

  if (typeof crypto !== "undefined" && crypto.subtle && typeof crypto.subtle.digest === "function") {
    const encoder = new TextEncoder();
    const digestBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(payload));
    const bytes = Array.from(new Uint8Array(digestBuffer));
    return `sha256:${bytes.map((b) => b.toString(16).padStart(2, "0")).join("")}`;
  }

  let h1 = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    h1 ^= payload.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return `fnv1a:${(h1 >>> 0).toString(16).padStart(8, "0")}`;
}

const EYE_OPEN_ICON = '<svg class="btn-svg-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF_ICON = '<svg class="btn-svg-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';

function setPasswordToggleIcon(btn, visible) {
  if (!btn) return;
  btn.innerHTML = visible ? EYE_OFF_ICON : EYE_OPEN_ICON;
  btn.setAttribute("aria-label", visible ? (getAppLang() === "id" ? "Sembunyikan kata sandi" : "Hide password") : (getAppLang() === "id" ? "Tampilkan kata sandi" : "Show password"));
  btn.title = visible ? (getAppLang() === "id" ? "Sembunyikan kata sandi" : "Hide password") : (getAppLang() === "id" ? "Tampilkan kata sandi" : "Show password");
}

function bindPasswordVisibilityToggle(buttonId, inputId) {
  const btn = $(buttonId);
  const input = $(inputId);
  if (!btn || !input) return;

  setPasswordToggleIcon(btn, input.type !== "password");
  btn.addEventListener("click", () => {
    const willShow = input.type === "password";
    input.type = willShow ? "text" : "password";
    setPasswordToggleIcon(btn, willShow);
  });
}

function resetPasswordVisibilityToggle(buttonId, inputId) {
  const btn = $(buttonId);
  const input = $(inputId);
  if (input) input.type = "password";
  setPasswordToggleIcon(btn, false);
}

function getSavedProfileIds() {
  try {
    const raw = localStorage.getItem(SAVED_PROFILE_IDS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => typeof id === "string" && ID_REGEX.test(id));
  } catch {
    return [];
  }
}

function rememberProfileId(profileId) {
  const cleanId = normalizeProfileId(profileId);
  if (!ID_REGEX.test(cleanId)) return;
  try {
    const existing = getSavedProfileIds().filter((id) => id !== cleanId);
    const updated = [cleanId, ...existing].slice(0, 8);
    localStorage.setItem(SAVED_PROFILE_IDS_KEY, JSON.stringify(updated));
  } catch {
    // Abaikan jika storage penuh/diblokir
  }
}

const ACTIVE_PROFILE_HASH_KEY = "stranger_active_profile_hash";

function getActiveProfileHashStorage() {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_HASH_KEY) || "";
  } catch {
    return "";
  }
}

function setActiveProfileHashStorage(hash) {
  try {
    if (hash) localStorage.setItem(ACTIVE_PROFILE_HASH_KEY, hash);
    else localStorage.removeItem(ACTIVE_PROFILE_HASH_KEY);
  } catch {}
}

async function callProfileApi(action, extra = {}) {
  return await callFunction("profile-api", { action, ...extra });
}

function setActiveProfileIdStorage(profileId) {
  try {
    if (profileId) {
      localStorage.setItem(ACTIVE_PROFILE_ID_KEY, profileId);
    } else {
      localStorage.removeItem(ACTIVE_PROFILE_ID_KEY);
    }
  } catch {
    // Abaikan
  }
}

function getActiveProfileIdStorage() {
  try {
    const id = normalizeProfileId(localStorage.getItem(ACTIVE_PROFILE_ID_KEY));
    return ID_REGEX.test(id) ? id : null;
  } catch {
    return null;
  }
}

function setAuthStatus(text) {
  const el = $("authStatus");
  if (el) el.textContent = text || "";
}

async function openAvatarCropperModal(file) {
  if (!file) return null;

  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    throw new Error(getAppLang() === "id" ? "Foto profil harus berformat JPG, PNG, atau WebP." : "Profile photo must be JPG, PNG, or WebP.");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error(getAppLang() === "id" ? "Ukuran foto profil maksimal 10 MB." : "Profile photo size must be 10 MB or less.");
  }

  const bitmap = await createImageBitmap(file);
  const modal = $("avatarCropModal");
  const canvas = $("avatarCropCanvas");
  const zoomInput = $("avatarCropZoom");
  const resetBtn = $("avatarCropResetBtn");
  const cancelBtn = $("avatarCropCancelBtn");
  const closeBtn = $("avatarCropCloseBtn");
  const applyBtn = $("avatarCropApplyBtn");

  if (!modal || !canvas || !zoomInput || !applyBtn) {
    if (typeof bitmap.close === "function") bitmap.close();
    throw new Error(getAppLang() === "id" ? "Editor foto profil tidak tersedia." : "Profile photo editor is unavailable.");
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    if (typeof bitmap.close === "function") bitmap.close();
    throw new Error(getAppLang() === "id" ? "Gagal membuka editor foto." : "Failed to start photo editor.");
  }

  const zoomValueEl = $("avatarCropZoomValue");
  const zoomOutBtn = $("avatarCropZoomOutBtn");
  const zoomInBtn = $("avatarCropZoomInBtn");
  const stageSize = 268;
  const cropDiameter = 224;
  const cropRadius = cropDiameter / 2;
  const centerX = stageSize / 2;
  const centerY = stageSize / 2;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = stageSize * dpr;
  canvas.height = stageSize * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const baseScale = cropDiameter / Math.min(bitmap.width, bitmap.height);
  let zoom = 1;
  let offsetX = 0;
  let offsetY = 0;

  const clampOffsets = () => {
    const drawW = bitmap.width * baseScale * zoom;
    const drawH = bitmap.height * baseScale * zoom;
    const maxOffsetX = Math.max(0, (drawW - cropDiameter) / 2);
    const maxOffsetY = Math.max(0, (drawH - cropDiameter) / 2);
    offsetX = Math.min(maxOffsetX, Math.max(-maxOffsetX, offsetX));
    offsetY = Math.min(maxOffsetY, Math.max(-maxOffsetY, offsetY));
  };

  const drawPreview = () => {
    clampOffsets();
    ctx.clearRect(0, 0, stageSize, stageSize);

    const drawW = bitmap.width * baseScale * zoom;
    const drawH = bitmap.height * baseScale * zoom;
    const imgX = centerX - drawW / 2 + offsetX;
    const imgY = centerY - drawH / 2 + offsetY;

    ctx.drawImage(bitmap, imgX, imgY, drawW, drawH);

    // Modern slate translucent mask outside crop circle
    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.56)";
    ctx.beginPath();
    ctx.rect(0, 0, stageSize, stageSize);
    ctx.arc(centerX, centerY, cropRadius, 0, Math.PI * 2, true);
    ctx.fill();

    // Subtle rule-of-thirds guide ring inside crop
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(centerX, centerY, cropRadius * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Crisp outer blue accent + inner white ring
    ctx.strokeStyle = "rgba(59, 130, 246, 0.85)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, centerY, cropRadius + 1.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(centerX, centerY, cropRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (zoomValueEl) zoomValueEl.textContent = `${zoom.toFixed(1)}×`;
  };

  const applyZoomValue = (nextVal) => {
    zoom = Math.min(3.5, Math.max(1, Number(nextVal) || 1));
    zoomInput.value = String(zoom);
    drawPreview();
  };

  const handleZoomOut = () => applyZoomValue(zoom - 0.25);
  const handleZoomIn = () => applyZoomValue(zoom + 0.25);

  zoomInput.value = "1";
  drawPreview();
  modal.hidden = false;

  return new Promise((resolve, reject) => {
    const activePointers = new Map();
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let pinchStartDist = 0;
    let pinchStartZoom = 1;

    const getPinchDistance = () => {
      const pts = Array.from(activePointers.values());
      if (pts.length < 2) return 0;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    };

    const onPointerDown = (event) => {
      event.preventDefault();
      canvas.setPointerCapture(event.pointerId);
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (activePointers.size === 1) {
        dragging = true;
        lastX = event.clientX;
        lastY = event.clientY;
      } else if (activePointers.size === 2) {
        dragging = false;
        pinchStartDist = getPinchDistance();
        pinchStartZoom = zoom;
      }
    };

    const onPointerMove = (event) => {
      if (!activePointers.has(event.pointerId)) return;
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (activePointers.size === 2) {
        const dist = getPinchDistance();
        if (pinchStartDist > 0) {
          zoom = Math.min(3.5, Math.max(1, pinchStartZoom * (dist / pinchStartDist)));
          zoomInput.value = zoom.toFixed(2);
          drawPreview();
        }
      } else if (dragging && activePointers.size === 1) {
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        lastX = event.clientX;
        lastY = event.clientY;
        offsetX += dx;
        offsetY += dy;
        drawPreview();
      }
    };

    const onPointerUpOrCancel = (event) => {
      activePointers.delete(event.pointerId);
      if (activePointers.size === 1) {
        const remaining = Array.from(activePointers.values())[0];
        dragging = true;
        lastX = remaining.x;
        lastY = remaining.y;
      } else if (activePointers.size === 0) {
        dragging = false;
      }
    };

    const onZoomInput = () => {
      zoom = Math.min(3.5, Math.max(1, Number(zoomInput.value) || 1));
      drawPreview();
    };

    const onReset = () => {
      zoom = 1;
      offsetX = 0;
      offsetY = 0;
      zoomInput.value = "1";
      drawPreview();
    };

    const cleanup = () => {
      modal.hidden = true;
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUpOrCancel);
      canvas.removeEventListener("pointercancel", onPointerUpOrCancel);
      zoomInput.removeEventListener("input", onZoomInput);
      zoomOutBtn?.removeEventListener("click", handleZoomOut);
      zoomInBtn?.removeEventListener("click", handleZoomIn);
      resetBtn?.removeEventListener("click", onReset);
      cancelBtn?.removeEventListener("click", onCancel);
      closeBtn?.removeEventListener("click", onCancel);
      applyBtn.removeEventListener("click", onApply);
      modal.removeEventListener("click", onBackdropClick);
      document.removeEventListener("keydown", onKeyDown);
      if (typeof bitmap.close === "function") {
        bitmap.close();
      }
    };

    const onCancel = () => {
      cleanup();
      resolve(null);
    };

    const onBackdropClick = (event) => {
      if (event.target?.dataset?.cropClose === "true") {
        onCancel();
      }
    };

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        onCancel();
      }
    };

    const onApply = () => {
      try {
        clampOffsets();
        const outSize = 256;
        const ratio = outSize / cropDiameter;

        const outCanvas = document.createElement("canvas");
        outCanvas.width = outSize;
        outCanvas.height = outSize;
        const outCtx = outCanvas.getContext("2d");
        if (!outCtx) {
          throw new Error(getAppLang() === "id" ? "Gagal memproses hasil potongan foto." : "Failed to process cropped photo.");
        }

        const drawW = bitmap.width * baseScale * zoom * ratio;
        const drawH = bitmap.height * baseScale * zoom * ratio;
        const drawX = outSize / 2 - drawW / 2 + offsetX * ratio;
        const drawY = outSize / 2 - drawH / 2 + offsetY * ratio;

        outCtx.drawImage(bitmap, drawX, drawY, drawW, drawH);

        let dataUrl = outCanvas.toDataURL("image/jpeg", 0.82);
        if (dataUrl.length > 240000) {
          dataUrl = outCanvas.toDataURL("image/jpeg", 0.68);
        }
        if (dataUrl.length > 240000) {
          throw new Error(getAppLang() === "id" ? "Ukuran foto profil masih terlalu besar setelah dikompres. Pilih gambar lain." : "Profile photo is still too large after compression. Please choose another image.");
        }

        cleanup();
        resolve(dataUrl);
      } catch (err) {
        cleanup();
        reject(err);
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUpOrCancel);
    canvas.addEventListener("pointercancel", onPointerUpOrCancel);
    zoomInput.addEventListener("input", onZoomInput);
    zoomOutBtn?.addEventListener("click", handleZoomOut);
    zoomInBtn?.addEventListener("click", handleZoomIn);
    resetBtn?.addEventListener("click", onReset);
    cancelBtn?.addEventListener("click", onCancel);
    closeBtn?.addEventListener("click", onCancel);
    applyBtn.addEventListener("click", onApply);
    modal.addEventListener("click", onBackdropClick);
    document.addEventListener("keydown", onKeyDown);
  });
}

function renderAvatarElement(imgEl, fallbackEl, avatarUrl) {
  if (!imgEl || !fallbackEl) return;
  if (avatarUrl && typeof avatarUrl === "string" && avatarUrl.trim().length > 0) {
    imgEl.src = avatarUrl.trim();
    imgEl.hidden = false;
    fallbackEl.hidden = true;
  } else {
    imgEl.removeAttribute("src");
    imgEl.hidden = true;
    fallbackEl.hidden = false;
  }
}


/* === Shared Empty Avatar SVGs (v=20261423) === */
const EMPTY_USER_SVG = '<svg class="avatar-empty-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg>';
const EMPTY_GROUP_SVG = '<svg class="avatar-empty-svg is-group" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c0-3.2 2.7-5.5 6-5.5s6 2.3 6 5.5"/><circle cx="17" cy="9.5" r="2.6"/><path d="M16.5 14.3c2.6.2 4.5 2.1 4.5 4.7"/></svg>';

/* === Profile Metadata (Gender/Birthday) & Privacy Controls (v=20261420) === */
const PROFILE_META_STORAGE_KEY = "stranger_profile_meta_v1";
const DEFAULT_PROFILE_PRIVACY = {
  privacy_avatar: "everyone",
  privacy_id: "everyone",
  privacy_gender: "everyone",
  privacy_birthday: "everyone"
};

function getLocalProfileMeta(profileId = currentProfile?.id) {
  if (!profileId) return { gender: "", birthday: "", ...DEFAULT_PROFILE_PRIVACY };
  try {
    const raw = localStorage.getItem(PROFILE_META_STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : {};
    const saved = all?.[profileId] || {};
    return {
      gender: String(saved.gender || ""),
      birthday: String(saved.birthday || ""),
      privacy_avatar: saved.privacy_avatar || "everyone",
      privacy_id: saved.privacy_id || "everyone",
      privacy_gender: saved.privacy_gender || "everyone",
      privacy_birthday: saved.privacy_birthday || "everyone"
    };
  } catch {
    return { gender: "", birthday: "", ...DEFAULT_PROFILE_PRIVACY };
  }
}

function saveLocalProfileMeta(profileId, patch = {}) {
  if (!profileId) return;
  try {
    const raw = localStorage.getItem(PROFILE_META_STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : {};
    const prev = all?.[profileId] || {};
    all[profileId] = { ...prev, ...patch };
    localStorage.setItem(PROFILE_META_STORAGE_KEY, JSON.stringify(all));
  } catch {}
}

function getEffectiveProfileField(prof, field) {
  if (!prof) return "";
  if (prof[field] !== undefined && prof[field] !== null && prof[field] !== "") {
    return String(prof[field]);
  }
  if (prof.id && prof.id === currentProfile?.id) {
    const local = getLocalProfileMeta(prof.id);
    return String(local[field] || "");
  }
  return "";
}

function getEffectivePrivacyLevel(prof, privacyKey) {
  if (!prof) return "everyone";
  const serverVal = prof[privacyKey];
  if (serverVal === "everyone" || serverVal === "followers" || serverVal === "nobody") return serverVal;
  if (prof.id && prof.id === currentProfile?.id) {
    const local = getLocalProfileMeta(prof.id);
    const lv = local[privacyKey];
    return (lv === "everyone" || lv === "followers" || lv === "nobody") ? lv : "everyone";
  }
  return "everyone";
}

function formatGenderLabel(val) {
  const g = String(val || "").toLowerCase();
  if (g === "male") return getAppLang() === "id" ? "Laki-laki" : "Male";
  if (g === "female") return getAppLang() === "id" ? "Perempuan" : "Female";
  if (g === "other") return getAppLang() === "id" ? "Lainnya" : "Other";
  return "";
}

function formatBirthdayLabel(val) {
  const raw = String(val || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return "";
  const [y, m, d] = raw.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mName = months[(m - 1)] || "";
  return mName ? `${d} ${mName} ${y}` : raw;
}

function canViewerSeeField(privacyLevel, { isOwner = false, isFollowingTarget = false, isMutual = false } = {}) {
  if (isOwner) return true;
  if (privacyLevel === "nobody") return false;
  if (privacyLevel === "followers") return Boolean(isMutual || isFollowingTarget);
  return true;
}

function renderPersonalMetaChips(containerEl, genderVal, birthdayVal) {
  if (!containerEl) return;
  const gLabel = formatGenderLabel(genderVal);
  const bLabel = formatBirthdayLabel(birthdayVal);
  const chips = [];
  if (gLabel) {
    chips.push(`<span class="sp-personal-chip"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg>${escapeHtmlText(gLabel)}</span>`);
  }
  if (bLabel) {
    chips.push(`<span class="sp-personal-chip"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="3" y1="10" x2="21" y2="10"/></svg>${escapeHtmlText(bLabel)}</span>`);
  }
  containerEl.innerHTML = chips.join('<span class="sp-meta-dot" aria-hidden="true">·</span>');
  containerEl.hidden = chips.length === 0;
}

const userPrivacyMetaCache = new Map();
const userPrivacyMetaInFlight = new Set();

function getCachedPrivacyMeta(userId) {
  const cleanId = String(userId || "").trim();
  if (!cleanId) return null;
  return userPrivacyMetaCache.get(cleanId) || null;
}

function getViewerRelCtx(targetId) {
  const cleanId = String(targetId || "").trim();
  const isMutual = Boolean((friendsOverviewCache?.friends || []).some((f) => f.id === cleanId));
  const isFollowingTarget = isMutual || Boolean((friendsOverviewCache?.outgoingIds || []).includes(cleanId));
  return {
    isOwner: Boolean(cleanId && cleanId === currentProfile?.id),
    isFollowingTarget,
    isMutual
  };
}

function refreshVisiblePrivacyAvatars(targetId = "") {
  try {
    if (activeChatMode === "friend" && activeFriendChat?.id) {
      if (!targetId || activeFriendChat.id === targetId) {
        const pName = (partnerProfile?.display_name || activeFriendChat.profile?.display_name || "Friend").trim() || "Friend";
        const pRaw = partnerProfile?.avatar_url || activeFriendChat.profile?.avatar_url || null;
        configureChatHeaderUI("friend", pName, getVisibleUserAvatarUrl(activeFriendChat.id, pRaw));
      }
    }
    if (activeChatMode === "global" || activeChatMode === "group" || activeChatMode === "friend") {
      if (typeof refreshPartnerMessageHeaders === "function") refreshPartnerMessageHeaders();
    }
    const friends = friendsOverviewCache?.friends || [];
    friends.forEach((f, idx) => {
      if (!targetId || f.id === targetId) {
        const img = $(`friendRowImg_${idx}`);
        const fb = $(`friendRowFb_${idx}`);
        if (img && fb) renderAvatarElement(img, fb, getVisibleUserAvatarUrl(f.id, f.profile?.avatar_url));
      }
    });
    const reqs = friendsOverviewCache?.incomingRequests || [];
    reqs.forEach((r, idx) => {
      if (!targetId || r.senderId === targetId) {
        const img = $(`reqRowImg_${idx}`);
        const fb = $(`reqRowFb_${idx}`);
        if (img && fb) renderAvatarElement(img, fb, getVisibleUserAvatarUrl(r.senderId, r.profile?.avatar_url));
      }
    });
  } catch {}
}

async function fetchUserPrivacyMeta(userId, { force = false } = {}) {
  const cleanId = String(userId || "").trim();
  if (!cleanId || cleanId === currentProfile?.id) return null;
  const cached = userPrivacyMetaCache.get(cleanId);
  if (!force && cached?.fetchedAt && (Date.now() - cached.fetchedAt < 45000)) {
    return cached;
  }
  if (userPrivacyMetaInFlight.has(cleanId)) return cached || null;
  userPrivacyMetaInFlight.add(cleanId);
  try {
    const { data, error } = await supabase.rpc("get_profile_privacy_meta", { p_target_id: cleanId });
    const row = !error ? (Array.isArray(data) ? data[0] : data) : null;
    if (row && typeof row === "object") {
      const entry = {
        gender: row.gender || "",
        birthday: row.birthday || "",
        privacy_avatar: row.privacy_avatar || "everyone",
        privacy_id: row.privacy_id || "everyone",
        privacy_gender: row.privacy_gender || "everyone",
        privacy_birthday: row.privacy_birthday || "everyone",
        fetchedAt: Date.now()
      };
      userPrivacyMetaCache.set(cleanId, entry);
      refreshVisiblePrivacyAvatars(cleanId);
      return entry;
    }
  } catch {}
  finally {
    userPrivacyMetaInFlight.delete(cleanId);
  }
  return cached || null;
}

function getVisibleUserAvatarUrl(userId, rawUrl) {
  const url = (rawUrl && typeof rawUrl === "string") ? rawUrl.trim() : "";
  if (!url) return null;
  const cleanId = String(userId || "").trim();
  if (!cleanId || cleanId === currentProfile?.id) return url;
  const meta = userPrivacyMetaCache.get(cleanId);
  const isFresh = meta?.fetchedAt && (Date.now() - meta.fetchedAt < 45000);
  if (!meta || !isFresh) {
    fetchUserPrivacyMeta(cleanId);
  }
  const privacyLevel = meta?.privacy_avatar || "everyone";
  return canViewerSeeField(privacyLevel, getViewerRelCtx(cleanId)) ? url : null;
}

async function syncProfilePrivacyToServer(patch) {
  if (!currentProfile?.id) return false;
  saveLocalProfileMeta(currentProfile.id, patch);
  Object.assign(currentProfile, patch);
  const pHash = currentProfile.password_hash || getActiveProfileHashStorage() || "";
  try {
    const { data, error } = await supabase.rpc("update_profile_privacy_meta", {
      p_id: currentProfile.id,
      p_password_hash: pHash,
      p_patch: patch
    });
    if (!error && data === true) return true;
  } catch {}
  try {
    const { error } = await supabase.from("stranger_profiles").update(patch).eq("id", currentProfile.id);
    if (!error) return true;
  } catch {}
  return false;
}

function renderHubProfileUI(profile) {
  if (!profile) return;
  const displayName = (profile.display_name || "").trim() || "Member";
  const bio = (profile.bio || "").trim() || t("prof_no_bio");

  if ($("hubDisplayName")) $("hubDisplayName").textContent = displayName;
  if ($("hubProfileId")) $("hubProfileId").textContent = profile.id;
  if ($("hubBioText")) $("hubBioText").textContent = bio;

  if ($("hubFollowersCount")) {
    $("hubFollowersCount").textContent = String(Number(profile.followers_count) || 0);
  }
  if ($("hubFollowingCount")) {
    $("hubFollowingCount").textContent = String(Number(profile.following_count) || 0);
  }
  if ($("hubLikesCount")) {
    const knownLikes = Math.max(Number(profile.likes_count) || 0, Number(window.__strangerMyPostLikes) || 0);
    $("hubLikesCount").textContent = String(knownLikes);
  }

  renderAvatarElement(
    $("hubAvatarImg"),
    $("hubAvatarFallback"),
    profile.avatar_url
  );
  renderPersonalMetaChips(
    $("hubPersonalMetaRow"),
    getEffectiveProfileField(profile, "gender"),
    getEffectiveProfileField(profile, "birthday")
  );
  if (activeChatMode !== "global") {
    startGlobalTagWatcher();
  }
  startFriendsOverviewLoop();
  refreshFriendStories().then(() => {
    if ($("hubScreen")?.classList.contains("active") && activeHubTab === "chats") {
      renderStoriesTray();
    }
  }).catch(() => {});
}

function stopPartnerProfileSyncLoop() {
  if (partnerProfileSyncTimer) {
    clearInterval(partnerProfileSyncTimer);
    partnerProfileSyncTimer = null;
  }
}

function resetPartnerProfileState() {
  stopPartnerProfileSyncLoop();
  partnerProfile = null;
  partnerProfileFetchedForId = null;
}

async function fetchPartnerProfileById(partnerId) {
  const cleanId = String(partnerId || "").trim();
  if (!cleanId || cleanId === currentProfile?.id) return;
  if (partnerProfileFetchedForId === cleanId && partnerProfile?.avatar_url) return;

  partnerProfileFetchedForId = cleanId;

  try {
    const res = await callProfileApi("get_public_profile", { targetId: cleanId });
    const data = res?.profile;
    if (!data) return;

    const nextName = (data.display_name || "").trim();
    const nextAvatar = (data.avatar_url || "").trim();

    partnerProfile = {
      id: data.id,
      display_name: nextName || partnerProfile?.display_name || "Stranger",
      avatar_url: nextAvatar || partnerProfile?.avatar_url || null,
      bio: (data.bio || "").trim()
    };

    refreshPartnerMessageHeaders();
    syncRandomHeaderAvatar();
  } catch (err) {
    console.warn("Gagal mengambil profil lawan bicara:", err);
  }
}

async function broadcastMyProfile(options = {}) {
  const { requestReply = true } = options;
  if (!channel || !realtimeReady || !currentProfile) return;

  const avatarUrl = (currentProfile.avatar_url || "").trim();
  const inlineAvatar = avatarUrl.length <= 28000 ? avatarUrl : null;

  try {
    await channel.send({
      type: "broadcast",
      event: "profile_sync",
      payload: {
        senderId: currentProfile.id,
        display_name: (currentProfile.display_name || "").trim() || "Stranger",
        avatar_url: inlineAvatar,
        hasAvatar: Boolean(avatarUrl),
        requestReply: Boolean(requestReply)
      }
    });
  } catch (err) {
    console.warn("Sinkronisasi profil gagal:", err);
  }
}

function startPartnerProfileSyncLoop() {
  stopPartnerProfileSyncLoop();
  let attempts = 0;

  partnerProfileSyncTimer = setInterval(() => {
    attempts += 1;

    if (!conversationId || !realtimeReady || partnerProfile?.id || attempts > 12) {
      stopPartnerProfileSyncLoop();
      return;
    }

    broadcastMyProfile({ requestReply: true });
  }, 3000);
}

function updatePartnerProfileFromPayload(result) {
  const candidate = result?.partner || result?.partnerProfile || null;
  const candidateId = (
    candidate?.id ||
    result?.partnerId ||
    result?.partner_id ||
    ""
  ).trim();

  if (candidate && typeof candidate === "object") {
    const nextName = (candidate.display_name || candidate.name || "").trim();
    const nextAvatar = (candidate.avatar_url || candidate.avatar || "").trim();

    if (nextName || nextAvatar || candidateId) {
      partnerProfile = {
        id: candidateId || partnerProfile?.id || null,
        display_name: nextName || partnerProfile?.display_name || "Stranger",
        avatar_url: nextAvatar || partnerProfile?.avatar_url || null
      };

      refreshPartnerMessageHeaders();
    }
  }

  if (candidateId && (!partnerProfile?.avatar_url || !partnerProfile?.display_name || partnerProfile.display_name === "Stranger")) {
    fetchPartnerProfileById(candidateId);
  }
}

async function fetchGlobalSenderProfile(senderId, force = false) {
  const cleanId = String(senderId || "").trim();
  if (!cleanId || cleanId === currentProfile?.id) return;
  const cached = globalProfileCache.get(cleanId);
  const isFresh = cached && cached.fetchedAt && (Date.now() - cached.fetchedAt < 60000);
  if (globalProfileFetchPending.has(cleanId)) return;
  if (!force && (isFresh || (!cached && globalProfileFetchAttempted.has(cleanId)))) return;

  globalProfileFetchPending.add(cleanId);
  globalProfileFetchAttempted.add(cleanId);
  try {
    const res = await callProfileApi("get_public_profile", { targetId: cleanId });
    const data = res?.profile;
    if (!data) return;

    globalProfileCache.set(cleanId, {
      display_name: (data.display_name || "").trim() || "Stranger",
      avatar_url: (data.avatar_url || "").trim() || null,
      fetchedAt: Date.now()
    });

    refreshGlobalSenderHeaders(cleanId);
  } catch (err) {
    console.warn("Gagal mengambil profil pengirim global:", err);
  } finally {
    globalProfileFetchPending.delete(cleanId);
  }
}

function refreshGlobalSenderHeaders(senderId) {
  document.querySelectorAll(".message:not(.mine)").forEach((item) => {
    const id = item.dataset.messageId;
    const msg = id ? messageCache.get(id) : null;
    if (!msg || String(msg.sender_id || "").trim() !== senderId) return;

    const { name, avatarUrl } = resolveMessageSenderInfo(msg);
    const nameEl = item.querySelector(".message-sender-name");
    const imgEl = item.querySelector(".message-sender-avatar img");
    const fallbackEl = item.querySelector(".message-sender-avatar-fallback");

    if (nameEl) nameEl.textContent = name;
    renderAvatarElement(imgEl, fallbackEl, avatarUrl);
  });
  syncRandomHeaderAvatar();
}


function renderMessageTextWithClickableIds(container, rawText) {
  const text = String(rawText ?? "");
  const idPattern = /(@)?\b(str-[a-z0-9]{6,10})\b/gi;
  let lastIndex = 0;
  let match;
  let foundAny = false;

  while ((match = idPattern.exec(text)) !== null) {
    foundAny = true;
    if (match.index > lastIndex) {
      container.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }
    const hasAt = Boolean(match[1]);
    const matchedId = match[2].toLowerCase();
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = hasAt ? "chat-id-chip is-mention" : "chat-id-chip";
    chip.title = matchedId === currentProfile?.id ? (getAppLang() === "id" ? "Salin ID-mu" : "Copy your ID") : (getAppLang() === "id" ? "Lihat profil" : "View profile");
    if (hasAt) {
      chip.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/></svg>`;
    } else {
      chip.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 19.5c1.5-3.2 4-4.8 7-4.8s5.5 1.6 7 4.8"/></svg>`;
    }
    chip.appendChild(document.createTextNode(matchedId));
    chip.addEventListener("click", (e) => {
      e.stopPropagation();
      if (matchedId === currentProfile?.id) {
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(matchedId).catch(() => {});
        }
        setChatNotice("Your ID copied: " + matchedId, 2200);
        return;
      }
      openUserMiniProfile(matchedId, matchedId, null);
    });
    container.appendChild(chip);
    lastIndex = match.index + match[0].length;
  }

  if (!foundAny) {
    container.textContent = text;
    return;
  }
  if (lastIndex < text.length) {
    container.appendChild(document.createTextNode(text.slice(lastIndex)));
  }
}

function bindShareMyIdAction() {
  const btn = $("shareMyIdBtn");
  if (!btn || btn._boundShareId) return;
  btn._boundShareId = true;
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    closeAttachMenu();
    if (activeChatMode !== "random" || !currentProfile?.id) return;
    const input = $("messageInput");
    if (!input) return;
    input.value = `My STRANGER ID: ${currentProfile.id}`;
    if (typeof updateSendButtonState === "function") updateSendButtonState();
    sendMessage();
  });
}
bindShareMyIdAction();

function resolveMessageSenderInfo(message) {
  if (activeChatMode === "random") {
    return {
      name: message?.isMine ? (getAppLang() === "id" ? "Kamu" : "You") : "Stranger",
      avatarUrl: null
    };
  }

  if (message?.isMine) {
    return {
      name: (currentProfile?.display_name || "").trim() || "You",
      avatarUrl: (currentProfile?.avatar_url || "").trim() || null
    };
  }

  const senderId = String(message?.sender_id || "").trim();
  const cachedGlobal = senderId ? globalProfileCache.get(senderId) : null;

  const preferGlobalLive = activeChatMode === "global" && Boolean(cachedGlobal);
  const msgName = (
    (preferGlobalLive ? cachedGlobal?.display_name : "") ||
    message?.sender_name ||
    message?.display_name ||
    message?.sender_profile?.display_name ||
    cachedGlobal?.display_name ||
    ""
  ).trim();
  const msgAvatar = (
    (preferGlobalLive ? cachedGlobal?.avatar_url : "") ||
    message?.sender_avatar ||
    message?.avatar_url ||
    message?.sender_profile?.avatar_url ||
    cachedGlobal?.avatar_url ||
    ""
  ).trim();

  if (activeChatMode === "global" && senderId && senderId !== currentProfile?.id) {
    const isFresh = cachedGlobal?.fetchedAt && (Date.now() - cachedGlobal.fetchedAt < 60000);
    if (!cachedGlobal || !isFresh) {
      fetchGlobalSenderProfile(senderId);
    }
  }

  let groupMember = null;
  if (activeChatMode === "group" && senderId && Array.isArray(activeGroupChat?.members)) {
    groupMember = activeGroupChat.members.find((m) => m.id === senderId) || null;
  }

  if (activeChatMode === "group") {
    const rawGroupAvatar = (groupMember?.avatar_url || "").trim() || (cachedGlobal?.avatar_url || "").trim() || msgAvatar || null;
    return {
      name: (groupMember?.display_name || "").trim() || (cachedGlobal?.display_name || "").trim() || msgName || "Stranger",
      avatarUrl: getVisibleUserAvatarUrl(senderId, rawGroupAvatar)
    };
  }

  if (activeChatMode === "global") {
    const liveGlobalAvatar = (cachedGlobal && cachedGlobal.fetchedAt > 0) ? ((cachedGlobal.avatar_url || "").trim() || null) : null;
    return {
      name: msgName || "Stranger",
      avatarUrl: getVisibleUserAvatarUrl(senderId, liveGlobalAvatar)
    };
  }

  // Friend DM & Stranger 1-on-1 chat: prefer live partnerProfile over old message snapshot
  const dmTargetId = senderId || partnerProfile?.id || activeFriendChat?.id || "";
  return {
    name: (partnerProfile?.display_name || "").trim() || msgName || "Stranger",
    avatarUrl: getVisibleUserAvatarUrl(dmTargetId, (partnerProfile?.avatar_url || "").trim() || msgAvatar || null)
  };
}

function createMessageSenderBar(message) {
  const { name, avatarUrl } = resolveMessageSenderInfo(message);

  const bar = document.createElement("div");
  bar.className = "message-sender-bar";

  const avatarWrap = document.createElement("div");
  avatarWrap.className = "message-sender-avatar";

  const avatarImg = document.createElement("img");
  avatarImg.alt = `${name} photo`;
  avatarImg.hidden = true;

  const avatarFallback = document.createElement("span");
  avatarFallback.className = "message-sender-avatar-fallback";
  avatarFallback.innerHTML = EMPTY_USER_SVG;

  renderAvatarElement(avatarImg, avatarFallback, avatarUrl);
  avatarWrap.append(avatarImg, avatarFallback);
  if ((activeChatMode === "global" || activeChatMode === "group") && !message?.isMine && message?.sender_id) {
    avatarWrap.classList.add("is-clickable");
    avatarWrap.title = "View profile";
    avatarWrap.addEventListener("click", (e) => {
      e.stopPropagation();
      openUserMiniProfile(message.sender_id, name, avatarUrl);
    });
  }

  const nameEl = document.createElement("span");
  nameEl.className = "message-sender-name";
  nameEl.textContent = name;

  bar.append(avatarWrap, nameEl);
  return bar;
}

function refreshPartnerMessageHeaders() {
  document.querySelectorAll(".message:not(.mine)").forEach((item) => {
    const id = item.dataset.messageId;
    const msg = id ? messageCache.get(id) : null;
    if (!msg) return;

    const { name, avatarUrl } = resolveMessageSenderInfo(msg);
    const nameEl = item.querySelector(".message-sender-name");
    const imgEl = item.querySelector(".message-sender-avatar img");
    const fallbackEl = item.querySelector(".message-sender-avatar-fallback");

    if (nameEl) nameEl.textContent = name;
    renderAvatarElement(imgEl, fallbackEl, avatarUrl);
  });
}

function refreshMyMessageHeaders() {
  document.querySelectorAll(".message.mine").forEach((item) => {
    const id = item.dataset.messageId;
    const msg = id ? messageCache.get(id) : null;
    const { name, avatarUrl } = resolveMessageSenderInfo(msg || { isMine: true });

    const nameEl = item.querySelector(".message-sender-name");
    const imgEl = item.querySelector(".message-sender-avatar img");
    const fallbackEl = item.querySelector(".message-sender-avatar-fallback");

    if (nameEl) nameEl.textContent = name;
    renderAvatarElement(imgEl, fallbackEl, avatarUrl);
  });
}

function updateActiveChatBannerUI() {
  const resumeBtn = $("resumeActiveChatBtn");
  if (resumeBtn) {
    resumeBtn.hidden = true;
  }
  const hasActiveChat = Boolean(conversationId);
  if (typeof renderFriendsScreenList === "function" && activeHubTab === "chats") {
    try { renderFriendsScreenList(); } catch {}
  }

  if (hasActiveChat) {
    resumeBtn.classList.add("is-active-chat");
  } else {
    resumeBtn.classList.remove("is-active-chat");
  }
}

function renderSavedIdsUI() {
  const box = $("savedIdsBox");
  const list = $("savedIdsList");
  if (!box || !list) return;

  const ids = getSavedProfileIds();
  list.replaceChildren();

  if (ids.length === 0) {
    box.hidden = true;
    return;
  }

  box.hidden = false;
  ids.forEach((id) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "saved-id-pill";
    btn.textContent = id;
    btn.addEventListener("click", () => {
      if ($("loginIdInput")) {
        $("loginIdInput").value = id;
      }
      if ($("loginPasswordInput")) {
        $("loginPasswordInput").value = "";
        $("loginPasswordInput").focus();
      }
      setAuthStatus(`ID ${id} selected. Enter your password and tap Log In.`);
    });
    list.appendChild(btn);
  });
}

function setAuthTab(tabName) {
  const isLogin = tabName === "login";

  if ($("showLoginTabBtn")) {
    $("showLoginTabBtn").classList.toggle("is-active", isLogin);
  }
  if ($("showRegisterTabBtn")) {
    $("showRegisterTabBtn").classList.toggle("is-active", !isLogin);
  }

  if ($("loginIdForm")) $("loginIdForm").hidden = !isLogin;
  if ($("registerProfileForm")) $("registerProfileForm").hidden = isLogin;
  setAuthStatus("");

  if (!isLogin) {
    prepareNewRegisterForm();
  } else {
    renderSavedIdsUI();
  }
}

function openAuthModal(tabName) {
  setAuthTab(tabName);

  const modal = $("authModal");
  if (modal) {
    modal.hidden = false;
  }

  requestAnimationFrame(() => {
    if (tabName === "login") {
      $("loginIdInput")?.focus();
    } else {
      $("regDisplayNameInput")?.focus();
    }
  });
}

function closeAuthModal() {
  const modal = $("authModal");
  const wasOpen = modal && !modal.hidden;
  if (modal) {
    modal.hidden = true;
  }
  if (wasOpen) syncPopBackSentinel("authModal");

  if ($("loginIdForm")) $("loginIdForm").hidden = true;
  if ($("registerProfileForm")) $("registerProfileForm").hidden = true;
  $("showLoginTabBtn")?.classList.remove("is-active");
  $("showRegisterTabBtn")?.classList.remove("is-active");
  setAuthStatus("");
}

async function generateUniqueProfileId() {
  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = generateRandomProfileId(7);
    const res = await callProfileApi("check_id_available", { candidateId: candidate });
    if (res?.available) {
      return candidate;
    }
  }
  return `${generateRandomProfileId(8)}`;
}

async function prepareNewRegisterForm() {
  pendingRegisterAvatarDataUrl = null;
  if ($("regAvatarInput")) $("regAvatarInput").value = "";
  if ($("regClearAvatarBtn")) $("regClearAvatarBtn").hidden = true;
  if ($("regPickAvatarBtn")) $("regPickAvatarBtn").hidden = false;
  if ($("regPasswordInput")) $("regPasswordInput").value = "";
  resetPasswordVisibilityToggle("toggleRegPassBtn", "regPasswordInput");
  renderAvatarElement($("regAvatarPreview"), $("regAvatarFallback"), null);

  if ($("registerGeneratedId")) {
    $("registerGeneratedId").textContent = "str-......";
  }

  try {
    await getAuthSession();
    const freshId = await generateUniqueProfileId();
    if ($("registerGeneratedId")) {
      $("registerGeneratedId").textContent = freshId;
    }
  } catch (err) {
    const fallbackId = generateRandomProfileId(7);
    if ($("registerGeneratedId")) {
      $("registerGeneratedId").textContent = fallbackId;
    }
    console.warn("Generate ID warning:", err);
  }
}

async function enterHubWithProfile(profile, noticeText = "") {
  currentProfile = profile;
  setActiveProfileIdStorage(profile.id);
  if (profile.password_hash) setActiveProfileHashStorage(profile.password_hash);
  rememberProfileId(profile.id);
  renderHubProfileUI(profile);
  updateActiveChatBannerUI();
  closeAuthModal();
  setHomeStatus(noticeText);
  showScreen("hubScreen");
  connectAppPresenceChannel();
}

async function loginWithProfileCredentials(rawId, rawPassword) {
  const cleanId = normalizeProfileId(rawId);
  const password = String(rawPassword || "");

  if (!cleanId) {
    setAuthStatus((getAppLang() === "id" ? "Masukkan ID profilmu terlebih dahulu." : "Please enter your profile ID first."));
    return;
  }

  if (!ID_REGEX.test(cleanId)) {
    setAuthStatus("ID format must look like str-k9m4x2 (6–10 lowercase letters & numbers).");
    return;
  }

  if (!password) {
    setAuthStatus((getAppLang() === "id" ? "Masukkan kata sandi akunmu terlebih dahulu." : "Please enter your account password first."));
    $("loginPasswordInput")?.focus();
    return;
  }

  if ($("loginSubmitBtn")) $("loginSubmitBtn").disabled = true;
  setAuthStatus("Checking ID and password...");

  try {
    await getAuthSession();
    const inputHash = await hashPasswordForProfile(cleanId, password);
    const res = await callProfileApi("login", {
      profileId: cleanId,
      passwordHash: inputHash,
      passwordLength: password.length
    });
    if (!res?.success || !res?.profile) {
      throw new Error(res?.error || (getAppLang() === "id" ? "ID atau kata sandi salah." : "Incorrect ID or password."));
    }
    const profile = { ...res.profile, password_hash: inputHash };

    if ($("loginPasswordInput")) $("loginPasswordInput").value = "";
    resetPasswordVisibilityToggle("toggleLoginPassBtn", "loginPasswordInput");
    await enterHubWithProfile(
      profile,
      res.legacyActivated ? "Legacy account password set. You can change it anytime in Settings." : ""
    );
  } catch (err) {
    setAuthStatus(err.message || (getAppLang() === "id" ? "Gagal masuk." : "Log in failed."));
  } finally {
    if ($("loginSubmitBtn")) $("loginSubmitBtn").disabled = false;
  }
}

async function handleRegisterSubmit(event) {
  event.preventDefault();

  const generatedId = normalizeProfileId($("registerGeneratedId")?.textContent);
  const profileId = ID_REGEX.test(generatedId) ? generatedId : generateRandomProfileId(7);
  const rawName = String($("regDisplayNameInput")?.value || "").trim().slice(0, 30);
  const displayName = rawName || "Member";
  const password = String($("regPasswordInput")?.value || "");
  const bio = String($("regBioInput")?.value || "").trim().slice(0, 140);
  const avatarUrl = pendingRegisterAvatarDataUrl || null;

  if (password.length < MIN_PASSWORD_LENGTH) {
    setAuthStatus(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    $("regPasswordInput")?.focus();
    return;
  }

  if ($("registerSubmitBtn")) $("registerSubmitBtn").disabled = true;
  setAuthStatus("Creating new profile...");

  try {
    await getAuthSession();
    const passwordHash = await hashPasswordForProfile(profileId, password);

    const res = await callProfileApi("register", {
      profileId,
      displayName,
      bio,
      avatarUrl,
      passwordHash
    });
    if (!res?.success || !res?.profile) {
      throw new Error(res?.error || (getAppLang() === "id" ? "Gagal mendaftarkan profil." : "Failed to register profile."));
    }
    const data = { ...res.profile, password_hash: passwordHash };

    if ($("regDisplayNameInput")) $("regDisplayNameInput").value = "";
    if ($("regPasswordInput")) $("regPasswordInput").value = "";
    resetPasswordVisibilityToggle("toggleRegPassBtn", "regPasswordInput");
    if ($("regBioInput")) $("regBioInput").value = "";
    pendingRegisterAvatarDataUrl = null;
    if ($("regAvatarInput")) $("regAvatarInput").value = "";

    await enterHubWithProfile(data);
  } catch (err) {
    setAuthStatus(err.message || (getAppLang() === "id" ? "Gagal mendaftar." : "Sign up failed."));
  } finally {
    if ($("registerSubmitBtn")) $("registerSubmitBtn").disabled = false;
  }
}

async function openEditProfileModal() {
  if (!currentProfile) return;

  let draftAvatar = currentProfile.avatar_url || null;
  const initialName = currentProfile.display_name || "";
  const initialBio = currentProfile.bio || "";
  const initialGender = getEffectiveProfileField(currentProfile, "gender");
  const initialBirthday = getEffectiveProfileField(currentProfile, "birthday");
  const bParts = /^(\d{4})-(\d{2})-(\d{2})$/.test(initialBirthday) ? initialBirthday.split("-") : ["", "", ""];
  const initBYear = bParts[0] || "";
  const initBMonth = bParts[1] || "";
  const initBDay = bParts[2] || "";

  const html = `
    <div class="edit-profile-modal-body">
      <div class="edit-avatar-hero">
        <div class="avatar-tap-wrap edit-avatar-menu-host" id="modalAvatarTapWrap">
          <div class="avatar-preview-circle xlarge" id="modalAvatarWrap" role="button" tabindex="0" aria-label="Profile photo options">
            <img id="modalAvatarImg" alt="Profile photo" hidden>
            <span id="modalAvatarFallback" class="avatar-fallback"><svg class="avatar-empty-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg></span>
          </div>
          <input
            type="file"
            id="modalAvatarInput"
            accept="image/jpeg,image/png,image/webp"
            hidden
          >
          <div id="editAvatarMenu" class="edit-avatar-popover" role="menu" hidden>
            <button id="editAvatarOptView" class="edit-avatar-opt" type="button" role="menuitem" ${draftAvatar ? '' : 'hidden'}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <span>${getAppLang() === "id" ? "Lihat foto" : "View photo"}</span>
            </button>
            <button id="editAvatarOptChange" class="edit-avatar-opt" type="button" role="menuitem">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
              <span>${getAppLang() === "id" ? "Ubah foto" : "Change photo"}</span>
            </button>
            <button id="editAvatarOptRemove" class="edit-avatar-opt is-danger" type="button" role="menuitem" ${draftAvatar ? '' : 'hidden'}>
              ${APP_SVG_ICONS.trash}
              <span>${getAppLang() === "id" ? "Hapus foto" : "Remove photo"}</span>
            </button>
          </div>
        </div>
        <p class="edit-avatar-hint">${getAppLang() === "id" ? "Ketuk foto untuk opsi" : "Tap photo for options"}</p>
      </div>

      <div class="sheet-input-group">
        <div class="sheet-input-cell">
          <div class="field-label-row">
            <label class="auth-label" for="editDisplayNameInput">${getAppLang() === "id" ? "Nama Tampilan" : "Display Name"}</label>
            <span id="editNameCounter" class="field-char-counter">${initialName.length}/30</span>
          </div>
          <input
            id="editDisplayNameInput"
            class="auth-input full-width"
            type="text"
            maxlength="30"
            value="${escapeHtmlAttr(initialName)}"
            placeholder="${getAppLang() === "id" ? "Opsional, mis. Alex" : "Optional, e.g. Alex"}"
          >
        </div>

        <div class="sheet-input-cell">
          <div class="field-label-row">
            <label class="auth-label" for="editBioInput">Bio</label>
            <span id="editBioCounter" class="field-char-counter">${initialBio.length}/140</span>
          </div>
          <textarea
            id="editBioInput"
            class="auth-textarea"
            rows="3"
            maxlength="140"
            placeholder="${getAppLang() === "id" ? "Catatan singkat tentang dirimu..." : "A short note about yourself..."}"
          >${escapeHtmlText(initialBio)}</textarea>
        </div>

        <div class="sheet-input-cell">
          <div class="field-label-row">
            <label class="auth-label" for="editGenderSelect">${getAppLang() === "id" ? "Jenis Kelamin" : "Gender"}</label>
          </div>
          <select id="editGenderSelect" class="sheet-select-field">
            <option value="" ${initialGender === "" ? "selected" : ""}>${getAppLang() === "id" ? "Memilih tidak menyebutkan" : "Prefer not to say"}</option>
            <option value="male" ${initialGender === "male" ? "selected" : ""}>${getAppLang() === "id" ? "Laki-laki" : "Male"}</option>
            <option value="female" ${initialGender === "female" ? "selected" : ""}>${getAppLang() === "id" ? "Perempuan" : "Female"}</option>
            <option value="other" ${initialGender === "other" ? "selected" : ""}>${getAppLang() === "id" ? "Lainnya" : "Other"}</option>
          </select>
        </div>

        <div class="sheet-input-cell">
          <div class="field-label-row">
            <label class="auth-label" for="editBirthdayInput">${getAppLang() === "id" ? "Tanggal Lahir" : "Birthday"}</label>
          </div>
          <div class="birthday-typed-row">
            <input id="editBirthDay" class="birthday-typed-input" type="text" inputmode="numeric" maxlength="2" placeholder="DD" value="${escapeHtmlAttr(initBDay)}" aria-label="Birth day">
            <span class="birthday-typed-sep">/</span>
            <input id="editBirthMonth" class="birthday-typed-input" type="text" inputmode="numeric" maxlength="2" placeholder="MM" value="${escapeHtmlAttr(initBMonth)}" aria-label="Birth month">
            <span class="birthday-typed-sep">/</span>
            <input id="editBirthYear" class="birthday-typed-input is-year" type="text" inputmode="numeric" maxlength="4" placeholder="YYYY" value="${escapeHtmlAttr(initBYear)}" aria-label="Birth year">
          </div>
        </div>
      </div>

      <div id="editProfileError" class="status auth-status"></div>
    </div>
  `;

  if (modalResolver) {
    closeModal(null);
  }

  $("modalTitle").textContent = getAppLang() === "id" ? "Edit Profil" : "Edit Profile";
  $("modalBody").innerHTML = html;
  $("modalActions").innerHTML = "";
  $("appModal").classList.add("is-fullpage");
  pushBackSentinel("appModal");
  renderAvatarElement($("settingsStripAvatarImg"), $("settingsStripAvatarFallback"), currentProfile.avatar_url);
  $("settingsCopyIdBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(currentProfile.id);
      if ($("settingsStatusText")) $("settingsStatusText").textContent = getAppLang() === "id" ? "ID disalin." : "ID copied to clipboard.";
    } catch {
      if ($("settingsStatusText")) $("settingsStatusText").textContent = getAppLang() === "id" ? `ID Kamu: ${currentProfile.id}` : `Your ID: ${currentProfile.id}`;
    }
  });

  renderAvatarElement($("modalAvatarImg"), $("modalAvatarFallback"), draftAvatar);

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "modal-action-btn";
  cancelBtn.textContent = getAppLang() === "id" ? "Batal" : "Cancel";
  cancelBtn.addEventListener("click", () => closeModal(null));

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "modal-action-btn primary";
  saveBtn.textContent = getAppLang() === "id" ? "Simpan Perubahan" : "Save Changes";

  $("modalActions").append(cancelBtn, saveBtn);

  const fileInput = $("modalAvatarInput");
  const avatarMenu = $("editAvatarMenu");
  const optView = $("editAvatarOptView");
  const optChange = $("editAvatarOptChange");
  const optRemove = $("editAvatarOptRemove");
  const errEl = $("editProfileError");

  const syncAvatarMenuOpts = () => {
    if (optView) optView.hidden = !draftAvatar;
    if (optRemove) optRemove.hidden = !draftAvatar;
  };
  const closeAvatarMenu = () => {
    if (avatarMenu) avatarMenu.hidden = true;
  };

  $("editDisplayNameInput")?.addEventListener("input", (e) => {
    if ($("editNameCounter")) $("editNameCounter").textContent = `${e.target.value.length}/30`;
  });
  $("editBioInput")?.addEventListener("input", (e) => {
    if ($("editBioCounter")) $("editBioCounter").textContent = `${e.target.value.length}/140`;
  });

  $("modalAvatarWrap")?.addEventListener("click", (e) => {
    e.stopPropagation();
    syncAvatarMenuOpts();
    if (avatarMenu) avatarMenu.hidden = !avatarMenu.hidden;
  });

  optView?.addEventListener("click", (e) => {
    e.stopPropagation();
    closeAvatarMenu();
    if (draftAvatar && typeof openPhotoViewer === "function") {
      openPhotoViewer(draftAvatar);
    }
  });

  optChange?.addEventListener("click", (e) => {
    e.stopPropagation();
    closeAvatarMenu();
    fileInput?.click();
  });

  optRemove?.addEventListener("click", (e) => {
    e.stopPropagation();
    closeAvatarMenu();
    draftAvatar = null;
    renderAvatarElement($("modalAvatarImg"), $("modalAvatarFallback"), null);
    syncAvatarMenuOpts();
  });

  avatarMenu?.addEventListener("click", (e) => e.stopPropagation());
  $("modalBody")?.addEventListener("click", closeAvatarMenu);

  fileInput?.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    fileInput.value = "";
    if (!file) return;
    if (errEl) errEl.textContent = "";
    try {
      const croppedUrl = await openAvatarCropperModal(file);
      if (croppedUrl) {
        draftAvatar = croppedUrl;
        renderAvatarElement($("modalAvatarImg"), $("modalAvatarFallback"), draftAvatar);
        syncAvatarMenuOpts();
      }
    } catch (err) {
      if (errEl) errEl.textContent = err.message || (getAppLang() === "id" ? "Gagal memproses foto." : "Failed to process photo.");
    }
  });

  saveBtn.addEventListener("click", async () => {
    const rawNextName = String($("editDisplayNameInput")?.value || "").trim().slice(0, 30);
    const nextName = rawNextName || "Member";
    const nextBio = String($("editBioInput")?.value || "").trim().slice(0, 140);

    saveBtn.disabled = true;
    if (errEl) errEl.textContent = (getAppLang() === "id" ? "Menyimpan perubahan..." : "Saving changes...");

    try {
      await getAuthSession();

      const updatePayload = {
        display_name: nextName,
        bio: nextBio,
        avatar_url: draftAvatar || null
      };

      const res = await callProfileApi("update_profile", {
        profileId: currentProfile.id,
        passwordHash: currentProfile.password_hash || getActiveProfileHashStorage(),
        displayName: updatePayload.display_name,
        bio: updatePayload.bio,
        avatarUrl: updatePayload.avatar_url
      });
      if (!res?.success || !res?.profile) {
        throw new Error(res?.error || (getAppLang() === "id" ? "Gagal memperbarui profil." : "Failed to update profile."));
      }
      const nextGender = String($("editGenderSelect")?.value || "");
      const bD = String($("editBirthDay")?.value || "").replace(/\D/g, "").slice(0, 2);
      const bM = String($("editBirthMonth")?.value || "").replace(/\D/g, "").slice(0, 2);
      const bY = String($("editBirthYear")?.value || "").replace(/\D/g, "").slice(0, 4);
      let nextBirthday = "";
      if (bD || bM || bY) {
        const dNum = Number(bD);
        const mNum = Number(bM);
        const yNum = Number(bY);
        const maxYear = new Date().getFullYear();
        if (bD && bM && bY.length === 4 && dNum >= 1 && dNum <= 31 && mNum >= 1 && mNum <= 12 && yNum >= 1900 && yNum <= maxYear) {
          nextBirthday = `${bY}-${String(mNum).padStart(2, "0")}-${String(dNum).padStart(2, "0")}`;
        } else {
          throw new Error(getAppLang() === "id" ? "Masukkan tanggal lahir yang valid (HH / BB / TTTT)." : "Please enter a valid birthday (DD / MM / YYYY).");
        }
      }
      await syncProfilePrivacyToServer({ gender: nextGender, birthday: nextBirthday });
      const data = {
        ...res.profile,
        gender: nextGender,
        birthday: nextBirthday,
        password_hash: currentProfile.password_hash || getActiveProfileHashStorage()
      };
      currentProfile = data;
      renderHubProfileUI(currentProfile);
      refreshMyMessageHeaders();
      broadcastMyProfile({ requestReply: false });
      closeModal(data);
    } catch (err) {
      if (errEl) errEl.textContent = err.message || (getAppLang() === "id" ? "Gagal menyimpan profil." : "Failed to save profile.");
      saveBtn.disabled = false;
    }
  });

  const bdEl = $("editBirthDay");
  const bmEl = $("editBirthMonth");
  const byEl = $("editBirthYear");
  bdEl?.addEventListener("input", () => {
    bdEl.value = bdEl.value.replace(/\D/g, "").slice(0, 2);
    if (bdEl.value.length === 2) bmEl?.focus();
  });
  bmEl?.addEventListener("input", () => {
    bmEl.value = bmEl.value.replace(/\D/g, "").slice(0, 2);
    if (bmEl.value.length === 2) byEl?.focus();
  });
  byEl?.addEventListener("input", () => {
    byEl.value = byEl.value.replace(/\D/g, "").slice(0, 4);
  });

  $("appModal").hidden = false;
}

async function openSettingsModal(initialView = "main") {
  if (!currentProfile) return;

  let currentView = (typeof initialView === "string" && initialView) ? initialView : "main";
  let draftKeyboardMode = getKeyboardPreference();
  const hasExistingPassword = Boolean(currentProfile.password_hash);

  const renderBlockedListHtml = () => {
    const blocked = getBlockedUsers();
    if (blocked.length === 0) {
      return `<p class="blocked-empty-text">${t("settings_no_blocked")}</p>`;
    }
    return blocked.map((u) => `
      <div class="blocked-user-row" data-blocked-id="${escapeHtmlAttr(u.id)}">
        <div class="blocked-user-meta">
          <strong>${escapeHtmlText(u.name || "Stranger")}</strong>
          <code>${escapeHtmlText(u.id)}</code>
        </div>
        <button type="button" class="unblock-user-btn" data-unblock-id="${escapeHtmlAttr(u.id)}">${getAppLang() === "id" ? "Buka Blokir" : "Unblock"}</button>
      </div>
    `).join("");
  };

  const renderSubHeader = () => "";

  const renderMainHtml = () => `
    <div class="settings-modal-body">
      <div class="settings-profile-strip">
        <div class="avatar-preview-circle small">
          <img id="settingsStripAvatarImg" alt="Profile photo" hidden>
          <span id="settingsStripAvatarFallback" class="avatar-fallback"><svg class="avatar-empty-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg></span>
        </div>
        <div class="settings-strip-meta">
          <span class="settings-id-inline"><span class="settings-id-label">STRANGER ID :</span> <strong>${escapeHtmlText(currentProfile.id)}</strong></span>
        </div>
        <button id="settingsCopyIdBtn" class="auth-secondary-btn icon-only-btn" type="button" aria-label="Copy ID" title="Copy ID"><svg class="btn-svg-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>
      </div>

      <p class="settings-group-title">${t("settings_lang_group")}</p>
      <div class="settings-group-card">
        <div class="settings-group-row settings-toggle-row">
          <div class="settings-row-left">
            <svg class="settings-row-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19"/><path d="M12 2.5a14.5 14.5 0 0 1 0 19"/><path d="M12 2.5a14.5 14.5 0 0 0 0 19"/></svg>
            <div class="settings-toggle-meta">
              <span>${t("settings_lang_title")}</span>
              <small>${t("settings_lang_desc")}</small>
            </div>
          </div>
          <div class="settings-lang-switch" role="group" aria-label="Language">
            <button type="button" class="settings-lang-btn${getAppLang() === "en" ? " is-active" : ""}" data-set-lang="en">EN</button>
            <button type="button" class="settings-lang-btn${getAppLang() === "id" ? " is-active" : ""}" data-set-lang="id">ID</button>
          </div>
        </div>
      </div>

      <p class="settings-group-title">${t("settings_sound_group")}</p>
      <div class="settings-group-card">
        <div class="settings-group-row settings-toggle-row">
          <div class="settings-row-left">
            ${APP_SVG_ICONS.volume}
            <div class="settings-toggle-meta">
              <span>${t("settings_sfx")}</span>
              <small>${t("settings_sfx_desc")}</small>
            </div>
          </div>
          <label class="settings-switch" aria-label="Toggle tap sound">
            <input id="settingsTapSoundToggle" type="checkbox" data-sound-toggle="tap" ${isTapSoundEnabled() ? "checked" : ""}>
            <span class="settings-switch-slider"></span>
          </label>
        </div>
        <div class="settings-group-row settings-toggle-row">
          <div class="settings-row-left">
            ${APP_SVG_ICONS.bell}
            <div class="settings-toggle-meta">
              <span>${t("settings_notif_sound")}</span>
              <small>${t("settings_notif_desc")}</small>
            </div>
          </div>
          <label class="settings-switch" aria-label="Toggle notification sound">
            <input id="settingsNotifSoundToggle" type="checkbox" data-sound-toggle="notif" ${isNotifSoundEnabled() ? "checked" : ""}>
            <span class="settings-switch-slider"></span>
          </label>
        </div>
        <div class="settings-group-row settings-toggle-row">
          <div class="settings-row-left">
            ${APP_SVG_ICONS.bell}
            <div class="settings-toggle-meta">
              <span>${t("settings_push")}</span>
              <small id="settingsPushHint">${getPushStatusHint()}</small>
            </div>
          </div>
          <label class="settings-switch" aria-label="Toggle push notifications">
            <input id="settingsPushNotifToggle" type="checkbox" data-sound-toggle="push" ${isPushToggleChecked() ? "checked" : ""}>
            <span class="settings-switch-slider"></span>
          </label>
        </div>
      </div>

      <p class="settings-group-title">${t("settings_account_group")}</p>
      <div class="settings-group-card">
        <button type="button" class="settings-group-row" data-settings-nav="account">
          <span class="settings-row-left">${APP_SVG_ICONS.lock}<span>${t("settings_account_pw")}</span></span>
          <span class="settings-row-chevron">›</span>
        </button>

        <button type="button" class="settings-group-row" data-settings-nav="my_privacy">
          <span class="settings-row-left">${APP_SVG_ICONS.shield}<span>${t("settings_profile_privacy")}</span></span>
          <span class="settings-row-chevron">›</span>
        </button>

        <button type="button" class="settings-group-row" data-settings-nav="blocked">
          <span class="settings-row-left">${APP_SVG_ICONS.ban}<span>${t("settings_blocked")}</span></span>
          <span class="settings-row-chevron">›</span>
        </button>
      </div>

      <p class="settings-group-title">${t("settings_help_group")}</p>
      <div class="settings-group-card">
        <button type="button" class="settings-group-row" data-settings-nav="help">
          <span class="settings-row-left">${APP_SVG_ICONS.help}<span>${t("settings_help")}</span></span>
          <span class="settings-row-chevron">›</span>
        </button>
        <button type="button" class="settings-group-row" data-settings-nav="about">
          <span class="settings-row-left">${APP_SVG_ICONS.info}<span>${t("settings_about")}</span></span>
          <span class="settings-row-chevron">›</span>
        </button>
        <button type="button" class="settings-group-row" data-settings-nav="privacy">
          <span class="settings-row-left">${APP_SVG_ICONS.shield}<span>${t("settings_privacy")}</span></span>
          <span class="settings-row-chevron">›</span>
        </button>
        <button type="button" class="settings-group-row" data-settings-nav="rules">
          <span class="settings-row-left">${APP_SVG_ICONS.doc}<span>${t("settings_terms")}</span></span>
          <span class="settings-row-chevron">›</span>
        </button>
      </div>

      <div id="settingsStatusText" class="status auth-status"></div>

      <div class="settings-group-card">
        <button id="settingsLogoutBtn" class="settings-group-row settings-logout-row" type="button">
          <span class="settings-row-left">${APP_SVG_ICONS.logout}<span>${t("settings_logout")}</span></span>
          <span class="settings-row-chevron">›</span>
        </button>
      </div>
    </div>
  `;

  const renderAccountHtml = () => `
    <div class="settings-modal-body">
      ${renderSubHeader("Account & Security")}
      <div class="password-change-box">
        ${hasExistingPassword ? `
          <label class="auth-label" for="settingsCurrentPasswordInput">${t("settings_cur_pw")}</label>
          <input
            id="settingsCurrentPasswordInput"
            class="auth-input full-width"
            type="password"
            maxlength="64"
            placeholder="${t("settings_cur_pw_ph")}"
          >
        ` : ""}
        <label class="auth-label" for="settingsNewPasswordInput">${hasExistingPassword ? t("settings_new_pw") : t("settings_set_pw")}</label>
        <input
          id="settingsNewPasswordInput"
          class="auth-input full-width"
          type="password"
          maxlength="64"
          placeholder="${t("settings_min6_ph")}"
        >
        <button id="settingsSavePasswordBtn" class="auth-primary-btn full-width" type="button">
          ${t("settings_save_pw")}
        </button>
      </div>
      <div id="settingsStatusText" class="status auth-status"></div>
    </div>
  `;

  const renderKeyboardHtml = () => `
    <div class="settings-modal-body">
      ${renderSubHeader("Keyboard Settings")}
      <div class="keyboard-choice-box">
        <button
          id="chooseDefaultKeyboardBtn"
          type="button"
          class="keyboard-choice-btn ${draftKeyboardMode === "default" ? "is-selected" : ""}"
        >
          Default Keyboard
        </button>
        <button
          id="chooseStrangerKeyboardBtn"
          type="button"
          class="keyboard-choice-btn ${draftKeyboardMode === "stranger" ? "is-selected" : ""}"
        >
          STRANGER Keyboard
        </button>
      </div>
      <div id="settingsStatusText" class="status auth-status"></div>
    </div>
  `;

  const renderBlockedHtml = () => `
    <div class="settings-modal-body">
      ${renderSubHeader("Blocked Users")}
      <div class="blocked-users-box">
        <div id="blockedUsersList" class="blocked-users-list">
          ${renderBlockedListHtml()}
        </div>
      </div>
      <div id="settingsStatusText" class="status auth-status"></div>
    </div>
  `;

  const renderInfoHtml = (pageKey, title) => {
    const infoBody = pageKey === "help"
      ? (getAppLang() === "id" ? `
        <p class="legal-meta">BANTUAN &amp; PANDUAN · STRANGER</p>
        <h3>Menemukan Teman &amp; Ruang Obrolan</h3>
        <p>Gabung ke Ruang Global 24/7 untuk berkenalan dan ngobrol santai, atau coba Obrolan Acak 1-on-1 sebagai pemecah suasana. Ikuti orang yang cocok denganmu—begitu saling mengikuti (mutual), Chat Teman terbuka lengkap dengan foto, video, pesan suara, dan Cerita 24 jam.</p>
        <h3>Grup &amp; Komunitas</h3>
        <p>Buat grup chat untuk circle atau minat yang sama. Admin Grup dapat mengundang teman, mengedit info grup, menunjuk Moderator, dan meninjau permintaan anggota agar komunitas tetap nyaman dan rapi.</p>
        <h3>Masuk Cepat dengan STRANGER ID</h3>
        <p>Akunmu memakai STRANGER ID unik (str-xxxxxx) dan kata sandi sehingga mudah bergabung tanpa perlu email atau nomor HP. Simpan ID-mu untuk masuk dari perangkat mana saja.</p>
        <h3>Keamanan, Media &amp; Pemblokiran</h3>
        <p>Foto, video, pesan suara, dan Cerita otomatis kedaluwarsa setelah 24 jam. Nomor HP, email, dan tautan luar diblokir di seluruh ruangan. Kamu bisa melaporkan atau memblokir siapa saja kapan pun dari menu chat atau Pengaturan → Pengguna Diblokir.</p>
      ` : `
        <p class="legal-meta">HELP &amp; GUIDE · STRANGER</p>
        <h3>Finding Friends &amp; Spaces</h3>
        <p>Join the 24/7 Global Room to meet people and hang out, or try 1-on-1 Random Chat as a quick ice-breaker. Follow people you click with—once you follow each other mutually, Friend Chat unlocks with photos, videos, voice notes, and 24-hour Stories.</p>
        <h3>Groups &amp; Communities</h3>
        <p>Create group chats for your circle or shared interests. Group Admins can invite friends, edit group info, assign Moderators, and review member requests to keep every community friendly and organized.</p>
        <h3>Quick Sign-In with STRANGER ID</h3>
        <p>Your account uses a unique STRANGER ID (str-xxxxxx) and password so you can join easily without needing an email or phone number. Save your ID to sign in from any device.</p>
        <h3>Safety, Media &amp; Blocking</h3>
        <p>Shared photos, videos, voice notes, and Stories automatically expire after 24 hours. Phone numbers, emails, and external links are blocked across rooms. You can report or block anyone anytime from the chat menu or Settings → Blocked Users.</p>
      `)
      : ((getAppLang() === "id" && legalPagesId[pageKey]) ? legalPagesId[pageKey] : (legalPages[pageKey] || ""));
    return `
      <div class="settings-modal-body">
        ${renderSubHeader(title)}
        <div class="settings-info-content">${infoBody}</div>
      </div>
    `;
  };

  if (modalResolver) {
    closeModal(null);
  }

  const renderView = (view) => {
    const prevView = currentView;
    currentView = view;
    if (prevView === "main" && view !== "main") {
      pushBackSentinel("settingsSubpage");
    } else if (prevView !== "main" && view === "main") {
      syncPopBackSentinel("settingsSubpage");
    }
    window._settingsSubpageBackHandler = view === "main" ? null : () => renderView("main");
    syncModalHeaderBackBtn(view !== "main" ? () => renderView("main") : null);
    const titlesMap = {
      main: t("settings_title"),
      account: t("settings_account_title"),
      my_privacy: t("settings_profile_privacy"),
      keyboard: t("settings_keyboard_title"),
      blocked: t("settings_blocked"),
      help: t("settings_help"),
      about: t("settings_about"),
      privacy: t("settings_privacy"),
      rules: t("settings_terms")
    };
    $("modalTitle").textContent = titlesMap[view] || t("settings_title");

    if (view === "my_privacy") {
      const pAvatar = getEffectivePrivacyLevel(currentProfile, "privacy_avatar");
      const pId = getEffectivePrivacyLevel(currentProfile, "privacy_id");
      const pGender = getEffectivePrivacyLevel(currentProfile, "privacy_gender");
      const pBirthday = getEffectivePrivacyLevel(currentProfile, "privacy_birthday");
      const mkOpts = (val) => `
        <option value="everyone" ${val === "everyone" ? "selected" : ""}>${t("priv_everyone")}</option>
        <option value="followers" ${val === "followers" ? "selected" : ""}>${t("priv_followers")}</option>
        <option value="nobody" ${val === "nobody" ? "selected" : ""}>${t("priv_only_me")}</option>
      `;
      $("modalBody").innerHTML = `
        <div class="settings-modal-body">
          ${renderSubHeader("Profile Privacy")}
          <div class="settings-group-card">
            <div class="settings-group-row">
              <span class="settings-row-left"><span>${getAppLang() === "id" ? "Foto Profil" : "Profile Photo"}</span></span>
              <select class="privacy-setting-select" data-privacy-field="privacy_avatar">${mkOpts(pAvatar)}</select>
            </div>
            <div class="settings-group-row">
              <span class="settings-row-left"><span>${getAppLang() === "id" ? "ID Profil" : "Profile ID"}</span></span>
              <select class="privacy-setting-select" data-privacy-field="privacy_id">${mkOpts(pId)}</select>
            </div>
            <div class="settings-group-row">
              <span class="settings-row-left"><span>Gender</span></span>
              <select class="privacy-setting-select" data-privacy-field="privacy_gender">${mkOpts(pGender)}</select>
            </div>
            <div class="settings-group-row">
              <span class="settings-row-left"><span>Birthday</span></span>
              <select class="privacy-setting-select" data-privacy-field="privacy_birthday">${mkOpts(pBirthday)}</select>
            </div>
          </div>
          <p class="privacy-note-text">When hidden, your photo shows an empty silhouette icon, your ID appears as <strong>str-******</strong>, and Gender/Birthday are hidden from others.</p>
          <div id="privacySyncStatus" class="status auth-status" role="status" aria-live="polite" style="margin-top:8px;"></div>
        </div>
      `;
      $("modalBody").querySelectorAll("[data-privacy-field]").forEach((sel) => {
        sel.addEventListener("change", async () => {
          const field = sel.getAttribute("data-privacy-field");
          if (!field) return;
          const statusEl = $("privacySyncStatus");
          if (statusEl) statusEl.textContent = (getAppLang() === "id" ? "Menyimpan..." : "Saving...");
          const ok = await syncProfilePrivacyToServer({ [field]: sel.value });
          if (statusEl) {
            statusEl.textContent = ok
              ? "Saved to server."
              : "Saved locally only — please run the privacy RPC SQL in Supabase.";
          }
        });
      });
      $("settingsBackBtn")?.addEventListener("click", () => renderView("main"));
      return;
    }

    if (view === "main") {
      $("modalBody").innerHTML = renderMainHtml();
      renderAvatarElement($("settingsStripAvatarImg"), $("settingsStripAvatarFallback"), currentProfile.avatar_url);

      $("settingsCopyIdBtn")?.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(currentProfile.id);
          if ($("settingsStatusText")) $("settingsStatusText").textContent = (getAppLang() === "id" ? "ID disalin." : "ID copied to clipboard.");
        } catch {
          if ($("settingsStatusText")) $("settingsStatusText").textContent = getAppLang() === "id" ? `ID Kamu: ${currentProfile.id}` : `Your ID: ${currentProfile.id}`;
        }
      });

      $("settingsTapSoundToggle")?.addEventListener("change", (e) => {
        const enabled = Boolean(e.target.checked);
        setTapSoundEnabled(enabled);
        if (enabled) playToggleSound(true, { force: true });
      });

      $("settingsNotifSoundToggle")?.addEventListener("change", (e) => {
        const enabled = Boolean(e.target.checked);
        setNotifSoundEnabled(enabled);
        if (enabled) playNotificationChime({ force: true });
      });

      $("settingsPushNotifToggle")?.addEventListener("change", async (e) => {
        const input = e.target;
        const hintEl = $("settingsPushHint");
        const wantEnable = Boolean(input.checked);
        input.disabled = true;
        if (hintEl) hintEl.textContent = wantEnable ? (getAppLang() === "id" ? "Mengaktifkan..." : "Enabling...") : (getAppLang() === "id" ? "Menonaktifkan..." : "Disabling...");
        try {
          if (wantEnable) {
            await enablePushNotifications();
            if (hintEl) hintEl.textContent = (getAppLang() === "id" ? "Notifikasi aktif saat aplikasi ditutup" : "Alerts active when app is closed");
            callFriendsApi("send_test_push", {}).catch(() => {});
          } else {
            await disablePushNotifications();
            if (hintEl) hintEl.textContent = (getAppLang() === "id" ? "Terima notifikasi walau aplikasi ditutup" : "Get alerts even when app is closed");
          }
        } catch (err) {
          input.checked = !wantEnable;
          if (hintEl) hintEl.textContent = err?.message || (getAppLang() === "id" ? "Tidak dapat memperbarui notifikasi" : "Could not update notifications");
        } finally {
          input.disabled = false;
        }
      });

      document.querySelectorAll("#modalBody [data-set-lang]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextLang = btn.getAttribute("data-set-lang");
          if (nextLang) {
            setAppLang(nextLang);
            renderView(currentView);
            if (currentView === "main" && $("modalTitle")) $("modalTitle").textContent = t("settings_title");
          }
        });
      });

      document.querySelectorAll("[data-settings-nav]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-settings-nav");
          if (target) renderView(target);
        });
      });

      $("settingsLogoutBtn")?.addEventListener("click", () => {
        closeModal(null);
        logoutToAuthScreen();
      });
    } else if (view === "account") {
      $("modalBody").innerHTML = renderAccountHtml();
      const savePassBtn = $("settingsSavePasswordBtn");
      const statusEl = $("settingsStatusText");

      savePassBtn?.addEventListener("click", async () => {
        const currentPassInput = String($("settingsCurrentPasswordInput")?.value || "");
        const newPassInput = String($("settingsNewPasswordInput")?.value || "");

        if (newPassInput.length < MIN_PASSWORD_LENGTH) {
          if (statusEl) statusEl.textContent = `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
          $("settingsNewPasswordInput")?.focus();
          return;
        }
        if (Boolean(currentProfile.password_hash) && !currentPassInput) {
          if (statusEl) statusEl.textContent = (getAppLang() === "id" ? "Masukkan kata sandi saat ini terlebih dahulu." : "Please enter your current password first.");
          $("settingsCurrentPasswordInput")?.focus();
          return;
        }

        savePassBtn.disabled = true;
        if (statusEl) statusEl.textContent = (getAppLang() === "id" ? "Menyimpan kata sandi..." : "Saving password...");

        try {
          await getAuthSession();
          const currentHash = currentPassInput
            ? await hashPasswordForProfile(currentProfile.id, currentPassInput)
            : (currentProfile.password_hash || getActiveProfileHashStorage());
          const newHash = await hashPasswordForProfile(currentProfile.id, newPassInput);
          const res = await callProfileApi("change_password", {
            profileId: currentProfile.id,
            currentPasswordHash: currentHash,
            newPasswordHash: newHash
          });
          if (!res?.success || !res?.profile) {
            throw new Error(res?.error || (getAppLang() === "id" ? "Gagal memperbarui kata sandi." : "Failed to update password."));
          }
          currentProfile = { ...res.profile, password_hash: newHash };
          setActiveProfileHashStorage(newHash);
          if ($("settingsCurrentPasswordInput")) $("settingsCurrentPasswordInput").value = "";
          if ($("settingsNewPasswordInput")) $("settingsNewPasswordInput").value = "";
          if (statusEl) statusEl.textContent = (getAppLang() === "id" ? "Kata sandi berhasil diperbarui." : "Password updated successfully.");
        } catch (err) {
          if (statusEl) statusEl.textContent = err.message || (getAppLang() === "id" ? "Gagal memperbarui kata sandi." : "Failed to update password.");
        } finally {
          savePassBtn.disabled = false;
        }
      });

      $("settingsLogoutBtn")?.addEventListener("click", () => {
        closeModal(null);
        logoutToAuthScreen();
      });
    } else if (view === "keyboard") {
      $("modalBody").innerHTML = renderKeyboardHtml();
      const defaultKbBtn = $("chooseDefaultKeyboardBtn");
      const strangerKbBtn = $("chooseStrangerKeyboardBtn");
      const statusEl = $("settingsStatusText");
      const syncKb = () => {
        defaultKbBtn?.classList.toggle("is-selected", draftKeyboardMode === "default");
        strangerKbBtn?.classList.toggle("is-selected", draftKeyboardMode === "stranger");
      };
      defaultKbBtn?.addEventListener("click", () => {
        draftKeyboardMode = "default";
        setKeyboardPreference("default");
        syncKb();
        if (statusEl) statusEl.textContent = (getAppLang() === "id" ? "Keyboard Bawaan dipilih." : "Default Keyboard selected.");
      });
      strangerKbBtn?.addEventListener("click", () => {
        draftKeyboardMode = "stranger";
        setKeyboardPreference("stranger");
        syncKb();
        if (statusEl) statusEl.textContent = (getAppLang() === "id" ? "Keyboard STRANGER dipilih." : "STRANGER Keyboard selected.");
      });
    } else if (view === "blocked") {
      $("modalBody").innerHTML = renderBlockedHtml();
      const blockedListEl = $("blockedUsersList");
      const statusEl = $("settingsStatusText");
      blockedListEl?.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-unblock-id]");
        if (!btn) return;
        unblockUser(btn.getAttribute("data-unblock-id"));
        blockedListEl.innerHTML = renderBlockedListHtml();
        if (statusEl) statusEl.textContent = (getAppLang() === "id" ? "Blokir pengguna dibuka." : "User unblocked.");
      });
    } else {
      $("modalBody").innerHTML = renderInfoHtml(view, titlesMap[view] || "Information");
    }

    $("settingsBackBtn")?.addEventListener("click", () => renderView("main"));
  };

  $("modalActions").innerHTML = "";
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "modal-action-btn primary";
  closeBtn.textContent = getAppLang() === "id" ? "Tutup" : "Close";
  closeBtn.addEventListener("click", () => closeModal(null));
  $("modalActions").appendChild(closeBtn);

  renderView(currentView);
  $("appModal").classList.add("is-fullpage");
  $("appModal").hidden = false;
}

const APP_SVG_ICONS = {
  reply: '<svg class="btn-inline-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>',
  react: '<svg class="btn-inline-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>',
  trash: '<svg class="btn-inline-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
  block: '<svg class="btn-inline-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>',
  userPlus: '<svg class="btn-inline-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>',
  userMinus: '<svg class="btn-inline-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="23" y1="11" x2="17" y2="11"/></svg>',
  message: '<svg class="btn-inline-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  volume: '<svg class="settings-row-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
  bell: '<svg class="settings-row-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  lock: '<svg class="settings-row-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  ban: '<svg class="settings-row-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>',
  help: '<svg class="settings-row-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  info: '<svg class="settings-row-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  shield: '<svg class="settings-row-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  doc: '<svg class="settings-row-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  logout: '<svg class="settings-row-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>'
};

function setBtnIconLabel(btn, iconKey, label) {
  if (!btn) return;
  const svg = APP_SVG_ICONS[iconKey] || "";
  btn.innerHTML = `${svg}<span>${escapeHtmlText(label)}</span>`;
}

function escapeHtmlAttr(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtmlText(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function logoutToAuthScreen() {
  window.__strangerMyPostLikes = 0;
  disconnectAppPresenceChannel();
  if (friendsOverviewTimer) {
    clearInterval(friendsOverviewTimer);
    friendsOverviewTimer = null;
  }
  friendsOverviewCache = { friends: [], groups: [], incomingRequests: [], outgoingIds: [] };
  groupChatMemoryCache.clear();
  friendChatMemoryCache.clear();
  knownChatTimestamps = null;
  if (searching) {
    cancelRequested = true;
    setSearchingUI(false);
  }
  currentProfile = null;
  resetPartnerProfileState();
  setActiveProfileIdStorage(null);
  setActiveProfileHashStorage(null);
  setHomeStatus("");
  if ($("loginIdInput")) $("loginIdInput").value = "";
  if ($("loginPasswordInput")) $("loginPasswordInput").value = "";
  resetPasswordVisibilityToggle("toggleLoginPassBtn", "loginPasswordInput");
  renderSavedIdsUI();
  closeAuthModal();
  showScreen("authScreen");
}

async function restoreSessionOnLoad() {
  applyKeyboardPreference();
  updateActiveChatBannerUI();
  const savedActiveId = getActiveProfileIdStorage();
  renderSavedIdsUI();
  closeAuthModal();

  const savedHash = getActiveProfileHashStorage();
  if (!savedActiveId || !savedHash) {
    setActiveProfileIdStorage(null);
    setActiveProfileHashStorage(null);
    showScreen("authScreen");
    return;
  }

  try {
    await getAuthSession();
    const res = await callProfileApi("resume_session", {
      profileId: savedActiveId,
      passwordHash: savedHash
    });
    if (!res?.success || !res?.profile) {
      throw new Error(getAppLang() === "id" ? "Sesi berakhir" : "Session expired");
    }
    const profile = { ...res.profile, password_hash: savedHash };
    if (profile.is_banned || profile.moderation_status === "banned") {
      setActiveProfileIdStorage(null);
      setActiveProfileHashStorage(null);
      showScreen("authScreen");
      showModal(
        "Account Banned",
        "<p>Your account has been suspended by the admin.</p>",
        [{ label: "Close", value: true, className: "primary" }]
      );
      return;
    }
    currentProfile = profile;
    renderHubProfileUI(profile);
    updateActiveChatBannerUI();
    showScreen("hubScreen");
    connectAppPresenceChannel();
    const repCount = Number(profile.report_count) || 0;
    if ((profile.moderation_status === "warned" || repCount >= 3)) {
      const ackKey = `stranger_warned_ack_${profile.id}`;
      if (localStorage.getItem(ackKey) !== String(repCount)) {
        localStorage.setItem(ackKey, String(repCount));
        showModal(
          "Account Warning",
          `<p>Your account has received ${repCount} reports. The admin will review these reports and may ban your account.</p>`,
          [{ label: "I Understand", value: true, className: "primary" }]
        );
      }
    }
  } catch (err) {
    setActiveProfileIdStorage(null);
    setActiveProfileHashStorage(null);
    closeAuthModal();
    showScreen("authScreen");

    if (String(err?.message || "").includes("account banned")) {
      showModal(
        "Account Banned",
        "<p>Your account has been suspended by the admin.</p>",
        [{ label: "Close", value: true, className: "primary" }]
      );
    }
  }
}

let token = sessionStorage.getItem("stranger_token");
let conversationId = null;
let channel = null;
let searching = false;
let sending = false;
let selectedPhoto = null;
let sendingPhoto = false;
let selectedVideo = null;
let selectedVideoDuration = null;
let sendingVideo = false;
let reporting = false;
let knownMessages = new Set();

let messageCache = new Map();

const messageReactionCache = new Map();
let reactionRefreshInProgress = false;
let lastReactionRefreshAt = 0;

const REACTION_EMOJIS = [
  "❤️", "😂", "😍", "😮", "😢", "👍"
];

let reactionPressTimer = null;
let reactionPressTarget = null;
let reactionStartX = 0;
let reactionStartY = 0;

let replyingTo = null;
let polling = false;
let pollTimer = null;
let modalResolver = null;
let noticeTimer = null;

const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const SUPABASE_MEDIA_BUCKET = "stranger-media";

// Unggah hanya dengan izin dari server, setelah login diperiksa
async function uploadMediaFile(path, file, contentType) {
  try {
    const grant = await callFunction("upload-url", {
      profileId: currentProfile?.id || "",
      passwordHash: globalPasswordHash(),
      path
    });
    return await supabase.storage
      .from(SUPABASE_MEDIA_BUCKET)
      .uploadToSignedUrl(path, grant.token, file, { contentType, cacheControl: "3600" });
  } catch (error) {
    return { error };
  }
}

async function uploadVideoToStorage(file, folder = "videos") {
  if (!file) throw new Error(getAppLang() === "id" ? "Belum ada video dipilih." : "No video selected.");
  if (file.size > MAX_VIDEO_BYTES) {
    throw new Error(getAppLang() === "id" ? "Ukuran video maksimal 50 MB." : "Video size must be 50 MB or less.");
  }
  const safeName = String(file.name || "video.mp4");
  const extMatch = safeName.match(/\.([a-zA-Z0-9]{2,5})$/);
  const ext = (extMatch ? extMatch[1] : (file.type?.split("/")[1] || "mp4")).toLowerCase().replace("quicktime", "mov");
  const owner = (currentProfile?.id || "anon").replace(/[^a-zA-Z0-9_-]/g, "");
  const rand = Math.random().toString(36).slice(2, 8);
  const objectPath = `${folder}/${owner}/${Date.now()}-${rand}.${ext}`;

  const { error } = await uploadMediaFile(objectPath, file, file.type || "video/mp4");

  if (error) {
    const msg = String(error.message || "").toLowerCase();
    // Friendly fallback for small videos if bucket isn't created yet
    if (file.size <= 3.5 * 1024 * 1024 && (msg.includes("bucket") || msg.includes("not found") || msg.includes("row-level") || msg.includes("policy"))) {
      return await blobToDataUrl(file);
    }
    throw new Error(getAppLang() === "id" ? `Unggah penyimpanan gagal (${error.message || "kesalahan tidak diketahui"}). Pastikan bucket publik "${SUPABASE_MEDIA_BUCKET}" tersedia.` : `Storage upload failed (${error.message || "unknown error"}). Make sure public bucket "${SUPABASE_MEDIA_BUCKET}" exists with upload policy.`);
  }

  const { data } = supabase.storage.from(SUPABASE_MEDIA_BUCKET).getPublicUrl(objectPath);
  if (!data?.publicUrl) {
    throw new Error(getAppLang() === "id" ? "Tidak dapat membuat tautan video." : "Could not generate public video URL.");
  }
  return data.publicUrl;
}
const MAX_VIDEO_SECONDS = 30;
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm"];

// VOICE NOTE STATE
const MAX_VOICE_BYTES = Infinity;
const MAX_VOICE_SECONDS = Infinity;

let mediaRecorder = null;
let voiceStream = null;
let voiceChunks = [];
let isRecordingVoice = false;
let sendingVoice = false;
let voiceSeconds = 0;
let voiceTimerInterval = null;
let voiceStopMode = "cancel";
let activePlayingAudio = null;

// EMOJI INPUT STATE
const INPUT_EMOJIS = [
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣",
  "😊", "😇", "🙂", "🙃", "😉", "😍", "🥰", "😘",
  "😋", "😎", "🤩", "🥳", "😏", "😌", "😴", "😭",
  "😢", "🥺", "😔", "😅", "😤", "😡", "🤔", "🤨",
  "😮", "😱", "🤗", "🤭", "🫣", "🫡", "🤫", "🤐",
  "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍",
  "💔", "💕", "💞", "💗", "💖", "💘", "💝", "💯",
  "👍", "👎", "👏", "🙌", "🙏", "🤝", "💪", "👋",
  "🤙", "✌️", "🤞", "🫶", "👌", "🫰", "🫵", "👀",
  "🔥", "✨", "⭐", "🌙", "☀️", "🌈", "🎉", "🎊",
  "💐", "🌹", "🌷", "🌸", "🍀", "☕", "🍕", "🍟",
  "🍔", "🍜", "🍰", "🎂", "🎁", "🎧", "🎮", "🚀"
];

let emojiPanelOpen = false;
let emojiCursorStart = 0;
let emojiCursorEnd = 0;
let shouldReopenKeyboardAfterEmoji = false;

// TYPING INDICATOR STATE
let realtimeReady = false;
let localTyping = false;
let typingIdleTimer = null;
let typingHeartbeatTimer = null;
let remoteTypingTimer = null;

// Status tambahan untuk mengelola pembatalan pencarian
let cancelRequested = false;
let searchReady = false;
let searchRequestPromise = null;
let cancelPromise = null;

// =========================
// COMPOSER AUTO-RESIZE & ATTACH MENU
// =========================

const COMPOSER_MIN_HEIGHT = 40;
const COMPOSER_MAX_HEIGHT = 120;

function autoResizeComposer(forceReset = false) {
  const inputEl = $("messageInput");
  if (!inputEl) return;

  if (forceReset) {
    inputEl.style.height = `${COMPOSER_MIN_HEIGHT}px`;
    inputEl.scrollTop = 0;
    return;
  }

  inputEl.style.height = "auto";
  const nextHeight = Math.min(
    Math.max(inputEl.scrollHeight, COMPOSER_MIN_HEIGHT),
    COMPOSER_MAX_HEIGHT
  );
  inputEl.style.height = `${nextHeight}px`;

  if (inputEl.scrollHeight > COMPOSER_MAX_HEIGHT) {
    inputEl.scrollTop = inputEl.scrollHeight;
  }
}

function setAttachMenuOpen(open) {
  const menu = $("attachMenu");
  const btn = $("attachBtn");
  if (!menu || !btn) return;
  const isRandomMode = activeChatMode === "random";
  const photoBtn = $("photoSelectBtn");
  const videoBtn = $("videoSelectBtn");
  const shareIdBtn = $("shareMyIdBtn");
  if (photoBtn) photoBtn.hidden = isRandomMode;
  if (videoBtn) videoBtn.hidden = isRandomMode;
  if (shareIdBtn) {
    shareIdBtn.hidden = !(isRandomMode && currentProfile?.id && ID_REGEX.test(currentProfile.id));
  }
  menu.hidden = !open;
  btn.classList.toggle("is-open", open);
  btn.setAttribute("aria-expanded", String(open));
}

function closeAttachMenu() {
  setAttachMenuOpen(false);
}

// =========================
// CHAT NOTICE & CLEANUP HELPERS
// =========================

function setChatNotice(text, autoHideMs = 0) {
  clearTimeout(noticeTimer);
  noticeTimer = null;

  const el = $("chatNotice");
  if (!el) return;

  el.textContent = text || "";

  if (text && autoHideMs > 0) {
    noticeTimer = setTimeout(() => {
      if ($("chatNotice").textContent === text) {
        $("chatNotice").textContent = "";
      }
      noticeTimer = null;
    }, autoHideMs);
  }
}

function clearChatNotice() {
  clearTimeout(noticeTimer);
  noticeTimer = null;
  const el = $("chatNotice");
  if (el) el.textContent = "";
}

function clearAllPhotoCountdowns() {
  document.querySelectorAll(".photo-message-card").forEach(card => {
    if (card.photoCountdownInterval) {
      clearInterval(card.photoCountdownInterval);
      card.photoCountdownInterval = null;
    }
  });
}

function stopActiveAudioPlayback() {
  if (activePlayingAudio) {
    try {
      activePlayingAudio.pause();
      activePlayingAudio.currentTime = 0;
    } catch {
      // Abaikan
    }
    activePlayingAudio = null;
  }
}

function isNearBottom(container, threshold = 120) {
  if (!container) return true;
  return container.scrollHeight - container.scrollTop - container.clientHeight <= threshold;
}

function scrollToBottom(container, force = false) {
  if (!container) return;
  if (force || isNearBottom(container)) {
    requestAnimationFrame(() => {
      container.scrollTop = container.scrollHeight;
    });
  }
}

function parseVoiceContent(content) {
  if (!content) return { url: "", duration: 0 };
  const parts = String(content).split("|");
  return {
    url: parts[0] || "",
    duration: Number(parts[1] || 0) || 0
  };
}

function formatVoiceDuration(sec) {
  const total = Math.max(0, Math.floor(Number(sec) || 0));
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function findBlockedContactOrLinkViolation(text) {
  const raw = String(text || "").replace(/[\u200B-\u200D\uFEFF\uFE0F\u20E3]/g, "").trim();
  if (!raw) return null;
  const normalizedDots = raw
    .replace(/\s*(?:\[dot\]|\(dot\)|\{\.\}|\[\.\]|\(\.\))\s*/gi, ".")
    .replace(/\s*(?:\[at\]|\(at\))\s*/gi, "@");

  if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(normalizedDots)) {
    return getAppLang() === "id" ? "Alamat email tidak diizinkan dalam obrolan." : "Email addresses are not allowed in chat.";
  }
  if (/(https?:\/\/|www\.|t\.me\/|wa\.me\/|bit\.ly\/|instagram\.com\/|tiktok\.com\/|youtu\.be\/|youtube\.com\/)/i.test(normalizedDots) ||
      /\b[a-z0-9-]+\.(com|net|org|id|co\.id|io|me|ly|gg|xyz|tv|app|info|biz|site|online|link|tk|ml)\b/i.test(normalizedDots) ||
      /\b[a-z0-9-]+\s+dot\s+(com|net|org|id|io|me|ly|gg|xyz|app|link)\b/i.test(raw)) {
    return "Links and URLs are not allowed in chat.";
  }

  const digitRuns = raw.match(/(?:\+?\d[\s().\-_/•·*]*){8,}/g);
  if (digitRuns && digitRuns.some((seg) => seg.replace(/\D/g, "").length >= 8)) {
    return getAppLang() === "id" ? "Nomor telepon tidak diizinkan dalam obrolan." : "Phone numbers are not allowed in chat.";
  }

  const wordMap = {
    kosong: "0", kosng: "0", ksng: "0", nol: "0", zero: "0", zro: "0", oh: "0",
    satu: "1", satoe: "1", one: "1",
    dua: "2", two: "2",
    tiga: "3", tga: "3", three: "3",
    empat: "4", mpat: "4", four: "4",
    lima: "5", lma: "5", five: "5",
    enam: "6", nam: "6", six: "6",
    tujuh: "7", tuju: "7", tjh: "7", seven: "7",
    delapan: "8", dlapan: "8", lapan: "8", dlpn: "8", eight: "8",
    sembilan: "9", smbln: "9", smbn: "9", nine: "9"
  };
  const wordPattern = Object.keys(wordMap).sort((a, b) => b.length - a.length).join("|");
  const lower = raw.toLowerCase();
  const wordMatches = lower.match(new RegExp(wordPattern, "g")) || [];
  if (wordMatches.length >= 4 || (wordMatches.length >= 2 && /\d/.test(lower))) {
    const collapsed = lower
      .replace(new RegExp(wordPattern, "g"), (m) => wordMap[m] || m)
      .replace(/\bo\b/g, "0")
      .replace(/(?<=\d)[\s.,\-_/•·*]+(?=\d)/g, "");
    const spelledRuns = collapsed.match(/\d{8,}/g);
    if (spelledRuns && spelledRuns.length > 0) {
      return getAppLang() === "id" ? "Nomor telepon tidak diizinkan dalam obrolan." : "Phone numbers are not allowed in chat.";
    }
  }
  return null;
}

function formatMediaReplyLabel(label, rawContent, includeDuration = false) {
  const raw = typeof rawContent === "string" ? rawContent.trim() : "";
  if (!raw) return label;
  if (raw.startsWith("{")) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        const cap = typeof parsed.caption === "string" ? parsed.caption.trim() : "";
        if (cap && !/^(data:|https?:\/\/|blob:|\{)/i.test(cap)) {
          return `${label} · ${cap}`;
        }
        if (includeDuration) {
          const dur = Number(parsed.duration);
          if (Number.isFinite(dur) && dur > 0) {
            return `${label} · ${formatVoiceDuration(dur)}`;
          }
        }
      }
    } catch {}
    return label;
  }
  if (/^(data:|https?:\/\/|blob:)/i.test(raw) || raw.includes('"videoData"') || raw.includes('"photoData"')) {
    return label;
  }
  return `${label} · ${raw}`;
}

function getReplyDisplayText(reply) {
  if (!reply) return "";
  if (reply.message_type === "photo") {
    return formatMediaReplyLabel("Photo", reply.content, false);
  }
  if (reply.message_type === "video") {
    return formatMediaReplyLabel("Video", reply.content, true);
  }
  if (reply.message_type === "voice") {
    const parsed = parseVoiceContent(reply.content);
    return parsed.duration > 0
      ? `Voice note · ${formatVoiceDuration(parsed.duration)}`
      : (getAppLang() === "id" ? "Pesan suara" : "Voice note");
  }
  const sr = parseStoryReplyPayload(reply.content);
  if (sr) {
    return sr.text ? `Story reply: ${sr.text}` : "Story reply";
  }
  return reply.content || "Message";
}

let groupSlowModeEndAt = 0;
let groupSlowModeTimer = null;
let groupSlowModeGroupId = null;

function formatSlowModeBtnLabel(remSec) {
  if (remSec >= 60) {
    const m = Math.floor(remSec / 60);
    const s = remSec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }
  return `${remSec}s`;
}

function stopGroupSlowModeCountdown() {
  if (groupSlowModeTimer) {
    clearInterval(groupSlowModeTimer);
    groupSlowModeTimer = null;
  }
  groupSlowModeEndAt = 0;
  groupSlowModeGroupId = null;
  const sendBtn = $("sendBtn");
  if (sendBtn) {
    sendBtn.classList.remove("is-slowmode");
    sendBtn.disabled = false;
    const oldLbl = sendBtn.querySelector(".send-slowmode-label");
    if (oldLbl) oldLbl.remove();
  }
}

function updateGroupSlowModeButtonTick() {
  const sendBtn = $("sendBtn");
  if (!sendBtn || activeChatMode !== "group" || activeGroupChat?.id !== groupSlowModeGroupId) {
    stopGroupSlowModeCountdown();
    return;
  }
  const remMs = groupSlowModeEndAt - Date.now();
  if (remMs <= 0) {
    stopGroupSlowModeCountdown();
    syncSendButtonMode();
    return;
  }
  const remSec = Math.max(1, Math.ceil(remMs / 1000));
  sendBtn.classList.add("is-slowmode");
  sendBtn.disabled = true;
  let lbl = sendBtn.querySelector(".send-slowmode-label");
  if (!lbl) {
    lbl = document.createElement("span");
    lbl.className = "send-slowmode-label";
    sendBtn.appendChild(lbl);
  }
  lbl.textContent = formatSlowModeBtnLabel(remSec);
  sendBtn.setAttribute("aria-label", getAppLang() === "id" ? `Mode lambat: tunggu ${remSec} detik` : `Slow mode: wait ${remSec} seconds`);
}

function startGroupSlowModeCountdown(seconds, groupId) {
  const sec = Math.max(0, Math.ceil(Number(seconds) || 0));
  if (sec <= 0 || !groupId) return;
  const role = activeGroupChat?.myRole || "member";
  if (role === "admin" || role === "moderator") return;
  if (groupSlowModeTimer) clearInterval(groupSlowModeTimer);
  groupSlowModeGroupId = groupId;
  groupSlowModeEndAt = Date.now() + sec * 1000;
  updateGroupSlowModeButtonTick();
  groupSlowModeTimer = setInterval(updateGroupSlowModeButtonTick, 250);
}

function syncSendButtonMode() {
  const inputEl = $("messageInput");
  const sendBtn = $("sendBtn");
  const chatInputEl = $("chatInputBox") || document.querySelector(".chat-input");
  if (!inputEl || !sendBtn || !chatInputEl) return;

  if (groupSlowModeEndAt > Date.now()) {
    if (activeChatMode !== "group" || activeGroupChat?.id !== groupSlowModeGroupId) {
      stopGroupSlowModeCountdown();
    } else {
      updateGroupSlowModeButtonTick();
      return;
    }
  }

  const isDM = activeChatMode === "friend" || activeChatMode === "group";
  const hasDraft =
    inputEl.value.trim().length > 0 ||
    (isDM && (Boolean(selectedPhoto) || Boolean(selectedVideo)));
  const showMic = isDM && !hasDraft;

  chatInputEl.classList.toggle("has-draft", hasDraft);
  sendBtn.classList.toggle("is-mic", showMic);
  sendBtn.setAttribute(
    "aria-label",
    showMic ? (getAppLang() === "id" ? "Rekam pesan suara" : "Record voice note") : (getAppLang() === "id" ? "Kirim pesan" : "Send message")
  );
}

// =========================
// MEDIA TOGGLE & ARROW HELPERS
// =========================

function setMediaArrowState(container, isOpen) {
  if (!container) return;
  const arrow = container.querySelector(
    ".photo-message-arrow, .video-message-arrow"
  );
  if (arrow) {
    arrow.classList.toggle("is-open", Boolean(isOpen));
  }
}

function closeOpenedPhotoCard(card, headerBtn = null) {
  if (!card) return;

  if (card.photoCountdownInterval) {
    clearInterval(card.photoCountdownInterval);
    card.photoCountdownInterval = null;
  }

  const view = card.querySelector(".photo-view");
  if (view) {
    view.querySelectorAll("img").forEach(img => {
      img.removeAttribute("src");
    });
    view.innerHTML = "";
  }

  card.classList.remove("is-opened");
  const parentMessage = card.closest(".message");
  if (parentMessage) {
    parentMessage.classList.remove("photo-opened");
  }

  const btn = headerBtn || card.querySelector(".photo-message-header");
  if (btn) {
    btn.disabled = false;
  }

  setMediaArrowState(card, false);
}

function closeOpenedVideoCard(card, headerBtn = null) {
  if (!card) return;

  const viewBox = card.querySelector(".video-view");
  if (viewBox) {
    viewBox.querySelectorAll("video").forEach(videoEl => {
      try {
        videoEl.pause();
      } catch {}
      videoEl.removeAttribute("src");
      videoEl.load();
    });
    viewBox.innerHTML = "";
  }

  const parentMessage = card.closest(".message");
  if (parentMessage) {
    parentMessage.classList.remove("video-opened");
  }

  const btn = headerBtn || card.querySelector(".video-message-header");
  if (btn) {
    btn.disabled = false;
  }

  setMediaArrowState(card, false);
}

// =========================
// VOICE NOTE RECORD & SEND
// =========================

function updateVoiceTimerUI() {
  const timerEl = $("voiceTimer");
  if (timerEl) {
    timerEl.textContent = formatVoiceDuration(voiceSeconds);
  }
}

function cleanupVoiceStream() {
  clearInterval(voiceTimerInterval);
  voiceTimerInterval = null;

  if (voiceStream) {
    voiceStream.getTracks().forEach(track => track.stop());
    voiceStream = null;
  }

  mediaRecorder = null;
  voiceChunks = [];
  voiceSeconds = 0;
  isRecordingVoice = false;
  updateVoiceTimerUI();

  const bar = $("voiceRecordBar");
  const chatInputEl = $("chatInputBox") || document.querySelector(".chat-input");
  if (bar) bar.hidden = true;
  if (chatInputEl) chatInputEl.classList.remove("is-recording");
  syncSendButtonMode();
}

function pickSupportedAudioMimeType() {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
    return "";
  }
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus"
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return "";
}

async function startVoiceRecording() {
  if (activeChatMode !== "friend" && activeChatMode !== "group") return;
  if (isRecordingVoice || sendingVoice || !isChatSessionActive()) return;

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
    setChatNotice("This browser does not support voice recording.", 4000);
    return;
  }

  stopActiveAudioPlayback();
  closeAttachMenu();
  setEmojiPanel(false);
  closeStrangerKeyboard();
  closeChatActionsMenu();

  try {
    voiceStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    setChatNotice("Microphone permission denied or unavailable.", 4000);
    return;
  }

  const mimeType = pickSupportedAudioMimeType();
  voiceChunks = [];
  voiceSeconds = 0;
  voiceStopMode = "cancel";

  try {
    mediaRecorder = mimeType
      ? new MediaRecorder(voiceStream, { mimeType })
      : new MediaRecorder(voiceStream);
  } catch {
    cleanupVoiceStream();
    setChatNotice((getAppLang() === "id" ? "Gagal memulai perekam suara." : "Failed to start voice recorder."), 4000);
    return;
  }

  mediaRecorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      voiceChunks.push(event.data);
    }
  };

  mediaRecorder.onstop = async () => {
    const mode = voiceStopMode;
    const recordedDuration = Math.max(1, voiceSeconds);
    const actualMime = mediaRecorder?.mimeType || mimeType || "audio/webm";
    const blob = new Blob(voiceChunks, { type: actualMime });

    cleanupVoiceStream();

    if (mode === "send" && blob.size > 0) {
      await sendVoiceNote(blob, recordedDuration);
    }
  };

  mediaRecorder.start(250);
  isRecordingVoice = true;
  updateVoiceTimerUI();

  const bar = $("voiceRecordBar");
  const chatInputEl = $("chatInputBox") || document.querySelector(".chat-input");
  if (bar) bar.hidden = false;
  if (chatInputEl) chatInputEl.classList.add("is-recording");

  voiceTimerInterval = setInterval(() => {
    voiceSeconds += 1;
    updateVoiceTimerUI();
    if (Number.isFinite(MAX_VOICE_SECONDS) && voiceSeconds >= MAX_VOICE_SECONDS) {
      stopVoiceRecording("send");
    }
  }, 1000);
}

function stopVoiceRecording(mode = "cancel") {
  voiceStopMode = mode;
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    try {
      mediaRecorder.stop();
    } catch {
      cleanupVoiceStream();
    }
  } else {
    cleanupVoiceStream();
  }
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error((getAppLang() === "id" ? "Gagal membaca file audio." : "Failed to read audio file.")));
    reader.readAsDataURL(blob);
  });
}

async function sendGlobalVoiceNote(blob, durationSeconds) {
  if (!blob || sendingVoice || activeChatMode !== "global" || !currentProfile) return;


  sendingVoice = true;
  setChatNotice("Sending voice note...");

  const msgId = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : ("gv-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));
  const rawAvatar = (currentProfile.avatar_url || "").trim();
  const senderName = (currentProfile.display_name || "").trim() || "Member";
  const createdAt = new Date().toISOString();

  try {
    const voiceData = await blobToDataUrl(blob);
    const contentPayload = JSON.stringify({ voiceData, duration: durationSeconds });

    const messageObj = {
      id: msgId,
      sender_id: currentProfile.id,
      sender_name: senderName,
      sender_avatar: rawAvatar.length <= 4000 ? rawAvatar : null,
      message_type: "voice",
      content: contentPayload,
      duration_seconds: durationSeconds,
      created_at: createdAt
    };

    let sentViaDb = false;
    if (globalEdgeAvailable) {
      try {
        const res = await callFunction("global-chat", {
          action: "send",
          id: msgId,
          senderId: currentProfile.id,
          passwordHash: globalPasswordHash(),
          senderName,
          senderAvatar: rawAvatar || null,
          messageType: "voice",
          content: contentPayload
        });
        if (res?.message || res?.success) sentViaDb = true;
      } catch (e) {
        console.warn("Global voice edge failed:", e);
      }
    }
    let sentViaRealtime = false;
    if (globalChannel && globalRealtimeReady && contentPayload.length <= 28000) {
      const res = await globalChannel.send({
        type: "broadcast",
        event: "global_message",
        payload: messageObj
      });
      sentViaRealtime = res === "ok";
    }

    if (!sentViaDb && !sentViaRealtime) {
      throw new Error((getAppLang() === "id" ? "Ukuran pesan suara terlalu besar." : "Voice note is too large for live broadcast without DB."));
    }

    recordMyGlobalMessageId(msgId);
    markGlobalChatSeenNow();
    addMessage({
      ...messageObj,
      sender_avatar: rawAvatar || null,
      isMine: true
    });
    clearChatNotice();
  } catch (err) {
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal mengirim pesan suara." : "Failed to send voice note."), 4000);
  } finally {
    sendingVoice = false;
  }
}

async function sendVoiceNote(blob, durationSeconds) {
  if (activeChatMode === "global") {
    await sendGlobalVoiceNote(blob, durationSeconds);
    return;
  }
  if (activeChatMode === "friend") {
    await sendFriendVoiceNote(blob, durationSeconds);
    return;
  }
  if (activeChatMode === "group") {
    await sendGroupVoiceNote(blob, durationSeconds);
    return;
  }

}

function createPlayIconSvg() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const poly = document.createElementNS(ns, "polygon");
  poly.setAttribute("points", "7 5 19 12 7 19 7 5");
  svg.appendChild(poly);
  return svg;
}

function createPauseIconSvg() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const r1 = document.createElementNS(ns, "rect");
  r1.setAttribute("x", "6");
  r1.setAttribute("y", "5");
  r1.setAttribute("width", "4");
  r1.setAttribute("height", "14");
  r1.setAttribute("rx", "1.5");
  const r2 = document.createElementNS(ns, "rect");
  r2.setAttribute("x", "14");
  r2.setAttribute("y", "5");
  r2.setAttribute("width", "4");
  r2.setAttribute("height", "14");
  r2.setAttribute("rx", "1.5");
  svg.append(r1, r2);
  return svg;
}

function renderVoiceMessageCard(message) {
  const parsed =
    typeof parseVoiceContent === "function" ? parseVoiceContent(message.content) : {};
  const rawContent = typeof message?.content === "string" ? message.content : "";
  let jsonDuration = 0;
  if (rawContent.startsWith("{")) {
    try {
      const obj = JSON.parse(rawContent);
      if (obj && typeof obj.duration === "number" && Number.isFinite(obj.duration) && obj.duration > 0) {
        jsonDuration = obj.duration;
      }
    } catch {}
  }
  const isPlainLabel = !rawContent.startsWith("data:") && !rawContent.startsWith("{");
  const matchSec = isPlainLabel ? rawContent.match(/(\d+(?:\.\d+)?)\s*s\b/i) : null;
  const parsedDuration =
    jsonDuration > 0
      ? jsonDuration
      : typeof message?.duration_seconds === "number" && message.duration_seconds > 0
      ? message.duration_seconds
      : typeof parsed?.duration === "number" && Number.isFinite(parsed.duration) && parsed.duration > 0
      ? parsed.duration
      : matchSec
      ? Number(matchSec[1])
      : 0;
  const initialDuration = parsedDuration > 0 ? parsedDuration : 0;

  const card = document.createElement("div");
  card.className = "voice-message-card";

  const audio = document.createElement("audio");
  audio.preload = "metadata";

  const playBtn = document.createElement("button");
  playBtn.type = "button";
  playBtn.className = "voice-play-btn";
  playBtn.setAttribute("aria-label", "Putar voice note");
  playBtn.appendChild(createPlayIconSvg());

  const trackWrap = document.createElement("div");
  trackWrap.className = "voice-track-wrap";

  const barTrack = document.createElement("div");
  barTrack.className = "voice-custom-track";
  barTrack.style.cssText =
    "position:relative;width:100%;height:18px;display:flex;align-items:center;cursor:pointer;touch-action:none;";

  const isMineVn = Boolean(message?.isMine);
  const railBg = isMineVn ? "rgba(255,255,255,0.28)" : "rgba(15,23,42,0.14)";
  const fillBg = isMineVn ? "#ffffff" : "#2563eb";
  const thumbBorder = isMineVn ? "#1d4ed8" : "#2563eb";

  const barRail = document.createElement("div");
  barRail.style.cssText =
    `position:relative;width:100%;height:4px;border-radius:999px;background:${railBg};overflow:visible;`;

  const barFill = document.createElement("div");
  barFill.style.cssText =
    `position:absolute;left:0;top:0;height:100%;width:0%;border-radius:999px;background:${fillBg};pointer-events:none;`;

  const barThumb = document.createElement("div");
  barThumb.style.cssText =
    `position:absolute;top:50%;left:0%;width:12px;height:12px;border-radius:999px;background:#ffffff;border:2px solid ${thumbBorder};box-shadow:0 1px 4px rgba(15,23,42,0.25);transform:translate(-50%,-50%);pointer-events:none;`;

  barRail.append(barFill, barThumb);
  barTrack.appendChild(barRail);

  const metaRow = document.createElement("div");
  metaRow.className = "voice-meta-row";

  const timeLabel = document.createElement("span");
  timeLabel.className = "voice-time-label";
  timeLabel.textContent = formatVoiceDuration(initialDuration);

  const badgeLabel = document.createElement("span");
  badgeLabel.className = "voice-badge-label";
  badgeLabel.textContent = t("media_voice");

  metaRow.append(timeLabel, badgeLabel);
  trackWrap.append(barTrack, metaRow);
  card.append(playBtn, trackWrap, audio);

  let isDragging = false;
  let isLoadingUrl = false;
  let signedUrlCache = "";
  let signedUrlExpiresAt = 0;
  let knownDuration = initialDuration;
  let rafId = null;

  const getDur = (currentSec = 0) => {
    if (knownDuration > 0) {
      if (!audio.ended && currentSec > knownDuration + 1) {
        knownDuration = currentSec;
      }
      return knownDuration;
    }

    const d = audio.duration;
    if (typeof d === "number" && Number.isFinite(d) && d > 0) {
      knownDuration = d;
      return knownDuration;
    }

    return 0;
  };

  const setBarPercent = (pct) => {
    const safePct = Math.min(100, Math.max(0, pct));
    barFill.style.width = `${safePct}%`;
    barThumb.style.left = `${safePct}%`;
  };

  const syncFromAudio = () => {
    const cur =
      typeof audio.currentTime === "number" &&
      Number.isFinite(audio.currentTime) &&
      audio.currentTime > 0
        ? audio.currentTime
        : 0;
    const dur = getDur(cur);

    if (!isDragging) {
      if (dur > 0 && cur > 0) {
        setBarPercent((Math.min(cur, dur) / dur) * 100);
      } else {
        setBarPercent(0);
      }

      if (!audio.paused && cur > 0) {
        timeLabel.textContent = formatVoiceDuration(cur);
      } else if (audio.paused && cur === 0) {
        timeLabel.textContent = formatVoiceDuration(dur);
      } else if (audio.paused && cur > 0) {
        timeLabel.textContent = formatVoiceDuration(cur);
      }
    }
  };

  const stopLoop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const startLoop = () => {
    stopLoop();
    const step = () => {
      if (audio.paused || audio.ended) {
        rafId = null;
        return;
      }
      syncFromAudio();
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
  };

  const setPlayingState = (playing) => {
    card.classList.toggle("is-playing", playing);
    playBtn.innerHTML = "";
    playBtn.appendChild(playing ? createPauseIconSvg() : createPlayIconSvg());
    playBtn.setAttribute(
      "aria-label",
      playing ? "Jeda voice note" : "Putar voice note"
    );
    barFill.style.background = playing ? "#759eff" : "#ffffff";
  };

  const ensureVoiceSrc = async () => {
    const now = Date.now();
    if (signedUrlCache && now < signedUrlExpiresAt) {
      if (!audio.src || audio.src !== signedUrlCache) {
        audio.src = signedUrlCache;
      }
      return true;
    }

    if (typeof message?.content === "string") {
      let inlineSrc = "";
      let inlineDur = 0;
      if (message.content.startsWith("data:audio/")) {
        inlineSrc = message.content;
      } else if (message.content.startsWith("{")) {
        try {
          const parsed = JSON.parse(message.content);
          if (parsed?.voiceData) {
            inlineSrc = parsed.voiceData;
            inlineDur = Number(parsed.duration || 0);
          }
        } catch {}
      }
      if (inlineSrc) {
        if (knownDuration <= 0 && inlineDur > 0) {
          knownDuration = inlineDur;
        }
        signedUrlCache = inlineSrc;
        signedUrlExpiresAt = now + 3600 * 1000;
        if (audio.src !== signedUrlCache) {
          audio.src = signedUrlCache;
          audio.load();
        }
        card.classList.remove("is-error");
        return true;
      }
    }

    const activeConversation = conversationId;
    if (!message?.id || !activeConversation || !token) {
      return false;
    }

    const result = await callFunction("open-voice", {
      token,
      conversationId: activeConversation,
      messageId: message.id
    });

    if (conversationId !== activeConversation) {
      return false;
    }

    if (!result.success || !result.voiceUrl) {
      throw new Error(result.message || (getAppLang() === "id" ? "Tidak dapat memuat pesan suara." : "Unable to load voice note."));
    }

    if (
      knownDuration <= 0 &&
      typeof result.durationSeconds === "number" &&
      Number.isFinite(result.durationSeconds) &&
      result.durationSeconds > 0
    ) {
      knownDuration = result.durationSeconds;
    }

    signedUrlCache = result.voiceUrl;
    signedUrlExpiresAt = now + 95 * 1000;

    if (audio.src !== signedUrlCache) {
      audio.src = signedUrlCache;
      audio.load();
    }

    card.classList.remove("is-error");
    return true;
  };

  playBtn.addEventListener("click", async (event) => {
    event.stopPropagation();
    if (isLoadingUrl) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    isLoadingUrl = true;
    playBtn.disabled = true;
    const prevText = timeLabel.textContent;
    timeLabel.textContent = (getAppLang() === "id" ? "Memuat..." : "Loading...");
    setBarPercent(0);

    try {
      const ready = await ensureVoiceSrc();
      if (!ready) {
        timeLabel.textContent = prevText;
        return;
      }

      if (activePlayingAudio && activePlayingAudio !== audio) {
        try {
          activePlayingAudio.pause();
        } catch {}
      }

      activePlayingAudio = audio;
      try {
        await audio.play();
      } catch (playErr) {
        if (signedUrlCache && (playErr?.name === "NotSupportedError" || /supported source/i.test(playErr?.message || ""))) {
          const resp = await fetch(signedUrlCache);
          const rawBlob = await resp.blob();
          const fixedBlob = rawBlob.type && rawBlob.type.startsWith("audio/")
            ? rawBlob
            : new Blob([rawBlob], { type: "audio/webm" });
          const objUrl = URL.createObjectURL(fixedBlob);
          signedUrlCache = objUrl;
          audio.src = objUrl;
          audio.load();
          await audio.play();
        } else {
          throw playErr;
        }
      }
      syncFromAudio();
      startLoop();
    } catch (error) {
      stopLoop();
      setPlayingState(false);
      card.classList.add("is-error");
      timeLabel.textContent = (getAppLang() === "id" ? "Gagal memuat" : "Load failed");
      setChatNotice(
        "Unable to play voice note: " + (error.message || (getAppLang() === "id" ? "Terjadi kesalahan." : "An error occurred.")),
        4000
      );
    } finally {
      isLoadingUrl = false;
      playBtn.disabled = false;
    }
  });

  const getRatioFromClientX = (clientX) => {
    const rect = barRail.getBoundingClientRect();
    if (!rect.width) return 0;
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  };

  barTrack.addEventListener("pointerdown", (event) => {
    event.stopPropagation();
    isDragging = true;
    stopLoop();
    barTrack.setPointerCapture(event.pointerId);
    const ratio = getRatioFromClientX(event.clientX);
    setBarPercent(ratio * 100);
    const dur = getDur();
    if (dur > 0) {
      timeLabel.textContent = formatVoiceDuration(ratio * dur);
    }
  });

  barTrack.addEventListener("pointermove", (event) => {
    if (!isDragging) return;
    event.stopPropagation();
    const ratio = getRatioFromClientX(event.clientX);
    setBarPercent(ratio * 100);
    const dur = getDur();
    if (dur > 0) {
      timeLabel.textContent = formatVoiceDuration(ratio * dur);
    }
  });

  const releaseDrag = (event) => {
    if (!isDragging) return;
    event.stopPropagation();
    const ratio = getRatioFromClientX(event.clientX);
    const dur = getDur();
    if (dur > 0) {
      try {
        audio.currentTime = ratio * dur;
      } catch {}
    }
    isDragging = false;
    syncFromAudio();
    if (!audio.paused && !audio.ended) {
      startLoop();
    }
  };

  barTrack.addEventListener("pointerup", releaseDrag);
  barTrack.addEventListener("pointercancel", (event) => {
    event.stopPropagation();
    isDragging = false;
    syncFromAudio();
    if (!audio.paused && !audio.ended) {
      startLoop();
    }
  });
  barTrack.addEventListener("click", (event) => event.stopPropagation());

  audio.addEventListener("loadedmetadata", syncFromAudio);
  audio.addEventListener("durationchange", syncFromAudio);
  audio.addEventListener("timeupdate", syncFromAudio);

  audio.addEventListener("play", () => {
    setPlayingState(true);
    syncFromAudio();
    startLoop();
  });

  audio.addEventListener("pause", () => {
    stopLoop();
    if (activePlayingAudio === audio) {
      activePlayingAudio = null;
    }
    setPlayingState(false);
    syncFromAudio();
  });

  audio.addEventListener("ended", () => {
    stopLoop();
    if (activePlayingAudio === audio) {
      activePlayingAudio = null;
    }
    setPlayingState(false);
    try {
      audio.currentTime = 0;
    } catch {}
    setBarPercent(0);
    timeLabel.textContent = formatVoiceDuration(getDur(0));
  });

  audio.addEventListener("error", () => {
    stopLoop();
    signedUrlCache = "";
    signedUrlExpiresAt = 0;
    setPlayingState(false);
    card.classList.add("is-error");
    timeLabel.textContent = (getAppLang() === "id" ? "Gagal memuat" : "Load failed");
  });

  return card;
}

// =========================
// CHAT ACTIONS MENU HELPER
// =========================

function closeChatActionsMenu() {
  const details = $("chatActionsMenu") || document.querySelector(".chat-actions");
  if (details && details.open) {
    details.open = false;
  }
}

document.addEventListener("click", (event) => {
  const details = $("chatActionsMenu") || document.querySelector(".chat-actions");
  if (details && details.open && !details.contains(event.target)) {
    details.open = false;
  }

  const attachMenu = $("attachMenu");
  const attachWrap = document.querySelector(".attach-wrap");
  if (attachMenu && !attachMenu.hidden && attachWrap && !attachWrap.contains(event.target)) {
    closeAttachMenu();
  }
});

// =========================
// TRANSIENT PRESS REFLECTION HELPER
// =========================

function bindTransientFlash(element, className, durationMs = 170) {
  if (!element) return;
  let timer = null;

  const clearFlash = () => {
    clearTimeout(timer);
    timer = null;
    element.classList.remove(className);
  };

  const triggerFlash = () => {
    clearFlash();
    void element.offsetWidth;
    element.classList.add(className);
    timer = setTimeout(() => {
      element.classList.remove(className);
      timer = null;
    }, durationMs);
  };

  element.addEventListener("pointerdown", triggerFlash);
  element.addEventListener("pointerup", clearFlash);
  element.addEventListener("pointercancel", clearFlash);
}

bindTransientFlash($("startBtn"), "is-blue-flash", 180);
bindTransientFlash($("cancelSearchBtn"), "is-cancel-flash", 160);
bindTransientFlash($("insideCancelSearchBtn"), "is-cancel-flash", 160);

// =========================
// SVG ICONS HELPER
// =========================

function createTrashIcon(size = 15) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  const paths = [
    ["path", { d: "M3 6h18" }],
    ["path", { d: "M8 6V4.5A1.5 1.5 0 0 1 9.5 3h5A1.5 1.5 0 0 1 16 4.5V6" }],
    ["path", { d: "M19 6l-1 14a2 2 0 0 1-2 1.8H8a2 2 0 0 1-2-1.8L5 6" }],
    ["line", { x1: "10", y1: "11", x2: "10", y2: "17" }],
    ["line", { x1: "14", y1: "11", x2: "14", y2: "17" }]
  ];

  paths.forEach(([tag, attrs]) => {
    const el = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    svg.appendChild(el);
  });

  return svg;
}

function createChevronRightIcon() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "14");
  svg.setAttribute("height", "14");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("context-chevron");

  const poly = document.createElementNS(ns, "polyline");
  poly.setAttribute("points", "9 18 15 12 9 6");
  svg.appendChild(poly);

  return svg;
}

function createMediaMoreButton(onToggleMenu) {
  const moreBtn = document.createElement("button");
  moreBtn.type = "button";
  moreBtn.className = "media-more-btn";
  moreBtn.setAttribute("aria-label", "Message options");
  moreBtn.title = "Message options";
  moreBtn.textContent = "⋮";
  moreBtn.style.cssText = [
    "background: transparent",
    "border: none",
    "color: inherit",
    "font-size: 18px",
    "line-height: 1",
    "padding: 6px 8px",
    "border-radius: 8px",
    "cursor: pointer",
    "opacity: 0.85",
    "flex-shrink: 0"
  ].join(";");

  moreBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    onToggleMenu();
  });

  return moreBtn;
}

function createExpandIconButton(ariaLabel, title, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "media-fullscreen-btn";
  btn.setAttribute("aria-label", ariaLabel);
  btn.title = title;
  btn.textContent = "⛶";
  btn.style.cssText = [
    "position: absolute",
    "top: 8px",
    "right: 8px",
    "z-index: 3",
    "width: 32px",
    "height: 32px",
    "border-radius: 999px",
    "border: 1px solid rgba(255,255,255,0.22)",
    "background: rgba(10,12,18,0.72)",
    "color: #ffffff",
    "font-size: 15px",
    "line-height: 1",
    "display: inline-flex",
    "align-items: center",
    "justify-content: center",
    "cursor: pointer"
  ].join(";");

  btn.addEventListener("click", (event) => {
    event.stopPropagation();
    onClick();
  });

  return btn;
}

function closeAllMessageMenus(exceptItem = null) {
  document.querySelectorAll(".message").forEach(msg => {
    if (msg !== exceptItem) {
      msg.classList.remove("menu-open");
      const menu = msg.querySelector(".message-context-menu");
      if (menu) {
        menu.style.display = "none";
        const submenu = menu.querySelector(".message-delete-submenu");
        if (submenu) submenu.style.display = "none";
      }
      const trigger = msg.querySelector(".message-context-option");
      if (trigger) {
        trigger.classList.remove("expanded", "is-red-flash");
      }
    }
  });
}

// =========================
// EMOJI & GRAPHEME DELETE LOGIC
// =========================

const graphemeSegmenter =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("id", { granularity: "grapheme" })
    : null;

function getPreviousClusterLength(textBeforeCursor) {
  if (!textBeforeCursor) return 0;

  if (graphemeSegmenter) {
    let lastSegment = null;
    for (const seg of graphemeSegmenter.segment(textBeforeCursor)) {
      lastSegment = seg;
    }
    if (lastSegment) {
      return lastSegment.segment.length;
    }
  }

  const codePoints = Array.from(textBeforeCursor);
  const lastCodePoint = codePoints[codePoints.length - 1];
  return lastCodePoint ? lastCodePoint.length : 1;
}

function deleteFromInput(inputElement, fallbackStart = null, fallbackEnd = null) {
  if (!inputElement) return;

  const value = inputElement.value;
  let start = inputElement.selectionStart;
  let end = inputElement.selectionEnd;

  if (typeof start !== "number" || typeof end !== "number") {
    start = typeof fallbackStart === "number"
      ? Math.min(fallbackStart, value.length)
      : value.length;
    end = typeof fallbackEnd === "number"
      ? Math.min(fallbackEnd, value.length)
      : value.length;
  }

  if (start === 0 && end === 0) {
    emojiCursorStart = 0;
    emojiCursorEnd = 0;
    return;
  }

  let newValue;
  let nextCursor;

  if (start !== end) {
    newValue = value.slice(0, start) + value.slice(end);
    nextCursor = start;
  } else {
    const beforeCursor = value.slice(0, start);
    const removeLen = Math.max(1, getPreviousClusterLength(beforeCursor));
    const deleteFrom = Math.max(0, start - removeLen);

    newValue = value.slice(0, deleteFrom) + value.slice(start);
    nextCursor = deleteFrom;
  }

  inputElement.value = newValue;
  emojiCursorStart = nextCursor;
  emojiCursorEnd = nextCursor;

  try {
    inputElement.setSelectionRange(nextCursor, nextCursor);
  } catch {
    // Abaikan jika tidak didukung
  }

  autoResizeComposer();

  inputElement.dispatchEvent(
    new Event("input", { bubbles: true })
  );
}

function renderEmojiPanel() {
  const grid = $("emojiGrid");

  if (!grid || grid.dataset.ready === "true") return;

  const fragment = document.createDocumentFragment();

  INPUT_EMOJIS.forEach(emoji => {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = emoji;
    button.setAttribute("aria-label", emoji);

    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      button.classList.add("is-pressed");
    });

    const clearEmojiPress = () => {
      button.classList.remove("is-pressed");
    };

    button.addEventListener("pointerup", clearEmojiPress);
    button.addEventListener("pointerleave", clearEmojiPress);
    button.addEventListener("pointercancel", clearEmojiPress);
    button.addEventListener("blur", clearEmojiPress);

    button.addEventListener("click", () => {
      clearEmojiPress();
      insertEmoji(emoji);
    });

    fragment.appendChild(button);
  });

  grid.appendChild(fragment);
  grid.dataset.ready = "true";
}

function insertEmoji(emoji) {
  const input = $("messageInput");

  const currentValue = input.value;

  const rawStart = typeof input.selectionStart === "number"
    ? input.selectionStart
    : emojiCursorStart;
  const rawEnd = typeof input.selectionEnd === "number"
    ? input.selectionEnd
    : emojiCursorEnd;

  const start = Math.min(Math.max(0, rawStart), currentValue.length);
  const end = Math.min(Math.max(start, rawEnd), currentValue.length);

  const newValue =
    currentValue.slice(0, start) +
    emoji +
    currentValue.slice(end);

  if (newValue.length > input.maxLength) return;

  input.value = newValue;

  const cursorPosition = start + emoji.length;

  emojiCursorStart = cursorPosition;
  emojiCursorEnd = cursorPosition;

  try {
    input.setSelectionRange(cursorPosition, cursorPosition);
  } catch {
    // Abaikan jika tidak didukung
  }

  autoResizeComposer();

  requestAnimationFrame(() => {
    try {
      input.setSelectionRange(cursorPosition, cursorPosition);
    } catch {
      // Abaikan jika tidak didukung
    }
    autoResizeComposer();
  });

  input.dispatchEvent(
    new Event("input", { bubbles: true })
  );
}

function attachHoldDelete(buttonElement, onDeleteStep, options = {}) {
  if (!buttonElement) return;

  const { flashClass = null, flashDuration = 150 } = options;
  let deleteInterval = null;
  let deleteDelay = null;
  let flashTimer = null;
  let handledByHold = false;

  const clearFlash = () => {
    clearTimeout(flashTimer);
    flashTimer = null;
    if (flashClass) {
      buttonElement.classList.remove(flashClass);
    }
  };

  const triggerRedFlash = () => {
    if (!flashClass) return;
    clearFlash();
    void buttonElement.offsetWidth;
    buttonElement.classList.add(flashClass);
    flashTimer = setTimeout(() => {
      buttonElement.classList.remove(flashClass);
      flashTimer = null;
    }, flashDuration);
  };

  const clearPressVisual = () => {
    buttonElement.classList.remove("is-holding");
    clearFlash();
  };

  const stopDeleting = () => {
    clearTimeout(deleteDelay);
    clearInterval(deleteInterval);
    deleteDelay = null;
    deleteInterval = null;
    clearPressVisual();
  };

  buttonElement.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    stopDeleting();
    handledByHold = false;
    buttonElement.classList.add("is-holding");
    triggerRedFlash();

    onDeleteStep();

    deleteDelay = setTimeout(() => {
      handledByHold = true;
      deleteInterval = setInterval(() => {
        onDeleteStep();
      }, 65);
    }, 280);
  });

  buttonElement.addEventListener("pointerup", (event) => {
    event.preventDefault();
    stopDeleting();
  });

  buttonElement.addEventListener("pointerleave", stopDeleting);
  buttonElement.addEventListener("pointercancel", stopDeleting);

  buttonElement.addEventListener("click", (event) => {
    event.preventDefault();
    stopDeleting();
    if (handledByHold) {
      handledByHold = false;
    }
  });
}

/* ===== STRANGER KEYBOARD SYSTEM ===== */

const strangerInput = $("messageInput");
const strangerKeyboard = $("strangerKeyboard");
const keyboardKeys = $("keyboardKeys");

const isTouchDevice =
  window.matchMedia("(pointer: coarse)").matches ||
  navigator.maxTouchPoints > 0;

let keyboardShift = false;
let keyboardSymbols = false;

function isChatSessionActive() {
  return activeChatMode === "global" || activeChatMode === "friend" || activeChatMode === "group" || Boolean(conversationId);
}

function openStrangerKeyboard() {}

function closeStrangerKeyboard() {}

function setEmojiPanel() {
  emojiPanelOpen = false;
}

function toggleEmojiPanel() {
  if (emojiPanelOpen) {
    setEmojiPanel(false, { restoreKeyboardOnClose: true });
    return;
  }

  const input = $("messageInput");

  emojiCursorStart = input.selectionStart ?? input.value.length;
  emojiCursorEnd = input.selectionEnd ?? input.value.length;

  setEmojiPanel(true);
  input.blur();
}

function insertKeyboardText(value) {
  const input = strangerInput;

  const currentValue = input.value;
  const start = input.selectionStart ?? currentValue.length;
  const end = input.selectionEnd ?? currentValue.length;

  const newValue =
    currentValue.slice(0, start) +
    value +
    currentValue.slice(end);

  if (newValue.length > input.maxLength) return;

  input.value = newValue;

  const cursor = start + value.length;
  emojiCursorStart = cursor;
  emojiCursorEnd = cursor;

  try {
    input.setSelectionRange(cursor, cursor);
  } catch {
    // Abaikan jika tidak didukung
  }

  autoResizeComposer();

  input.dispatchEvent(
    new Event("input", { bubbles: true })
  );
}

function deleteKeyboardText() {
  deleteFromInput(strangerInput, emojiCursorStart, emojiCursorEnd);
}

function renderStrangerKeyboard() {
  if (!keyboardKeys) return;

  keyboardKeys.replaceChildren();

  const rows = keyboardSymbols
    ? [
        ["1","2","3","4","5","6","7","8","9","0"],
        ["@","#","$","%","&","-","+","(",")","/"],
        ["=","*","\"","'",":",";","!","?","⌫"],
        ["ABC",",","SPACE",".","↵"]
      ]
    : [
        ["q","w","e","r","t","y","u","i","o","p"],
        ["a","s","d","f","g","h","j","k","l"],
        ["⇧","z","x","c","v","b","n","m","⌫"],
        ["?123",",","SPACE",".","↵"]
      ];

  rows.forEach((row) => {
    const rowElement = document.createElement("div");
    rowElement.className = "keyboard-row";

    row.forEach((key) => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "keyboard-key";

      let label = key;

      if (key === "SPACE") label = "Spasi";
      if (key === "⇧") label = "⇧";
      if (key === "⌫") label = "⌫";
      if (key === "↵") label = "Enter";

      button.textContent = label;

      if (
        ["⇧","⌫","?123","ABC","SPACE","↵",","]
          .includes(key)
      ) {
        button.classList.add("special");
      }

      if (key === "⌫") {
        button.classList.add("delete-key");
      }

      if (key === "↵") {
        button.classList.add("accent");
      }

      if (key === "SPACE") {
        button.classList.add("space");
      }

      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
      });

      if (key === "⌫") {
        attachHoldDelete(button, deleteKeyboardText, {
          flashClass: "is-red-flash",
          flashDuration: 150
        });
      } else {
        button.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          handleKeyboardKey(key);
        });
      }

      rowElement.appendChild(button);
    });

    keyboardKeys.appendChild(rowElement);
  });
}

function handleKeyboardKey(key) {
  if (key === "⇧") {
    keyboardShift = !keyboardShift;
    renderStrangerKeyboard();
    return;
  }

  if (key === "⌫") {
    deleteKeyboardText();
    return;
  }

  if (key === "?123") {
    keyboardSymbols = true;
    renderStrangerKeyboard();
    return;
  }

  if (key === "ABC") {
    keyboardSymbols = false;
    renderStrangerKeyboard();
    return;
  }

  if (key === "SPACE") {
    insertKeyboardText(" ");
    return;
  }

  if (key === "↵") {
    sendMessage();
    closeStrangerKeyboard();
    return;
  }

  const value =
    keyboardShift && !keyboardSymbols
      ? key.toUpperCase()
      : key;

  insertKeyboardText(value);

  if (keyboardShift && !keyboardSymbols) {
    keyboardShift = false;
    renderStrangerKeyboard();
  }
}

strangerInput?.addEventListener("focus", () => {
  closeAttachMenu();
});

// =========================
// SEARCH UI CONTROL (KOTAK MERAH + ANTI BOSEN + BATAL DI DALAM)
// =========================

function setSearchStatusText(text) {
  const tipEl = $("searchTipText");
  if (searching && tipEl && text) {
    tipEl.textContent = text;
  }
}

function stopSearchTimers() {
  clearInterval(searchElapsedInterval);
  clearInterval(searchTipInterval);
  searchElapsedInterval = null;
  searchTipInterval = null;
  searchStartedAt = 0;
}

function startSearchTimers() {
  stopSearchTimers();
  searchStartedAt = Date.now();
  let tipIndex = 0;

  const updateElapsed = () => {
    const totalSecs = Math.max(0, Math.floor((Date.now() - searchStartedAt) / 1000));
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    if ($("searchElapsedText")) {
      $("searchElapsedText").textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
  };

  if ($("searchTipText")) {
    $("searchTipText").textContent = getSearchTips()[0];
  }
  updateElapsed();

  searchElapsedInterval = setInterval(updateElapsed, 1000);
  searchTipInterval = setInterval(() => {
    tipIndex = (tipIndex + 1) % getSearchTips().length;
    if ($("searchTipText") && searching) {
      $("searchTipText").textContent = getSearchTips()[tipIndex];
    }
  }, 3600);
}


function syncMatchOverlayAvatars() {
  const youImg = $("matchYouAvatarImg");
  const youFallback = $("matchYouAvatarFallback");
  renderAvatarElement(youImg, youFallback, currentProfile?.avatar_url || null);

  const overlay = $("randomMatchOverlay");
  const card = $("strangerChatCard");
  if (overlay) overlay.classList.remove("is-matched");
  if (card) card.classList.remove("is-matched");

  const badge = $("matchPartnerBadge");
  if (badge) badge.textContent = "???";

  const titleEl = $("randomMatchTitle");
  if (titleEl) titleEl.textContent = (getAppLang() === "id" ? "Mencari Teman Acak" : "Finding a Stranger");

  const pImg = $("matchPartnerAvatarImg");
  const pFallback = $("matchPartnerAvatarFallback");
  if (pImg) {
    pImg.hidden = true;
    pImg.style.display = "none";
    pImg.removeAttribute("src");
  }
  if (pFallback) {
    pFallback.hidden = false;
    pFallback.style.display = "flex";
    pFallback.classList.add("is-question");
    pFallback.innerHTML = "?";
  }
}

async function resolveMatchPartnerAvatar(payload) {
  const candidate = payload?.partner || payload?.partnerProfile || null;
  let avatarUrl = String(
    candidate?.avatar_url ||
    candidate?.avatar ||
    payload?.partnerAvatarUrl ||
    payload?.partner_avatar_url ||
    partnerProfile?.avatar_url ||
    ""
  ).trim();
  const pid = String(
    candidate?.id ||
    payload?.partnerId ||
    payload?.partner_id ||
    partnerProfile?.id ||
    ""
  ).trim();

  if (pid && pid !== currentProfile?.id) {
    try {
      const [apiRes, rpcRes] = await Promise.allSettled([
        callProfileApi("get_public_profile", { targetId: pid }),
        supabase.rpc("get_profile_privacy_meta", { p_target_id: pid })
      ]);
      const p = apiRes.status === "fulfilled" ? apiRes.value?.profile : null;
      const rpcRow = (rpcRes.status === "fulfilled" && !rpcRes.value?.error)
        ? (Array.isArray(rpcRes.value?.data) ? rpcRes.value.data[0] : rpcRes.value?.data)
        : null;
      const effectivePrivacy = (rpcRow?.privacy_avatar || p?.privacy_avatar || "everyone");
      if (effectivePrivacy !== "everyone") {
        // Respect partner's privacy setting in anonymous Random Chat
        partnerProfile = {
          id: pid,
          display_name: (p?.display_name || candidate?.display_name || "Stranger").trim(),
          avatar_url: null,
          bio: ""
        };
        return null;
      }
      if (p?.avatar_url) {
        avatarUrl = String(p.avatar_url).trim();
        partnerProfile = {
          id: p.id || pid,
          display_name: (p.display_name || "").trim() || "Stranger",
          avatar_url: avatarUrl,
          bio: (p.bio || "").trim()
        };
      }
    } catch {}
  }
  return avatarUrl || null;
}

async function exchangeMatchAvatarRealtime(conversationId, timeoutMs = 1500) {
  if (!conversationId || typeof supabase === "undefined") return null;
  const myPrivacy = getEffectivePrivacyLevel(currentProfile, "privacy_avatar");
  const myAvatar = (myPrivacy === "everyone" && currentProfile?.avatar_url)
    ? String(currentProfile.avatar_url).trim()
    : "";
  const myPayload = {
    senderId: currentProfile?.id || "",
    avatar_url: myAvatar.length <= 120000 ? myAvatar : "",
    hasAvatar: Boolean(myAvatar)
  };

  return await new Promise((resolve) => {
    let settled = false;
    let tempCh = null;
    let timer = null;
    let resendTimer = null;

    const done = (result) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      if (resendTimer) clearInterval(resendTimer);
      if (tempCh) {
        try { supabase.removeChannel(tempCh); } catch {}
      }
      resolve(result || null);
    };

    timer = setTimeout(() => done(null), timeoutMs);

    try {
      tempCh = supabase
        .channel(`stranger-${conversationId}`, {
          config: {
            broadcast: { self: false },
            presence: { key: currentProfile?.id || token || ("match-" + Math.random().toString(36).slice(2, 8)) }
          }
        })
        .on("broadcast", { event: "profile_sync" }, async ({ payload: p }) => {
          if (!p) return;
          const sid = String(p.senderId || "").trim();
          if (sid && currentProfile?.id && sid === currentProfile.id) return;
          let url = String(p.avatar_url || "").trim();
          if (!url && p.hasAvatar && sid) {
            try {
              const res = await callProfileApi("get_public_profile", { targetId: sid });
              if (res?.profile?.avatar_url) url = String(res.profile.avatar_url).trim();
            } catch {}
          }
          if (sid) {
            partnerProfile = {
              id: sid,
              display_name: "Stranger",
              avatar_url: url || null,
              bio: ""
            };
          }
          // Reply once so the other peer gets our avatar too
          try { tempCh.send({ type: "broadcast", event: "profile_sync", payload: { ...myPayload, display_name: (currentProfile?.display_name || "").trim() || "Stranger", requestReply: false } }); } catch {}
          done(url || null);
        })
        .on("presence", { event: "sync" }, async () => {
          if (settled || !tempCh?.presenceState) return;
          const st = tempCh.presenceState();
          for (const entries of Object.values(st)) {
            if (!Array.isArray(entries)) continue;
            for (const entry of entries) {
              const sid = String(entry?.senderId || "").trim();
              if (!sid || (currentProfile?.id && sid === currentProfile.id)) continue;
              try {
                const res = await callProfileApi("get_public_profile", { targetId: sid });
                const url = res?.profile?.avatar_url ? String(res.profile.avatar_url).trim() : "";
                if (url) {
                  partnerProfile = { id: sid, display_name: "Stranger", avatar_url: url, bio: "" };
                  done(url);
                  return;
                }
              } catch {}
            }
          }
        })
        .subscribe((status) => {
          if (status === "SUBSCRIBED") {
            const reqPayload = { ...myPayload, display_name: (currentProfile?.display_name || "").trim() || "Stranger", requestReply: true };
            try { tempCh.track?.({ senderId: currentProfile?.id || "", display_name: reqPayload.display_name }); } catch {}
            try { tempCh.send({ type: "broadcast", event: "profile_sync", payload: reqPayload }); } catch {}
            resendTimer = setInterval(() => {
              if (settled) return;
              try { tempCh.send({ type: "broadcast", event: "profile_sync", payload: reqPayload }); } catch {}
            }, 400);
          }
        });
    } catch {
      done(null);
    }
  });
}

async function playMatchRevealAndOpen(payload) {
  playMatchSound();
  updatePartnerProfileFromPayload(payload);

  const overlay = $("randomMatchOverlay");
  const card = $("strangerChatCard");
  const isOverlayVisible = overlay && !overlay.hidden;

  if (isOverlayVisible) {
    if (card) card.classList.add("is-matched");
    if (overlay) overlay.classList.add("is-matched");

    const badge = $("matchPartnerBadge");
    if (badge) badge.textContent = "Stranger";

    const titleEl = $("randomMatchTitle");
    if (titleEl) titleEl.textContent = (getAppLang() === "id" ? "Teman Ditemukan!" : "Stranger Found!");

    setSearchStatusText((getAppLang() === "id" ? "Terhubung! Memulai obrolan..." : "Connected! Starting chat..."));

    const pImg = $("matchPartnerAvatarImg");
    const pFallback = $("matchPartnerAvatarFallback");
    if (pImg) { pImg.hidden = true; pImg.style.display = "none"; pImg.removeAttribute("src"); }
    if (pFallback) {
      pFallback.hidden = false;
      pFallback.style.display = "flex";
      pFallback.classList.remove("is-question");
      pFallback.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg>';
    }

    await delay(850);
  }

  await openChat(payload.conversationId);
}

function syncRandomHeaderAvatar() {
  // Keep Random Chat 100% anonymous (STRANGER logo in header)
}

function setSearchingUI(active, options = {}) {
  searching = active;

  $("startBtn").disabled = active;

  const card = $("strangerChatCard");
  if (card) {
    card.classList.toggle("is-searching", active);
  }

  const insideBox = $("searchInsideBox") || $("searchBoxInside");
  if (insideBox) {
    insideBox.hidden = !active;
  }

  const matchOverlay = $("randomMatchOverlay");
  if (matchOverlay) {
    matchOverlay.hidden = !active;
  }
  saveRandomSearchState(active);
  if (active) {
    window._randomSearchOpenedAt = Date.now();
    syncMatchOverlayAvatars();
    pushBackSentinel("randomMatchOverlay");
  } else if (!options.skipPopHistory) {
    syncPopBackSentinel("randomMatchOverlay");
  }

  const resumeBtn = $("resumeActiveChatBtn");
  if (resumeBtn) {
    if (active) {
      resumeBtn.hidden = true;
    } else {
      updateActiveChatBannerUI();
    }
  }

  const radar = $("searchRadar");
  if (radar) {
    radar.hidden = true;
  }

  const cancelBtn = $("cancelSearchBtn") || $("insideCancelSearchBtn");
  if (cancelBtn) {
    cancelBtn.disabled = !active;
  }

  if (active) {
    setHomeStatus("");
    startSearchTimers();
  } else {
    stopSearchTimers();
    cancelRequested = false;
    searchReady = false;
    searchRequestPromise = null;
  }
}

// =========================
// LEGAL PAGES
// =========================

const legalPagesId = {
  about: `
    <p class="legal-meta">TENTANG · STRANGER</p>
    <h3>Apa itu STRANGER?</h3>
    <p>STRANGER adalah ruang obrolan dan komunitas sosial yang dibuat agar kamu mudah menemukan teman baru, bergabung ke Ruang Global 24/7, dan membangun grup chat bersama circle-mu tanpa perlu email atau nomor HP.</p>
    <h3>Identitas Simpel &amp; Privat</h3>
    <p>Setiap akun menggunakan STRANGER ID unik (str-xxxxxx) dan kata sandi. Kamu bebas mengatur siapa yang dapat melihat foto profil, ID, jenis kelamin, maupun tanggal lahirmu melalui Pengaturan → Privasi Profil.</p>
    <h3>Media 24 Jam</h3>
    <p>Foto, video, pesan suara, dan Cerita yang dibagikan otomatis kedaluwarsa setelah 24 jam agar ruang obrolan tetap ringan dan nyaman.</p>
  `,
  privacy: `
    <p class="legal-meta">KEBIJAKAN PRIVASI · STRANGER</p>
    <h3>Data yang Disimpan</h3>
    <p>Kami hanya menyimpan informasi dasar profil (STRANGER ID, nama tampilan, bio, foto profil, dan preferensi privasi) serta pesan yang diperlukan agar fitur obrolan dan grup berjalan.</p>
    <h3>Media Sementara</h3>
    <p>Semua foto, video, pesan suara, dan Cerita akan dibersihkan secara otomatis setelah 24 jam.</p>
    <h3>Kontrol Pengguna</h3>
    <p>Kamu dapat mengubah pengaturan privasi, memblokir pengguna, atau keluar dari akun kapan saja melalui menu Pengaturan.</p>
  `,
  rules: `
    <p class="legal-meta">KETENTUAN PENGGUNAAN · STRANGER</p>
    <h3>1. Saling Menghormati</h3>
    <p>Dilarang melakukan pelecehan, ujaran kebencian, perundungan, atau ancaman terhadap pengguna lain di semua ruangan.</p>
    <h3>2. Aman &amp; Bebas Spam</h3>
    <p>Hindari penipuan, spam, serta penyebaran tautan atau informasi pribadi seperti nomor HP dan email di ruang publik.</p>
    <h3>3. Pelaporan &amp; Penegakan</h3>
    <p>Gunakan fitur Laporkan atau Blokir kapan pun ada pengguna yang melanggar aturan komunitas agar STRANGER tetap aman untuk semua.</p>
  `
};

const legalPages = {
  privacy: `
    <p class="legal-meta">
      STRANGER · Updated December 27, 2026
    </p>

    <h3>1. STRANGER ID Account</h3>
    <p>
      STRANGER lets you create an account and join communities with a unique
      STRANGER ID (str-xxxxxx) and password—no email address or phone number is
      required to get started.
    </p>

    <h3>2. Profile &amp; Community Data</h3>
    <p>
      To power friendships, profiles, and groups, STRANGER stores your chosen
      display name, profile photo, bio, follow relationships, group memberships,
      posts, and 24-hour Stories.
    </p>

    <h3>3. Chats, Groups &amp; Media Expiry</h3>
    <p>
      Global Room and 1-on-1 Random Chat keep conversations light and text-only.
      Friend Chats and Group Communities support text, photos, videos, and voice
      notes. Shared media and Stories automatically expire after 24 hours.
    </p>

    <h3>4. Contact &amp; Link Protection</h3>
    <p>
      To keep communities safe from spam and unwanted outreach, sharing phone
      numbers, email addresses, and external links is blocked across chats and
      Stories.
    </p>

    <h3>5. Privacy &amp; User Control</h3>
    <p>
      You stay in charge of your profile privacy settings, messages, and
      connections. You can delete messages, clear your chat view, leave groups,
      unfollow, block, or report users anytime.
    </p>
  `,

  rules: `
    <p class="legal-meta">
      STRANGER · Community Guidelines &amp; Terms
    </p>

    <p>
      By using STRANGER, you agree to help keep every chat, group, and
      community welcoming, respectful, and safe for everyone.
    </p>

    <h3>1. Respect Everyone</h3>
    <p>
      Harassment, hate speech, threats, bullying, or impersonation are strictly
      prohibited in all rooms, groups, and profiles.
    </p>

    <h3>2. Keep Communities Safe</h3>
    <p>
      Do not use STRANGER for fraud, scams, extortion, solicitation, or
      repetitive spam that disrupts group conversations.
    </p>

    <h3>3. No Personal Contact Info or Links</h3>
    <p>
      Sharing phone numbers, email addresses, or external URLs is not allowed in
      Global Chat, Random Chat, Friend Chat, Group Chat, or Stories.
    </p>

    <h3>4. Mutual Friends &amp; Group Roles</h3>
    <p>
      Direct Friend Chat with media and Stories is unlocked when both users
      follow each other. Group Admins and Moderators help keep communities
      positive—follow group expectations and respect boundaries.
    </p>

    <h3>5. Reporting &amp; Enforcement</h3>
    <p>
      Use the Report or Block tools whenever someone breaks these guidelines.
      Members under review may be temporarily muted in groups, and accounts that
      abuse the platform may be restricted or removed.
    </p>
  `,

  about: `
    <p class="legal-meta">
      STRANGER · Find Friends, Build Communities
    </p>

    <h3>Every Friendship Starts with a Stranger</h3>
    <p>
      STRANGER is a social chat and community space built to help you meet new
      people, spark real conversations, and turn chance encounters into lasting
      circles.
    </p>

    <h3>Spaces to Connect &amp; Belong</h3>
    <p>
      Hang out in the 24/7 Global Room, break the ice in 1-on-1 Random Chat,
      follow people you connect with, and build your own Group Communities with
      Admins and Moderators. Share moments with photos, videos, voice notes, and
      24-hour Stories.
    </p>

    <h3>Simple &amp; Safe by Design</h3>
    <p>
      Sign in effortlessly with your STRANGER ID—no email or phone number
      needed—while keeping full control over your profile privacy, blocked
      users, and community spaces.
    </p>

    <p class="legal-brand">
      FIND FRIENDS · BUILD COMMUNITIES
    </p>
  `
};

// =========================
// CUSTOM MODAL SYSTEM
// =========================

let modalReturnHandler = null;

function closeModal(value = null, options = {}) {
  closeRowActionMenu();
  window._settingsSubpageBackHandler = null;
  syncModalHeaderBackBtn(null);
  stopGroupInfoLivePoll();
  window._groupInfoBusy = false;
  const wasOpen = $("appModal") && !$("appModal").hidden;
  const shouldReturn = value === null && typeof modalReturnHandler === "function";
  const returnFn = shouldReturn ? modalReturnHandler : null;
  modalReturnHandler = null;

  $("appModal").hidden = true;
  if (wasOpen) {
    if (options?.keepSentinel) {
      // Keep "appModal" aligned with the underlying browser history entry for returning via Back
    } else if (options?.skipPopHistory) {
      const idx = strangerNavStack.lastIndexOf("appModal");
      if (idx !== -1) strangerNavStack.splice(idx, 1);
    } else {
      syncPopBackSentinel("appModal");
    }
  }

  if (modalResolver) {
    const resolve = modalResolver;
    modalResolver = null;
    resolve(value);
  }

  const closingModalEl = $("appModal");
  if (closingModalEl && closingModalEl.hidden) {
    closingModalEl.classList.remove("is-fullpage");
    closingModalEl.classList.remove("is-story-composer");
  }
  if (returnFn) {
    returnFn();
  }
}

const FULLPAGE_MODAL_PATTERN = /^(settings|pengaturan|group info|info grup|profile|profil|edit profile|edit profil|edit group|edit grup|account|akun|blocked users|pengguna diblokir|add friends|tambah teman|kick requests|rejoin requests|help center|pusat bantuan|privacy policy|kebijakan privasi|terms of use|ketentuan penggunaan|about stranger|tentang stranger|followers|pengikut|following|mengikuti|new group|grup baru|blocked words filter|filter kata terlarang)/i;


const MODAL_ID_EXACT = {
  "Unfollow": "Berhenti ikuti",
  "Unfollow User": "Berhenti ikuti",
  "Leave Group": "Keluar Grup",
  "Delete Group": "Hapus Grup",
  "Delete Chat": "Hapus Chat",
  "Delete": "Hapus",
  "Delete for Everyone": "Hapus untuk Semua",
  "Block": "Blokir",
  "Block User": "Blokir Pengguna",
  "Unblock": "Buka Blokir",
  "Unblock User": "Buka Blokir",
  "Report User": "Laporkan Pengguna",
  "Confirm Report": "Konfirmasi Laporan",
  "Submit Report": "Kirim Laporan",
  "Report Submitted": "Laporan Terkirim",
  "Report Failed": "Laporan Gagal",
  "Clear Chat": "Hapus Semua Chat",
  "Clear all chat": "Hapus Semua Chat",
  "Clear": "Hapus",
  "End Conversation": "Akhiri Obrolan",
  "End": "Akhiri",
  "Find New Partner": "Cari Teman Baru",
  "Create Group": "Buat Grup",
  "Log Out": "Keluar",
  "Log Out / Switch ID": "Keluar / Ganti ID",
  "Cancel": "Batal",
  "Close": "Tutup",
  "Confirm": "Konfirmasi",
  "Save": "Simpan",
  "Remove": "Hapus",
  "Remove Member": "Keluarkan Anggota",
  "Make Moderator": "Jadikan Moderator",
  "Remove Moderator": "Hapus Moderator",
  "Pin Chat": "Sematkan Chat",
  "Unpin Chat": "Lepas Sematan",
  "Pin to Top": "Sematkan ke Atas",
  "Unpin": "Lepas",
  "Yes": "Ya",
  "No": "Tidak",
  "OK": "OK",
  "Error": "Terjadi Kesalahan",
  "Success": "Berhasil",
  "Harassment": "Pelecehan",
  "Scam / Fraud": "Penipuan",
  "Spam": "Spam",
  "Threats": "Ancaman",
  "Inappropriate messages": "Pesan tidak pantas",
  "Other": "Lainnya",
  "Account Banned": "Akun Dinonaktifkan",
  "Account Warning": "Peringatan Akun",
  "Active Random Chat": "Obrolan Acak Aktif",
  "Cancel Failed": "Gagal Membatalkan",
  "Clear All Chat": "Hapus Semua Chat",
  "Clear All": "Hapus Semua",
  "Conversation Ended": "Obrolan Berakhir",
  "Delete Message": "Hapus Pesan",
  "Invalid ID": "ID Tidak Valid",
  "Search Failed": "Pencarian Gagal",
  "Something Went Wrong": "Terjadi Kesalahan",
  "Unfollow Contact": "Berhenti Ikuti",
  "User Not Found": "Pengguna Tidak Ditemukan",
  "I Understand": "Saya Mengerti",
  "Yes, Find New Partner": "Ya, Cari Teman Baru",
  "End Chat": "Akhiri Obrolan",
  "Privacy Policy": "Kebijakan Privasi",
  "Terms of Use": "Ketentuan Penggunaan",
  "About STRANGER": "Tentang STRANGER",
  "Help Center": "Pusat Bantuan"
};

function translateSystemMsgId(text) {
  if (typeof text !== "string" || !text) return text;
  if (getAppLang() !== "id") return text;
  let out = text;
  out = out.replace(/^(.+?) promoted (.+?) to Moderator$/i, "$1 mengangkat $2 menjadi Moderator");
  out = out.replace(/^(.+?) changed (.+?) to Member$/i, "$1 mengubah $2 menjadi Anggota");
  out = out.replace(/^(.+?) set slow mode to Off$/i, "$1 mengatur mode lambat ke Mati");
  out = out.replace(/^(.+?) set slow mode to (.+)$/i, "$1 mengatur mode lambat ke $2");
  out = out.replace(/^(.+?) muted the group$/i, "$1 membisukan grup");
  out = out.replace(/^(.+?) unmuted the group$/i, "$1 mengaktifkan suara grup");
  out = out.replace(/^(.+?) joined the group$/i, "$1 bergabung ke grup");
  out = out.replace(/^(.+?) left the group$/i, "$1 keluar dari grup");
  out = out.replace(/^(.+?) removed (.+)$/i, "$1 mengeluarkan $2");
  out = out.replace(/^(.+?) kicked (.+)$/i, "$1 mengeluarkan $2");
  out = out.replace(/^(.+?) created the group$/i, "$1 membuat grup");
  out = out.replace(/^(.+?) updated group info$/i, "$1 memperbarui info grup");
  out = out.replace(/^(.+?) set max members to (.+)$/i, "$1 mengatur maksimal anggota ke $2");
  return out;
}

function translateModalTextId(text) {
  if (typeof text !== "string" || !text) return text;
  if (getAppLang() !== "id") return text;
  const trimmed = text.trim();
  if (MODAL_ID_EXACT[trimmed]) return MODAL_ID_EXACT[trimmed];

  let out = text;
  // Common dynamic sentence patterns inside popups
  out = out.replace(/Unfollow\s+([^?]+)\?\s*This chat will be removed from your list\./gi, "Berhenti ikuti $1? Obrolan ini akan dihapus dari daftarmu.");
  out = out.replace(/Leave\s+"([^"]+)"\?/gi, 'Keluar dari "$1"?');
  out = out.replace(/Remove\s+"([^"]+)"\s+from your Chats list\?/gi, 'Hapus "$1" dari daftar Obrolanmu?');
  out = out.replace(/Submit report for\s+"([^"]+)"\?/gi, 'Kirim laporan untuk "$1"?');
  out = out.replace(/Block\s+([^?]+)\?/gi, "Blokir $1?");
  out = out.replace(/Unblock\s+([^?]+)\?/gi, "Buka blokir $1?");
  out = out.replace(/Clear all chat messages with\s+([^?]+)\?/gi, "Hapus semua pesan obrolan dengan $1?");
  out = out.replace(/Select the reason that best describes the issue\./gi, "Pilih alasan yang paling sesuai dengan masalah ini.");
  out = out.replace(/Report submitted\. Thank you for helping keep STRANGER safe\./gi, "Laporan terkirim. Terima kasih telah membantu menjaga STRANGER tetap aman.");
  out = out.replace(/You already have a group\. Each account can only create 1 group, though you can join other groups as a member\./gi, "Kamu sudah punya grup. Setiap akun hanya bisa membuat 1 grup, namun kamu tetap bisa bergabung ke grup lain sebagai anggota.");
  out = out.replace(/End this conversation\?/gi, "Akhiri obrolan ini?");
  out = out.replace(/Delete this message for everyone\?/gi, "Hapus pesan ini untuk semua orang?");
  out = out.replace(/Delete this message\?/gi, "Hapus pesan ini?");
  out = out.replace(/Log out from this device\?/gi, "Keluar dari akun di perangkat ini?");
  out = out.replace(/Are you sure\?/gi, "Apakah kamu yakin?");
  out = out.replace(/Are you sure you want to end this conversation\?/gi, "Apakah kamu yakin ingin mengakhiri obrolan ini?");
  out = out.replace(/End this conversation and find someone new\?/gi, "Akhiri obrolan ini dan cari teman baru?");
  out = out.replace(/Your account has been permanently suspended due to reaching 5 community reports\./gi, "Akunmu telah dinonaktifkan secara permanen karena mencapai 5 laporan komunitas.");
  out = out.replace(/Your account has received (\d+) reports\. Reaching 5 reports will result in an automatic permanent ban\./gi, "Akunmu telah menerima $1 laporan. Mencapai 5 laporan akan mengakibatkan pemblokiran permanen otomatis.");
  out = out.replace(/You need at least 1 mutual friend before creating a group chat\./gi, "Kamu butuh minimal 1 teman saling ikuti sebelum membuat obrolan grup.");
  out = out.replace(/Unable to cancel search\./gi, "Tidak dapat membatalkan pencarian.");
  out = out.replace(/You're still in an active random chat\. Return to your ongoing conversation to continue or end it first\./gi, "Kamu masih berada di obrolan acak yang aktif. Kembali ke obrolanmu untuk melanjutkan atau mengakhirinya terlebih dahulu.");
  out = out.replace(/Please try again\./gi, "Silakan coba lagi.");
  out = out.replace(/Your partner ended the conversation\./gi, "Teman bicaramu mengakhiri obrolan.");
  out = out.replace(/Failed to unfollow\./gi, "Gagal berhenti mengikuti.");
  out = out.replace(/Failed to leave group\./gi, "Gagal keluar dari grup.");
  out = out.replace(/Thank you for helping keep STRANGER safe\./gi, "Terima kasih telah membantu menjaga STRANGER tetap aman.");
  out = out.replace(/Failed to find a partner\./gi, "Gagal menemukan teman bicara.");
  out = out.replace(/Delete this message for everyone\? This cannot be undone\./gi, "Hapus pesan ini untuk semua orang? Tindakan ini tidak dapat dibatalkan.");
  out = out.replace(/Delete this message from your view only\?/gi, "Hapus pesan ini hanya dari tampilanmu?");
  out = out.replace(/Clear all messages in <strong>([^<]+)<\/strong> from your view\?/gi, "Hapus semua pesan di <strong>$1</strong> dari tampilanmu?");
  out = out.replace(/Clear all messages in your chat with ([^?]+)\?/gi, "Hapus semua pesan dalam obrolanmu dengan $1?");
  out = out.replace(/Unfollow <strong>([^<]+)<\/strong>\? You won't be mutual friends until you follow again\./gi, "Berhenti ikuti <strong>$1</strong>? Kalian tidak akan menjadi teman saling ikuti sampai mengikuti lagi.");
  out = out.replace(/Block ([^?]+)\? You will unfollow them and exit this chat\./gi, "Blokir $1? Kamu akan berhenti mengikutinya dan keluar dari obrolan ini.");
  out = out.replace(/Unfollow ([^?]+)\? You will no longer be mutual friends\./gi, "Berhenti ikuti $1? Kalian tidak lagi menjadi teman saling ikuti.");
  out = out.replace(/That is your own STRANGER ID\./gi, "Itu adalah STRANGER ID milikmu sendiri.");
  out = out.replace(/No user found with ID <code>([^<]+)<\/code>\./gi, "Pengguna dengan ID <code>$1</code> tidak ditemukan.");
  out = out.replace(/\bthis group\b/gi, "grup ini");
  out = out.replace(/\bthis friend\b/gi, "teman ini");
  out = out.replace(/\bthis user\b/gi, "pengguna ini");
  // Exact report reason labels rendered inside report-reason-label spans
  out = out.replace(/>Harassment</g, ">Pelecehan<");
  out = out.replace(/>Scam \/ Fraud</g, ">Penipuan<");
  out = out.replace(/>Threats</g, ">Ancaman<");
  out = out.replace(/>Inappropriate messages</g, ">Pesan tidak pantas<");
  out = out.replace(/>Other</g, ">Lainnya<");
  return out;
}

function showModal(title, content, actions = []) {
  if (modalResolver) {
    closeModal(null);
  }

  const cleanTitle = String(title || "").trim();
  $("modalTitle").textContent = translateModalTextId(title);
  $("modalBody").innerHTML = translateModalTextId(content);
  $("modalActions").innerHTML = "";
  const modalEl = $("appModal");
  if (modalEl) {
    modalEl.classList.toggle("is-fullpage", FULLPAGE_MODAL_PATTERN.test(cleanTitle));
  }

  for (const action of actions) {
    const button = document.createElement("button");

    button.type = "button";
    button.className =
      "modal-action-btn " + (action.className || "");

    button.textContent = translateModalTextId(action.label);

    button.addEventListener("click", () => {
      closeModal(action.value);
    });

    $("modalActions").appendChild(button);
  }

  $("appModal").hidden = false;

  return new Promise(resolve => {
    modalResolver = resolve;
  });
}

function showLegalPage(page) {
  const isId = getAppLang() === "id";
  const titles = isId ? {
    privacy: "Kebijakan Privasi",
    rules: "Ketentuan Penggunaan",
    about: "Tentang STRANGER",
    help: "Pusat Bantuan"
  } : {
    privacy: "Privacy Policy",
    rules: "Terms of Use",
    about: "About STRANGER",
    help: "Help Center"
  };

  if (page === "help") {
    showModal(
      titles.help,
      isId ? `
        <p class="legal-meta">BANTUAN &amp; PANDUAN · STRANGER</p>
        <h3>Menemukan Teman &amp; Ruang</h3>
        <p>Gabung ke Ruang Global 24/7 untuk kenalan dan ngobrol santai, atau coba Obrolan Acak 1-lawan-1. Ikuti orang yang cocok—begitu saling mengikuti, Obrolan Teman terbuka dengan foto, video, pesan suara, dan Story 24 jam.</p>
        <h3>Grup &amp; Komunitas</h3>
        <p>Buat obrolan grup untuk lingkaran atau minat yang sama. Admin grup dapat mengundang teman, mengedit info grup, menunjuk Moderator, dan meninjau permintaan anggota agar komunitas tetap nyaman dan rapi.</p>
        <h3>Masuk Cepat dengan STRANGER ID</h3>
        <p>Akunmu menggunakan STRANGER ID unik (str-xxxxxx) dan kata sandi sehingga bisa masuk dengan mudah tanpa email atau nomor telepon. Simpan ID-mu untuk masuk dari perangkat mana saja.</p>
        <h3>Keamanan, Media &amp; Blokir</h3>
        <p>Foto, video, pesan suara, dan Story otomatis kedaluwarsa setelah 24 jam. Nomor telepon, email, dan tautan eksternal diblokir di semua ruang. Kamu dapat melaporkan atau memblokir siapa saja kapan saja dari menu obrolan atau Pengaturan → Pengguna Diblokir.</p>
        <p class="legal-brand">TEMUKAN TEMAN · BANGUN KOMUNITAS</p>
      ` : `
        <p class="legal-meta">HELP &amp; GUIDE · STRANGER</p>
        <h3>Finding Friends &amp; Spaces</h3>
        <p>Join the 24/7 Global Room to meet people and hang out, or try 1-on-1 Random Chat as a quick ice-breaker. Follow people you click with—once you follow each other mutually, Friend Chat unlocks with photos, videos, voice notes, and 24-hour Stories.</p>
        <h3>Groups &amp; Communities</h3>
        <p>Create group chats for your circle or shared interests. Group Admins can invite friends, edit group info, assign Moderators, and review member requests to keep every community friendly and organized.</p>
        <h3>Quick Sign-In with STRANGER ID</h3>
        <p>Your account uses a unique STRANGER ID (str-xxxxxx) and password so you can join easily without needing an email or phone number. Save your ID to sign in from any device.</p>
        <h3>Safety, Media &amp; Blocking</h3>
        <p>Shared photos, videos, voice notes, and Stories automatically expire after 24 hours. Phone numbers, emails, and external links are blocked across rooms. You can report or block anyone anytime from the chat menu or Settings → Blocked Users.</p>
        <p class="legal-brand">FIND FRIENDS · BUILD COMMUNITIES</p>
      `,
      [{ label: "Close", value: true, className: "primary" }]
    );
    return;
  }

  const pageBody = (isId && typeof legalPagesId !== "undefined" && legalPagesId[page]) ? legalPagesId[page] : legalPages[page];
  if (!pageBody) return;

  showModal(
    titles[page],
    pageBody,
    [
      {
        label: "Close",
        value: true,
        className: "primary"
      }
    ]
  );
}

document.querySelectorAll("[data-legal]").forEach(button => {
  button.addEventListener("click", () => {
    showLegalPage(button.dataset.legal);
  });
});

$("modalCloseBtn").addEventListener("click", () => {
  closeModal(null);
});

$("appModal").addEventListener("click", event => {
  if (event.target.dataset.modalClose === "true") {
    closeModal(null);
  }
});

async function showConfirmation(title, message, confirmText) {
  return await showModal(
    title,
    `<p>${message}</p>`,
    [
      {
        label: "Cancel",
        value: false
      },
      {
        label: confirmText,
        value: true,
        className: "danger"
      }
    ]
  );
}

// =========================
// SCREEN NAVIGATION
// =========================

let activeHubTab = "chats";


/* === Discover: Global Room Activity Preview & Client-Side Topic Detector (v=20261432) === */
const GLOBAL_DISCOVER_CACHE_TTL = 20000;
let globalDiscoverLastFetchAt = 0;
let globalDiscoverFetchInFlight = false;

const GLOBAL_TOPIC_RULES = [
  {
    title: "Gaming",
    desc: "Players are talking about games and matches.",
    titleId: "Game & Mabar",
    descId: "Lagi rame bahas game dan pertandingan.",
    words: ["game", "gaming", "mabar", "ml", "mlbb", "ff", "pubg", "valo", "valorant", "genshin", "roblox", "minecraft", "rank", "push", "win", "lose", "hero", "skin", "steam", "ps5", "pc", "esport", "gamer", "play", "main"]
  },
  {
    title: "Music & Movies",
    desc: "Sounds like entertainment, music, or shows.",
    titleId: "Musik & Film",
    descId: "Lagi bahas hiburan, musik, atau tontonan.",
    words: ["music", "musik", "lagu", "song", "playlist", "spotify", "nonton", "film", "movie", "series", "anime", "netflix", "drakor", "konser", "manga", "webtoon", "video", "youtube", "tiktok"]
  },
  {
    title: "Tech & Coding",
    desc: "People are discussing apps, gadgets, or code.",
    titleId: "Teknologi & Coding",
    descId: "Lagi diskusi seputar aplikasi, gadget, atau kode.",
    words: ["code", "coding", "ngoding", "koding", "programmer", "dev", "developer", "html", "css", "js", "javascript", "python", "bug", "error", "app", "aplikasi", "web", "website", "server", "database", "supabase", "vercel", "deploy", "update", "ai", "android", "iphone", "laptop", "tech", "fitur", "gadget", "wifi", "software"]
  },
  {
    title: "Food & Drinks",
    desc: "Cravings, meals, and drinks are trending.",
    titleId: "Makanan & Minuman",
    descId: "Lagi rame bahas kuliner, makanan, atau minuman.",
    words: ["food", "makan", "lapar", "hungry", "kopi", "coffee", "minum", "drink", "bakso", "mie", "nasi", "ayam", "jajan", "resep", "masak", "kuliner", "enak", "pedas", "snack", "teh", "tea"]
  },
  {
    title: "School & Work",
    desc: "Talking about study, campus, or daily work.",
    titleId: "Sekolah & Kerja",
    descId: "Ngobrolin belajar, kampus, atau kerjaan sehari-hari.",
    words: ["school", "sekolah", "kuliah", "campus", "kampus", "tugas", "ujian", "exam", "kerja", "work", "kantor", "office", "gaji", "bos", "dosen", "skripsi", "belajar", "study", "kelas", "deadline", "magang", "uang", "duit", "cuan", "modal", "usaha", "bisnis", "nabung", "job"]
  },
  {
    title: "Sports & Fitness",
    desc: "Sports, matches, and workouts came up.",
    titleId: "Olahraga & Kebugaran",
    descId: "Lagi bahas olahraga, pertandingan, atau latihan.",
    words: ["sport", "olahraga", "bola", "football", "soccer", "basket", "gym", "lari", "run", "running", "match", "gol", "goal", "badminton", "futsal", "workout", "fitness"]
  },
  {
    title: "Chill & Daily Life",
    desc: "Casual hangouts and everyday life chat.",
    titleId: "Santai & Keseharian",
    descId: "Obrolan santai dan cerita keseharian.",
    words: ["gabut", "bosan", "bored", "tidur", "sleep", "ngantuk", "capek", "tired", "curhat", "kangen", "galau", "libur", "holiday", "weekend", "jalan", "hangout", "santuy", "santai", "chill"]
  }
];

function detectGlobalRoomTopic(rows) {
  const fallback = {
    title: t("global_topic_default"),
    desc: t("global_topic_desc_default")
  };
  if (!Array.isArray(rows) || rows.length < 3) return fallback;

  const recentTextRows = rows
    .filter((r) => {
      const t = String(r?.message_type || "text").toLowerCase();
      return t === "text" && typeof r?.content === "string" && r.content.trim().length > 0;
    })
    .slice(-10);

  if (recentTextRows.length < 2) return fallback;

  const scores = new Map();
  let totalMeaningfulWords = 0;
  const totalRows = recentTextRows.length;

  for (let i = 0; i < totalRows; i++) {
    const row = recentTextRows[i];
    const ageFromNewest = totalRows - 1 - i;
    // Strong recency bias so topic shifts quickly to what people talk about NOW
    const recencyWeight = ageFromNewest < 3 ? 2.5 : ageFromNewest < 6 ? 1.5 : 1;
    const cleaned = row.content
      .toLowerCase()
      .replace(/https?:\/\/\S+/g, " ")
      .replace(/[^a-z0-9\s]/g, " ");
    const tokens = cleaned.split(/\s+/).filter((w) => w.length >= 2);
    totalMeaningfulWords += tokens.length;

    const seenInMsg = new Set();
    for (const tok of tokens) {
      for (const rule of GLOBAL_TOPIC_RULES) {
        if (rule.words.includes(tok)) {
          const key = rule.title;
          const bump = (seenInMsg.has(key) ? 0.5 : 1) * recencyWeight;
          scores.set(key, (scores.get(key) || 0) + bump);
          seenInMsg.add(key);
        }
      }
    }
  }

  if (totalMeaningfulWords < 5 || scores.size === 0) return fallback;

  const ranked = Array.from(scores.entries()).sort((a, b) => b[1] - a[1]);
  const [topTitle, topScore] = ranked[0];
  const secondScore = ranked[1] ? ranked[1][1] : 0;

  // Require clear signal so random chatter cleanly falls back to "Random talk"
  if (topScore < 2 || (secondScore > 0 && topScore < secondScore * 1.25 && topScore < 4)) {
    return fallback;
  }

  const matchedRule = GLOBAL_TOPIC_RULES.find((r) => r.title === topTitle);
  if (!matchedRule) return fallback;
  const isId = getAppLang() === "id";
  return {
    title: isId && matchedRule.titleId ? matchedRule.titleId : matchedRule.title,
    desc: isId && matchedRule.descId ? matchedRule.descId : matchedRule.desc
  };
}

function formatGlobalPreviewSnippet(row) {
  const mType = String(row?.message_type || "text").toLowerCase();
  if (mType === "image" || mType === "photo") return getAppLang() === "id" ? "Mengirim foto" : "Sent a photo";
  if (mType === "video") return getAppLang() === "id" ? "Mengirim video" : "Sent a video";
  if (mType === "voice" || mType === "audio") return getAppLang() === "id" ? "Mengirim pesan suara" : "Sent a voice message";
  const raw = String(row?.content || "").replace(/\s+/g, " ").trim();
  if (!raw) return getAppLang() === "id" ? "Mengirim pesan" : "Sent a message";
  return raw.length > 56 ? `${raw.slice(0, 56)}…` : raw;
}

let globalPromotedMessagesCache = [];
let globalPromotedLoading = false;
let globalDiscoverRowsCache = [];
let globalPromotedExpandedId = null;

function getRepliesForPromotedMessage(messageId) {
  const targetId = String(messageId || "").trim();
  if (!targetId) return [];
  const pool = Array.isArray(globalDiscoverRowsCache) && globalDiscoverRowsCache.length > 0
    ? globalDiscoverRowsCache
    : (typeof loadGlobalLocalCache === "function" ? loadGlobalLocalCache() : []);
  return pool.filter((row) => {
    if (!row || !row.id) return false;
    const replyId = String(row.reply_to_id || row.reply?.id || "").trim();
    return replyId && replyId === targetId;
  });
}

async function fetchGlobalRepliesSnapshot() {
  try {
    if (globalEdgeAvailable !== false) {
      const res = await callFunction("global-chat", { action: "list", limit: 80 });
      if (res && Array.isArray(res.messages)) {
        globalDiscoverRowsCache = res.messages;
        return;
      }
    }
  } catch {}
  try {
    if (globalDbAvailable !== false) {
      const { data, error } = await supabase
        .from(GLOBAL_MESSAGES_TABLE)
        .select("id, sender_id, sender_name, sender_avatar, message_type, content, reply_to_id, created_at")
        .order("created_at", { ascending: false })
        .limit(80);
      if (!error && Array.isArray(data)) {
        globalDiscoverRowsCache = data.reverse();
      }
    }
  } catch {}
}

function formatPromotedTimeLabel(isoStr) {
  const isId = getAppLang() === "id";
  if (!isoStr) return "";
  const diffMs = Date.now() - new Date(isoStr).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 0) return isId ? "Baru saja" : "Just now";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return isId ? "Baru saja" : "Just now";
  if (mins < 60) return isId ? `${mins} mnt` : `${mins}m`;
  const hrs = Math.floor(mins / 60);
  return isId ? `${hrs} jam` : `${hrs}h`;
}

function isGlobalMessagePromoted(messageId) {
  if (!messageId) return false;
  return globalPromotedMessagesCache.some((it) => String(it.message_id) === String(messageId));
}

function renderGlobalPromotedMessages() {
  const listEl = $("globalPromotedList");
  const countEl = $("globalPromotedCount");
  if (!listEl) return;

  const nowMs = Date.now();
  const active = (Array.isArray(globalPromotedMessagesCache) ? globalPromotedMessagesCache : []).filter((it) => {
    const expMs = new Date(it.expires_at || 0).getTime();
    return Number.isFinite(expMs) && expMs > nowMs && it.message_id && it.message_text;
  });

  if (countEl) {
    if (active.length > 0) {
      countEl.textContent = String(active.length);
      countEl.hidden = false;
    } else {
      countEl.hidden = true;
    }
  }

  if (active.length === 0) {
    listEl.innerHTML = `<div class="global-promoted-empty">${escapeHtmlText(t("global_promoted_empty"))}</div>`;
    return;
  }

  const myId = String(currentProfile?.id || "");
  const mineItems = active.filter((it) => myId && String(it.user_id) === myId);
  const otherItems = active.filter((it) => !myId || String(it.user_id) !== myId);

  const buildPromoCard = (item, isMine) => {
    const card = document.createElement("div");
    card.className = `global-promoted-card${isMine ? " is-mine" : ""}`;
    card.setAttribute("role", "button");
    card.tabIndex = 0;

    const avatar = document.createElement("div");
    avatar.className = "global-promoted-avatar";
    if (item.author_avatar) {
      const img = document.createElement("img");
      img.src = item.author_avatar;
      img.alt = item.author_name || "Member";
      img.loading = "lazy";
      avatar.appendChild(img);
    } else {
      avatar.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c0-3.5 3.1-5.8 7-5.8s7 2.3 7 5.8"/></svg>';
    }

    const body = document.createElement("div");
    body.className = "global-promoted-body";

    const meta = document.createElement("div");
    meta.className = "global-promoted-meta";
    const author = document.createElement("span");
    author.className = "global-promoted-author";
    author.textContent = item.author_name || "Member";
    const time = document.createElement("span");
    time.className = "global-promoted-time";
    time.textContent = formatPromotedTimeLabel(item.created_at);
    meta.append(author, time);

    const text = document.createElement("div");
    text.className = "global-promoted-text";
    text.textContent = item.message_text || "";

    const footer = document.createElement("div");
    footer.className = "global-promoted-footer";

    if (isMine) {
      const replies = getRepliesForPromotedMessage(item.message_id);
      const isExpanded = String(globalPromotedExpandedId || "") === String(item.message_id);

      const repliesBtn = document.createElement("button");
      repliesBtn.type = "button";
      repliesBtn.className = "global-promoted-replies-btn";
      const labelBase = isExpanded ? t("global_promoted_hide_replies") : t("global_promoted_view_replies");
      const countSuffix = replies.length > 0 ? ` (${replies.length})` : "";
      repliesBtn.textContent = `${labelBase}${countSuffix} ${isExpanded ? "▴" : "▾"}`;
      repliesBtn.addEventListener("click", async (ev) => {
        ev.stopPropagation();
        if (String(globalPromotedExpandedId || "") === String(item.message_id)) {
          globalPromotedExpandedId = null;
          renderGlobalPromotedMessages();
          return;
        }
        globalPromotedExpandedId = item.message_id;
        renderGlobalPromotedMessages();
        await fetchGlobalRepliesSnapshot();
        if (String(globalPromotedExpandedId || "") === String(item.message_id)) {
          renderGlobalPromotedMessages();
        }
      });
      footer.appendChild(repliesBtn);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "global-promoted-remove-btn";
      removeBtn.textContent = t("global_promoted_remove_btn");
      removeBtn.addEventListener("click", async (ev) => {
        ev.stopPropagation();
        removeBtn.disabled = true;
        try {
          const res = await callFriendsApi("unpromote_global_message", { messageId: item.message_id });
          if (!res?.success) throw new Error(res?.error || "Failed");
          globalPromotedMessagesCache = globalPromotedMessagesCache.filter(
            (x) => String(x.message_id) !== String(item.message_id)
          );
          if (String(globalPromotedExpandedId || "") === String(item.message_id)) {
            globalPromotedExpandedId = null;
          }
          renderGlobalPromotedMessages();
        } catch (err) {
          removeBtn.disabled = false;
          setChatNotice(
            err?.message || (getAppLang() === "id" ? "Gagal menghapus promosi." : "Failed to remove promotion."),
            3000
          );
        }
      });
      footer.appendChild(removeBtn);

      body.append(meta, text, footer);

      if (isExpanded) {
        const wrap = document.createElement("div");
        wrap.className = "global-promoted-replies-wrap";
        wrap.addEventListener("click", (ev) => ev.stopPropagation());

        if (replies.length === 0) {
          const emptyEl = document.createElement("div");
          emptyEl.className = "global-promoted-reply-empty";
          emptyEl.textContent = t("global_promoted_no_replies");
          wrap.appendChild(emptyEl);
        } else {
          for (const rep of replies) {
            const repBtn = document.createElement("button");
            repBtn.type = "button";
            repBtn.className = "global-promoted-reply-item";

            const rAvatar = document.createElement("div");
            rAvatar.className = "global-promoted-reply-avatar";
            if (rep.sender_avatar) {
              const img = document.createElement("img");
              img.src = rep.sender_avatar;
              img.alt = rep.sender_name || "Member";
              img.loading = "lazy";
              rAvatar.appendChild(img);
            } else {
              rAvatar.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c0-3.5 3.1-5.8 7-5.8s7 2.3 7 5.8"/></svg>';
            }

            const rBody = document.createElement("div");
            rBody.className = "global-promoted-reply-body";

            const rTop = document.createElement("div");
            rTop.className = "global-promoted-reply-top";
            const rName = document.createElement("span");
            rName.className = "global-promoted-reply-name";
            rName.textContent = rep.sender_name || "Member";
            const rTime = document.createElement("span");
            rTime.className = "global-promoted-reply-time";
            rTime.textContent = formatPromotedTimeLabel(rep.created_at);
            rTop.append(rName, rTime);

            const rText = document.createElement("div");
            rText.className = "global-promoted-reply-text";
            rText.textContent = String(rep.content || rep.text || "").trim() || (getAppLang() === "id" ? "Media" : "Media");

            rBody.append(rTop, rText);
            repBtn.append(rAvatar, rBody);
            repBtn.addEventListener("click", (ev) => {
              ev.stopPropagation();
              openGlobalChat(rep.id);
            });
            wrap.appendChild(repBtn);
          }
        }
        body.appendChild(wrap);
      }
    } else {
      const cta = document.createElement("span");
      cta.className = "global-promoted-cta";
      cta.textContent = `${t("global_promoted_jump")} →`;
      footer.appendChild(cta);
      body.append(meta, text, footer);
    }
    card.append(avatar, body);
    const openJump = () => openGlobalChat(item.message_id);
    card.addEventListener("click", openJump);
    card.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openJump();
      }
    });
    return card;
  };

  listEl.innerHTML = "";

  if (mineItems.length > 0) {
    const mineLabel = document.createElement("div");
    mineLabel.className = "global-promoted-group-label";
    mineLabel.textContent = t("global_promoted_mine");
    listEl.appendChild(mineLabel);
    for (const item of mineItems) {
      listEl.appendChild(buildPromoCard(item, true));
    }
  }

  if (mineItems.length > 0 && otherItems.length > 0) {
    const divider = document.createElement("div");
    divider.className = "global-promoted-divider";
    listEl.appendChild(divider);
  }

  if (otherItems.length > 0) {
    if (mineItems.length > 0) {
      const othersLabel = document.createElement("div");
      othersLabel.className = "global-promoted-group-label";
      othersLabel.textContent = t("global_promoted_others");
      listEl.appendChild(othersLabel);
    }
    for (const item of otherItems) {
      listEl.appendChild(buildPromoCard(item, false));
    }
  }
}

async function loadGlobalPromotedMessages() {
  if (globalPromotedLoading || !currentProfile?.id) return;
  globalPromotedLoading = true;
  try {
    const res = await callFriendsApi("list_promoted_global", {});
    if (res?.success && Array.isArray(res.items)) {
      globalPromotedMessagesCache = res.items;
    }
  } catch (err) {
    console.warn("Promoted global fetch skipped:", err?.message || err);
  } finally {
    globalPromotedLoading = false;
    renderGlobalPromotedMessages();
  }
}

async function togglePromoteGlobalMessage(message) {
  if (!message?.id || !currentProfile?.id) return;
  const isId = getAppLang() === "id";
  const already = isGlobalMessagePromoted(message.id);
  try {
    if (already) {
      const res = await callFriendsApi("unpromote_global_message", { messageId: message.id });
      if (!res?.success) throw new Error(res?.error || (isId ? "Gagal membatalkan promosi." : "Failed to remove promotion."));
      globalPromotedMessagesCache = globalPromotedMessagesCache.filter((it) => String(it.message_id) !== String(message.id));
      renderGlobalPromotedMessages();
      setChatNotice(isId ? "Promosi pesan dibatalkan." : "Message promotion removed.", 2400);
    } else {
      const rawText = String(message.text || message.content || "").trim();
      if (!rawText) {
        setChatNotice(isId ? "Hanya pesan teks yang bisa dipromosikan." : "Only text messages can be promoted.", 2400);
        return;
      }
      const res = await callFriendsApi("promote_global_message", {
        messageId: message.id,
        messageText: rawText,
        authorName: currentProfile.display_name || "Member"
      });
      if (!res?.success || !res.item) throw new Error(res?.error || (isId ? "Gagal mempromosikan pesan." : "Failed to promote message."));
      globalPromotedMessagesCache = [
        res.item,
        ...globalPromotedMessagesCache.filter((it) => String(it.user_id) !== String(currentProfile.id) && String(it.message_id) !== String(message.id))
      ];
      renderGlobalPromotedMessages();
      setChatNotice(isId ? "Pesan dipromosikan di tab Global (aktif 24 jam)." : "Message promoted in Global tab (active for 24h).", 3000);
    }
  } catch (err) {
    setChatNotice(err?.message || (isId ? "Gagal memproses promosi." : "Could not update promotion."), 3600);
  }
}

function renderGlobalDiscoverSnapshot(rows) {
  const listEl = $("globalActivityList");
  const topicTitleEl = $("globalTopicTitle");
  const topicDescEl = $("globalTopicDesc");

  const topic = detectGlobalRoomTopic(rows);
  if (topicTitleEl) topicTitleEl.textContent = topic.title;
  if (topicDescEl) topicDescEl.textContent = topic.desc;

  if (!listEl) return;
  if (!Array.isArray(rows) || rows.length === 0) {
    listEl.innerHTML = `<div class="global-activity-empty">${getAppLang() === "id" ? "Belum ada pesan terbaru. Mulai obrolan!" : "No recent messages yet. Start the conversation!"}</div>`;
    return;
  }

  const sorted = [...rows].sort((a, b) => {
    const ta = Date.parse(a?.created_at || 0) || 0;
    const tb = Date.parse(b?.created_at || 0) || 0;
    return ta - tb;
  });
  const latest = sorted.slice(-3).reverse();

  listEl.innerHTML = latest.map((r, i) => {
    const senderName = escapeHtmlText((r?.sender_name || "Stranger").trim() || "Stranger");
    const snippet = escapeHtmlText(formatGlobalPreviewSnippet(r));
    const timeStr = escapeHtmlText(formatChatRowTime(r?.created_at) || "");
    return `
      <div class="global-activity-row">
        <div class="global-activity-avatar">
          <img id="globalActImg_${i}" alt="${senderName}" hidden>
          <span id="globalActFb_${i}" class="avatar-fallback">${EMPTY_USER_SVG}</span>
        </div>
        <div class="global-activity-text">
          <div class="global-activity-meta">
            <strong>${senderName}</strong>
            <span>${timeStr}</span>
          </div>
          <p>${snippet}</p>
        </div>
      </div>
    `;
  }).join("");

  latest.forEach((r, i) => {
    const sid = String(r?.sender_id || "").trim();
    const rawAv = globalProfileCache?.get(sid)?.avatar_url || r?.sender_avatar || null;
    const visibleAv = getVisibleUserAvatarUrl(sid, rawAv);
    renderAvatarElement($(`globalActImg_${i}`), $(`globalActFb_${i}`), visibleAv);
  });
}

async function refreshGlobalDiscoverPreview({ force = false } = {}) {
  if (!currentProfile) return;
  const now = Date.now();
  if (!force && globalDiscoverLastFetchAt > 0 && (now - globalDiscoverLastFetchAt < GLOBAL_DISCOVER_CACHE_TTL)) {
    return;
  }
  if (globalDiscoverFetchInFlight) return;
  globalDiscoverFetchInFlight = true;
  try {
    let rows = null;
    if (globalEdgeAvailable !== false) {
      try {
        const res = await callFunction("global-chat", { action: "list", limit: 40 });
        if (res && Array.isArray(res.messages)) {
          globalEdgeAvailable = true;
          globalDbAvailable = true;
          rows = res.messages;
        }
      } catch {}
    }
    if (!rows && globalDbAvailable !== false) {
      try {
        const { data, error } = await supabase
          .from(GLOBAL_MESSAGES_TABLE)
          .select("id, sender_id, sender_name, sender_avatar, message_type, content, created_at")
          .order("created_at", { ascending: false })
          .limit(40);
        if (!error && Array.isArray(data)) {
          rows = data.reverse();
        }
      } catch {}
    }
    if (Array.isArray(rows)) {
      globalDiscoverLastFetchAt = Date.now();
      globalDiscoverRowsCache = rows;
      renderGlobalDiscoverSnapshot(rows);
      loadGlobalPromotedMessages();
    }
  } finally {
    globalDiscoverFetchInFlight = false;
  }
}

function switchHubTab(tabName, { skipPush = false } = {}) {
  const nextTab = ["chats", "discover", "profile"].includes(tabName) ? tabName : "chats";
  activeHubTab = nextTab;

  const tabOrder = ["chats", "discover", "profile"];
  const tabIdx = Math.max(0, tabOrder.indexOf(nextTab));
  const track = $("hubPagerTrack");
  if (track) {
    track.classList.remove("is-dragging");
    track.style.transform = `translate3d(-${(tabIdx * 100) / 3}%, 0, 0)`;
  } else {
    const panels = {
      chats: $("hubTabChats"),
      discover: $("hubTabDiscover"),
      profile: $("hubTabProfile")
    };
    Object.entries(panels).forEach(([key, el]) => {
      if (el) el.hidden = key !== nextTab;
    });
  }

  document.querySelectorAll("[data-hub-tab]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-hub-tab") === nextTab);
  });

  const hubEl = $("hubScreen");
  if (hubEl) {
    hubEl.classList.toggle("is-discover-hero", nextTab === "discover");
  }

  const topbarTitle = $("hubTopbarTitle");
  if (topbarTitle) {
    if (nextTab === "chats") {
      topbarTitle.textContent = activeFriendsScreenTab === "requests" ? t("prof_followers") : t("nav_chats");
    } else if (nextTab === "discover") {
      topbarTitle.textContent = t("nav_global");
    } else {
      topbarTitle.textContent = t("nav_profile");
    }
  }

  const showChatsFab = nextTab === "chats" && activeFriendsScreenTab === "chats";
  if ($("newGroupBtn")) {
    $("newGroupBtn").hidden = !showChatsFab;
  }
  if ($("chatsFabWrap")) {
    $("chatsFabWrap").hidden = !showChatsFab;
  }
  if ($("profileFabWrap")) {
    $("profileFabWrap").hidden = nextTab !== "profile";
  }
  if (nextTab === "profile" && currentProfile?.id && typeof loadProfilePosts === "function") {
    loadProfilePosts(currentProfile.id, $("hubProfileVideoGrid"), { isMine: true });
  }
  if (!showChatsFab && typeof setChatsFabOpen === "function") {
    setChatsFabOpen(false);
  }
  if ($("toggleHubSearchBtn")) {
    $("toggleHubSearchBtn").hidden = nextTab !== "chats";
  }


  if (nextTab === "chats") {
    renderStoriesTray();
    renderFriendsScreenList();
  } else if (nextTab === "discover") {
    refreshGlobalDiscoverPreview();
  }

  // Hub tabs (Chats / Discover / Profile) intentionally do not push history entries
  // so hardware/gesture Back does not loop between tabs.
}

function hasOpenBackLayer() {
  if (document.querySelector(".photo-fullscreen")) return true;
  if ($("avatarCropModal") && !$("avatarCropModal").hidden) return true;
  if ($("storyViewerOverlay") && !$("storyViewerOverlay").hidden) return true;
  if ($("appModal") && !$("appModal").hidden) return true;
  if ($("authModal") && !$("authModal").hidden) return true;
  if (document.querySelector(".message-reaction-picker[style*='display: flex']")) return true;
  if (document.querySelector(".message.menu-open")) return true;
  if ($("searchScreen")?.classList.contains("active")) return true;
  if ($("contactsScreen")?.classList.contains("active")) return true;
  if ($("userProfileScreen")?.classList.contains("active")) return true;
  if ($("chatScreen")?.classList.contains("active")) return true;
  if ($("hubScreen")?.classList.contains("active") && activeHubTab === "chats" && activeFriendsScreenTab === "requests") return true;
  return false;
}

let isHandlingPopstate = false;
let pendingHistoryBackSkips = 0;
const strangerNavStack = [];

function pushBackSentinel(tag = "nav") {
  if (isHandlingPopstate) return;
  try {
    const sameTop =
      strangerNavStack[strangerNavStack.length - 1] === tag &&
      history.state?.strangerGuard === true &&
      history.state?.strangerNav === tag;
    if (sameTop) return;
    strangerNavStack.push(tag);
    history.pushState({ strangerGuard: true, strangerNav: tag, depth: strangerNavStack.length, ts: Date.now() }, "");
  } catch {}
}

function syncPopBackSentinel(tag) {
  if (isHandlingPopstate) return;
  const idx = strangerNavStack.lastIndexOf(tag);
  if (idx === -1) return;
  const stepsToPop = strangerNavStack.length - idx;
  strangerNavStack.splice(idx, stepsToPop);
  try {
    if (history.state?.strangerGuard && stepsToPop > 0) {
      pendingHistoryBackSkips += stepsToPop;
      history.go(-stepsToPop);
      setTimeout(() => {
        if (pendingHistoryBackSkips > 0) pendingHistoryBackSkips = 0;
      }, 300);
    }
  } catch {
    pendingHistoryBackSkips = 0;
  }
}

function showScreen(name) {
  closeRowActionMenu();
  let target = name;
  if (target === "friendsScreen") {
    target = "hubScreen";
    activeHubTab = "chats";
  }

  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  if ($(target)) {
    $(target).classList.add("active");
  }

  if (!isHandlingPopstate && (target === "chatScreen" || target === "searchScreen" || target === "contactsScreen" || target === "userProfileScreen")) {
    pushBackSentinel(target);
  }

  if (target === "hubScreen") {
    updateActiveChatBannerUI();
    switchHubTab(activeHubTab, { skipPush: true });
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// =========================
// TYPING INDICATOR
// =========================

async function sendTypingBroadcast(isTyping) {
  if (activeChatMode === "global") return;

  if (activeChatMode === "friend") {
    if (!friendChannel || !friendRealtimeReady || !currentProfile?.id) return;
    try {
      await friendChannel.send({
        type: "broadcast",
        event: "friend_typing",
        payload: {
          senderId: currentProfile.id,
          isTyping: Boolean(isTyping)
        }
      });
    } catch {}
    return;
  }

  if (activeChatMode === "group") {
    if (!groupChannel || !groupRealtimeReady || !currentProfile?.id) return;
    try {
      await groupChannel.send({
        type: "broadcast",
        event: "group_typing",
        payload: {
          senderId: currentProfile.id,
          senderName: (currentProfile.display_name || "").trim() || "Friend",
          isTyping: Boolean(isTyping)
        }
      });
    } catch {}
    return;
  }

  if (!channel || !realtimeReady) return;
  const activeChannel = channel;
  try {
    await activeChannel.send({
      type: "broadcast",
      event: "typing",
      payload: {
        isTyping
      }
    });
  } catch (error) {
    console.warn("Typing broadcast gagal:", error);
  }
}

function showRemoteTyping(isTyping, senderNameOverride = "") {
  clearTimeout(remoteTypingTimer);

  if (!isTyping) {
    $("typingIndicator").hidden = true;
    return;
  }

  const typingTextEl = $("typingIndicatorText");
  if (typingTextEl) {
    if (activeChatMode === "group") {
      const who = (senderNameOverride || "").trim() || "Someone";
      typingTextEl.textContent = `${who} is typing...`;
    } else if (activeChatMode === "friend") {
      const friendName = (partnerProfile?.display_name || "").trim() || "Friend";
      typingTextEl.textContent = `${friendName} is typing...`;
    } else {
      typingTextEl.textContent = (getAppLang() === "id" ? "Lawan bicara sedang mengetik..." : "Stranger is typing...");
    }
  }

  $("typingIndicator").hidden = false;
  scrollToBottom($("messages"));

  remoteTypingTimer = setTimeout(() => {
    $("typingIndicator").hidden = true;
  }, 3500);
}

function stopLocalTyping() {
  clearTimeout(typingIdleTimer);
  clearInterval(typingHeartbeatTimer);

  typingIdleTimer = null;
  typingHeartbeatTimer = null;

  if (localTyping) {
    localTyping = false;
    sendTypingBroadcast(false);
  }
}

function resetTypingState() {
  stopLocalTyping();

  clearTimeout(remoteTypingTimer);
  remoteTypingTimer = null;

  $("typingIndicator").hidden = true;
}

function handleTypingInput() {
  if (activeChatMode === "global") return;
  if (activeChatMode === "friend") {
    if (!activeFriendChat?.conversationId) return;
  } else if (activeChatMode === "group") {
    if (!activeGroupChat?.id) return;
  } else if (!conversationId) {
    return;
  }

  const value = $("messageInput").value;

  if (!value.trim()) {
    stopLocalTyping();
    return;
  }

  if (!localTyping) {
    localTyping = true;
    sendTypingBroadcast(true);
  }

  if (!typingHeartbeatTimer) {
    typingHeartbeatTimer = setInterval(() => {
      if (localTyping) {
        sendTypingBroadcast(true);
      }
    }, 2000);
  }

  clearTimeout(typingIdleTimer);

  typingIdleTimer = setTimeout(() => {
    stopLocalTyping();
  }, 1500);
}

// =========================
// AUTHENTICATION
// =========================

async function getAuthSession() {
  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;

  if (data.session) return data.session;

  const { data: authData, error: authError } =
    await supabase.auth.signInAnonymously();

  if (authError) throw authError;

  if (!authData.session) {
    throw new Error(getAppLang() === "id" ? "Gagal membuat identitas anonim." : "Failed to create anonymous identity.");
  }

  return authData.session;
}

function globalPasswordHash() {
  return currentProfile?.password_hash || getActiveProfileHashStorage() || "";
}

async function callFunction(name, body) {
  if (name === "posts-api" && body?.profileId) {
    body = { ...body, passwordHash: globalPasswordHash() };
  }
  const authSession = await getAuthSession();

  const response = await fetch(
    `${SUPABASE_URL}/functions/v1/${name}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": `Bearer ${authSession.access_token}`
      },
      body: JSON.stringify(body)
    }
  );

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error((getAppLang() === "id" ? `Respons server tidak valid dari ${name}.` : `Invalid server response from ${name}.`));
  }

  if (!response.ok || result.success === false) {
    throw new Error(
      result.error || result.message ||
      `Failed to run ${name}`
    );
  }

  return result;
}

async function createStrangerSession() {
  const result = await callFunction("smooth-task", {});

  if (!result.token) {
    throw new Error(
      "Session token unavailable. Session recovery required."
    );
  }

  token = result.token;
  sessionStorage.setItem("stranger_token", token);
}

// =========================
// STRANGER PHOTO FUNCTIONS
// =========================

async function processPhoto(file) {
  if (!file) {
    throw new Error(getAppLang() === "id" ? "Pilih foto terlebih dahulu." : "Please select a photo first.");
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error(getAppLang() === "id" ? "Format foto harus JPG, PNG, atau WebP." : "Photo format must be JPG, PNG, or WebP.");
  }

  if (file.size > 20 * 1024 * 1024) {
    throw new Error(getAppLang() === "id" ? "Ukuran foto asli maksimal 20 MB." : "Original photo size must be 20 MB or less.");
  }

  let bitmap;

  try {
    bitmap = await createImageBitmap(file);

    const maxDimension = 1920;

    const scale = Math.min(
      1,
      maxDimension / Math.max(bitmap.width, bitmap.height)
    );

    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error((getAppLang() === "id" ? "Gagal memproses foto." : "Failed to process photo."));
    }

    context.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        result => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error((getAppLang() === "id" ? "Gagal memproses foto." : "Failed to process photo.")));
          }
        },
        file.type,
        file.type === "image/png" ? undefined : 0.86
      );
    });

    if (blob.size > 10 * 1024 * 1024) {
      throw new Error(
        "Processed photo is still over 10 MB. Please choose a smaller photo."
      );
    }

    const extension = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp"
    }[file.type];

    return new File(
      [blob],
      `stranger-photo-${Date.now()}.${extension}`,
      { type: file.type }
    );

  } catch (error) {
    throw new Error(
      error.message || (getAppLang() === "id" ? "Gagal memproses foto. Coba foto lain." : "Failed to process photo. Try another one.")
    );

  } finally {
    if (bitmap) bitmap.close();
  }
}

function clearSelectedPhoto() {
  selectedPhoto = null;

  $("photoInput").value = "";
  $("photoPreview").hidden = true;
  $("photoFileName").textContent = (getAppLang() === "id" ? "Foto dipilih" : "Photo selected");
  syncSendButtonMode();
}

async function handlePhotoSelection() {
  const file = $("photoInput").files[0];

  if (!file) return;

  closeAttachMenu();
  setEmojiPanel(false);
  closeStrangerKeyboard();
  closeChatActionsMenu();

  if (selectedVideo) {
    clearSelectedVideo();
  }

  setChatNotice("Processing photo...");

  try {
    selectedPhoto = await processPhoto(file);

    $("photoFileName").textContent = selectedPhoto.name;
    $("photoPreview").hidden = false;

    setChatNotice("Photo ready to send.", 3000);

  } catch (error) {
    clearSelectedPhoto();

    setChatNotice(error.message, 4000);
  } finally {
    syncSendButtonMode();
  }
}

// =========================
// STRANGER VIDEO FUNCTIONS & FULLSCREEN VIEWER
// =========================

function openVideoViewer(videoUrl, startTime = 0) {
  if (!videoUrl) return;

  const overlay = document.createElement("div");
  overlay.className = "photo-fullscreen";

  const close = document.createElement("button");
  close.className = "photo-fullscreen-btn";
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", "Close video");

  const stage = document.createElement("div");
  stage.className = "photo-fullscreen-stage";

  const video = document.createElement("video");
  video.className = "photo-fullscreen-image video-fullscreen-player";
  video.src = videoUrl;
  video.controls = true;
  lockVideoNoDownload(video);
  video.playsInline = true;
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.preload = "metadata";
  video.style.maxWidth = "100%";
  video.style.maxHeight = "100%";
  video.style.transformOrigin = "center center";

  if (typeof startTime === "number" && Number.isFinite(startTime) && startTime > 0) {
    video.addEventListener("loadedmetadata", () => {
      try {
        video.currentTime = Math.min(startTime, video.duration || startTime);
      } catch {}
    }, { once: true });
  }

  let scale = 1;
  let startDistance = 0;
  let startScale = 1;

  function getDistance(touches) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  }

  stage.addEventListener("touchstart", event => {
    if (event.touches.length === 2) {
      startDistance = getDistance(event.touches);
      startScale = scale;
    }
  }, { passive: true });

  stage.addEventListener("touchmove", event => {
    if (event.touches.length === 2) {
      event.preventDefault();
      const distance = getDistance(event.touches);
      scale = Math.min(
        4,
        Math.max(1, startScale * distance / startDistance)
      );
      video.style.transform = `scale(${scale})`;
    }
  }, { passive: false });

  function closeViewer() {
    try {
      video.pause();
    } catch {}
    video.removeAttribute("src");
    video.load();
    overlay.remove();
    document.removeEventListener("keydown", handleKey);
  }

  function handleKey(event) {
    if (event.key === "Escape") {
      closeViewer();
    }
  }

  close.addEventListener("click", closeViewer);
  document.addEventListener("keydown", handleKey);

  stage.appendChild(video);
  overlay.append(close, stage);
  document.body.appendChild(overlay);

  video.play().catch(() => {});
}

function getVideoDuration(file) {
  return new Promise((resolve, reject) => {
    const videoEl = document.createElement("video");
    videoEl.preload = "metadata";

    const objectUrl = URL.createObjectURL(file);
    const cleanup = () => {
      videoEl.removeAttribute("src");
      videoEl.load();
      URL.revokeObjectURL(objectUrl);
    };

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error((getAppLang() === "id" ? "Gagal membaca durasi video." : "Failed to read video duration.")));
    }, 8000);

    videoEl.onloadedmetadata = () => {
      clearTimeout(timer);
      const duration = videoEl.duration;
      cleanup();

      if (!Number.isFinite(duration) || duration <= 0) {
        reject(new Error((getAppLang() === "id" ? "Durasi video tidak valid atau tidak terbaca." : "Invalid or unreadable video duration.")));
        return;
      }
      resolve(duration);
    };

    videoEl.onerror = () => {
      clearTimeout(timer);
      cleanup();
      reject(new Error("Video file cannot be played by your browser."));
    };

    videoEl.src = objectUrl;
  });
}

async function processVideo(file) {
  if (!file) {
    throw new Error(getAppLang() === "id" ? "Pilih video terlebih dahulu." : "Please select a video first.");
  }

  if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
    throw new Error(getAppLang() === "id" ? "Format video harus MP4 atau WebM." : "Video format must be MP4 or WebM.");
  }

  if (file.size <= 0 || file.size > MAX_VIDEO_BYTES) {
    throw new Error(getAppLang() === "id" ? "Ukuran video maksimal 50 MB." : "Video size must be 50 MB or less.");
  }

  const duration = await getVideoDuration(file);
  if (duration > MAX_VIDEO_SECONDS) {
    throw new Error((getAppLang() === "id" ? "Durasi video maksimal 30 detik." : "Video duration must be 30 seconds or less."));
  }

  return {
    file,
    durationSeconds: Math.ceil(duration)
  };
}

function clearSelectedVideo() {
  selectedVideo = null;
  selectedVideoDuration = null;

  $("videoInput").value = "";
  $("videoPreview").hidden = true;
  $("videoFileName").textContent = (getAppLang() === "id" ? "Video dipilih" : "Video selected");
  syncSendButtonMode();
}

async function handleVideoSelection() {
  const file = $("videoInput").files[0];
  if (!file) return;

  closeAttachMenu();
  setEmojiPanel(false);
  closeStrangerKeyboard();
  closeChatActionsMenu();

  if (selectedPhoto) {
    clearSelectedPhoto();
  }

  setChatNotice("Checking video...");

  try {
    const processed = await processVideo(file);
    selectedVideo = processed.file;
    selectedVideoDuration = processed.durationSeconds;

    $("videoFileName").textContent =
      `${selectedVideo.name} (${selectedVideoDuration}s)`;
    $("videoPreview").hidden = false;

    setChatNotice("Video ready to send.", 3000);
  } catch (error) {
    clearSelectedVideo();
    setChatNotice(error.message, 4000);
  } finally {
    syncSendButtonMode();
  }
}

// =========================
// FRIEND GROUP CHAT
// =========================

const groupChatMemoryCache = new Map();

function getGroupRoomCacheKey(groupId, room = activeGroupRoom) {
  return `${groupId}:${room === "staff" ? "staff" : "main"}`;
}

function deleteGroupRoomCaches(groupId) {
  if (!groupId) return;
  groupChatMemoryCache.delete(getGroupRoomCacheKey(groupId, "main"));
  groupChatMemoryCache.delete(getGroupRoomCacheKey(groupId, "staff"));
  groupChatMemoryCache.delete(groupId);
}

async function disconnectGroupChatChannel() {
  if (groupPollTimer) {
    clearInterval(groupPollTimer);
    groupPollTimer = null;
  }
  groupRealtimeReady = false;
  if (groupChannel) {
    const oldCh = groupChannel;
    groupChannel = null;
    try {
      await supabase.removeChannel(oldCh);
    } catch {}
  }
}

const recentSentMessageIds = new Map();

function markRecentlySentMessage(id) {
  if (!id) return;
  recentSentMessageIds.set(id, Date.now());
}

function isRecentlySentMessage(id) {
  const ts = recentSentMessageIds.get(id);
  if (!ts) return false;
  if (Date.now() - ts > 12000) {
    recentSentMessageIds.delete(id);
    return false;
  }
  return true;
}

function makeOverviewPreview(msgObj) {
  if (!msgObj) return "";
  const t = msgObj.message_type || "text";
  if (t === "photo") return getAppLang() === "id" ? "Foto" : "Photo";
  if (t === "video") return "Video";
  if (t === "voice") return getAppLang() === "id" ? "Pesan suara" : "Voice note";
  const sr = parseStoryReplyPayload(msgObj.content);
  if (sr) {
    const txt = String(sr.text || "").trim();
    return (txt ? `Replied to story: ${txt}` : "Replied to story").slice(0, 80);
  }
  return String(msgObj.content || "").slice(0, 80);
}

function syncFriendOverviewPreview(convId, msgObj) {
  if (!convId || !msgObj || !Array.isArray(friendsOverviewCache?.friends)) return;
  const fr = friendsOverviewCache.friends.find((f) => f.conversationId === convId);
  if (!fr) return;
  fr.lastMessage = makeOverviewPreview(msgObj);
  fr.lastMessageAt = msgObj.created_at || new Date().toISOString();
  fr.lastSenderId = msgObj.sender_id || fr.lastSenderId;
}

function syncGroupOverviewPreview(groupId, msgObj) {
  if (!groupId || !msgObj || !Array.isArray(friendsOverviewCache?.groups)) return;
  const grp = friendsOverviewCache.groups.find((g) => g.id === groupId);
  if (!grp) return;
  const senderName = (msgObj.sender_name || (msgObj.sender_id === currentProfile?.id ? currentProfile?.display_name : "") || "Member").trim();
  grp.lastMessage = `${senderName}: ${makeOverviewPreview(msgObj)}`;
  grp.lastMessageAt = msgObj.created_at || new Date().toISOString();
  grp.lastSenderId = msgObj.sender_id || grp.lastSenderId;
}

function appendGroupMessageToMemoryCache(groupId, msgObj) {
  if (!groupId || !msgObj?.id) return;
  markRecentlySentMessage(msgObj.id);
  const msgRoom = (typeof msgObj.is_staff_only === "boolean" ? msgObj.is_staff_only : activeGroupRoom === "staff") ? "staff" : "main";
  const cacheKey = getGroupRoomCacheKey(groupId, msgRoom);
  const cached = groupChatMemoryCache.get(cacheKey) || [];
  if (!cached.some((m) => m.id === msgObj.id)) {
    cached.push(msgObj);
    groupChatMemoryCache.set(cacheKey, cached.slice(-40));
  }
  if (msgRoom === "main") {
    syncGroupOverviewPreview(groupId, msgObj);
  }
}

function appendFriendMessageToMemoryCache(convId, msgObj) {
  if (!convId || !msgObj?.id) return;
  markRecentlySentMessage(msgObj.id);
  const cached = friendChatMemoryCache.get(convId) || [];
  if (!cached.some((m) => m.id === msgObj.id)) {
    cached.push(msgObj);
    friendChatMemoryCache.set(convId, cached.slice(-40));
  }
  syncFriendOverviewPreview(convId, msgObj);
}

const pendingReactionLock = new Map(); // messageId -> expiresAtMs

function isReactionLocked(messageId) {
  const exp = pendingReactionLock.get(messageId);
  if (!exp) return false;
  if (Date.now() > exp) {
    pendingReactionLock.delete(messageId);
    return false;
  }
  return true;
}

let groupForceScrollBottom = false;
let activeScrollSettleSeq = 0;
let scrollCancelBoundEl = null;

function cancelPendingAutoScroll() {
  activeScrollSettleSeq += 1;
}

function bindAutoScrollCancelOnce(messagesEl) {
  if (!messagesEl || scrollCancelBoundEl === messagesEl) return;
  scrollCancelBoundEl = messagesEl;
  messagesEl.addEventListener("touchstart", cancelPendingAutoScroll, { passive: true });
  messagesEl.addEventListener("pointerdown", cancelPendingAutoScroll, { passive: true });
  messagesEl.addEventListener("wheel", cancelPendingAutoScroll, { passive: true });
}

function scrollMessagesToBottomSettled(messagesEl) {
  if (!messagesEl) return;
  bindAutoScrollCancelOnce(messagesEl);
  const mySeq = ++activeScrollSettleSeq;
  const snap = () => {
    if (!messagesEl || mySeq !== activeScrollSettleSeq) return;
    const targetTop = messagesEl.scrollHeight + 9999;
    try {
      messagesEl.scrollTo({ top: targetTop, behavior: "instant" });
    } catch {
      messagesEl.scrollTop = targetTop;
    }
  };
  snap();
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => {
      snap();
      requestAnimationFrame(snap);
    });
  }
  setTimeout(snap, 60);
  setTimeout(snap, 180);
  setTimeout(snap, 360);
}

function scrollChatOnOpenSettled(messagesEl) {
  if (!messagesEl) return;
  bindAutoScrollCancelOnce(messagesEl);
  const mySeq = ++activeScrollSettleSeq;
  const snap = () => {
    if (!messagesEl || mySeq !== activeScrollSettleSeq) return;
    const divider = activeChatMode !== "global" ? $("unreadDivider") : null;
    if (divider && messagesEl.contains(divider)) {
      const targetTop = Math.max(0, divider.offsetTop - 16);
      try {
        messagesEl.scrollTo({ top: targetTop, behavior: "instant" });
      } catch {
        messagesEl.scrollTop = targetTop;
      }
      return;
    }
    const targetTop = messagesEl.scrollHeight + 9999;
    try {
      messagesEl.scrollTo({ top: targetTop, behavior: "instant" });
    } catch {
      messagesEl.scrollTop = targetTop;
    }
  };
  snap();
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => {
      snap();
      requestAnimationFrame(snap);
    });
  }
  setTimeout(snap, 60);
  setTimeout(snap, 180);
  setTimeout(snap, 360);
}

function renderGroupMessagesBatch(rows, groupId, options = {}) {
  if (!Array.isArray(rows) || !groupId) return;
  const messagesEl = $("messages");
  const hadMessages = (messagesEl?.children.length || 0) > 0;
  const forceScroll = Boolean(groupForceScrollBottom || options?.forceScroll);
  const shouldScrollEnd = forceScroll || !hadMessages || isNearBottom(messagesEl);
  const roomDividerKey = "group:" + groupId + ":" + (activeGroupRoom === "staff" ? "staff" : "main");
  const frag = document.createDocumentFragment();
  const hiddenSet = getFriendHiddenMessagesSet();
  let unreadCount = 0;
  let firstUnreadId = null;
  if (activeFriendUnreadCutoff > 0 && unreadDividerInsertedForConv !== roomDividerKey) {
    let effectiveCutoff = activeFriendUnreadCutoff;
    if (effectiveCutoff === 1) {
      let latestOwnTs = 0;
      for (const r of rows) {
        if (hiddenSet.has(r.id)) continue;
        if (r.sender_id === currentProfile?.id) {
          const t = Date.parse(r.created_at || 0);
          if (Number.isFinite(t) && t > latestOwnTs) latestOwnTs = t;
        }
      }
      if (latestOwnTs > 0) effectiveCutoff = latestOwnTs;
    }
    for (const r of rows) {
      if (hiddenSet.has(r.id)) continue;
      const rTs = Date.parse(r.created_at || 0);
      if (r.sender_id !== currentProfile?.id && Number.isFinite(rTs) && rTs > effectiveCutoff) {
        if (!firstUnreadId) firstUnreadId = r.id;
        unreadCount += 1;
      }
    }
  }
  for (const row of rows) {
    if (hiddenSet.has(row.id)) continue;
    if (row.sender_id && isUserBlocked(row.sender_id)) continue;
    if (firstUnreadId && row.id === firstUnreadId && !$("unreadDivider")) {
      const div = document.createElement("div");
      div.id = "unreadDivider";
      div.className = activeGroupRoom === "staff" ? "unread-divider is-staff" : "unread-divider";
      const label = document.createElement("span");
      label.textContent = unreadCount === 1 ? "1 unread message" : `${unreadCount} unread messages`;
      div.appendChild(label);
      frag.appendChild(div);
      unreadDividerInsertedForConv = roomDividerKey;
    }
    let replyObj = null;
    if (row.reply_to_id) {
      const target = messageCache.get(row.reply_to_id);
      if (target) {
        replyObj = {
          id: target.id,
          content: target.content,
          message_type: target.message_type || "text",
          sender_name: target.sender_name || "",
          isMine: target.sender_id === currentProfile.id || Boolean(target.isMine)
        };
      } else {
        replyObj = {
          id: row.reply_to_id,
          content: "Original message unavailable",
          message_type: "text",
          isMine: false
        };
      }
    }
    addMessage({
      ...row,
      reply: replyObj,
      message_type: row.message_type || "text",
      isMine: row.sender_id === currentProfile.id
    }, { targetContainer: frag, skipScroll: true });
    if (!isReactionLocked(row.id)) {
      const rawReactions = row.reactions && typeof row.reactions === "object" ? row.reactions : {};
      globalReactionsByMsg.set(row.id, { ...rawReactions });
      const counts = {};
      for (const r of Object.values(rawReactions)) {
        if (r) counts[r] = (counts[r] || 0) + 1;
      }
      const myReaction = currentProfile?.id ? (rawReactions[currentProfile.id] || null) : null;
      if (Object.keys(counts).length > 0 || messageReactionCache.has(row.id)) {
        messageReactionCache.set(row.id, { counts, myReaction });
      }
    }
  }
  if (frag.childNodes.length > 0 && messagesEl) {
    messagesEl.appendChild(frag);
  }
  for (const row of rows) {
    if (messageReactionCache.has(row.id)) {
      renderMessageReactions(row.id);
    }
  }
  if (messagesEl && shouldScrollEnd) {
    if (forceScroll) scrollChatOnOpenSettled(messagesEl);
    else scrollMessagesToBottomSettled(messagesEl);
  }
  if (options?.isServerLoad) {
    groupForceScrollBottom = false;
  }
  if (typeof syncGlobalMentionJumpButton === "function") {
    syncGlobalMentionJumpButton();
  }
}

let rejoinStatusLockUntil = 0;

function syncGroupMembershipBar(myStatus = "active") {
  const inputBox = $("chatInputBox");
  const kickedBar = $("kickedGroupBar");
  const kickedText = $("kickedGroupText");
  const waitingAnim = $("kickedWaitingAnim");
  const rejoinBtn = $("requestRejoinGroupBtn");
  const cancelRejoinBtn = $("cancelRejoinGroupBtn");
  const deleteBtn = $("deleteKickedGroupBtn");
  const isKickedOrReq = activeChatMode === "group" && (myStatus === "kicked" || myStatus === "rejoin_requested");
  const isStaff = activeChatMode === "group" && activeGroupChat && (
    activeGroupChat.createdBy === currentProfile?.id ||
    activeGroupChat.myRole === "admin" ||
    activeGroupChat.myRole === "moderator"
  );
  const isUnderReviewForMe = activeChatMode === "group" && !isKickedOrReq && Boolean(activeGroupChat?.isUnderKickReview) && !isStaff;
  const isMutedForMe = activeChatMode === "group" && !isKickedOrReq && Boolean(activeGroupChat?.isMuted) && !isStaff;
  const isBlocked = isKickedOrReq || isUnderReviewForMe || isMutedForMe;

  if (inputBox) inputBox.hidden = isBlocked;
  if (kickedBar) kickedBar.hidden = !isBlocked;
  if (!isBlocked) return;

  if (isUnderReviewForMe) {
    if (kickedText) kickedText.textContent = (getAppLang() === "id" ? "Sedang ditinjau admin · Dibisukan sementara" : "Under admin review · Temporarily muted");
    if (waitingAnim) waitingAnim.hidden = false;
    if (rejoinBtn) rejoinBtn.hidden = true;
    if (cancelRejoinBtn) cancelRejoinBtn.hidden = true;
    if (deleteBtn) deleteBtn.hidden = true;
    return;
  }

  if (isMutedForMe) {
    if (kickedText) kickedText.textContent = (getAppLang() === "id" ? "Grup dibisukan · Hanya Admin & Moderator yang dapat mengirim pesan" : "Group muted · Only Admin & Moderators can send messages");
    if (waitingAnim) waitingAnim.hidden = true;
    if (rejoinBtn) rejoinBtn.hidden = true;
    if (cancelRejoinBtn) cancelRejoinBtn.hidden = true;
    if (deleteBtn) deleteBtn.hidden = true;
    return;
  }

  if (myStatus === "rejoin_requested") {
    if (kickedText) kickedText.textContent = (getAppLang() === "id" ? "Menunggu persetujuan admin..." : "Waiting for admin approval...");
    if (waitingAnim) waitingAnim.hidden = false;
    if (rejoinBtn) rejoinBtn.hidden = true;
    if (deleteBtn) deleteBtn.hidden = true;
    if (cancelRejoinBtn) {
      cancelRejoinBtn.hidden = false;
      cancelRejoinBtn.disabled = false;
    }
  } else {
    if (kickedText) kickedText.textContent = (getAppLang() === "id" ? "Dikeluarkan dari grup" : "Removed from group");
    if (waitingAnim) waitingAnim.hidden = true;
    if (rejoinBtn) {
      rejoinBtn.hidden = false;
      rejoinBtn.disabled = false;
    }
    if (cancelRejoinBtn) cancelRejoinBtn.hidden = true;
    if (deleteBtn) {
      deleteBtn.hidden = false;
      deleteBtn.disabled = false;
    }
  }
}

let activeGroupRoom = "main"; // "main" | "staff"

function isCurrentUserGroupStaff(groupObj = activeGroupChat) {
  if (!groupObj || !currentProfile?.id) return false;
  if (groupObj.myStatus && groupObj.myStatus !== "active") return false;
  if (groupObj.createdBy && groupObj.createdBy === currentProfile.id) return true;
  if (groupObj.myRole === "admin" || groupObj.myRole === "moderator") return true;
  const members = Array.isArray(groupObj.members) ? groupObj.members : [];
  const me = members.find((m) => m.id === currentProfile.id);
  return me?.role === "admin" || me?.role === "moderator";
}

const GROUP_STAFF_UNREAD_KEY = "stranger_group_staff_unread_v1";

function getGroupStaffUnreadMap() {
  try {
    const raw = localStorage.getItem(GROUP_STAFF_UNREAD_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function getGroupStaffUnreadCount(groupId) {
  if (!groupId) return 0;
  const map = getGroupStaffUnreadMap();
  return Math.max(0, Number(map[groupId]) || 0);
}

function setGroupStaffUnreadCount(groupId, count) {
  if (!groupId) return;
  const map = getGroupStaffUnreadMap();
  const safe = Math.max(0, Number(count) || 0);
  if (safe > 0) map[groupId] = safe;
  else delete map[groupId];
  try { localStorage.setItem(GROUP_STAFF_UNREAD_KEY, JSON.stringify(map)); } catch {}
}

function incrementGroupStaffUnread(groupId) {
  if (!groupId) return 0;
  const next = getGroupStaffUnreadCount(groupId) + 1;
  setGroupStaffUnreadCount(groupId, next);
  return next;
}

const GROUP_STAFF_READ_AT_KEY = "stranger_group_staff_read_at_v1";
const groupMainReadCooldown = new Map();

function clearGroupMainUnreadLocal(groupId) {
  if (!groupId) return;
  groupMainReadCooldown.set(groupId, Date.now() + 6000);
  if (activeGroupChat?.id === groupId) activeGroupChat.unreadCount = 0;
  const grpOv = (friendsOverviewCache?.groups || []).find((g) => g.id === groupId);
  if (grpOv) grpOv.unreadCount = 0;
  markGroupConversationRead(groupId, new Date().toISOString(), false);
}

function getGroupStaffReadAt(groupId) {
  if (!groupId) return 0;
  try {
    const raw = localStorage.getItem(GROUP_STAFF_READ_AT_KEY);
    const map = raw ? JSON.parse(raw) : {};
    return Number(map?.[groupId]) || 0;
  } catch {
    return 0;
  }
}

function markGroupStaffRead(groupId, tsMs = Date.now()) {
  if (!groupId) return;
  try {
    const raw = localStorage.getItem(GROUP_STAFF_READ_AT_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const nextTs = Math.max(Number(map[groupId]) || 0, Number(tsMs) || Date.now());
    map[groupId] = nextTs;
    localStorage.setItem(GROUP_STAFF_READ_AT_KEY, JSON.stringify(map));
  } catch {}
  setGroupStaffUnreadCount(groupId, 0);
}

function clearGroupStaffUnread(groupId) {
  markGroupStaffRead(groupId, Date.now());
}

function getEffectiveGroupStaffUnreadCount(groupObjOrId) {
  const grpId = typeof groupObjOrId === "string" ? groupObjOrId : groupObjOrId?.id;
  if (!grpId) return 0;
  const localCount = getGroupStaffUnreadCount(grpId);
  const grp = typeof groupObjOrId === "object"
    ? groupObjOrId
    : (friendsOverviewCache?.groups || []).find((g) => g.id === grpId);
  const lastReadTs = getGroupStaffReadAt(grpId);
  let serverCount = 0;
  if (Array.isArray(grp?.recentStaffMessages) && grp.recentStaffMessages.length > 0) {
    for (const m of grp.recentStaffMessages) {
      if (!m || m.sender_id === currentProfile?.id) continue;
      const mt = Date.parse(m.created_at || 0);
      if (Number.isFinite(mt) && mt > lastReadTs) {
        serverCount += 1;
      }
    }
  } else if (grp?.lastStaffMessageAt && grp.lastStaffSenderId !== currentProfile?.id) {
    const lastStaffTs = Date.parse(grp.lastStaffMessageAt);
    if (Number.isFinite(lastStaffTs) && lastStaffTs > lastReadTs) {
      serverCount = 1;
    }
  }
  return Math.max(localCount, serverCount);
}

function syncGroupRoomTabs() {
  const bar = $("groupRoomTabs");
  if (!bar) return;
  const show = activeChatMode === "group" && isCurrentUserGroupStaff(activeGroupChat);
  bar.hidden = !show;
  if (!show) return;
  const isStaffRoom = activeGroupRoom === "staff";
  const mainBtn = $("groupTabMainBtn");
  const staffBtn = $("groupTabStaffBtn");
  if (mainBtn) {
    mainBtn.classList.toggle("is-active", !isStaffRoom);
    mainBtn.setAttribute("aria-selected", !isStaffRoom ? "true" : "false");
  }
  if (staffBtn) {
    staffBtn.classList.toggle("is-active", isStaffRoom);
    staffBtn.setAttribute("aria-selected", isStaffRoom ? "true" : "false");
  }
  const mainBadge = $("groupTabMainBadge");
  const staffBadge = $("groupTabStaffBadge");
  const grpId = activeGroupChat?.id;
  const grpOverview = (friendsOverviewCache?.groups || []).find((g) => g.id === grpId);
  const inMainCooldown = grpId && Date.now() < (groupMainReadCooldown.get(grpId) || 0);
  const mainUnread = isStaffRoom && !inMainCooldown
    ? Math.max(0, Number(grpOverview?.unreadCount || activeGroupChat?.unreadCount || 0))
    : 0;
  const staffUnread = !isStaffRoom ? getEffectiveGroupStaffUnreadCount(grpOverview || activeGroupChat || grpId) : 0;
  if (mainBadge) {
    mainBadge.hidden = mainUnread <= 0;
    if (mainUnread > 0) mainBadge.textContent = mainUnread > 99 ? "99+" : String(mainUnread);
  }
  if (staffBadge) {
    staffBadge.hidden = staffUnread <= 0;
    if (staffUnread > 0) staffBadge.textContent = staffUnread > 99 ? "99+" : String(staffUnread);
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("click", (ev) => {
    const tabBtn = ev.target?.closest?.(".group-room-tab");
    if (!tabBtn || !activeGroupChat) return;
    if (activeChatMode !== "group" || !isCurrentUserGroupStaff(activeGroupChat)) return;
    const room = tabBtn.getAttribute("data-group-room") === "staff" ? "staff" : "main";
    if (room === activeGroupRoom) return;
    openGroupChat(activeGroupChat, { staffOnly: room === "staff" });
  });
}
let groupMessagesLoadInFlightId = null;
let groupStaffPrefetchDoneFor = new Set();

async function prefetchGroupRoomMessages(groupId, room) {
  if (!groupId || activeChatMode !== "group" || activeGroupChat?.id !== groupId) return;
  const staffOnly = room === "staff";
  const cacheKey = getGroupRoomCacheKey(groupId, room);
  if (staffOnly && groupStaffPrefetchDoneFor.has(groupId)) return;
  if (staffOnly) groupStaffPrefetchDoneFor.add(groupId);
  try {
    const res = await callFriendsApi("get_group_messages", { groupId, limit: 40, staffOnly });
    if (res?.success && Array.isArray(res.messages)) {
      const grpClearedAt = getGroupClearedAt(groupId);
      const visibleMsgs = grpClearedAt
        ? res.messages.filter((m) => {
            const mt = Date.parse(m?.created_at || 0);
            return !Number.isFinite(mt) || mt > grpClearedAt;
          })
        : res.messages;
      groupChatMemoryCache.set(cacheKey, visibleMsgs);
      if (staffOnly && (activeGroupRoom !== "staff")) {
        const lastReadTs = getGroupStaffReadAt(groupId);
        let unreadStaffCount = 0;
        for (const m of visibleMsgs) {
          if (m.sender_id === currentProfile?.id) continue;
          const mt = Date.parse(m.created_at || 0);
          if (Number.isFinite(mt) && mt > lastReadTs) unreadStaffCount += 1;
        }
        if (unreadStaffCount > 0) {
          setGroupStaffUnreadCount(groupId, unreadStaffCount);
          syncGroupRoomTabs();
        }
      }
    }
  } catch (_) {}
}

async function loadGroupMessages() {
  if (activeChatMode !== "group" || !activeGroupChat?.id) return;
  const groupId = activeGroupChat.id;
  const targetRoom = activeGroupRoom === "staff" ? "staff" : "main";
  const staffOnly = targetRoom === "staff";
  const loadKey = getGroupRoomCacheKey(groupId, targetRoom);
  if (groupMessagesLoadInFlightId === loadKey) return;
  groupMessagesLoadInFlightId = loadKey;
  try {
    const res = await callFriendsApi("get_group_messages", { groupId, limit: 40, staffOnly });
    if (activeChatMode !== "group" || activeGroupChat?.id !== groupId) return;
    const stillSameRoom = (activeGroupRoom === "staff" ? "staff" : "main") === targetRoom;
    if (Array.isArray(res?.members) && activeGroupChat) {
      activeGroupChat.members = res.members;
      activeGroupChat.memberCount = res.members.length;
      if (stillSameRoom && $("chatStatus")) {
        $("chatStatus").textContent = targetRoom === "staff" ? (getAppLang() === "id" ? "Khusus Admin & Moderator" : "Admin & Moderators only") : `${res.members.length} ${t("grp_members_lower")}`;
      }
      syncGroupRoomTabs();
      if (targetRoom === "main" && isCurrentUserGroupStaff(activeGroupChat)) {
        prefetchGroupRoomMessages(groupId, "staff");
      }
    }
    if (activeGroupChat && typeof res?.isMuted === "boolean") {
      activeGroupChat.isMuted = res.isMuted;
    }
    if (activeGroupChat && typeof res?.isUnderKickReview === "boolean") {
      activeGroupChat.isUnderKickReview = res.isUnderKickReview;
    }
    if (res?.myStatus && activeGroupChat) {
      if (res.myStatus === "active" || Date.now() >= rejoinStatusLockUntil) {
        activeGroupChat.myStatus = res.myStatus;
        if (stillSameRoom) syncGroupMembershipBar(res.myStatus);
      }
    } else if (activeGroupChat && typeof res?.isMuted === "boolean" && stillSameRoom) {
      syncGroupMembershipBar(activeGroupChat.myStatus || "active");
    }
    if (res?.success && Array.isArray(res.messages)) {
      const grpClearedAt = getGroupClearedAt(groupId);
      const visibleMsgs = grpClearedAt
        ? res.messages.filter((m) => {
            const mt = Date.parse(m?.created_at || 0);
            return !Number.isFinite(mt) || mt > grpClearedAt;
          })
        : res.messages;
      groupChatMemoryCache.set(loadKey, visibleMsgs);
      if (!stillSameRoom) return;
      renderGroupMessagesBatch(visibleMsgs, groupId, { isServerLoad: true, forceScroll: groupForceScrollBottom });
      const serverIds = new Set(res.messages.map((r) => r.id));
      for (const existingId of Array.from(knownMessages)) {
        if (!serverIds.has(existingId) && !isRecentlySentMessage(existingId)) {
          removeMessageElementFromDom(existingId);
        }
      }
      if (targetRoom === "staff") {
        let latestStaffTs = 0;
        for (const row of res.messages) {
          const t = Date.parse(row.created_at || 0);
          if (Number.isFinite(t) && t >= latestStaffTs) latestStaffTs = t;
        }
        markGroupStaffRead(groupId, Math.max(Date.now(), latestStaffTs));
      } else if (targetRoom === "main") {
        let latestTs = 0;
        let latestSender = "";
        for (const row of res.messages) {
          const t = Date.parse(row.created_at || 0);
          if (Number.isFinite(t) && t >= latestTs) {
            latestTs = t;
            latestSender = row.sender_id || "";
          }
        }
        markGroupConversationRead(
          groupId,
          latestTs ? new Date(latestTs).toISOString() : null,
          latestSender === currentProfile?.id
        );
      }
    }
    if (res && res.success === false) {
      throw new Error(res.error || (getAppLang() === "id" ? "Gagal memuat pesan grup." : "Failed to load group messages."));
    }
  } catch (err) {
    console.warn("Load group messages failed:", err.message);
    if (activeChatMode === "group" && activeGroupChat?.id === groupId && (activeGroupRoom === "staff" ? "staff" : "main") === targetRoom && $("messages")?.children.length === 0) {
      setChatNotice(err.message || (getAppLang() === "id" ? "Gagal memuat pesan grup." : "Failed to load group messages."), 4000);
    }
  } finally {
    if (groupMessagesLoadInFlightId === loadKey) {
      groupMessagesLoadInFlightId = null;
    }
  }
}

async function openGroupChat(groupObj, options = {}) {
  if (!groupObj?.id || !currentProfile) return;
  const staffOnly = Boolean(options?.staffOnly);
  const nextRoom = staffOnly ? "staff" : "main";
  const isSameGroupSwitch =
    activeChatMode === "group" &&
    activeGroupChat?.id === groupObj.id &&
    Boolean(groupChannel);
  activeGroupRoom = nextRoom;

  stopActiveAudioPlayback();
  stopVoiceRecording("cancel");
  stopLocalTyping();
  resetTypingState();
  clearAllPhotoCountdowns();
  if (!isSameGroupSwitch) {
    stopMessagePolling();
    disconnectGlobalChatChannel().catch(() => {});
    disconnectFriendChatChannel().catch(() => {});
    disconnectGroupChatChannel().catch(() => {});
  }

  const wasUnread = isGroupUnread(groupObj);
  const prevReadMap = getFriendLastReadMap();
  const prevLastRead = Number(prevReadMap["group:" + groupObj.id]) || 0;
  const prevStaffReadAt = getGroupStaffReadAt(groupObj.id);
  const hadStaffUnread = getEffectiveGroupStaffUnreadCount(groupObj) > 0;
  groupForceScrollBottom = true;

  if (nextRoom === "staff") {
    if (isSameGroupSwitch) {
      clearGroupMainUnreadLocal(groupObj.id);
    }
    clearGroupStaffUnread(groupObj.id);
  } else {
    groupObj.unreadCount = 0;
    clearGroupMainUnreadLocal(groupObj.id);
  }
  groupObj.isNewlyAdded = false;
  activeChatMode = "group";
  activeFriendChat = null;
  activeGroupChat = groupObj;
  unreadDividerInsertedForConv = "";
  activeFriendUnreadCutoff = nextRoom === "staff"
    ? (hadStaffUnread ? (prevStaffReadAt > 0 ? prevStaffReadAt : 1) : 0)
    : (wasUnread ? (prevLastRead > 0 ? prevLastRead : 1) : 0);

  const memberCount = Number(groupObj.memberCount) || (Array.isArray(groupObj.members) ? groupObj.members.length : 1);
  const hdrTitle = groupObj.name || "Group";
  const hdrSub = staffOnly ? (getAppLang() === "id" ? "Khusus Admin & Moderator" : "Admin & Moderators only") : `${memberCount} ${t("grp_members_lower")}`;
  configureChatHeaderUI("group", hdrTitle, groupObj.avatar_url || null, hdrSub);
  if ($("chatStatus")) $("chatStatus").textContent = hdrSub;
  if ($("chatIntroText")) {
    $("chatIntroText").textContent = staffOnly ? (getAppLang() === "id" ? "RUANG STAF · KHUSUS ADMIN & MODERATOR" : "STAFF ROOM · ADMIN & MODERATORS ONLY") : (getAppLang() === "id" ? "CHAT GRUP · KHUSUS ANGGOTA" : "GROUP CHAT · MEMBERS ONLY");
  }
  syncGroupRoomTabs();

  knownMessages.clear();
  messageCache.clear();
  messageReactionCache.clear();
  $("messages").innerHTML = "";

  cancelReply();
  closeAttachMenu();
  setEmojiPanel(false);
  closeStrangerKeyboard();
  closeChatActionsMenu();
  clearChatNotice();
  setHomeStatus("");
  $("messageInput").value = "";
  autoResizeComposer(true);
  applyKeyboardPreference();
  syncSendButtonMode();

  syncGroupMembershipBar(groupObj.myStatus || "active");
  if (!isSameGroupSwitch) {
    showScreen("chatScreen");
  syncRandomHeaderAvatar();
  }

  const cachedRows = groupChatMemoryCache.get(getGroupRoomCacheKey(groupObj.id, nextRoom));
  if (Array.isArray(cachedRows) && cachedRows.length > 0) {
    renderGroupMessagesBatch(cachedRows, groupObj.id);
  }

  loadGroupMessages();
  if (isSameGroupSwitch) {
    return;
  }

  groupChannel = supabase
    .channel("friend-group-" + groupObj.id)
    .on("broadcast", { event: "group_message" }, ({ payload }) => {
      if (activeChatMode !== "group" || !payload?.id) return;
      if (getFriendHiddenMessagesSet().has(payload.id)) return;
      if (payload.sender_id && isUserBlocked(payload.sender_id)) return;
      let replyObj = payload.reply || null;
      if (!replyObj && payload.reply_to_id) {
        const target = messageCache.get(payload.reply_to_id);
        replyObj = target
          ? { id: target.id, content: target.content, message_type: target.message_type || "text", sender_name: target.sender_name || "", isMine: target.sender_id === currentProfile.id || Boolean(target.isMine) }
          : { id: payload.reply_to_id, content: "Original message unavailable", message_type: "text", isMine: false };
      }
      const msgRoom = payload.is_staff_only ? "staff" : "main";
      const msgCacheKey = getGroupRoomCacheKey(groupObj.id, msgRoom);
      const cached = groupChatMemoryCache.get(msgCacheKey) || [];
      if (!cached.some((m) => m.id === payload.id)) {
        cached.push(payload);
        groupChatMemoryCache.set(msgCacheKey, cached.slice(-40));
      }
      if ((activeGroupRoom === "staff" ? "staff" : "main") === msgRoom) {
        addMessage({ ...payload, reply: replyObj, isMine: payload.sender_id === currentProfile.id });
        if (typeof syncGlobalMentionJumpButton === "function") syncGlobalMentionJumpButton();
        if (msgRoom === "main") {
          markGroupConversationRead(groupObj.id, payload.created_at, payload.sender_id === currentProfile.id);
        }
      } else if (payload.sender_id !== currentProfile?.id) {
        if (msgRoom === "staff") {
          incrementGroupStaffUnread(groupObj.id);
        } else {
          groupMainReadCooldown.delete(groupObj.id);
          const grpOv = (friendsOverviewCache?.groups || []).find((g) => g.id === groupObj.id);
          if (grpOv) grpOv.unreadCount = (Number(grpOv.unreadCount) || 0) + 1;
          if (activeGroupChat) activeGroupChat.unreadCount = (Number(activeGroupChat.unreadCount) || 0) + 1;
        }
        syncGroupRoomTabs();
      }
    })
    .on("broadcast", { event: "group_reaction" }, ({ payload }) => {
      if (activeChatMode !== "group" || !payload?.messageId || !payload?.userId) return;
      applyGlobalReactionUpdate(payload.messageId, payload.userId, payload.reaction || null);
    })
    .on("broadcast", { event: "group_delete" }, ({ payload }) => {
      if (activeChatMode !== "group" || !payload?.messageId) return;
      removeMessageElementFromDom(payload.messageId);
    })
    .on("broadcast", { event: "group_typing" }, ({ payload }) => {
      if (activeChatMode !== "group" || !payload || payload.senderId === currentProfile?.id) return;
      showRemoteTyping(Boolean(payload.isTyping), payload.senderName || "");
    })
    .subscribe((status) => {
      groupRealtimeReady = status === "SUBSCRIBED";
      if (groupRealtimeReady && activeChatMode === "group") {
        loadGroupMessages();
      }
    });

  groupPollTimer = setInterval(() => {
    if (activeChatMode === "group" && !document.hidden) {
      loadGroupMessages();
    }
  }, 2000);
}

async function sendGroupMessage() {
  if (groupSlowModeEndAt > Date.now() && activeGroupChat?.id === groupSlowModeGroupId) {
    const rem = Math.max(1, Math.ceil((groupSlowModeEndAt - Date.now()) / 1000));
    setChatNotice(`Slow mode active. Please wait ${formatSlowModeBtnLabel(rem)}.`, 2500);
    return;
  }
  const content = $("messageInput").value.trim();
  if (!content || sending || activeChatMode !== "group" || !activeGroupChat?.id) return;
  const violation = findBlockedContactOrLinkViolation(content);
  if (violation) {
    setChatNotice(violation, 3500);
    return;
  }
  const grpBlockedList = Array.isArray(activeGroupChat?.blockedWords) ? activeGroupChat.blockedWords : [];
  if (grpBlockedList.length > 0 && content) {
    const lowerOut = String(content).toLowerCase();
    const hitWord = grpBlockedList.find((w) => w && lowerOut.includes(String(w).toLowerCase()));
    if (hitWord) {
      setChatNotice(t("grp_blocked_word_err"), 3400);
      return;
    }
  }

  sending = true;
  $("sendBtn").disabled = true;
  const groupId = activeGroupChat.id;
  const replyTarget = replyingTo;
  const msgId = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : ("gm-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));

  try {
    const res = await callFriendsApi("send_group_message", {
      groupId,
      staffOnly: activeGroupRoom === "staff",
      id: msgId,
      messageType: "text",
      content,
      replyToId: replyTarget ? replyTarget.id : null
    });
    const msgObj = res?.message || {
      id: msgId,
      group_id: groupId,
      sender_id: currentProfile.id,
      sender_name: currentProfile.display_name || "Friend",
      sender_avatar: currentProfile.avatar_url || null,
      message_type: "text",
      content,
      created_at: new Date().toISOString()
    };
    removeUnreadDivider();
    appendGroupMessageToMemoryCache(groupId, msgObj);
    addMessage({
      ...msgObj,
      reply: replyTarget
        ? { id: replyTarget.id, content: replyTarget.content, message_type: replyTarget.message_type, sender_name: replyTarget.sender_name || "", isMine: replyTarget.isMine }
        : null,
      isMine: true
    });
    if (groupChannel && groupRealtimeReady) {
      await groupChannel.send({ type: "broadcast", event: "group_message", payload: msgObj });
    }
    if (activeGroupChat?.id) {
      const memberTargets = (activeGroupChat.members || []).map((m) => m.id).filter((id) => id && id !== currentProfile.id);
      const pingPrev = msgObj.message_type === "photo" ? "Photo" : msgObj.message_type === "video" ? "Video" : msgObj.message_type === "voice" ? (getAppLang() === "id" ? "Pesan suara" : (getAppLang() === "id" ? "Pesan suara" : "Voice note")) : (msgObj.content || (getAppLang() === "id" ? "Pesan baru" : "New message"));
      sendUserInboxPing(memberTargets, { mode: "group", chatId: activeGroupChat.id, groupName: activeGroupChat.name || "Group", senderId: currentProfile.id, senderName: (currentProfile.display_name || "").trim() || currentProfile.id || "User", preview: String(pingPrev).slice(0, 80) });
    }
    markGroupConversationRead(groupId, msgObj.created_at, true);
    if (Number(activeGroupChat?.slowModeSeconds) > 0 && activeGroupChat?.myRole !== "admin" && activeGroupChat?.myRole !== "moderator") {
      startGroupSlowModeCountdown(activeGroupChat.slowModeSeconds, groupId);
    }
    $("messageInput").value = "";
    autoResizeComposer(true);
    syncSendButtonMode();
    emojiCursorStart = 0;
    emojiCursorEnd = 0;
    cancelReply();
    setEmojiPanel(false);
    closeStrangerKeyboard();
    clearChatNotice();
  } catch (err) {
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal mengirim pesan." : "Failed to send message."), 3500);
  } finally {
    sending = false;
    if (groupSlowModeEndAt > Date.now() && activeChatMode === "group" && activeGroupChat?.id === groupSlowModeGroupId) {
      updateGroupSlowModeButtonTick();
    } else if ($("sendBtn")) {
      $("sendBtn").disabled = false;
    }
  }
}

async function sendGroupVoiceNote(blob, durationSeconds) {
  if (!blob || sendingVoice || activeChatMode !== "group" || !activeGroupChat?.id) return;

  sendingVoice = true;
  setChatNotice("Sending voice note...");
  const groupId = activeGroupChat.id;
  const msgId = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : ("gv-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));
  try {
    const voiceData = await blobToDataUrl(blob);
    const contentPayload = JSON.stringify({ voiceData, duration: durationSeconds });
    const res = await callFriendsApi("send_group_message", {
      groupId,
      staffOnly: activeGroupRoom === "staff",
      id: msgId,
      messageType: "voice",
      content: contentPayload
    });
    const msgObj = res?.message || {
      id: msgId,
      group_id: groupId,
      sender_id: currentProfile.id,
      sender_name: currentProfile.display_name || "Friend",
      sender_avatar: currentProfile.avatar_url || null,
      message_type: "voice",
      content: contentPayload,
      duration_seconds: durationSeconds,
      created_at: new Date().toISOString()
    };
    removeUnreadDivider();
    appendGroupMessageToMemoryCache(groupId, msgObj);
    addMessage({ ...msgObj, isMine: true });
    if (groupChannel && groupRealtimeReady) {
      await groupChannel.send({ type: "broadcast", event: "group_message", payload: msgObj });
    }
    if (activeGroupChat?.id) {
      const memberTargets = (activeGroupChat.members || []).map((m) => m.id).filter((id) => id && id !== currentProfile.id);
      const pingPrev = msgObj.message_type === "photo" ? "Photo" : msgObj.message_type === "video" ? "Video" : msgObj.message_type === "voice" ? (getAppLang() === "id" ? "Pesan suara" : (getAppLang() === "id" ? "Pesan suara" : "Voice note")) : (msgObj.content || (getAppLang() === "id" ? "Pesan baru" : "New message"));
      sendUserInboxPing(memberTargets, { mode: "group", chatId: activeGroupChat.id, groupName: activeGroupChat.name || "Group", senderId: currentProfile.id, senderName: (currentProfile.display_name || "").trim() || currentProfile.id || "User", preview: String(pingPrev).slice(0, 80) });
    }
    markGroupConversationRead(groupId, msgObj.created_at, true);
    clearChatNotice();
  } catch (err) {
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal mengirim pesan suara." : "Failed to send voice note."), 4000);
  } finally {
    sendingVoice = false;
  }
}

async function sendGroupPhoto() {
  if (!selectedPhoto || sendingPhoto || sendingVideo || sending || activeChatMode !== "group" || !activeGroupChat?.id) return;
  sendingPhoto = true;
  $("sendBtn").disabled = true;
  setChatNotice("Sending photo...");
  const groupId = activeGroupChat.id;
  const photoToSend = selectedPhoto;
  const replyTarget = replyingTo;
  const msgId = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : ("gp-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));
  try {
    const photoData = await blobToDataUrl(photoToSend);
    const contentPayload = JSON.stringify({ photoData });
    const res = await callFriendsApi("send_group_message", {
      groupId,
      staffOnly: activeGroupRoom === "staff",
      id: msgId,
      messageType: "photo",
      content: contentPayload,
      replyToId: replyTarget ? replyTarget.id : null
    });
    const msgObj = res?.message || {
      id: msgId,
      group_id: groupId,
      sender_id: currentProfile.id,
      sender_name: currentProfile.display_name || "Friend",
      sender_avatar: currentProfile.avatar_url || null,
      message_type: "photo",
      content: contentPayload,
      created_at: new Date().toISOString()
    };
    removeUnreadDivider();
    appendGroupMessageToMemoryCache(groupId, msgObj);
    addMessage({
      ...msgObj,
      isMine: true,
      reply: replyTarget
        ? { id: replyTarget.id, content: replyTarget.content, message_type: replyTarget.message_type, isMine: replyTarget.isMine }
        : null
    });
    if (groupChannel && groupRealtimeReady) {
      await groupChannel.send({ type: "broadcast", event: "group_message", payload: msgObj });
    }
    if (activeGroupChat?.id) {
      const memberTargets = (activeGroupChat.members || []).map((m) => m.id).filter((id) => id && id !== currentProfile.id);
      const pingPrev = msgObj.message_type === "photo" ? "Photo" : msgObj.message_type === "video" ? "Video" : msgObj.message_type === "voice" ? (getAppLang() === "id" ? "Pesan suara" : (getAppLang() === "id" ? "Pesan suara" : "Voice note")) : (msgObj.content || (getAppLang() === "id" ? "Pesan baru" : "New message"));
      sendUserInboxPing(memberTargets, { mode: "group", chatId: activeGroupChat.id, groupName: activeGroupChat.name || "Group", senderId: currentProfile.id, senderName: (currentProfile.display_name || "").trim() || currentProfile.id || "User", preview: String(pingPrev).slice(0, 80) });
    }
    markGroupConversationRead(groupId, msgObj.created_at, true);
    closeAttachMenu();
    setEmojiPanel(false);
    closeStrangerKeyboard();
    clearSelectedPhoto();
    cancelReply();
    clearChatNotice();
  } catch (err) {
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal mengirim foto." : "Failed to send photo."), 4500);
  } finally {
    sendingPhoto = false;
    $("sendBtn").disabled = false;
    syncSendButtonMode();
  }
}

async function sendGroupVideo() {
  if (!selectedVideo || sendingVideo || sendingPhoto || sending || activeChatMode !== "group" || !activeGroupChat?.id) return;
  if (selectedVideo.size > MAX_VIDEO_BYTES) {
    setChatNotice("Group Chat video limit is 50 MB.", 4000);
    return;
  }
  sendingVideo = true;
  $("sendBtn").disabled = true;
  setChatNotice("Sending video...");
  const groupId = activeGroupChat.id;
  const videoToSend = selectedVideo;
  const durationToSend = selectedVideoDuration;
  const replyTarget = replyingTo;
  const msgId = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : ("gvid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));
  try {
    const videoData = await uploadVideoToStorage(videoToSend, "groups");
    const contentPayload = JSON.stringify({ videoData, duration: durationToSend || 0 });
    const res = await callFriendsApi("send_group_message", {
      groupId,
      staffOnly: activeGroupRoom === "staff",
      id: msgId,
      messageType: "video",
      content: contentPayload,
      replyToId: replyTarget ? replyTarget.id : null
    });
    const msgObj = res?.message || {
      id: msgId,
      group_id: groupId,
      sender_id: currentProfile.id,
      sender_name: currentProfile.display_name || "Friend",
      sender_avatar: currentProfile.avatar_url || null,
      message_type: "video",
      content: contentPayload,
      duration_seconds: durationToSend || null,
      created_at: new Date().toISOString()
    };
    removeUnreadDivider();
    appendGroupMessageToMemoryCache(groupId, msgObj);
    addMessage({
      ...msgObj,
      isMine: true,
      reply: replyTarget
        ? { id: replyTarget.id, content: replyTarget.content, message_type: replyTarget.message_type, isMine: replyTarget.isMine }
        : null
    });
    if (groupChannel && groupRealtimeReady) {
      await groupChannel.send({ type: "broadcast", event: "group_message", payload: msgObj });
    }
    if (activeGroupChat?.id) {
      const memberTargets = (activeGroupChat.members || []).map((m) => m.id).filter((id) => id && id !== currentProfile.id);
      const pingPrev = msgObj.message_type === "photo" ? "Photo" : msgObj.message_type === "video" ? "Video" : msgObj.message_type === "voice" ? (getAppLang() === "id" ? "Pesan suara" : (getAppLang() === "id" ? "Pesan suara" : "Voice note")) : (msgObj.content || (getAppLang() === "id" ? "Pesan baru" : "New message"));
      sendUserInboxPing(memberTargets, { mode: "group", chatId: activeGroupChat.id, groupName: activeGroupChat.name || "Group", senderId: currentProfile.id, senderName: (currentProfile.display_name || "").trim() || currentProfile.id || "User", preview: String(pingPrev).slice(0, 80) });
    }
    markGroupConversationRead(groupId, msgObj.created_at, true);
    closeAttachMenu();
    setEmojiPanel(false);
    closeStrangerKeyboard();
    clearSelectedVideo();
    cancelReply();
    clearChatNotice();
  } catch (err) {
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal mengirim video." : "Failed to send video."), 4500);
  } finally {
    sendingVideo = false;
    $("sendBtn").disabled = false;
    syncSendButtonMode();
  }
}

function compressGroupAvatarFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 240;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = () => reject(new Error((getAppLang() === "id" ? "File gambar tidak valid." : "Invalid image file.")));
      img.src = String(reader.result || "");
    };
    reader.onerror = () => reject(new Error((getAppLang() === "id" ? "Gagal membaca gambar." : "Failed to read image.")));
    reader.readAsDataURL(file);
  });
}

async function openCreateGroupModal() {
  if (!currentProfile) return;
  const alreadyOwnsGroup = (friendsOverviewCache?.groups || []).some(
    (g) => g.createdBy === currentProfile.id
  );
  if (alreadyOwnsGroup) {
    await showModal(
      t("grp_create_title"),
      `<p>${t("grp_limit_msg")}</p>`,
      [{ label: "OK", value: true, className: "primary" }]
    );
    return;
  }
  const friends = friendsOverviewCache?.friends || [];
  if (friends.length === 0) {
    await showModal(
      t("grp_create_title"),
      "<p>You need at least 1 mutual friend before creating a group chat.</p>",
      [{ label: "Close", value: true, className: "primary" }]
    );
    return;
  }

  if (modalResolver) closeModal(null);
  $("modalTitle").textContent = t("contacts_new_group");
  $("modalBody").innerHTML = `
    <div class="group-create-form">
      <div>
        <label class="auth-label" for="newGroupNameInput">${getAppLang() === "id" ? "Nama Grup" : "Group Name"}</label>
        <input id="newGroupNameInput" class="auth-input full-width" type="text" maxlength="40" placeholder="Enter group name...">
      </div>
      <div>
        <label class="auth-label" for="newGroupDescInput">${getAppLang() === "id" ? "Deskripsi (Opsional)" : "Description (Optional)"}</label>
        <textarea id="newGroupDescInput" class="group-info-textarea" maxlength="180" placeholder="What is this group about?"></textarea>
      </div>
      <div>
        <label class="auth-label">${getAppLang() === "id" ? "Pilih Teman" : "Select Friends"}</label>
        <div class="group-member-pick-list">
          ${friends.map((f, idx) => `
            <label class="group-member-pick-row">
              <span class="group-member-pick-left">
                <div class="avatar-preview-circle small">
                  <img id="cgPickImg_${idx}" alt="Friend" hidden>
                  <span id="cgPickFb_${idx}" class="avatar-fallback"><svg class="avatar-empty-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg></span>
                </div>
                <strong>${escapeHtmlText((f.profile?.display_name || "").trim() || "Stranger")}</strong>
              </span>
              <input type="checkbox" class="group-member-checkbox" value="${escapeHtmlAttr(f.id)}">
            </label>
          `).join("")}
        </div>
      </div>
      <div id="createGroupStatus" class="status auth-status"></div>
    </div>
  `;
  friends.forEach((f, idx) => {
    renderAvatarElement($(`cgPickImg_${idx}`), $(`cgPickFb_${idx}`), f.profile?.avatar_url);
  });
  $("modalActions").innerHTML = "";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "modal-action-btn";
  cancelBtn.textContent = getAppLang() === "id" ? "Batal" : "Cancel";
  cancelBtn.addEventListener("click", () => closeModal(null));

  const createBtn = document.createElement("button");
  createBtn.type = "button";
  createBtn.className = "modal-action-btn primary";
  createBtn.textContent = getAppLang() === "id" ? "Buat Grup" : "Create Group";
  createBtn.addEventListener("click", async () => {
    const name = String($("newGroupNameInput")?.value || "").trim();
    const description = String($("newGroupDescInput")?.value || "").trim();
    const checked = Array.from(document.querySelectorAll(".group-member-checkbox:checked")).map((cb) => cb.value);
    const statusEl = $("createGroupStatus");
    if (!name) {
      if (statusEl) statusEl.textContent = (getAppLang() === "id" ? "Masukkan nama grup." : "Please enter a group name.");
      $("newGroupNameInput")?.focus();
      return;
    }
    if (checked.length === 0) {
      if (statusEl) statusEl.textContent = (getAppLang() === "id" ? "Pilih minimal 1 teman." : "Select at least 1 friend.");
      return;
    }
    createBtn.disabled = true;
    createBtn.textContent = (getAppLang() === "id" ? "Membuat..." : "Creating...");
    try {
      const res = await callFriendsApi("create_group", { name, description, memberIds: checked });
      if (!res?.success || !res?.group) {
        throw new Error(res?.error || (getAppLang() === "id" ? "Gagal membuat grup." : "Failed to create group."));
      }
      sendUserInboxPing(checked, {
        mode: "group_event",
        eventType: "added",
        chatId: res.group.id,
        groupName: name,
        senderId: currentProfile.id,
        title: getAppLang() === "id" ? "Ditambahkan ke Grup" : "Added to Group",
        preview: getAppLang() === "id" ? `${currentProfile.display_name || "Teman"} menambahkanmu ke ${name}` : `${currentProfile.display_name || "Friend"} added you to ${name}`
      });
      await refreshFriendsOverview();
      closeModal(true);
      openGroupChat(res.group);
    } catch (err) {
      if (statusEl) statusEl.textContent = err.message || (getAppLang() === "id" ? "Gagal membuat grup." : "Failed to create group.");
      createBtn.disabled = false;
      createBtn.textContent = getAppLang() === "id" ? "Buat Grup" : "Create Group";
    }
  });

  $("modalActions").append(cancelBtn, createBtn);
  $("appModal").hidden = false;
}

function openEditGroupModal(grp, members) {
  if (!grp?.id || !currentProfile) return;
  pushBackSentinel("groupSubpage");
  let draftAvatar = grp.avatar_url || null;
  const initialName = grp.name || "";
  const initialDesc = grp.description || "";

  $("modalTitle").textContent = getAppLang() === "id" ? "Edit Grup" : "Edit Group";
  $("modalBody").innerHTML = `
    <div class="edit-profile-modal-body">
      <div class="edit-avatar-hero">
        <div class="avatar-tap-wrap edit-avatar-menu-host" id="editGroupAvatarTapWrap">
          <div class="avatar-preview-circle xlarge" id="editGroupAvatarWrap" role="button" tabindex="0" aria-label="Group photo options">
            <img id="editGroupAvatarImg" alt="Group photo" hidden>
            <span id="editGroupAvatarFallback" class="avatar-fallback"><svg class="avatar-empty-svg is-group" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c0-3.2 2.7-5.5 6-5.5s6 2.3 6 5.5"/><circle cx="17" cy="9.5" r="2.6"/><path d="M16.5 14.3c2.6.2 4.5 2.1 4.5 4.7"/></svg></span>
          </div>
          <input type="file" id="editGroupPhotoInput" accept="image/jpeg,image/png,image/webp" hidden>
          <div id="editGroupAvatarMenu" class="edit-avatar-popover" role="menu" hidden>
            <button id="editGroupAvatarOptView" class="edit-avatar-opt" type="button" role="menuitem" ${draftAvatar ? '' : 'hidden'}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <span>${getAppLang() === "id" ? "Lihat foto" : "View photo"}</span>
            </button>
            <button id="editGroupAvatarOptChange" class="edit-avatar-opt" type="button" role="menuitem">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
              <span>${getAppLang() === "id" ? "Ubah foto" : "Change photo"}</span>
            </button>
            <button id="editGroupAvatarOptRemove" class="edit-avatar-opt is-danger" type="button" role="menuitem" ${draftAvatar ? '' : 'hidden'}>
              ${APP_SVG_ICONS.trash}
              <span>${getAppLang() === "id" ? "Hapus foto" : "Remove photo"}</span>
            </button>
          </div>
        </div>
        <p class="edit-avatar-hint">${getAppLang() === "id" ? "Ketuk foto untuk opsi" : "Tap photo for options"}</p>
      </div>

      <div class="sheet-input-group">
        <div class="sheet-input-cell">
          <div class="field-label-row">
            <label class="auth-label" for="editGroupNameInput">${getAppLang() === "id" ? "Nama Grup" : "Group Name"}</label>
            <span id="editGroupNameCounter" class="field-char-counter">${initialName.length}/40</span>
          </div>
          <input
            id="editGroupNameInput"
            class="auth-input full-width"
            type="text"
            maxlength="40"
            value="${escapeHtmlAttr(initialName)}"
            placeholder="${getAppLang() === "id" ? "mis. Tim Akhir Pekan" : "e.g. Weekend Squad"}"
          >
        </div>

        <div class="sheet-input-cell">
          <div class="field-label-row">
            <label class="auth-label" for="editGroupDescInput">${getAppLang() === "id" ? "Deskripsi Grup" : "Group Description"}</label>
            <span id="editGroupDescCounter" class="field-char-counter">${initialDesc.length}/180</span>
          </div>
          <textarea
            id="editGroupDescInput"
            class="auth-textarea"
            rows="3"
            maxlength="180"
            placeholder="${getAppLang() === "id" ? "Tambahkan deskripsi grup..." : "Add a group description..."}"
          >${escapeHtmlText(initialDesc)}</textarea>
        </div>
      </div>

      <div id="editGroupError" class="status auth-status"></div>
    </div>
  `;

  renderAvatarElement($("editGroupAvatarImg"), $("editGroupAvatarFallback"), draftAvatar);

  $("modalActions").innerHTML = "";
  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.id = "groupModalBackBtn";
  backBtn.className = "modal-action-btn";
  backBtn.textContent = getAppLang() === "id" ? "Kembali" : "Back";
  backBtn.addEventListener("click", () => openGroupInfoModal({ silent: true }));

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "modal-action-btn primary";
  saveBtn.textContent = getAppLang() === "id" ? "Simpan Perubahan" : "Save Changes";
  $("modalActions").append(backBtn, saveBtn);

  const fileInput = $("editGroupPhotoInput");
  const avatarMenu = $("editGroupAvatarMenu");
  const optView = $("editGroupAvatarOptView");
  const optChange = $("editGroupAvatarOptChange");
  const optRemove = $("editGroupAvatarOptRemove");
  const errEl = $("editGroupError");

  const syncGrpAvatarMenu = () => {
    if (optView) optView.hidden = !draftAvatar;
    if (optRemove) optRemove.hidden = !draftAvatar;
  };
  const closeGrpAvatarMenu = () => {
    if (avatarMenu) avatarMenu.hidden = true;
  };

  $("editGroupNameInput")?.addEventListener("input", (e) => {
    if ($("editGroupNameCounter")) $("editGroupNameCounter").textContent = `${e.target.value.length}/40`;
  });
  $("editGroupDescInput")?.addEventListener("input", (e) => {
    if ($("editGroupDescCounter")) $("editGroupDescCounter").textContent = `${e.target.value.length}/180`;
  });

  $("editGroupAvatarWrap")?.addEventListener("click", (e) => {
    e.stopPropagation();
    syncGrpAvatarMenu();
    if (avatarMenu) avatarMenu.hidden = !avatarMenu.hidden;
  });

  optView?.addEventListener("click", (e) => {
    e.stopPropagation();
    closeGrpAvatarMenu();
    if (draftAvatar && typeof openPhotoViewer === "function") {
      openPhotoViewer(draftAvatar);
    }
  });

  optChange?.addEventListener("click", (e) => {
    e.stopPropagation();
    closeGrpAvatarMenu();
    fileInput?.click();
  });

  optRemove?.addEventListener("click", (e) => {
    e.stopPropagation();
    closeGrpAvatarMenu();
    draftAvatar = null;
    renderAvatarElement($("editGroupAvatarImg"), $("editGroupAvatarFallback"), null);
    syncGrpAvatarMenu();
  });

  avatarMenu?.addEventListener("click", (e) => e.stopPropagation());
  $("modalBody")?.addEventListener("click", closeGrpAvatarMenu);

  fileInput?.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    fileInput.value = "";
    if (!file) return;
    if (errEl) errEl.textContent = "";
    try {
      const croppedUrl = await openAvatarCropperModal(file);
      if (croppedUrl) {
        draftAvatar = croppedUrl;
        renderAvatarElement($("editGroupAvatarImg"), $("editGroupAvatarFallback"), draftAvatar);
        syncGrpAvatarMenu();
      }
    } catch (err) {
      if (errEl) errEl.textContent = err.message || (getAppLang() === "id" ? "Gagal memproses foto." : "Failed to process photo.");
    }
  });

  saveBtn.addEventListener("click", async () => {
    const nextName = String($("editGroupNameInput")?.value || "").trim();
    const nextDesc = String($("editGroupDescInput")?.value || "").trim();
    if (!nextName) {
      if (errEl) errEl.textContent = (getAppLang() === "id" ? "Nama grup tidak boleh kosong." : "Group name cannot be empty.");
      return;
    }
    saveBtn.disabled = true;
    if (errEl) errEl.textContent = (getAppLang() === "id" ? "Menyimpan perubahan..." : "Saving changes...");
    try {
      const r = await callFriendsApi("update_group_profile", {
        groupId: grp.id,
        name: nextName,
        description: nextDesc,
        avatarUrl: draftAvatar
      });
      if (!r?.success) throw new Error(r?.error || (getAppLang() === "id" ? "Gagal memperbarui grup." : "Failed to update group."));
      activeGroupChat.name = nextName;
      activeGroupChat.description = nextDesc;
      activeGroupChat.avatar_url = draftAvatar;
      configureChatHeaderUI("group", nextName, draftAvatar, `${members.length} ${t("grp_members_lower")}`);
      if ($("chatStatus")) $("chatStatus").textContent = `${members.length} ${t("grp_members_lower")}`;
      refreshFriendsOverview();
      openGroupInfoModal({ silent: true });
    } catch (err) {
      if (errEl) errEl.textContent = err.message || (getAppLang() === "id" ? "Gagal memperbarui grup." : "Failed to update group.");
      saveBtn.disabled = false;
    }
  });
}

function openAddGroupMembersModal(grp, addableFriends) {
  if (!grp?.id) return;
  pushBackSentinel("groupSubpage");
  $("modalTitle").textContent = (getAppLang() === "id" ? "Tambah Anggota" : "Add Members");
  $("modalBody").innerHTML = `
    <div class="group-info-section">
      <div class="group-members-card">
        ${addableFriends.map((f, idx) => `
          <label class="group-member-pick-row">
            <span class="group-member-pick-left">
              <div class="avatar-preview-circle small">
                <img id="gmAddImg_${idx}" alt="Friend" hidden>
                <span id="gmAddFb_${idx}" class="avatar-fallback"><svg class="avatar-empty-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg></span>
              </div>
              <strong>${escapeHtmlText((f.profile?.display_name || "").trim() || "Stranger")}</strong>
            </span>
            <input type="checkbox" class="group-add-member-cb" value="${escapeHtmlAttr(f.id)}">
          </label>
        `).join("")}
      </div>
      <div id="addMembersStatus" class="status auth-status"></div>
    </div>
  `;

  addableFriends.forEach((f, idx) => {
    renderAvatarElement($(`gmAddImg_${idx}`), $(`gmAddFb_${idx}`), f.profile?.avatar_url);
  });

  $("modalActions").innerHTML = "";
  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.id = "groupModalBackBtn";
  backBtn.className = "modal-action-btn";
  backBtn.textContent = getAppLang() === "id" ? "Kembali" : "Back";
  backBtn.addEventListener("click", () => openGroupInfoModal({ silent: true }));

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "modal-action-btn primary";
  addBtn.textContent = (getAppLang() === "id" ? "Tambahkan Terpilih" : "Add Selected");
  addBtn.addEventListener("click", async () => {
    const ids = Array.from(document.querySelectorAll(".group-add-member-cb:checked")).map((cb) => cb.value);
    const statusEl = $("addMembersStatus");
    if (ids.length === 0) {
      if (statusEl) statusEl.textContent = (getAppLang() === "id" ? "Pilih minimal 1 teman untuk ditambahkan." : "Select at least 1 friend to add.");
      return;
    }
    addBtn.disabled = true;
    try {
      const r = await callFriendsApi("add_group_members", { groupId: grp.id, memberIds: ids });
      if (!r?.success) throw new Error(r?.error || (getAppLang() === "id" ? "Gagal menambahkan anggota." : "Failed to add members."));
      if (r.pendingApproval) {
        if (r.adminId) {
          sendUserInboxPing([r.adminId], {
            mode: "group_event",
            eventType: "add_request",
            chatId: grp.id,
            groupName: grp.name || "Group",
            senderId: currentProfile.id,
            title: `Add Request · ${grp.name || "Group"}`,
            preview: getAppLang() === "id" ? `${currentProfile.display_name || "Moderator"} meminta menambahkan ${ids.length} teman` : `${currentProfile.display_name || "Moderator"} asked to add ${ids.length} friend${ids.length > 1 ? "s" : ""}`
          });
        }
      } else {
        sendUserInboxPing(ids, {
          mode: "group_event",
          eventType: "added",
          chatId: grp.id,
          groupName: grp.name || "Group",
          senderId: currentProfile.id,
          title: getAppLang() === "id" ? "Ditambahkan ke Grup" : "Added to Group",
          preview: getAppLang() === "id" ? `${currentProfile.display_name || "Admin"} menambahkanmu ke ${grp.name || "Grup"}` : `${currentProfile.display_name || "Admin"} added you to ${grp.name || "Group"}`
        });
      }
      refreshFriendsOverview();
      if (activeChatMode === "group" && activeGroupChat?.id === grp.id) {
        loadGroupMessages();
      }
      openGroupInfoModal({ silent: true });
    } catch (err) {
      if (statusEl) statusEl.textContent = err.message || (getAppLang() === "id" ? "Gagal menambahkan anggota." : "Failed to add members.");
      addBtn.disabled = false;
    }
  });
  $("modalActions").append(backBtn, addBtn);
}

window._groupInfoLivePollTimer = null;
window._groupInfoLastSig = "";
window._groupInfoBusy = false;

function stopGroupInfoLivePoll() {
  if (window._groupInfoLivePollTimer) {
    clearInterval(window._groupInfoLivePollTimer);
    window._groupInfoLivePollTimer = null;
  }
}

function setGroupInfoBusy(active, label = "Updating...") {
  window._groupInfoBusy = Boolean(active);
  const body = $("modalBody");
  if (!body) return;
  const existing = body.querySelector(".group-info-busy-overlay");
  if (!active) {
    if (existing) existing.remove();
    return;
  }
  if (existing) {
    const txt = existing.querySelector(".group-info-busy-label");
    if (txt) txt.textContent = label;
    return;
  }
  const pill = document.createElement("div");
  pill.className = "group-info-busy-overlay";
  pill.innerHTML = `<span class="group-info-spinner" aria-hidden="true"></span><span class="group-info-busy-label">${escapeHtmlText(label)}</span>`;
  body.prepend(pill);
}

function showGroupActionConfirm(title, bodyHtml, confirmLabel = "Confirm", confirmClass = "primary") {
  return new Promise((resolve) => {
    document.querySelector(".gi-confirm-backdrop")?.remove();
    const backdrop = document.createElement("div");
    backdrop.className = "gi-confirm-backdrop";
    backdrop.innerHTML = `
      <div class="gi-confirm-card" role="dialog" aria-modal="true">
        <h3 class="gi-confirm-title">${escapeHtmlText(title)}</h3>
        <div class="gi-confirm-desc">${bodyHtml}</div>
        <div class="gi-confirm-actions">
          <button type="button" class="modal-action-btn" data-gi-cancel>Cancel</button>
          <button type="button" class="modal-action-btn ${escapeHtmlAttr(confirmClass)}" data-gi-ok>${escapeHtmlText(confirmLabel)}</button>
        </div>
      </div>
    `;
    let closed = false;
    const finish = (val, fromPopstate = false) => {
      if (closed) return;
      closed = true;
      backdrop.remove();
      if (!fromPopstate) syncPopBackSentinel("giConfirm");
      resolve(val);
    };
    backdrop._giCancelFromPopstate = () => finish(false, true);
    backdrop.addEventListener("click", (ev) => {
      if (ev.target === backdrop) finish(false);
    });
    backdrop.querySelector("[data-gi-cancel]")?.addEventListener("click", () => finish(false));
    backdrop.querySelector("[data-gi-ok]")?.addEventListener("click", () => finish(true));
    document.body.appendChild(backdrop);
    pushBackSentinel("giConfirm");
  });
}

function startGroupInfoLivePoll(groupId) {
  stopGroupInfoLivePoll();
  window._groupInfoLivePollTimer = setInterval(() => {
    const modal = $("appModal");
    if (
      !modal ||
      modal.hidden ||
      ($("modalTitle")?.textContent !== "Group Info" && $("modalTitle")?.textContent !== t("grp_info_title")) ||
      activeChatMode !== "group" ||
      activeGroupChat?.id !== groupId ||
      window._groupInfoBusy ||
      modalResolver ||
      document.querySelector(".gi-confirm-backdrop")
    ) {
      if (!modal || modal.hidden) stopGroupInfoLivePoll();
      return;
    }
    openGroupInfoModal({ silent: true, isPoll: true });
  }, 4000);
}

async function openGroupInfoModal(options = {}) {
  const isSilent = Boolean(options?.silent);
  const isPoll = Boolean(options?.isPoll);
  if (activeChatMode !== "group" || !activeGroupChat?.id || !currentProfile) return;
  closeChatActionsMenu();
  modalReturnHandler = null;
  const groupId = activeGroupChat.id;
  const modalBodyEl = $("modalBody");
  const prevScrollTop = isSilent && modalBodyEl ? modalBodyEl.scrollTop : 0;

  if (!isSilent) {
    if (modalResolver) closeModal(false);
    $("modalTitle").textContent = t("grp_info_title");
    $("modalBody").innerHTML = `<div class="group-info-section"><div class="friends-empty-state">${getAppLang() === "id" ? "Memuat detail grup..." : "Loading group details..."}</div></div>`;
    $("modalActions").innerHTML = "";
    $("appModal").classList.add("is-fullpage");
    $("appModal").hidden = false;
    window._groupInfoLastSig = "";
    pushBackSentinel("appModal");
  } else {
    $("modalTitle").textContent = t("grp_info_title");
    if (!isPoll) $("modalActions").innerHTML = "";
    $("appModal").classList.add("is-fullpage");
    $("appModal").hidden = false;
    if (!isPoll) setGroupInfoBusy(true, getAppLang() === "id" ? "Memuat ulang..." : "Refreshing...");
  }

  try {
    const res = await callFriendsApi("get_group_details", { groupId });
    if (!res?.success || !res?.group) throw new Error(res?.error || (getAppLang() === "id" ? "Gagal memuat grup." : "Failed to load group."));
    if (activeChatMode !== "group" || activeGroupChat?.id !== groupId || $("appModal")?.hidden || ($("modalTitle")?.textContent !== "Group Info" && $("modalTitle")?.textContent !== t("grp_info_title"))) {
      return;
    }
    const grp = res.group;
    const sig = JSON.stringify({
      n: grp.name,
      d: grp.description,
      a: grp.avatar_url,
      m: grp.isMuted,
      s: grp.slowModeSeconds,
      e: grp.allowModEditInfo,
      mm: (grp.members || []).map((x) => `${x.id}:${x.role}:${x.display_name}:${x.avatar_url || ""}`),
      kr: (grp.kickRequests || []).map((x) => `${x.id}:${x.targetId}:${x.status}`),
      rr: (grp.rejoinRequests || []).map((x) => `${x.profileId}:${x.requestType || ""}`)
    });
    if (isPoll && sig === window._groupInfoLastSig) {
      return;
    }
    window._groupInfoLastSig = sig;
    activeGroupChat = { ...activeGroupChat, ...grp };
    const members = Array.isArray(grp.members) ? grp.members : [];
    const isAdmin = grp.createdBy === currentProfile.id;
    const myMemberRow = members.find((m) => m.id === currentProfile.id);
    const isModerator = !isAdmin && (grp.myRole === "moderator" || myMemberRow?.role === "moderator");
    const allowModEditInfo = Boolean(grp.allowModEditInfo);
    const canEditGroup = (isAdmin || (isModerator && allowModEditInfo)) && (!grp.myStatus || grp.myStatus === "active");
    const modCount = members.filter((m) => m.id !== grp.createdBy && m.role === "moderator").length;
    const kickRequests = (isAdmin || isModerator) && Array.isArray(grp.kickRequests) ? grp.kickRequests : [];
    const memberIdsSet = new Set(members.map((m) => m.id));
    const addableFriends = (friendsOverviewCache?.friends || []).filter((f) => !memberIdsSet.has(f.id));

    $("modalBody").innerHTML = `
      <div class="group-info-section">
        <div class="group-profile-card group-profile-like-user">
          <div class="group-profile-top">
            <div class="group-info-avatar-circle group-profile-avatar" id="groupInfoAvatarTap" title="View group photo">
              <img id="groupInfoAvatarImg" alt="Group photo" hidden>
              <span id="groupInfoAvatarFb" class="avatar-fallback">${EMPTY_GROUP_SVG}</span>
            </div>
            <div class="group-profile-meta">
              <h3 class="group-profile-name">${escapeHtmlText(grp.name || "Group")}</h3>
              <span class="group-profile-badge">${getAppLang() === "id" ? "GRUP" : "GROUP"}</span>
            </div>
          </div>

          <p class="group-profile-bio">${escapeHtmlText(grp.description || (isAdmin ? (getAppLang() === "id" ? "Tambahkan deskripsi grup agar anggota tahu topik obrolan ini." : "Add a group description so members know what this chat is about.") : (getAppLang() === "id" ? "Belum ada deskripsi." : "No description yet.")))}</p>

          <div class="group-rules-chips group-rules-inline">
            <span class="group-rule-chip is-limit">
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              <span>${getAppLang() === "id" ? "Maks" : "Max"} ${Number(grp.maxMembers) || 250}</span>
            </span>
            <span class="group-rule-chip${Number(grp.slowModeSeconds) > 0 ? " is-slow" : ""}">
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
              <span>${getAppLang() === "id" ? "Mode lambat" : "Slow mode"}: ${Number(grp.slowModeSeconds) > 0 ? (Number(grp.slowModeSeconds) >= 60 ? `${Number(grp.slowModeSeconds) / 60}m` : `${Number(grp.slowModeSeconds)}s`) : (getAppLang() === "id" ? "Mati" : "Off")}</span>
            </span>
            ${grp.isMuted ? `
              <span class="group-rule-chip is-muted">
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
                <span>${getAppLang() === "id" ? "Dibisukan" : "Muted"}</span>
              </span>
            ` : ""}
          </div>

          <div class="group-profile-stats">
            <div class="group-profile-stat">
              <strong>${members.length} <span class="group-stat-cap">/ ${Number(grp.maxMembers) || 250}</span></strong>
              <span>${t("grp_members")}</span>
            </div>
            <div class="group-profile-stat-div"></div>
            <div class="group-profile-stat">
              <strong>${1 + modCount}</strong>
              <span>${t("grp_staff")}</span>
            </div>
            <div class="group-profile-stat-div"></div>
            <div class="group-profile-stat">
              <strong>${isAdmin ? "Admin" : (isModerator ? "Moderator" : "Member")}</strong>
              <span>${t("grp_your_role")}</span>
            </div>
          </div>

          ${canEditGroup ? `
            <button id="openEditGroupBtn" type="button" class="group-profile-edit-full-btn" aria-label="Edit Group">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
              <span>${t("grp_edit")}</span>
            </button>
          ` : ""}
        </div>

        ${isAdmin || (isModerator && allowModEditInfo) ? `
          <div class="group-members-card group-mod-perm-card">
            ${isAdmin ? `
              <label class="group-mod-perm-row is-mod-perm-featured" for="toggleModEditInfo">
                <div class="group-mod-perm-featured-left">
                  <span class="group-mod-perm-shield" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  </span>
                  <div class="group-mod-perm-text">
                    <strong>${t("grp_mod_perms")}</strong>
                    <span>${t("grp_mod_perms_desc")}</span>
                  </div>
                </div>
                <span class="group-pill-switch">
                  <input id="toggleModEditInfo" type="checkbox" ${allowModEditInfo ? "checked" : ""}>
                  <span class="group-pill-slider"></span>
                </span>
              </label>
              <div style="border-top: 1px solid rgba(99, 102, 241, 0.16);"></div>
            ` : ""}
            <label class="group-mod-perm-row" for="toggleGroupMuted">
              <div class="group-mod-perm-text">
                <strong>${t("grp_mute")}</strong>
                <span>${t("grp_mute_desc")}</span>
              </div>
              <input id="toggleGroupMuted" type="checkbox" class="group-mod-perm-toggle" ${grp.isMuted ? "checked" : ""}>
            </label>
            <div style="border-top: 1px solid rgba(15, 23, 42, 0.06);"></div>
            <div class="group-mod-perm-row">
              <div class="group-mod-perm-text">
                <strong>${t("grp_max_members")}</strong>
                <span>${t("grp_max_members_desc")}</span>
              </div>
              <select id="groupMaxMembersSelect" class="group-limit-select" aria-label="Max members">
                ${[25, 50, 100, 250, 500].map((n) => `<option value="${n}" ${(Number(grp.maxMembers) || 250) === n ? "selected" : ""}>${n}</option>`).join("")}
              </select>
            </div>
            <div style="border-top: 1px solid rgba(15, 23, 42, 0.06);"></div>
            <div class="group-mod-perm-row">
              <div class="group-mod-perm-text">
                <strong>${t("grp_slow_mode")}</strong>
                <span>${t("grp_slow_mode_desc")}</span>
              </div>
              <select id="groupSlowModeSelect" class="group-limit-select" aria-label="Slow mode">
                ${[[0, getAppLang() === "id" ? "Mati" : "Off"], [5, "5s"], [15, "15s"], [30, "30s"], [60, "1m"], [300, "5m"]].map(([val, lbl]) => `<option value="${val}" ${(Number(grp.slowModeSeconds) || 0) === val ? "selected" : ""}>${lbl}</option>`).join("")}
              </select>
            </div>
            <div style="border-top: 1px solid rgba(15, 23, 42, 0.06);"></div>
            <div class="group-mod-perm-row">
              <label class="group-mod-perm-text" for="toggleGroupBlockedFilter" style="cursor:pointer;">
                <strong>${t("grp_blocked_words")}</strong>
                <span>${t("grp_blocked_words_desc")}</span>
              </label>
              <div class="group-blocked-actions">
                <button id="openGroupBlockedWordsBtn" type="button" class="group-blocked-edit-btn" ${(Array.isArray(grp.blockedWords) && grp.blockedWords.length > 0) ? "" : "hidden"}>${getAppLang() === "id" ? "Edit" : "Edit"}</button>
                <input id="toggleGroupBlockedFilter" type="checkbox" class="group-mod-perm-toggle" ${(Array.isArray(grp.blockedWords) && grp.blockedWords.length > 0) ? "checked" : ""}>
              </div>
            </div>
          </div>
        ` : ""}

        ${(isAdmin || isModerator) && Array.isArray(grp.rejoinRequests) && grp.rejoinRequests.length > 0 ? `
          <div class="group-members-head">
            <label class="auth-label">${getAppLang() === "id" ? "Permintaan Gabung & Gabung Ulang" : "Join & Rejoin Requests"} (${grp.rejoinRequests.length})</label>
          </div>
          <div class="group-members-card">
            ${grp.rejoinRequests.map((req, idx) => `
              <div class="group-info-member-row">
                <div class="group-member-left">
                  <div class="avatar-preview-circle small">
                    <img id="gmRejoinImg_${idx}" alt="Requester photo" hidden>
                    <span id="gmRejoinFb_${idx}" class="avatar-fallback"><svg class="avatar-empty-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg></span>
                  </div>
                  <div class="group-kick-req-meta">
                    <strong>${escapeHtmlText((req.display_name || "").trim() || "Stranger")}</strong>
                    <small class="group-req-origin${req.requestType === "mod_add" ? " is-mod-add" : " is-rejoin"}">${req.requestType === "mod_add"
                      ? `Added by ${escapeHtmlText((req.addedByName || "").trim() || "Moderator")} · Needs approval`
                      : "Previously removed · Rejoin request"}</small>
                  </div>
                </div>
                ${isAdmin ? `
                  <div class="rejoin-req-actions">
                    <button type="button" class="rejoin-accept-btn" data-rejoin-accept="${escapeHtmlAttr(req.id)}" aria-label="Accept" title="Accept"><svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg></button>
                    <button type="button" class="rejoin-decline-btn" data-rejoin-decline="${escapeHtmlAttr(req.id)}" aria-label="Decline" title="Decline"><svg viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
                  </div>
                ` : '<span class="group-pending-pill">${getAppLang() === "id" ? "Menunggu" : "Pending"}</span>'}
              </div>
            `).join("")}
          </div>
        ` : ""}

        ${(isAdmin || isModerator) && (!grp.myStatus || grp.myStatus === "active") && addableFriends.length > 0 ? `
          <div class="group-members-card group-action-card-wrap">
            <button id="openAddMembersBtn" type="button" class="group-action-row-btn">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="17" y1="11" x2="23" y2="11"/></svg>
              <span>${getAppLang() === "id" ? "Tambah teman" : "Add friends"}</span>
            </button>
          </div>
        ` : ""}

        ${(isAdmin || isModerator) && kickRequests.length > 0 ? `
          <div class="group-members-head">
            <label class="auth-label">Kick Requests (${kickRequests.length})</label>
          </div>
          <div class="group-members-card">
            ${kickRequests.map((kr, idx) => `
              <div class="group-kick-req-item">
                <div class="group-kick-req-top">
                  <div class="group-member-left">
                    <div class="avatar-preview-circle small">
                      <img id="gmKickImg_${idx}" alt="Target photo" hidden>
                      <span id="gmKickFb_${idx}" class="avatar-fallback"><svg class="avatar-empty-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg></span>
                    </div>
                    <div class="group-kick-req-meta">
                      <strong>${escapeHtmlText((kr.targetName || "").trim() || "Stranger")}</strong>
                      <small>Requested by ${escapeHtmlText((kr.requestedByName || "").trim() || "Moderator")}</small>
                    </div>
                  </div>
                  ${isAdmin ? `
                    <div class="rejoin-req-actions">
                      <button type="button" class="rejoin-accept-btn" data-kick-approve="${escapeHtmlAttr(kr.id)}" aria-label="Approve kick" title="Approve & Kick"><svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg></button>
                      <button type="button" class="rejoin-decline-btn" data-kick-decline="${escapeHtmlAttr(kr.id)}" aria-label="Decline kick" title="Decline"><svg viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
                    </div>
                  ` : '<span class="group-pending-pill">${getAppLang() === "id" ? "Menunggu" : "Pending"}</span>'}
                </div>
                <div class="group-kick-req-reason">“${escapeHtmlText(kr.reason || "")}”</div>
              </div>
            `).join("")}
          </div>
        ` : ""}

        <div class="group-members-head">
          <label class="auth-label">${t("grp_members")} (${members.length})</label>
        </div>
        <div class="group-members-card">
          ${members.map((m, idx) => `
            <div class="group-info-member-row${m.id !== currentProfile.id ? " is-clickable-member" : ""}"${m.id !== currentProfile.id ? ` data-view-member="${escapeHtmlAttr(m.id)}" data-member-name="${escapeHtmlAttr((m.display_name || "").trim() || "Stranger")}" data-member-avatar="${escapeHtmlAttr(m.avatar_url || "")}"` : ""}>
              <div class="group-member-left">
                <div class="avatar-preview-circle small">
                  <img id="gmInfoImg_${idx}" alt="Member photo" hidden>
                  <span id="gmInfoFb_${idx}" class="avatar-fallback"><svg class="avatar-empty-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg></span>
                </div>
                <strong>${escapeHtmlText((m.display_name || "").trim() || "Stranger")}${m.id === currentProfile.id ? ` (${t("common_you")})` : ""}</strong>
              </div>
              <div class="group-member-actions">
                ${m.id === grp.createdBy
                  ? '<span class="group-admin-pill">Admin</span>'
                  : (m.role === "moderator" ? '<span class="group-mod-pill">Moderator</span>' : "")}
                ${isAdmin && m.id !== grp.createdBy ? `
                  <button type="button" class="row-more-btn group-member-more-btn" data-member-menu="${escapeHtmlAttr(m.id)}" aria-label="${getAppLang() === 'id' ? 'Opsi anggota' : 'Member options'}" title="Options">${THREE_DOTS_SVG}</button>
                  <button type="button" class="group-role-toggle-btn${m.role === "moderator" ? " is-mod" : ""}" data-toggle-role="${escapeHtmlAttr(m.id)}" data-current-role="${m.role === "moderator" ? "moderator" : "member"}" hidden></button>
                  <button type="button" class="group-remove-member-btn" data-remove-member="${escapeHtmlAttr(m.id)}" hidden></button>
                ` : ""}
                ${isModerator && m.id !== grp.createdBy && m.id !== currentProfile.id && m.role !== "moderator" ? `
                  <button type="button" class="row-more-btn group-member-more-btn" data-member-menu="${escapeHtmlAttr(m.id)}" aria-label="${getAppLang() === 'id' ? 'Opsi anggota' : 'Member options'}" title="Options">${THREE_DOTS_SVG}</button>
                  <button type="button" class="group-remove-member-btn" data-request-kick="${escapeHtmlAttr(m.id)}" data-request-kick-name="${escapeHtmlAttr((m.display_name || "").trim() || "this member")}" hidden></button>
                ` : ""}
              </div>
            </div>
          `).join("")}
        </div>

        ${(!grp.myStatus || grp.myStatus === "active") ? `
          <div class="group-members-card group-action-card-wrap is-bottom">
            <button id="groupInfoLeaveBtn" type="button" class="group-action-row-btn is-danger">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              <span>${t("grp_leave")}</span>
            </button>
          </div>
        ` : ""}

        <div id="groupInfoStatus" class="status auth-status"></div>
      </div>
    `;

    renderAvatarElement($("groupInfoAvatarImg"), $("groupInfoAvatarFb"), grp.avatar_url);
    members.forEach((m, idx) => {
      renderAvatarElement($(`gmInfoImg_${idx}`), $(`gmInfoFb_${idx}`), m.avatar_url);
    });
    (grp.rejoinRequests || []).forEach((req, idx) => {
      renderAvatarElement($(`gmRejoinImg_${idx}`), $(`gmRejoinFb_${idx}`), req.avatar_url);
    });
    kickRequests.forEach((kr, idx) => {
      renderAvatarElement($(`gmKickImg_${idx}`), $(`gmKickFb_${idx}`), kr.targetAvatar);
    });

    document.querySelectorAll("[data-rejoin-accept], [data-rejoin-decline]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const acceptId = btn.getAttribute("data-rejoin-accept");
        const declineId = btn.getAttribute("data-rejoin-decline");
        const targetId = acceptId || declineId;
        const decision = acceptId ? "accept" : "decline";
        if (!targetId) return;
        btn.disabled = true;
        try {
          const r = await callFriendsApi("respond_rejoin_request", { groupId, targetId, decision });
          if (!r?.success) throw new Error(r?.error || (getAppLang() === "id" ? "Gagal merespons." : "Failed to respond."));
          if (decision === "accept") {
            sendUserInboxPing([targetId], {
              mode: "group_event",
              eventType: "rejoin_accepted",
              chatId: groupId,
              groupName: grp.name || "Group",
              senderId: currentProfile.id,
              title: getAppLang() === "id" ? "Permintaan Gabung Diterima" : "Rejoin Request Accepted",
              preview: getAppLang() === "id" ? `Kamu kembali masuk ke ${grp.name || "Grup"}` : `You are back in ${grp.name || "Group"}`
            });
          }
          refreshFriendsOverview();
          openGroupInfoModal({ silent: true });
        } catch (err) {
          setGroupInfoBusy(false);
          if ($("groupInfoStatus")) $("groupInfoStatus").textContent = err.message || (getAppLang() === "id" ? "Gagal merespons." : "Failed to respond.");
          btn.disabled = false;
        }
      });
    });

    $("openEditGroupBtn")?.addEventListener("click", () => {
      modalReturnHandler = () => openGroupInfoModal();
      openEditGroupModal(grp, members);
    });
    $("groupInfoAvatarTap")?.addEventListener("click", () => {
      if (grp.avatar_url) {
        openPhotoViewer(grp.avatar_url);
      }
    });

    document.querySelectorAll(".group-info-member-row[data-view-member]").forEach((row) => {
      row.addEventListener("click", (ev) => {
        if (ev.target.closest("[data-remove-member], [data-toggle-role], [data-request-kick], [data-member-menu], .row-more-btn")) return;
        const memberId = row.getAttribute("data-view-member");
        const memberName = row.getAttribute("data-member-name") || "Stranger";
        const memberAvatar = row.getAttribute("data-member-avatar") || null;
        if (!memberId) return;
        modalReturnHandler = () => openGroupInfoModal({ silent: true });
        openUserMiniProfile(memberId, memberName, memberAvatar);
      });
    });

    document.querySelectorAll("[data-member-menu]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const row = btn.closest(".group-info-member-row");
        if (!row) return;
        const roleBtn = row.querySelector("[data-toggle-role]");
        const removeBtn = row.querySelector("[data-remove-member]");
        const kickReqBtn = row.querySelector("[data-request-kick]");
        const items = [];
        if (roleBtn) {
          const isModNow = roleBtn.getAttribute("data-current-role") === "moderator";
          items.push({
            label: isModNow ? (getAppLang() === "id" ? "Hapus Moderator" : "Remove Moderator") : (getAppLang() === "id" ? "Jadikan Moderator" : "Make Moderator"),
            icon: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
            onClick: () => roleBtn.click()
          });
        }
        if (removeBtn) {
          items.push({
            label: getAppLang() === "id" ? "Keluarkan anggota" : "Remove member",
            danger: true,
            icon: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="17" y1="11" x2="23" y2="11"/></svg>`,
            onClick: () => removeBtn.click()
          });
        }
        if (kickReqBtn) {
          items.push({
            label: getAppLang() === "id" ? "Ajukan keluarkan" : "Request removal",
            danger: true,
            icon: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="17" y1="11" x2="23" y2="11"/></svg>`,
            onClick: () => kickReqBtn.click()
          });
        }
        openRowActionMenu(btn, items);
      });
    });

    const openGroupBlockedWordsPage = () => {
      const isId = getAppLang() === "id";
      const overlay = $("appModal");
      const titleEl = $("modalTitle");
      const bodyEl = $("modalBody");
      const actionsEl = $("modalActions");
      if (!overlay || !bodyEl) return;

      pushBackSentinel("settingsSubpage");
      window._settingsSubpageBackHandler = () => {
        window._settingsSubpageBackHandler = null;
        syncModalHeaderBackBtn(null);
        openGroupInfoModal();
      };
      syncModalHeaderBackBtn(null);
      modalReturnHandler = () => {
        syncPopBackSentinel("settingsSubpage");
        openGroupInfoModal();
      };

      if (titleEl) titleEl.textContent = t("grp_blocked_words");
      if (actionsEl) actionsEl.innerHTML = "";
      overlay.classList.add("is-fullpage");
      overlay.hidden = false;

      bodyEl.innerHTML = `
        <div class="group-blocked-page">
          <div class="group-blocked-page-card">
            <p class="group-blocked-page-desc">${escapeHtmlText(t("grp_blocked_words_desc"))}</p>
            <div class="group-blocked-input-row">
              <input id="groupBlockedWordInput" type="text" class="group-blocked-input" placeholder="${t("grp_blocked_words_ph")}" maxlength="120" autocomplete="off">
              <button id="groupBlockedWordAddBtn" type="button" class="group-blocked-add-btn">${t("grp_blocked_words_add")}</button>
            </div>
            <div id="groupBlockedStatus" class="group-blocked-status" aria-live="polite"></div>
          </div>
          <div class="group-blocked-page-card">
            <div class="group-blocked-page-list-head">
              <span>${isId ? "Daftar kata terlarang" : "Blocked words list"}</span>
              <span id="groupBlockedPageCount">0</span>
            </div>
            <div id="groupBlockedWordsChips" class="group-blocked-chips"></div>
          </div>
        </div>
      `;

      const renderChips = () => {
        const chipsEl = $("groupBlockedWordsChips");
        const countEl = $("groupBlockedPageCount");
        const list = Array.isArray(grp.blockedWords) ? grp.blockedWords : [];
        if (countEl) countEl.textContent = String(list.length);
        if (!chipsEl) return;
        if (list.length === 0) {
          chipsEl.innerHTML = `<span class="group-blocked-empty">${escapeHtmlText(t("grp_blocked_words_empty"))}</span>`;
          return;
        }
        chipsEl.innerHTML = "";
        list.forEach((word) => {
          const chip = document.createElement("span");
          chip.className = "group-blocked-chip";
          const lbl = document.createElement("span");
          lbl.textContent = word;
          const del = document.createElement("button");
          del.type = "button";
          del.className = "group-blocked-chip-del";
          del.setAttribute("aria-label", `Remove ${word}`);
          del.textContent = "×";
          del.addEventListener("click", async () => {
            const next = (Array.isArray(grp.blockedWords) ? grp.blockedWords : []).filter((w) => w !== word);
            await saveWords(next);
          });
          chip.append(lbl, del);
          chipsEl.appendChild(chip);
        });
      };

      const setStatus = (msg, kind = "") => {
        const stEl = $("groupBlockedStatus");
        if (!stEl) return;
        stEl.textContent = msg || "";
        stEl.className = `group-blocked-status${kind ? ` is-${kind}` : ""}`;
      };

      const saveWords = async (nextWords) => {
        const addBtn = $("groupBlockedWordAddBtn");
        if (addBtn) addBtn.disabled = true;
        setStatus("", "");
        try {
          const r = await callFriendsApi("set_group_blocked_words", { groupId, blockedWords: nextWords });
          if (!r?.success) throw new Error(r?.error || (isId ? "Gagal menyimpan filter kata." : "Failed to save blocked words."));
          grp.blockedWords = Array.isArray(r.blockedWords) ? r.blockedWords : [];
          if (activeGroupChat && activeGroupChat.id === groupId) {
            activeGroupChat.blockedWords = grp.blockedWords;
          }
          const cachedGrp = (friendsOverviewCache?.groups || []).find((x) => x.id === groupId);
          if (cachedGrp) cachedGrp.blockedWords = grp.blockedWords;
          renderChips();
          setStatus("", "");
        } catch (err) {
          setStatus(err?.message || (isId ? "Gagal menyimpan filter kata." : "Failed to save blocked words."), "err");
        } finally {
          if (addBtn) addBtn.disabled = false;
        }
      };

      const addFromInput = async () => {
        const inp = $("groupBlockedWordInput");
        const raw = String(inp?.value || "").trim();
        if (!raw) return;
        const incoming = raw.split(",").map((w) => w.trim().toLowerCase()).filter(Boolean);
        if (incoming.length === 0) return;
        const cur = Array.isArray(grp.blockedWords) ? [...grp.blockedWords] : [];
        const seen = new Set(cur.map((w) => String(w || "").toLowerCase()));
        let changed = false;
        for (const w of incoming) {
          const clean = w.slice(0, 40);
          if (clean && !seen.has(clean)) {
            seen.add(clean);
            cur.push(clean);
            changed = true;
          }
        }
        if (inp) inp.value = "";
        if (changed) await saveWords(cur);
      };

      renderChips();
      $("groupBlockedWordAddBtn")?.addEventListener("click", addFromInput);
      $("groupBlockedWordInput")?.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") {
          ev.preventDefault();
          addFromInput();
        }
      });
    };

    $("openGroupBlockedWordsBtn")?.addEventListener("click", openGroupBlockedWordsPage);
    $("toggleGroupBlockedFilter")?.addEventListener("change", async (ev) => {
      const checked = Boolean(ev.target?.checked);
      const editBtn = $("openGroupBlockedWordsBtn");
      if (checked) {
        if (editBtn) editBtn.hidden = false;
        const hasWords = Array.isArray(grp.blockedWords) && grp.blockedWords.length > 0;
        if (!hasWords) {
          openGroupBlockedWordsPage();
        }
      } else {
        if (editBtn) editBtn.hidden = true;
        if (Array.isArray(grp.blockedWords) && grp.blockedWords.length > 0) {
          try {
            const r = await callFriendsApi("set_group_blocked_words", { groupId, blockedWords: [] });
            if (!r?.success) throw new Error(r?.error || "Failed");
            grp.blockedWords = [];
            if (activeGroupChat && activeGroupChat.id === groupId) {
              activeGroupChat.blockedWords = [];
            }
            const cachedGrp = (friendsOverviewCache?.groups || []).find((x) => x.id === groupId);
            if (cachedGrp) cachedGrp.blockedWords = [];
          } catch (err) {
            if (ev.target) ev.target.checked = true;
            if (editBtn) editBtn.hidden = false;
            setChatNotice(err?.message || (getAppLang() === "id" ? "Gagal mematikan filter kata." : "Failed to disable word filter."), 3200);
          }
        }
      }
    });

    $("openAddMembersBtn")?.addEventListener("click", () => {
      modalReturnHandler = () => openGroupInfoModal();
      openAddGroupMembersModal(grp, addableFriends);
    });

    const saveGroupLimits = async (el) => {
      const maxSel = $("groupMaxMembersSelect");
      const slowSel = $("groupSlowModeSelect");
      const prevMax = Number(grp.maxMembers) || 250;
      const prevSlow = Number(grp.slowModeSeconds) || 0;
      const maxMembers = Number(maxSel?.value || 250);
      const slowModeSeconds = Number(slowSel?.value || 0);
      if (el) el.disabled = true;
      try {
        const r = await callFriendsApi("set_group_limits", { groupId, maxMembers, slowModeSeconds });
        if (!r?.success) throw new Error(r?.error || (getAppLang() === "id" ? "Gagal memperbarui batas grup." : "Failed to update group limits."));
        grp.maxMembers = r.maxMembers;
        grp.slowModeSeconds = r.slowModeSeconds;
        if (activeGroupChat && activeGroupChat.id === groupId) {
          activeGroupChat.maxMembers = r.maxMembers;
          activeGroupChat.slowModeSeconds = r.slowModeSeconds;
        }
        const cachedGrp = (friendsOverviewCache?.groups || []).find((x) => x.id === groupId);
        if (cachedGrp) {
          cachedGrp.maxMembers = r.maxMembers;
          cachedGrp.slowModeSeconds = r.slowModeSeconds;
        }
        const msgPreview = r.systemMessage || (getAppLang() === "id" ? `Grup diperbarui · Maks ${r.maxMembers} · Mode lambat ${r.slowModeSeconds ? (r.slowModeSeconds >= 60 ? `${r.slowModeSeconds / 60}m` : `${r.slowModeSeconds}s`) : "Mati"}` : `Group updated · Max ${r.maxMembers} · Slow mode ${r.slowModeSeconds ? (r.slowModeSeconds >= 60 ? `${r.slowModeSeconds / 60}m` : `${r.slowModeSeconds}s`) : "Off"}`);
        const otherIds = members.map((m) => m.id).filter((id) => id && id !== currentProfile.id);
        if (otherIds.length > 0 && r.systemMessage) {
          sendUserInboxPing(otherIds, {
            mode: "group_event",
            eventType: "limits_changed",
            chatId: groupId,
            groupName: grp.name || "Group",
            senderId: currentProfile.id,
            title: grp.name || "Group",
            preview: r.systemMessage
          });
        }
        setChatNotice(msgPreview, 3000);
        await refreshFriendsOverview();
        if (activeChatMode === "group" && activeGroupChat?.id === groupId) {
          loadGroupMessages();
        }
      } catch (err) {
        if (maxSel) maxSel.value = String(prevMax);
        if (slowSel) slowSel.value = String(prevSlow);
        setChatNotice(err.message || (getAppLang() === "id" ? "Gagal memperbarui batas grup." : "Failed to update group limits."), 4000);
      } finally {
        if (el) el.disabled = false;
      }
    };
    $("groupMaxMembersSelect")?.addEventListener("change", (ev) => saveGroupLimits(ev.target));
    $("groupSlowModeSelect")?.addEventListener("change", (ev) => saveGroupLimits(ev.target));

    $("toggleGroupMuted")?.addEventListener("change", async (ev) => {
      const toggle = ev.target;
      const isMuted = Boolean(toggle.checked);
      toggle.disabled = true;
      try {
        const r = await callFriendsApi("set_group_muted", { groupId, isMuted });
        if (!r?.success) throw new Error(r?.error || (getAppLang() === "id" ? "Gagal memperbarui pengaturan bisu." : "Failed to update mute setting."));
        grp.isMuted = isMuted;
        if (activeGroupChat && activeGroupChat.id === groupId) {
          activeGroupChat.isMuted = isMuted;
          syncGroupMembershipBar(activeGroupChat.myStatus || "active");
        }
        const otherIds = members.map((m) => m.id).filter((id) => id && id !== currentProfile.id);
        if (otherIds.length > 0) {
          sendUserInboxPing(otherIds, {
            mode: "group_event",
            eventType: "muted_changed",
            isMuted,
            chatId: groupId,
            groupName: grp.name || "Group",
            senderId: currentProfile.id,
            title: grp.name || "Group",
            preview: isMuted
              ? `${currentProfile.display_name || "Admin"} muted the group`
              : `${currentProfile.display_name || "Admin"} unmuted the group`
          });
        }
        refreshFriendsOverview();
        if (activeChatMode === "group" && activeGroupChat?.id === groupId) {
          loadGroupMessages();
        }
        if ($("groupInfoStatus")) $("groupInfoStatus").textContent = isMuted ? (getAppLang() === "id" ? "Grup dibisukan (khusus Admin & Moderator)." : "Group muted (Admin & Moderators only).") : (getAppLang() === "id" ? "Suara grup diaktifkan." : "Group unmuted.");
      } catch (err) {
        toggle.checked = !isMuted;
        if ($("groupInfoStatus")) $("groupInfoStatus").textContent = err.message || (getAppLang() === "id" ? "Gagal memperbarui pengaturan bisu." : "Failed to update mute setting.");
      } finally {
        toggle.disabled = false;
      }
    });

    $("toggleModEditInfo")?.addEventListener("change", async (ev) => {
      const toggle = ev.target;
      const allow = Boolean(toggle.checked);
      toggle.disabled = true;
      try {
        const r = await callFriendsApi("set_group_mod_edit_permission", { groupId, allow });
        if (!r?.success) throw new Error(r?.error || (getAppLang() === "id" ? "Gagal memperbarui izin." : "Failed to update permission."));
        grp.allowModEditInfo = allow;
        if ($("groupInfoStatus")) $("groupInfoStatus").textContent = allow ? t("grp_mods_can_edit") : t("grp_only_admin_edit");
      } catch (err) {
        toggle.checked = !allow;
        if ($("groupInfoStatus")) $("groupInfoStatus").textContent = err.message || (getAppLang() === "id" ? "Gagal memperbarui izin." : "Failed to update permission.");
      } finally {
        toggle.disabled = false;
      }
    });

    document.querySelectorAll("[data-toggle-role]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const targetId = btn.getAttribute("data-toggle-role");
        const curRole = btn.getAttribute("data-current-role") || "member";
        const nextRole = curRole === "moderator" ? "member" : "moderator";
        const targetMem = members.find((m) => m.id === targetId);
        const targetName = (targetMem?.display_name || "").trim() || "this member";
        const confirmed = await showGroupActionConfirm(
          nextRole === "moderator" ? "Make Moderator" : "Remove Moderator",
          nextRole === "moderator"
            ? `Promote <strong>${escapeHtmlText(targetName)}</strong> to <strong>Moderator</strong>? They can submit kick requests for your approval.`
            : `Change <strong>${escapeHtmlText(targetName)}</strong> back to a regular <strong>${getAppLang() === "id" ? "Anggota" : "Member"}</strong>?`,
          nextRole === "moderator" ? "Make Moderator" : "Confirm",
          "primary"
        );
        if (!confirmed) return;
        try {
          $("appModal").classList.add("is-fullpage");
          setGroupInfoBusy(true, "Updating role...");
          const r = await callFriendsApi("set_group_member_role", { groupId, targetId, role: nextRole });
          if (!r?.success) throw new Error(r?.error || (getAppLang() === "id" ? "Gagal memperbarui peran." : "Failed to update role."));
          const otherMemberIds = members.map((m) => m.id).filter((id) => id && id !== currentProfile.id);
          const roleEventText = nextRole === "moderator"
            ? `${currentProfile.display_name || "Admin"} promoted ${targetName} to Moderator`
            : `${currentProfile.display_name || "Admin"} changed ${targetName} to Member`;
          if (otherMemberIds.length > 0) {
            sendUserInboxPing(otherMemberIds, {
              mode: "group_event",
              eventType: nextRole === "moderator" ? "promoted_mod" : "demoted_mod",
              chatId: groupId,
              groupName: grp.name || "Group",
              senderId: currentProfile.id,
              title: grp.name || "Group",
              preview: roleEventText
            });
          }
          refreshFriendsOverview();
          await openGroupInfoModal({ silent: true });
        } catch (err) {
          setGroupInfoBusy(false);
          if ($("groupInfoStatus")) $("groupInfoStatus").textContent = err.message || (getAppLang() === "id" ? "Gagal memperbarui peran." : "Failed to update role.");
          openGroupInfoModal({ silent: true });
        }
      });
    });

    document.querySelectorAll("[data-request-kick]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const targetId = btn.getAttribute("data-request-kick");
        const targetName = btn.getAttribute("data-request-kick-name") || "this member";
        if (!targetId) return;
        modalReturnHandler = () => openGroupInfoModal();
        $("modalTitle").textContent = (getAppLang() === "id" ? "Ajukan Keluarkan" : "Request Kick");
        $("modalBody").innerHTML = `
          <div class="group-kick-form">
            <p class="group-kick-form-desc">${getAppLang() === "id" ? "Ajukan permintaan ke Admin untuk mengeluarkan " : "Submit a request to the Admin to remove "}<strong>${escapeHtmlText(targetName)}</strong>.</p>
            <label class="auth-label" for="kickReasonInput">${getAppLang() === "id" ? "Alasan (wajib)" : "Reason (required)"}</label>
            <textarea id="kickReasonInput" class="group-kick-reason-input" maxlength="200" rows="3" placeholder="Explain why this member should be removed..."></textarea>
            <div id="kickRequestError" class="status auth-status"></div>
          </div>
        `;
        $("modalActions").innerHTML = "";
        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "modal-action-btn";
        cancelBtn.textContent = getAppLang() === "id" ? "Batal" : "Cancel";
        cancelBtn.addEventListener("click", () => {
          modalReturnHandler = null;
          openGroupInfoModal({ silent: true });
        });
        const submitBtn = document.createElement("button");
        submitBtn.type = "button";
        submitBtn.className = "modal-action-btn danger";
        submitBtn.textContent = (getAppLang() === "id" ? "Kirim Permintaan" : "Send Request");
        submitBtn.addEventListener("click", async () => {
          const reason = ($("kickReasonInput")?.value || "").trim();
          if (!reason) {
            if ($("kickRequestError")) $("kickRequestError").textContent = (getAppLang() === "id" ? "Tulis alasan sebelum mengirim." : "Please type a reason before sending.");
            return;
          }
          submitBtn.disabled = true;
          try {
            const r = await callFriendsApi("request_kick_member", { groupId, targetId, reason });
            if (!r?.success) throw new Error(r?.error || (getAppLang() === "id" ? "Gagal mengirim permintaan keluarkan." : "Failed to send kick request."));
            if (grp.createdBy) {
              sendUserInboxPing([grp.createdBy], {
                mode: "group_event",
                eventType: "kick_request",
                chatId: groupId,
                groupName: grp.name || "Group",
                senderId: currentProfile.id,
                title: `Kick Request · ${grp.name || "Group"}`,
                preview: getAppLang() === "id" ? `${currentProfile.display_name || "Moderator"} meminta mengeluarkan ${targetName}: "${reason}"` : `${currentProfile.display_name || "Moderator"} asked to remove ${targetName}: "${reason}"`
              });
            }
            modalReturnHandler = null;
            openGroupInfoModal({ silent: true });
          } catch (err) {
            if ($("kickRequestError")) $("kickRequestError").textContent = err.message || (getAppLang() === "id" ? "Gagal mengirim permintaan keluarkan." : "Failed to send kick request.");
            submitBtn.disabled = false;
          }
        });
        $("modalActions").append(cancelBtn, submitBtn);
        $("appModal").hidden = false;
      });
    });

    document.querySelectorAll("[data-kick-approve], [data-kick-decline]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const approveId = btn.getAttribute("data-kick-approve");
        const declineId = btn.getAttribute("data-kick-decline");
        const requestId = approveId || declineId;
        const decision = approveId ? "approve" : "decline";
        if (!requestId) return;
        btn.disabled = true;
        try {
          const r = await callFriendsApi("respond_kick_request", { groupId, requestId, decision });
          if (!r?.success) throw new Error(r?.error || (getAppLang() === "id" ? "Gagal memproses permintaan keluarkan." : "Failed to process kick request."));
          if (decision === "approve" && r.targetId) {
            const targetMemInfo = members.find((m) => m.id === r.targetId);
            const targetMemName = (targetMemInfo?.display_name || "").trim() || "a member";
            sendUserInboxPing([r.targetId], {
              mode: "group_event",
              eventType: "kicked",
              chatId: groupId,
              groupName: grp.name || "Group",
              senderId: currentProfile.id,
              title: getAppLang() === "id" ? "Dikeluarkan dari Grup" : "Removed from Group",
              preview: getAppLang() === "id" ? `Kamu dikeluarkan dari ${grp.name || "Grup"}` : `You were removed from ${grp.name || "Group"}`
            });
            const remainingIds = members.map((m) => m.id).filter((id) => id && id !== currentProfile.id && id !== r.targetId);
            if (remainingIds.length > 0) {
              sendUserInboxPing(remainingIds, {
                mode: "group_event",
                eventType: "member_removed",
                chatId: groupId,
                groupName: grp.name || "Group",
                senderId: currentProfile.id,
                title: grp.name || "Group",
                preview: getAppLang() === "id" ? `${currentProfile.display_name || "Admin"} menyetujui permintaan mengeluarkan ${targetMemName}` : `${currentProfile.display_name || "Admin"} approved request to remove ${targetMemName}`
              });
            }
            refreshFriendsOverview();
          }
          openGroupInfoModal({ silent: true });
        } catch (err) {
          if ($("groupInfoStatus")) $("groupInfoStatus").textContent = err.message || (getAppLang() === "id" ? "Gagal memproses permintaan keluarkan." : "Failed to process kick request.");
          btn.disabled = false;
        }
      });
    });
    $("groupInfoLeaveBtn")?.addEventListener("click", () => {
      closeModal(false);
      leaveActiveGroup();
    });

    if (isSilent && modalBodyEl && prevScrollTop > 0) {
      modalBodyEl.scrollTop = prevScrollTop;
    }
    setGroupInfoBusy(false);
    startGroupInfoLivePoll(groupId);

    document.querySelectorAll("[data-remove-member]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const targetId = btn.getAttribute("data-remove-member");
        if (!targetId) return;
        const targetMem = members.find((m) => m.id === targetId);
        const targetName = (targetMem?.display_name || "").trim() || "this member";
        const confirmed = await showGroupActionConfirm(
          "Remove Member",
          `Remove <strong>${escapeHtmlText(targetName)}</strong> from <strong>${escapeHtmlText(grp.name || "this group")}</strong>?`,
          "Remove",
          "danger"
        );
        if (!confirmed) return;
        btn.disabled = true;
        try {
          $("appModal").classList.add("is-fullpage");
          setGroupInfoBusy(true, "Removing member...");
          const r = await callFriendsApi("remove_group_member", { groupId, targetId });
          if (!r?.success) throw new Error(r?.error || (getAppLang() === "id" ? "Gagal mengeluarkan anggota." : "Failed to remove member."));
          sendUserInboxPing([targetId], {
            mode: "group_event",
            eventType: "kicked",
            chatId: groupId,
            groupName: grp.name || "Group",
            senderId: currentProfile.id,
            title: getAppLang() === "id" ? "Dikeluarkan dari Grup" : "Removed from Group",
            preview: getAppLang() === "id" ? `Kamu dikeluarkan dari ${grp.name || "Grup"}` : `You were removed from ${grp.name || "Group"}`
          });
          refreshFriendsOverview();
          await openGroupInfoModal({ silent: true });
        } catch (err) {
          setGroupInfoBusy(false);
          if ($("groupInfoStatus")) $("groupInfoStatus").textContent = err.message || (getAppLang() === "id" ? "Gagal mengeluarkan anggota." : "Failed to remove member.");
          btn.disabled = false;
        }
      });
    });
  } catch (err) {
    $("modalBody").innerHTML = `<p>${escapeHtmlText(err.message || (getAppLang() === "id" ? "Gagal memuat info grup." : "Failed to load group info."))}</p>`;
  }
}

async function leaveActiveGroup() {
  if (activeChatMode !== "group" || !activeGroupChat?.id) return;
  closeChatActionsMenu();
  const groupId = activeGroupChat.id;
  const confirmed = await showConfirmation(
    "Leave Group",
    `Leave "${activeGroupChat.name || "this group"}"?`,
    "Leave Group"
  );
  if (!confirmed) return;
  setChatNotice("Leaving group...", 0);
  try {
    const res = await callFriendsApi("leave_group", { groupId });
    if (!res?.success) throw new Error(res?.error || (getAppLang() === "id" ? "Gagal keluar dari grup." : "Failed to leave group."));
    deleteGroupRoomCaches(groupId);
    await refreshFriendsOverview();
    handleChatBackToHub();
    renderFriendsScreenList();
  } catch (err) {
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal keluar dari grup." : "Failed to leave group."), 4000);
  }
}


function isSupportedMediaSource(value, prefix) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith(prefix) ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("blob:")
  );
}

function extractInlineMediaDataUrl(content, prefix, jsonKey) {
  if (typeof content !== "string") return "";
  const trimmed = content.trim();
  if (!trimmed) return "";
  if (isSupportedMediaSource(trimmed, prefix)) return trimmed;
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object") {
        const candidates = [
          parsed[jsonKey],
          jsonKey === "videoData" ? parsed.videoUrl : parsed.photoUrl,
          parsed.url
        ];
        for (const candidate of candidates) {
          if (isSupportedMediaSource(candidate, prefix)) {
            return candidate.trim();
          }
        }
      }
    } catch {}
  }
  return "";
}

async function loadVideoIntoCard(message, viewBox, headerBtn) {
  const inlineVideoUrl = extractInlineMediaDataUrl(message?.content, "data:video/", "videoData");
  if (!message?.id || !viewBox || (!inlineVideoUrl && !conversationId)) return;

  const card = viewBox.closest(".video-message-card");
  const parentMessage = viewBox.closest(".message");
  const isOpened =
    Boolean(parentMessage && parentMessage.classList.contains("video-opened")) ||
    viewBox.querySelector("video") !== null;

  if (isOpened) {
    closeOpenedVideoCard(card, headerBtn);
    return;
  }

  if (headerBtn && headerBtn.disabled) return;

  if (headerBtn) {
    headerBtn.disabled = true;
  }
  viewBox.textContent = (getAppLang() === "id" ? "Membuka video..." : "Opening video...");

  try {
    let resolvedVideoUrl = inlineVideoUrl;
    if (!resolvedVideoUrl) {
      const currentConversation = conversationId;
      const result = await callFunction("open-video", {
        token,
        conversationId: currentConversation,
        messageId: message.id
      });

      if (conversationId !== currentConversation) return;

      if (!result.success || !result.videoUrl) {
        throw new Error(result.message || (getAppLang() === "id" ? "Tidak dapat memuat video." : "Unable to load video."));
      }
      resolvedVideoUrl = result.videoUrl;
    }
    const result = { videoUrl: resolvedVideoUrl };

    if (parentMessage) {
      parentMessage.classList.add("video-opened");
    }
    setMediaArrowState(card, true);

    viewBox.innerHTML = "";

    const playerWrap = document.createElement("div");
    playerWrap.className = "video-player-wrap";
    playerWrap.style.cssText =
      "position:relative;width:100%;border-radius:12px;overflow:hidden;";

    const videoEl = document.createElement("video");
    videoEl.className = "video-message-player";
    videoEl.src = result.videoUrl;
    videoEl.controls = true;
    lockVideoNoDownload(videoEl);
    videoEl.loop = true;
    videoEl.playsInline = true;
    videoEl.setAttribute("playsinline", "");
    videoEl.setAttribute("webkit-playsinline", "");
    videoEl.preload = "metadata";
    videoEl.muted = false;
    videoEl.defaultMuted = false;

    const openFullscreenVideo = () => {
      const currentSec =
        typeof videoEl.currentTime === "number" && Number.isFinite(videoEl.currentTime)
          ? videoEl.currentTime
          : 0;
      try {
        videoEl.pause();
      } catch {}
      openVideoViewer(result.videoUrl, currentSec);
    };

    const expandBtn = createExpandIconButton(
      "Buka video layar penuh",
      "Layar penuh",
      openFullscreenVideo
    );

    videoEl.addEventListener("dblclick", (event) => {
      event.stopPropagation();
      openFullscreenVideo();
    });

    videoEl.addEventListener("error", () => {
      viewBox.innerHTML = "";
      const errDiv = document.createElement("div");
      errDiv.className = "video-message-error";
      errDiv.textContent = (getAppLang() === "id" ? "Gagal memutar video." : "Failed to play video.");
      viewBox.appendChild(errDiv);
    });

    playerWrap.append(videoEl, expandBtn);
    viewBox.appendChild(playerWrap);
    if (headerBtn) {
      headerBtn.disabled = false;
    }
    scrollToBottom($("messages"));
  } catch (error) {
    closeOpenedVideoCard(card, headerBtn);
    setChatNotice(
      "Unable to open video: " + (error.message || (getAppLang() === "id" ? "Terjadi kesalahan." : "An error occurred.")),
      4500
    );
  }
}

function renderVideoMessageCard(message, onToggleMenu = null) {
  const card = document.createElement("div");
  card.className = "video-message-card";
  card.style.cssText = "width:100%;box-sizing:border-box;";

  const topRow = document.createElement("div");
  topRow.className = "media-card-top";
  topRow.style.cssText =
    "display:flex;align-items:center;gap:6px;width:100%;box-sizing:border-box;";

  const header = document.createElement("button");
  header.type = "button";
  header.className = "video-message-header photo-message-header";
  header.style.cssText = "flex:1;min-width:0;box-sizing:border-box;";

  const icon = document.createElement("span");
  icon.className = "photo-message-icon";
  icon.textContent = "▶";

  const title = document.createElement("span");
  title.className = "photo-message-title";
  title.textContent = "Video";

  const arrow = document.createElement("span");
  arrow.className = "photo-message-arrow video-message-arrow";
  arrow.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';

  const viewBox = document.createElement("div");
  viewBox.className = "video-view photo-view";

  header.addEventListener("click", (event) => {
    event.stopPropagation();
    loadVideoIntoCard(message, viewBox, header);
  });

  header.append(icon, title, arrow);
  topRow.append(header);

  if (typeof onToggleMenu === "function") {
    topRow.append(createMediaMoreButton(onToggleMenu));
  }

  card.append(topRow, viewBox);

  return card;
}

function handleSendAction() {
  if (activeChatMode === "global") {
    if ($("messageInput").value.trim().length > 0) {
      sendGlobalMessage();
    }
    return;
  }

  if (activeChatMode === "friend") {
    if (selectedVideo) {
      sendFriendVideo();
    } else if (selectedPhoto) {
      sendFriendPhoto();
    } else if ($("messageInput").value.trim().length > 0) {
      sendFriendMessage();
    } else {
      startVoiceRecording();
    }
    return;
  }

  if (activeChatMode === "group") {
    if (groupSlowModeEndAt > Date.now() && activeGroupChat?.id === groupSlowModeGroupId) {
      const rem = Math.max(1, Math.ceil((groupSlowModeEndAt - Date.now()) / 1000));
      setChatNotice(`Slow mode active. Please wait ${formatSlowModeBtnLabel(rem)}.`, 2500);
      return;
    }
    if (selectedVideo) {
      sendGroupVideo();
    } else if (selectedPhoto) {
      sendGroupPhoto();
    } else if ($("messageInput").value.trim().length > 0) {
      sendGroupMessage();
    } else {
      startVoiceRecording();
    }
    return;
  }

  if ($("messageInput").value.trim().length > 0) {
    sendMessage();
  }
}

// =========================
// OPEN RECEIVED PHOTO
// =========================

function openPhotoViewer(photoUrl) {
  const overlay = document.createElement("div");
  overlay.className = "photo-fullscreen";

  const close = document.createElement("button");
  close.className = "photo-fullscreen-btn";
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", "Close photo");

  const stage = document.createElement("div");
  stage.className = "photo-fullscreen-stage";

  const image = document.createElement("img");
  image.className = "photo-fullscreen-image";
  image.src = photoUrl;
  image.alt = "Photo";

  let scale = 1;
  let startDistance = 0;
  let startScale = 1;

  function getDistance(touches) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;

    return Math.hypot(dx, dy);
  }

  stage.addEventListener("touchstart", event => {
    if (event.touches.length === 2) {
      startDistance = getDistance(event.touches);
      startScale = scale;
    }
  }, { passive: true });

  stage.addEventListener("touchmove", event => {
    if (event.touches.length === 2) {
      event.preventDefault();

      const distance = getDistance(event.touches);

      scale = Math.min(
        4,
        Math.max(1, startScale * distance / startDistance)
      );

      image.style.transform = `scale(${scale})`;
    }
  }, { passive: false });

  function closeViewer() {
    overlay.remove();
    document.removeEventListener("keydown", handleKey);
  }

  function handleKey(event) {
    if (event.key === "Escape") {
      closeViewer();
    }
  }

  close.addEventListener("click", closeViewer);
  document.addEventListener("keydown", handleKey);

  stage.appendChild(image);
  overlay.append(close, stage);
  document.body.appendChild(overlay);
}

async function openReceivedPhoto(message, card, button) {
  const inlinePhotoUrl = extractInlineMediaDataUrl(message?.content, "data:image/", "photoData");
  if (!message || !message.id || !card || !button || (!inlinePhotoUrl && !conversationId)) return;

  const isOpened =
    card.classList.contains("is-opened") ||
    Boolean(card.closest(".message")?.classList.contains("photo-opened"));

  if (isOpened) {
    closeOpenedPhotoCard(card, button);
    return;
  }

  if (button.disabled) return;

  button.disabled = true;

  const view = card.querySelector(".photo-view");

  if (!view) {
    button.disabled = false;
    return;
  }

  view.textContent = (getAppLang() === "id" ? "Membuka foto..." : "Opening photo...");

  try {
    let resolvedPhotoUrl = inlinePhotoUrl;
    if (!resolvedPhotoUrl) {
      const currentConversation = conversationId;

      const result = await callFunction(
        "open-photo",
        {
          token,
          conversationId: currentConversation,
          messageId: message.id
        }
      );

      if (conversationId !== currentConversation) return;

      if (!result.success || !result.photoUrl) {
        throw new Error(
          result.message || (getAppLang() === "id" ? "Tidak dapat membuka foto." : "Unable to open photo.")
        );
      }
      resolvedPhotoUrl = result.photoUrl;
    }
    const result = { photoUrl: resolvedPhotoUrl };

    const parentMessage = card.closest(".message");
    if (parentMessage) {
      parentMessage.classList.add("photo-opened");
    }
    card.classList.add("is-opened");
    setMediaArrowState(card, true);

    view.textContent = "";

    const image = document.createElement("img");
    image.alt = "Photo";
    image.src = result.photoUrl;
    image.style.cursor = "zoom-in";

    image.addEventListener("click", (event) => {
      event.stopPropagation();
      openPhotoViewer(result.photoUrl);
    });

    image.addEventListener("error", () => {
      image.remove();
      const errEl = document.createElement("div");
      errEl.className = "photo-expired";
      errEl.textContent = (getAppLang() === "id" ? "Gagal memuat foto." : "Failed to load photo.");
      view.appendChild(errEl);
    });

    view.appendChild(image);
    button.disabled = false;
    scrollToBottom($("messages"));

  } catch (error) {
    closeOpenedPhotoCard(card, button);

    const title = button.querySelector(
      ".photo-message-title"
    );

    if (title) {
      title.textContent = t("media_photo");
    }

    setChatNotice(
      "Unable to open photo: " + (error.message || (getAppLang() === "id" ? "Terjadi kesalahan." : "An error occurred.")),
      4500
    );
  }
}

// =========================
// SERVER-SIDE CANCEL SEARCH
// =========================

async function finishCancelSearch() {
  if (cancelPromise) return cancelPromise;

  if (!token) {
    throw new Error((getAppLang() === "id" ? "Token sesi belum tersedia." : "Session token is not available yet."));
  }

  cancelPromise = (async () => {
    const result = await callFunction(
      "cancel-search",
      { token }
    );

    if (result.matched && result.conversationId) {
      cancelRequested = false;
      playMatchSound();
      updatePartnerProfileFromPayload(result);
      await openChat(result.conversationId);
      return;
    }

    setSearchingUI(false);

    setHomeStatus("");
  })();

  try {
    await cancelPromise;
  } finally {
    cancelPromise = null;
  }
}

async function cancelSearch() {
  if (!searching || cancelRequested) return;

  cancelRequested = true;

  const cancelBtn = $("cancelSearchBtn") || $("insideCancelSearchBtn");
  if (cancelBtn) cancelBtn.disabled = true;

  setSearchStatusText("Canceling search...");

  if (!searchReady) return;

  if (searchRequestPromise) {
    try {
      await searchRequestPromise;
    } catch (error) {
      console.warn("Permintaan pencarian selesai dengan error:", error);
    }
  }

  if (!searching) return;

  try {
    await finishCancelSearch();
  } catch (error) {
    if (cancelBtn) cancelBtn.disabled = false;
    setHomeStatus(""); showModal("Cancel Failed", `<p>${escapeHtmlText(error.message || (getAppLang() === "id" ? "Tidak dapat membatalkan pencarian." : "Unable to cancel search."))}</p>`, [{ label: "OK", value: true, className: "primary" }]);
    cancelRequested = false;
  }
}

$("cancelSearchBtn")?.addEventListener("click", cancelSearch);
$("insideCancelSearchBtn")?.addEventListener("click", cancelSearch);

// =========================
// SEARCH PARTNER
// =========================

async function startSearch() {
  if (searching) return;
  if (!currentProfile) {
    showScreen("authScreen");
    return;
  }
  if (conversationId) {
    setHomeStatus("");
    await showModal(
      "Active Random Chat",
      "<p>You're still in an active random chat. Return to your ongoing conversation to continue or end it first.</p>",
      [{ label: "OK", value: true, className: "primary" }]
    );
    await openChat(conversationId);
    return;
  }

  cancelRequested = false;
  searchReady = false;
  searchRequestPromise = null;

  setSearchingUI(true);
  setSearchStatusText("Preparing anonymous identity...");

  try {
    await getAuthSession();
    await createStrangerSession();

    searchReady = true;

    if (cancelRequested) {
      await finishCancelSearch();
      return;
    }

    setSearchStatusText((getAppLang() === "id" ? "Mencari seseorang..." : "Looking for someone..."));

    searchRequestPromise = callFunction(
      "find-partner",
      {
        token,
        profileId: currentProfile.id
      }
    );

    let result;

    try {
      result = await searchRequestPromise;
    } finally {
      searchRequestPromise = null;
    }

    if (cancelRequested) {
      await finishCancelSearch();
      return;
    }

    if (result.matched && result.conversationId) {
      await playMatchRevealAndOpen(result);
      return;
    }

    await waitForMatch();

  } catch (error) {
    if (cancelRequested) {
      try {
        if (token) {
          await finishCancelSearch();
        } else {
          setSearchingUI(false);
          setHomeStatus("");
        }
      } catch (cancelError) {
        setSearchingUI(false);
        setHomeStatus(""); showModal("Cancel Failed", `<p>${escapeHtmlText(cancelError.message || (getAppLang() === "id" ? "Tidak dapat membatalkan pencarian." : "Unable to cancel search."))}</p>`, [{ label: "OK", value: true, className: "primary" }]);
      }

      return;
    }

    setSearchingUI(false);

    setHomeStatus(""); showModal("Something Went Wrong", `<p>${escapeHtmlText(error.message || (getAppLang() === "id" ? "Silakan coba lagi." : "Please try again."))}</p>`, [{ label: "OK", value: true, className: "primary" }]);
  }
}

async function waitForMatch() {
  while (searching && !cancelRequested) {
    await delay(2000);

    if (!searching || cancelRequested) break;

    try {
      const result = await callFunction(
        "check-match",
        { token }
      );

      if (result.matched && result.conversationId) {
        await playMatchRevealAndOpen(result);
        return;
      }

    } catch (error) {
      console.error("Pemeriksaan pasangan:", error);

      if (!cancelRequested) {
        setSearchStatusText("Connection interrupted. Retrying...");
      }
    }
  }
}

// =========================
// REPLY SYSTEM
// =========================

function setReplyTarget(message) {
  if (!message) return;

  replyingTo = {
    id: message.id,
    content: message.content || "",
    message_type: message.message_type || "text",
    sender_name: message.sender_name || "",
    isMine: Boolean(message.isMine)
  };

  $("replyPreview").hidden = false;

  $("replySender").textContent = message.isMine
    ? "Replying to your message"
    : (message.sender_name ? `Replying to ${message.sender_name}` : "Replying to message");

  $("replyText").textContent = getReplyDisplayText(replyingTo);

  $("messageInput").focus();
}

function cancelReply() {
  replyingTo = null;
  $("replyPreview").hidden = true;
  $("replyText").textContent = "";
}

$("cancelReplyBtn").addEventListener(
  "click",
  cancelReply
);

// =========================
// MESSAGE TIME
// =========================

function formatMessageTime(timestamp) {
  const date = timestamp ? new Date(timestamp) : new Date();

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
}

// =========================
// DISPLAY MESSAGE
// =========================

function getFriendHiddenMessagesKey() {
  return currentProfile?.id ? `stranger_friend_hidden_msgs_${currentProfile.id}` : "";
}

function getFriendHiddenMessagesSet() {
  const key = getFriendHiddenMessagesKey();
  if (!key) return new Set();
  try {
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function addFriendHiddenMessageId(msgId) {
  const key = getFriendHiddenMessagesKey();
  if (!key || !msgId) return;
  try {
    const set = getFriendHiddenMessagesSet();
    set.add(msgId);
    localStorage.setItem(key, JSON.stringify(Array.from(set).slice(-500)));
  } catch {}
}

function getFriendClearedAtKey(convId) {
  return currentProfile?.id && convId ? `stranger_friend_cleared_${currentProfile.id}_${convId}` : "";
}

function getFriendClearedAt(convId) {
  const key = getFriendClearedAtKey(convId);
  if (!key) return 0;
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

function setFriendClearedAt(convId, ts = Date.now()) {
  const key = getFriendClearedAtKey(convId);
  if (!key) return;
  try {
    localStorage.setItem(key, String(ts));
  } catch {}
}

function getGroupClearedAtKey(groupId) {
  return currentProfile?.id && groupId ? `stranger_group_cleared_${currentProfile.id}_${groupId}` : "";
}

function getGroupClearedAt(groupId) {
  const key = getGroupClearedAtKey(groupId);
  if (!key) return 0;
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

function setGroupClearedAt(groupId, ts = Date.now()) {
  const key = getGroupClearedAtKey(groupId);
  if (!key) return;
  try {
    localStorage.setItem(key, String(ts));
  } catch {}
}

function getPinnedChatsStorageKey() {
  return currentProfile?.id ? `stranger_pinned_chats_${currentProfile.id}` : "";
}

function getPinnedChatsSet() {
  const key = getPinnedChatsStorageKey();
  if (!key) return new Set();
  try {
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function isChatPinned(chatKey) {
  return Boolean(chatKey && getPinnedChatsSet().has(chatKey));
}

function toggleChatPinned(chatKey) {
  const storageKey = getPinnedChatsStorageKey();
  if (!storageKey || !chatKey) return false;
  const set = getPinnedChatsSet();
  const nextPinned = !set.has(chatKey);
  if (nextPinned) set.add(chatKey);
  else set.delete(chatKey);
  try {
    localStorage.setItem(storageKey, JSON.stringify(Array.from(set)));
  } catch {}
  return nextPinned;
}


function getActiveChatPinKey() {
  if (activeChatMode === "friend" && activeFriendChat?.conversationId) {
    return "f:" + activeFriendChat.conversationId;
  }
  if (activeChatMode === "group" && activeGroupChat?.id) {
    return "g:" + activeGroupChat.id;
  }
  return "";
}

function syncPinChatButtonUI() {
  const btn = $("pinChatBtn");
  const label = $("pinChatBtnLabel");
  const pinKey = getActiveChatPinKey();
  if (btn) btn.hidden = !pinKey;
  if (label && pinKey) {
    label.textContent = isChatPinned(pinKey) ? (getAppLang() === "id" ? "Lepas sematan" : "Unpin chat") : (getAppLang() === "id" ? "Sematkan chat" : "Pin chat");
  }
}

function removeMessageElementFromDom(messageId) {
  const item = document.querySelector(`[data-message-id="${messageId}"]`);
  if (item) {
    if (item._reactionPicker && item._reactionPicker.parentElement) {
      item._reactionPicker.remove();
    }
    const audioEl = item.querySelector("audio");
    if (audioEl && activePlayingAudio === audioEl) {
      activePlayingAudio = null;
    }
    const card = item.querySelector(".photo-message-card");
    if (card?.photoCountdownInterval) {
      clearInterval(card.photoCountdownInterval);
    }
    item.remove();
  }
  knownMessages.delete(messageId);
  messageCache.delete(messageId);
  messageReactionCache.delete(messageId);

  if (activeChatMode === "friend" && activeFriendChat?.conversationId) {
    const convId = activeFriendChat.conversationId;
    const cached = friendChatMemoryCache.get(convId);
    if (Array.isArray(cached)) {
      const next = cached.filter((m) => m.id !== messageId);
      friendChatMemoryCache.set(convId, next);
      if (Array.isArray(friendsOverviewCache?.friends)) {
        const fr = friendsOverviewCache.friends.find((f) => f.conversationId === convId);
        if (fr) {
          const latest = next[next.length - 1];
          fr.lastMessage = latest ? makeOverviewPreview(latest) : "";
          fr.lastMessageAt = latest ? latest.created_at : fr.lastMessageAt;
          fr.lastSenderId = latest ? latest.sender_id : null;
        }
      }
    }
  } else if (activeChatMode === "group" && activeGroupChat?.id) {
    const groupId = activeGroupChat.id;
    const roomKey = getGroupRoomCacheKey(groupId, activeGroupRoom);
    const cached = groupChatMemoryCache.get(roomKey);
    if (Array.isArray(cached)) {
      const next = cached.filter((m) => m.id !== messageId);
      groupChatMemoryCache.set(roomKey, next);
      if (Array.isArray(friendsOverviewCache?.groups)) {
        const grp = friendsOverviewCache.groups.find((g) => g.id === groupId);
        if (grp) {
          const latest = next[next.length - 1];
          if (latest) {
            const sName = (latest.sender_name || (latest.sender_id === currentProfile?.id ? currentProfile?.display_name : "") || "Member").trim();
            grp.lastMessage = latest.message_type === "system" ? translateSystemMsgId(makeOverviewPreview(latest)) : `${sName}: ${makeOverviewPreview(latest)}`;
            grp.lastMessageAt = latest.created_at;
            grp.lastSenderId = latest.sender_id;
          } else {
            grp.lastMessage = "";
          }
        }
      }
    }
  }
}

function getGlobalHiddenMessagesKey() {
  return currentProfile?.id ? `stranger_hidden_global_msgs_${currentProfile.id}` : "";
}

function getGlobalHiddenMessagesSet() {
  const key = getGlobalHiddenMessagesKey();
  if (!key) return new Set();
  try {
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function addGlobalHiddenMessageId(msgId) {
  const key = getGlobalHiddenMessagesKey();
  if (!key || !msgId) return;
  try {
    const set = getGlobalHiddenMessagesSet();
    set.add(msgId);
    localStorage.setItem(key, JSON.stringify(Array.from(set).slice(-500)));
  } catch {}
}

async function deleteMessageFromChat(message, action) {
  const isFriend = activeChatMode === "friend";
  const isGroup = activeChatMode === "group";
  const isGlobal = activeChatMode === "global";
  if (!message || !message.id) return;
  if (!isFriend && !isGroup && !isGlobal && (!conversationId || !token)) return;
  if (isFriend && !activeFriendChat?.conversationId) return;
  if (isGroup && !activeGroupChat?.id) return;
  if (isGlobal && !currentProfile?.id) return;

  const confirmMessage = action === "everyone"
    ? "Delete this message for everyone? This cannot be undone."
    : "Delete this message from your view only?";

  const confirmed = await showConfirmation(
    "Delete Message",
    confirmMessage,
    action === "everyone" ? "Delete for Everyone" : "Delete"
  );

  if (!confirmed) return;

  if (isGlobal) {
    setChatNotice("Deleting message...", 0);
    try {
      if (action === "everyone" && message.isMine) {
        let deletedOnServer = false;
        let lastErr = "";
        if (globalEdgeAvailable !== false) {
          try {
            const res = await callFunction("global-chat", {
              action: "delete",
              messageId: message.id,
              senderId: currentProfile.id,
              passwordHash: globalPasswordHash()
            });
            if (res?.success) deletedOnServer = true;
            else lastErr = res?.error || "";
          } catch (err) {
            lastErr = err.message || "";
          }
        }
        if (!deletedOnServer) {
          throw new Error(lastErr || (getAppLang() === "id" ? "Gagal menghapus pesan di server." : "Failed to delete message on server. Make sure global-chat is deployed."));
        }
        addGlobalHiddenMessageId(message.id);
        if (isGlobalMessagePromoted(message.id)) {
          callFriendsApi("unpromote_global_message", { messageId: message.id }).catch(() => null);
          globalPromotedMessagesCache = globalPromotedMessagesCache.filter((it) => String(it.message_id) !== String(message.id));
          renderGlobalPromotedMessages();
        }
        if (globalChannel && globalRealtimeReady) {
          try {
            await globalChannel.send({
              type: "broadcast",
              event: "global_delete",
              payload: { messageId: message.id }
            });
          } catch {}
        }
      } else {
        addGlobalHiddenMessageId(message.id);
      }
      removeMessageElementFromDom(message.id);
      setChatNotice(
        action === "everyone"
          ? "Message deleted for everyone."
          : "Message removed from your view.",
        2600
      );
    } catch (error) {
      setChatNotice(error.message || (getAppLang() === "id" ? "Gagal menghapus pesan." : "Failed to delete message."), 4000);
    }
    return;
  }

  if (isGroup) {
    const groupId = activeGroupChat.id;
    setChatNotice("Deleting message...", 0);
    try {
      if (action === "everyone" && message.isMine) {
        await callFriendsApi("delete_group_message", {
          groupId,
          messageId: message.id
        });
        if (groupChannel && groupRealtimeReady) {
          try {
            await groupChannel.send({
              type: "broadcast",
              event: "group_delete",
              payload: { messageId: message.id }
            });
          } catch {}
        }
      } else {
        addFriendHiddenMessageId(message.id);
      }
      removeMessageElementFromDom(message.id);
      setChatNotice(
        action === "everyone"
          ? "Message deleted for everyone."
          : "Message removed from your view.",
        2600
      );
    } catch (error) {
      setChatNotice(error.message || (getAppLang() === "id" ? "Gagal menghapus pesan." : "Failed to delete message."), 4000);
    }
    return;
  }

  if (isFriend) {
    const convId = activeFriendChat.conversationId;
    setChatNotice("Deleting message...", 0);
    try {
      if (action === "everyone" && message.isMine) {
        await callFriendsApi("delete_message", {
          conversationId: convId,
          messageId: message.id
        });
        if (friendChannel && friendRealtimeReady) {
          try {
            await friendChannel.send({
              type: "broadcast",
              event: "friend_delete",
              payload: { messageId: message.id }
            });
          } catch {}
        }
      } else {
        addFriendHiddenMessageId(message.id);
      }
      removeMessageElementFromDom(message.id);
      setChatNotice(
        action === "everyone"
          ? "Message deleted for everyone."
          : "Message removed from your view.",
        2600
      );
    } catch (error) {
      setChatNotice(error.message || (getAppLang() === "id" ? "Gagal menghapus pesan." : "Failed to delete message."), 4000);
    }
    return;
  }

  const currentConversation = conversationId;

  try {
    const result = await callFunction("delete-message", {
      token,
      conversationId: currentConversation,
      messageId: message.id,
      action
    });

    if (conversationId !== currentConversation) return;

    if (!result.success) {
      throw new Error(
        result.message || (getAppLang() === "id" ? "Gagal menghapus pesan." : "Failed to delete message.")
      );
    }

    const item = document.querySelector(
      `[data-message-id="${message.id}"]`
    );

    if (item) {
      const audioEl = item.querySelector("audio");
      if (audioEl && activePlayingAudio === audioEl) {
        activePlayingAudio = null;
      }

      const card = item.querySelector(".photo-message-card");

      if (card?.photoCountdownInterval) {
        clearInterval(card.photoCountdownInterval);
      }

      item.remove();
    }

    knownMessages.delete(message.id);
    messageCache.delete(message.id);
    messageReactionCache.delete(message.id);

    setChatNotice(
      action === "everyone"
        ? "Message deleted for everyone."
        : "Message removed from your view.",
      2600
    );

  } catch (error) {
    setChatNotice(error.message || (getAppLang() === "id" ? "Gagal menghapus pesan." : "Failed to delete message."), 4000);
  }
}

function addMessage(message, options = {}) {
  if (!message || !message.id) return;
  if (isMediaMessageExpired(message)) return;

  if (knownMessages.has(message.id)) return;

  knownMessages.add(message.id);
  messageCache.set(message.id, message);

  const messagesEl = $("messages");
  const targetEl = options.targetContainer || messagesEl;
  const skipScroll = Boolean(options.skipScroll);
  const shouldAutoScroll = !skipScroll && (Boolean(message.isMine) || isNearBottom(messagesEl));

  if (message.message_type === "system") {
    const sysEl = document.createElement("div");
    sysEl.className = "group-system-pill";
    sysEl.dataset.messageId = message.id;
    sysEl.textContent = translateSystemMsgId(message.content || "");
    targetEl?.appendChild(sysEl);
    if (shouldAutoScroll) scrollToBottom(messagesEl);
    return;
  }

  const item = document.createElement("div");
  item.className = "message";
  item.dataset.messageId = message.id;

  if (message.isMine) {
    item.classList.add("mine");
  }

  if (message.message_type === "photo") {
    item.classList.add("has-photo");
  } else if (message.message_type === "video") {
    item.classList.add("has-video");
  } else if (message.message_type === "voice") {
    item.classList.add("has-voice");
  }

  // HEADER FOTO PROFIL & NAMA PENGIRIM DI SETIAP CHAT
  item.appendChild(createMessageSenderBar(message));

  const contextMenu = document.createElement("div");
  contextMenu.className = "message-context-menu";
  contextMenu.style.display = "none";

  const replyOption = document.createElement("button");
  replyOption.type = "button";
  replyOption.className = "message-context-option";
  replyOption.innerHTML = `<span class="context-option-label">${APP_SVG_ICONS.reply}<span>${t("msg_reply")}</span></span>`;
  replyOption.addEventListener("click", event => {
    event.stopPropagation();
    contextMenu.style.display = "none";
    item.classList.remove("menu-open");
    setReplyTarget(message);
  });

  const reactOption = document.createElement("button");
  reactOption.type = "button";
  reactOption.className = "message-context-option";
  reactOption.innerHTML = `<span class="context-option-label">${APP_SVG_ICONS.react}<span>${t("msg_react")}</span></span>`;
  reactOption.addEventListener("click", event => {
    event.stopPropagation();
    contextMenu.style.display = "none";
    item.classList.remove("menu-open");
    showReactionPicker(item);
  });

  const deleteOption = document.createElement("button");
  deleteOption.type = "button";
  deleteOption.className = "message-context-option";

  const deleteOptionLeft = document.createElement("span");
  deleteOptionLeft.className = "context-option-label";
  deleteOptionLeft.append(createTrashIcon(15), document.createTextNode("Delete message"));

  deleteOption.append(deleteOptionLeft, createChevronRightIcon());

  const deleteSubmenu = document.createElement("div");
  deleteSubmenu.className = "message-delete-submenu";
  deleteSubmenu.style.display = "none";

  const hideButton = document.createElement("button");
  hideButton.type = "button";
  hideButton.className = "delete-choice-btn";
  hideButton.innerHTML = `<span class="context-option-label">${APP_SVG_ICONS.trash}<span>${t("msg_del_me")}</span></span>`;

  hideButton.addEventListener("click", event => {
    event.stopPropagation();
    contextMenu.style.display = "none";
    item.classList.remove("menu-open");
    deleteOption.classList.remove("expanded", "is-red-flash");
    deleteMessageFromChat(message, "me");
  });

  deleteSubmenu.appendChild(hideButton);

  let deleteEveryoneButton = null;

  if (message.isMine) {
    deleteEveryoneButton = document.createElement("button");
    deleteEveryoneButton.type = "button";
    deleteEveryoneButton.className = "delete-choice-btn danger-choice";
    deleteEveryoneButton.innerHTML = `<span class="context-option-label">${APP_SVG_ICONS.trash}<span>${t("msg_del_everyone")}</span></span>`;

    bindTransientFlash(deleteEveryoneButton, "is-red-flash", 150);

    deleteEveryoneButton.addEventListener("click", event => {
      event.stopPropagation();
      deleteEveryoneButton.classList.remove("is-red-flash");
      contextMenu.style.display = "none";
      item.classList.remove("menu-open");
      deleteOption.classList.remove("expanded", "is-red-flash");
      deleteMessageFromChat(message, "everyone");
    });

    deleteSubmenu.appendChild(deleteEveryoneButton);
  }

  bindTransientFlash(deleteOption, "is-red-flash", 150);

  deleteOption.addEventListener("click", event => {
    event.stopPropagation();

    const isOpen = deleteSubmenu.style.display === "flex";

    deleteSubmenu.style.display = isOpen ? "none" : "flex";
    deleteOption.classList.toggle("expanded", !isOpen);
    if (isOpen) {
      deleteOption.classList.remove("is-red-flash");
    }
  });

  contextMenu.append(
    replyOption,
    reactOption
  );

  if (activeChatMode === "global" && message.isMine && (!message.message_type || message.message_type === "text") && String(message.text || message.content || "").trim()) {
    const promoteOption = document.createElement("button");
    promoteOption.type = "button";
    promoteOption.className = "message-context-option";
    const isProm = isGlobalMessagePromoted(message.id);
    promoteOption.innerHTML = `<span class="context-option-label"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg><span>${isProm ? t("global_unpromote_msg") : t("global_promote_msg")}</span></span>`;
    promoteOption.addEventListener("click", (event) => {
      event.stopPropagation();
      contextMenu.style.display = "none";
      item.classList.remove("menu-open");
      togglePromoteGlobalMessage(message);
    });
    contextMenu.appendChild(promoteOption);
  }

  contextMenu.append(
    deleteOption,
    deleteSubmenu
  );

  if (message.reply) {
    const quote = document.createElement("div");
    quote.className = "message-reply";

    const replyContent = getReplyDisplayText(message.reply);
    const replyAuthor = message.reply.isMine
      ? (getAppLang() === "id" ? "Kamu: " : "You: ")
      : ((message.reply.sender_name || "").trim() ? `${message.reply.sender_name.trim()}: ` : (getAppLang() === "id" ? "Dia: " : "Them: "));

    quote.textContent = replyAuthor + replyContent;

    quote.addEventListener("click", (e) => {
      e.stopPropagation();
      const original = document.querySelector(
        `[data-message-id="${CSS.escape(String(message.reply.id))}"]`
      );

      if (original) {
        original.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });

        if (original._highlightTimer) clearTimeout(original._highlightTimer);
        original.classList.add("no-reanimate");
        original.classList.remove("message-highlight");
        void original.offsetWidth;
        original.classList.add("message-highlight");

        original._highlightTimer = setTimeout(() => {
          original.classList.remove("message-highlight");
          original._highlightTimer = null;
        }, 1800);
      }
    });

    item.appendChild(quote);
  }

  const toggleItemContextMenu = () => {
    closeAllMessageMenus(item);

    const isOpen = contextMenu.style.display !== "none";

    if (!isOpen) {
      contextMenu.classList.remove("open-above");
      contextMenu.style.display = "flex";
      const itemRect = item.getBoundingClientRect();
      const menuRect = contextMenu.getBoundingClientRect();
      const composerEl = $("chatInputBox") || document.querySelector("#chatScreen .chat-input");
      const headerEl = document.querySelector("#chatScreen .chat-header");
      const safeBottom = (composerEl ? composerEl.getBoundingClientRect().top : window.innerHeight - 90) - 8;
      const safeTop = (headerEl ? headerEl.getBoundingClientRect().bottom : 64) + 8;
      const menuH = Math.max(menuRect.height || 0, 175);
      if (safeBottom - itemRect.bottom < menuH && itemRect.top - safeTop >= 80) {
        contextMenu.classList.add("open-above");
      }
    } else {
      contextMenu.style.display = "none";
      contextMenu.classList.remove("open-above");
    }
    item.classList.toggle("menu-open", !isOpen);
    deleteSubmenu.style.display = "none";
    deleteOption.classList.remove("expanded", "is-red-flash");
    if (deleteEveryoneButton) {
      deleteEveryoneButton.classList.remove("is-red-flash");
    }
  };

  let messageTarget = null;

  if (message.message_type === "photo") {
    const card = document.createElement("div");
    card.className = "photo-message-card";
    card.style.cssText = "width:100%;box-sizing:border-box;";

    const topRow = document.createElement("div");
    topRow.className = "media-card-top";
    topRow.style.cssText =
      "display:flex;align-items:center;gap:6px;width:100%;box-sizing:border-box;";

    const header = document.createElement("button");
    header.type = "button";
    header.className = "photo-message-header";
    header.style.cssText = "flex:1;min-width:0;box-sizing:border-box;";

    const icon = document.createElement("span");
    icon.className = "photo-message-icon";
    icon.textContent = "▧";

    const title = document.createElement("span");
    title.className = "photo-message-title";
    title.textContent = t("media_photo");

    const arrow = document.createElement("span");
    arrow.className = "photo-message-arrow";
    arrow.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';

    const view = document.createElement("div");
    view.className = "photo-view";

    header.addEventListener("click", () => {
      if (typeof openReceivedPhoto === "function") {
        openReceivedPhoto(message, card, header);
      }
    });

    header.append(icon, title, arrow);
    topRow.append(header);
    card.append(topRow, view);
    item.appendChild(card);

    messageTarget = card;

  } else if (message.message_type === "video") {
    const videoCard = renderVideoMessageCard(message);
    item.appendChild(videoCard);
    messageTarget = videoCard;

  } else if (message.message_type === "voice") {
    const voiceCard = renderVoiceMessageCard(message);
    item.appendChild(voiceCard);
    messageTarget = voiceCard;

  } else {
    const storyReply = parseStoryReplyPayload(message.content);
    if (storyReply) {
      item.classList.add("has-story-reply");
      const previewCard = document.createElement("button");
      previewCard.type = "button";
      previewCard.className = "story-reply-card";
      previewCard.title = "View story";
      previewCard.addEventListener("click", (e) => {
        e.stopPropagation();
        openStoryById(storyReply.storyId);
      });

      const lbl = document.createElement("span");
      lbl.className = "story-reply-card-label";
      lbl.textContent = (getAppLang() === "id" ? "Membalas cerita" : "Replied to story");
      previewCard.appendChild(lbl);

      const frame = document.createElement("div");
      frame.className = "story-reply-media-frame";

      if (storyReply.storyType === "text") {
        const box = document.createElement("div");
        box.className = "story-reply-thumb-text";
        box.style.backgroundColor = storyReply.storyBg || "#0f172a";
        box.textContent = storyReply.storyContent || "Story";
        frame.appendChild(box);
      } else if (storyReply.storyType === "photo" && storyReply.storyContent) {
        const thumb = document.createElement("img");
        thumb.className = "story-reply-thumb-img";
        thumb.src = storyReply.storyContent;
        thumb.alt = "Story photo";
        frame.appendChild(thumb);
      } else if (storyReply.storyType === "video") {
        const vWrap = document.createElement("div");
        vWrap.className = "story-reply-thumb-video";
        if (storyReply.storyContent) {
          const vPreview = document.createElement("video");
          vPreview.className = "story-reply-thumb-video-el";
          vPreview.src = `${storyReply.storyContent}#t=0.1`;
          vPreview.muted = true;
          vPreview.playsInline = true;
          vPreview.preload = "metadata";
          vWrap.appendChild(vPreview);
        }
        const playChip = document.createElement("span");
        playChip.className = "story-reply-play-chip";
        playChip.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
        vWrap.appendChild(playChip);
        frame.appendChild(vWrap);
      }

      if (storyReply.storyCaption) {
        const cap = document.createElement("span");
        cap.className = "story-reply-thumb-cap";
        cap.textContent = storyReply.storyCaption;
        frame.appendChild(cap);
      }

      previewCard.appendChild(frame);

      item.appendChild(previewCard);
    }

    const content = document.createElement("div");
    content.className = "message-content";
    const textToRender = storyReply ? (storyReply.text || "") : message.content;
    renderMessageTextWithClickableIds(content, textToRender);

    item.appendChild(content);

    messageTarget = content;
  }

  const time = document.createElement("div");
  time.className = "message-time";
  if (isEphemeralMediaType(message.message_type)) {
    item.dataset.mediaCreatedAt = String(message.created_at || "");
    time.classList.add("has-ttl-clock");
    time.innerHTML = `<span>${escapeHtmlText(formatMessageTime(message.created_at))}</span><span class="media-ttl-badge" title="Auto-deletes after 24 hours" aria-label="Auto-deletes after 24 hours"><span class="media-ttl-dot" aria-hidden="true">·</span><svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>${t("media_24h")}</span></span>`;
  } else {
    time.textContent = formatMessageTime(message.created_at);
  }

  item.appendChild(time);
  item.appendChild(contextMenu);

  item._toggleContextMenu = toggleItemContextMenu;

  contextMenu.addEventListener("click", event => {
    event.stopPropagation();
  });

  document.addEventListener("click", event => {
    if (Date.now() - lastContextMenuOpenedAt < 300) return;
    if (!item.contains(event.target)) {
      contextMenu.style.display = "none";
      item.classList.remove("menu-open");
      deleteSubmenu.style.display = "none";
      deleteOption.classList.remove("expanded", "is-red-flash");
      if (deleteEveryoneButton) {
        deleteEveryoneButton.classList.remove("is-red-flash");
      }
    }
  });

  targetEl.appendChild(item);

  const picker = document.createElement("div");
  picker.className = "message-reaction-picker";
  picker.style.display = "none";

  REACTION_EMOJIS.forEach(emoji => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.emoji = emoji;
    button.textContent = emoji;

    button.addEventListener("click", event => {
      event.stopPropagation();

      setMessageReaction(message.id, emoji);
      picker.style.display = "none";
    });

    picker.appendChild(button);
  });

  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.className = "reaction-clear-btn";
  clearBtn.textContent = "✕";
  clearBtn.title = "Remove reaction";
  clearBtn.setAttribute("aria-label", "Remove reaction");
  clearBtn.hidden = true;
  clearBtn.addEventListener("click", event => {
    event.stopPropagation();
    setMessageReaction(message.id, null);
    picker.style.display = "none";
  });
  picker.appendChild(clearBtn);

  picker._ownerMessage = item;
  item._reactionPicker = picker;
  item.appendChild(picker);

  if (shouldAutoScroll) {
    scrollToBottom(messagesEl, true);
  }

  if (activeChatMode === "random") {
    loadMessageReactions(message.id);
  }
}

// =========================
// SWIPE TO REPLY
// =========================

const messageContainer = $("messages");

let startX = 0;
let startY = 0;
let touchedMessage = null;

messageContainer.addEventListener("touchstart", (event) => {
  const target = event.target.closest(".message");

  if (!target) return;

  touchedMessage = target;
  startX = event.touches[0].clientX;
  startY = event.touches[0].clientY;

}, { passive: true });

messageContainer.addEventListener("touchend", (event) => {
  if (!touchedMessage) return;

  const deltaX =
    event.changedTouches[0].clientX - startX;

  const deltaY =
    event.changedTouches[0].clientY - startY;

  if (
    deltaX > 60 &&
    Math.abs(deltaX) > Math.abs(deltaY) * 1.3
  ) {
    const id = touchedMessage.dataset.messageId;
    const selectedMessage = messageCache.get(id);

    if (selectedMessage) {
      setReplyTarget(selectedMessage);
    }
  }

  touchedMessage = null;

}, { passive: true });

// =========================
// LOAD MESSAGES
// =========================

async function loadMessages(options = {}) {
  const { forceReactions = false } = options;
  if (!conversationId || !token) return;

  const currentConversation = conversationId;

  const result = await callFunction(
    "get-messages",
    {
      token,
      conversationId: currentConversation
    }
  );

  if (conversationId !== currentConversation) return;

  if (!result.success) {
    throw new Error(
      result.message || result.error || (getAppLang() === "id" ? "Gagal memuat pesan." : "Failed to load messages.")
    );
  }

  updatePartnerProfileFromPayload(result);

  if (result.ended === true) {
    stopActiveAudioPlayback();
    stopVoiceRecording("cancel");
    stopMessagePolling();
    resetTypingState();
    clearAllPhotoCountdowns();

    realtimeReady = false;

    if (channel) {
      const oldChannel = channel;
      channel = null;
      await supabase.removeChannel(oldChannel);
    }

    if (conversationId !== currentConversation) return;

    conversationId = null;
    resetPartnerProfileState();
    updateActiveChatBannerUI();
    cancelReply();
    closeAttachMenu();
    setEmojiPanel(false);
    closeStrangerKeyboard();
    closeChatActionsMenu();

    knownMessages.clear();
    messageCache.clear();
    messageReactionCache.clear();

    $("messages").innerHTML = "";
    $("messageInput").value = "";
    autoResizeComposer(true);
    syncSendButtonMode();
    clearChatNotice();

    setSearchingUI(false);

    showScreen("hubScreen");

    setHomeStatus(""); showModal("Conversation Ended", "<p>Your partner ended the conversation.</p>", [{ label: "OK", value: true, className: "primary" }]);

    showModal(
      "Conversation Ended",
      "<p>Your partner ended the conversation.</p>",
      [
        {
          label: "OK",
          value: true,
          className: "primary"
        }
      ]
    );

    return;
  }

  let hasChanges = false;
  const serverMessageIds = new Set(
    (result.messages || []).map(message => message.id)
  );

  for (const messageId of [...knownMessages]) {
    if (!serverMessageIds.has(messageId)) {
      hasChanges = true;
      const item = document.querySelector(
        `[data-message-id="${messageId}"]`
      );

      if (item) {
        const audioEl = item.querySelector("audio");
        if (audioEl && activePlayingAudio === audioEl) {
          activePlayingAudio = null;
        }

        const card = item.querySelector(".photo-message-card");

        if (card?.photoCountdownInterval) {
          clearInterval(card.photoCountdownInterval);
        }

        item.remove();
      }

      knownMessages.delete(messageId);
      messageCache.delete(messageId);
      messageReactionCache.delete(messageId);
    }
  }

  if (randomSeenConvId !== currentConversation) {
    resetRandomSeenMessages(currentConversation);
  }
  const msgsArr = result.messages || [];
  let randFirstUnreadId = null;
  let randUnreadCount = 0;
  if (
    activeChatMode === "random" &&
    randomSeenSnapshotForOpen.size > 0 &&
    randomUnreadDividerConvId !== currentConversation &&
    !$("unreadDivider")
  ) {
    for (const m of msgsArr) {
      if (!m?.id || m.mine || m.isMine) continue;
      if (!randomSeenSnapshotForOpen.has(m.id)) {
        if (!randFirstUnreadId) randFirstUnreadId = m.id;
        randUnreadCount += 1;
      }
    }
  }
  for (const message of msgsArr) {
    if (message?.id) {
      randomSeenMessageIds.add(message.id);
    }
    if (!knownMessages.has(message.id)) {
      if (randFirstUnreadId && message.id === randFirstUnreadId && !$("unreadDivider")) {
        const div = document.createElement("div");
        div.id = "unreadDivider";
        div.className = "unread-divider";
        const label = document.createElement("span");
        label.textContent = randUnreadCount === 1 ? "1 unread message" : `${randUnreadCount} unread messages`;
        div.appendChild(label);
        $("messages")?.appendChild(div);
        randomUnreadDividerConvId = currentConversation;
      }
      hasChanges = true;
      addMessage(message);
    }
  }

  if (hasChanges || forceReactions || (result.messages && result.messages.length > 0)) {
    await refreshAllMessageReactions({ force: forceReactions });
  }
}

async function loadMessageReactions(messageId) {
  if (activeChatMode !== "random" || !conversationId || !token) return;
  const activeConversation = conversationId;

  try {
    const result = await callFunction("message_reactions", {
      token,
      conversationId: activeConversation,
      messageId,
      action: "list"
    });

    if (conversationId !== activeConversation) return;

    const counts = result.counts || {};
    const myReaction = result.myReaction || null;

    messageReactionCache.set(messageId, {
      counts,
      myReaction
    });

    renderMessageReactions(messageId);

  } catch (error) {
    console.error("Gagal memuat reaksi:", error);
  }
}

async function refreshAllMessageReactions(options = {}) {
  const { force = false } = options;
  if (!conversationId || !token || reactionRefreshInProgress) {
    return;
  }

  const now = Date.now();

  if (!force && now - lastReactionRefreshAt < 2000) {
    return;
  }

  reactionRefreshInProgress = true;
  lastReactionRefreshAt = now;

  const activeConversation = conversationId;
  const messageIds = [...messageCache.keys()];

  try {
    await Promise.all(
      messageIds.map(messageId =>
        loadMessageReactions(messageId)
      )
    );
  } finally {
    reactionRefreshInProgress = false;
  }

  if (conversationId !== activeConversation) {
    return;
  }
}

function renderMessageReactions(messageId) {
  const messageElement = document.querySelector(
    `[data-message-id="${messageId}"]`
  );

  if (!messageElement) return;

  const state = messageReactionCache.get(messageId);
  if (!state) return;

  const reactions = REACTION_EMOJIS
    .map(emoji => ({
      emoji,
      count: Number(state.counts[emoji] || 0)
    }))
    .filter(item => item.count > 0);

  let container = messageElement.querySelector(
    ".message-reactions"
  );

  if (reactions.length === 0) {
    messageElement.classList.remove("has-reactions");
    if (container) container.remove();
    return;
  }

  messageElement.classList.add("has-reactions");

  if (!container) {
    container = document.createElement("div");
    container.className = "message-reactions";
    messageElement.appendChild(container);
  }

  container.innerHTML = "";

  reactions.forEach(({ emoji, count }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "message-reaction-item";

    if (state.myReaction === emoji) {
      button.classList.add("mine");
    }

    button.textContent = `${emoji} ${count}`;

    button.addEventListener("click", event => {
      event.stopPropagation();
      setMessageReaction(messageId, emoji);
    });

    container.appendChild(button);
  });
}

async function broadcastReactionSync(messageId) {
  if (!channel || !realtimeReady || !messageId) return;

  try {
    await channel.send({
      type: "broadcast",
      event: "reaction_updated",
      payload: { messageId }
    });
  } catch (error) {
    console.warn("Broadcast reaksi gagal:", error);
  }
}

const GLOBAL_REACTIONS_STORAGE_KEY = "stranger_global_reactions_v1";
const globalReactionsByMsg = new Map(); // messageId -> { [senderId]: emoji }

function loadGlobalReactionsStore() {
  try {
    const raw = localStorage.getItem(GLOBAL_REACTIONS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === "object") {
      for (const [msgId, mapObj] of Object.entries(parsed)) {
        if (mapObj && typeof mapObj === "object") {
          globalReactionsByMsg.set(msgId, { ...mapObj });
        }
      }
    }
  } catch {
    // ignore
  }
}

function saveGlobalReactionsStore() {
  try {
    const obj = {};
    let count = 0;
    for (const [msgId, mapObj] of globalReactionsByMsg.entries()) {
      if (mapObj && Object.keys(mapObj).length > 0) {
        obj[msgId] = mapObj;
        count += 1;
        if (count > 120) break;
      }
    }
    localStorage.setItem(GLOBAL_REACTIONS_STORAGE_KEY, JSON.stringify(obj));
  } catch {
    // ignore
  }
}

function applyGlobalReactionUpdate(messageId, userId, emoji) {
  if (!messageId || !userId) return;
  const entry = { ...(globalReactionsByMsg.get(messageId) || {}) };
  if (emoji) {
    entry[userId] = emoji;
  } else {
    delete entry[userId];
  }
  globalReactionsByMsg.set(messageId, entry);
  saveGlobalReactionsStore();

  const counts = {};
  for (const r of Object.values(entry)) {
    if (r) counts[r] = (counts[r] || 0) + 1;
  }
  const myReaction = currentProfile?.id ? (entry[currentProfile.id] || null) : null;
  messageReactionCache.set(messageId, { counts, myReaction });
  renderMessageReactions(messageId);
}

loadGlobalReactionsStore();

async function setMessageReaction(messageId, emoji) {
  const previous = messageReactionCache.get(messageId);
  const action = !emoji || previous?.myReaction === emoji ? "remove" : "set";
  const nextEmoji = action === "set" ? emoji : null;
  pendingReactionLock.set(messageId, Date.now() + 5000);

  if (activeChatMode === "group") {
    if (!currentProfile?.id || !activeGroupChat?.id) return;
    const gid = activeGroupChat.id;
    applyGlobalReactionUpdate(messageId, currentProfile.id, nextEmoji);
    const cachedList = groupChatMemoryCache.get(getGroupRoomCacheKey(gid, activeGroupRoom));
    if (Array.isArray(cachedList)) {
      const targetRow = cachedList.find((m) => m.id === messageId);
      if (targetRow) {
        const nextMap = { ...(targetRow.reactions || {}) };
        if (nextEmoji) nextMap[currentProfile.id] = nextEmoji;
        else delete nextMap[currentProfile.id];
        targetRow.reactions = nextMap;
      }
    }
    hideReactionPickers();
    try {
      await callFriendsApi("react_group_message", {
        groupId: gid,
        messageId,
        reaction: nextEmoji
      });
    } catch (err) {
      console.warn("Server react_group_message skipped:", err.message);
    } finally {
      pendingReactionLock.set(messageId, Date.now() + 1500);
    }
    if (groupChannel && groupRealtimeReady) {
      try {
        await groupChannel.send({
          type: "broadcast",
          event: "group_reaction",
          payload: {
            messageId,
            userId: currentProfile.id,
            reaction: nextEmoji
          }
        });
      } catch (err) {
        console.warn("Group reaction broadcast failed:", err);
      }
    }
    return;
  }

  if (activeChatMode === "friend") {
    if (!currentProfile?.id || !activeFriendChat?.conversationId) return;
    const cid = activeFriendChat.conversationId;
    applyGlobalReactionUpdate(messageId, currentProfile.id, nextEmoji);
    const cachedList = friendChatMemoryCache.get(cid);
    if (Array.isArray(cachedList)) {
      const targetRow = cachedList.find((m) => m.id === messageId);
      if (targetRow) {
        const nextMap = { ...(targetRow.reactions || {}) };
        if (nextEmoji) nextMap[currentProfile.id] = nextEmoji;
        else delete nextMap[currentProfile.id];
        targetRow.reactions = nextMap;
      }
    }
    hideReactionPickers();
    try {
      await callFriendsApi("react_message", {
        conversationId: cid,
        messageId,
        reaction: nextEmoji
      });
    } catch (err) {
      console.warn("Server react_message skipped:", err.message);
    } finally {
      pendingReactionLock.set(messageId, Date.now() + 1500);
    }
    if (friendChannel && friendRealtimeReady) {
      try {
        await friendChannel.send({
          type: "broadcast",
          event: "friend_reaction",
          payload: {
            messageId,
            userId: currentProfile.id,
            reaction: nextEmoji
          }
        });
      } catch (err) {
        console.warn("Friend reaction broadcast failed:", err);
      }
    }
    return;
  }

  if (activeChatMode === "global") {
    if (!currentProfile?.id) return;
    applyGlobalReactionUpdate(messageId, currentProfile.id, nextEmoji);
    hideReactionPickers();
    if (globalEdgeAvailable !== false) {
      callFunction("global-chat", {
        action: "react",
        messageId,
        userId: currentProfile.id,
        passwordHash: globalPasswordHash(),
        reaction: nextEmoji
      }).catch((err) => console.warn("Global reaction save skipped:", err.message));
    }
    if (globalChannel && globalRealtimeReady) {
      try {
        await globalChannel.send({
          type: "broadcast",
          event: "global_reaction",
          payload: {
            messageId,
            userId: currentProfile.id,
            reaction: nextEmoji
          }
        });
      } catch (err) {
        console.warn("Global reaction broadcast failed:", err);
      }
    }
    return;
  }

  try {
    await callFunction("message_reactions", {
      token,
      conversationId,
      messageId,
      action,
      ...(action === "set" ? { reaction: emoji } : {})
    });

    await loadMessageReactions(messageId);
    await broadcastReactionSync(messageId);
    hideReactionPickers();

  } catch (error) {
    console.error("Failed to save reaction:", error);
    setChatNotice("Failed to react: " + error.message, 3500);
  }
}

let lastReactionPickerOpenedAt = 0;
let lastContextMenuOpenedAt = 0;

function hideReactionPickers() {
  document.querySelectorAll(
    ".message-reaction-picker"
  ).forEach(picker => {
    picker.style.display = "none";
    if (picker.parentElement === document.body && picker._ownerMessage && !document.contains(picker._ownerMessage)) {
      picker.remove();
    }
  });
}

function showReactionPicker(messageElement) {
  hideReactionPickers();

  const picker = messageElement._reactionPicker;

  if (!picker) return;

  const msgId = messageElement.dataset.messageId;
  const myReact = msgId ? messageReactionCache.get(msgId)?.myReaction : null;
  picker.querySelectorAll("button[data-emoji]").forEach((btn) => {
    btn.classList.toggle("is-selected", Boolean(myReact && btn.dataset.emoji === myReact));
  });
  const clearBtn = picker.querySelector(".reaction-clear-btn");
  if (clearBtn) {
    clearBtn.hidden = !myReact;
  }

  lastReactionPickerOpenedAt = Date.now();
  document.body.appendChild(picker);

  picker.style.position = "fixed";
  picker.style.zIndex = "99999";
  picker.style.display = "flex";
  picker.style.right = "auto";
  picker.style.bottom = "auto";

  const messageRect = messageElement.getBoundingClientRect();
  const pickerRect = picker.getBoundingClientRect();

  const left = Math.max(
    8,
    Math.min(
      messageRect.left + 8,
      window.innerWidth - pickerRect.width - 8
    )
  );

  const headerEl = document.querySelector("#chatScreen .chat-header");
  const composerEl = $("chatInputBox") || document.querySelector("#chatScreen .chat-input");
  const safeTop = (headerEl ? headerEl.getBoundingClientRect().bottom : 64) + 10;
  const safeBottom = (composerEl ? composerEl.getBoundingClientRect().top : window.innerHeight - 90) - 10;

  let top = messageRect.bottom + 8;
  if (top + pickerRect.height > safeBottom) {
    top = messageRect.top - pickerRect.height - 8;
  }
  top = Math.max(
    safeTop,
    Math.min(top, Math.max(safeTop, safeBottom - pickerRect.height))
  );

  picker.style.left = left + "px";
  picker.style.top = top + "px";
}

function cancelReactionPress() {
  if (reactionPressTimer) {
    clearTimeout(reactionPressTimer);
    reactionPressTimer = null;
  }

  reactionPressTarget = null;
}

function startReactionPress(event) {
  if (event.button !== undefined && event.button !== 0) return;

  if (event.target.closest(
    ".message-reply, .message-reactions, .message-reaction-picker, .message-context-menu, .voice-play-btn, .voice-scrubber"
  )) return;

  const messageElement = event.target.closest(".message");
  if (!messageElement) return;

  cancelReactionPress();

  reactionPressTarget = messageElement;
  reactionStartX = event.clientX;
  reactionStartY = event.clientY;

  reactionPressTimer = setTimeout(() => {
    if (reactionPressTarget === messageElement) {
      hideReactionPickers();
      closeAllMessageMenus();
      if (typeof messageElement._toggleContextMenu === "function") {
        lastContextMenuOpenedAt = Date.now();
        messageElement._toggleContextMenu();
      }
    }

    reactionPressTimer = null;
    reactionPressTarget = null;

  }, 480);
}

function moveReactionPress(event) {
  if (!reactionPressTimer) return;

  const dx = Math.abs(event.clientX - reactionStartX);
  const dy = Math.abs(event.clientY - reactionStartY);

  if (dx > 12 || dy > 12) {
    cancelReactionPress();
  }
}

function setupMessageReactions() {
  const messages = $("messages");

  messages.addEventListener("pointerdown", startReactionPress);
  messages.addEventListener("pointermove", moveReactionPress);
  messages.addEventListener("pointerup", cancelReactionPress);
  messages.addEventListener("pointercancel", cancelReactionPress);

  messages.addEventListener("contextmenu", event => {
    const messageElement = event.target.closest(".message");
    if (!messageElement) return;

    event.preventDefault();
    cancelReactionPress();
    hideReactionPickers();
    closeAllMessageMenus();
    if (typeof messageElement._toggleContextMenu === "function") {
      lastContextMenuOpenedAt = Date.now();
      messageElement._toggleContextMenu();
    }
  });

  messages.addEventListener("scroll", () => {
    hideReactionPickers();
  }, { passive: true });

  window.addEventListener("resize", () => {
    hideReactionPickers();
  }, { passive: true });

  document.addEventListener("click", event => {
    if (Date.now() - lastReactionPickerOpenedAt < 250) return;
    if (!event.target.closest(".message-reaction-picker")) {
      hideReactionPickers();
    }
  });
}

// =========================
// MESSAGE POLLING
// =========================

function startMessagePolling() {
  stopMessagePolling();

  pollTimer = setInterval(async () => {
    if (polling || !conversationId) return;

    polling = true;

    try {
      await loadMessages();

    } catch (error) {
      console.error(
        "Sinkronisasi pesan gagal:",
        error
      );

    } finally {
      polling = false;
    }

  }, 2000);
}

function stopMessagePolling() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }

  polling = false;
}

let randomBgWatcherTimer = null;
let randomBgLastNotifiedId = "";
let randomBgUnreadCount = 0;
let randomSeenConvId = "";
const randomSeenMessageIds = new Set();
let randomSeenSnapshotForOpen = new Set();
let randomUnreadDividerConvId = "";

function resetRandomSeenMessages(nextConvId = "") {
  if (nextConvId && randomSeenConvId === nextConvId) return;
  randomSeenConvId = nextConvId || "";
  randomSeenMessageIds.clear();
  randomBgLastNotifiedId = "";
  randomBgUnreadCount = 0;
}

function syncDiscoverUnreadBadge() {
  const badge = $("discoverUnreadBadge");
  const resumeDot = $("resumeChatUnreadDot");
  const hasRandomUnread = Boolean(conversationId && randomBgUnreadCount > 0);
  if (resumeDot) {
    resumeDot.hidden = !hasRandomUnread;
  }
  if (typeof updateFriendsBadgeUI === "function") {
    try { updateFriendsBadgeUI(); } catch {}
  }
  if (!badge) return;
  const total = Number(globalUnreadTagCount) || 0;
  if (total > 0) {
    badge.textContent = total > 99 ? "99+" : String(total);
    badge.hidden = false;
  } else {
    badge.textContent = "0";
    badge.hidden = true;
  }
}

function stopRandomChatBackgroundWatcher() {
  if (randomBgWatcherTimer) {
    clearInterval(randomBgWatcherTimer);
    randomBgWatcherTimer = null;
  }
}

function startRandomChatBackgroundWatcher() {
  stopRandomChatBackgroundWatcher();
  if (!conversationId || !token) return;
  const watchConvId = conversationId;
  randomBgWatcherTimer = setInterval(async () => {
    if (!conversationId || conversationId !== watchConvId || !token) {
      stopRandomChatBackgroundWatcher();
      return;
    }
    const inRandomScreen =
      $("chatScreen")?.classList.contains("active") && activeChatMode === "random";
    if (inRandomScreen) return;
    try {
      const res = await callFunction("get-messages", {
        token,
        conversationId: watchConvId
      });
      if (!res?.success || conversationId !== watchConvId) return;
      if (res.ended === true) {
        stopRandomChatBackgroundWatcher();
        resetRandomSeenMessages("");
        syncDiscoverUnreadBadge();
        conversationId = null;
        resetPartnerProfileState();
        updateActiveChatBannerUI();
        setHomeStatus(""); showModal("Conversation Ended", "<p>Your partner ended the conversation.</p>", [{ label: "OK", value: true, className: "primary" }]);
        return;
      }
      const msgs = Array.isArray(res.messages) ? res.messages : [];
      if (randomSeenConvId !== watchConvId) {
        // First time watching this conversation in background: seed all current messages as seen
        randomSeenConvId = watchConvId;
        randomSeenMessageIds.clear();
        for (const m of msgs) {
          if (m?.id) randomSeenMessageIds.add(m.id);
        }
        return;
      }
      const incoming = msgs.filter((m) => {
        if (!m || !m.id || randomSeenMessageIds.has(m.id)) return false;
        if (m.isMine === true || m.is_mine === true || m.mine === true) {
          randomSeenMessageIds.add(m.id);
          return false;
        }
        if (m.sender_token && token && m.sender_token === token) {
          randomSeenMessageIds.add(m.id);
          return false;
        }
        if (m.sender_id && currentProfile?.id && String(m.sender_id) === String(currentProfile.id)) {
          randomSeenMessageIds.add(m.id);
          return false;
        }
        return true;
      });
      if (incoming.length > 0) {
        randomBgUnreadCount = incoming.length;
        syncDiscoverUnreadBadge();
        if (typeof renderFriendsScreenList === "function" && activeHubTab === "chats" && activeFriendsScreenTab === "chats") {
          try { renderFriendsScreenList(); } catch {}
        }
        const latest = incoming[incoming.length - 1];
        if (latest.id !== randomBgLastNotifiedId) {
          randomBgLastNotifiedId = latest.id;
          const pName = (partnerProfile?.display_name || "").trim() || "Stranger";
          showIncomingMessageToast({
            title: `${pName} (Random Chat)`,
            preview: makeOverviewPreview(latest.content, latest.message_type) || (getAppLang() === "id" ? "Pesan baru" : "New message"),
            mode: "random",
            chatId: watchConvId,
            createdAt: latest.created_at
          });
        }
      }
    } catch {}
  }, 3500);
}

// =========================
// REALTIME
// =========================

function subscribeRealtime() {
  if (channel) {
    realtimeReady = false;
    supabase.removeChannel(channel);
    channel = null;
  }

  const subscribedConversation = conversationId;

  channel = supabase
    .channel("stranger-" + subscribedConversation, {
      config: {
        presence: {
          key: currentProfile?.id || token || ("anon-" + Math.random().toString(36).slice(2, 8))
        }
      }
    })
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "messages",
        filter:
          `conversation_id=eq.${subscribedConversation}`
      },
      async () => {
        if (conversationId !== subscribedConversation) {
          return;
        }

        try {
          await loadMessages();

        } catch (error) {
          console.error(
            "Gagal memperbarui pesan:",
            error
          );
        }
      }
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "message_reactions"
      },
      async (payload) => {
        if (conversationId !== subscribedConversation) {
          return;
        }

        const messageId =
          payload.new?.message_id ||
          payload.old?.message_id;

        if (!messageId || !messageCache.has(messageId)) {
          return;
        }

        await loadMessageReactions(messageId);
      }
    )
    .on(
      "broadcast",
      {
        event: "reaction_updated"
      },
      async ({ payload }) => {
        if (conversationId !== subscribedConversation) {
          return;
        }

        const messageId = payload?.messageId;
        if (messageId && messageCache.has(messageId)) {
          await loadMessageReactions(messageId);
        } else {
          await refreshAllMessageReactions({ force: true });
        }
      }
    )
    .on(
      "broadcast",
      {
        event: "typing"
      },
      ({ payload }) => {
        if (conversationId !== subscribedConversation) {
          return;
        }

        showRemoteTyping(
          payload?.isTyping === true
        );
      }
    )
    .on(
      "broadcast",
      {
        event: "profile_sync"
      },
      async ({ payload }) => {
        if (conversationId !== subscribedConversation || !payload) {
          return;
        }

        const senderId = String(payload.senderId || "").trim();
        if (senderId && currentProfile?.id && senderId === currentProfile.id) {
          return;
        }

        stopPartnerProfileSyncLoop();

        const nextName = String(payload.display_name || "").trim();
        const nextAvatar = String(payload.avatar_url || "").trim();

        partnerProfile = {
          id: senderId || partnerProfile?.id || null,
          display_name: nextName || partnerProfile?.display_name || "Stranger",
          avatar_url: nextAvatar || partnerProfile?.avatar_url || null
        };

        refreshPartnerMessageHeaders();
        syncRandomHeaderAvatar();

        if (senderId && payload.hasAvatar && !nextAvatar) {
          await fetchPartnerProfileById(senderId);
        }

        if (payload.requestReply === true) {
          broadcastMyProfile({ requestReply: false });
        }
      }
    )
    .on("presence", { event: "sync" }, async () => {
      if (conversationId !== subscribedConversation || !channel) {
        return;
      }

      const state = channel.presenceState ? channel.presenceState() : {};
      for (const entries of Object.values(state)) {
        if (!Array.isArray(entries)) continue;
        for (const entry of entries) {
          const senderId = String(entry?.senderId || "").trim();
          if (!senderId || (currentProfile?.id && senderId === currentProfile.id)) {
            continue;
          }

          stopPartnerProfileSyncLoop();

          const nextName = String(entry.display_name || "").trim();
          if (nextName && (!partnerProfile || partnerProfile.display_name === "Stranger")) {
            partnerProfile = {
              id: senderId,
              display_name: nextName,
              avatar_url: partnerProfile?.avatar_url || null
            };
            refreshPartnerMessageHeaders();
          }

          await fetchPartnerProfileById(senderId);
        }
      }
    })
    .subscribe(async (status) => {
      if (conversationId !== subscribedConversation) {
        return;
      }

      if (status === "SUBSCRIBED") {
        realtimeReady = true;
        $("chatStatus").textContent = (getAppLang() === "id" ? "Terhubung" : "Connected");
        if (currentProfile && channel?.track) {
          try {
            await channel.track({
              senderId: currentProfile.id,
              display_name: (currentProfile.display_name || "").trim() || "Stranger"
            });
          } catch (err) {
            console.warn("Presence track gagal:", err);
          }
        }
        broadcastMyProfile({ requestReply: true });
        startPartnerProfileSyncLoop();

      } else if (
        status === "CHANNEL_ERROR" ||
        status === "TIMED_OUT" ||
        status === "CLOSED"
      ) {
        realtimeReady = false;
        stopPartnerProfileSyncLoop();

        if (conversationId === subscribedConversation) {
          $("chatStatus").textContent =
            "Realtime connection interrupted";
        }
      }
    });
}

// =========================
// OPEN CHAT & BACK TO HUB
// =========================

function configureChatHeaderUI(mode, customTitle = "", customAvatarUrl = null, customSubtitle = "") {
  if (mode !== "group") {
    syncGroupMembershipBar("active");
  }
  const isGlobal = mode === "global";
  const isFriend = mode === "friend";
  const isGroup = mode === "group";
  const isDM = isFriend || isGroup;
  const chatScreenEl = $("chatScreen");
  if (chatScreenEl) {
    chatScreenEl.classList.toggle("is-friend-chat", isFriend);
    chatScreenEl.classList.toggle("is-group-chat", isGroup);
    chatScreenEl.classList.toggle("is-random-chat", !isDM && !isGlobal);
  }
  const hdrImg = $("chatHeaderAvatarImg");
  const hdrFallback = $("chatHeaderAvatarFallback");
  const hdrSvg = $("chatHeaderLogoSvg");
  const hdrWrap = $("chatHeaderAvatarWrap");
  if (hdrImg && hdrSvg) {
    if (isDM) {
      hdrSvg.hidden = true;
      hdrSvg.style.display = "none";
      if (hdrWrap) hdrWrap.classList.add("is-friend-avatar");
      if (customAvatarUrl && String(customAvatarUrl).trim()) {
        hdrImg.src = String(customAvatarUrl).trim();
        hdrImg.hidden = false;
        hdrImg.style.display = "block";
        if (hdrFallback) {
          hdrFallback.hidden = true;
          hdrFallback.style.display = "none";
        }
      } else {
        hdrImg.removeAttribute("src");
        hdrImg.hidden = true;
        hdrImg.style.display = "none";
        if (hdrFallback) {
          hdrFallback.innerHTML = isGroup ? EMPTY_GROUP_SVG : EMPTY_USER_SVG;
          hdrFallback.hidden = false;
          hdrFallback.style.display = "flex";
        }
      }
    } else {
      hdrImg.removeAttribute("src");
      hdrImg.hidden = true;
      hdrImg.style.display = "none";
      if (hdrFallback) {
        hdrFallback.hidden = true;
        hdrFallback.style.display = "none";
      }
      hdrSvg.hidden = false;
      hdrSvg.style.display = "block";
      if (hdrWrap) hdrWrap.classList.remove("is-friend-avatar");
    }
  }
  if ($("chatBrandTitle")) {
    $("chatBrandTitle").textContent = isDM
      ? (customTitle || (isGroup ? (getAppLang() === "id" ? "Grup" : "Group") : (getAppLang() === "id" ? "Teman" : "Friend")))
      : isGlobal
      ? "STRANGER GLOBAL"
      : "STRANGER";
  }
  if ($("chatBrandSubtitle")) {
    $("chatBrandSubtitle").textContent = isGroup
      ? (customSubtitle || (getAppLang() === "id" ? "Chat Grup" : "Group Chat"))
      : isFriend
      ? (getAppLang() === "id" ? "Pesan Langsung Teman" : "Friend Direct Message")
      : isGlobal
      ? (getAppLang() === "id" ? "Ruang bersama untuk semua pengguna" : "Shared room for all users")
      : (getAppLang() === "id" ? "Obrolan anonim" : "Anonymous chat");
  }
  if ($("chatIntroText")) {
    $("chatIntroText").textContent = isGroup
      ? (getAppLang() === "id" ? "CHAT GRUP · KHUSUS ANGGOTA" : "GROUP CHAT · MEMBERS ONLY")
      : isFriend
      ? (getAppLang() === "id" ? "PESAN LANGSUNG TEMAN" : "FRIEND DIRECT MESSAGE")
      : isGlobal
      ? (getAppLang() === "id" ? "RUANG OBROLAN GLOBAL · MASUK & KELUAR KAPAN SAJA" : "GLOBAL CHAT ROOM · JOIN & LEAVE ANYTIME")
      : (getAppLang() === "id" ? "OBROLAN ANONIM" : "ANONYMOUS CONVERSATION");
  }
  syncGroupRoomTabs();
  const actionsMenu = $("chatActionsMenu") || document.querySelector(".chat-actions");
  if (actionsMenu) {
    actionsMenu.hidden = isGlobal;
  }
  if ($("attachBtn")) {
    $("attachBtn").hidden = isGlobal;
  }
  if (!isDM) {
    if (typeof clearSelectedPhoto === "function") clearSelectedPhoto();
    if (typeof clearSelectedVideo === "function") clearSelectedVideo();
    if (typeof closeAttachMenu === "function") closeAttachMenu();
    if (typeof stopVoiceRecording === "function" && isRecordingVoice) stopVoiceRecording("cancel");
  }
  if ($("addFriendChatBtn")) $("addFriendChatBtn").hidden = true;
  if (!isFriend) { document.querySelector("#chatScreen .online-dot")?.classList.remove("is-offline"); document.querySelector("#chatScreen .connection-indicator")?.classList.remove("is-offline"); }
  const dotEl = document.querySelector("#chatScreen .online-dot");
  if (dotEl) dotEl.hidden = isGroup;
  if ($("reportBtn")) $("reportBtn").hidden = !isFriend;
  if ($("unfriendChatBtn")) $("unfriendChatBtn").hidden = !isFriend;
  if ($("clearFriendChatBtn")) $("clearFriendChatBtn").hidden = !isDM;
  if ($("blockFriendChatBtn")) $("blockFriendChatBtn").hidden = !isFriend;
  if ($("groupInfoBtn")) $("groupInfoBtn").hidden = !isGroup;
  if ($("leaveGroupChatBtn")) $("leaveGroupChatBtn").hidden = !isGroup;
  syncPinChatButtonUI();
  if ($("nextBtn")) $("nextBtn").hidden = isDM;
  if ($("endBtn")) $("endBtn").hidden = isDM;
  if (typeof syncSendButtonMode === "function") syncSendButtonMode();
}

function stopGlobalTimers() {
  if (globalPollTimer) {
    clearInterval(globalPollTimer);
    globalPollTimer = null;
  }
  if (globalReconnectTimer) {
    clearTimeout(globalReconnectTimer);
    globalReconnectTimer = null;
  }
}

async function disconnectGlobalChatChannel() {
  stopGlobalTimers();
  globalRealtimeReady = false;
  if (globalChannel) {
    const oldGlobal = globalChannel;
    globalChannel = null;
    try {
      await supabase.removeChannel(oldGlobal);
    } catch (err) {
      console.warn("Gagal menutup channel global:", err);
    }
  }
}

function loadGlobalLocalCache() {
  try {
    const raw = localStorage.getItem(GLOBAL_LOCAL_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(-60) : [];
  } catch {
    return [];
  }
}

function saveGlobalMessageToLocalCache(msg) {
  try {
    const list = loadGlobalLocalCache();
    if (!list.some((m) => m.id === msg.id)) {
      list.push(msg);
    }
    localStorage.setItem(GLOBAL_LOCAL_CACHE_KEY, JSON.stringify(list.slice(-60)));
  } catch {
    // ignore storage quota errors
  }
}

function getGlobalLastSeenKey() {
  return currentProfile?.id ? `stranger_global_last_seen_${currentProfile.id}` : null;
}

function getGlobalMyMsgIdsKey() {
  return currentProfile?.id ? `stranger_global_my_msgs_${currentProfile.id}` : null;
}

function recordMyGlobalMessageId(msgId) {
  const key = getGlobalMyMsgIdsKey();
  if (!key || !msgId) return;
  try {
    const raw = localStorage.getItem(key);
    const list = raw ? JSON.parse(raw) : [];
    const arr = Array.isArray(list) ? list : [];
    if (!arr.includes(msgId)) {
      arr.push(msgId);
    }
    localStorage.setItem(key, JSON.stringify(arr.slice(-120)));
  } catch {
    // ignore
  }
}

function getMyGlobalMessageIdsSet() {
  const key = getGlobalMyMsgIdsKey();
  const set = new Set();
  if (!key) return set;
  try {
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    if (Array.isArray(arr)) {
      for (const id of arr) set.add(String(id));
    }
  } catch {
    // ignore
  }
  return set;
}

function markGlobalChatSeenNow() {
  const key = getGlobalLastSeenKey();
  if (key) {
    try {
      localStorage.setItem(key, new Date().toISOString());
    } catch {
      // ignore
    }
  }
  updateGlobalTagBadgeUI(0);
}

function updateGlobalTagBadgeUI(count) {
  globalUnreadTagCount = Math.max(0, Number(count) || 0);
  syncDiscoverUnreadBadge();
  const badge = $("globalTagBadge");
  const btn = $("globalChatBtn");
  if (badge) {
    if (globalUnreadTagCount > 0) {
      badge.textContent = globalUnreadTagCount > 99 ? "99+" : String(globalUnreadTagCount);
      badge.hidden = false;
    } else {
      badge.textContent = "0";
      badge.hidden = true;
    }
  }
  if (btn) {
    btn.classList.toggle("has-tag-notif", globalUnreadTagCount > 0);
  }
}

function isMessageTaggingMe(row, myMsgIds) {
  if (!row || !currentProfile) return false;
  if (row.sender_id === currentProfile.id) return false;

  if (row.reply_to_id && myMsgIds.has(String(row.reply_to_id))) {
    return true;
  }

  const content = String(row.content || "");
  if (!content.includes("@")) return false;

  const lower = content.toLowerCase();
  const name = (currentProfile.display_name || "").trim().toLowerCase();
  const id = (currentProfile.id || "").trim().toLowerCase();

  if (id && lower.includes("@" + id)) return true;
  if (name && name !== "anonim" && lower.includes("@" + name)) return true;
  return false;
}

async function checkGlobalUnreadTags() {
  if (!currentProfile || activeChatMode === "global") return;

  const lastSeenKey = getGlobalLastSeenKey();
  let lastSeenIso = null;
  try {
    lastSeenIso = lastSeenKey ? localStorage.getItem(lastSeenKey) : null;
  } catch {
    lastSeenIso = null;
  }

  // If user has never entered Global Chat yet, initialize seen timestamp so old history doesn't spam
  if (!lastSeenIso) {
    markGlobalChatSeenNow();
    return;
  }

  let rows = null;
  try {
    const { data, error } = await supabase
      .from(GLOBAL_MESSAGES_TABLE)
      .select("id, sender_id, content, reply_to_id, created_at")
      .order("created_at", { ascending: false })
      .limit(80);
    if (!error && Array.isArray(data)) {
      rows = data;
    }
  } catch {
    // ignore
  }

  if (!rows && globalEdgeAvailable !== false) {
    try {
      const res = await callFunction("global-chat", { action: "list", limit: 80 });
      if (res && Array.isArray(res.messages)) {
        rows = res.messages;
      }
    } catch {
      // ignore
    }
  }

  if (!rows) return;

  const myMsgIds = getMyGlobalMessageIdsSet();
  for (const r of rows) {
    if (r.sender_id === currentProfile.id && r.id) {
      myMsgIds.add(String(r.id));
    }
  }

  const lastSeenMs = Date.parse(lastSeenIso) || 0;
  let tagCount = 0;
  const newlyTagged = [];
  for (const r of rows) {
    const msgMs = Date.parse(r.created_at || "") || 0;
    if (msgMs > lastSeenMs && isMessageTaggingMe(r, myMsgIds)) {
      tagCount += 1;
      if (r.id) newlyTagged.push(r);
    }
  }

  if (!globalTagInitialSeeded) {
    globalTagInitialSeeded = true;
    newlyTagged.forEach((r) => notifiedGlobalTagIds.add(String(r.id)));
  } else {
    const fresh = newlyTagged.filter((r) => !notifiedGlobalTagIds.has(String(r.id)));
    if (fresh.length > 0) {
      fresh.forEach((r) => notifiedGlobalTagIds.add(String(r.id)));
      notifyGlobalTagRow(fresh[fresh.length - 1]);
    }
  }

  updateGlobalTagBadgeUI(tagCount);
}

let globalTagInitialSeeded = false;
const notifiedGlobalTagIds = new Set();

function notifyGlobalTagRow(row) {
  if (!row || !currentProfile || activeChatMode === "global") return;
  if (row.sender_id && String(row.sender_id) === String(currentProfile.id)) return;
  if (row.id) {
    if (notifiedGlobalTagIds.has(String(row.id))) return;
    notifiedGlobalTagIds.add(String(row.id));
  }
  const senderLabel = (row.sender_name || "").trim() || "Someone";
  const previewText = makeOverviewPreview(row.content, row.message_type) || (getAppLang() === "id" ? "Menandai pesanmu" : "Tagged your message");
  showIncomingMessageToast({
    title: `${senderLabel} tagged you in Global`,
    preview: previewText,
    mode: "global",
    chatId: "global",
    senderId: row.sender_id || "",
    createdAt: row.created_at || ""
  });
}

function stopGlobalTagWatcher() {
  if (globalTagPollTimer) {
    clearInterval(globalTagPollTimer);
    globalTagPollTimer = null;
  }
  if (globalTagWatcherChannel) {
    const oldCh = globalTagWatcherChannel;
    globalTagWatcherChannel = null;
    try {
      supabase.removeChannel(oldCh);
    } catch {
      // ignore
    }
  }
}

function startGlobalTagWatcher() {
  if (!currentProfile || activeChatMode === "global") return;
  stopGlobalTagWatcher();

  checkGlobalUnreadTags();

  globalTagWatcherChannel = supabase
    .channel("stranger-global-tag-watcher")
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: GLOBAL_MESSAGES_TABLE
      },
      ({ new: row }) => {
        if (!currentProfile || activeChatMode === "global" || !row) return;
        const myMsgIds = getMyGlobalMessageIdsSet();
        if (isMessageTaggingMe(row, myMsgIds)) {
          updateGlobalTagBadgeUI(globalUnreadTagCount + 1);
          notifyGlobalTagRow(row);
        }
      }
    )
    .subscribe();

  globalTagPollTimer = setInterval(() => {
    if (currentProfile && activeChatMode !== "global" && !document.hidden) {
      checkGlobalUnreadTags();
    }
  }, 8000);
}

function renderGlobalMessageRows(rows) {
  const hiddenGlobal = getGlobalHiddenMessagesSet();
  for (const row of rows) {
    if (hiddenGlobal.has(row.id)) continue;
    if (row.sender_id && isUserBlocked(row.sender_id)) continue;
    if (row.sender_id === currentProfile?.id && row.id) {
      recordMyGlobalMessageId(row.id);
    }
    if (row.sender_id && (row.sender_name || row.sender_avatar)) {
      const existing = globalProfileCache.get(row.sender_id);
      if (!existing?.fetchedAt) {
        globalProfileCache.set(row.sender_id, {
          display_name: (row.sender_name || "").trim() || existing?.display_name || "Stranger",
          avatar_url: existing?.avatar_url || null,
          fetchedAt: 0
        });
      }
    }
    let replyObj = row.reply || null;
    if (!replyObj && row.reply_to_id) {
      const target = messageCache.get(row.reply_to_id);
      if (target) {
        replyObj = {
          id: target.id,
          content: target.content,
          message_type: target.message_type || "text",
          isMine: target.sender_id === currentProfile?.id || Boolean(target.isMine)
        };
      }
    }
    addMessage({
      ...row,
      reply: replyObj,
      message_type: row.message_type || "text",
      isMine: row.sender_id === currentProfile.id
    });
    const serverEntry = row.reactions && typeof row.reactions === "object" ? row.reactions : null;
    const entry = serverEntry || (globalReactionsByMsg.has(row.id) ? globalReactionsByMsg.get(row.id) : null);
    if (entry) {
      if (serverEntry) globalReactionsByMsg.set(row.id, { ...serverEntry });
      const counts = {};
      for (const r of Object.values(entry)) {
        if (r) counts[r] = (counts[r] || 0) + 1;
      }
      const myReaction = currentProfile?.id ? (entry[currentProfile.id] || null) : null;
      messageReactionCache.set(row.id, { counts, myReaction });
      renderMessageReactions(row.id);
    }
  }
}

async function loadGlobalMessagesFromDb() {
  if (activeChatMode !== "global" || !currentProfile) return false;

  // 1. Try 24/7 Edge Function first (bypasses Data API / RLS restrictions)
  if (globalEdgeAvailable !== false) {
    try {
      const result = await callFunction("global-chat", {
        action: "list",
        limit: 100
      });
      if (result && Array.isArray(result.messages)) {
        globalEdgeAvailable = true;
        globalDbAvailable = true;
        renderGlobalMessageRows(result.messages);
        const serverIds = new Set(result.messages.map((r) => r.id));
        for (const existingId of Array.from(knownMessages)) {
          if (!serverIds.has(existingId)) {
            removeMessageElementFromDom(existingId);
          }
        }
        return true;
      }
    } catch (edgeErr) {
      if (globalEdgeAvailable === null) {
        globalEdgeAvailable = false;
      }
      console.warn("Edge global-chat list tidak tersedia:", edgeErr.message);
    }
  }

  // 2. Fallback to direct Supabase table query
  try {
    const { data, error } = await supabase
      .from(GLOBAL_MESSAGES_TABLE)
      .select("id, sender_id, sender_name, sender_avatar, message_type, content, reply_to_id, created_at")
      .order("created_at", { ascending: false })
      .limit(80);

    if (!error && Array.isArray(data)) {
      globalDbAvailable = true;
      renderGlobalMessageRows([...data].reverse());
      return true;
    }
    if (error) {
      console.warn("loadGlobalMessagesFromDb error:", error.message || error);
      setChatNotice("24/7 Global server not ready: " + (error.message || "global table/edge function not set up yet"), 6000);
    }
    globalDbAvailable = false;
    return false;
  } catch (err) {
    console.warn("loadGlobalMessagesFromDb exception:", err);
    globalDbAvailable = false;
    return false;
  }
}

async function subscribeGlobalChannel() {
  if (activeChatMode !== "global" || !currentProfile) return;

  if (globalChannel) {
    const oldGlobal = globalChannel;
    globalChannel = null;
    globalRealtimeReady = false;
    try {
      await supabase.removeChannel(oldGlobal);
    } catch {
      // ignore
    }
  }

  let ch = supabase
    .channel(GLOBAL_CHANNEL_NAME, {
      config: {
        presence: {
          key: currentProfile.id
        }
      }
    })
    .on("presence", { event: "sync" }, () => {
      if (activeChatMode !== "global" || globalChannel !== ch) return;
      const state = ch.presenceState ? ch.presenceState() : {};
      const onlineCount = Math.max(1, Object.keys(state).length);
      $("chatStatus").textContent = getAppLang() === "id" ? `Terhubung · ${onlineCount} online` : `Connected · ${onlineCount} online`;
    })
    .on("broadcast", { event: "global_message" }, ({ payload }) => {
      if (activeChatMode !== "global" || !payload || !payload.id) return;
      if (payload.sender_id && isUserBlocked(payload.sender_id)) return;
      if (payload.sender_id && (payload.sender_name || payload.sender_avatar)) {
        const existing = globalProfileCache.get(payload.sender_id);
        if (!existing?.fetchedAt) {
          globalProfileCache.set(payload.sender_id, {
            display_name: (payload.sender_name || "").trim() || existing?.display_name || "Stranger",
            avatar_url: existing?.avatar_url || null,
            fetchedAt: 0
          });
        }
      }
      addMessage({
        ...payload,
        message_type: payload.message_type || "text",
        isMine: payload.sender_id === currentProfile.id
      });
      if (!globalDbAvailable) {
        saveGlobalMessageToLocalCache(payload);
      }
    })
    .on("broadcast", { event: "global_reaction" }, ({ payload }) => {
      if (activeChatMode !== "global" || !payload?.messageId || !payload?.userId) return;
      applyGlobalReactionUpdate(payload.messageId, payload.userId, payload.reaction || null);
    })
    .on("broadcast", { event: "global_delete" }, ({ payload }) => {
      if (activeChatMode !== "global" || !payload?.messageId) return;
      removeMessageElementFromDom(payload.messageId);
    });

  if (globalDbAvailable) {
    ch = ch
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: GLOBAL_MESSAGES_TABLE
        },
        ({ new: row }) => {
          if (activeChatMode !== "global" || !row || !row.id) return;
          addMessage({
            ...row,
            message_type: row.message_type || "text",
            isMine: row.sender_id === currentProfile.id
          });
          syncGlobalMentionJumpButton();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: GLOBAL_MESSAGES_TABLE
        },
        ({ new: row }) => {
          if (activeChatMode !== "global" || !row || !row.id) return;
          if (row.reactions && typeof row.reactions === "object") {
            globalReactionsByMsg.set(row.id, { ...row.reactions });
            const counts = {};
            for (const r of Object.values(row.reactions)) {
              if (r) counts[r] = (counts[r] || 0) + 1;
            }
            const myReaction = currentProfile?.id ? (row.reactions[currentProfile.id] || null) : null;
            messageReactionCache.set(row.id, { counts, myReaction });
            renderMessageReactions(row.id);
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: GLOBAL_MESSAGES_TABLE
        },
        ({ old: oldRow }) => {
          if (activeChatMode !== "global" || !oldRow?.id) return;
          removeMessageElementFromDom(oldRow.id);
        }
      );
  }

  globalChannel = ch;

  ch.subscribe(async (status) => {
    if (activeChatMode !== "global" || globalChannel !== ch) return;

    if (status === "SUBSCRIBED") {
      globalRealtimeReady = true;
      clearTimeout(globalReconnectTimer);
      globalReconnectTimer = null;
      $("chatStatus").textContent = getAppLang() === "id" ? "Terhubung · 1 online" : "Connected · 1 online";
      try {
        await ch.track({
          senderId: currentProfile.id,
          display_name: (currentProfile.display_name || "").trim() || "Stranger"
        });
      } catch (err) {
        console.warn("Global presence track gagal:", err);
      }
      if (pendingGlobalBroadcasts.length > 0) {
        const queued = pendingGlobalBroadcasts.splice(0, pendingGlobalBroadcasts.length);
        for (const item of queued) {
          try {
            await ch.send({
              type: "broadcast",
              event: "global_message",
              payload: item
            });
          } catch (err) {
            console.warn("Flush global broadcast gagal:", err);
          }
        }
      }
    } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
      globalRealtimeReady = false;
      $("chatStatus").textContent = (getAppLang() === "id" ? "Menghubungkan ulang..." : "Reconnecting...");
      if (!globalReconnectTimer && activeChatMode === "global") {
        globalReconnectTimer = setTimeout(() => {
          globalReconnectTimer = null;
          if (activeChatMode === "global") {
            subscribeGlobalChannel();
          }
        }, 2500);
      }
    }
  });
}

async function openGlobalChat(jumpToMessageId = null) {
  if (!currentProfile) {
    showScreen("authScreen");
    return;
  }

  stopActiveAudioPlayback();
  stopVoiceRecording("cancel");
  stopLocalTyping();
  resetTypingState();
  clearAllPhotoCountdowns();
  stopMessagePolling();
  await disconnectGlobalChatChannel();

  stopGlobalTagWatcher();
  activeChatMode = "global";
  configureChatHeaderUI("global");
  markGlobalChatSeenNow();

  knownMessages.clear();
  messageCache.clear();
  messageReactionCache.clear();
  $("messages").innerHTML = "";

  cancelReply();
  closeAttachMenu();
  setEmojiPanel(false);
  closeStrangerKeyboard();
  closeChatActionsMenu();
  clearChatNotice();
  setHomeStatus("");
  $("messageInput").value = "";
  autoResizeComposer(true);
  applyKeyboardPreference();
  syncSendButtonMode();

  pendingGlobalBroadcasts = [];
  showScreen("chatScreen");
  $("chatStatus").textContent = (getAppLang() === "id" ? "Menghubungkan..." : "Connecting...");

  const [loadedFromDb] = await Promise.all([
    loadGlobalMessagesFromDb(),
    subscribeGlobalChannel()
  ]);

  if (!loadedFromDb) {
    for (const cached of loadGlobalLocalCache()) {
      addMessage({
        ...cached,
        isMine: cached.sender_id === currentProfile.id
      });
    }
  }
  const targetJumpId = (typeof jumpToMessageId === "string" || typeof jumpToMessageId === "number") ? String(jumpToMessageId).trim() : "";
  if (targetJumpId) {
    if (typeof addSeenId === "function" && typeof GLOBAL_MENTION_SEEN_KEY !== "undefined") {
      addSeenId(GLOBAL_MENTION_SEEN_KEY, targetJumpId);
    }
    const targetEl = document.querySelector(`[data-message-id="${CSS.escape(targetJumpId)}"]`);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "auto", block: "center" });
      if (targetEl._highlightTimer) clearTimeout(targetEl._highlightTimer);
      targetEl.classList.add("no-reanimate");
      targetEl.classList.remove("message-highlight");
      void targetEl.offsetWidth;
      targetEl.classList.add("message-highlight");
      targetEl._highlightTimer = setTimeout(() => {
        targetEl.classList.remove("message-highlight");
        targetEl._highlightTimer = null;
      }, 2200);
    } else {
      scrollMessagesToBottomSettled($("messages"));
      setChatNotice(
        getAppLang() === "id"
          ? "Pesan asli tidak ditemukan di riwayat terbaru."
          : "Original message was not found in recent history.",
        3200
      );
    }
  } else {
    scrollMessagesToBottomSettled($("messages"));
  }
  syncGlobalMentionJumpButton();

  if (globalDbAvailable) {
    globalPollTimer = setInterval(() => {
      if (activeChatMode === "global") {
        loadGlobalMessagesFromDb();
      }
    }, 2500);
  }
}

async function sendGlobalMessage() {
  const content = $("messageInput").value.trim();
  if (!content || sending || activeChatMode !== "global" || !currentProfile) return;
  const violation = findBlockedContactOrLinkViolation(content);
  if (violation) {
    setChatNotice(violation, 3500);
    return;
  }

  sending = true;
  $("sendBtn").disabled = true;

  const replyTarget = replyingTo;
  const msgId = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : ("g-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));

  const rawAvatar = (currentProfile.avatar_url || "").trim();
  // Keep Realtime broadcast packet tiny so WebSocket never drops messages;
  // receivers automatically load full base64 avatars from stranger_profiles & cache.
  const broadcastAvatar = rawAvatar.length <= 4000 ? rawAvatar : null;
  const senderName = (currentProfile.display_name || "").trim() || "Member";
  const createdAt = new Date().toISOString();

  const messageObj = {
    id: msgId,
    sender_id: currentProfile.id,
    sender_name: senderName,
    sender_avatar: broadcastAvatar,
    message_type: "text",
    content,
    created_at: createdAt,
    reply: replyTarget
      ? {
          id: replyTarget.id,
          content: replyTarget.content,
          message_type: replyTarget.message_type,
          isMine: replyTarget.isMine
        }
      : null
  };

  try {
    let sentViaRealtime = false;
    if (globalChannel && globalRealtimeReady) {
      const res = await globalChannel.send({
        type: "broadcast",
        event: "global_message",
        payload: messageObj
      });
      sentViaRealtime = res === "ok";
    } else if (activeChatMode === "global") {
      pendingGlobalBroadcasts.push(messageObj);
      if (!globalChannel) {
        subscribeGlobalChannel();
      }
    }

    let sentViaDb = false;
    if (globalEdgeAvailable) {
      try {
        const edgeRes = await callFunction("global-chat", {
          action: "send",
          id: msgId,
          senderId: currentProfile.id,
          passwordHash: globalPasswordHash(),
          senderName,
          senderAvatar: rawAvatar || null,
          content,
          replyToId: replyTarget ? replyTarget.id : null
        });
        if (edgeRes?.message || edgeRes?.success) {
          sentViaDb = true;
          globalDbAvailable = true;
        }
      } catch (edgeErr) {
        console.warn("Kirim ke Edge Function global-chat gagal:", edgeErr.message);
        setChatNotice("Failed to save to Global server: " + edgeErr.message, 4500);
      }
    }

    if (!sentViaRealtime && !sentViaDb && pendingGlobalBroadcasts.length === 0) {
      subscribeGlobalChannel();
      throw new Error((getAppLang() === "id" ? "Chat Global sedang menghubungkan ulang. Coba kirim lagi." : "Global Chat is reconnecting. Please try sending again."));
    }

    recordMyGlobalMessageId(msgId);
    markGlobalChatSeenNow();
    addMessage({
      ...messageObj,
      sender_avatar: rawAvatar || null,
      isMine: true
    });

    if (!globalDbAvailable) {
      saveGlobalMessageToLocalCache(messageObj);
    }

    $("messageInput").value = "";
    autoResizeComposer(true);
    syncSendButtonMode();
    emojiCursorStart = 0;
    emojiCursorEnd = 0;
    cancelReply();
    closeAttachMenu();
    setEmojiPanel(false);
    closeStrangerKeyboard();
    clearChatNotice();
  } catch (error) {
    setChatNotice(error.message || (getAppLang() === "id" ? "Gagal mengirim pesan." : "Failed to send message."), 3500);
  } finally {
    sending = false;
    $("sendBtn").disabled = false;
  }
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && activeChatMode === "global") {
    if (!globalRealtimeReady) {
      subscribeGlobalChannel();
    }
    if (globalDbAvailable) {
      loadGlobalMessagesFromDb();
    }
  }
});

window.addEventListener("online", () => {
  if (activeChatMode === "global") {
    if (!globalRealtimeReady) {
      subscribeGlobalChannel();
    }
    if (globalDbAvailable) {
      loadGlobalMessagesFromDb();
    }
  }
});

// =========================
// FRIENDS & DIRECT MESSAGE SYSTEM (friends-api)
// =========================

async function callFriendsApi(action, extra = {}) {
  if (!currentProfile?.id) {
    throw new Error((getAppLang() === "id" ? "Silakan masuk terlebih dahulu." : "Please sign in first."));
  }
  return await callFunction("friends-api", {
    action,
    profileId: currentProfile.id,
    passwordHash: currentProfile.password_hash || "",
    ...extra
  });
}

function getFriendLastReadStorageKey() {
  return currentProfile?.id ? `stranger_friend_last_read_${currentProfile.id}` : "";
}

function getFriendLastReadMap() {
  const key = getFriendLastReadStorageKey();
  if (!key) return {};
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function setFriendLastRead(conversationIdVal, tsMs = Date.now()) {
  const key = getFriendLastReadStorageKey();
  if (!key || !conversationIdVal) return;
  try {
    const map = getFriendLastReadMap();
    const prev = Number(map[conversationIdVal]) || 0;
    const next = Math.max(prev, Number(tsMs) || Date.now());
    map[conversationIdVal] = next;
    localStorage.setItem(key, JSON.stringify(map));
  } catch {}
}

function markFriendConversationRead(conversationIdVal, serverCreatedAt = null, isOwnMessage = false) {
  if (!conversationIdVal) return;
  const parsedServer = serverCreatedAt ? Date.parse(serverCreatedAt) : 0;
  const safeServerTs = Number.isFinite(parsedServer) && parsedServer > 0 ? parsedServer : 0;
  const targetTs = safeServerTs > 0 ? safeServerTs : Date.now();
  setFriendLastRead(conversationIdVal, targetTs);
  if (isOwnMessage && Array.isArray(friendsOverviewCache?.friends)) {
    const match = friendsOverviewCache.friends.find((f) => f.conversationId === conversationIdVal);
    if (match) {
      match.lastSenderId = currentProfile?.id || match.lastSenderId;
      if (serverCreatedAt) match.lastMessageAt = serverCreatedAt;
    }
  }
  updateFriendsBadgeUI();
}

function isFriendUnread(friendObj) {
  if (!friendObj?.conversationId) return false;
  const rawTs =
    friendObj.lastMessageAt ||
    friendObj.last_message_at ||
    friendObj.updatedAt ||
    friendObj.updated_at;
  if (!rawTs) return false;
  if (activeChatMode === "friend" && activeFriendChat?.conversationId === friendObj.conversationId) {
    return false;
  }
  const lastSender = friendObj.lastSenderId || friendObj.last_sender_id;
  if (lastSender && currentProfile?.id && String(lastSender) === String(currentProfile.id)) {
    return false;
  }
  const msgTime = Date.parse(rawTs);
  if (!Number.isFinite(msgTime)) return false;
  const readMap = getFriendLastReadMap();
  const lastRead = Number(readMap[friendObj.conversationId]) || 0;
  return msgTime > lastRead;
}

function isGroupUnread(groupObj) {
  if (!groupObj?.id) return false;
  if (groupObj.isNewlyAdded) return false;
  const rawTs = groupObj.lastMessageAt || groupObj.last_message_at;
  if (!rawTs) return false;
  if (activeChatMode === "group" && activeGroupChat?.id === groupObj.id) {
    return false;
  }
  const lastSender = groupObj.lastSenderId || groupObj.last_sender_id;
  if (lastSender && currentProfile?.id && String(lastSender) === String(currentProfile.id)) {
    return false;
  }
  const msgTime = Date.parse(rawTs);
  if (!Number.isFinite(msgTime)) return false;
  const gCleared = getGroupClearedAt(groupObj.id);
  if (gCleared && msgTime <= gCleared) return false;
  const readMap = getFriendLastReadMap();
  const lastRead = Number(readMap["group:" + groupObj.id]) || 0;
  return msgTime > lastRead;
}

function markGroupConversationRead(groupId, serverCreatedAt = null, isOwnMessage = false) {
  if (!groupId) return;
  markFriendConversationRead("group:" + groupId, serverCreatedAt, isOwnMessage);
}

function countUnreadFriends() {
  const fCount = (friendsOverviewCache?.friends || [])
    .filter(isFriendUnread)
    .reduce((sum, f) => sum + Math.max(1, Number(f.unreadCount) || 1), 0);
  const gCount = (friendsOverviewCache?.groups || [])
    .filter(isGroupUnread)
    .reduce((sum, g) => sum + Math.max(1, Number(g.unreadCount) || 1), 0);
  const rCount = (conversationId && Number(randomBgUnreadCount) > 0) ? 1 : 0;
  return fCount + gCount + rCount;
}

function getSeenFollowersKey() {
  return currentProfile?.id ? `stranger_seen_followers_${currentProfile.id}` : "";
}

function getSeenFollowersSet() {
  const key = getSeenFollowersKey();
  if (!key) return new Set();
  try {
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function markCurrentFollowersSeen() {
  const key = getSeenFollowersKey();
  if (!key) return;
  try {
    const seen = getSeenFollowersSet();
    for (const r of friendsOverviewCache?.incomingRequests || []) {
      if (r?.senderId) seen.add(r.senderId);
    }
    localStorage.setItem(key, JSON.stringify(Array.from(seen).slice(-500)));
  } catch {}
  updateFriendsBadgeUI();
}

let lastSeenChatsUnreadCount = 0;

function updateFriendsBadgeUI() {
  const badge = $("friendsNotifBadge");
  const seen = getSeenFollowersSet();
  const reqCount = (friendsOverviewCache?.incomingRequests || []).filter((r) => !seen.has(r.senderId)).length;
  if (badge) {
    const showReqDot = reqCount > 0 && activeFriendsScreenTab !== "requests";
    badge.textContent = "";
    badge.hidden = !showReqDot;
  }
  const unreadDot = $("friendsUnreadDot");
  const chatsTabBadge = $("friendsTabChatsUnreadBadge");
  const unreadCount = countUnreadFriends();
  if (unreadDot) {
    if (unreadCount > 0) {
      unreadDot.textContent = unreadCount > 99 ? "99+" : String(unreadCount);
      unreadDot.hidden = false;
    } else {
      unreadDot.textContent = "0";
      unreadDot.hidden = true;
    }
  }
  if (unreadCount < lastSeenChatsUnreadCount) {
    lastSeenChatsUnreadCount = unreadCount;
  }
  if (chatsTabBadge) {
    const isViewingChatsTab = Boolean($("hubScreen")?.classList.contains("active") && activeHubTab === "chats" && activeFriendsScreenTab === "chats");
    if (isViewingChatsTab && unreadCount > lastSeenChatsUnreadCount) {
      lastSeenChatsUnreadCount = unreadCount;
    }
    const showChatsDot = unreadCount > 0 && unreadCount > lastSeenChatsUnreadCount && !isViewingChatsTab;
    chatsTabBadge.textContent = "";
    chatsTabBadge.hidden = !showChatsDot;
  }
}

let inFlightOverviewPromise = null;

async function refreshFriendsOverview() {
  if (!currentProfile?.id) return null;
  if (inFlightOverviewPromise) return inFlightOverviewPromise;
  inFlightOverviewPromise = (async () => {
    try {
      const res = await callFriendsApi("list_overview");
      if (res?.success) {
        const nextCache = {
          friends: Array.isArray(res.friends) ? res.friends : [],
          groups: Array.isArray(res.groups) ? res.groups : [],
          incomingRequests: Array.isArray(res.incomingRequests) ? res.incomingRequests : [],
          outgoingIds: Array.isArray(res.outgoingIds) ? res.outgoingIds : []
        };
        if (res.myStats && currentProfile) {
          currentProfile.followers_count = Number(res.myStats.followers_count) || 0;
          currentProfile.following_count = Number(res.myStats.following_count) || 0;
          const serverLikes = Number(res.myStats.likes_count) || 0;
          currentProfile.likes_count = Math.max(serverLikes, Number(window.__strangerMyPostLikes) || 0);
          if ($("hubFollowersCount")) $("hubFollowersCount").textContent = String(currentProfile.followers_count);
          if ($("hubFollowingCount")) $("hubFollowingCount").textContent = String(currentProfile.following_count);
          if ($("hubLikesCount")) $("hubLikesCount").textContent = String(currentProfile.likes_count);
        }
        const emptyPreviewFriends = nextCache.friends.filter((f) => f?.conversationId && !f.lastMessage);
        if (emptyPreviewFriends.length > 0) {
          await Promise.all(emptyPreviewFriends.map(async (f) => {
            try {
              const mRes = await callFriendsApi("get_messages", { conversationId: f.conversationId, limit: 1 });
              if (mRes?.success && Array.isArray(mRes.messages) && mRes.messages.length > 0) {
                const latest = mRes.messages[mRes.messages.length - 1];
                f.lastMessage = makeOverviewPreview(latest);
                f.lastMessageAt = latest.created_at || f.lastMessageAt;
                f.lastSenderId = latest.sender_id || f.lastSenderId;
              }
            } catch {}
          }));
        }
        // Snapshot latest cache AFTER awaits so concurrent optimistic/chat updates are never overwritten
        const prevFriendsByConv = new Map(
          (friendsOverviewCache?.friends || [])
            .filter((f) => f?.conversationId)
            .map((f) => [f.conversationId, f])
        );
        const prevGroupsById = new Map(
          (friendsOverviewCache?.groups || [])
            .filter((g) => g?.id)
            .map((g) => [g.id, g])
        );
        for (const f of nextCache.friends) {
          const prev = prevFriendsByConv.get(f.conversationId);
          if (!prev) continue;
          const serverTs = Date.parse(f.lastMessageAt || 0) || 0;
          const prevTs = Date.parse(prev.lastMessageAt || 0) || 0;
          if ((!f.lastMessage && prev.lastMessage) || (prev.lastMessage && prevTs > serverTs)) {
            f.lastMessage = prev.lastMessage;
            f.lastMessageAt = prev.lastMessageAt;
            f.lastSenderId = prev.lastSenderId;
          }
        }
        for (const g of nextCache.groups) {
          const prev = prevGroupsById.get(g.id);
          if (!prev) continue;
          const serverTs = Date.parse(g.lastMessageAt || 0) || 0;
          const prevTs = Date.parse(prev.lastMessageAt || 0) || 0;
          if (prev.lastMessage && prevTs > serverTs) {
            g.lastMessage = prev.lastMessage;
            g.lastMessageAt = prev.lastMessageAt;
            g.lastSenderId = prev.lastSenderId;
          }
        }
        friendsOverviewCache = nextCache;

        const nextTimestamps = new Map();
        const isInitial = knownChatTimestamps === null;
        for (const f of friendsOverviewCache.friends) {
          const key = "f:" + f.conversationId;
          if (!f.lastSenderId && !f.last_sender_id && f.conversationId) {
            const cachedMsgs = friendChatMemoryCache.get(f.conversationId);
            if (Array.isArray(cachedMsgs) && cachedMsgs.length > 0) {
              const lastCached = cachedMsgs[cachedMsgs.length - 1];
              const lastCachedPrev = makeOverviewPreview(lastCached);
              if (
                lastCached?.sender_id &&
                (lastCachedPrev === f.lastMessage ||
                  Math.abs((Date.parse(lastCached.created_at || 0) || 0) - (Date.parse(f.lastMessageAt || 0) || 0)) < 15000)
              ) {
                f.lastSenderId = lastCached.sender_id;
              }
            }
          }
          const ts = Date.parse(f.lastMessageAt || 0) || 0;
          nextTimestamps.set(key, ts);
          if (!isInitial && ts > (knownChatTimestamps.get(key) || 0) && isFriendUnread(f)) {
            const actualSenderId = f.lastSenderId || f.last_sender_id || "";
            if (actualSenderId && currentProfile?.id && String(actualSenderId) === String(currentProfile.id)) continue;
            const sr = parseStoryReplyPayload(f.lastMessage);
            const preview = sr ? ("Replied to story: " + (sr.text || "")) : (f.lastMessage || (getAppLang() === "id" ? "Pesan baru" : "New message"));
            const senderDisplay = (f.profile?.display_name || "").trim() || f.id || "Friend";
            showIncomingMessageToast({
              title: senderDisplay,
              preview,
              mode: "friend",
              chatId: f.conversationId,
              senderId: actualSenderId,
              createdAt: f.lastMessageAt || ""
            });
          }
        }
        for (const g of friendsOverviewCache.groups) {
          const key = "g:" + g.id;
          const ts = Date.parse(g.lastMessageAt || 0) || 0;
          nextTimestamps.set(key, ts);
          if (!isInitial && ts > (knownChatTimestamps.get(key) || 0) && isGroupUnread(g)) {
            const senderMem = (g.members || []).find((m) => m.id === g.lastSenderId);
            let senderLabel = (senderMem?.display_name || "").trim();
            let previewText = g.lastMessage || (getAppLang() === "id" ? "Pesan baru" : "New message");
            const colonIdx = previewText.indexOf(": ");
            if (colonIdx > 0 && colonIdx <= 32) {
              if (!senderLabel) senderLabel = previewText.slice(0, colonIdx).trim();
              previewText = previewText.slice(colonIdx + 2);
            }
            const toastTitle = senderLabel ? `${g.name || "Group"} · ${senderLabel}` : (g.name || "Group");
            showIncomingMessageToast({
              title: toastTitle,
              preview: previewText || (getAppLang() === "id" ? "Pesan baru" : "New message"),
              mode: "group",
              chatId: g.id,
              senderId: g.lastSenderId,
              createdAt: g.lastMessageAt || ""
            });
          }
        }
        knownChatTimestamps = nextTimestamps;

        updateFriendsBadgeUI();
        if ($("hubScreen")?.classList.contains("active") && activeHubTab === "chats") {
          renderFriendsScreenList();
        }
        return friendsOverviewCache;
      }
    } catch (err) {
      console.warn("Friends overview failed:", err.message);
    }
    return null;
  })();
  try {
    return await inFlightOverviewPromise;
  } finally {
    inFlightOverviewPromise = null;
  }
}

function startFriendsOverviewLoop() {
  if (friendsOverviewTimer) clearInterval(friendsOverviewTimer);
  refreshFriendsOverview();
  friendsOverviewTimer = setInterval(() => {
    if (currentProfile?.id && !document.hidden) {
      refreshFriendsOverview();
    }
  }, 3000);
}

async function disconnectFriendChatChannel() {
  if (friendPollTimer) {
    clearInterval(friendPollTimer);
    friendPollTimer = null;
  }
  friendRealtimeReady = false;
  if (friendChannel) {
    const oldCh = friendChannel;
    friendChannel = null;
    try {
      await supabase.removeChannel(oldCh);
    } catch {}
  }
}

let userProfilePrevScreen = "hubScreen";
let userProfileReturnHandler = null;
let activeVisitedProfile = null;
let userProfFollowInFlight = false;

const ICON_USER_PLUS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="17" y1="11" x2="23" y2="11"/></svg>';
const ICON_USER_MINUS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="17" y1="11" x2="23" y2="11"/></svg>';

function closeUserProfileScreen() {
  const details = $("userProfileMenuDetails");
  if (details) details.open = false;
  const target = userProfilePrevScreen || "hubScreen";
  const ret = userProfileReturnHandler;
  userProfileReturnHandler = null;
  // Avoid racing history.go(-1) with reopening a return modal (e.g. Group Info)
  if (typeof ret === "function") {
    const idx = strangerNavStack.lastIndexOf("userProfileScreen");
    if (idx !== -1) strangerNavStack.splice(idx, 1);
  } else {
    syncPopBackSentinel("userProfileScreen");
  }
  const prevFlag = isHandlingPopstate;
  isHandlingPopstate = true;
  try {
    showScreen(target);
  } finally {
    isHandlingPopstate = prevFlag;
  }
  if (typeof ret === "function") {
    ret();
    // Only push a sentinel when returning via UI button (not during popstate),
    // because popstate already landed naturally on the kept "appModal" history entry.
    if (!isHandlingPopstate) {
      try {
        pushBackSentinel("appModal");
      } catch {}
    }
  }
}

function bindUserProfileScreenEvents() {
  if ($("userProfileBackBtn") && !$("userProfileBackBtn")._bound) {
    $("userProfileBackBtn")._bound = true;
    $("userProfileBackBtn").addEventListener("click", () => {
      closeUserProfileScreen();
    });
  }

  if ($("userProfAvatarWrap") && !$("userProfAvatarWrap")._bound) {
    $("userProfAvatarWrap")._bound = true;
    $("userProfAvatarWrap").addEventListener("click", () => {
      const prof = activeVisitedProfile;
      if (!prof?.id) return;
      const relCtx = {
        isOwner: prof.id === currentProfile?.id,
        isFollowingTarget: Boolean((friendsOverviewCache.friends || []).some((f) => f.id === prof.id) || (friendsOverviewCache.outgoingIds || []).includes(prof.id)),
        isMutual: Boolean((friendsOverviewCache.friends || []).some((f) => f.id === prof.id))
      };
      const showAvatar = canViewerSeeField(getEffectivePrivacyLevel(prof, "privacy_avatar"), relCtx);
      const url = showAvatar ? prof.avatar_url : null;
      if (url && typeof openFullscreenPhoto === "function") {
        openFullscreenPhoto(url);
      }
    });
  }
}

async function openUserMiniProfile(targetId, fallbackName = "Stranger", fallbackAvatar = null) {
  const cleanId = String(targetId || "").trim();
  if (!cleanId || cleanId === currentProfile?.id) return;

  bindUserProfileScreenEvents();

  const activeScreenEl = document.querySelector(".screen.active");
  if (activeScreenEl && activeScreenEl.id !== "userProfileScreen") {
    userProfilePrevScreen = activeScreenEl.id;
  }
  if (typeof modalReturnHandler === "function") {
    userProfileReturnHandler = modalReturnHandler;
    modalReturnHandler = null;
  }
  if ($("appModal") && !$("appModal").hidden) {
    closeModal(null, { keepSentinel: Boolean(userProfileReturnHandler), skipPopHistory: true });
  }

  let prof = {
    id: cleanId,
    display_name: fallbackName,
    avatar_url: fallbackAvatar,
    bio: "",
    followers_count: 0,
    following_count: 0,
    likes_count: 0
  };
  activeVisitedProfile = prof;

  const paintUserProf = () => {
    const name = (prof.display_name || "").trim() || "Stranger";
    const relCtx = {
      isOwner: cleanId === currentProfile?.id,
      isFollowingTarget: Boolean((friendsOverviewCache.friends || []).some((f) => f.id === cleanId) || (friendsOverviewCache.outgoingIds || []).includes(cleanId)),
      isMutual: Boolean((friendsOverviewCache.friends || []).some((f) => f.id === cleanId))
    };
    const showAvatar = canViewerSeeField(getEffectivePrivacyLevel(prof, "privacy_avatar"), relCtx);
    const showId = canViewerSeeField(getEffectivePrivacyLevel(prof, "privacy_id"), relCtx);
    const showGender = canViewerSeeField(getEffectivePrivacyLevel(prof, "privacy_gender"), relCtx);
    const showBirthday = canViewerSeeField(getEffectivePrivacyLevel(prof, "privacy_birthday"), relCtx);

    if ($("userProfileHeaderName")) $("userProfileHeaderName").textContent = name;
    if ($("userProfDisplayName")) $("userProfDisplayName").textContent = name;
    if ($("userProfIdCode")) $("userProfIdCode").textContent = showId ? cleanId : "str-******";
    if ($("userProfBioText")) $("userProfBioText").textContent = (prof.bio || "").trim() || t("prof_no_bio");
    if ($("userProfFollowersVal")) $("userProfFollowersVal").textContent = String(Number(prof.followers_count) || 0);
    if ($("userProfFollowingVal")) $("userProfFollowingVal").textContent = String(Number(prof.following_count) || 0);
    if ($("userProfLikesVal")) $("userProfLikesVal").textContent = String(Number(prof.likes_count) || 0);
    renderAvatarElement($("userProfAvatarImg"), $("userProfAvatarFallback"), showAvatar ? prof.avatar_url : null);
    renderPersonalMetaChips(
      $("userProfPersonalMetaRow"),
      showGender ? getEffectiveProfileField(prof, "gender") : "",
      showBirthday ? getEffectiveProfileField(prof, "birthday") : ""
    );
    if (prof?.id && typeof loadProfilePosts === "function") {
      loadProfilePosts(prof.id, $("userProfVideoGrid"), {
        isMine: prof.id === currentProfile?.id,
        authorName: name,
        authorAvatar: showAvatar ? prof.avatar_url : null
      });
    }
  };

  paintUserProf();
  if ($("userProfStatus")) $("userProfStatus").textContent = "";
  showScreen("userProfileScreen");

  let existingFriend = (friendsOverviewCache.friends || []).find((f) => f.id === cleanId);
  let isFollowingTarget = Boolean(existingFriend) || (friendsOverviewCache.outgoingIds || []).includes(cleanId);
  let followsMe = Boolean(existingFriend) || (friendsOverviewCache.incomingRequests || []).some((r) => r.senderId === cleanId);
  let isMutualTarget = Boolean(existingFriend) || (isFollowingTarget && followsMe);
  let followersVal = Number(prof.followers_count) || 0;
  let followActionSeq = 0;

  const syncFollowUI = () => {
    const isId = getAppLang() === "id";
    const followBtn = $("userProfFollowBtn");
    const msgBtn = $("userProfMsgBtn");
    const badgeEl = $("userProfRelBadge");
    if (isMutualTarget) {
      if (followBtn) {
        followBtn.className = "sp-action-pill-btn is-secondary";
        followBtn.innerHTML = `${ICON_USER_MINUS_SVG}<span>${isId ? "Mengikuti" : "Following"}</span>`;
        followBtn.setAttribute("aria-label", isId ? "Berhenti ikuti" : "Unfollow");
        followBtn.title = isId ? "Berhenti ikuti" : "Unfollow";
      }
      if (msgBtn) msgBtn.hidden = false;
      if (badgeEl) {
        badgeEl.textContent = isId ? "Saling ikuti" : "Mutual";
        badgeEl.hidden = false;
      }
    } else if (isFollowingTarget) {
      if (followBtn) {
        followBtn.className = "sp-action-pill-btn is-secondary is-full";
        followBtn.innerHTML = `${ICON_USER_MINUS_SVG}<span>${isId ? "Mengikuti" : "Following"}</span>`;
        followBtn.setAttribute("aria-label", isId ? "Berhenti ikuti" : "Unfollow");
        followBtn.title = isId ? "Berhenti ikuti" : "Unfollow";
      }
      if (msgBtn) msgBtn.hidden = true;
      if (badgeEl) {
        badgeEl.textContent = isId ? "Mengikuti" : "Following";
        badgeEl.hidden = false;
      }
    } else {
      if (followBtn) {
        const label = followsMe
          ? (isId ? "Ikuti Balik" : "Follow Back")
          : (isId ? "Ikuti" : "Follow");
        followBtn.className = "sp-action-pill-btn is-primary is-full";
        followBtn.innerHTML = `${ICON_USER_PLUS_SVG}<span>${label}</span>`;
        followBtn.setAttribute("aria-label", label);
        followBtn.title = label;
      }
      if (msgBtn) msgBtn.hidden = true;
      if (badgeEl) {
        badgeEl.textContent = followsMe ? (isId ? "Mengikutimu" : "Follows you") : "";
        badgeEl.hidden = !followsMe;
      }
    }
  };

  syncFollowUI();

  const blockBtn = $("userProfileBlockBtn");
  const blockLabel = $("userProfileBlockLabel");
  if (blockLabel) blockLabel.textContent = isUserBlocked(cleanId) ? (getAppLang() === "id" ? "Buka Blokir" : "Unblock") : (getAppLang() === "id" ? "Blokir" : "Block");
  if (blockBtn) {
    blockBtn.onclick = () => {
      const details = $("userProfileMenuDetails");
      if (details) details.open = false;
      if (isUserBlocked(cleanId)) {
        unblockUser(cleanId);
        if (blockLabel) blockLabel.textContent = getAppLang() === "id" ? "Blokir" : "Block";
        if ($("userProfStatus")) $("userProfStatus").textContent = (getAppLang() === "id" ? "Blokir pengguna dibuka." : "User unblocked.");
      } else {
        blockUser(cleanId, prof.display_name);
        if (blockLabel) blockLabel.textContent = getAppLang() === "id" ? "Buka Blokir" : "Unblock";
        if ($("userProfStatus")) $("userProfStatus").textContent = (getAppLang() === "id" ? "Pengguna diblokir." : "User blocked.");
      }
    };
  }

  const msgBtn = $("userProfMsgBtn");
  if (msgBtn) {
    msgBtn.onclick = () => {
      if (existingFriend) {
        userProfileReturnHandler = null;
        openFriendChat(existingFriend);
      }
    };
  }

  const followBtn = $("userProfFollowBtn");
  if (followBtn) {
    followBtn.onclick = async () => {
      if (userProfFollowInFlight) return;
      userProfFollowInFlight = true;
      followBtn.disabled = true;
      const mySeq = ++followActionSeq;
      const wasFollowing = isFollowingTarget;
      const wasMutual = isMutualTarget;
      try {
        const res = await callFriendsApi(wasFollowing ? "unfollow" : "follow", { targetId: cleanId });
        if (activeVisitedProfile?.id !== cleanId || mySeq !== followActionSeq) return;

        // Update state immediately from server response (never revert on stale overview)
        if (wasFollowing) {
          isFollowingTarget = false;
          isMutualTarget = false;
          existingFriend = null;
          friendsOverviewCache.outgoingIds = (friendsOverviewCache.outgoingIds || []).filter((id) => id !== cleanId);
          friendsOverviewCache.friends = (friendsOverviewCache.friends || []).filter((f) => f.id !== cleanId);
          if (wasMutual) {
            followsMe = true;
            if (!Array.isArray(friendsOverviewCache.incomingRequests)) friendsOverviewCache.incomingRequests = [];
            if (!friendsOverviewCache.incomingRequests.some((r) => r.senderId === cleanId)) {
              friendsOverviewCache.incomingRequests.push({ senderId: cleanId, display_name: prof.display_name, avatar_url: prof.avatar_url });
            }
          }
        } else {
          isFollowingTarget = true;
          if (!Array.isArray(friendsOverviewCache.outgoingIds)) friendsOverviewCache.outgoingIds = [];
          if (!friendsOverviewCache.outgoingIds.includes(cleanId)) {
            friendsOverviewCache.outgoingIds.push(cleanId);
          }
          if (res?.isMutual || res?.status === "accepted") {
            followsMe = true;
            isMutualTarget = true;
            existingFriend = existingFriend || {
              id: cleanId,
              conversationId: res?.conversationId || null,
              display_name: prof.display_name,
              avatar_url: prof.avatar_url || null
            };
          } else {
            isMutualTarget = false;
            existingFriend = null;
          }
        }

        if (typeof res?.targetFollowersCount === "number") {
          followersVal = res.targetFollowersCount;
        } else {
          followersVal = Math.max(0, followersVal + (wasFollowing ? -1 : 1));
        }
        prof.followers_count = followersVal;
        if ($("userProfFollowersVal")) $("userProfFollowersVal").textContent = String(followersVal);

        if (typeof res?.myFollowingCount === "number" && currentProfile) {
          currentProfile.following_count = res.myFollowingCount;
          if ($("hubFollowingCount")) $("hubFollowingCount").textContent = String(res.myFollowingCount);
        }

        syncFollowUI();
        if ($("userProfStatus")) {
          $("userProfStatus").textContent = wasFollowing
            ? (getAppLang() === "id" ? "Berhenti mengikuti." : "Unfollowed.")
            : (res?.isMutual || res?.status === "accepted")
            ? (getAppLang() === "id" ? "Saling mengikuti! Kalian sekarang berteman." : "Mutual follow! You are now friends.")
            : (getAppLang() === "id" ? "Diikuti!" : "Followed!");
        }

        // Refresh overview in background to sync conversationId; only apply if still latest action
        refreshFriendsOverview().then(() => {
          if (activeVisitedProfile?.id !== cleanId || mySeq !== followActionSeq) return;
          const refreshedFriend = (friendsOverviewCache.friends || []).find((f) => f.id === cleanId);
          if (!wasFollowing) {
            if (refreshedFriend) {
              existingFriend = refreshedFriend;
              isFollowingTarget = true;
              followsMe = true;
              isMutualTarget = true;
            }
          } else if (!refreshedFriend) {
            existingFriend = null;
            isFollowingTarget = false;
            isMutualTarget = false;
          }
          syncFollowUI();
        }).catch(() => {});
      } catch (err) {
        if ($("userProfStatus")) $("userProfStatus").textContent = err.message || (getAppLang() === "id" ? "Tindakan gagal." : "Action failed.");
      } finally {
        userProfFollowInFlight = false;
        followBtn.disabled = false;
      }
    };
  }

  try {
    const [apiRes, followCountsRes, rpcRes, directRes] = await Promise.allSettled([
      callProfileApi("get_public_profile", { targetId: cleanId }),
      callFriendsApi("get_follow_counts", { targetId: cleanId }),
      supabase.rpc("get_profile_privacy_meta", { p_target_id: cleanId }),
      supabase
        .from("stranger_profiles")
        .select("gender, birthday, privacy_avatar, privacy_id, privacy_gender, privacy_birthday")
        .eq("id", cleanId)
        .maybeSingle()
    ]);
    if (activeVisitedProfile?.id !== cleanId) return;
    let updated = false;
    if (apiRes.status === "fulfilled" && apiRes.value?.profile) {
      prof = { ...prof, ...apiRes.value.profile };
      followersVal = Number(prof.followers_count) || 0;
      updated = true;
    }
    if (followCountsRes.status === "fulfilled" && followCountsRes.value?.success) {
      if (typeof followCountsRes.value.followersCount === "number") {
        prof.followers_count = followCountsRes.value.followersCount;
        followersVal = followCountsRes.value.followersCount;
        updated = true;
      }
      if (typeof followCountsRes.value.followingCount === "number") {
        prof.following_count = followCountsRes.value.followingCount;
        updated = true;
      }
    }
    const rpcRow = (rpcRes.status === "fulfilled" && !rpcRes.value?.error)
      ? (Array.isArray(rpcRes.value?.data) ? rpcRes.value.data[0] : rpcRes.value?.data)
      : null;
    const directRow = (directRes.status === "fulfilled" && !directRes.value?.error)
      ? directRes.value?.data
      : null;
    const m = rpcRow || directRow;
    if (m && typeof m === "object") {
      prof = {
        ...prof,
        gender: m.gender ?? prof.gender ?? "",
        birthday: m.birthday ?? prof.birthday ?? "",
        privacy_avatar: m.privacy_avatar || "everyone",
        privacy_id: m.privacy_id || "everyone",
        privacy_gender: m.privacy_gender || "everyone",
        privacy_birthday: m.privacy_birthday || "everyone"
      };
      updated = true;
    }
    if (updated) {
      userPrivacyMetaCache.set(cleanId, {
        gender: prof.gender || "",
        birthday: prof.birthday || "",
        privacy_avatar: prof.privacy_avatar || "everyone",
        privacy_id: prof.privacy_id || "everyone",
        privacy_gender: prof.privacy_gender || "everyone",
        privacy_birthday: prof.privacy_birthday || "everyone",
        fetchedAt: Date.now()
      });
      activeVisitedProfile = prof;
      paintUserProf();
      refreshVisiblePrivacyAvatars(cleanId);
    }
  } catch {}
}

bindUserProfileScreenEvents();

let activeFriendsScreenTab = "chats";

function formatChatRowTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    return `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`;
  }
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  const isYesterday =
    d.getFullYear() === yest.getFullYear() &&
    d.getMonth() === yest.getMonth() &&
    d.getDate() === yest.getDate();
  if (isYesterday) return t("time_yesterday");
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function renderFriendsScreenList() {
  const listContainer = $("friendsScreenList");
  const chatsTabBtn = $("friendsTabChatsBtn");
  const reqsTabBtn = $("friendsTabRequestsBtn");
  const titleEl = $("friendsScreenTitle");
  if (!listContainer) return;

  const friends = friendsOverviewCache.friends || [];
  const groups = friendsOverviewCache.groups || [];
  const reqs = friendsOverviewCache.incomingRequests || [];
  const totalChats = friends.length + groups.length;

  if (chatsTabBtn) {
    const lbl = $("friendsTabChatsLabel");
    if (lbl) lbl.textContent = t("hub_chats");
    chatsTabBtn.classList.toggle("is-active", activeFriendsScreenTab === "chats");
  }
  if (reqsTabBtn) {
    const cnt = $("friendsTabReqsCount");
    if (cnt) cnt.textContent = t("hub_notifications");
    reqsTabBtn.classList.toggle("is-active", activeFriendsScreenTab === "requests");
  }
  if (titleEl) {
    titleEl.textContent = activeFriendsScreenTab === "requests" ? t("hub_follow_back") : t("hub_friend_chat");
  }
  if ($("hubTopbarTitle") && activeHubTab === "chats") {
    $("hubTopbarTitle").textContent = activeFriendsScreenTab === "requests" ? t("hub_notifications") : t("nav_chats");
  }
  const showFabList = activeHubTab === "chats" && activeFriendsScreenTab === "chats";
  if ($("newGroupBtn")) {
    $("newGroupBtn").hidden = !showFabList;
  }
  if ($("chatsFabWrap")) {
    $("chatsFabWrap").hidden = !showFabList;
  }
  if ($("profileFabWrap")) {
    $("profileFabWrap").hidden = activeHubTab !== "profile";
  }
  if (!showFabList && typeof setChatsFabOpen === "function") {
    setChatsFabOpen(false);
  }

  if (activeFriendsScreenTab === "chats") {
    const hasActiveRandomChat = Boolean(conversationId);
    const hasRandomUnread = Boolean(hasActiveRandomChat && Number(randomBgUnreadCount) > 0);
    const activeRandomLabel = (partnerProfile?.display_name && partnerProfile.display_name.trim())
      ? partnerProfile.display_name.trim()
      : "Random Chat";
    const activeRandomRowHtml = hasActiveRandomChat ? `
      <button type="button" class="friend-list-row is-active-random-row${hasRandomUnread ? " is-unread" : ""}" data-resume-random-chat="1">
        <div class="friend-avatar-wrap">
          <div class="avatar-preview-circle small is-random-logo">
            <img src="./icon-192.png?v=20261443" alt="STRANGER">
          </div>
          <span class="random-row-live-dot" aria-hidden="true"></span>
        </div>
        <div class="friend-row-meta">
          <strong>${escapeHtmlText(activeRandomLabel)}<span class="random-live-pill">LIVE</span></strong>
          <small class="random-row-subtitle">${hasRandomUnread ? "New message · Tap to open" : "Ongoing random chat · Tap to resume"}</small>
        </div>
        <div class="friend-row-right random-row-right">
          ${hasRandomUnread ? '<span class="friend-row-unread-dot random-row-unread-dot" aria-label="Unread random chat message"></span>' : ""}
          <span class="random-row-resume-arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </span>
        </div>
      </button>` : "";

    if (totalChats === 0) {
      if (hasActiveRandomChat) {
        listContainer.innerHTML = `<div class="friends-list-stack">${activeRandomRowHtml}</div><div class="friends-empty-state">${getAppLang() === "id" ? "Belum ada teman saling ikuti. Ikuti seseorang di Chat Global atau obrolan 1-lawan-1 dan minta mereka mengikuti balik." : "No mutual friends yet. Follow someone in Global Chat or 1-on-1 chat and have them follow you back."}</div>`;
        listContainer.querySelector("[data-resume-random-chat]")?.addEventListener("click", () => {
          if (conversationId) openChat(conversationId);
        });
      } else {
        listContainer.innerHTML = `<div class="friends-empty-state">${getAppLang() === "id" ? "Belum ada teman saling ikuti. Ikuti seseorang di Chat Global atau obrolan 1-lawan-1 dan minta mereka mengikuti balik." : "No mutual friends yet. Follow someone in Global Chat or 1-on-1 chat and have them follow you back."}</div>`;
      }
      return;
    }

    const pinnedSet = getPinnedChatsSet();
    const combined = [
      ...groups.map((g, gIdx) => ({
        kind: "group",
        idx: gIdx,
        item: g,
        pinKey: "g:" + g.id,
        pinned: pinnedSet.has("g:" + g.id),
        ts: Date.parse(g.lastMessageAt || g.createdAt || 0) || 0
      })),
      ...friends.map((f, fIdx) => ({
        kind: "friend",
        idx: fIdx,
        item: f,
        pinKey: "f:" + f.conversationId,
        pinned: pinnedSet.has("f:" + f.conversationId),
        ts: Date.parse(f.lastMessageAt || 0) || 0
      }))
    ].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (b.ts !== a.ts) return b.ts - a.ts;
      const aName = (a.kind === "group" ? a.item?.name : a.item?.profile?.display_name) || "";
      const bName = (b.kind === "group" ? b.item?.name : b.item?.profile?.display_name) || "";
      return aName.localeCompare(bName);
    });

    listContainer.innerHTML = '<div class="friends-list-stack">' + activeRandomRowHtml + combined.map((entry) => {
      if (entry.kind === "group") {
        const g = entry.item;
        const myStatus = g.myStatus || "active";
        const isKicked = myStatus === "kicked";
        const isPendingRejoin = myStatus === "rejoin_requested";
        const reqCount = Array.isArray(g.rejoinRequests) ? g.rejoinRequests.length : 0;
        const kickReqCount = Number(g.kickRequestCount) || 0;
        const unread = !isKicked && !isPendingRejoin && isGroupUnread(g);
        const unreadNum = Number(g.unreadCount) > 0 ? Number(g.unreadCount) : 1;
        const staffUnreadNum = !isKicked && !isPendingRejoin ? getEffectiveGroupStaffUnreadCount(g) : 0;
        const memberCount = Number(g.memberCount) || (Array.isArray(g.members) ? g.members.length : 1);
        const formatPreviewHtml = (rawText, { isGroup = false } = {}) => {
          const text = String(rawText || "");
          if (!text) return "";
          if (isGroup) {
            const colonIdx = text.indexOf(": ");
            if (colonIdx > 0 && colonIdx <= 32) {
              const senderPrefix = text.slice(0, colonIdx + 2);
              const rest = text.slice(colonIdx + 2);
              if (rest.startsWith("Replied to story: ")) {
                return `<span class="chat-preview-label">${escapeHtmlText(senderPrefix + "Replied to story: ")}</span>${escapeHtmlText(rest.slice(18))}`;
              }
              if (rest === "Replied to story") {
                return `<span class="chat-preview-label">${escapeHtmlText(senderPrefix + "Replied to story")}</span>`;
              }
              const mediaRest = rest === "Video"
                ? `<span class="chat-media-preview"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4V8z"/></svg>Video</span>`
                : rest === "Photo"
                ? `<span class="chat-media-preview"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>${getAppLang() === "id" ? "Foto" : "Photo"}</span>`
                : rest === "Voice note"
                ? `<span class="chat-media-preview"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v5"/></svg>Voice note</span>`
                : escapeHtmlText(rest);
              return `<span class="chat-preview-label">${escapeHtmlText(senderPrefix)}</span>${mediaRest}`;
            }
          }
          let label = "";
          let body = text;
          if (body.startsWith("You: ")) {
            label += getAppLang() === "id" ? "Kamu: " : "You: ";
            body = body.slice(5);
          }
          if (body.startsWith("Replied to story: ")) {
            label += "Replied to story: ";
            body = body.slice(18);
          } else if (body === "Replied to story") {
            label += "Replied to story";
            body = "";
          }
          const mediaPreviewChip = (txt) => {
            if (txt === "Video") {
              return `<span class="chat-media-preview"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4V8z"/></svg>Video</span>`;
            }
            if (txt === "Photo") {
              return `<span class="chat-media-preview"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>${getAppLang() === "id" ? "Foto" : "Photo"}</span>`;
            }
            if (txt === "Voice note") {
              return `<span class="chat-media-preview"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v5"/></svg>Voice note</span>`;
            }
            return escapeHtmlText(txt);
          };
          if (label) {
            return `<span class="chat-preview-label">${escapeHtmlText(label)}</span>${mediaPreviewChip(body)}`;
          }
          return mediaPreviewChip(text);
        };
        const previewHtml = isKicked
          ? escapeHtmlText("You were removed from this group")
          : isPendingRejoin
          ? escapeHtmlText("Rejoin request sent · Waiting for admin")
          : g.isNewlyAdded
          ? escapeHtmlText("You were added to this group · Tap to open")
          : (() => {
              const gCleared = getGroupClearedAt(g.id);
              const gMsgTs = Date.parse(g.lastMessageAt || 0);
              if (gCleared && Number.isFinite(gMsgTs) && gMsgTs <= gCleared) {
                return escapeHtmlText(`${memberCount} ${t("grp_members_lower")}`);
              }
              return g.lastMessage ? formatPreviewHtml(g.lastMessage, { isGroup: true }) : escapeHtmlText(`${memberCount} ${t("grp_members_lower")}`);
            })();
        const reqBadges = `${reqCount > 0 ? `<span class="group-status-pill is-req">${reqCount} req</span>` : ""}${kickReqCount > 0 ? `<span class="group-status-pill is-kick-req">${kickReqCount} req</span>` : ""}`;
        const statusPill = isKicked
          ? `<span class="group-status-pill is-kicked">${getAppLang() === "id" ? "Dikeluarkan" : "Removed"}</span>`
          : isPendingRejoin
          ? `<span class="group-status-pill is-pending">${getAppLang() === "id" ? "Menunggu" : "Pending"}</span>`
          : reqBadges
          ? reqBadges
          : g.isNewlyAdded
          ? `<span class="group-status-pill is-new">${getAppLang() === "id" ? "Baru" : "New"}</span>`
          : "";
        return `
        <button type="button" class="friend-list-row${(unread || staffUnreadNum > 0) ? " is-unread" : ""}" data-open-group="${entry.idx}">
          <div class="friend-avatar-wrap">
            <div class="avatar-preview-circle small">
              <img id="groupRowImg_${entry.idx}" alt="Group photo" hidden>
              <span id="groupRowFb_${entry.idx}" class="avatar-fallback"><svg class="avatar-empty-svg is-group" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c0-3.2 2.7-5.5 6-5.5s6 2.3 6 5.5"/><circle cx="17" cy="9.5" r="2.6"/><path d="M16.5 14.3c2.6.2 4.5 2.1 4.5 4.7"/></svg></span>
            </div>
          </div>
          <div class="friend-row-meta">
            <strong>${escapeHtmlText(g.name || "Group")}<span class="group-badge-pill">${getAppLang() === "id" ? "GRUP" : "GROUP"}</span>${g.isMuted ? `<span class="friend-row-mute-badge" title="Muted" aria-label="Group muted"><svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg></span>` : ""}${statusPill}${entry.pinned ? `<span class="friend-row-pin-badge" title="Pinned" aria-label="Pinned"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg></span>` : ""}</strong>
            <small>${previewHtml}</small>
          </div>
          <div class="friend-row-right">
            ${g.lastMessageAt ? `<span class="friend-row-time">${escapeHtmlText(formatChatRowTime(g.lastMessageAt))}</span>` : ""}
            <span class="friend-row-badges">${staffUnreadNum > 0 ? `<span class="friend-row-staff-unread-badge" title="Staff Room unread" aria-label="${staffUnreadNum} unread staff messages"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>${staffUnreadNum > 99 ? "99+" : staffUnreadNum}</span>` : ""}${unread ? `<span class="friend-row-unread-badge" aria-label="${unreadNum} unread messages">${unreadNum > 99 ? "99+" : unreadNum}</span>` : ""}</span>
          </div>
        </button>`;
      }
      const f = entry.item;
      const idx = entry.idx;
      const unread = isFriendUnread(f);
      const friendUnreadNum = Number(f.unreadCount) > 0 ? Number(f.unreadCount) : 1;
      const friendPreviewHtml = (() => {
        const clearedAt = getFriendClearedAt(f.conversationId);
        const msgTs = Date.parse(f.lastMessageAt || 0);
        if (clearedAt && Number.isFinite(msgTs) && msgTs <= clearedAt) return "";
        if (!f.lastMessage) return "";
        const sr = parseStoryReplyPayload(f.lastMessage);
        const baseText = sr ? (sr.text ? ("Replied to story: " + sr.text) : "Replied to story") : f.lastMessage;
        let label = "";
        let body = baseText;
        if (body.startsWith("Replied to story: ")) {
          label += "Replied to story: ";
          body = body.slice(18);
        } else if (body === "Replied to story") {
          label += "Replied to story";
          body = "";
        }
        if (label) {
          return `<span class="chat-preview-label">${escapeHtmlText(label)}</span>${escapeHtmlText(body)}`;
        }
        if (baseText === "Video") {
          return `<span class="chat-media-preview"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4V8z"/></svg>Video</span>`;
        }
        if (baseText === "Photo") {
          return `<span class="chat-media-preview"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>${getAppLang() === "id" ? "Foto" : "Photo"}</span>`;
        }
        if (baseText === "Voice note") {
          return `<span class="chat-media-preview"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v5"/></svg>Voice note</span>`;
        }
        return escapeHtmlText(baseText);
      })();
      return `
      <button type="button" class="friend-list-row${unread ? " is-unread" : ""}" data-open-friend="${idx}">
        <div class="friend-avatar-wrap">
          <div class="avatar-preview-circle small">
            <img id="friendRowImg_${idx}" alt="Friend photo" hidden>
            <span id="friendRowFb_${idx}" class="avatar-fallback"><svg class="avatar-empty-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg></span>
          </div>
          <span class="friend-avatar-online-dot${onlineUsersSet.has(f.id) ? "" : " is-offline"}" aria-label="${onlineUsersSet.has(f.id) ? "Online" : "Offline"}"></span>
        </div>
        <div class="friend-row-meta">
          <strong>${escapeHtmlText((f.profile?.display_name || "").trim() || "Stranger")}${entry.pinned ? '<span class="friend-row-pin-badge" title="Pinned" aria-label="Pinned"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg></span>' : ""}</strong>
          <small>${friendPreviewHtml}</small>
        </div>
        <div class="friend-row-right">
          ${f.lastMessageAt ? `<span class="friend-row-time">${escapeHtmlText(formatChatRowTime(f.lastMessageAt))}</span>` : ""}
          ${unread ? `<span class="friend-row-unread-badge" aria-label="${friendUnreadNum} unread messages">${friendUnreadNum > 99 ? "99+" : friendUnreadNum}</span>` : ""}
        </div>
      </button>
    `;
    }).join("") + "</div>";

    friends.forEach((f, idx) => {
      renderAvatarElement($(`friendRowImg_${idx}`), $(`friendRowFb_${idx}`), getVisibleUserAvatarUrl(f.id, f.profile?.avatar_url));
    });
    groups.forEach((g, idx) => {
      renderAvatarElement($(`groupRowImg_${idx}`), $(`groupRowFb_${idx}`), g.avatar_url);
    });

    const CHAT_MENU_ICONS = {
      pin: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`,
      unfollow: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="23" y1="11" x2="17" y2="11"/></svg>`,
      leave: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
      trash: `<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`
    };

    const attachChatRowMenuGesture = (btn, buildItems) => {
      let holdTimer = null;
      let held = false;
      const openMenu = () => {
        const items = buildItems();
        if (items.length) openRowActionMenu(btn, items);
      };
      btn.addEventListener("touchstart", () => {
        held = false;
        holdTimer = setTimeout(() => {
          held = true;
          try { navigator.vibrate?.(35); } catch {}
          openMenu();
        }, 480);
      }, { passive: true });
      const cancelHold = () => {
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      };
      btn.addEventListener("touchend", cancelHold);
      btn.addEventListener("touchmove", cancelHold);
      btn.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        openMenu();
      });
      return () => held;
    };

    listContainer.querySelectorAll("[data-open-friend]").forEach((btn) => {
      const idx = Number(btn.getAttribute("data-open-friend"));
      const friend = friends[idx];
      const convId = friend?.conversationId || "";
      const friendId = friend?.id || "";
      const chatKey = convId ? "f:" + convId : "";
      const friendName = (friend?.profile?.display_name || "").trim() || "Friend";
      const wasHeld = chatKey
        ? attachChatRowMenuGesture(btn, () => {
            const pinned = isChatPinned(chatKey);
            return [
              {
                label: pinned ? t("menu_unpin_chat") : t("menu_pin_chat"),
                icon: CHAT_MENU_ICONS.pin,
                onClick: () => {
                  toggleChatPinned(chatKey);
                  renderFriendsScreenList();
                }
              },
              {
                label: t("menu_unfollow"),
                icon: CHAT_MENU_ICONS.unfollow,
                danger: true,
                onClick: async () => {
                  const confirmed = await showConfirmation(
                    "Unfollow",
                    `Unfollow ${friendName}? This chat will be removed from your list.`,
                    "Unfollow"
                  );
                  if (!confirmed) return;
                  if (convId) {
                    setFriendClearedAt(convId, Date.now());
                    friendChatMemoryCache.delete(convId);
                  }
                  try {
                    if (friendId) await callFriendsApi("unfollow", { targetId: friendId });
                    if (activeChatMode === "friend" && activeFriendChat?.id === friendId) {
                      handleChatBackToHub();
                    }
                    await refreshFriendsOverview();
                    renderFriendsScreenList();
                  } catch (err) {
                    await showModal("Error", `<p>${escapeHtmlText(err.message || (getAppLang() === "id" ? "Gagal berhenti mengikuti." : "Failed to unfollow."))}</p>`, [{ label: "OK", value: true, className: "primary" }]);
                  }
                }
              }
            ];
          })
        : () => false;
      btn.addEventListener("click", () => {
        if (wasHeld()) return;
        if (friend) openFriendChat(friend);
      });
    });
    listContainer.querySelector("[data-resume-random-chat]")?.addEventListener("click", () => {
      if (conversationId) openChat(conversationId);
    });
    listContainer.querySelectorAll("[data-open-group]").forEach((btn) => {
      const idx = Number(btn.getAttribute("data-open-group"));
      const group = groups[idx];
      const groupId = group?.id || "";
      const chatKey = groupId ? "g:" + groupId : "";
      const groupName = group?.name || "Group";
      const isKicked = group?.myStatus === "kicked";
      const wasHeld = chatKey
        ? attachChatRowMenuGesture(btn, () => {
            if (isKicked) {
              return [
                {
                  label: t("grp_delete"),
                  icon: CHAT_MENU_ICONS.trash,
                  danger: true,
                  onClick: async () => {
                    const confirmed = await showConfirmation(
                      "Delete Group",
                      `Remove "${groupName}" from your Chats list?`,
                      "Delete"
                    );
                    if (!confirmed) return;
                    try {
                      await callFriendsApi("dismiss_kicked_group", { groupId });
                    } catch (err) {
                      console.warn("dismiss_kicked_group error:", err.message);
                    }
                    deleteGroupRoomCaches(groupId);
                    await refreshFriendsOverview();
                    renderFriendsScreenList();
                  }
                }
              ];
            }
            const pinned = isChatPinned(chatKey);
            return [
              {
                label: pinned ? t("menu_unpin_chat") : t("menu_pin_chat"),
                icon: CHAT_MENU_ICONS.pin,
                onClick: () => {
                  toggleChatPinned(chatKey);
                  renderFriendsScreenList();
                }
              },
              {
                label: t("grp_leave"),
                icon: CHAT_MENU_ICONS.leave,
                danger: true,
                onClick: async () => {
                  const confirmed = await showConfirmation(
                    "Leave Group",
                    `Leave "${groupName}"?`,
                    "Leave Group"
                  );
                  if (!confirmed) return;
                  try {
                    const res = await callFriendsApi("leave_group", { groupId });
                    if (!res?.success) throw new Error(res?.error || (getAppLang() === "id" ? "Gagal keluar dari grup." : "Failed to leave group."));
                    deleteGroupRoomCaches(groupId);
                    if (activeChatMode === "group" && activeGroupChat?.id === groupId) {
                      handleChatBackToHub();
                    }
                    await refreshFriendsOverview();
                    renderFriendsScreenList();
                  } catch (err) {
                    await showModal("Error", `<p>${escapeHtmlText(err.message || (getAppLang() === "id" ? "Gagal keluar dari grup." : "Failed to leave group."))}</p>`, [{ label: "OK", value: true, className: "primary" }]);
                  }
                }
              }
            ];
          })
        : () => false;
      btn.addEventListener("click", () => {
        if (wasHeld()) return;
        if (group) openGroupChat(group);
      });
    });
  } else {
    if (reqs.length === 0) {
      if (listContainer.querySelector(".notif-empty-card")) return;
      listContainer.innerHTML = `
        <div class="notif-empty-card">
          <div class="notif-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          </div>
          <strong>${t("notif_empty_title")}</strong>
          <span>${t("notif_empty_desc")}</span>
        </div>
      `;
      return;
    }

    listContainer.innerHTML = '<div class="friends-list-stack">' + reqs.map((r, idx) => `
      <div class="friend-list-row">
        <div class="avatar-preview-circle small">
          <img id="reqRowImg_${idx}" alt="Requester photo" hidden>
          <span id="reqRowFb_${idx}" class="avatar-fallback"><svg class="avatar-empty-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg></span>
        </div>
        <div class="friend-row-meta">
          <strong>${escapeHtmlText((r.profile?.display_name || "").trim() || "Stranger")}</strong>
          <small>${escapeHtmlText(r.senderId)}</small>
        </div>
        <div class="friend-req-actions">
          <button type="button" class="friend-accept-btn" data-req-accept="${escapeHtmlAttr(r.id)}">${getAppLang() === "id" ? "Ikuti Balik" : "Follow Back"}</button>
          <button type="button" class="friend-decline-btn" data-req-reject="${escapeHtmlAttr(r.id)}">${getAppLang() === "id" ? "Hapus" : "Remove"}</button>
        </div>
      </div>
    `).join("") + "</div>";

    reqs.forEach((r, idx) => {
      renderAvatarElement($(`reqRowImg_${idx}`), $(`reqRowFb_${idx}`), getVisibleUserAvatarUrl(r.senderId, r.profile?.avatar_url));
    });

    listContainer.querySelectorAll("[data-req-accept]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        try {
          await callFriendsApi("respond_request", {
            requestId: btn.getAttribute("data-req-accept"),
            decision: "accept"
          });
          await refreshFriendsOverview();
          renderFriendsScreenList();
        } catch {
          btn.disabled = false;
        }
      });
    });

    listContainer.querySelectorAll("[data-req-reject]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        try {
          await callFriendsApi("respond_request", {
            requestId: btn.getAttribute("data-req-reject"),
            decision: "reject"
          });
          await refreshFriendsOverview();
          renderFriendsScreenList();
        } catch {
          btn.disabled = false;
        }
      });
    });
  }
}

async function openFriendsScreen(initialTab = "chats") {
  if (!currentProfile) return;
  activeFriendsScreenTab = initialTab === "requests" ? "requests" : "chats";
  activeHubTab = "chats";
  showScreen("hubScreen");
  renderStoriesTray();
  const listContainer = $("friendsScreenList");
  if (listContainer && (friendsOverviewCache.friends || []).length === 0 && (friendsOverviewCache.incomingRequests || []).length === 0) {
    listContainer.innerHTML = '<div class="friends-empty-state">Loading...</div>';
  } else {
    renderFriendsScreenList();
  }
  await Promise.all([refreshFriendsOverview(), refreshFriendStories()]);
  if (activeFriendsScreenTab === "requests") {
    markCurrentFollowersSeen();
  }
  renderStoriesTray();
  renderFriendsScreenList();
}

const friendChatMemoryCache = new Map();
let activeFriendUnreadCutoff = 0;
let unreadDividerInsertedForConv = "";

function removeUnreadDivider() {
  $("unreadDivider")?.remove();
  document.querySelectorAll("#messages .unread-divider").forEach((el) => el.remove());
  activeFriendUnreadCutoff = 0;
  if (activeChatMode === "random" && conversationId) {
    randomUnreadDividerConvId = conversationId;
  }
}

let friendForceScrollBottom = false;

function renderFriendMessagesBatch(rows, convId, options = {}) {
  if (!Array.isArray(rows) || !convId) return;
  const messagesEl = $("messages");
  const hadMessages = (messagesEl?.children.length || 0) > 0;
  const forceScroll = Boolean(friendForceScrollBottom || options?.forceScroll);
  const shouldScrollEnd = forceScroll || !hadMessages || isNearBottom(messagesEl);
  const frag = document.createDocumentFragment();
  const hiddenSet = getFriendHiddenMessagesSet();
  const clearedAt = getFriendClearedAt(convId);
  let unreadCount = 0;
  let firstUnreadId = null;
  if (activeFriendUnreadCutoff > 0 && unreadDividerInsertedForConv !== convId) {
    let effectiveCutoff = activeFriendUnreadCutoff;
    if (effectiveCutoff === 1) {
      let latestOwnTs = 0;
      for (const r of rows) {
        if (hiddenSet.has(r.id)) continue;
        if (r.sender_id === currentProfile?.id) {
          const t = Date.parse(r.created_at || 0);
          if (Number.isFinite(t) && t > latestOwnTs) latestOwnTs = t;
        }
      }
      if (latestOwnTs > 0) effectiveCutoff = latestOwnTs;
    }
    for (const r of rows) {
      if (hiddenSet.has(r.id)) continue;
      const rTs = Date.parse(r.created_at || 0);
      if (clearedAt && Number.isFinite(rTs) && rTs <= clearedAt) continue;
      if (r.sender_id !== currentProfile?.id && Number.isFinite(rTs) && rTs > effectiveCutoff) {
        if (!firstUnreadId) firstUnreadId = r.id;
        unreadCount += 1;
      }
    }
  }
  for (const row of rows) {
    if (hiddenSet.has(row.id)) continue;
    const rowTs = Date.parse(row.created_at || 0);
    if (clearedAt && Number.isFinite(rowTs) && rowTs <= clearedAt) continue;
    if (firstUnreadId && row.id === firstUnreadId && !$("unreadDivider")) {
      const div = document.createElement("div");
      div.id = "unreadDivider";
      div.className = "unread-divider";
      const label = document.createElement("span");
      label.textContent = unreadCount === 1 ? "1 unread message" : `${unreadCount} unread messages`;
      div.appendChild(label);
      frag.appendChild(div);
      unreadDividerInsertedForConv = convId;
    }
    let replyObj = null;
    if (row.reply_to_id) {
      const target = messageCache.get(row.reply_to_id);
      if (target) {
        replyObj = {
          id: target.id,
          content: target.content,
          message_type: target.message_type || "text",
          sender_name: target.sender_name || "",
          isMine: target.sender_id === currentProfile.id || Boolean(target.isMine)
        };
      } else {
        replyObj = {
          id: row.reply_to_id,
          content: "Original message unavailable",
          message_type: "text",
          isMine: false
        };
      }
    }
    addMessage({
      ...row,
      reply: replyObj,
      message_type: row.message_type || "text",
      isMine: row.sender_id === currentProfile.id
    }, { targetContainer: frag, skipScroll: true });
    if (!isReactionLocked(row.id)) {
      const rawReactions = row.reactions && typeof row.reactions === "object" ? row.reactions : {};
      globalReactionsByMsg.set(row.id, { ...rawReactions });
      const counts = {};
      for (const r of Object.values(rawReactions)) {
        if (r) counts[r] = (counts[r] || 0) + 1;
      }
      const myReaction = currentProfile?.id ? (rawReactions[currentProfile.id] || null) : null;
      if (Object.keys(counts).length > 0 || messageReactionCache.has(row.id)) {
        messageReactionCache.set(row.id, { counts, myReaction });
      }
    }
  }
  if (frag.childNodes.length > 0 && messagesEl) {
    messagesEl.appendChild(frag);
  }
  for (const row of rows) {
    if (messageReactionCache.has(row.id)) {
      renderMessageReactions(row.id);
    }
  }
  if (messagesEl && shouldScrollEnd) {
    if (forceScroll) scrollChatOnOpenSettled(messagesEl);
    else scrollMessagesToBottomSettled(messagesEl);
  }
  if (options?.isServerLoad) {
    friendForceScrollBottom = false;
  }
}

async function loadFriendMessages() {
  if (activeChatMode !== "friend" || !activeFriendChat?.conversationId) return;
  const convId = activeFriendChat.conversationId;
  try {
    const res = await callFriendsApi("get_messages", {
      conversationId: convId,
      limit: 40
    });
    if (activeChatMode !== "friend" || activeFriendChat?.conversationId !== convId) return;
    if (res?.success && Array.isArray(res.messages)) {
      friendChatMemoryCache.set(convId, res.messages);
      renderFriendMessagesBatch(res.messages, convId, { isServerLoad: true, forceScroll: friendForceScrollBottom });
      const serverIds = new Set(res.messages.map((r) => r.id));
      for (const existingId of Array.from(knownMessages)) {
        if (!serverIds.has(existingId) && !isRecentlySentMessage(existingId)) {
          removeMessageElementFromDom(existingId);
        }
      }
      let latestTs = 0;
      let latestSender = "";
      for (const row of res.messages) {
        const t = Date.parse(row.created_at || 0);
        if (Number.isFinite(t) && t >= latestTs) {
          latestTs = t;
          latestSender = row.sender_id || "";
        }
      }
      if (res.messages.length > 0) {
        syncFriendOverviewPreview(convId, res.messages[res.messages.length - 1]);
      }
      markFriendConversationRead(
        convId,
        latestTs ? new Date(latestTs).toISOString() : null,
        latestSender === currentProfile?.id
      );
    }
  } catch (err) {
    console.warn("Load friend messages failed:", err.message);
  }
}

async function openFriendChat(friendObj) {
  if (!friendObj?.conversationId || !currentProfile) return;

  stopMessagePolling();
  stopActiveAudioPlayback();
  stopVoiceRecording("cancel");
  stopLocalTyping();
  resetTypingState();
  clearAllPhotoCountdowns();
  disconnectGlobalChatChannel().catch(() => {});
  disconnectFriendChatChannel().catch(() => {});
  disconnectGroupChatChannel().catch(() => {});

  const wasUnread = isFriendUnread(friendObj);
  const prevReadMap = getFriendLastReadMap();
  const prevLastRead = Number(prevReadMap[friendObj.conversationId]) || 0;
  friendForceScrollBottom = true;
  activeChatMode = "friend";
  activeFriendChat = friendObj;
  unreadDividerInsertedForConv = "";
  activeFriendUnreadCutoff = wasUnread ? (prevLastRead > 0 ? prevLastRead : 1) : 0;
  markFriendConversationRead(friendObj.conversationId, friendObj.lastMessageAt || null, false);
  partnerProfile = friendObj.profile || { id: friendObj.id, display_name: "Friend", avatar_url: null };
  configureChatHeaderUI("friend", partnerProfile.display_name || "Friend", getVisibleUserAvatarUrl(partnerProfile.id || friendObj.id, partnerProfile.avatar_url || null));

  knownMessages.clear();
  messageCache.clear();
  messageReactionCache.clear();
  $("messages").innerHTML = "";

  cancelReply();
  closeAttachMenu();
  setEmojiPanel(false);
  closeStrangerKeyboard();
  closeChatActionsMenu();
  clearChatNotice();
  setHomeStatus("");
  $("messageInput").value = "";
  autoResizeComposer(true);
  applyKeyboardPreference();
  syncSendButtonMode();

  showScreen("chatScreen");
  pushBackSentinel("chatScreen");
  syncFriendOnlineIndicators();

  const cachedRows = friendChatMemoryCache.get(friendObj.conversationId);
  if (Array.isArray(cachedRows) && cachedRows.length > 0) {
    renderFriendMessagesBatch(cachedRows, friendObj.conversationId);
  }

  loadFriendMessages();

  friendChannel = supabase
    .channel("friend-dm-" + friendObj.conversationId, {
      config: { presence: { key: currentProfile.id } }
    })
    .on("presence", { event: "sync" }, () => {
      if (activeChatMode !== "friend" || !friendChannel) return;
      const state = friendChannel.presenceState ? friendChannel.presenceState() : {};
      const inDm = Object.keys(state).some((k) => k !== currentProfile.id);
      const isOnline = inDm || onlineUsersSet.has(friendObj.id);
      $("chatStatus").textContent = isOnline ? "Online" : "Offline";
      const dot = document.querySelector("#chatScreen .online-dot");
      const ind = document.querySelector("#chatScreen .connection-indicator");
      if (dot) dot.classList.toggle("is-offline", !isOnline);
      if (ind) ind.classList.toggle("is-offline", !isOnline);
    })
    .on("broadcast", { event: "friend_message" }, ({ payload }) => {
      if (activeChatMode !== "friend" || !payload?.id) return;
      let replyObj = payload.reply || null;
      if (!replyObj && payload.reply_to_id) {
        const target = messageCache.get(payload.reply_to_id);
        replyObj = target
          ? { id: target.id, content: target.content, message_type: target.message_type || "text", sender_name: target.sender_name || "", isMine: target.sender_id === currentProfile.id || Boolean(target.isMine) }
          : { id: payload.reply_to_id, content: "Original message unavailable", message_type: "text", isMine: false };
      }
      addMessage({
        ...payload,
        reply: replyObj,
        message_type: payload.message_type || "text",
        isMine: payload.sender_id === currentProfile.id
      });
      if (activeFriendChat?.conversationId) {
        markFriendConversationRead(
          activeFriendChat.conversationId,
          payload.created_at || null,
          payload.sender_id === currentProfile.id
        );
        updateFriendsBadgeUI();
      }
    })
    .on("broadcast", { event: "friend_reaction" }, ({ payload }) => {
      if (activeChatMode !== "friend" || !payload?.messageId || !payload?.userId) return;
      applyGlobalReactionUpdate(payload.messageId, payload.userId, payload.reaction || null);
    })
    .on("broadcast", { event: "friend_delete" }, ({ payload }) => {
      if (activeChatMode !== "friend" || !payload?.messageId) return;
      removeMessageElementFromDom(payload.messageId);
    })
    .on("broadcast", { event: "friend_typing" }, ({ payload }) => {
      if (activeChatMode !== "friend" || !payload || payload.senderId === currentProfile?.id) return;
      showRemoteTyping(Boolean(payload.isTyping));
    })
    .subscribe(async (status) => {
      if (activeChatMode !== "friend") return;
      if (status === "SUBSCRIBED") {
        friendRealtimeReady = true;
        loadFriendMessages();
        try {
          await friendChannel.track({ senderId: currentProfile.id });
        } catch {}
      } else if (status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        friendRealtimeReady = false;
      }
    });

  friendPollTimer = setInterval(() => {
    if (activeChatMode === "friend" && !document.hidden) {
      loadFriendMessages();
    }
  }, 2000);
}

async function sendFriendMessage() {
  const content = $("messageInput").value.trim();
  if (!content || sending || activeChatMode !== "friend" || !activeFriendChat?.conversationId) return;
  const violation = findBlockedContactOrLinkViolation(content);
  if (violation) {
    setChatNotice(violation, 3500);
    return;
  }

  sending = true;
  $("sendBtn").disabled = true;
  const replyTarget = replyingTo;
  const msgId = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : ("fm-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));

  try {
    const res = await callFriendsApi("send_message", {
      conversationId: activeFriendChat.conversationId,
      id: msgId,
      messageType: "text",
      content,
      replyToId: replyTarget ? replyTarget.id : null
    });

    const msgObj = res?.message || {
      id: msgId,
      conversation_id: activeFriendChat.conversationId,
      sender_id: currentProfile.id,
      message_type: "text",
      content,
      created_at: new Date().toISOString()
    };

    const targetConvId = msgObj.conversation_id || activeFriendChat?.conversationId || "";
    const targetFriendId = activeFriendChat?.id || "";
    const stillInSameFriend = activeChatMode === "friend" && activeFriendChat?.conversationId === targetConvId;

    if (targetConvId) {
      appendFriendMessageToMemoryCache(targetConvId, msgObj);
      syncFriendOverviewPreview(targetConvId, msgObj);
      markFriendConversationRead(targetConvId, msgObj.created_at, true);
    }

    if (stillInSameFriend) {
      removeUnreadDivider();
      addMessage({
        ...msgObj,
        reply: replyTarget
          ? {
              id: replyTarget.id,
              content: replyTarget.content,
              message_type: replyTarget.message_type,
              sender_name: replyTarget.sender_name || "",
              isMine: replyTarget.isMine
            }
          : null,
        isMine: true
      });
    }

    if (stillInSameFriend && friendChannel && friendRealtimeReady) {
      await friendChannel.send({
        type: "broadcast",
        event: "friend_message",
        payload: msgObj
      });
    }
    if (targetFriendId && targetConvId) {
      const pingPrev = msgObj.message_type === "photo" ? "Photo" : msgObj.message_type === "video" ? "Video" : msgObj.message_type === "voice" ? (getAppLang() === "id" ? "Pesan suara" : (getAppLang() === "id" ? "Pesan suara" : "Voice note")) : (parseStoryReplyPayload(msgObj.content)?.text || msgObj.content || (getAppLang() === "id" ? "Pesan baru" : "New message"));
      sendUserInboxPing([targetFriendId], { mode: "friend", chatId: targetConvId, senderId: currentProfile.id, senderName: (currentProfile.display_name || "").trim() || currentProfile.id || "User", preview: String(pingPrev).slice(0, 80) });
    }

    $("messageInput").value = "";
    autoResizeComposer(true);
    syncSendButtonMode();
    emojiCursorStart = 0;
    emojiCursorEnd = 0;
    cancelReply();
    setEmojiPanel(false);
    closeStrangerKeyboard();
    clearChatNotice();
  } catch (err) {
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal mengirim pesan." : "Failed to send message."), 3500);
  } finally {
    sending = false;
    $("sendBtn").disabled = false;
  }
}

async function sendFriendVoiceNote(blob, durationSeconds) {
  if (!blob || sendingVoice || activeChatMode !== "friend" || !activeFriendChat?.conversationId) return;

  sendingVoice = true;
  setChatNotice("Sending voice note...");
  const msgId = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : ("fv-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));
  try {
    const voiceData = await blobToDataUrl(blob);
    const contentPayload = JSON.stringify({ voiceData, duration: durationSeconds });
    const res = await callFriendsApi("send_message", {
      conversationId: activeFriendChat.conversationId,
      id: msgId,
      messageType: "voice",
      content: contentPayload
    });
    const msgObj = res?.message || {
      id: msgId,
      conversation_id: activeFriendChat.conversationId,
      sender_id: currentProfile.id,
      message_type: "voice",
      content: contentPayload,
      duration_seconds: durationSeconds,
      created_at: new Date().toISOString()
    };
    appendFriendMessageToMemoryCache(activeFriendChat.conversationId, msgObj);
    addMessage({ ...msgObj, isMine: true });
    if (friendChannel && friendRealtimeReady) {
      await friendChannel.send({
        type: "broadcast",
        event: "friend_message",
        payload: msgObj
      });
    }
    if (activeFriendChat?.id) {
      const pingPrev = msgObj.message_type === "photo" ? "Photo" : msgObj.message_type === "video" ? "Video" : msgObj.message_type === "voice" ? (getAppLang() === "id" ? "Pesan suara" : (getAppLang() === "id" ? "Pesan suara" : "Voice note")) : (parseStoryReplyPayload(msgObj.content)?.text || msgObj.content || (getAppLang() === "id" ? "Pesan baru" : "New message"));
      sendUserInboxPing([activeFriendChat.id], { mode: "friend", chatId: activeFriendChat.conversationId, senderId: currentProfile.id, senderName: (currentProfile.display_name || "").trim() || currentProfile.id || "User", preview: String(pingPrev).slice(0, 80) });
    }
    markFriendConversationRead(activeFriendChat.conversationId, msgObj.created_at, true);
    clearChatNotice();
  } catch (err) {
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal mengirim pesan suara." : "Failed to send voice note."), 4000);
  } finally {
    sendingVoice = false;
  }
}

async function sendFriendPhoto() {
  if (!selectedPhoto || sendingPhoto || sendingVideo || sending || activeChatMode !== "friend" || !activeFriendChat?.conversationId) {
    return;
  }
  sendingPhoto = true;
  $("sendBtn").disabled = true;
  setChatNotice("Sending photo...");

  const convId = activeFriendChat.conversationId;
  const photoToSend = selectedPhoto;
  const replyTarget = replyingTo;
  const msgId = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : ("fp-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));

  try {
    const photoData = await blobToDataUrl(photoToSend);
    const contentPayload = JSON.stringify({ photoData });
    const res = await callFriendsApi("send_message", {
      conversationId: convId,
      id: msgId,
      messageType: "photo",
      content: contentPayload,
      replyToId: replyTarget ? replyTarget.id : null
    });
    const msgObj = res?.message || {
      id: msgId,
      conversation_id: convId,
      sender_id: currentProfile.id,
      message_type: "photo",
      content: contentPayload,
      created_at: new Date().toISOString()
    };
    appendFriendMessageToMemoryCache(activeFriendChat.conversationId, msgObj);
    addMessage({
      ...msgObj,
      isMine: true,
      reply: replyTarget
        ? {
            id: replyTarget.id,
            content: replyTarget.content,
            message_type: replyTarget.message_type,
            isMine: replyTarget.isMine
          }
        : null
    });
    if (friendChannel && friendRealtimeReady) {
      await friendChannel.send({
        type: "broadcast",
        event: "friend_message",
        payload: msgObj
      });
    }
    if (activeFriendChat?.id) {
      const pingPrev = msgObj.message_type === "photo" ? "Photo" : msgObj.message_type === "video" ? "Video" : msgObj.message_type === "voice" ? (getAppLang() === "id" ? "Pesan suara" : (getAppLang() === "id" ? "Pesan suara" : "Voice note")) : (parseStoryReplyPayload(msgObj.content)?.text || msgObj.content || (getAppLang() === "id" ? "Pesan baru" : "New message"));
      sendUserInboxPing([activeFriendChat.id], { mode: "friend", chatId: activeFriendChat.conversationId, senderId: currentProfile.id, senderName: (currentProfile.display_name || "").trim() || currentProfile.id || "User", preview: String(pingPrev).slice(0, 80) });
    }
    markFriendConversationRead(convId, msgObj.created_at, true);
    closeAttachMenu();
    setEmojiPanel(false);
    closeStrangerKeyboard();
    clearSelectedPhoto();
    cancelReply();
    clearChatNotice();
  } catch (err) {
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal mengirim foto." : "Failed to send photo."), 4500);
  } finally {
    sendingPhoto = false;
    $("sendBtn").disabled = false;
    syncSendButtonMode();
  }
}

async function sendFriendVideo() {
  if (!selectedVideo || sendingVideo || sendingPhoto || sending || activeChatMode !== "friend" || !activeFriendChat?.conversationId) {
    return;
  }
  if (selectedVideo.size > MAX_VIDEO_BYTES) {
    setChatNotice("Friend Chat video limit is 50 MB.", 4000);
    return;
  }
  sendingVideo = true;
  $("sendBtn").disabled = true;
  setChatNotice("Sending video...");

  const convId = activeFriendChat.conversationId;
  const videoToSend = selectedVideo;
  const durationToSend = selectedVideoDuration;
  const replyTarget = replyingTo;
  const msgId = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : ("fvid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));

  try {
    const videoData = await uploadVideoToStorage(videoToSend, "dms");
    const contentPayload = JSON.stringify({ videoData, duration: durationToSend || 0 });
    const res = await callFriendsApi("send_message", {
      conversationId: convId,
      id: msgId,
      messageType: "video",
      content: contentPayload,
      replyToId: replyTarget ? replyTarget.id : null
    });
    const msgObj = res?.message || {
      id: msgId,
      conversation_id: convId,
      sender_id: currentProfile.id,
      message_type: "video",
      content: contentPayload,
      duration_seconds: durationToSend || null,
      created_at: new Date().toISOString()
    };
    appendFriendMessageToMemoryCache(activeFriendChat.conversationId, msgObj);
    addMessage({
      ...msgObj,
      isMine: true,
      reply: replyTarget
        ? {
            id: replyTarget.id,
            content: replyTarget.content,
            message_type: replyTarget.message_type,
            isMine: replyTarget.isMine
          }
        : null
    });
    if (friendChannel && friendRealtimeReady) {
      await friendChannel.send({
        type: "broadcast",
        event: "friend_message",
        payload: msgObj
      });
    }
    if (activeFriendChat?.id) {
      const pingPrev = msgObj.message_type === "photo" ? "Photo" : msgObj.message_type === "video" ? "Video" : msgObj.message_type === "voice" ? (getAppLang() === "id" ? "Pesan suara" : (getAppLang() === "id" ? "Pesan suara" : "Voice note")) : (parseStoryReplyPayload(msgObj.content)?.text || msgObj.content || (getAppLang() === "id" ? "Pesan baru" : "New message"));
      sendUserInboxPing([activeFriendChat.id], { mode: "friend", chatId: activeFriendChat.conversationId, senderId: currentProfile.id, senderName: (currentProfile.display_name || "").trim() || currentProfile.id || "User", preview: String(pingPrev).slice(0, 80) });
    }
    markFriendConversationRead(convId, msgObj.created_at, true);
    closeAttachMenu();
    setEmojiPanel(false);
    closeStrangerKeyboard();
    clearSelectedVideo();
    cancelReply();
    clearChatNotice();
  } catch (err) {
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal mengirim video." : "Failed to send video."), 4500);
  } finally {
    sendingVideo = false;
    $("sendBtn").disabled = false;
    syncSendButtonMode();
  }
}

async function openChat(id, options = {}) {
  randomSeenSnapshotForOpen = (randomSeenConvId === id && randomSeenMessageIds.size > 0)
    ? new Set(randomSeenMessageIds)
    : new Set();
  randomUnreadDividerConvId = "";
  if (!id) return;
  $("unreadDivider")?.remove();
  stopRandomChatBackgroundWatcher();
  randomBgUnreadCount = 0;
  syncDiscoverUnreadBadge();

  await disconnectGlobalChatChannel();
  await disconnectFriendChatChannel();
  activeFriendChat = null;
  activeChatMode = "random";
  syncGroupMembershipBar("active");
  configureChatHeaderUI("random");

  const isReopeningSameChat =
    conversationId === id && messageCache.size > 0;

  stopActiveAudioPlayback();
  stopVoiceRecording("cancel");
  resetTypingState();
  clearAllPhotoCountdowns();
  realtimeReady = false;

  setSearchingUI(false, { skipPopHistory: true });
  try {
    if (history.state && history.state.modal === "randomMatchOverlay") {
      history.replaceState({ ...(history.state || {}), modal: null, screen: "chatScreen" }, "");
    }
  } catch {}
  conversationId = id;
  updateActiveChatBannerUI();

  if (!isReopeningSameChat) {
    resetPartnerProfileState();
    if (options?.preloadedPartner?.id) {
      partnerProfile = { ...options.preloadedPartner };
      partnerProfileFetchedForId = options.preloadedPartner.id;
    }
    knownMessages.clear();
    messageCache.clear();
    messageReactionCache.clear();
    $("messages").innerHTML = "";
  }

  reactionRefreshInProgress = false;
  lastReactionRefreshAt = 0;

  cancelReply();
  closeAttachMenu();
  setEmojiPanel(false);
  closeStrangerKeyboard();
  closeChatActionsMenu();

  clearChatNotice();
  setHomeStatus("");
  $("messageInput").value = "";
  autoResizeComposer(true);
  applyKeyboardPreference();
  syncSendButtonMode();

  showScreen("chatScreen");

  $("chatStatus").textContent = (getAppLang() === "id" ? "Menghubungkan..." : "Connecting...");

  subscribeRealtime();

  try {
    await loadMessages({ forceReactions: true });
    scrollChatOnOpenSettled($("messages"));

  } catch (error) {
    setChatNotice("Failed to load messages: " + error.message, 4500);
  }

  if (conversationId !== id) return;

  startMessagePolling();
}

async function handleChatBackToHub() {
  syncPopBackSentinel("staffRoom");
  syncPopBackSentinel("chatScreen");
  const wasGlobal = activeChatMode === "global";
  const wasFriend = activeChatMode === "friend";
  const wasGroup = activeChatMode === "group";
  activeGroupRoom = "main";
  activeHubTab = wasGlobal ? "discover" : "chats";
  showScreen("hubScreen");
  disconnectGlobalChatChannel().catch(() => {});
  disconnectFriendChatChannel().catch(() => {});
  disconnectGroupChatChannel().catch(() => {});
  activeFriendChat = null;
  activeGroupChat = null;
  activeChatMode = "random";
  configureChatHeaderUI("random");

  stopActiveAudioPlayback();
  stopVoiceRecording("cancel");
  stopLocalTyping();
  resetTypingState();
  clearAllPhotoCountdowns();
  realtimeReady = false;
  stopMessagePolling();

  cancelReply();
  closeAttachMenu();
  setEmojiPanel(false);
  closeStrangerKeyboard(false);
  closeChatActionsMenu();
  clearChatNotice();

  updateActiveChatBannerUI();

  if (wasFriend || wasGroup) {
    knownMessages.clear();
    messageCache.clear();
    messageReactionCache.clear();
    $("messages").innerHTML = "";
    openFriendsScreen("chats");
    return;
  }

  if (!wasGlobal && !wasFriend && !wasGroup && conversationId) {
    startRandomChatBackgroundWatcher();
  }

  if (wasGlobal) {
    markGlobalChatSeenNow();
    knownMessages.clear();
    messageCache.clear();
    messageReactionCache.clear();
    $("messages").innerHTML = "";
    startGlobalTagWatcher();
    setHomeStatus("");
  } else {
    setHomeStatus("");
  }

  showScreen("hubScreen");
  connectAppPresenceChannel();
}

// =========================
// SEND MESSAGE
// =========================

async function sendMessage() {
  const content = $("messageInput").value.trim();

  if (!content || sending || !conversationId) return;
  const violation = findBlockedContactOrLinkViolation(content);
  if (violation) {
    setChatNotice(violation, 3500);
    return;
  }

  stopLocalTyping();

  sending = true;
  $("sendBtn").disabled = true;

  const replyTarget = replyingTo;
  const currentConversation = conversationId;
  removeUnreadDivider();

  try {
    const result = await callFunction(
      "send-message",
      {
        token,
        conversationId: currentConversation,
        content,
        replyToId: replyTarget
          ? replyTarget.id
          : null
      }
    );

    if (conversationId !== currentConversation) {
      return;
    }

    if (!result.message) {
      throw new Error((getAppLang() === "id" ? "Server tidak mengembalikan pesan." : "Server did not return the message."));
    }

    if (result.message.id) {
      if (randomSeenConvId !== currentConversation) {
        resetRandomSeenMessages(currentConversation);
      }
      randomSeenMessageIds.add(result.message.id);
    }

    addMessage({
      ...result.message,
      isMine: true,
      reply: replyTarget
        ? {
            id: replyTarget.id,
            content: replyTarget.content,
            message_type: replyTarget.message_type,
            isMine: replyTarget.isMine
          }
        : null
    });

    $("messageInput").value = "";
    autoResizeComposer(true);
    syncSendButtonMode();
    emojiCursorStart = 0;
    emojiCursorEnd = 0;
    cancelReply();

    closeAttachMenu();
    setEmojiPanel(false);
    closeStrangerKeyboard();

    clearChatNotice();

  } catch (error) {
    setChatNotice("Failed to send message: " + error.message, 4500);

  } finally {
    sending = false;
    $("sendBtn").disabled = false;
    syncSendButtonMode();
  }
}

// =========================
// REPORT USER
// =========================

async function reportUser() {
  if (activeChatMode !== "friend" || !activeFriendChat?.id || !activeFriendChat?.conversationId || reporting) return;

  closeChatActionsMenu();

  const targetFriendId = activeFriendChat.id;
  const currentConversation = activeFriendChat.conversationId;

  const reasons = [
    "Harassment",
    "Scam / Fraud",
    "Spam",
    "Threats",
    "Inappropriate messages",
    "Other"
  ];

  const reasonIcons = [
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>`,
    `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c0-1.1-1.1-2-2.5-2s-2.5.9-2.5 2 1.1 2 2.5 2 2.5.9 2.5 2-1.1 2-2.5 2-2.5-.9-2.5-2"/><path d="M12 6v1.5M12 16.5V18"/></svg>`,
    `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/></svg>`,
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><line x1="9" y1="10" x2="15" y2="10"/></svg>`,
    `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>`
  ];
  const listHtml = `
    <p class="report-modal-subtitle">Select the reason that best describes the issue.</p>
    <div class="report-reason-list" role="list">
      ${reasons.map((reason, index) => `
        <button type="button" class="report-reason-row" data-report-reason-idx="${index}">
          <span class="report-reason-icon" aria-hidden="true">${reasonIcons[index] || reasonIcons[5]}</span>
          <span class="report-reason-label">${escapeHtmlText(reason)}</span>
          <svg class="report-reason-chevron" viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      `).join("")}
    </div>
  `;

  const selectedPromise = showModal(
    "Report User",
    listHtml,
    [{ label: "Cancel", value: null }]
  );
  $("modalBody")?.querySelectorAll("[data-report-reason-idx]").forEach((rowBtn) => {
    rowBtn.addEventListener("click", () => {
      const idx = Number(rowBtn.getAttribute("data-report-reason-idx"));
      closeModal(Number.isFinite(idx) ? idx : null);
    });
  });
  const selected = await selectedPromise;

  if (selected === null) return;

  const reason = reasons[selected];

  const confirmed = await showConfirmation(
    "Confirm Report",
    `Submit report for "${reason}"?`,
    "Submit Report"
  );

  if (!confirmed) return;

  reporting = true;
  $("reportBtn").disabled = true;
  setChatNotice("Sending report...");

  try {
    const res = await callFriendsApi("report_user", {
      targetId: targetFriendId,
      conversationId: currentConversation,
      reason
    });

    if (activeChatMode !== "friend" || activeFriendChat?.conversationId !== currentConversation) return;

    if (res?.alreadyReported) {
      setChatNotice("You have already reported this user.", 3500);
      return;
    }

    setChatNotice(
      "Report submitted. Thank you for helping keep STRANGER safe.",
      3500
    );

    closeChatActionsMenu();

    await showModal(
      "Report Submitted",
      "<p>Thank you for helping keep STRANGER safe.</p>",
      [
        {
          label: "Close",
          value: true,
          className: "primary"
        }
      ]
    );

  } catch (error) {
    if (activeChatMode !== "friend" || activeFriendChat?.conversationId !== currentConversation) return;

    setChatNotice("Failed to submit report: " + error.message, 4500);

    await showModal(
      "Report Failed",
      `<p>${error.message}</p>`,
      [
        {
          label: "Close",
          value: true,
          className: "primary"
        }
      ]
    );

  } finally {
    reporting = false;
    $("reportBtn").disabled = false;
  }
}

// =========================
// NEXT PARTNER
// =========================

async function nextPartner() {
  if (!conversationId) return;

  closeChatActionsMenu();

  const confirmed = await showConfirmation(
    "Find New Partner",
    "End this conversation and find someone new?",
    "Yes, Find New Partner"
  );

  if (!confirmed) return;

  try {
    stopActiveAudioPlayback();
    stopVoiceRecording("cancel");
    stopLocalTyping();
    resetTypingState();
    clearAllPhotoCountdowns();
    realtimeReady = false;

    stopMessagePolling();

    if (channel) {
      await supabase.removeChannel(channel);
      channel = null;
    }

    const prevConversationId = conversationId;
    stopRandomChatBackgroundWatcher();
    resetRandomSeenMessages("");
    conversationId = null;
    randomBgUnreadCount = 0;
    syncDiscoverUnreadBadge();
    resetPartnerProfileState();
    updateActiveChatBannerUI();
    knownMessages.clear();
    messageCache.clear();
    messageReactionCache.clear();
    cancelReply();
    closeAttachMenu();
    setEmojiPanel(false);
    closeStrangerKeyboard();
    closeChatActionsMenu();

    $("messages").innerHTML = "";
    clearChatNotice();
    $("messageInput").value = "";
    autoResizeComposer(true);
    syncSendButtonMode();

    activeHubTab = "chats";
    showScreen("hubScreen");

    cancelRequested = false;
    searchReady = false;
    searchRequestPromise = null;

    setSearchingUI(true);
    setSearchStatusText("Looking for someone new...");

    let result = null;
    if (token) {
      searchReady = true;
      searchRequestPromise = callFunction(
        "next-partner",
        {
          token,
          profileId: currentProfile?.id || null
        }
      );
      try {
        result = await searchRequestPromise;
      } catch (nextErr) {
        console.warn("next-partner failed, falling back to find-partner:", nextErr);
        try {
          if (prevConversationId) {
            await callFunction("end-chat", { token, conversationId: prevConversationId }).catch(() => {});
          }
        } catch {}
        result = null;
      } finally {
        searchRequestPromise = null;
      }
    }

    if (!result && !cancelRequested) {
      await getAuthSession();
      await createStrangerSession();
      searchReady = true;
      if (cancelRequested) {
        await finishCancelSearch();
        return;
      }
      searchRequestPromise = callFunction("find-partner", {
        token,
        profileId: currentProfile?.id || null
      });
      try {
        result = await searchRequestPromise;
      } finally {
        searchRequestPromise = null;
      }
    }

    if (cancelRequested) {
      await finishCancelSearch();
      return;
    }

    if (result && result.matched && result.conversationId) {
      await playMatchRevealAndOpen(result);
      return;
    }

    await waitForMatch();

  } catch (error) {
    if (cancelRequested) {
      try {
        if (token) {
          await finishCancelSearch();
        } else {
          setSearchingUI(false);
          setHomeStatus("");
        }
      } catch (cancelError) {
        setSearchingUI(false);
        setHomeStatus(""); showModal("Cancel Failed", `<p>${escapeHtmlText(cancelError.message || (getAppLang() === "id" ? "Tidak dapat membatalkan pencarian." : "Unable to cancel search."))}</p>`, [{ label: "OK", value: true, className: "primary" }]);
      }

      return;
    }

    setSearchingUI(false);

    setHomeStatus(""); showModal("Search Failed", `<p>${escapeHtmlText(error.message || (getAppLang() === "id" ? "Gagal menemukan teman bicara." : "Failed to find a partner."))}</p>`, [{ label: "OK", value: true, className: "primary" }]);
  }
}

// =========================
// END CHAT
// =========================

async function endChat() {
  if (!conversationId) return;

  closeChatActionsMenu();

  const confirmed = await showConfirmation(
    "End Conversation",
    "Are you sure you want to end this conversation?",
    "End Chat"
  );

  if (!confirmed) return;

  const currentConversation = conversationId;

  try {
    await callFunction(
      "end-chat",
      {
        token,
        conversationId: currentConversation
      }
    );

    if (conversationId !== currentConversation) return;

    stopActiveAudioPlayback();
    stopVoiceRecording("cancel");
    stopLocalTyping();
    resetTypingState();
    clearAllPhotoCountdowns();
    realtimeReady = false;

    stopMessagePolling();

    if (channel) {
      const oldChannel = channel;
      channel = null;
      await supabase.removeChannel(oldChannel);
    }

    stopRandomChatBackgroundWatcher();
    resetRandomSeenMessages("");
    conversationId = null;
    randomBgUnreadCount = 0;
    syncDiscoverUnreadBadge();
    resetPartnerProfileState();
    updateActiveChatBannerUI();
    knownMessages.clear();
    messageCache.clear();
    messageReactionCache.clear();
    cancelReply();
    closeAttachMenu();
    setEmojiPanel(false);
    closeStrangerKeyboard();
    closeChatActionsMenu();

    $("messages").innerHTML = "";
    $("messageInput").value = "";
    autoResizeComposer(true);
    syncSendButtonMode();
    clearChatNotice();

    setSearchingUI(false, { skipPopHistory: true });
    activeHubTab = "chats";
    showScreen("hubScreen");

    setHomeStatus("");

  } catch (error) {
    setChatNotice("Failed to end conversation: " + error.message, 4500);
  }
}

// =========================
// AUTH, HUB & PROFILE EVENTS
// =========================

bindPasswordVisibilityToggle("toggleLoginPassBtn", "loginPasswordInput");
bindPasswordVisibilityToggle("toggleRegPassBtn", "regPasswordInput");

$("showLoginTabBtn")?.addEventListener("click", () => openAuthModal("login"));
$("showRegisterTabBtn")?.addEventListener("click", () => openAuthModal("register"));
$("authModalCloseBtn")?.addEventListener("click", closeAuthModal);

$("authModal")?.addEventListener("click", (event) => {
  if (event.target?.dataset?.authModalClose === "true") {
    closeAuthModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && $("authModal") && !$("authModal").hidden) {
    if ($("avatarCropModal") && !$("avatarCropModal").hidden) return;
    closeAuthModal();
  }
});

$("loginIdForm")?.addEventListener("submit", (event) => {
  event.preventDefault();
  loginWithProfileCredentials(
    $("loginIdInput")?.value,
    $("loginPasswordInput")?.value
  );
});

$("rerollIdBtn")?.addEventListener("click", () => {
  const btn = $("rerollIdBtn");
  if (btn) {
    btn.classList.remove("is-spinning");
    void btn.offsetWidth;
    btn.classList.add("is-spinning");
    setTimeout(() => btn.classList.remove("is-spinning"), 420);
  }
  prepareNewRegisterForm();
});

$("regAvatarPreviewWrap")?.addEventListener("click", () => {
  $("regAvatarInput")?.click();
});

$("regPickAvatarBtn")?.addEventListener("click", (e) => {
  e.stopPropagation();
  $("regAvatarInput")?.click();
});

$("regClearAvatarBtn")?.addEventListener("click", (e) => {
  e.stopPropagation();
  pendingRegisterAvatarDataUrl = null;
  if ($("regAvatarInput")) $("regAvatarInput").value = "";
  if ($("regClearAvatarBtn")) $("regClearAvatarBtn").hidden = true;
  if ($("regPickAvatarBtn")) $("regPickAvatarBtn").hidden = false;
  renderAvatarElement($("regAvatarPreview"), $("regAvatarFallback"), null);
});

$("regAvatarInput")?.addEventListener("change", async () => {
  const input = $("regAvatarInput");
  const file = input?.files?.[0];
  if (input) input.value = "";
  if (!file) return;
  setAuthStatus("");
  try {
    const croppedUrl = await openAvatarCropperModal(file);
    if (croppedUrl) {
      pendingRegisterAvatarDataUrl = croppedUrl;
      renderAvatarElement($("regAvatarPreview"), $("regAvatarFallback"), pendingRegisterAvatarDataUrl);
      if ($("regClearAvatarBtn")) $("regClearAvatarBtn").hidden = false;
    if ($("regPickAvatarBtn")) $("regPickAvatarBtn").hidden = true;
    }
  } catch (err) {
    setAuthStatus(err.message || (getAppLang() === "id" ? "Gagal memproses foto." : "Failed to process photo."));
  }
});

$("registerProfileForm")?.addEventListener("submit", handleRegisterSubmit);

$("openEditProfileBtn")?.addEventListener("click", openEditProfileModal);
$("openSettingsBtn")?.addEventListener("click", () => openSettingsModal("main"));

$("copyProfileIdBtn")?.addEventListener("click", async () => {
  if (!currentProfile?.id) return;
  try {
    await navigator.clipboard?.writeText(currentProfile.id);
    setHomeStatus("");
  } catch {
    setHomeStatus(getAppLang() === "id" ? `ID Kamu: ${currentProfile.id}` : `Your ID: ${currentProfile.id}`);
  }
});

// =========================
// BUTTON EVENTS
// =========================

$("startBtn").addEventListener(
  "click",
  startSearch
);

$("resumeActiveChatBtn")?.addEventListener(
  "click",
  async () => {
    if (conversationId) {
      await openChat(conversationId);
    }
  }
);

$("globalChatBtn")?.addEventListener(
  "click",
  openGlobalChat
);

$("globalActivityCard")?.addEventListener(
  "click",
  openGlobalChat
);

$("friendRequestsHubBtn")?.addEventListener(
  "click",
  () => openFriendsScreen("requests")
);

document.querySelectorAll("[data-hub-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.getAttribute("data-hub-tab") || "chats";
    if (tab === "chats" && activeHubTab === "chats" && activeFriendsScreenTab === "requests") {
      activeFriendsScreenTab = "chats";
    }
    switchHubTab(tab);
  });
});

(function initHubTabSwipe() {
  const hubEl = $("hubScreen");
  const track = $("hubPagerTrack");
  if (!hubEl || !track) return;
  const TAB_ORDER = ["chats", "discover", "profile"];

  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let activeWidth = 1;
  let tracking = false;
  let dragging = false;
  let currentOffsetPx = 0;
  let baseIdx = 0;

  const setTrackIndex = (idx, animate = true) => {
    const clamped = Math.max(0, Math.min(TAB_ORDER.length - 1, idx));
    track.classList.toggle("is-dragging", !animate);
    track.style.transform = `translate3d(-${(clamped * 100) / 3}%, 0, 0)`;
  };

  const isScrollableHorizontally = (el) => {
    let cur = el;
    while (cur && cur !== hubEl && cur !== document.body) {
      if (cur.matches?.(".stories-tray, .stories-collapse-wrap, .stories-list, input, textarea, select, [data-no-swipe]")) {
        return true;
      }
      const style = window.getComputedStyle(cur);
      if ((style.overflowX === "auto" || style.overflowX === "scroll") && cur.scrollWidth > cur.clientWidth + 4) {
        return true;
      }
      cur = cur.parentElement;
    }
    return false;
  };

  hubEl.addEventListener("touchstart", (e) => {
    tracking = false;
    dragging = false;
    if (!hubEl.classList.contains("active")) return;
    if (e.touches.length !== 1) return;
    if (typeof hasOpenBackLayer === "function" && hasOpenBackLayer()) return;
    if (document.querySelector(".row-action-menu")) return;

    const t = e.touches[0];
    const vw = window.innerWidth || document.documentElement.clientWidth;
    // Leave 22px screen edges free for Android Back gesture
    if (t.clientX < 22 || t.clientX > vw - 22) return;
    if (isScrollableHorizontally(e.target)) return;

    baseIdx = Math.max(0, TAB_ORDER.indexOf(activeHubTab));
    activeWidth = hubEl.clientWidth || vw || 1;
    startX = t.clientX;
    startY = t.clientY;
    startTime = Date.now();
    currentOffsetPx = -baseIdx * activeWidth;
    tracking = true;
  }, { passive: true });

  hubEl.addEventListener("touchmove", (e) => {
    if (!tracking || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - startX;
    const dy = t.clientY - startY;

    if (!dragging) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        tracking = false;
        return;
      }
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        dragging = true;
        track.classList.add("is-dragging");
      } else {
        return;
      }
    }

    if (e.cancelable) e.preventDefault();
    let adjustedDx = dx;
    // Subtle rubber-band resistance at first & last tabs
    if ((baseIdx === 0 && dx > 0) || (baseIdx === TAB_ORDER.length - 1 && dx < 0)) {
      adjustedDx = dx * 0.28;
    }
    const offsetPx = currentOffsetPx + adjustedDx;
    track.style.transform = `translate3d(${offsetPx}px, 0, 0)`;
  }, { passive: false });

  const finishDrag = (e) => {
    if (!tracking) return;
    const wasDragging = dragging;
    tracking = false;
    dragging = false;
    if (!wasDragging) return;

    const t = e.changedTouches?.[0];
    const dx = t ? t.clientX - startX : 0;
    const dt = Math.max(1, Date.now() - startTime);
    const velocity = Math.abs(dx) / dt;
    const threshold = Math.min(82, activeWidth * 0.22);

    let nextIdx = baseIdx;
    if (Math.abs(dx) >= threshold || (Math.abs(dx) >= 28 && velocity > 0.38)) {
      nextIdx = dx < 0 ? baseIdx + 1 : baseIdx - 1;
    }
    nextIdx = Math.max(0, Math.min(TAB_ORDER.length - 1, nextIdx));

    track.classList.remove("is-dragging");
    if (nextIdx !== baseIdx) {
      switchHubTab(TAB_ORDER[nextIdx]);
    } else {
      setTrackIndex(baseIdx, true);
    }
  };

  hubEl.addEventListener("touchend", finishDrag, { passive: true });
  hubEl.addEventListener("touchcancel", finishDrag, { passive: true });
})();

document.querySelector("#chatScreen .chat-brand")?.addEventListener("click", () => {
  if (activeChatMode === "friend" && activeFriendChat?.id) {
    openUserMiniProfile(
      activeFriendChat.id,
      activeFriendChat.display_name || "Friend",
      activeFriendChat.avatar_url || null
    );
  } else if (activeChatMode === "group" && activeGroupChat?.id) {
    openGroupInfoModal();
  }
});

document.querySelectorAll("[data-friends-screen-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFriendsScreenTab = btn.getAttribute("data-friends-screen-tab") === "requests" ? "requests" : "chats";
    if (activeFriendsScreenTab === "chats") {
      lastSeenChatsUnreadCount = countUnreadFriends();
    }
    if (activeFriendsScreenTab === "requests") {
      markCurrentFollowersSeen();
    }
    renderFriendsScreenList();
  });
});

$("addFriendChatBtn")?.addEventListener("click", async () => {
  closeChatActionsMenu();
  if (!partnerProfile?.id) {
    setChatNotice("Partner profile ID is not synced yet. Try again in a moment.", 3000);
    return;
  }
  try {
    const res = await callFriendsApi("follow", { targetId: partnerProfile.id });
    setChatNotice(
      (res?.isMutual || res?.status === "accepted") ? (getAppLang() === "id" ? "Saling mengikuti! Kalian sekarang berteman." : "Mutual follow! You are now friends.") : (getAppLang() === "id" ? "Diikuti!" : "Followed!"),
      3000
    );
    refreshFriendsOverview();
  } catch (err) {
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal mengikuti pengguna." : "Failed to follow user."), 3500);
  }
});

$("pinChatBtn")?.addEventListener("click", () => {
  closeChatActionsMenu();
  const pinKey = getActiveChatPinKey();
  if (!pinKey) return;
  const nowPinned = toggleChatPinned(pinKey);
  syncPinChatButtonUI();
  renderFriendsScreenList();
  setChatNotice(nowPinned ? (getAppLang() === "id" ? "Obrolan disematkan ke atas." : "Chat pinned to top.") : (getAppLang() === "id" ? "Sematan obrolan dilepas." : "Chat unpinned."), 2200);
});

$("clearFriendChatBtn")?.addEventListener("click", async () => {
  closeChatActionsMenu();
  if (activeChatMode === "group" && activeGroupChat?.id) {
    const confirmed = await showModal(
      "Clear All Chat",
      `<p>Clear all messages in <strong>${escapeHtmlText(activeGroupChat.name || "this group")}</strong> from your view?</p>`,
      [
        { label: "Cancel", value: false },
        { label: "Clear All", value: true, className: "danger" }
      ]
    );
    if (!confirmed) return;
    const groupId = activeGroupChat.id;
    const clearedTs = Date.now() + 2000;
    setGroupClearedAt(groupId, clearedTs);
    deleteGroupRoomCaches(groupId);
    activeGroupChat.lastMessage = "";
    activeGroupChat.lastMessageAt = new Date(clearedTs).toISOString();
    const cachedGroup = (friendsOverviewCache.groups || []).find((g) => g.id === groupId);
    if (cachedGroup) {
      cachedGroup.lastMessage = "";
      cachedGroup.lastMessageAt = activeGroupChat.lastMessageAt;
    }
    knownMessages.clear();
    messageCache.clear();
    messageReactionCache.clear();
    $("messages").innerHTML = "";
    renderFriendsScreenList();
    setChatNotice("Chat cleared.", 2200);
    return;
  }
  if (!activeFriendChat?.conversationId) return;
  const confirmed = await showModal(
    "Clear All Chat",
    `<p>Clear all messages in your chat with ${escapeHtmlText(activeFriendChat.profile?.display_name || "this friend")}?</p>`,
    [
      { label: "Cancel", value: false },
      { label: "Clear All", value: true, className: "danger" }
    ]
  );
  if (!confirmed) return;
  const convId = activeFriendChat.conversationId;
  const clearedTs = Date.now() + 2000;
  setFriendClearedAt(convId, clearedTs);
  friendChatMemoryCache.delete(convId);
  activeFriendChat.lastMessage = "";
  activeFriendChat.lastMessageAt = new Date(clearedTs).toISOString();
  const cachedFriend = (friendsOverviewCache.friends || []).find((f) => f.conversationId === convId);
  if (cachedFriend) {
    cachedFriend.lastMessage = "";
    cachedFriend.lastMessageAt = activeFriendChat.lastMessageAt;
  }
  knownMessages.clear();
  messageCache.clear();
  messageReactionCache.clear();
  $("messages").innerHTML = "";
  renderFriendsScreenList();

  setChatNotice("Clearing chat...", 0);
  try {
    await callFriendsApi("clear_chat", { conversationId: convId });
    setChatNotice("Chat cleared.", 2500);
  } catch (err) {
    console.warn("Server clear_chat skipped:", err.message);
    setChatNotice("Chat cleared locally.", 2500);
  }
});

const THREE_DOTS_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>`;

function closeRowActionMenu(options = {}) {
  const wasOpen = Boolean(document.querySelector(".row-action-menu"));
  document.querySelectorAll(".row-action-menu-backdrop, .row-action-menu").forEach((el) => el.remove());
  if (wasOpen) {
    if (options && options.fromPopstate) {
      const idx = strangerNavStack.lastIndexOf("rowMenu");
      if (idx !== -1) strangerNavStack.splice(idx, 1);
    } else {
      syncPopBackSentinel("rowMenu");
    }
  }
}

function openRowActionMenu(anchorBtn, items = []) {
  closeRowActionMenu();
  if (!anchorBtn || !items.length) return;
  pushBackSentinel("rowMenu");

  const backdrop = document.createElement("div");
  backdrop.className = "row-action-menu-backdrop";
  backdrop.addEventListener("click", (ev) => {
    ev.stopPropagation();
    closeRowActionMenu();
  });

  const menu = document.createElement("div");
  menu.className = "row-action-menu";
  menu.setAttribute("role", "menu");

  for (const item of items) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "row-action-menu-item" + (item.danger ? " is-danger" : "");
    b.setAttribute("role", "menuitem");
    b.innerHTML = `${item.icon || ""}<span>${escapeHtmlText(item.label || "")}</span>`;
    b.addEventListener("click", (ev) => {
      ev.stopPropagation();
      closeRowActionMenu();
      if (typeof item.onClick === "function") item.onClick();
    });
    menu.appendChild(b);
  }

  document.body.appendChild(backdrop);
  document.body.appendChild(menu);

  const rect = anchorBtn.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();
  const vw = window.innerWidth || document.documentElement.clientWidth;
  const vh = window.innerHeight || document.documentElement.clientHeight;

  let left = rect.right - menuRect.width;
  if (left < 12) left = 12;
  if (left + menuRect.width > vw - 12) left = vw - menuRect.width - 12;

  let top = rect.bottom + 6;
  if (top + menuRect.height > vh - 16) {
    top = Math.max(12, rect.top - menuRect.height - 6);
  }

  menu.style.left = `${Math.round(left)}px`;
  menu.style.top = `${Math.round(top)}px`;
}

function renderContactsScreen() {
  const listEl = $("contactsList");
  const countEl = $("contactsCountBadge");
  const filterRaw = ($("contactsFilterInput")?.value || "").trim().toLowerCase();
  const allFriends = Array.isArray(friendsOverviewCache?.friends) ? friendsOverviewCache.friends : [];
  const filtered = filterRaw
    ? allFriends.filter((f) => {
        const name = String(f.profile?.display_name || "").toLowerCase();
        const id = String(f.id || "").toLowerCase();
        return name.includes(filterRaw) || id.includes(filterRaw);
      })
    : allFriends;

  if (countEl) countEl.textContent = String(allFriends.length);
  if (!listEl) return;

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="search-result-empty">${allFriends.length === 0 ? "No contacts yet. Find friends by ID to start chatting!" : (getAppLang() === "id" ? "Tidak ada kontak yang cocok." : "No contacts match your filter.")}</div>`;
    return;
  }

  listEl.innerHTML = filtered.map((f, i) => {
    const name = (f.profile?.display_name || "").trim() || "Stranger";
    const blocked = typeof isUserBlocked === "function" && isUserBlocked(f.id);
    const shortId = escapeHtmlText(String(f.id || ""));
    return `
      <div class="contact-manage-row" data-contact-id="${shortId}">
        <div class="friend-avatar-wrap">
          <div class="avatar-preview-circle small">
            <img id="contactRowImg_${i}" alt="Contact photo" hidden>
            <span id="contactRowFb_${i}" class="avatar-fallback"><svg class="avatar-empty-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg></span>
          </div>
          <span class="friend-avatar-online-dot${onlineUsersSet.has(f.id) ? "" : " is-offline"}"></span>
        </div>
        <div class="contact-manage-meta">
          <strong>${escapeHtmlText(name)}</strong>
          <small>${shortId}${blocked ? " · Blocked" : ""}</small>
        </div>
        <div class="contact-manage-actions">
          <button type="button" class="row-more-btn contact-more-btn" data-contact-menu="${shortId}" aria-label="Contact options" title="Options">${THREE_DOTS_SVG}</button>
          <button type="button" data-contact-act="chat" data-id="${shortId}" hidden></button>
          <button type="button" data-contact-act="unfollow" data-id="${shortId}" hidden></button>
          <button type="button" data-contact-act="block" data-id="${shortId}" data-blocked="${blocked ? "1" : "0"}" hidden></button>
        </div>
      </div>`;
  }).join("");

  filtered.forEach((f, i) => {
    renderAvatarElement($(`contactRowImg_${i}`), $(`contactRowFb_${i}`), f.profile?.avatar_url);
  });

  listEl.querySelectorAll("[data-contact-menu]").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const row = btn.closest(".contact-manage-row");
      if (!row) return;
      const chatBtn = row.querySelector('[data-contact-act="chat"]');
      const unfollowBtn = row.querySelector('[data-contact-act="unfollow"]');
      const blockBtn = row.querySelector('[data-contact-act="block"]');
      const isBlocked = blockBtn?.getAttribute("data-blocked") === "1";
      openRowActionMenu(btn, [
        {
          label: getAppLang() === "id" ? "Pesan" : "Message",
          icon: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
          onClick: () => chatBtn?.click()
        },
        {
          label: t("menu_unfollow"),
          icon: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="22" y1="11" x2="16" y2="11"/></svg>`,
          onClick: () => unfollowBtn?.click()
        },
        {
          label: isBlocked ? (getAppLang() === "id" ? "Buka Blokir" : "Unblock") : (getAppLang() === "id" ? "Blokir" : "Block"),
          danger: !isBlocked,
          icon: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/></svg>`,
          onClick: () => blockBtn?.click()
        }
      ]);
    });
  });

  listEl.querySelectorAll("[data-contact-act]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const act = btn.getAttribute("data-contact-act");
      const targetId = btn.getAttribute("data-id");
      const friendObj = (friendsOverviewCache?.friends || []).find((x) => x.id === targetId);
      const name = (friendObj?.profile?.display_name || "").trim() || "Stranger";
      if (!targetId) return;

      if (act === "chat") {
        if (friendObj) openFriendChat(friendObj);
        return;
      }

      if (act === "unfollow") {
        const ok = await showModal(
          "Unfollow Contact",
          `<p>Unfollow <strong>${escapeHtmlText(name)}</strong>? You won't be mutual friends until you follow again.</p>`,
          [
            { label: "Cancel", value: false },
            { label: t("menu_unfollow"), value: true, className: "danger" }
          ]
        );
        if (!ok) return;
        btn.disabled = true;
        try {
          await callFriendsApi("unfollow", { targetId });
          await refreshFriendsOverview();
          renderContactsScreen();
        } catch (err) {
          setHomeStatus(err.message || (getAppLang() === "id" ? "Gagal berhenti mengikuti." : "Failed to unfollow."));
          btn.disabled = false;
        }
        return;
      }

      if (act === "block") {
        if (isUserBlocked(targetId)) {
          unblockUser(targetId);
        } else {
          const ok = await showModal(
            "Block User",
            `<p>Block <strong>${escapeHtmlText(name)}</strong>?</p>`,
            [
              { label: "Cancel", value: false },
              { label: "Block", value: true, className: "danger" }
            ]
          );
          if (!ok) return;
          blockUser(targetId, name);
        }
        renderContactsScreen();
      }
    });
  });
}

let chatsFabOpen = false;
function setChatsFabOpen(open) {
  chatsFabOpen = Boolean(open);
  const menu = $("chatsFabMenu");
  const backdrop = $("chatsFabBackdrop");
  const btn = $("newGroupBtn");
  const wrap = $("chatsFabWrap");
  if (wrap) wrap.classList.toggle("is-open", chatsFabOpen);
  if (menu) menu.hidden = !chatsFabOpen;
  if (backdrop) backdrop.hidden = !chatsFabOpen;
  if (btn) {
    btn.classList.toggle("is-open", chatsFabOpen);
    btn.setAttribute("aria-expanded", chatsFabOpen ? "true" : "false");
  }
}

$("newGroupBtn")?.addEventListener("click", (e) => {
  e.stopPropagation();
  setChatsFabOpen(!chatsFabOpen);
});

$("chatsFabBackdrop")?.addEventListener("click", () => {
  setChatsFabOpen(false);
});

$("fabContactsBtn")?.addEventListener("click", () => {
  setChatsFabOpen(false);
  if ($("contactsFilterInput")) $("contactsFilterInput").value = "";
  renderContactsScreen();
  showScreen("contactsScreen");
});

$("fabRandomChatBtn")?.addEventListener("click", () => {
  setChatsFabOpen(false);
  if (typeof playTabSound === "function") playTabSound();
  if (conversationId) {
    setHomeStatus("");
    showModal(
      "Active Random Chat",
      "<p>You're still in an active random chat. Return to your ongoing conversation to continue or end it first.</p>",
      [{ label: "OK", value: true, className: "primary" }]
    ).then(() => {
      if (conversationId) openChat(conversationId);
    });
    return;
  }
  startSearch();
});

$("contactsBackBtn")?.addEventListener("click", () => {
  syncPopBackSentinel("contactsScreen");
  showScreen("hubScreen");
});

$("contactsFilterInput")?.addEventListener("input", () => {
  renderContactsScreen();
});

$("contactsCreateGroupBtn")?.addEventListener("click", () => {
  openCreateGroupModal();
});

$("toggleHubSearchBtn")?.addEventListener("click", () => {
  if ($("searchScreenResult")) $("searchScreenResult").innerHTML = "";
  showScreen("searchScreen");
  setTimeout(() => $("hubSearchInput")?.focus(), 80);
});

$("searchBackBtn")?.addEventListener("click", () => {
  syncPopBackSentinel("searchScreen");
  showScreen("hubScreen");
});
$("groupInfoBtn")?.addEventListener("click", openGroupInfoModal);

$("requestRejoinGroupBtn")?.addEventListener("click", async () => {
  if (activeChatMode !== "group" || !activeGroupChat?.id) return;
  const btn = $("requestRejoinGroupBtn");
  if (btn) {
    btn.disabled = true;
  }
  rejoinStatusLockUntil = Date.now() + 8000;
  try {
    const r = await callFriendsApi("request_rejoin_group", { groupId: activeGroupChat.id });
    if (!r?.success) throw new Error(r?.error || (getAppLang() === "id" ? "Gagal mengirim permintaan." : "Failed to send request."));
    if (r.alreadyActive) {
      rejoinStatusLockUntil = 0;
      activeGroupChat.myStatus = "active";
      syncGroupMembershipBar("active");
      loadGroupMessages();
      return;
    }
    rejoinStatusLockUntil = Date.now() + 4500;
    activeGroupChat.myStatus = "rejoin_requested";
    syncGroupMembershipBar("rejoin_requested");
    if (r.adminId) {
      sendUserInboxPing([r.adminId], {
        mode: "group_event",
        eventType: "rejoin_request",
        chatId: activeGroupChat.id,
        groupName: r.groupName || activeGroupChat.name || "Group",
        senderId: currentProfile?.id,
        title: getAppLang() === "id" ? "Permintaan Gabung Ulang Grup" : "Group Rejoin Request",
        preview: getAppLang() === "id" ? `${currentProfile?.display_name || "Seseorang"} meminta bergabung kembali ke ${r.groupName || "Grup"}` : `${currentProfile?.display_name || "Someone"} requested to rejoin ${r.groupName || "Group"}`
      });
    }
    refreshFriendsOverview();
  } catch (err) {
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal mengirim permintaan gabung ulang." : "Failed to send rejoin request."), 3000);
    if (btn) {
      btn.disabled = false;
    }
  }
});

$("cancelRejoinGroupBtn")?.addEventListener("click", async () => {
  if (activeChatMode !== "group" || !activeGroupChat?.id) return;
  const btn = $("cancelRejoinGroupBtn");
  if (btn) btn.disabled = true;
  rejoinStatusLockUntil = Date.now() + 8000;
  try {
    const r = await callFriendsApi("cancel_rejoin_request", { groupId: activeGroupChat.id });
    if (!r?.success) throw new Error(r?.error || (getAppLang() === "id" ? "Gagal membatalkan permintaan." : "Failed to cancel request."));
    rejoinStatusLockUntil = Date.now() + 4500;
    activeGroupChat.myStatus = "kicked";
    syncGroupMembershipBar("kicked");
    refreshFriendsOverview();
  } catch (err) {
    rejoinStatusLockUntil = 0;
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal membatalkan permintaan gabung ulang." : "Failed to cancel rejoin request."), 3000);
    if (btn) btn.disabled = false;
  }
});

$("deleteKickedGroupBtn")?.addEventListener("click", async () => {
  if (activeChatMode !== "group" || !activeGroupChat?.id) return;
  const btn = $("deleteKickedGroupBtn");
  if (btn) btn.disabled = true;
  try {
    const gid = activeGroupChat.id;
    setGroupClearedAt(gid, Date.now());
    deleteGroupRoomCaches(gid);
    await callFriendsApi("dismiss_kicked_group", { groupId: gid });
    await refreshFriendsOverview();
    handleChatBackToHub();
  } catch (err) {
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal menghapus grup." : "Failed to delete group."), 3000);
    if (btn) btn.disabled = false;
  }
});
$("leaveGroupChatBtn")?.addEventListener("click", leaveActiveGroup);
$("blockFriendChatBtn")?.addEventListener("click", async () => {
  closeChatActionsMenu();
  if (!activeFriendChat?.id) return;
  const targetName = activeFriendChat.profile?.display_name || "this user";
  const confirmed = await showModal(
    "Block User",
    `<p>Block ${escapeHtmlText(targetName)}? You will unfollow them and exit this chat.</p>`,
    [
      { label: "Cancel", value: false },
      { label: "Block", value: true, className: "danger" }
    ]
  );
  if (!confirmed) return;
  setChatNotice("Blocking user...", 0);
  blockUser(activeFriendChat.id, targetName);
  if (activeFriendChat.conversationId) {
    setFriendClearedAt(activeFriendChat.conversationId, Date.now());
    friendChatMemoryCache.delete(activeFriendChat.conversationId);
  }
  if (activeFriendChat.conversationId) {
    setFriendClearedAt(activeFriendChat.conversationId, Date.now());
    friendChatMemoryCache.delete(activeFriendChat.conversationId);
  }
  try {
    await callFriendsApi("unfollow", { targetId: activeFriendChat.id });
    await refreshFriendsOverview();
  } catch {}
  clearChatNotice();
  handleChatBackToHub();
});

$("unfriendChatBtn")?.addEventListener("click", async () => {
  closeChatActionsMenu();
  if (!activeFriendChat?.id) return;
  const confirmed = await showModal(
    "Unfollow",
    `<p>Unfollow ${escapeHtmlText(activeFriendChat.profile?.display_name || "this user")}? You will no longer be mutual friends.</p>`,
    [
      { label: "Cancel", value: false },
      { label: t("menu_unfollow"), value: true, className: "danger" }
    ]
  );
  if (!confirmed) return;
  try {
    await callFriendsApi("unfollow", { targetId: activeFriendChat.id });
    await refreshFriendsOverview();
    handleChatBackToHub();
  } catch (err) {
    setChatNotice(err.message || (getAppLang() === "id" ? "Gagal berhenti mengikuti." : "Failed to unfollow."), 3500);
  }
});

$("backToHubBtn")?.addEventListener(
  "click",
  handleChatBackToHub
);

$("sendBtn").addEventListener(
  "click",
  handleSendAction
);

$("voiceCancelBtn").addEventListener(
  "click",
  () => stopVoiceRecording("cancel")
);

$("voiceSendBtn").addEventListener(
  "click",
  () => stopVoiceRecording("send")
);

$("attachBtn").addEventListener(
  "click",
  (event) => {
    event.stopPropagation();
    const menu = $("attachMenu");
    if (!menu) return;
    setAttachMenuOpen(menu.hidden);
  }
);

$("photoSelectBtn").addEventListener(
  "click",
  (event) => {
    event.stopPropagation();
    closeAttachMenu();
    closeChatActionsMenu();
    $("photoInput").click();
  }
);

$("photoInput").addEventListener(
  "change",
  handlePhotoSelection
);

$("cancelPhotoBtn").addEventListener(
  "click",
  clearSelectedPhoto
);

$("videoSelectBtn").addEventListener(
  "click",
  (event) => {
    event.stopPropagation();
    closeAttachMenu();
    closeChatActionsMenu();
    $("videoInput").click();
  }
);

$("videoInput").addEventListener(
  "change",
  handleVideoSelection
);

$("cancelVideoBtn").addEventListener(
  "click",
  clearSelectedVideo
);

$("reportBtn").addEventListener(
  "click",
  reportUser
);

$("nextBtn").addEventListener(
  "click",
  nextPartner
);

$("endBtn").addEventListener(
  "click",
  endChat
);

$("messageInput").addEventListener(
  "input",
  () => {
    autoResizeComposer();
    syncSendButtonMode();
    handleTypingInput();
  }
);

$("messageInput").addEventListener(
  "blur",
  stopLocalTyping
);

$("messageInput").addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendAction();
    }
  }
);

autoResizeComposer(true);
syncSendButtonMode();
setupMessageReactions();
restoreSessionOnLoad();

const STRANGER_VAPID_PUBLIC_KEY = "BFmrzv00z6_gJ8EJdQCL3Ckn6EHYuK5Lbf9wqlLanARzflXdkt3OIMLDtC-WsdT5yiErScMT6a1zAmACLjegDV8";
const PUSH_PREF_KEY = "stranger_push_enabled_v1";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function isPushSupported() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

function isPushToggleChecked() {
  if (!isPushSupported()) return false;
  return Notification.permission === "granted" && localStorage.getItem(PUSH_PREF_KEY) !== "0";
}

function getPushStatusHint() {
  if (!isPushSupported()) return t("push_unsupported");
  if (Notification.permission === "denied") return t("push_blocked");
  if (isPushToggleChecked()) return t("push_active");
  return t("push_idle");
}

async function getReadyServiceWorker() {
  if (!("serviceWorker" in navigator)) return null;
  let reg = await navigator.serviceWorker.getRegistration("./");
  if (!reg) {
    reg = await navigator.serviceWorker.register("./sw.js", { scope: "./" });
  }
  await navigator.serviceWorker.ready;
  return reg;
}

async function enablePushNotifications() {
  if (!isPushSupported()) throw new Error(t("push_unsupported_device"));
  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error((getAppLang() === "id" ? "Izin notifikasi ditolak" : "Notification permission denied"));
  }
  const reg = await getReadyServiceWorker();
  if (!reg) throw new Error((getAppLang() === "id" ? "Layanan latar belakang tidak tersedia" : "Service worker unavailable"));

  let subscription = await reg.pushManager.getSubscription();
  if (!subscription) {
    subscription = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(STRANGER_VAPID_PUBLIC_KEY)
    });
  }

  const subJson = subscription.toJSON();
  await callFriendsApi("save_push_subscription", {
    subscription: subJson,
    userAgent: navigator.userAgent
  });
  localStorage.setItem(PUSH_PREF_KEY, "1");
  return true;
}

async function disablePushNotifications() {
  localStorage.setItem(PUSH_PREF_KEY, "0");
  if (!isPushSupported()) return;
  const reg = await navigator.serviceWorker.getRegistration("./");
  const subscription = await reg?.pushManager?.getSubscription();
  if (subscription) {
    const endpoint = subscription.endpoint;
    await callFriendsApi("delete_push_subscription", { endpoint }).catch(() => {});
    await subscription.unsubscribe().catch(() => {});
  }
}

async function syncExistingPushSubscription() {
  if (!isPushSupported() || !currentProfile?.id) return;
  if (Notification.permission !== "granted" || localStorage.getItem(PUSH_PREF_KEY) === "0") return;
  try {
    const reg = await getReadyServiceWorker();
    if (!reg) return;
    let subscription = await reg.pushManager.getSubscription();
    if (!subscription) {
      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(STRANGER_VAPID_PUBLIC_KEY)
      });
    }
    await callFriendsApi("save_push_subscription", {
      subscription: subscription.toJSON(),
      userAgent: navigator.userAgent
    });
  } catch (err) {
    console.warn("Push sync skipped:", err);
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./sw.js", { scope: "./" });
      navigator.serviceWorker.addEventListener("message", async (event) => {
        if (event.data?.type !== "STRANGER_PUSH_CLICK") return;
        const p = event.data.payload || {};
        try {
          if (p.type === "friend" && p.chatId) {
            await refreshFriendsOverview().catch(() => {});
            const fr = (friendsOverviewCache.friends || []).find((f) => f.conversationId === p.chatId || f.id === p.senderId);
            if (fr) openFriendChat(fr);
          } else if (p.type === "group" && p.chatId) {
            await refreshFriendsOverview().catch(() => {});
            const gr = (friendsOverviewCache.groups || []).find((g) => g.id === p.chatId);
            if (gr && typeof openGroupChat === "function") openGroupChat(gr, { staffOnly: Boolean(p.staffOnly) });
          } else if (p.type === "follow" && p.senderId) {
            openUserProfileModal(p.senderId);
          }
        } catch {}
      });
      setTimeout(() => { syncExistingPushSubscription(); }, 2500);
    } catch (err) {
      console.warn("Service worker registration failed:", err);
    }
  });
}


function parseStoryReplyPayload(raw) {
  if (typeof raw !== "string" || !raw.startsWith("{")) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.__storyReply === true) return parsed;
  } catch {
    if (raw.includes('"__storyReply":true')) {
      const m = raw.match(/"text":"((?:\\.|[^"\\])*)"/);
      let extracted = "";
      if (m && m[1]) {
        try { extracted = JSON.parse(`"${m[1]}"`); } catch { extracted = m[1]; }
      }
      return { __storyReply: true, text: String(extracted || "") };
    }
  }
  return null;
}

// =========================
// FRIEND STORIES (TEXT, PHOTO, VIDEO - 24H)
// =========================

let friendStoriesCache = { myStories: [], friendGroups: [] };
let activeStoryViewerState = null;
let storyAutoAdvanceTimer = null;
let storyPaused = false;
let storyRemainingMs = 5000;
let storyStartedAt = 0;
const STORY_DURATION_MS = 5000;

const STORY_BG_PRESETS = ["#0f172a", "#2563eb", "#059669", "#7c3aed", "#e11d48"];

async function callStoriesApi(action, extra = {}) {
  if (!currentProfile?.id) throw new Error((getAppLang() === "id" ? "Silakan masuk terlebih dahulu." : "Please sign in first."));
  return await callFunction("stories-api", {
    action,
    profileId: currentProfile.id,
    passwordHash: currentProfile.password_hash || "",
    ...extra
  });
}

async function refreshFriendStories() {
  if (!currentProfile?.id) return null;
  try {
    const res = await callStoriesApi("list_stories");
    if (res?.success) {
      friendStoriesCache = {
        myStories: Array.isArray(res.myStories) ? res.myStories : [],
        friendGroups: Array.isArray(res.friendGroups) ? res.friendGroups : []
      };
      renderStoriesTray();
      return friendStoriesCache;
    }
  } catch (err) {
    console.warn("Stories load skipped:", err.message);
  }
  return null;
}

function formatStoryRelativeTime(iso) {
  const diffSec = Math.max(1, Math.floor((Date.now() - (Date.parse(iso || "") || Date.now())) / 1000));
  if (diffSec < 60) return getAppLang() === "id" ? "Baru saja" : "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return getAppLang() === "id" ? `${mins} mnt lalu` : `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  return getAppLang() === "id" ? `${hrs} jam lalu` : `${hrs}h ago`;
}

function renderStoriesTray() {
  const tray = $("friendsStoriesTray");
  if (!tray || !currentProfile) return;

  const myStories = friendStoriesCache.myStories || [];
  const friendGroups = friendStoriesCache.friendGroups || [];

  const items = [];
  items.push(`
    <button type="button" class="story-tray-item" id="myStoryTrayBtn">
      <div class="story-ring ${myStories.length > 0 ? "has-unseen" : "is-mine-empty"}">
        <div class="story-ring-inner">
          <img id="myStoryTrayImg" alt="Your story" hidden>
          <span id="myStoryTrayFb" class="avatar-fallback"><svg class="avatar-empty-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg></span>
        </div>
        <span id="myStoryAddBadge" class="story-add-badge" role="button" aria-label="Add story" title="Add story">+</span>
      </div>
      <span class="story-tray-label">${t("hub_your_story")}</span>
    </button>
  `);

  friendGroups.forEach((grp, idx) => {
    const hasUnseen = (grp.stories || []).some((s) => !s.viewed);
    const name = (grp.profile?.display_name || "").trim() || "Friend";
    items.push(`
      <button type="button" class="story-tray-item" data-story-group="${idx}">
        <div class="story-ring ${hasUnseen ? "has-unseen" : ""}">
          <div class="story-ring-inner">
            <img id="storyTrayImg_${idx}" alt="${escapeHtmlAttr(name)}" hidden>
            <span id="storyTrayFb_${idx}" class="avatar-fallback"><svg class="avatar-empty-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg></span>
          </div>
        </div>
        <span class="story-tray-label">${escapeHtmlText(name)}</span>
      </button>
    `);
  });

  tray.innerHTML = items.join("");
  renderAvatarElement($("myStoryTrayImg"), $("myStoryTrayFb"), currentProfile.avatar_url);

  friendGroups.forEach((grp, idx) => {
    renderAvatarElement($(`storyTrayImg_${idx}`), $(`storyTrayFb_${idx}`), grp.profile?.avatar_url);
  });

  $("myStoryAddBadge")?.addEventListener("click", (e) => {
    e.stopPropagation();
    openAddStoryModal();
  });

  $("myStoryTrayBtn")?.addEventListener("click", () => {
    if (myStories.length > 0) {
      openStoryViewer([
        {
          profile: currentProfile,
          stories: myStories,
          isMine: true
        }
      ], 0);
    } else {
      openAddStoryModal();
    }
  });

  tray.querySelectorAll("[data-story-group]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-story-group"));
      if (friendGroups[idx]) {
        openStoryViewer(friendGroups, idx);
      }
    });
  });
}

function openAddStoryModal() {
  if (!currentProfile) return;
  let activeMode = "text";
  let activeBg = STORY_BG_PRESETS[0];
  let mediaDataUrl = "";
  let selectedStoryVideoFile = null;
  let selectedStoryVideoObjectUrl = "";

  const isId = getAppLang() === "id";
  const html = `
    <div class="story-composer-full is-white-composer">
      <div class="story-full-topbar">
        <div class="story-white-title-group">
          <strong class="story-white-title">${isId ? "Tambah Cerita" : "Create Story"}</strong>
          <span class="story-full-ttl-pill">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
            <span>${t("media_24h")}</span>
          </span>
        </div>
        <button type="button" id="storyComposerCloseBtn" class="story-full-close-btn" aria-label="Close">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="story-white-mode-bar">
        <button type="button" class="story-full-mode-pill is-active" data-story-mode="text">${isId ? "Teks" : "Text"}</button>
        <button type="button" class="story-full-mode-pill" data-story-mode="photo">${isId ? "Foto" : "Photo"}</button>
        <button type="button" class="story-full-mode-pill" data-story-mode="video">Video</button>
      </div>

      <div class="story-white-scroll-body">
        <div id="storyTextPanel" class="story-full-panel">
          <div id="storyTextStage" class="story-full-text-stage" style="background:${activeBg}">
            <textarea id="storyTextInput" class="story-full-textarea" maxlength="280" placeholder="${isId ? "Tulis ceritamu..." : "Write a story..."}"></textarea>
          </div>
          <div class="story-full-color-row">
            ${STORY_BG_PRESETS.map((c, i) => `<button type="button" class="story-color-swatch${i === 0 ? " is-active" : ""}" data-story-bg="${c}" style="background:${c}" aria-label="Color ${i + 1}"></button>`).join("")}
          </div>
        </div>

        <div id="storyMediaPanel" class="story-full-panel story-full-media-panel" hidden>
          <input id="storyMediaFileInput" type="file" accept="image/*" hidden>
          <div id="storyMediaEmptyPrompt" class="story-full-media-prompt">
            <button id="storyPickMediaBtn" class="post-compose-pick-btn story-white-pick-btn" type="button">
              <span id="storyPickIconBadge" class="post-compose-icon-badge" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
              </span>
              <strong id="storyPickMediaLabel" class="post-compose-pick-title">${isId ? "Unggah Foto" : "Upload Photo"}</strong>
              <span id="storyPickMediaSub" class="post-compose-pick-sub">${isId ? "Pilih foto dari galeri atau kamera" : "Choose a photo or take a new one"}</span>
              <span id="storyFormatPills" class="post-compose-format-pills" aria-hidden="true">
                <span class="post-compose-format-pill">JPG</span>
                <span class="post-compose-format-pill">PNG</span>
              </span>
              <small id="storyMediaHint" class="post-compose-pick-limit">${isId ? "Maks 20 MB · Terhapus otomatis dalam 24 jam" : "Max 20 MB · Auto-deletes in 24h"}</small>
            </button>
          </div>
          <img id="storyPhotoPreview" class="story-full-media-preview" alt="Story preview" hidden>
          <video id="storyVideoPreview" class="story-full-media-preview" controls controlsList="nodownload noplaybackrate noremoteplayback" disablepictureinpicture disableremoteplayback oncontextmenu="return false;" playsinline muted hidden></video>

          <div class="story-white-caption-section">
            <div class="post-compose-label-row">
              <label for="storyMediaCaption">${isId ? "Caption" : "Caption"}</label>
            </div>
            <input id="storyMediaCaption" class="story-full-caption-input" type="text" maxlength="160" placeholder="${isId ? "Tambahkan caption..." : "Add a caption..."}">
          </div>
        </div>

        <div id="storyComposerStatus" class="story-full-status"></div>
      </div>

      <div class="story-full-bottombar">
        <button type="button" id="storyComposerPostBtn" class="post-compose-publish-btn">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          <span>${isId ? "Bagikan Cerita" : "Share Story"}</span>
        </button>
      </div>
    </div>
  `;

  if (modalResolver) closeModal(null);
  $("modalTitle").textContent = (getAppLang() === "id" ? "Tambah Cerita" : "Add Story");
  $("modalBody").innerHTML = html;
  $("modalActions").innerHTML = "";
  $("appModal").classList.add("is-fullpage", "is-story-composer");
  $("appModal").hidden = false;
  pushBackSentinel("appModal");

  const cancelBtn = $("storyComposerCloseBtn");
  cancelBtn?.addEventListener("click", () => closeModal(null));
  const postBtn = $("storyComposerPostBtn");

  const textPanel = $("storyTextPanel");
  const mediaPanel = $("storyMediaPanel");
  const fileInput = $("storyMediaFileInput");
  const photoPrev = $("storyPhotoPreview");
  const videoPrev = $("storyVideoPreview");
  const pickBtn = $("storyPickMediaBtn");
  const mediaHint = $("storyMediaHint");
  const statusEl = $("storyComposerStatus");

  const resetMediaSelection = () => {
    mediaDataUrl = "";
    if (photoPrev) { photoPrev.removeAttribute("src"); photoPrev.hidden = true; }
    if (videoPrev) { videoPrev.removeAttribute("src"); videoPrev.hidden = true; }
    if ($("storyMediaEmptyPrompt")) $("storyMediaEmptyPrompt").hidden = false;
    if (fileInput) fileInput.value = "";
  };

  $("modalBody").querySelectorAll("[data-story-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeMode = btn.getAttribute("data-story-mode") || "text";
      $("modalBody").querySelectorAll("[data-story-mode]").forEach((b) => b.classList.toggle("is-active", b === btn));
      resetMediaSelection();
      if (statusEl) statusEl.textContent = "";
      if (activeMode === "text") {
        textPanel.hidden = false;
        mediaPanel.hidden = true;
      } else {
        textPanel.hidden = true;
        mediaPanel.hidden = false;
        fileInput.accept = activeMode === "photo" ? "image/*" : "video/*";
        const isPhoto = activeMode === "photo";
        const lblEl = $("storyPickMediaLabel");
        const subEl = $("storyPickMediaSub");
        const pillsEl = $("storyFormatPills");
        const iconBadge = $("storyPickIconBadge");
        if (iconBadge) {
          iconBadge.innerHTML = isPhoto
            ? `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>`
            : `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="14" height="14" rx="2.5"/><polygon points="22 7 16 12 22 17 22 7"/></svg>`;
        }
        if (lblEl) lblEl.textContent = isPhoto ? (isId ? "Unggah Foto" : "Upload Photo") : (isId ? "Unggah Video" : "Upload Video");
        if (subEl) subEl.textContent = isPhoto
          ? (isId ? "Pilih foto dari galeri atau kamera" : "Choose a photo or take a new one")
          : (isId ? "Pilih video atau rekam yang baru" : "Choose a video or record a new one");
        if (pillsEl) pillsEl.innerHTML = isPhoto
          ? `<span class="post-compose-format-pill">JPG</span><span class="post-compose-format-pill">PNG</span>`
          : `<span class="post-compose-format-pill">MP4</span><span class="post-compose-format-pill">WEBM</span>`;
        const emptyPrompt = $("storyMediaEmptyPrompt");
        if (emptyPrompt) emptyPrompt.hidden = false;
        mediaHint.textContent = isPhoto
          ? (isId ? "Maks 20 MB · Terhapus otomatis dalam 24 jam" : "Max 20 MB · Auto-deletes in 24h")
          : (isId ? "Maks 50 MB · 30 detik · Terhapus otomatis 24 jam" : "Max 50 MB · 30s · Auto-deletes in 24h");
      }
    });
  });

  $("modalBody").querySelectorAll("[data-story-bg]").forEach((swatch) => {
    swatch.addEventListener("click", () => {
      activeBg = swatch.getAttribute("data-story-bg") || STORY_BG_PRESETS[0];
      $("storyTextStage").style.backgroundColor = activeBg;
      $("modalBody").querySelectorAll("[data-story-bg]").forEach((s) => s.classList.toggle("is-active", s === swatch));
    });
  });

  pickBtn?.addEventListener("click", () => fileInput?.click());

  fileInput?.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (statusEl) statusEl.textContent = "";
    try {
      if (activeMode === "photo") {
        const processed = typeof processSelectedPhoto === "function" ? await processSelectedPhoto(file) : file;
        mediaDataUrl = await blobToDataUrl(processed);
        photoPrev.src = mediaDataUrl;
        photoPrev.hidden = false;
        videoPrev.hidden = true;
        if ($("storyMediaEmptyPrompt")) $("storyMediaEmptyPrompt").hidden = true;
      } else {
        if (file.size > MAX_VIDEO_BYTES) {
          if (statusEl) statusEl.textContent = (getAppLang() === "id" ? "Batas ukuran video 50 MB." : "Video limit is 50 MB.");
          fileInput.value = "";
          return;
        }
        const storyDur = await getVideoDuration(file);
        if (storyDur > MAX_VIDEO_SECONDS) {
          if (statusEl) statusEl.textContent = (getAppLang() === "id" ? "Durasi video maksimal 30 detik." : "Video duration must be 30 seconds or less.");
          fileInput.value = "";
          return;
        }
        if (selectedStoryVideoObjectUrl) {
          try { URL.revokeObjectURL(selectedStoryVideoObjectUrl); } catch {}
        }
        selectedStoryVideoFile = file;
        selectedStoryVideoObjectUrl = URL.createObjectURL(file);
        mediaDataUrl = selectedStoryVideoObjectUrl;
        videoPrev.src = selectedStoryVideoObjectUrl;
        videoPrev.hidden = false;
        photoPrev.hidden = true;
        if ($("storyMediaEmptyPrompt")) $("storyMediaEmptyPrompt").hidden = true;
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = err.message || (getAppLang() === "id" ? "Gagal memuat media." : "Failed to load media.");
    }
  });

  postBtn.addEventListener("click", async () => {
    let storyType = activeMode;
    let content = "";
    let caption = "";

    if (storyType === "text") {
      content = ($("storyTextInput")?.value || "").trim();
      if (!content) {
        if (statusEl) statusEl.textContent = (getAppLang() === "id" ? "Tulis sesuatu untuk ceritamu." : "Write something for your story.");
        return;
      }
      const violation = findBlockedContactOrLinkViolation(content);
      if (violation) {
        if (statusEl) statusEl.textContent = violation;
        return;
      }
    } else {
      if (!mediaDataUrl) {
        if (statusEl) statusEl.textContent = `Please choose a ${storyType} first.`;
        return;
      }
      caption = ($("storyMediaCaption")?.value || "").trim();
      const violation = findBlockedContactOrLinkViolation(caption);
      if (violation) {
        if (statusEl) statusEl.textContent = violation;
        return;
      }
      content = mediaDataUrl;
    }

    postBtn.disabled = true;
    postBtn.textContent = storyType === "video" ? (getAppLang() === "id" ? "Mengunggah video..." : "Uploading video...") : "Sharing...";
    try {
      if (storyType === "video" && selectedStoryVideoFile) {
        content = await uploadVideoToStorage(selectedStoryVideoFile, "stories");
        if (selectedStoryVideoObjectUrl) {
          try { URL.revokeObjectURL(selectedStoryVideoObjectUrl); } catch {}
          selectedStoryVideoObjectUrl = "";
        }
      }
      postBtn.textContent = (getAppLang() === "id" ? "Membagikan..." : "Sharing...");
      await callStoriesApi("create_story", {
        storyType,
        content,
        bgColor: activeBg,
        caption
      });
      closeModal(null);
      await refreshFriendStories();
    } catch (err) {
      postBtn.disabled = false;
      postBtn.textContent = (getAppLang() === "id" ? "Bagikan Cerita" : "Share Story");
      if (statusEl) statusEl.textContent = err.message || (getAppLang() === "id" ? "Gagal membagikan cerita." : "Failed to share story.");
    }
  });
}

let storyClosedAt = 0;

document.addEventListener("click", (e) => {
  if (storyClosedAt && Date.now() - storyClosedAt < 450) {
    e.preventDefault();
    e.stopPropagation();
  }
}, true);

function closeStoryViewer() {
  storyClosedAt = Date.now();
  if (storyAutoAdvanceTimer) {
    clearTimeout(storyAutoAdvanceTimer);
    storyAutoAdvanceTimer = null;
  }
  const overlay = $("storyViewerOverlay");
  const wasOpen = overlay && !overlay.hidden;
  const wrap = $("storyContentWrap");
  if (wrap) wrap.innerHTML = "";
  if (overlay) overlay.hidden = true;
  if (wasOpen) syncPopBackSentinel("storyViewerOverlay");
  activeStoryViewerState = null;
  renderStoriesTray();
}

function openStoryViewer(groups, startGroupIndex = 0, startStoryIndex = 0) {
  if (!Array.isArray(groups) || groups.length === 0) return;
  activeStoryViewerState = {
    groups,
    groupIndex: startGroupIndex,
    storyIndex: startStoryIndex
  };
  const overlay = $("storyViewerOverlay");
  if (overlay) overlay.hidden = false;
  renderActiveStorySlide();
}

function stepStoryViewer(delta) {
  if (!activeStoryViewerState) return;
  const { groups, groupIndex, storyIndex } = activeStoryViewerState;
  const currentGroup = groups[groupIndex];
  if (!currentGroup) return closeStoryViewer();

  const nextStoryIdx = storyIndex + delta;
  if (nextStoryIdx >= 0 && nextStoryIdx < currentGroup.stories.length) {
    activeStoryViewerState.storyIndex = nextStoryIdx;
    renderActiveStorySlide();
  } else if (delta > 0 && groupIndex + 1 < groups.length) {
    activeStoryViewerState.groupIndex = groupIndex + 1;
    activeStoryViewerState.storyIndex = 0;
    renderActiveStorySlide();
  } else if (delta < 0 && groupIndex - 1 >= 0) {
    activeStoryViewerState.groupIndex = groupIndex - 1;
    activeStoryViewerState.storyIndex = Math.max(0, groups[groupIndex - 1].stories.length - 1);
    renderActiveStorySlide();
  } else {
    closeStoryViewer();
  }
}

function renderActiveStorySlide() {
  if (storyAutoAdvanceTimer) {
    clearTimeout(storyAutoAdvanceTimer);
    storyAutoAdvanceTimer = null;
  }
  if (!activeStoryViewerState) return;
  const { groups, groupIndex, storyIndex } = activeStoryViewerState;
  const group = groups[groupIndex];
  const story = group?.stories?.[storyIndex];
  if (!group || !story) return closeStoryViewer();

  const isMine = Boolean(group.isMine || group.profile?.id === currentProfile?.id);
  const barsWrap = $("storyProgressBars");
  if (barsWrap) {
    barsWrap.innerHTML = group.stories.map((_, i) => `
      <div class="story-progress-track${i < storyIndex ? " is-done" : ""}">
        <div class="story-progress-fill" id="storyProgFill_${i}" style="width:${i < storyIndex ? "100%" : "0%"};transition:none;"></div>
      </div>
    `).join("");
  }

  renderAvatarElement($("storyAuthorImg"), $("storyAuthorFb"), group.profile?.avatar_url);
  if ($("storyAuthorName")) $("storyAuthorName").textContent = isMine ? t("hub_your_story") : ((group.profile?.display_name || "").trim() || t("chat_friend_fallback"));
  if ($("storyTimeLabel")) $("storyTimeLabel").textContent = formatStoryRelativeTime(story.created_at);
  if ($("storyMoreBtn")) $("storyMoreBtn").hidden = !isMine;
  if ($("storyMoreMenu")) $("storyMoreMenu").hidden = true;
  if ($("storyReplyBar")) $("storyReplyBar").hidden = isMine;
  document.querySelector(".story-viewer-shell")?.classList.toggle("is-own-story", isMine);
  if ($("storyReplyInput")) $("storyReplyInput").value = "";

  const wrap = $("storyContentWrap");
  wrap.querySelectorAll("video").forEach((oldVid) => {
    try {
      oldVid.ontimeupdate = null;
      oldVid.onloadedmetadata = null;
      oldVid.oncanplay = null;
      oldVid.onended = null;
      oldVid.pause();
      oldVid.removeAttribute("src");
      oldVid.load();
    } catch {}
  });
  wrap.innerHTML = "";

  if (story.story_type === "text") {
    const card = document.createElement("div");
    card.className = "story-text-card";
    card.style.backgroundColor = story.bg_color || "#0f172a";
    card.textContent = story.content || "";
    wrap.appendChild(card);
  } else if (story.story_type === "photo") {
    const bgImg = document.createElement("img");
    bgImg.className = "story-media-backdrop";
    bgImg.src = story.content;
    bgImg.alt = "";
    bgImg.setAttribute("aria-hidden", "true");

    const img = document.createElement("img");
    img.className = "story-media-el";
    img.src = story.content;
    img.alt = "Story photo";
    img.onload = () => {
      img.classList.remove("is-cover");
    };
    wrap.append(bgImg, img);
  } else if (story.story_type === "video") {
    const vid = document.createElement("video");
    vid.className = "story-media-el";
    vid.src = story.content;
    vid.preload = "auto";
    vid.autoplay = true;
    vid.playsInline = true;
    vid.setAttribute("webkit-playsinline", "");
    vid.controls = false;
    lockVideoNoDownload(vid);

    const isThisVideoActive = () => (
      Boolean(activeStoryViewerState) &&
      activeStoryViewerState.storyIndex === storyIndex &&
      activeStoryViewerState.groups?.[activeStoryViewerState.groupIndex]?.stories?.[storyIndex]?.id === story.id &&
      wrap.contains(vid) &&
      $("storyViewerOverlay") && !$("storyViewerOverlay").hidden
    );
    const syncVideoProgress = () => {
      if (!isThisVideoActive()) return;
      const fill = $(`storyProgFill_${storyIndex}`);
      if (!fill || !vid.duration || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
      const pct = Math.min(100, Math.max(0, (vid.currentTime / vid.duration) * 100));
      fill.style.transition = "none";
      fill.style.width = `${pct}%`;
    };
    const tryPlayVideo = () => {
      if (storyPaused || !isThisVideoActive()) return;
      const p = vid.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          if (!isThisVideoActive() || storyPaused) return;
          // Fallback to muted autoplay so Android Chrome/WebView never stalls on the play icon
          vid.muted = true;
          vid.play().catch(() => {});
        });
      }
    };
    vid.onloadedmetadata = () => {
      if (!isThisVideoActive()) return;
      vid.classList.remove("is-cover");
      syncVideoProgress();
      tryPlayVideo();
    };
    vid.oncanplay = tryPlayVideo;
    vid.ontimeupdate = syncVideoProgress;
    vid.onended = () => {
      if (!isThisVideoActive()) return;
      const fill = $(`storyProgFill_${storyIndex}`);
      if (fill) {
        fill.style.transition = "none";
        fill.style.width = "100%";
      }
      stepStoryViewer(1);
    };
    wrap.appendChild(vid);
    tryPlayVideo();
  }

  if (story.caption) {
    const cap = document.createElement("div");
    cap.className = "story-viewer-caption";
    cap.textContent = story.caption;
    wrap.appendChild(cap);
  }

  storyPaused = false;
  storyRemainingMs = STORY_DURATION_MS;
  storyStartedAt = Date.now();

  const activeFill = $(`storyProgFill_${storyIndex}`);
  if (story.story_type !== "video") {
    if (activeFill) {
      activeFill.style.transition = `width ${STORY_DURATION_MS}ms linear`;
      requestAnimationFrame(() => {
        if (!storyPaused) activeFill.style.width = "100%";
      });
    }
    storyAutoAdvanceTimer = setTimeout(() => stepStoryViewer(1), STORY_DURATION_MS);
  } else if (activeFill) {
    activeFill.style.transition = "none";
    activeFill.style.width = "0%";
    const mainVid = wrap.querySelector("video.story-media-el");
    if (mainVid) {
      const tickVideoBar = () => {
        if (!activeStoryViewerState || activeStoryViewerState.storyIndex !== storyIndex) return;
        const curStory = activeStoryViewerState.groups?.[activeStoryViewerState.groupIndex]?.stories?.[storyIndex];
        if (!curStory || curStory.id !== story.id) return;
        const fill = $(`storyProgFill_${storyIndex}`);
        if (fill && mainVid.duration && Number.isFinite(mainVid.duration) && mainVid.duration > 0) {
          const pct = Math.min(100, Math.max(0, (mainVid.currentTime / mainVid.duration) * 100));
          fill.style.transition = "none";
          fill.style.width = `${pct}%`;
        }
        if (!mainVid.ended && $("storyViewerOverlay") && !$("storyViewerOverlay").hidden) {
          requestAnimationFrame(tickVideoBar);
        }
      };
      requestAnimationFrame(tickVideoBar);
    }
  }

  if (!isMine && !story.viewed) {
    story.viewed = true;
    callStoriesApi("mark_viewed", { storyId: story.id }).catch(() => {});
  }
}

function pauseStoryTimer() {
  if (!activeStoryViewerState || storyPaused) return;
  storyPaused = true;
  if (storyAutoAdvanceTimer) {
    clearTimeout(storyAutoAdvanceTimer);
    storyAutoAdvanceTimer = null;
  }
  const { groups, groupIndex, storyIndex } = activeStoryViewerState;
  const story = groups?.[groupIndex]?.stories?.[storyIndex];
  if (!story) return;

  if (story.story_type === "video") {
    $("storyContentWrap")?.querySelectorAll("video").forEach((v) => {
      try { if (!v.paused) v.pause(); } catch {}
    });
  } else {
    const elapsed = Math.max(0, Date.now() - storyStartedAt);
    storyRemainingMs = Math.max(0, storyRemainingMs - elapsed);
    const activeFill = $(`storyProgFill_${storyIndex}`);
    if (activeFill) {
      const pct = Math.min(100, Math.max(0, ((STORY_DURATION_MS - storyRemainingMs) / STORY_DURATION_MS) * 100));
      activeFill.style.transition = "none";
      activeFill.style.width = `${pct}%`;
    }
  }
}

function resumeStoryTimer() {
  if (!activeStoryViewerState || !storyPaused) return;
  const replyInput = $("storyReplyInput");
  if (replyInput && document.activeElement === replyInput) return;

  storyPaused = false;
  const { groups, groupIndex, storyIndex } = activeStoryViewerState;
  const story = groups?.[groupIndex]?.stories?.[storyIndex];
  if (!story) return;

  if (story.story_type === "video") {
    $("storyContentWrap")?.querySelectorAll("video").forEach((v) => {
      try { if (v.paused) v.play().catch(() => {}); } catch {}
    });
  } else {
    if (storyRemainingMs <= 40) {
      stepStoryViewer(1);
      return;
    }
    storyStartedAt = Date.now();
    const activeFill = $(`storyProgFill_${storyIndex}`);
    if (activeFill) {
      void activeFill.offsetWidth;
      activeFill.style.transition = `width ${storyRemainingMs}ms linear`;
      activeFill.style.width = "100%";
    }
    storyAutoAdvanceTimer = setTimeout(() => stepStoryViewer(1), storyRemainingMs);
  }
}

let storyHoldStartAt = 0;
let storyHoldZone = null;

$("storyStage")?.addEventListener("pointerdown", (e) => {
  if (e.target.closest("input, button, form")) return;
  storyHoldStartAt = Date.now();
  storyHoldZone = e.target.closest(".story-nav-zone");
  pauseStoryTimer();
});

const handleStoryStageRelease = (e) => {
  if (!storyHoldStartAt) return;
  const heldMs = Date.now() - storyHoldStartAt;
  const zone = storyHoldZone;
  storyHoldStartAt = 0;
  storyHoldZone = null;
  resumeStoryTimer();
  if (heldMs < 220 && zone) {
    if (e?.cancelable) e.preventDefault();
    stepStoryViewer(zone.classList.contains("prev") ? -1 : 1);
  }
};

$("storyStage")?.addEventListener("pointerup", handleStoryStageRelease);
$("storyStage")?.addEventListener("pointercancel", handleStoryStageRelease);

$("storyReplyInput")?.addEventListener("focus", () => {
  pauseStoryTimer();
});
$("storyReplyInput")?.addEventListener("blur", () => {
  setTimeout(() => resumeStoryTimer(), 120);
});

async function openStoryById(storyId) {
  if (!storyId) {
    setChatNotice("Story is no longer available.", 2500);
    return;
  }
  const findInCache = () => {
    const myIdx = (friendStoriesCache.myStories || []).findIndex((s) => s.id === storyId);
    if (myIdx !== -1) {
      return {
        groups: [{ profile: currentProfile, stories: friendStoriesCache.myStories, isMine: true }],
        groupIndex: 0,
        storyIndex: myIdx
      };
    }
    const groups = friendStoriesCache.friendGroups || [];
    for (let g = 0; g < groups.length; g++) {
      const sIdx = (groups[g].stories || []).findIndex((s) => s.id === storyId);
      if (sIdx !== -1) {
        return { groups, groupIndex: g, storyIndex: sIdx };
      }
    }
    return null;
  };

  let match = findInCache();
  if (!match) {
    await refreshFriendStories();
    match = findInCache();
  }
  if (!match) {
    setChatNotice("Story has expired or was deleted.", 2500);
    return;
  }
  openStoryViewer(match.groups, match.groupIndex, match.storyIndex);
}

$("storyMoreBtn")?.addEventListener("click", (e) => {
  e.stopPropagation();
  const menu = $("storyMoreMenu");
  if (!menu) return;
  const opening = menu.hidden;
  menu.hidden = !opening;
  if (opening) pauseStoryTimer();
  else resumeStoryTimer();
});

$("storyViewerOverlay")?.addEventListener("click", (e) => {
  const menu = $("storyMoreMenu");
  if (menu && !menu.hidden && !e.target.closest(".story-more-wrap")) {
    menu.hidden = true;
    resumeStoryTimer();
  }
});

$("storyCloseBtn")?.addEventListener("click", closeStoryViewer);
$("storyAddMoreBtn")?.addEventListener("click", () => {
  closeStoryViewer();
  openAddStoryModal();
});
let isDeletingStory = false;
$("storyDeleteBtn")?.addEventListener("click", async () => {
  if (isDeletingStory) return;
  const delBtn = $("storyDeleteBtn");
  const group = activeStoryViewerState?.groups?.[activeStoryViewerState.groupIndex];
  const story = group?.stories?.[activeStoryViewerState.storyIndex];
  if (!story?.id || !delBtn) return;

  const targetStoryId = story.id;
  const origHtml = delBtn.innerHTML;
  isDeletingStory = true;
  pauseStoryTimer();
  delBtn.disabled = true;
  delBtn.classList.add("is-deleting");
  delBtn.innerHTML = '<span class="story-delete-spinner" aria-hidden="true"></span><span>Deleting...</span>';

  let loadingPill = $("storyDeleteLoadingPill");
  const viewerOverlay = $("storyViewerOverlay");
  if (viewerOverlay && !loadingPill) {
    loadingPill = document.createElement("div");
    loadingPill.id = "storyDeleteLoadingPill";
    loadingPill.className = "story-delete-loading-pill";
    loadingPill.innerHTML = `<span class="story-delete-spinner" aria-hidden="true"></span><span>${getAppLang() === "id" ? "Menghapus cerita..." : "Deleting story..."}</span>`;
    viewerOverlay.appendChild(loadingPill);
  }
  if (loadingPill) loadingPill.hidden = false;

  try {
    await callStoriesApi("delete_story", { storyId: targetStoryId });
    const removeIdx = group.stories.findIndex((s) => s.id === targetStoryId);
    if (removeIdx !== -1) group.stories.splice(removeIdx, 1);
    const menu = $("storyMoreMenu");
    if (menu) menu.hidden = true;
    if (group.stories.length === 0) {
      closeStoryViewer();
    } else {
      activeStoryViewerState.storyIndex = Math.min(activeStoryViewerState.storyIndex, group.stories.length - 1);
      renderActiveStorySlide();
    }
    refreshFriendStories().catch(() => {});
  } catch (err) {
    console.warn("Delete story failed:", err.message);
    playErrorSound();
  } finally {
    isDeletingStory = false;
    delBtn.disabled = false;
    delBtn.classList.remove("is-deleting");
    delBtn.innerHTML = origHtml;
    if (loadingPill) loadingPill.hidden = true;
  }
});

$("storyReplyBar")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  pauseStoryTimer();
  const input = $("storyReplyInput");
  const text = (input?.value || "").trim();
  const group = activeStoryViewerState?.groups?.[activeStoryViewerState.groupIndex];
  const story = group?.stories?.[activeStoryViewerState.storyIndex];
  const authorId = group?.profile?.id;
  if (!text || !authorId || !story) return;
  const violation = findBlockedContactOrLinkViolation(text);
  if (violation) {
    if (input) {
      input.value = "";
      input.placeholder = violation;
    }
    return;
  }

  let friendObj = (friendsOverviewCache.friends || []).find((f) => f.id === authorId);
  if (!friendObj?.conversationId) {
    await refreshFriendsOverview();
    friendObj = (friendsOverviewCache.friends || []).find((f) => f.id === authorId);
  }
  if (!friendObj?.conversationId) {
    if (input) input.placeholder = (getAppLang() === "id" ? "Harus saling mengikuti untuk membalas." : "Mutual follow required to reply.");
    return;
  }

  const btn = $("storyReplySendBtn");
  const defaultBtnHtml = btn ? btn.innerHTML : "";
  if (input) {
    input.value = "";
    input.blur();
  }
  if (btn) {
    btn.disabled = true;
    btn.style.opacity = "1";
    btn.textContent = "✓";
    setTimeout(() => {
      btn.innerHTML = defaultBtnHtml;
      btn.disabled = false;
      resumeStoryTimer();
    }, 750);
  }

  const buildStoryThumb = (src) => new Promise((resolve) => {
    if (!src) return resolve("");
    const img = new Image();
    img.onload = () => {
      try {
        const maxW = 140;
        const scale = Math.min(1, maxW / (img.naturalWidth || maxW));
        const w = Math.max(40, Math.round((img.naturalWidth || maxW) * scale));
        const h = Math.max(40, Math.round((img.naturalHeight || maxW) * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.55));
      } catch {
        resolve("");
      }
    };
    img.onerror = () => resolve("");
    img.src = src;
  });

  const msgId = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : ("sr-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));

  (async () => {
    try {
      const tinyThumb = story.story_type === "photo" ? await buildStoryThumb(story.content) : "";
      const replyPayload = JSON.stringify({
        __storyReply: true,
        storyId: story.id,
        storyType: story.story_type,
        storyContent: story.story_type === "text" ? (story.content || "") : tinyThumb,
        storyBg: story.bg_color || "#0f172a",
        storyCaption: story.caption || "",
        text
      });

      const optimisticTs = new Date().toISOString();
      friendObj.lastMessage = (text ? `Replied to story: ${text}` : "Replied to story").slice(0, 80);
      friendObj.lastMessageAt = optimisticTs;
      friendObj.lastSenderId = currentProfile.id;
      markFriendConversationRead(friendObj.conversationId, optimisticTs, true);
      renderFriendsScreenList();

      const res = await callFriendsApi("send_message", {
        conversationId: friendObj.conversationId,
        id: msgId,
        messageType: "text",
        content: replyPayload
      });
      const msgObj = res?.message || {
        id: msgId,
        conversation_id: friendObj.conversationId,
        sender_id: currentProfile.id,
        message_type: "text",
        content: replyPayload,
        created_at: optimisticTs
      };
      markFriendConversationRead(friendObj.conversationId, msgObj.created_at, true);

      try {
        const ch = supabase.channel("friend-dm-" + friendObj.conversationId);
        const cleanupTimer = setTimeout(() => {
          supabase.removeChannel(ch).catch(() => {});
        }, 4000);
        ch.subscribe((status) => {
          if (status === "SUBSCRIBED") {
            ch.send({
              type: "broadcast",
              event: "friend_message",
              payload: msgObj
            }).finally(() => {
              clearTimeout(cleanupTimer);
              supabase.removeChannel(ch).catch(() => {});
            });
          }
        });
      } catch {}
    } catch (err) {
      console.warn("Story reply send failed:", err.message);
    }
  })();
});

$("hubSearchForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = $("hubSearchInput");
  const btn = $("hubSearchBtn");
  const raw = (input?.value || "").trim().toLowerCase();
  if (!raw) {
    input?.focus();
    return;
  }
  if (!currentProfile?.id) return;
  if (raw === currentProfile.id.toLowerCase()) {
    setHomeStatus(""); showModal("Invalid ID", "<p>That is your own STRANGER ID.</p>", [{ label: "OK", value: true, className: "primary" }]);
    return;
  }

  const defaultSearchBtnHtml = btn ? btn.innerHTML : "";
  if (btn) {
    btn.disabled = true;
    btn.style.opacity = "0.65";
  }
  try {
    const res = await callProfileApi("get_public_profile", { targetId: raw });
    const data = res?.profile;

    const resultBox = $("searchScreenResult");
    if (!data) {
      if (resultBox) {
        resultBox.innerHTML = `<div class="search-result-empty">${getAppLang() === "id" ? `Pengguna dengan ID <code>${escapeHtmlText(raw)}</code> tidak ditemukan.` : `No user found with ID <code>${escapeHtmlText(raw)}</code>.`}</div>`;
      } else {
        await showModal(
          "User Not Found",
          `<p>No user found with ID <code>${escapeHtmlText(raw)}</code>.</p>`,
          [{ label: "OK", value: true, className: "primary" }]
        );
      }
      return;
    }

    if (resultBox) {
      const displayName = escapeHtmlText((data.display_name || "").trim() || "Stranger");
      const safeId = escapeHtmlText(data.id || raw);
      resultBox.innerHTML = `
        <div class="search-result-card">
          <div class="avatar-preview-circle small">
            <img id="searchResAvatarImg" alt="User photo" hidden>
            <span id="searchResAvatarFb" class="avatar-fallback"><svg class="avatar-empty-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/></svg></span>
          </div>
          <div class="search-result-meta">
            <strong>${displayName}</strong>
            <small>${safeId}</small>
          </div>
          <button type="button" id="searchResOpenBtn" class="modal-action-btn primary" style="padding:8px 14px;font-size:var(--fs-md);">View</button>
        </div>`;
      renderAvatarElement($("searchResAvatarImg"), $("searchResAvatarFb"), data.avatar_url);
      $("searchResOpenBtn")?.addEventListener("click", () => {
        openUserMiniProfile(data.id, data.display_name, data.avatar_url);
      });
    } else {
      if (input) input.value = "";
      openUserMiniProfile(data.id, data.display_name, data.avatar_url);
    }
  } catch (err) {
    setHomeStatus(err.message || (getAppLang() === "id" ? "Gagal mencari ID." : "Failed to search ID."));
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.style.opacity = "1";
      btn.innerHTML = defaultSearchBtnHtml;
    }
  }
});


// =========================
// HARDWARE / GESTURE BACK BUTTON SUPPORT (popstate)
// =========================

["appModal", "storyViewerOverlay", "avatarCropModal", "authModal"].forEach((id) => {
  const el = $(id);
  if (!el || typeof MutationObserver === "undefined") return;
  let wasHidden = el.hidden;
  const obs = new MutationObserver(() => {
    if (wasHidden && !el.hidden) {
      pushBackSentinel(id);
    }
    wasHidden = el.hidden;
  });
  obs.observe(el, { attributes: true, attributeFilter: ["hidden"] });
});

if (typeof MutationObserver !== "undefined") {
  const bodyObs = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node instanceof HTMLElement && node.classList.contains("photo-fullscreen")) {
          pushBackSentinel("fullscreenMedia");
        }
      }
      for (const node of m.removedNodes) {
        if (node instanceof HTMLElement && node.classList.contains("photo-fullscreen")) {
          syncPopBackSentinel("fullscreenMedia");
        }
      }
    }
  });
  bodyObs.observe(document.body, { childList: true });
}

document.addEventListener("pointerdown", () => {
  if (hasOpenBackLayer() && !history.state?.strangerGuard) {
    const activeTag = $("chatScreen")?.classList.contains("active")
      ? "chatScreen"
      : "gesture";
    pushBackSentinel(activeTag);
  }
}, { passive: true });

window.addEventListener("popstate", () => {
  if (document.querySelector(".row-action-menu")) {
    closeRowActionMenu({ fromPopstate: true });
    return;
  }
  if (pendingHistoryBackSkips > 0) {
    pendingHistoryBackSkips--;
    return;
  }
  isHandlingPopstate = true;
  try {
    strangerNavStack.pop();
    const fsCloseBtn = document.querySelector(".photo-fullscreen .photo-fullscreen-btn");
    if (fsCloseBtn) {
      playBackSound();
      fsCloseBtn.click();
    } else if ($("avatarCropModal") && !$("avatarCropModal").hidden) {
      playBackSound();
      $("avatarCropCancelBtn")?.click();
    } else if ($("randomMatchOverlay") && !$("randomMatchOverlay").hidden) {
      if (Date.now() - (window._randomSearchOpenedAt || 0) < 600) {
        pushBackSentinel("randomMatchOverlay");
        return;
      }
      playBackSound();
      if (searching && searchReady) {
        cancelSearch();
      } else {
        cancelRequested = true;
        setSearchingUI(false);
      }
    } else if (typeof chatsFabOpen !== "undefined" && chatsFabOpen) {
      playBackSound();
      setChatsFabOpen(false);
    } else if ($("postMoreSheet") && !$("postMoreSheet").hidden) {
      playBackSound();
      if (typeof closePostMoreSheet === "function") closePostMoreSheet();
    } else if ($("postCommentsSheet") && !$("postCommentsSheet").hidden) {
      playBackSound();
      if (typeof closePostCommentsSheet === "function") closePostCommentsSheet();
    } else if ($("postViewerOverlay") && !$("postViewerOverlay").hidden) {
      playBackSound();
      if (typeof closePostViewer === "function") closePostViewer();
    } else if ($("storyViewerOverlay") && !$("storyViewerOverlay").hidden) {
      playBackSound();
      closeStoryViewer();
    } else if (document.querySelector(".gi-confirm-backdrop")) {
      playBackSound();
      const bd = document.querySelector(".gi-confirm-backdrop");
      if (typeof bd?._giCancelFromPopstate === "function") {
        bd._giCancelFromPopstate();
      } else {
        bd?.remove();
      }
    } else if ($("appModal") && !$("appModal").hidden) {
      playBackSound();
      if (typeof window._settingsSubpageBackHandler === "function") {
        window._settingsSubpageBackHandler();
      } else {
        const subBackBtn = $("settingsBackBtn") || $("groupModalBackBtn");
        if (subBackBtn) {
          subBackBtn.click();
        } else {
          closeModal(null);
        }
      }
    } else if ($("authModal") && !$("authModal").hidden) {
      playBackSound();
      closeAuthModal();
    } else if (document.querySelector(".message-reaction-picker[style*='display: flex']")) {
      playBackSound();
      hideReactionPickers();
    } else if (document.querySelector(".message.menu-open")) {
      playBackSound();
      closeAllMessageMenus();
    } else if ($("searchScreen")?.classList.contains("active")) {
      playBackSound();
      showScreen("hubScreen");
    } else if ($("contactsScreen")?.classList.contains("active")) {
      playBackSound();
      showScreen("hubScreen");
    } else if ($("userProfileScreen")?.classList.contains("active")) {
      playBackSound();
      closeUserProfileScreen();
    } else if ($("chatScreen")?.classList.contains("active")) {
      playBackSound();
      handleChatBackToHub();
      try {
        if (!history.state?.strangerGuard) {
          history.replaceState({ strangerGuard: true, strangerNav: "hubRoot", depth: 0, ts: Date.now() }, "");
        }
      } catch {}
    } else if ($("hubScreen")?.classList.contains("active")) {
      if (activeHubTab === "chats" && activeFriendsScreenTab === "requests") {
        playBackSound();
        if (typeof switchFriendsScreenTab === "function") switchFriendsScreenTab("chats");
        else openFriendsScreen("chats");
      }
      // On main hub tabs (Chats / Discover / Profile), do not loop/cycle tabs on hardware Back.
    }
  } finally {
    isHandlingPopstate = false;
  }
});

// Collapsible Story Tray (manual toggle + scroll auto-hide in Chats tab)
(function initCollapsibleStoriesTray() {
  if (typeof document === "undefined") return;
  const STORAGE_KEY = "stranger_stories_collapsed";
  try { localStorage.removeItem(STORAGE_KEY); } catch {}

  let isCollapsed = false;
  let toggleLockUntil = 0;
  let lastScrollY = 0;
  let touchStartY = null;
  let touchHandled = false;
  let ticking = false;

  const syncStoriesUI = (collapsed) => {
    const wrap = document.getElementById("storiesCollapseWrap");
    if (wrap) {
      wrap.classList.toggle("is-stories-collapsed", collapsed);
      return;
    }
    const tray = document.getElementById("friendsStoriesTray");
    const bar = document.querySelector("#hubTabChats .stories-section-bar");
    if (tray) tray.classList.toggle("is-stories-collapsed", collapsed);
    if (bar) bar.classList.toggle("is-stories-collapsed", collapsed);
  };

  const setStoriesCollapsed = (collapsed) => {
    if (isCollapsed === collapsed) return;
    isCollapsed = collapsed;
    toggleLockUntil = Date.now() + 340;
    syncStoriesUI(collapsed);
  };

  syncStoriesUI(false);

  const isChatsTabVisible = () => {
    const chatsTab = document.getElementById("hubTabChats");
    const hubScreen = document.getElementById("hubScreen");
    return Boolean(hubScreen?.classList.contains("active") && chatsTab && !chatsTab.hidden);
  };

  // Instant touch-swipe detection (works effortlessly even when chat list is short!)
  document.addEventListener("touchstart", (e) => {
    if (!isChatsTabVisible() || !e.touches || e.touches.length !== 1) return;
    const t = e.target;
    if (t instanceof HTMLElement && t.closest("#friendsStoriesTray")) {
      touchStartY = null;
      return;
    }
    touchStartY = e.touches[0].clientY;
    touchHandled = false;
  }, { passive: true });

  document.addEventListener("touchmove", (e) => {
    if (touchStartY === null || touchHandled || !isChatsTabVisible() || !e.touches || e.touches.length !== 1) return;
    if (Date.now() < toggleLockUntil) return;
    const deltaY = e.touches[0].clientY - touchStartY;
    if (deltaY < -20) {
      // Finger swiped UP (scrolling down) -> collapse Stories immediately
      setStoriesCollapsed(true);
      touchHandled = true;
    } else if (deltaY > 20) {
      // Finger swiped DOWN (scrolling up) -> open Stories immediately
      setStoriesCollapsed(false);
      touchHandled = true;
    }
  }, { passive: true });

  document.addEventListener("touchend", () => {
    touchStartY = null;
    touchHandled = false;
  }, { passive: true });

  // Scroll fallback for mouse wheel / long lists
  const handleScrollTarget = (el) => {
    if (!isChatsTabVisible()) return;
    const y = Math.max(0, el ? el.scrollTop : (window.scrollY || 0));
    if (Date.now() < toggleLockUntil) {
      lastScrollY = y;
      return;
    }
    const delta = y - lastScrollY;
    if (!isCollapsed && delta > 8 && y > 16) {
      setStoriesCollapsed(true);
    } else if (isCollapsed && (y <= 2 || delta < -12)) {
      setStoriesCollapsed(false);
    }
    lastScrollY = y;
  };

  document.addEventListener("scroll", (e) => {
    if (ticking) return;
    const target = e.target;
    if (
      target !== document &&
      target !== window &&
      !(target instanceof HTMLElement && (
        target.classList.contains("hub-body") ||
        target.id === "hubTabChats" ||
        target.id === "friendsScreenList"
      ))
    ) {
      return;
    }
    ticking = true;
    requestAnimationFrame(() => {
      handleScrollTarget(target instanceof HTMLElement ? target : null);
      ticking = false;
    });
  }, { passive: true, capture: true });
})();


/* === Unified @ Mention & Reply Jump Stack (Global, Group & Staff Room) (v=20261419) === */
const GLOBAL_MENTION_SEEN_KEY = "stranger_global_mention_seen_v1";
const GROUP_TAG_SEEN_KEY = "stranger_group_tag_seen_v1";
let globalPendingMentionQueue = [];
let groupPendingTagQueue = [];

function getSeenIdSet(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function addSeenId(storageKey, msgId) {
  if (!msgId) return;
  try {
    const set = getSeenIdSet(storageKey);
    set.add(msgId);
    localStorage.setItem(storageKey, JSON.stringify(Array.from(set).slice(-300)));
  } catch {}
}

function isMessageReplyingToMe(row) {
  if (!row || !currentProfile?.id) return false;
  if (row.sender_id === currentProfile.id || row.isMine) return false;
  if (row.reply?.isMine) return true;
  if (row.reply_to_id) {
    const target = messageCache.get(row.reply_to_id);
    if (target && (target.sender_id === currentProfile.id || target.isMine)) return true;
  }
  return false;
}

function isMessageTaggingMyId(row) {
  if (!row || !currentProfile?.id) return false;
  if (row.sender_id === currentProfile.id || row.isMine) return false;
  const content = String(row.content || "").toLowerCase();
  const myId = String(currentProfile.id || "").toLowerCase();
  return Boolean(myId && content.includes("@" + myId));
}

function jumpAndBlinkMessage(targetId) {
  const targetEl = document.querySelector(`#messages [data-message-id="${targetId}"]`);
  if (!targetEl) return;
  const container = $("messages");
  let alreadyVisible = false;
  if (container) {
    const cRect = container.getBoundingClientRect();
    const tRect = targetEl.getBoundingClientRect();
    alreadyVisible = tRect.top >= cRect.top + 8 && tRect.bottom <= cRect.bottom - 8;
  }
  if (!alreadyVisible) {
    targetEl.scrollIntoView({ behavior: "auto", block: "center" });
  }
  if (targetEl._highlightTimer) clearTimeout(targetEl._highlightTimer);
  targetEl.classList.add("no-reanimate");
  targetEl.classList.remove("message-highlight");
  void targetEl.offsetWidth;
  targetEl.classList.add("message-highlight");
  targetEl._highlightTimer = setTimeout(() => {
    targetEl.classList.remove("message-highlight");
    targetEl._highlightTimer = null;
  }, 2200);
}

function syncGlobalMentionJumpButton() {
  const replyBtn = $("globalMentionJumpBtn");
  const replyBadge = $("globalMentionJumpCount");
  const tagBtn = $("groupTagJumpBtn");
  const tagBadge = $("groupTagJumpCount");

  const supportsReplyJump = activeChatMode === "global" || activeChatMode === "group";
  const supportsTagJump = activeChatMode === "group";

  if (replyBtn) {
    if (!supportsReplyJump) {
      replyBtn.hidden = true;
      globalPendingMentionQueue = [];
    } else {
      const seenReplies = getSeenIdSet(GLOBAL_MENTION_SEEN_KEY);
      const replyQueue = [];
      const containerEl = $("messages");
      const cRect = containerEl ? containerEl.getBoundingClientRect() : null;
      const canCheckVis = Boolean(cRect && cRect.height > 40);
      document.querySelectorAll("#messages [data-message-id]").forEach((el) => {
        const mid = el.getAttribute("data-message-id");
        if (!mid || seenReplies.has(mid)) return;
        const row = messageCache.get(mid);
        if (!row || !isMessageReplyingToMe(row)) return;
        if (canCheckVis) {
          const tRect = el.getBoundingClientRect();
          const isVisible = tRect.height > 0 && tRect.bottom > cRect.top + 8 && tRect.top < cRect.bottom - 8;
          if (isVisible) {
            addSeenId(GLOBAL_MENTION_SEEN_KEY, mid);
            seenReplies.add(mid);
            return;
          }
        }
        replyQueue.push(mid);
      });
      globalPendingMentionQueue = replyQueue;
      replyBtn.hidden = replyQueue.length === 0;
      if (replyBadge) {
        replyBadge.hidden = replyQueue.length === 0;
        replyBadge.textContent = replyQueue.length > 99 ? "99+" : String(replyQueue.length);
      }
    }
  }

  if (tagBtn) {
    if (!supportsTagJump) {
      tagBtn.hidden = true;
      groupPendingTagQueue = [];
    } else {
      const seenTags = getSeenIdSet(GROUP_TAG_SEEN_KEY);
      const tagQueue = [];
      document.querySelectorAll("#messages [data-message-id]").forEach((el) => {
        const mid = el.getAttribute("data-message-id");
        if (!mid || seenTags.has(mid)) return;
        const row = messageCache.get(mid);
        if (row && isMessageTaggingMyId(row)) tagQueue.push(mid);
      });
      groupPendingTagQueue = tagQueue;
      tagBtn.hidden = tagQueue.length === 0;
      if (tagBadge) {
        tagBadge.hidden = tagQueue.length === 0;
        tagBadge.textContent = tagQueue.length > 99 ? "99+" : String(tagQueue.length);
      }
    }
  }
}

if (typeof document !== "undefined") {
  let _mentionScrollTimer = null;
  document.addEventListener("scroll", (ev) => {
    if (ev.target?.id !== "messages") return;
    if (activeChatMode !== "global" && activeChatMode !== "group") return;
    if (_mentionScrollTimer) return;
    _mentionScrollTimer = setTimeout(() => {
      _mentionScrollTimer = null;
      if (typeof syncGlobalMentionJumpButton === "function") syncGlobalMentionJumpButton();
    }, 180);
  }, true);
  document.addEventListener("click", (ev) => {
    const replyBtn = ev.target?.closest?.("#globalMentionJumpBtn");
    if (replyBtn && (activeChatMode === "global" || activeChatMode === "group")) {
      if (globalPendingMentionQueue.length === 0) {
        replyBtn.hidden = true;
        return;
      }
      const targetId = globalPendingMentionQueue[0];
      addSeenId(GLOBAL_MENTION_SEEN_KEY, targetId);
      jumpAndBlinkMessage(targetId);
      syncGlobalMentionJumpButton();
      return;
    }
    const tagBtn = ev.target?.closest?.("#groupTagJumpBtn");
    if (tagBtn && activeChatMode === "group") {
      if (groupPendingTagQueue.length === 0) {
        tagBtn.hidden = true;
        return;
      }
      const targetId = groupPendingTagQueue[0];
      addSeenId(GROUP_TAG_SEEN_KEY, targetId);
      jumpAndBlinkMessage(targetId);
      syncGlobalMentionJumpButton();
    }
  });
}


/* === Group / Staff Room @ Mention Autocomplete Picker (v=20261417) === */
let activeGroupMentionRange = null;

function closeGroupMentionPicker() {
  const picker = $("groupMentionPicker");
  if (picker) {
    picker.hidden = true;
    picker.innerHTML = "";
  }
  activeGroupMentionRange = null;
}

function getGroupMentionCandidates(query = "") {
  if (activeChatMode !== "group" || !activeGroupChat) return [];
  const members = Array.isArray(activeGroupChat.members) ? activeGroupChat.members : [];
  const q = String(query || "").trim().toLowerCase();
  const isStaffRoom = activeGroupRoom === "staff";
  return members.filter((m) => {
    if (!m?.id || m.id === currentProfile?.id) return false;
    if (m.status && m.status !== "active") return false;
    const isAdmin = m.id === activeGroupChat.createdBy || m.role === "admin";
    const isMod = !isAdmin && m.role === "moderator";
    if (isStaffRoom && !isAdmin && !isMod) return false;
    if (!q) return true;
    const name = String(m.display_name || m.name || "").toLowerCase();
    const id = String(m.id || "").toLowerCase();
    return name.includes(q) || id.includes(q);
  }).slice(0, 12);
}

function renderGroupMentionPicker() {
  const picker = $("groupMentionPicker");
  const input = $("messageInput");
  if (!picker || !input) return;
  if (activeChatMode !== "group" || !activeGroupChat) {
    closeGroupMentionPicker();
    return;
  }
  const cursor = typeof input.selectionStart === "number" ? input.selectionStart : input.value.length;
  const beforeCursor = input.value.slice(0, cursor);
  const match = beforeCursor.match(/(?:^|\s)@([a-zA-Z0-9._-]*)$/);
  if (!match) {
    closeGroupMentionPicker();
    return;
  }
  const query = match[1] || "";
  const atOffset = beforeCursor.lastIndexOf("@" + query);
  const candidates = getGroupMentionCandidates(query);
  if (candidates.length === 0) {
    closeGroupMentionPicker();
    return;
  }
  activeGroupMentionRange = { start: atOffset, end: cursor };
  picker.innerHTML = candidates.map((m) => {
    const name = String(m.display_name || m.name || m.id || "Member");
    const initial = name.charAt(0).toUpperCase();
    const isAdmin = m.id === activeGroupChat.createdBy || m.role === "admin";
    const isMod = !isAdmin && m.role === "moderator";
    const roleHtml = isAdmin
      ? '<span class="group-mention-role is-admin">Admin</span>'
      : (isMod ? '<span class="group-mention-role is-mod">Moderator</span>' : "");
    const avatarHtml = m.avatar_url
      ? `<img src="${escapeHtmlText(m.avatar_url)}" alt="">`
      : `<span>${escapeHtmlText(initial)}</span>`;
    return `
      <button type="button" class="group-mention-item" role="option" data-mention-id="${escapeHtmlText(m.id)}">
        <span class="group-mention-avatar">${avatarHtml}</span>
        <span class="group-mention-meta">
          <span class="group-mention-name-row">
            <strong>${escapeHtmlText(name)}</strong>
            ${roleHtml}
          </span>
          <span class="group-mention-id">@${escapeHtmlText(m.id)}</span>
        </span>
      </button>
    `;
  }).join("");
  picker.hidden = false;
}

if (typeof document !== "undefined") {
  const wireGroupMentionInput = () => {
    const input = $("messageInput");
    if (input && !input._groupMentionWired) {
      input._groupMentionWired = true;
      input.addEventListener("input", () => renderGroupMentionPicker());
      input.addEventListener("click", () => renderGroupMentionPicker());
      input.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape") closeGroupMentionPicker();
      });
    }
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wireGroupMentionInput);
  } else {
    wireGroupMentionInput();
  }

  document.addEventListener("click", (ev) => {
    const item = ev.target?.closest?.(".group-mention-item");
    if (item) {
      const targetId = item.getAttribute("data-mention-id");
      const input = $("messageInput");
      if (targetId && input && activeGroupMentionRange) {
        const before = input.value.slice(0, activeGroupMentionRange.start);
        const after = input.value.slice(activeGroupMentionRange.end);
        const insertText = "@" + targetId + " ";
        input.value = before + insertText + after;
        const nextPos = before.length + insertText.length;
        try { input.setSelectionRange(nextPos, nextPos); } catch {}
        if (typeof autoResizeComposer === "function") autoResizeComposer();
        if (typeof syncSendButtonMode === "function") syncSendButtonMode();
        input.focus();
      }
      closeGroupMentionPicker();
      return;
    }
    if (!ev.target?.closest?.("#groupMentionPicker") && !ev.target?.closest?.("#messageInput")) {
      closeGroupMentionPicker();
    }
  });
}

/* === v=20261485: Keep chat header pinned above virtual keyboard === */
(function initChatKeyboardViewportFix() {
  if (typeof window === "undefined") return;
  const vv = window.visualViewport;
  const root = document.documentElement;
  let maxSeenHeight = window.innerHeight || 0;

  function isChatScreenActive() {
    const cs = document.getElementById("chatScreen");
    return Boolean(cs && cs.classList.contains("active"));
  }

  function applyViewportFix() {
    const h = vv ? vv.height : window.innerHeight;
    const offsetTop = vv ? Math.max(0, vv.offsetTop || 0) : 0;
    if (h > maxSeenHeight || !isChatScreenActive()) {
      maxSeenHeight = Math.max(h, window.innerHeight || 0);
    }
    const kbLikelyOpen = isChatScreenActive() && (maxSeenHeight - h > 110);

    root.style.setProperty("--vv-height", `${Math.round(h)}px`);
    root.style.setProperty("--vv-offset-top", `${Math.round(offsetTop)}px`);
    root.classList.toggle("chat-kb-open", kbLikelyOpen);
    document.body?.classList?.toggle("chat-kb-open", kbLikelyOpen);

    if (kbLikelyOpen && (window.scrollY || document.documentElement.scrollTop)) {
      window.scrollTo(0, 0);
    }
  }

  if (vv) {
    vv.addEventListener("resize", applyViewportFix);
    vv.addEventListener("scroll", applyViewportFix);
  }
  window.addEventListener("resize", applyViewportFix);
  window.addEventListener("orientationchange", () => {
    maxSeenHeight = 0;
    setTimeout(applyViewportFix, 180);
  });

  document.addEventListener("focusin", (ev) => {
    if (ev.target && ev.target.id === "messageInput") {
      setTimeout(applyViewportFix, 80);
      setTimeout(applyViewportFix, 260);
    }
  });
  document.addEventListener("focusout", (ev) => {
    if (ev.target && ev.target.id === "messageInput") {
      setTimeout(applyViewportFix, 120);
    }
  });

  applyViewportFix();
})();

/* === v=20261490: 24-hour silent auto-expiring media (photo, video, voice) === */
const MEDIA_TTL_MS = 24 * 60 * 60 * 1000;

function isEphemeralMediaType(type) {
  return type === "photo" || type === "video" || type === "voice";
}

function isMediaMessageExpired(message) {
  if (!message || !isEphemeralMediaType(message.message_type)) return false;
  if (!message.created_at) return false;
  const ts = new Date(message.created_at).getTime();
  if (!Number.isFinite(ts)) return false;
  return Date.now() - ts >= MEDIA_TTL_MS;
}

function sweepExpiredMediaBubbles() {
  const now = Date.now();
  document.querySelectorAll(".message[data-media-created-at]").forEach((el) => {
    if (el.classList.contains("is-media-fading-out")) return;
    const ts = new Date(el.dataset.mediaCreatedAt || "").getTime();
    if (!Number.isFinite(ts)) return;
    if (now - ts >= MEDIA_TTL_MS) {
      el.classList.add("is-media-fading-out");
      const msgId = el.dataset.messageId;
      setTimeout(() => {
        el.remove();
        if (msgId) {
          knownMessages.delete(msgId);
          messageCache.delete(msgId);
        }
      }, 600);
    }
  });
}

if (typeof window !== "undefined" && !window._strangerMediaTtlSweeper) {
  window._strangerMediaTtlSweeper = setInterval(sweepExpiredMediaBubbles, 15000);
}

/* === v=20261497: Disable download, playback-rate & PiP menu on all videos === */
function lockVideoNoDownload(el) {
  if (!el) return el;
  el.setAttribute("controlsList", "nodownload noplaybackrate noremoteplayback");
  el.disablePictureInPicture = true;
  el.setAttribute("disablepictureinpicture", "");
  el.setAttribute("disableremoteplayback", "");
  el.addEventListener("contextmenu", (ev) => ev.preventDefault());
  return el;
}

/* === v=20261509: Unified circular top-left Back button inside Settings subpage header === */
function syncModalHeaderBackBtn(onBack) {
  const header = document.querySelector("#appModal .modal-header");
  const titleEl = $("modalTitle");
  if (!header || !titleEl) return;
  let btn = $("modalHeaderBackBtn");
  if (!onBack) {
    if (btn) btn.remove();
    header.classList.remove("has-back-btn");
    return;
  }
  if (!btn) {
    btn = document.createElement("button");
    btn.type = "button";
    btn.id = "modalHeaderBackBtn";
    btn.className = "modal-header-back-btn";
    btn.setAttribute("aria-label", "Back");
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>';
    header.insertBefore(btn, titleEl);
  }
  btn.onclick = () => onBack();
  header.classList.add("has-back-btn");
}


// === Language / i18n System (EN | ID) ===
const STRANGER_LANG_KEY = "stranger_lang";
const STRANGER_I18N = {
  en: {
    auth_kicker: "FIND FRIENDS · BUILD COMMUNITIES",
    auth_title: "Meet new people.<br><span>Find your circle.</span>",
    auth_subtitle: "Friends, global chat, and groups in one place.",
    auth_create_id: "Create ID",
    auth_sign_in: "Sign In with ID",
    auth_password: "Password",
    auth_password_ph: "Enter password",
    auth_login_btn: "Log In",
    auth_saved_ids: "Saved IDs on this device:",
    auth_create_title: "Create ID & Profile",
    auth_create_sub: "Your unique STRANGER ID",
    auth_your_id: "Your STRANGER ID",
    nav_chats: "Chats",
    nav_global: "Global",
    nav_profile: "Profile",
    hub_stories: "Stories",
    hub_chats: "Chats",
    hub_notifications: "Notifications",
    global_open_room: "Open Room",
    global_room_title: "Global Room",
    global_room_desc: "One shared chat room for everyone on STRANGER. Jump in, reply to messages, and meet new people anytime.",
    global_join_cta: "Join Global Chat",
    global_recent_activity: "Recent Activity",
    global_tap_view: "Tap to view",
    global_now_talking: "Now Talking About",
    prof_following: "Following",
    prof_followers: "Followers",
    prof_likes: "Likes",
    prof_edit: "Edit Profile",
    settings_lang_group: "LANGUAGE",
    settings_lang_title: "App Language",
    settings_lang_desc: "English / Bahasa Indonesia",
    settings_sound_group: "SOUND & FEEDBACK",
    settings_sfx: "Sound Effects",
    settings_notif_sound: "Notification Sound",
    settings_push: "Push Notifications",
    settings_account_group: "ACCOUNT & EXPERIENCE",
    settings_account_pw: "Account & Password",
    settings_profile_privacy: "Profile Privacy",
    settings_blocked: "Blocked Users",
    settings_help_group: "HELP & INFORMATION",
    settings_help: "Help Center",
    settings_about: "About STRANGER",
    settings_privacy: "Privacy Policy",
    settings_terms: "Terms of Use",
    settings_logout: "Log Out / Switch ID",
    settings_title: "Settings",
    settings_sfx_desc: "Tap, send, back, cancel, delete & reactions",
    settings_notif_desc: "Chime on new messages & tags",
    auth_display_name: "Display Name (max 30 chars)",
    auth_id_ph: "e.g. str-k9m4x2",
    auth_name_ph: "Optional, e.g. Alex",
    auth_pw_create_ph: "Create your password",
    auth_bio_ph: "A short note about yourself...",
    story_reply_ph: "Reply to story...",
    auth_sub_hero: "Find your circle.",
    match_you: "You",
    match_looking: "Looking for someone...",
    crop_zoom: "Zoom",
    time_just_now: "Just now",
    auth_create_account: "Create Account",
    global_loading: "Loading recent messages...",
    prof_posts: "Posts",
    prof_no_posts: "No posts yet",
    prof_no_posts_desc: "Your text, photo, and video posts will appear here.",
    prof_no_bio: "No bio yet.",
    hub_your_story: "Your Story",
    chat_type_ph: "Type a message...",
    chat_friend_fallback: "Friend",
    fab_random: "Random Chat",
    fab_contacts: "Contacts",
    search_title: "Find Friends",
    search_ph: "Enter friend ID (str-...)...",
    search_hint: "Ask your friend for their <strong>str-...</strong> ID from their Profile tab to find and follow them.",
    contacts_filter_ph: "Filter contacts by name or ID...",
    contacts_new_group: "New Group Chat",
    contacts_new_group_desc: "Create a group with your friends",
    chat_group_tab: "Group Chat",
    chat_staff_tab: "Staff Room",
    push_unsupported: "Not supported on this browser",
    push_blocked: "Blocked in phone/browser settings",
    push_active: "Alerts active when app is closed",
    push_idle: "Get alerts even when app is closed",
    auth_welcome_back: "Welcome back.",
    auth_signin_sub: "Sign in with your STRANGER ID and password.",
    auth_pass_min: "Password (min 6 chars)",
    auth_bio_label: "Bio (max 140 chars)",
    hub_resume_chat: "Resume Active Chat",
    hub_resume_desc: "Return to your ongoing 1-on-1 chat",
    global_topic_default: "Random talk",
    global_topic_desc_default: "Mixed or casual topics in the room right now.",
    global_promoted_title: "Promoted",
    global_promoted_empty: "No promoted messages yet. Long-press your message in Global Room to promote it.",
    global_promoted_jump: "Open & reply in Global",
    global_promote_msg: "Promote message",
    global_unpromote_msg: "Remove promotion",
    global_promoted_mine: "Your promotion",
    global_promoted_others: "From others",
    global_promoted_remove_btn: "Remove",
    global_promoted_view_replies: "View replies",
    global_promoted_hide_replies: "Hide replies",
    global_promoted_no_replies: "No replies to this message yet.",
    grp_blocked_words: "Blocked words filter",
    grp_blocked_words_desc: "Messages containing these words cannot be sent by anyone (including Admin & Mod)",
    grp_blocked_words_ph: "Type word (comma-separated ok)...",
    grp_blocked_words_add: "Add",
    grp_blocked_words_empty: "No blocked words yet.",
    grp_blocked_word_err: "Message contains a word blocked in this group.",
    match_title: "Finding a Stranger",
    match_looking: (getAppLang() === "id" ? "Mencari seseorang..." : "Looking for someone..."),
    menu_clear_chat: "Clear all chat",
    menu_block_user: "Block user",
    menu_group_info: "Group info",
    menu_report_user: "Report user",
    menu_new_partner: "Find new partner",
    menu_end_chat: "End conversation",
    menu_block: "Block",
    menu_follow: "Follow",
    menu_unfollow: "Unfollow",
    chat_connected: "Connected",
    chat_typing: "Stranger is typing...",
    chat_anon_banner: "ANONYMOUS CONVERSATION",
    chat_replying: "Replying to message",
    chat_photo_selected: "Photo selected",
    chat_video_selected: "Video selected",
    chat_recording: "Recording",
    chat_send_photo: "Send Photo",
    chat_send_video: "Send Video",
    chat_share_id: "Share My ID",
    group_removed_msg: "You were removed from this group.",
    prof_message: "Message",
    prof_other_no_posts_desc: "Text, photo, and video posts from this user will appear here.",
    crop_title: "Adjust Profile Photo",
    crop_sub: "Drag or pinch to frame inside the circle",
    crop_reset: "Reset",
    crop_use: "Use Photo",
    common_cancel: "Cancel",
    hub_follow_back: "Follow Back",
    hub_friend_chat: "Friend Chat",
    time_yesterday: "Yesterday",
    settings_account_title: "Account",
    settings_keyboard_title: "Keyboard Settings",
    push_unsupported_device: "Push not supported on this device",
    grp_edit: "Edit Group",
    grp_mod_perms: "Moderator permissions",
    grp_mod_perms_desc: "Allow moderators to edit info, mute chat & set limits",
    grp_mute: "Mute group",
    grp_mute_desc: "Only Admin & Moderators can send messages",
    grp_max_members: "Max members",
    grp_max_members_desc: "Limit total members allowed in this group",
    grp_slow_mode: "Slow mode",
    grp_slow_mode_desc: "Cooldown per member (Admin & Mods exempt)",
    grp_members: "Members",
    grp_members_lower: "members",
    grp_staff: "Staff",
    grp_your_role: "Your Role",
    grp_info_title: "Group Info",
    settings_no_blocked: "No blocked users yet.",
    settings_cur_pw: "Current Password",
    settings_new_pw: "New Password (min 6 chars)",
    settings_set_pw: "Set Password (min 6 chars)",
    priv_everyone: "Everyone",
    priv_followers: "Followers only",
    priv_only_me: "Only me",
    msg_reply: "Reply",
    msg_react: "React",
    msg_del_title: "Delete message",
    msg_del_me: "Delete for me",
    msg_del_everyone: "Delete for everyone",
    notif_empty_title: "No notifications yet",
    notif_empty_desc: "Follow requests and group updates will appear here.",
    menu_pin_chat: "Pin chat",
    menu_unpin_chat: "Unpin chat",
    grp_leave: "Leave group",
    grp_delete: "Delete group",
    grp_create_title: "Create Group",
    grp_limit_msg: "You already have a group. Each account can only create 1 group, though you can join other groups as a member.",
    grp_only_admin_edit: "Only Admin can edit group info.",
    grp_mods_can_edit: "Moderators can now edit group info.",
    settings_cur_pw_ph: "Enter current password",
    settings_min6_ph: "Minimum 6 characters",
    settings_save_pw: "Save Password",
    media_photo: "Photo",
    media_voice: "VOICE",
    media_24h: "24 hours",
    common_you: "You",
    story_add: "+ Add Story",
    story_delete: "Delete Story"
  },
  id: {
    auth_kicker: "CARI TEMAN · BANGUN KOMUNITAS",
    auth_title: "Kenal orang baru.<br><span>Temukan circle-mu.</span>",
    auth_subtitle: "Teman baru, ruang global, dan grup dalam satu tempat.",
    auth_create_id: "Buat ID",
    auth_sign_in: "Masuk dengan ID",
    auth_password: "Kata Sandi",
    auth_password_ph: "Masukkan kata sandi",
    auth_login_btn: "Masuk",
    auth_saved_ids: "ID tersimpan di perangkat ini:",
    auth_create_title: "Buat ID & Profil",
    auth_create_sub: "STRANGER ID unik milikmu",
    auth_your_id: "STRANGER ID kamu",
    nav_chats: "Obrolan",
    nav_global: "Global",
    nav_profile: "Profil",
    hub_stories: "Cerita",
    hub_chats: "Obrolan",
    hub_notifications: "Notifikasi",
    global_open_room: "Ruang Terbuka",
    global_room_title: "Ruang Global",
    global_room_desc: "Satu ruang obrolan bersama untuk semua pengguna STRANGER. Masuk, balas pesan, dan kenal orang baru kapan saja.",
    global_join_cta: "Masuk Chat Global",
    global_recent_activity: "Aktivitas Terbaru",
    global_tap_view: "Ketuk untuk lihat",
    global_now_talking: "Sedang Dibahas",
    prof_following: "Mengikuti",
    prof_followers: "Pengikut",
    prof_likes: "Suka",
    prof_edit: "Edit Profil",
    settings_lang_group: "BAHASA",
    settings_lang_title: "Bahasa Aplikasi",
    settings_lang_desc: "Indonesia / English",
    settings_sound_group: "SUARA & NOTIFIKASI",
    settings_sfx: "Efek Suara",
    settings_notif_sound: "Suara Notifikasi",
    settings_push: "Notifikasi Push",
    settings_account_group: "AKUN & PENGALAMAN",
    settings_account_pw: "Akun & Kata Sandi",
    settings_profile_privacy: "Privasi Profil",
    settings_blocked: "Pengguna Diblokir",
    settings_help_group: "BANTUAN & INFORMASI",
    settings_help: "Pusat Bantuan",
    settings_about: "Tentang STRANGER",
    settings_privacy: "Kebijakan Privasi",
    settings_terms: "Ketentuan Penggunaan",
    settings_logout: "Keluar / Ganti ID",
    settings_title: "Pengaturan",
    settings_sfx_desc: "Ketuk, kirim, kembali, batal, hapus & reaksi",
    settings_notif_desc: "Bunyi saat ada pesan & mention baru",
    auth_display_name: "Nama Tampilan (maks 30 karakter)",
    auth_id_ph: "mis. str-k9m4x2",
    auth_name_ph: "Opsional, mis. Alex",
    auth_pw_create_ph: "Buat kata sandi",
    auth_bio_ph: "Catatan singkat tentang dirimu...",
    story_reply_ph: "Balas cerita...",
    auth_sub_hero: "Temukan lingkaranmu.",
    match_you: "Kamu",
    match_looking: "Mencari seseorang...",
    crop_zoom: "Perbesar",
    time_just_now: "Baru saja",
    auth_create_account: "Buat Akun",
    global_loading: "Memuat pesan terbaru...",
    prof_posts: "Postingan",
    prof_no_posts: "Belum ada postingan",
    prof_no_posts_desc: "Postingan teks, foto, dan videomu akan muncul di sini.",
    prof_no_bio: "Belum ada bio.",
    hub_your_story: "Ceritamu",
    chat_type_ph: "Ketik pesan...",
    chat_friend_fallback: "Teman",
    fab_random: "Obrolan Acak",
    fab_contacts: "Kontak",
    search_title: "Cari Teman",
    search_ph: "Masukkan ID teman (str-...)...",
    search_hint: "Minta ID <strong>str-...</strong> temanmu dari tab Profil untuk mencari dan mengikuti mereka.",
    contacts_filter_ph: "Cari kontak berdasarkan nama atau ID...",
    contacts_new_group: "Grup Chat Baru",
    contacts_new_group_desc: "Buat grup bersama teman-temanmu",
    chat_group_tab: "Chat Grup",
    chat_staff_tab: "Ruang Staf",
    push_unsupported: "Tidak didukung di browser ini",
    push_blocked: "Diblokir di pengaturan HP/browser",
    push_active: "Notifikasi aktif saat aplikasi ditutup",
    push_idle: "Terima notifikasi walau aplikasi ditutup",
    auth_welcome_back: "Selamat datang kembali.",
    auth_signin_sub: "Masuk dengan STRANGER ID dan kata sandimu.",
    auth_pass_min: "Kata Sandi (min 6 karakter)",
    auth_bio_label: "Bio (maks 140 karakter)",
    hub_resume_chat: "Lanjutkan Chat Aktif",
    hub_resume_desc: "Kembali ke obrolan 1-on-1 yang sedang berjalan",
    global_topic_default: "Obrolan santai",
    global_topic_desc_default: "Topik bebas dan santai di ruangan saat ini.",
    global_promoted_title: "Dipromosikan",
    global_promoted_empty: "Belum ada pesan promosi. Tekan lama pesanmu di Ruang Global untuk mempromosikannya.",
    global_promoted_jump: "Buka & balas di Global",
    global_promote_msg: "Promosikan pesan",
    global_unpromote_msg: "Batalkan promosi",
    global_promoted_mine: "Promosi kamu",
    global_promoted_others: "Dari pengguna lain",
    global_promoted_remove_btn: "Hapus",
    global_promoted_view_replies: "Lihat balasan",
    global_promoted_hide_replies: "Tutup balasan",
    global_promoted_no_replies: "Belum ada balasan untuk pesan ini.",
    grp_blocked_words: "Filter kata terlarang",
    grp_blocked_words_desc: "Pesan yang mengandung kata ini tidak bisa dikirim siapa pun (termasuk Admin & Mod)",
    grp_blocked_words_ph: "Ketik kata (bisa pisah koma)...",
    grp_blocked_words_add: "Tambah",
    grp_blocked_words_empty: "Belum ada kata terlarang.",
    grp_blocked_word_err: "Pesan mengandung kata yang dilarang di grup ini.",
    match_title: "Mencari Teman Acak",
    match_looking: "Sedang mencari...",
    menu_clear_chat: "Hapus semua chat",
    menu_block_user: "Blokir pengguna",
    menu_group_info: "Info grup",
    menu_report_user: "Laporkan pengguna",
    menu_new_partner: "Cari teman baru",
    menu_end_chat: "Akhiri obrolan",
    menu_block: "Blokir",
    menu_follow: "Ikuti",
    menu_unfollow: "Berhenti ikuti",
    chat_connected: "Terhubung",
    chat_typing: "Lawan bicara sedang mengetik...",
    chat_anon_banner: "OBROLAN ANONIM",
    chat_replying: "Membalas pesan",
    chat_photo_selected: "Foto dipilih",
    chat_video_selected: "Video dipilih",
    chat_recording: "Merekam",
    chat_send_photo: "Kirim Foto",
    chat_send_video: "Kirim Video",
    chat_share_id: "Bagikan ID Saya",
    group_removed_msg: "Kamu telah dikeluarkan dari grup ini.",
    prof_message: "Pesan",
    prof_other_no_posts_desc: "Postingan teks, foto, dan video dari pengguna ini akan muncul di sini.",
    crop_title: "Atur Foto Profil",
    crop_sub: "Geser atau cubit untuk memposisikan di dalam lingkaran",
    crop_reset: "Reset",
    crop_use: "Pakai Foto",
    common_cancel: "Batal",
    hub_follow_back: "Ikuti Balik",
    hub_friend_chat: "Chat Teman",
    time_yesterday: "Kemarin",
    settings_account_title: "Akun",
    settings_keyboard_title: "Pengaturan Keyboard",
    push_unsupported_device: "Push tidak didukung di perangkat ini",
    grp_edit: "Edit Grup",
    grp_mod_perms: "Izin moderator",
    grp_mod_perms_desc: "Izinkan moderator mengedit info, membisukan chat & mengatur batas",
    grp_mute: "Bisukan grup",
    grp_mute_desc: "Hanya Admin & Moderator yang dapat mengirim pesan",
    grp_max_members: "Maksimal anggota",
    grp_max_members_desc: "Batasi total anggota yang diizinkan di grup ini",
    grp_slow_mode: "Mode lambat",
    grp_slow_mode_desc: "Jeda antar pesan per anggota (Admin & Mod dikecualikan)",
    grp_members: "Anggota",
    grp_members_lower: "anggota",
    grp_staff: "Staf",
    grp_your_role: "Peran Kamu",
    grp_info_title: "Info Grup",
    settings_no_blocked: "Belum ada pengguna yang diblokir.",
    settings_cur_pw: "Kata Sandi Saat Ini",
    settings_new_pw: "Kata Sandi Baru (min 6 karakter)",
    settings_set_pw: "Atur Kata Sandi (min 6 karakter)",
    priv_everyone: "Semua orang",
    priv_followers: "Pengikut saja",
    priv_only_me: "Hanya saya",
    msg_reply: "Balas",
    msg_react: "Reaksi",
    msg_del_title: "Hapus pesan",
    msg_del_me: "Hapus untuk saya",
    msg_del_everyone: "Hapus untuk semua",
    notif_empty_title: "Belum ada notifikasi",
    notif_empty_desc: "Permintaan ikuti dan pembaruan grup akan muncul di sini.",
    menu_pin_chat: "Sematkan chat",
    menu_unpin_chat: "Lepas sematan",
    grp_leave: "Keluar grup",
    grp_delete: "Hapus grup",
    grp_create_title: "Buat Grup",
    grp_limit_msg: "Kamu sudah punya grup. Setiap akun hanya bisa membuat 1 grup, namun kamu tetap bisa bergabung ke grup lain sebagai anggota.",
    grp_only_admin_edit: "Hanya Admin yang dapat mengedit info grup.",
    grp_mods_can_edit: "Moderator sekarang dapat mengedit info grup.",
    settings_cur_pw_ph: "Masukkan kata sandi saat ini",
    settings_min6_ph: "Minimal 6 karakter",
    settings_save_pw: "Simpan Kata Sandi",
    media_photo: "Foto",
    media_voice: "SUARA",
    media_24h: "24 jam",
    common_you: "Kamu",
    story_add: "+ Tambah Cerita",
    story_delete: "Hapus Cerita"
  }
};

function getAppLang() {
  try {
    const saved = localStorage.getItem(STRANGER_LANG_KEY);
    if (saved === "id" || saved === "en") return saved;
  } catch {}
  return (navigator.language || "").toLowerCase().startsWith("id") ? "id" : "en";
}

function t(key) {
  const lang = getAppLang();
  return (STRANGER_I18N[lang] && STRANGER_I18N[lang][key]) || (STRANGER_I18N.en && STRANGER_I18N.en[key]) || key;
}

function applyAppLanguage(lang) {
  const next = lang === "id" ? "id" : "en";
  try {
    document.documentElement.lang = next;
  } catch {}
  const dict = STRANGER_I18N[next] || STRANGER_I18N.en;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key && dict[key] !== undefined) el.textContent = dict[key];
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.getAttribute("data-i18n-html");
    if (key && dict[key] !== undefined) el.innerHTML = dict[key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (key && dict[key] !== undefined) el.setAttribute("placeholder", dict[key]);
  });
  document.querySelectorAll("[data-set-lang]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-set-lang") === next);
  });

  document.querySelectorAll(".story-tray-label").forEach((el, idx) => {
    if (idx === 0) el.textContent = dict.hub_your_story;
  });
  const hubBio = $("hubBioText");
  if (hubBio && (hubBio.textContent === (getAppLang() === "id" ? "Belum ada bio." : "No bio yet.") || hubBio.textContent === "Belum ada bio.")) {
    hubBio.textContent = dict.prof_no_bio;
  }

  const topbarTitle = $("hubTopbarTitle");
  if (topbarTitle && typeof activeHubTab === "string") {
    if (activeHubTab === "chats") {
      topbarTitle.textContent = activeFriendsScreenTab === "requests" ? dict.prof_followers : dict.nav_chats;
    } else if (activeHubTab === "discover") {
      topbarTitle.textContent = dict.nav_global;
    } else if (activeHubTab === "profile") {
      topbarTitle.textContent = dict.nav_profile;
    }
  }
}

function setAppLang(lang) {
  const next = lang === "id" ? "id" : "en";
  try {
    localStorage.setItem(STRANGER_LANG_KEY, next);
  } catch {}
  applyAppLanguage(next);
}

// Bind static language toggle buttons (Welcome Screen) and apply initial language immediately
document.querySelectorAll("#authScreen [data-set-lang]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const nextLang = btn.getAttribute("data-set-lang");
    if (nextLang) setAppLang(nextLang);
  });
});
applyAppLanguage(getAppLang());

// === STRANGER Space / Starfield / Galaxy Background (Welcome Screen) ===
(function initAuthSpaceCanvas() {
  const spaceCanvas = document.getElementById("authSpaceCanvas");
  if (!spaceCanvas) return;
  const sctx = spaceCanvas.getContext("2d");
  if (!sctx) return;

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const stars = [];
  for (let i = 0; i < 165; i++) {
    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const r = Math.sqrt(Math.max(0, 1 - u * u));
    const layer = 0.55 + rand() * 0.95;
    stars.push({
      x: r * Math.cos(phi),
      y: u,
      z: r * Math.sin(phi),
      size: 0.65 + rand() * 1.45,
      twinklePhase: rand() * Math.PI * 2,
      twinkleSpeed: 0.8 + rand() * 1.9,
      tint: rand() > 0.72 ? "191,219,254" : (rand() > 0.88 ? "199,210,254" : "255,255,255"),
      layer
    });
  }

  const galaxyDust = [];
  for (let i = 0; i < 85; i++) {
    const angle = rand() * Math.PI * 2;
    const spread = (rand() - 0.5) * 0.34;
    const x = Math.cos(angle);
    const z = Math.sin(angle);
    const y = x * 0.42 + spread;
    galaxyDust.push({
      x,
      y,
      z,
      r: 8 + rand() * 28,
      alpha: 0.025 + rand() * 0.045,
      tint: rand() > 0.5 ? "147,197,253" : "165,180,252"
    });
  }

  let rot = -0.75;
  let meteor = null;
  let nextMeteorAt = 2400;

  const resizeCanvas = (el, context) => {
    const rect = el.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(120, Math.round(rect.width || window.innerWidth || 360));
    const h = Math.max(120, Math.round(rect.height || window.innerHeight || 720));
    if (el.width !== w * dpr || el.height !== h * dpr) {
      el.width = w * dpr;
      el.height = h * dpr;
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  };

  const drawSpace = (ts) => {
    requestAnimationFrame(drawSpace);
    const authScreen = document.getElementById("authScreen");
    if (!authScreen || !authScreen.classList.contains("active")) return;

    rot += 0.0028;
    const { w, h } = resizeCanvas(spaceCanvas, sctx);
    sctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.36;
    const spreadX = Math.max(w, h) * 0.68;
    const spreadY = Math.max(w, h) * 0.62;
    const t = (ts || 0) * 0.001;

    // Gentle rotating Milky Way / galaxy nebula dust band
    const galRot = rot * 0.35;
    const gCos = Math.cos(galRot);
    const gSin = Math.sin(galRot);
    for (let i = 0; i < galaxyDust.length; i++) {
      const g = galaxyDust[i];
      const rx = g.x * gCos + g.z * gSin;
      const rz = -g.x * gSin + g.z * gCos;
      if (rz < -0.5) continue;
      const sx = cx + rx * spreadX * 0.92;
      const sy = cy + g.y * spreadY * 0.72;
      const grad = sctx.createRadialGradient(sx, sy, 0, sx, sy, g.r * 1.45);
      const a = g.alpha * (0.55 + (rz + 0.5) * 0.45);
      grad.addColorStop(0, `rgba(${g.tint}, ${a.toFixed(3)})`);
      grad.addColorStop(1, `rgba(${g.tint}, 0)`);
      sctx.beginPath();
      sctx.arc(sx, sy, g.r * 1.45, 0, Math.PI * 2);
      sctx.fillStyle = grad;
      sctx.fill();
    }

    // Parallax 3D twinkling stars
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const sRot = rot * (0.28 + st.layer * 0.24);
      const sc = Math.cos(sRot);
      const ss = Math.sin(sRot);
      const rx = st.x * sc + st.z * ss;
      const rz = -st.x * ss + st.z * sc;
      if (rz < -0.35) continue;

      const sx = cx + rx * spreadX * st.layer;
      const sy = cy + st.y * spreadY * st.layer;
      if (sx < -6 || sx > w + 6 || sy < -6 || sy > h + 6) continue;

      const twinkle = 0.48 + 0.52 * Math.sin(t * st.twinkleSpeed + st.twinklePhase);
      const depthAlpha = Math.max(0.18, Math.min(0.95, (rz + 0.35) / 1.35));
      const alpha = twinkle * depthAlpha * 0.85;
      const rad = st.size * (0.72 + depthAlpha * 0.42);

      sctx.beginPath();
      sctx.arc(sx, sy, rad, 0, Math.PI * 2);
      sctx.fillStyle = `rgba(${st.tint}, ${alpha.toFixed(2)})`;
      sctx.fill();

      if (st.size > 1.75 && alpha > 0.52) {
        sctx.strokeStyle = `rgba(255, 255, 255, ${(alpha * 0.55).toFixed(2)})`;
        sctx.lineWidth = 0.7;
        const arm = rad * 2.8;
        sctx.beginPath();
        sctx.moveTo(sx - arm, sy);
        sctx.lineTo(sx + arm, sy);
        sctx.moveTo(sx, sy - arm);
        sctx.lineTo(sx, sy + arm);
        sctx.stroke();
      }
    }

    // Occasional subtle shooting star
    if (!meteor && (ts || 0) >= nextMeteorAt) {
      meteor = {
        x: w * (0.15 + Math.random() * 0.55),
        y: h * (0.04 + Math.random() * 0.28),
        vx: 3.4 + Math.random() * 2.2,
        vy: 1.5 + Math.random() * 1.1,
        life: 0,
        maxLife: 48
      };
    }
    if (meteor) {
      meteor.life += 1;
      meteor.x += meteor.vx;
      meteor.y += meteor.vy;
      const p = meteor.life / meteor.maxLife;
      const mAlpha = p < 0.25 ? p * 4 : (1 - p) * 1.33;
      const tx = meteor.x - meteor.vx * 14;
      const ty = meteor.y - meteor.vy * 14;
      const mg = sctx.createLinearGradient(meteor.x, meteor.y, tx, ty);
      mg.addColorStop(0, `rgba(255, 255, 255, ${(Math.max(0, mAlpha) * 0.85).toFixed(2)})`);
      mg.addColorStop(1, "rgba(191, 219, 254, 0)");
      sctx.strokeStyle = mg;
      sctx.lineWidth = 1.4;
      sctx.beginPath();
      sctx.moveTo(meteor.x, meteor.y);
      sctx.lineTo(tx, ty);
      sctx.stroke();
      if (meteor.life >= meteor.maxLife) {
        meteor = null;
        nextMeteorAt = (ts || 0) + 4200 + Math.random() * 4500;
      }
    }
  };

  requestAnimationFrame(drawSpace);
})();

// === STRANGER Profile Video Posts (v=20261628: swipeable Reels feed, 3-dot menu, tight grid) ===
const POST_MAX_BYTES = 50 * 1024 * 1024;
const POST_MAX_SECONDS = 60;
let activePostViewerState = null;
let postViewerObserver = null;
let lastPostTapTime = 0;

function showToast(message) {
  let el = document.getElementById("strangerToast");
  if (!el) {
    el = document.createElement("div");
    el.id = "strangerToast";
    el.setAttribute("role", "status");
    el.style.cssText = "position:fixed;left:50%;bottom:96px;transform:translateX(-50%);max-width:86%;padding:10px 16px;border-radius:999px;background:rgba(15,23,42,.94);color:#fff;font-size:14px;text-align:center;z-index:2147483647;pointer-events:none;";
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.hidden = false;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => { el.hidden = true; }, 2600);
}

function showPostError(idText, enText, err) {
  console.warn(enText, err?.message || err);
  showToast(getAppLang() === "id" ? idText : enText);
}

function formatPostDuration(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

function formatPostBytes(bytes) {
  const mb = (Number(bytes) || 0) / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function formatCommentTime(isoStr) {
  if (!isoStr) return "";
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - dt.getTime()) / 1000));
  const isId = getAppLang() === "id";
  if (diffSec < 60) return isId ? "Baru saja" : "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h`;
  return dt.toLocaleDateString(isId ? "id-ID" : "en-US", { day: "numeric", month: "short" });
}

function getActivePostItem() {
  if (!activePostViewerState) return null;
  return activePostViewerState.posts[activePostViewerState.activeIndex] || null;
}

function getActivePostVideo() {
  if (!activePostViewerState) return null;
  return activePostViewerState.videoEls[activePostViewerState.activeIndex] || null;
}

function captureVideoThumbnailBlob(videoFile, targetSeconds = 0.5) {
  return new Promise((resolve) => {
    try {
      const objUrl = URL.createObjectURL(videoFile);
      const vid = document.createElement("video");
      let settled = false;
      const done = (blob) => {
        if (settled) return;
        settled = true;
        try { vid.pause(); } catch {}
        vid.removeAttribute("src");
        try { vid.load(); } catch {}
        URL.revokeObjectURL(objUrl);
        resolve(blob || null);
      };
      const timer = setTimeout(() => done(null), 4500);
      vid.muted = true;
      vid.playsInline = true;
      vid.preload = "auto";
      vid.onloadeddata = () => {
        const dur = Number(vid.duration || 0);
        const seekTo = dur > 0 ? Math.min(targetSeconds, Math.max(0.05, dur * 0.2)) : 0.1;
        try { vid.currentTime = seekTo; } catch { clearTimeout(timer); done(null); }
      };
      vid.onseeked = () => {
        clearTimeout(timer);
        const vw = vid.videoWidth || 360;
        const vh = vid.videoHeight || 640;
        const maxW = 540;
        const scale = vw > maxW ? maxW / vw : 1;
        const cw = Math.max(1, Math.round(vw * scale));
        const ch = Math.max(1, Math.round(vh * scale));
        const canvas = document.createElement("canvas");
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext("2d");
        if (!ctx) return done(null);
        ctx.drawImage(vid, 0, 0, cw, ch);
        canvas.toBlob((blob) => done(blob), "image/jpeg", 0.78);
      };
      vid.onerror = () => { clearTimeout(timer); done(null); };
      vid.src = objUrl;
    } catch {
      resolve(null);
    }
  });
}

function renderEmptyPostsState(containerEl, isMine) {
  if (!containerEl) return;
  containerEl.classList.remove("has-posts-grid");
  const title = t("prof_no_posts");
  const desc = isMine ? t("prof_no_posts_desc") : t("prof_other_no_posts_desc");
  containerEl.innerHTML = `
    <div class="sp-posts-empty">
      <div class="sp-posts-empty-icon">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
      </div>
      <strong>${escapeHtmlText(title)}</strong>
      <p>${escapeHtmlText(desc)}</p>
    </div>
  `;
}

function updatePostViewerMuteUI() {
  const muted = Boolean(activePostViewerState?.muted);
  const onIcon = $("postViewerVolOnIcon");
  const offIcon = $("postViewerVolOffIcon");
  if (onIcon) onIcon.hidden = muted;
  if (offIcon) offIcon.hidden = !muted;
}

function closePostMoreSheet() {
  const sheet = $("postMoreSheet");
  if (sheet && !sheet.hidden) {
    sheet.hidden = true;
    if (typeof syncPopBackSentinel === "function") syncPopBackSentinel("postMore");
  }
}

function openPostMoreSheet() {
  const sheet = $("postMoreSheet");
  const post = getActivePostItem();
  if (!sheet || !post || !activePostViewerState) return;
  const isId = getAppLang() === "id";
  const delBtn = $("postMoreDeleteBtn");
  const delLabel = $("postMoreDeleteLabel");
  const copyLabel = $("postMoreCopyLabel");
  const cancelBtn = $("postMoreCancelBtn");
  if (copyLabel) copyLabel.textContent = isId ? "Salin tautan video" : "Copy video link";
  if (delLabel) delLabel.textContent = isId ? "Hapus postingan" : "Delete post";
  if (cancelBtn) cancelBtn.textContent = isId ? "Batal" : "Cancel";
  if (delBtn) delBtn.hidden = !activePostViewerState.isMine;
  sheet.hidden = false;
  if (typeof pushBackSentinel === "function") pushBackSentinel("postMore");
}

function closePostCommentsSheet() {
  const sheet = $("postCommentsSheet");
  if (sheet && !sheet.hidden) {
    sheet.hidden = true;
    if (typeof syncPopBackSentinel === "function") syncPopBackSentinel("postComments");
  }
}

async function openPostCommentsSheet() {
  const sheet = $("postCommentsSheet");
  const titleEl = $("postCommentsTitle");
  const listEl = $("postCommentsList");
  const inputEl = $("postCommentInput");
  const post = getActivePostItem();
  if (!sheet || !listEl || !post?.id) return;

  const isId = getAppLang() === "id";
  if (titleEl) {
    titleEl.textContent = isId
      ? `Komentar (${Number(post.commentsCount || 0)})`
      : `Comments (${Number(post.commentsCount || 0)})`;
  }
  if (inputEl) {
    inputEl.placeholder = isId ? "Tulis komentar..." : "Write a comment...";
  }
  listEl.innerHTML = `<div class="post-comments-empty">${isId ? "Memuat komentar..." : "Loading comments..."}</div>`;
  sheet.hidden = false;
  if (typeof pushBackSentinel === "function") pushBackSentinel("postComments");

  try {
    const res = await callFunction("posts-api", {
      action: "list_comments",
      postId: post.id,
      profileId: currentProfile?.id || ""
    });
    const comments = Array.isArray(res?.comments) ? res.comments : [];
    renderPostCommentsList(comments);
  } catch {
    listEl.innerHTML = `<div class="post-comments-empty">${isId ? "Gagal memuat komentar." : "Failed to load comments."}</div>`;
  }
}

function renderPostCommentsList(comments) {
  const listEl = $("postCommentsList");
  if (!listEl) return;
  const isId = getAppLang() === "id";
  const post = getActivePostItem();
  if (!comments.length) {
    listEl.innerHTML = `<div class="post-comments-empty">${isId ? "Belum ada komentar. Jadilah yang pertama!" : "No comments yet. Be the first!"}</div>`;
    return;
  }

  listEl.innerHTML = "";
  comments.forEach((c) => {
    const row = document.createElement("div");
    row.className = "post-comment-item";

    const av = document.createElement("div");
    av.className = "post-comment-avatar";
    if (c.authorAvatar) {
      const img = document.createElement("img");
      img.src = c.authorAvatar;
      img.alt = "";
      av.appendChild(img);
    } else {
      av.textContent = String(c.authorName || "U").trim().charAt(0).toUpperCase() || "U";
    }

    const body = document.createElement("div");
    body.className = "post-comment-body";
    body.innerHTML = `
      <div class="post-comment-meta">
        <strong>${escapeHtmlText(c.authorName || "User")}</strong>
        <span>${escapeHtmlText(formatCommentTime(c.createdAt))}</span>
      </div>
      <p class="post-comment-text">${escapeHtmlText(c.content || "")}</p>
    `;

    row.append(av, body);

    const canDel = Boolean(
      currentProfile?.id && (c.userId === currentProfile.id || post?.userId === currentProfile.id)
    );
    if (canDel) {
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "post-comment-del-btn";
      delBtn.setAttribute("aria-label", isId ? "Hapus komentar" : "Delete comment");
      delBtn.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>`;
      delBtn.addEventListener("click", async () => {
        try {
          const res = await callFunction("posts-api", {
            action: "delete_comment",
            profileId: currentProfile.id,
            commentId: c.id
          });
          if (res?.success) {
            row.remove();
            if (post) {
              post.commentsCount = Number(res.commentsCount || 0);
              if ($("postViewerCommentCount")) $("postViewerCommentCount").textContent = String(post.commentsCount);
              if ($("postCommentsTitle")) {
                $("postCommentsTitle").textContent = isId
                  ? `Komentar (${post.commentsCount})`
                  : `Comments (${post.commentsCount})`;
              }
            }
            if (!listEl.children.length) {
              listEl.innerHTML = `<div class="post-comments-empty">${isId ? "Belum ada komentar. Jadilah yang pertama!" : "No comments yet. Be the first!"}</div>`;
            }
          }
        } catch (err) {
          showPostError("Gagal menghapus komentar.", "Could not delete the comment.", err);
        }
      });
      row.appendChild(delBtn);
    }

    listEl.appendChild(row);
  });
}

function updateActivePostOverlayUI() {
  const post = getActivePostItem();
  if (!post || !activePostViewerState) return;
  const { authorName, authorAvatar } = activePostViewerState;
  const nameEl = $("postViewerAuthorName");
  const timeEl = $("postViewerTime");
  const capEl = $("postViewerCaption");
  const likeBtn = $("postViewerLikeBtn");
  const likeCountEl = $("postViewerLikeCount");
  const commentCountEl = $("postViewerCommentCount");
  const avatarImg = $("postViewerAvatarImg");
  const avatarFallback = $("postViewerAvatarFallback");
  const progFill = $("postViewerProgressFill");

  if (nameEl) nameEl.textContent = authorName;
  if (timeEl) {
    const dt = post.createdAt ? new Date(post.createdAt) : null;
    timeEl.textContent = dt && !Number.isNaN(dt.getTime())
      ? dt.toLocaleDateString(getAppLang() === "id" ? "id-ID" : "en-US", { day: "numeric", month: "short", year: "numeric" })
      : "";
  }
  if (typeof renderAvatarElement === "function") {
    renderAvatarElement(avatarImg, avatarFallback, authorAvatar);
  }
  if (capEl) {
    const txt = String(post.caption || "").trim();
    capEl.textContent = txt;
    capEl.hidden = !txt;
  }
  if (likeBtn) likeBtn.classList.toggle("is-liked", Boolean(post.likedByMe));
  if (likeCountEl) likeCountEl.textContent = String(Number(post.likesCount || 0));
  if (commentCountEl) commentCountEl.textContent = String(Number(post.commentsCount || 0));
  if (progFill) {
    const vid = getActivePostVideo();
    const dur = Number(vid?.duration || 0);
    const pct = dur > 0 ? Math.min(100, (vid.currentTime / dur) * 100) : 0;
    progFill.style.width = `${pct}%`;
  }
  updatePostViewerMuteUI();
}

function activatePostSlide(index) {
  if (!activePostViewerState) return;
  const clamped = Math.max(0, Math.min(activePostViewerState.posts.length - 1, index));
  activePostViewerState.activeIndex = clamped;

  activePostViewerState.videoEls.forEach((v, i) => {
    const pauseBadge = activePostViewerState.slideEls[i]?.querySelector(".post-viewer-pause-badge");
    if (i === clamped) {
      v.muted = Boolean(activePostViewerState.muted);
      v.play().then(() => {
        if (pauseBadge) pauseBadge.hidden = true;
      }).catch(() => {
        v.muted = true;
        activePostViewerState.muted = true;
        updatePostViewerMuteUI();
        v.play().then(() => {
          if (pauseBadge) pauseBadge.hidden = true;
        }).catch(() => {
          if (pauseBadge) pauseBadge.hidden = false;
        });
      });
    } else {
      try { v.pause(); } catch {}
      if (pauseBadge) pauseBadge.hidden = true;
    }
  });

  updateActivePostOverlayUI();
}

function closePostViewer() {
  closePostMoreSheet();
  closePostCommentsSheet();
  if (postViewerObserver) {
    try { postViewerObserver.disconnect(); } catch {}
    postViewerObserver = null;
  }
  if (activePostViewerState?.videoEls) {
    activePostViewerState.videoEls.forEach((v) => {
      try { v.pause(); } catch {}
      v.removeAttribute("src");
      try { v.load(); } catch {}
    });
  }
  const feed = $("postViewerFeed");
  if (feed) feed.innerHTML = "";
  const progFill = $("postViewerProgressFill");
  if (progFill) progFill.style.width = "0%";
  const overlay = $("postViewerOverlay");
  if (overlay && !overlay.hidden) {
    overlay.hidden = true;
    if (typeof syncPopBackSentinel === "function") syncPopBackSentinel("postViewer");
  }
  activePostViewerState = null;
}

function triggerSlideHeartBurst(slideEl) {
  const burst = slideEl?.querySelector(".post-viewer-heart-burst");
  if (!burst) return;
  burst.classList.remove("is-burst");
  void burst.offsetWidth;
  burst.classList.add("is-burst");
}

async function toggleActivePostLike(forceLike = false) {
  const post = getActivePostItem();
  if (!post?.id || !currentProfile?.id || !activePostViewerState) return;
  if (forceLike && post.likedByMe) return;
  const likeBtn = $("postViewerLikeBtn");
  try {
    const res = await callFunction("posts-api", {
      action: "toggle_like",
      profileId: currentProfile.id,
      postId: post.id
    });
    if (res?.success) {
      post.likedByMe = Boolean(res.likedByMe);
      post.likesCount = Number(res.likesCount || 0);
      if (likeBtn) likeBtn.classList.toggle("is-liked", post.likedByMe);
      if ($("postViewerLikeCount")) $("postViewerLikeCount").textContent = String(post.likesCount);
      if (activePostViewerState.containerEl) {
        loadProfilePosts(post.userId, activePostViewerState.containerEl, {
          isMine: activePostViewerState.isMine,
          authorName: activePostViewerState.authorName,
          authorAvatar: activePostViewerState.authorAvatar
        });
      }
    }
  } catch (err) {
    showPostError("Gagal menyukai video. Coba lagi.", "Could not like the video. Try again.", err);
  }
}

function openPostViewerFeed(posts, startIndex = 0, opts = {}) {
  const overlay = $("postViewerOverlay");
  const feed = $("postViewerFeed");
  if (!overlay || !feed || !Array.isArray(posts) || posts.length === 0) return;

  if (postViewerObserver) {
    try { postViewerObserver.disconnect(); } catch {}
    postViewerObserver = null;
  }

  const first = posts[startIndex] || posts[0];
  const isMine = Boolean(opts.isMine || first.userId === currentProfile?.id);
  const authorName = opts.authorName || (isMine ? (currentProfile?.display_name || currentProfile?.id || "User") : "User");
  const authorAvatar = opts.authorAvatar ?? (isMine ? (currentProfile?.avatar_url || null) : null);

  feed.innerHTML = "";
  const slideEls = [];
  const videoEls = [];

  posts.forEach((post, idx) => {
    const slide = document.createElement("div");
    slide.className = "post-viewer-slide";
    slide.dataset.idx = String(idx);

    const v = document.createElement("video");
    v.src = post.videoUrl;
    v.playsInline = true;
    v.loop = true;
    v.preload = Math.abs(idx - startIndex) <= 1 ? "auto" : "metadata";
    if (post.thumbnailUrl) v.poster = post.thumbnailUrl;

    const pauseBadge = document.createElement("div");
    pauseBadge.className = "post-viewer-pause-badge";
    pauseBadge.setAttribute("aria-hidden", "true");
    pauseBadge.hidden = true;
    pauseBadge.innerHTML = `<svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor"><polygon points="7,4 21,12 7,20"/></svg>`;

    const heartBurst = document.createElement("div");
    heartBurst.className = "post-viewer-heart-burst";
    heartBurst.setAttribute("aria-hidden", "true");
    heartBurst.innerHTML = `<svg viewBox="0 0 24 24" width="90" height="90" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;

    v.addEventListener("timeupdate", () => {
      if (!activePostViewerState || activePostViewerState.activeIndex !== idx) return;
      const dur = Number(v.duration || 0);
      const pct = dur > 0 ? Math.min(100, (v.currentTime / dur) * 100) : 0;
      const progFill = $("postViewerProgressFill");
      const progWrap = $("postViewerProgressWrap");
      if (progFill) progFill.style.width = `${pct}%`;
      if (progWrap) progWrap.setAttribute("aria-valuenow", String(Math.round(pct)));
    });

    slide.addEventListener("click", () => {
      const now = Date.now();
      if (now - lastPostTapTime < 260) {
        triggerSlideHeartBurst(slide);
        toggleActivePostLike(true);
        lastPostTapTime = 0;
        return;
      }
      lastPostTapTime = now;
      if (v.paused) {
        v.play().catch(() => {});
        pauseBadge.hidden = true;
      } else {
        v.pause();
        pauseBadge.hidden = false;
      }
    });

    slide.append(v, pauseBadge, heartBurst);
    feed.appendChild(slide);
    slideEls.push(slide);
    videoEls.push(v);
  });

  activePostViewerState = {
    posts,
    activeIndex: startIndex,
    isMine,
    containerEl: opts.containerEl || null,
    authorName,
    authorAvatar,
    muted: false,
    slideEls,
    videoEls
  };

  closePostMoreSheet();
  closePostCommentsSheet();
  overlay.hidden = false;

  requestAnimationFrame(() => {
    const h = feed.clientHeight || window.innerHeight;
    feed.scrollTop = startIndex * h;
    activatePostSlide(startIndex);

    if (typeof IntersectionObserver !== "undefined") {
      postViewerObserver = new IntersectionObserver((entries) => {
        if (!activePostViewerState) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idx = Number(entry.target.dataset.idx);
            if (Number.isFinite(idx) && idx !== activePostViewerState.activeIndex) {
              closePostMoreSheet();
              closePostCommentsSheet();
              activatePostSlide(idx);
            }
          }
        });
      }, { root: feed, threshold: [0.6] });
      slideEls.forEach((el) => postViewerObserver.observe(el));
    }
  });

  if (typeof pushBackSentinel === "function") pushBackSentinel("postViewer");
}

async function loadProfilePosts(targetUserId, containerEl, opts = {}) {
  if (!targetUserId || !containerEl) return;
  const isMine = Boolean(opts.isMine || targetUserId === currentProfile?.id);
  try {
    const res = await callFunction("posts-api", {
      action: "list_posts",
      targetUserId,
      profileId: currentProfile?.id || ""
    });
    const posts = Array.isArray(res?.posts) ? res.posts : [];

    const totalLikes = posts.reduce((acc, p) => acc + Number(p.likesCount || 0), 0);
    if (isMine) {
      window.__strangerMyPostLikes = totalLikes;
      if (currentProfile) currentProfile.likes_count = totalLikes;
      if ($("hubLikesCount")) $("hubLikesCount").textContent = String(totalLikes);
      if ($("userProfLikesVal") && containerEl.id === "userProfVideoGrid") {
        $("userProfLikesVal").textContent = String(totalLikes);
      }
    } else if ($("userProfLikesVal") && containerEl.id === "userProfVideoGrid") {
      $("userProfLikesVal").textContent = String(totalLikes);
    }

    if (posts.length === 0) {
      renderEmptyPostsState(containerEl, isMine);
      return;
    }

    containerEl.classList.add("has-posts-grid");
    const grid = document.createElement("div");
    grid.className = "sp-posts-grid";

    posts.forEach((post, idx) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "sp-post-tile";
      tile.setAttribute("aria-label", post.caption ? `Video: ${post.caption}` : "Video post");

      if (post.thumbnailUrl) {
        const img = document.createElement("img");
        img.className = "sp-post-tile-thumb";
        img.src = post.thumbnailUrl;
        img.alt = "";
        img.loading = "lazy";
        tile.appendChild(img);
      } else {
        const v = document.createElement("video");
        v.src = `${post.videoUrl}#t=0.5`;
        v.muted = true;
        v.playsInline = true;
        v.preload = "auto";
        v.setAttribute("disablepictureinpicture", "");
        tile.appendChild(v);
      }

      const topBadge = document.createElement("span");
      topBadge.className = "sp-post-tile-top-badge";
      topBadge.setAttribute("aria-hidden", "true");
      topBadge.innerHTML = `<svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>`;

      const ov = document.createElement("div");
      ov.className = "sp-post-tile-overlay";
      ov.innerHTML = `
        <span class="sp-post-tile-play">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          <span>${Number(post.likesCount || 0)}</span>
        </span>
        <span class="sp-post-tile-dur">${formatPostDuration(post.durationSeconds)}</span>
      `;

      tile.append(topBadge, ov);
      tile.addEventListener("click", () => {
        openPostViewerFeed(posts, idx, {
          isMine,
          containerEl,
          authorName: opts.authorName,
          authorAvatar: opts.authorAvatar
        });
      });
      grid.appendChild(tile);
    });

    containerEl.innerHTML = "";
    containerEl.appendChild(grid);
  } catch {
    renderEmptyPostsState(containerEl, isMine);
  }
}

function openCreatePostModal() {
  if (!currentProfile?.id) return;
  const isId = getAppLang() === "id";
  const overlay = $("appModal");
  const titleEl = $("modalTitle");
  const bodyEl = $("modalBody");
  const actionsEl = $("modalActions");
  const closeBtn = $("modalCloseBtn");
  if (!overlay || !bodyEl || !actionsEl) return;

  if (typeof pushBackSentinel === "function") pushBackSentinel("appModal");

  let selectedFile = null;
  let selectedDuration = 0;
  let previewUrl = "";

  const cleanupPreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = "";
    }
    bodyEl.classList.remove("is-edge-to-edge");
  };

  if (titleEl) titleEl.textContent = isId ? "Buat Postingan" : "Create Post";
  overlay.classList.add("is-fullpage");
  bodyEl.classList.add("is-edge-to-edge");
  overlay.hidden = false;

  if (closeBtn) {
    closeBtn.onclick = () => {
      cleanupPreview();
      if (typeof closeModal === "function") closeModal(null);
    };
  }

  bodyEl.innerHTML = `
    <div class="post-compose-page">
      <div class="post-compose-section">
        <input id="postVideoFileInput" type="file" accept="video/*" hidden>
        <button id="postPickVideoBtn" type="button" class="post-compose-pick-btn">
          <span class="post-compose-icon-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="14" height="14" rx="2.5"/><polygon points="22 7 16 12 22 17 22 7"/></svg>
          </span>
          <strong class="post-compose-pick-title">${isId ? "Unggah Video" : "Upload Video"}</strong>
          <span class="post-compose-pick-sub">${isId ? "Pilih video atau rekam yang baru" : "Choose a video or record a new one"}</span>
          <span class="post-compose-format-pills" aria-hidden="true">
            <span class="post-compose-format-pill">MP4</span>
            <span class="post-compose-format-pill">WEBM</span>
          </span>
          <span class="post-compose-pick-limit">${isId ? "Maks 50 MB · 60 detik" : "Max 50 MB · 60 seconds"}</span>
        </button>
        <div id="postPreviewWrap" class="post-compose-preview-wrap" hidden>
          <video id="postPreviewVideo" controls playsinline></video>
        </div>
        <div id="postPreviewMeta" class="post-compose-meta" hidden>
          <span id="postPreviewInfo"></span>
          <button id="postChangeVideoBtn" type="button" class="post-compose-change-btn">${isId ? "Ganti video" : "Change video"}</button>
        </div>
      </div>
      <div class="post-compose-section">
        <div class="post-compose-label-row">
          <label for="postCaptionInput">${isId ? "Caption" : "Caption"}</label>
          <span id="postCaptionCount">0/220</span>
        </div>
        <textarea id="postCaptionInput" class="post-compose-caption" maxlength="220" placeholder="${isId ? "Tulis sesuatu tentang videomu..." : "Write something about your video..."}"></textarea>
        <div id="postComposeStatus" class="post-compose-status" aria-live="polite"></div>
      </div>
    </div>
  `;

  const publishBtnHtml = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg><span>${isId ? "Publikasikan Video" : "Publish Video"}</span>`;
  actionsEl.innerHTML = "";
  const publishBtn = document.createElement("button");
  publishBtn.type = "button";
  publishBtn.className = "post-compose-publish-btn";
  publishBtn.innerHTML = publishBtnHtml;
  publishBtn.disabled = true;
  actionsEl.appendChild(publishBtn);

  const fileInput = $("postVideoFileInput");
  const pickBtn = $("postPickVideoBtn");
  const changeBtn = $("postChangeVideoBtn");
  const previewWrap = $("postPreviewWrap");
  const previewVideo = $("postPreviewVideo");
  const previewMeta = $("postPreviewMeta");
  const previewInfo = $("postPreviewInfo");
  const captionInput = $("postCaptionInput");
  const captionCount = $("postCaptionCount");
  const statusEl = $("postComposeStatus");

  const setStatus = (msg, isErr = false) => {
    if (!statusEl) return;
    statusEl.textContent = msg || "";
    statusEl.classList.toggle("is-error", Boolean(isErr));
  };

  captionInput?.addEventListener("input", () => {
    if (captionCount) captionCount.textContent = `${captionInput.value.length}/220`;
  });

  pickBtn?.addEventListener("click", () => fileInput?.click());
  changeBtn?.addEventListener("click", () => fileInput?.click());

  fileInput?.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (!String(file.type || "").startsWith("video/")) {
      setStatus(isId ? "File harus berupa video." : "File must be a video.", true);
      fileInput.value = "";
      return;
    }
    if (file.size > POST_MAX_BYTES) {
      setStatus(
        isId
          ? `Ukuran video terlalu besar (${formatPostBytes(file.size)}). Maksimal 50 MB.`
          : `Video is too large (${formatPostBytes(file.size)}). Maximum is 50 MB.`,
        true
      );
      fileInput.value = "";
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = "";
    }
    const objUrl = URL.createObjectURL(file);
    const probe = document.createElement("video");
    probe.preload = "metadata";
    probe.onloadedmetadata = () => {
      const dur = Number(probe.duration || 0);
      if (Number.isFinite(dur) && dur > POST_MAX_SECONDS + 0.5) {
        URL.revokeObjectURL(objUrl);
        setStatus(
          isId
            ? `Durasi video ${Math.ceil(dur)} detik. Maksimal 60 detik.`
            : `Video duration is ${Math.ceil(dur)}s. Maximum is 60 seconds.`,
          true
        );
        fileInput.value = "";
        return;
      }
      selectedFile = file;
      selectedDuration = Math.min(POST_MAX_SECONDS, Math.max(1, Math.round(dur || 0)));
      previewUrl = objUrl;
      if (previewVideo) previewVideo.src = previewUrl;
      if (pickBtn) pickBtn.hidden = true;
      if (previewWrap) previewWrap.hidden = false;
      if (previewMeta) previewMeta.hidden = false;
      if (previewInfo) previewInfo.textContent = `${formatPostDuration(selectedDuration)} · ${formatPostBytes(file.size)}`;
      setStatus("");
      publishBtn.disabled = false;
    };
    probe.onerror = () => {
      URL.revokeObjectURL(objUrl);
      setStatus(isId ? "Gagal membaca video ini." : "Could not read this video.", true);
      fileInput.value = "";
    };
    probe.src = objUrl;
  });

  publishBtn.addEventListener("click", async () => {
    if (!selectedFile) return;
    publishBtn.disabled = true;
    publishBtn.textContent = isId ? "Mengunggah..." : "Uploading...";
    setStatus(isId ? "Membuat sampul & mengunggah video..." : "Creating cover & uploading video...");

    try {
      const extRaw = (selectedFile.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "");
      const ext = extRaw || "mp4";
      const randId = (typeof crypto !== "undefined" && crypto.randomUUID)
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const storagePath = `posts/${currentProfile.id}/${randId}.${ext}`;

      const thumbBlob = await captureVideoThumbnailBlob(selectedFile, 0.5);

      const { error: uploadErr } = await uploadMediaFile(storagePath, selectedFile, selectedFile.type || "video/mp4");
      if (uploadErr) throw uploadErr;

      const { data: pubData } = supabase.storage
        .from(SUPABASE_MEDIA_BUCKET)
        .getPublicUrl(storagePath);
      const videoUrl = pubData?.publicUrl;
      if (!videoUrl) throw new Error(isId ? "Gagal membuat tautan video." : "Could not generate video URL.");

      let thumbnailUrl = null;
      let thumbnailPath = null;
      if (thumbBlob) {
        const tPath = `posts/${currentProfile.id}/${randId}-thumb.jpg`;
        const { error: tErr } = await uploadMediaFile(tPath, thumbBlob, "image/jpeg");
        if (!tErr) {
          const { data: tPub } = supabase.storage.from(SUPABASE_MEDIA_BUCKET).getPublicUrl(tPath);
          if (tPub?.publicUrl) {
            thumbnailUrl = tPub.publicUrl;
            thumbnailPath = tPath;
          }
        }
      }

      const res = await callFunction("posts-api", {
        action: "create_post",
        profileId: currentProfile.id,
        videoUrl,
        storagePath,
        thumbnailUrl,
        thumbnailPath,
        caption: (captionInput?.value || "").trim(),
        durationSeconds: selectedDuration
      });
      if (!res?.success) throw new Error(res?.error || (isId ? "Gagal menyimpan postingan." : "Failed to save post."));

      cleanupPreview();
      if (typeof closeModal === "function") closeModal(null);
      await loadProfilePosts(currentProfile.id, $("hubProfileVideoGrid"), { isMine: true });
    } catch (err) {
      setStatus(err?.message || (isId ? "Gagal mengunggah video." : "Failed to upload video."), true);
      publishBtn.disabled = false;
      publishBtn.innerHTML = publishBtnHtml;
    }
  });
}

(function bindProfileVideoPostEvents() {
  const fabBtn = $("newPostFabBtn");
  if (fabBtn && !fabBtn._bound) {
    fabBtn._bound = true;
    fabBtn.addEventListener("click", openCreatePostModal);
  }

  const closeBtn = $("postViewerCloseBtn");
  if (closeBtn && !closeBtn._bound) {
    closeBtn._bound = true;
    closeBtn.addEventListener("click", closePostViewer);
  }

  const moreBtn = $("postViewerMoreBtn");
  if (moreBtn && !moreBtn._bound) {
    moreBtn._bound = true;
    moreBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openPostMoreSheet();
    });
  }

  const moreBackdrop = $("postMoreBackdrop");
  const moreCancel = $("postMoreCancelBtn");
  if (moreBackdrop && !moreBackdrop._bound) {
    moreBackdrop._bound = true;
    moreBackdrop.addEventListener("click", closePostMoreSheet);
  }
  if (moreCancel && !moreCancel._bound) {
    moreCancel._bound = true;
    moreCancel.addEventListener("click", closePostMoreSheet);
  }

  const moreCopy = $("postMoreCopyBtn");
  if (moreCopy && !moreCopy._bound) {
    moreCopy._bound = true;
    moreCopy.addEventListener("click", async () => {
      const post = getActivePostItem();
      const isId = getAppLang() === "id";
      if (!post?.videoUrl) return;
      try {
        await navigator.clipboard.writeText(post.videoUrl);
        if (typeof showToast === "function") showToast(isId ? "Tautan video disalin!" : "Video link copied!");
      } catch {}
      closePostMoreSheet();
    });
  }

  const moreDel = $("postMoreDeleteBtn");
  if (moreDel && !moreDel._bound) {
    moreDel._bound = true;
    moreDel.addEventListener("click", async () => {
      const post = getActivePostItem();
      if (!post?.id || !activePostViewerState?.isMine) return;
      const isId = getAppLang() === "id";
      closePostMoreSheet();
      const ok = typeof showGroupActionConfirm === "function"
        ? await showGroupActionConfirm(
            isId ? "Hapus Postingan" : "Delete Post",
            isId
              ? "Video ini akan dihapus permanen dari profil kamu. Lanjutkan?"
              : "This video will be permanently deleted from your profile. Continue?",
            isId ? "Hapus" : "Delete",
            "danger"
          )
        : window.confirm(isId ? "Hapus postingan video ini?" : "Delete this video post?");
      if (!ok) return;
      const containerEl = activePostViewerState.containerEl;
      try {
        const res = await callFunction("posts-api", {
          action: "delete_post",
          profileId: currentProfile.id,
          postId: post.id
        });
        if (res?.success) {
          closePostViewer();
          if (containerEl) {
            loadProfilePosts(post.userId, containerEl, { isMine: true });
          }
        }
      } catch (err) {
        showPostError("Gagal menghapus postingan.", "Could not delete the post.", err);
      }
    });
  }

  const progWrap = $("postViewerProgressWrap");
  if (progWrap && !progWrap._bound) {
    progWrap._bound = true;
    progWrap.addEventListener("click", (e) => {
      e.stopPropagation();
      const v = getActivePostVideo();
      const dur = Number(v?.duration || 0);
      if (dur <= 0) return;
      const rect = progWrap.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      v.currentTime = ratio * dur;
    });
  }

  const likeBtn = $("postViewerLikeBtn");
  if (likeBtn && !likeBtn._bound) {
    likeBtn._bound = true;
    likeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleActivePostLike(false);
    });
  }

  const commentBtn = $("postViewerCommentBtn");
  if (commentBtn && !commentBtn._bound) {
    commentBtn._bound = true;
    commentBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openPostCommentsSheet();
    });
  }

  const cCloseBtn = $("postCommentsCloseBtn");
  const cBackdrop = $("postCommentsBackdrop");
  if (cCloseBtn && !cCloseBtn._bound) {
    cCloseBtn._bound = true;
    cCloseBtn.addEventListener("click", closePostCommentsSheet);
  }
  if (cBackdrop && !cBackdrop._bound) {
    cBackdrop._bound = true;
    cBackdrop.addEventListener("click", closePostCommentsSheet);
  }

  const cForm = $("postCommentForm");
  if (cForm && !cForm._bound) {
    cForm._bound = true;
    cForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const post = getActivePostItem();
      if (!post?.id || !currentProfile?.id) return;
      const inputEl = $("postCommentInput");
      const sendBtn = $("postCommentSendBtn");
      const content = String(inputEl?.value || "").trim();
      if (!content) return;

      const isId = getAppLang() === "id";
      if (sendBtn) sendBtn.disabled = true;
      try {
        const res = await callFunction("posts-api", {
          action: "add_comment",
          profileId: currentProfile.id,
          postId: post.id,
          authorName: currentProfile.display_name || currentProfile.id || "User",
          authorAvatar: currentProfile.avatar_url || null,
          content
        });
        if (res?.success) {
          if (inputEl) inputEl.value = "";
          post.commentsCount = Number(res.commentsCount || (Number(post.commentsCount || 0) + 1));
          if ($("postViewerCommentCount")) $("postViewerCommentCount").textContent = String(post.commentsCount);
          if ($("postCommentsTitle")) {
            $("postCommentsTitle").textContent = isId
              ? `Komentar (${post.commentsCount})`
              : `Comments (${post.commentsCount})`;
          }
          const listRes = await callFunction("posts-api", {
            action: "list_comments",
            postId: post.id,
            profileId: currentProfile.id
          });
          if (Array.isArray(listRes?.comments)) {
            renderPostCommentsList(listRes.comments);
            const listEl = $("postCommentsList");
            if (listEl) listEl.scrollTop = listEl.scrollHeight;
          }
        }
      } catch (err) {
        showPostError("Gagal mengirim komentar.", "Could not send the comment.", err);
      }
      if (sendBtn) sendBtn.disabled = false;
    });
  }
})();