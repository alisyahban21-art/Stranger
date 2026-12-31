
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
    $("hubLikesCount").textContent = String(Number(profile.likes_count) || 0);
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
  cancelBtn.innerHTML = `<svg class="btn-inline-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><span>${getAppLang() === "id" ? "Batal" : "Cancel"}</span>`;
  cancelBtn.addEventListener("click", () => closeModal(null));

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "modal-action-btn primary";
  saveBtn.innerHTML = `<svg class="btn-inline-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>${getAppLang() === "id" ? "Simpan Perubahan" : "Save Changes"}</span>`;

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
