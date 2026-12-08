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
}

function unblockUser(userId) {
  const cleanId = String(userId || "").trim();
  const list = getBlockedUsers().filter((u) => u.id !== cleanId);
  saveBlockedUsers(list);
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

let currentProfile = null;
let partnerProfile = null;
let partnerProfileSyncTimer = null;
let partnerProfileFetchedForId = null;
let activeChatMode = "random"; // "random" | "global" | "friend"
let activeFriendChat = null;
let friendChannel = null;
let friendRealtimeReady = false;
let friendPollTimer = null;
let friendsOverviewCache = { friends: [], incomingRequests: [], outgoingIds: [] };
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
  btn.setAttribute("aria-label", visible ? "Hide password" : "Show password");
  btn.title = visible ? "Hide password" : "Show password";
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
    throw new Error("Profile photo must be JPG, PNG, or WebP.");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Profile photo size must be 10 MB or less.");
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
    throw new Error("Profile photo editor is unavailable.");
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    if (typeof bitmap.close === "function") bitmap.close();
    throw new Error("Failed to start photo editor.");
  }

  const stageSize = 260;
  const cropDiameter = 220;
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

    // Overlay gelap di luar lingkaran crop
    ctx.save();
    ctx.fillStyle = "rgba(7, 8, 12, 0.68)";
    ctx.beginPath();
    ctx.rect(0, 0, stageSize, stageSize);
    ctx.arc(centerX, centerY, cropRadius, 0, Math.PI * 2, true);
    ctx.fill();

    // Garis lingkaran crop
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.arc(centerX, centerY, cropRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };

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
          throw new Error("Failed to process cropped photo.");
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
          throw new Error("Profile photo is still too large after compression. Please choose another image.");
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

function renderHubProfileUI(profile) {
  if (!profile) return;
  const displayName = (profile.display_name || "").trim() || "Anonymous";
  const bio = (profile.bio || "").trim() || "No bio yet.";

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
  if (activeChatMode !== "global") {
    startGlobalTagWatcher();
  }
  startFriendsOverviewLoop();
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
    const { data, error } = await supabase
      .from(USER_PROFILES_TABLE)
      .select("id, display_name, bio, avatar_url")
      .eq("id", cleanId)
      .maybeSingle();

    if (error || !data) return;

    const nextName = (data.display_name || "").trim();
    const nextAvatar = (data.avatar_url || "").trim();

    partnerProfile = {
      id: data.id,
      display_name: nextName || partnerProfile?.display_name || "Stranger",
      avatar_url: nextAvatar || partnerProfile?.avatar_url || null,
      bio: (data.bio || "").trim()
    };

    refreshPartnerMessageHeaders();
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

async function fetchGlobalSenderProfile(senderId) {
  const cleanId = String(senderId || "").trim();
  if (!cleanId || cleanId === currentProfile?.id) return;
  if (globalProfileFetchPending.has(cleanId) || globalProfileFetchAttempted.has(cleanId)) return;

  globalProfileFetchPending.add(cleanId);
  globalProfileFetchAttempted.add(cleanId);
  try {
    const { data, error } = await supabase
      .from(USER_PROFILES_TABLE)
      .select("id, display_name, avatar_url")
      .eq("id", cleanId)
      .maybeSingle();

    if (error || !data) return;

    globalProfileCache.set(cleanId, {
      display_name: (data.display_name || "").trim() || "Stranger",
      avatar_url: (data.avatar_url || "").trim() || null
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
}

function resolveMessageSenderInfo(message) {
  if (message?.isMine) {
    return {
      name: (currentProfile?.display_name || "").trim() || "You",
      avatarUrl: (currentProfile?.avatar_url || "").trim() || null
    };
  }

  const senderId = String(message?.sender_id || "").trim();
  const cachedGlobal = senderId ? globalProfileCache.get(senderId) : null;

  const msgName = (
    message?.sender_name ||
    message?.display_name ||
    message?.sender_profile?.display_name ||
    cachedGlobal?.display_name ||
    ""
  ).trim();
  const msgAvatar = (
    message?.sender_avatar ||
    message?.avatar_url ||
    message?.sender_profile?.avatar_url ||
    cachedGlobal?.avatar_url ||
    ""
  ).trim();

  if (activeChatMode === "global" && senderId && !msgAvatar && (!cachedGlobal || !cachedGlobal.avatar_url)) {
    fetchGlobalSenderProfile(senderId);
  }

  return {
    name: msgName || (activeChatMode === "global" ? "Stranger" : (partnerProfile?.display_name || "").trim() || "Stranger"),
    avatarUrl: msgAvatar || (activeChatMode === "global" ? null : (partnerProfile?.avatar_url || "").trim() || null)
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
  avatarFallback.textContent = "◈";

  renderAvatarElement(avatarImg, avatarFallback, avatarUrl);
  avatarWrap.append(avatarImg, avatarFallback);
  if (activeChatMode === "global" && !message?.isMine && message?.sender_id) {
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
  if (!resumeBtn) return;

  const hasActiveChat = Boolean(conversationId);
  resumeBtn.hidden = !hasActiveChat;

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
      setAuthStatus(`ID ${id} dipilih. Masukkan password lalu klik Login.`);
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
  if (modal) {
    modal.hidden = true;
  }

  if ($("loginIdForm")) $("loginIdForm").hidden = true;
  if ($("registerProfileForm")) $("registerProfileForm").hidden = true;
  $("showLoginTabBtn")?.classList.remove("is-active");
  $("showRegisterTabBtn")?.classList.remove("is-active");
  setAuthStatus("");
}

async function generateUniqueProfileId() {
  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = generateRandomProfileId(7);
    const { data, error } = await supabase
      .from(USER_PROFILES_TABLE)
      .select("id")
      .eq("id", candidate)
      .maybeSingle();

    if (error) {
      throw new Error(error.message || "Failed to check ID availability.");
    }
    if (!data) {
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

async function fetchProfileById(profileId) {
  const cleanId = normalizeProfileId(profileId);
  if (!ID_REGEX.test(cleanId)) {
    throw new Error("Format ID harus seperti str-k9m4x2 (huruf kecil & angka 6–10 karakter).");
  }

  const { data, error } = await supabase
    .from(USER_PROFILES_TABLE)
    .select("id, display_name, bio, avatar_url, password_hash, created_at, updated_at")
    .eq("id", cleanId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "Failed to load profile from database.");
  }

  if (!data) {
    throw new Error(`ID "${cleanId}" not found. Please sign up first.`);
  }

  return data;
}

async function enterHubWithProfile(profile, noticeText = "") {
  currentProfile = profile;
  setActiveProfileIdStorage(profile.id);
  rememberProfileId(profile.id);
  renderHubProfileUI(profile);
  updateActiveChatBannerUI();
  closeAuthModal();
  setHomeStatus(noticeText);
  showScreen("hubScreen");
}

async function loginWithProfileCredentials(rawId, rawPassword) {
  const cleanId = normalizeProfileId(rawId);
  const password = String(rawPassword || "");

  if (!cleanId) {
    setAuthStatus("Please enter your profile ID first.");
    return;
  }

  if (!password) {
    setAuthStatus("Masukkan password akunmu terlebih dahulu.");
    $("loginPasswordInput")?.focus();
    return;
  }

  if ($("loginSubmitBtn")) $("loginSubmitBtn").disabled = true;
  setAuthStatus("Checking ID and password...");

  try {
    await getAuthSession();
    const profile = await fetchProfileById(cleanId);

    if (!profile.password_hash) {
      if (password.length < MIN_PASSWORD_LENGTH) {
        throw new Error(`This legacy account has no password yet. Enter a new password (min ${MIN_PASSWORD_LENGTH} chars) to activate it.`);
      }

      const newHash = await hashPasswordForProfile(profile.id, password);
      const { data: updatedProfile, error: updateErr } = await supabase
        .from(USER_PROFILES_TABLE)
        .update({ password_hash: newHash })
        .eq("id", profile.id)
        .select("id, display_name, bio, avatar_url, password_hash, created_at, updated_at")
        .single();

      if (updateErr) {
        throw new Error(updateErr.message || "Failed to activate password for legacy account.");
      }

      if ($("loginPasswordInput")) $("loginPasswordInput").value = "";
      resetPasswordVisibilityToggle("toggleLoginPassBtn", "loginPasswordInput");
      await enterHubWithProfile(
        updatedProfile,
        "Legacy account password set. You can change it anytime in Settings."
      );
      return;
    }

    const inputHash = await hashPasswordForProfile(profile.id, password);
    if (inputHash !== profile.password_hash) {
      throw new Error("Incorrect ID or password.");
    }

    if ($("loginPasswordInput")) $("loginPasswordInput").value = "";
    resetPasswordVisibilityToggle("toggleLoginPassBtn", "loginPasswordInput");
    await enterHubWithProfile(profile);
  } catch (err) {
    setAuthStatus(err.message || "Log in failed.");
  } finally {
    if ($("loginSubmitBtn")) $("loginSubmitBtn").disabled = false;
  }
}

async function handleRegisterSubmit(event) {
  event.preventDefault();

  const generatedId = normalizeProfileId($("registerGeneratedId")?.textContent);
  const profileId = ID_REGEX.test(generatedId) ? generatedId : generateRandomProfileId(7);
  const rawName = String($("regDisplayNameInput")?.value || "").trim().slice(0, 30);
  const displayName = rawName || "Anonim";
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

    const { data, error } = await supabase
      .from(USER_PROFILES_TABLE)
      .insert({
        id: profileId,
        display_name: displayName,
        bio,
        avatar_url: avatarUrl,
        password_hash: passwordHash
      })
      .select("id, display_name, bio, avatar_url, password_hash, created_at, updated_at")
      .single();

    if (error) {
      throw new Error(error.message || "Failed to register profile.");
    }

    if ($("regDisplayNameInput")) $("regDisplayNameInput").value = "";
    if ($("regPasswordInput")) $("regPasswordInput").value = "";
    resetPasswordVisibilityToggle("toggleRegPassBtn", "regPasswordInput");
    if ($("regBioInput")) $("regBioInput").value = "";
    pendingRegisterAvatarDataUrl = null;
    if ($("regAvatarInput")) $("regAvatarInput").value = "";

    await enterHubWithProfile(data);
  } catch (err) {
    setAuthStatus(err.message || "Sign up failed.");
  } finally {
    if ($("registerSubmitBtn")) $("registerSubmitBtn").disabled = false;
  }
}

async function openEditProfileModal() {
  if (!currentProfile) return;

  let draftAvatar = currentProfile.avatar_url || null;
  const initialName = currentProfile.display_name || "";
  const initialBio = currentProfile.bio || "";

  const html = `
    <div class="edit-profile-modal-body">
      <div class="edit-avatar-hero">
        <div class="avatar-tap-wrap" id="modalAvatarTapWrap">
          <div class="avatar-preview-circle xlarge" id="modalAvatarWrap">
            <img id="modalAvatarImg" alt="Profile photo" hidden>
            <span id="modalAvatarFallback" class="avatar-fallback">◈</span>
          </div>
          <input
            type="file"
            id="modalAvatarInput"
            accept="image/jpeg,image/png,image/webp"
            hidden
          >
          <button id="modalPickAvatarBtn" class="avatar-badge-cam large-badge" type="button" aria-label="Change photo" title="Change photo" ${draftAvatar ? 'hidden' : ''}>
            <svg class="badge-svg-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
          </button>
          <button id="modalRemoveAvatarBtn" class="avatar-badge-remove" type="button" aria-label="Remove photo" title="Remove photo" $${draftAvatar ? '' : 'hidden'}>
            <svg class="badge-svg-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
          </button>
        </div>
        <p class="edit-avatar-hint">Tap photo to change</p>
      </div>

      <div class="field-label-row">
        <label class="auth-label" for="editDisplayNameInput">Display Name</label>
        <span id="editNameCounter" class="field-char-counter">${initialName.length}/30</span>
      </div>
      <input
        id="editDisplayNameInput"
        class="auth-input full-width"
        type="text"
        maxlength="30"
        value="${escapeHtmlAttr(initialName)}"
        placeholder="Optional, e.g. Alex"
      >

      <div class="field-label-row">
        <label class="auth-label" for="editBioInput">Bio</label>
        <span id="editBioCounter" class="field-char-counter">${initialBio.length}/140</span>
      </div>
      <textarea
        id="editBioInput"
        class="auth-textarea"
        rows="3"
        maxlength="140"
        placeholder="A short note about yourself..."
      >${escapeHtmlText(initialBio)}</textarea>

      <div id="editProfileError" class="status auth-status"></div>
    </div>
  `;

  if (modalResolver) {
    closeModal(null);
  }

  $("modalTitle").textContent = "Edit Profile";
  $("modalBody").innerHTML = html;
  $("modalActions").innerHTML = "";
  renderAvatarElement($("settingsStripAvatarImg"), $("settingsStripAvatarFallback"), currentProfile.avatar_url);
  $("settingsCopyIdBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(currentProfile.id);
      if ($("settingsStatusText")) $("settingsStatusText").textContent = "ID copied to clipboard.";
    } catch {
      if ($("settingsStatusText")) $("settingsStatusText").textContent = `Your ID: ${currentProfile.id}`;
    }
  });

  renderAvatarElement($("modalAvatarImg"), $("modalAvatarFallback"), draftAvatar);

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "modal-action-btn";
  cancelBtn.textContent = "Cancel";
  cancelBtn.addEventListener("click", () => closeModal(null));

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "modal-action-btn primary";
  saveBtn.textContent = "Save Changes";

  $("modalActions").append(cancelBtn, saveBtn);

  const fileInput = $("modalAvatarInput");
  const pickBtn = $("modalPickAvatarBtn");
  const removeBtn = $("modalRemoveAvatarBtn");
  const errEl = $("editProfileError");

  $("editDisplayNameInput")?.addEventListener("input", (e) => {
    if ($("editNameCounter")) $("editNameCounter").textContent = `${e.target.value.length}/30`;
  });
  $("editBioInput")?.addEventListener("input", (e) => {
    if ($("editBioCounter")) $("editBioCounter").textContent = `${e.target.value.length}/140`;
  });

  $("modalAvatarWrap")?.addEventListener("click", () => fileInput?.click());
  pickBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    fileInput?.click();
  });

  removeBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    draftAvatar = null;
    renderAvatarElement($("modalAvatarImg"), $("modalAvatarFallback"), null);
    removeBtn.hidden = true;
    if (pickBtn) pickBtn.hidden = false;
  });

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
        if (removeBtn) removeBtn.hidden = false;
        if (pickBtn) pickBtn.hidden = true;
      }
    } catch (err) {
      if (errEl) errEl.textContent = err.message || "Failed to process photo.";
    }
  });

  saveBtn.addEventListener("click", async () => {
    const rawNextName = String($("editDisplayNameInput")?.value || "").trim().slice(0, 30);
    const nextName = rawNextName || "Anonymous";
    const nextBio = String($("editBioInput")?.value || "").trim().slice(0, 140);

    saveBtn.disabled = true;
    if (errEl) errEl.textContent = "Saving changes...";

    try {
      await getAuthSession();

      const updatePayload = {
        display_name: nextName,
        bio: nextBio,
        avatar_url: draftAvatar || null
      };

      const { data, error } = await supabase
        .from(USER_PROFILES_TABLE)
        .update(updatePayload)
        .eq("id", currentProfile.id)
        .select("id, display_name, bio, avatar_url, password_hash, created_at, updated_at")
        .single();

      if (error) {
        throw new Error(error.message || "Failed to update profile.");
      }

      currentProfile = data;
      renderHubProfileUI(currentProfile);
      refreshMyMessageHeaders();
      broadcastMyProfile({ requestReply: false });
      closeModal(data);
    } catch (err) {
      if (errEl) errEl.textContent = err.message || "Failed to save profile.";
      saveBtn.disabled = false;
    }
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
      return '<p class="blocked-empty-text">No blocked users yet.</p>';
    }
    return blocked.map((u) => `
      <div class="blocked-user-row" data-blocked-id="${escapeHtmlAttr(u.id)}">
        <div class="blocked-user-meta">
          <strong>${escapeHtmlText(u.name || "Stranger")}</strong>
          <code>${escapeHtmlText(u.id)}</code>
        </div>
        <button type="button" class="unblock-user-btn" data-unblock-id="${escapeHtmlAttr(u.id)}">Unblock</button>
      </div>
    `).join("");
  };

  const renderSubHeader = (title) => `
    <div class="settings-subpage-nav">
      <button id="settingsBackBtn" type="button" class="settings-back-btn icon-only-btn" aria-label="Back to settings" title="Back">←</button>
      <span class="settings-subpage-label">${escapeHtmlText(title)}</span>
    </div>
  `;

  const renderMainHtml = () => `
    <div class="settings-modal-body">
      <div class="settings-profile-strip">
        <div class="avatar-preview-circle small">
          <img id="settingsStripAvatarImg" alt="Profile photo" hidden>
          <span id="settingsStripAvatarFallback" class="avatar-fallback">◈</span>
        </div>
        <div class="settings-strip-meta">
          <strong>${escapeHtmlText(currentProfile.id)}</strong>
          <span class="settings-id-badge">ID STRANGER</span>
        </div>
        <button id="settingsCopyIdBtn" class="auth-secondary-btn icon-only-btn" type="button" aria-label="Copy ID" title="Copy ID"><svg class="btn-svg-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>
      </div>

      <p class="settings-group-title">ACCOUNT &amp; EXPERIENCE</p>
      <div class="settings-group-card">
        <button type="button" class="settings-group-row" data-settings-nav="account">
          <span>Account &amp; Password</span>
          <span class="settings-row-chevron">›</span>
        </button>

        <button type="button" class="settings-group-row" data-settings-nav="blocked">
          <span>Blocked Users</span>
          <span class="settings-row-chevron">›</span>
        </button>
      </div>

      <p class="settings-group-title">HELP &amp; INFORMATION</p>
      <div class="settings-group-card">
        <button type="button" class="settings-group-row" data-settings-nav="help">
          <span>Help Center</span>
          <span class="settings-row-chevron">›</span>
        </button>
        <button type="button" class="settings-group-row" data-settings-nav="about">
          <span>About STRANGER</span>
          <span class="settings-row-chevron">›</span>
        </button>
        <button type="button" class="settings-group-row" data-settings-nav="privacy">
          <span>Privacy Policy</span>
          <span class="settings-row-chevron">›</span>
        </button>
        <button type="button" class="settings-group-row" data-settings-nav="rules">
          <span>Terms of Use</span>
          <span class="settings-row-chevron">›</span>
        </button>
      </div>

      <div id="settingsStatusText" class="status auth-status"></div>

      <div class="settings-group-card">
        <button id="settingsLogoutBtn" class="settings-group-row settings-logout-row" type="button">
          <span>Log Out / Switch ID</span>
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
          <label class="auth-label" for="settingsCurrentPasswordInput">Current Password</label>
          <input
            id="settingsCurrentPasswordInput"
            class="auth-input full-width"
            type="password"
            maxlength="64"
            placeholder="Enter current password"
          >
        ` : ""}
        <label class="auth-label" for="settingsNewPasswordInput">${hasExistingPassword ? "New Password" : "Set Password"} (min 6 chars)</label>
        <input
          id="settingsNewPasswordInput"
          class="auth-input full-width"
          type="password"
          maxlength="64"
          placeholder="Minimum 6 characters"
        >
        <button id="settingsSavePasswordBtn" class="auth-primary-btn full-width" type="button">
          Save Password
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
      ? `
        <p class="legal-meta">FAQ &amp; SUPPORT · STRANGER</p>
        <h3>How do Random IDs work?</h3>
        <p>Your account uses a unique Random ID (str-xxxxxx) and password—no email or phone number required. Save your ID to sign in from any device.</p>
        <h3>1-on-1, Global &amp; Friend Chat</h3>
        <p>STRANGER CHAT pairs you randomly for anonymous text chat. STRANGER CHAT GLOBAL is a 24/7 shared room. When two users follow each other (mutual), Friend Chat unlocks with photos, videos, voice notes, and 24-hour Stories.</p>
        <h3>Privacy, Blocking &amp; Reporting</h3>
        <p>Phone numbers, emails, and links are blocked across all rooms. You can unfollow, clear your chat view, report, or block users anytime from the chat menu or Settings → Blocked Users.</p>

      `
      : (legalPages[pageKey] || "");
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
    currentView = view;
    const titlesMap = {
      main: "Settings",
      account: "Account",
      keyboard: "Keyboard Settings",
      blocked: "Blocked Users",
      help: "Help Center",
      about: "About STRANGER",
      privacy: "Privacy Policy",
      rules: "Terms of Use"
    };
    $("modalTitle").textContent = titlesMap[view] || "Settings";

    if (view === "main") {
      $("modalBody").innerHTML = renderMainHtml();
      renderAvatarElement($("settingsStripAvatarImg"), $("settingsStripAvatarFallback"), currentProfile.avatar_url);

      $("settingsCopyIdBtn")?.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(currentProfile.id);
          if ($("settingsStatusText")) $("settingsStatusText").textContent = "ID copied to clipboard.";
        } catch {
          if ($("settingsStatusText")) $("settingsStatusText").textContent = `Your ID: ${currentProfile.id}`;
        }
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
          if (statusEl) statusEl.textContent = "Please enter your current password first.";
          $("settingsCurrentPasswordInput")?.focus();
          return;
        }

        savePassBtn.disabled = true;
        if (statusEl) statusEl.textContent = "Saving password...";

        try {
          await getAuthSession();
          if (Boolean(currentProfile.password_hash)) {
            const currentHash = await hashPasswordForProfile(currentProfile.id, currentPassInput);
            if (currentHash !== currentProfile.password_hash) {
              throw new Error("Current password is incorrect.");
            }
          }
          const newHash = await hashPasswordForProfile(currentProfile.id, newPassInput);
          const { data, error } = await supabase
            .from(USER_PROFILES_TABLE)
            .update({ password_hash: newHash })
            .eq("id", currentProfile.id)
            .select("id, display_name, bio, avatar_url, password_hash, created_at, updated_at")
            .single();

          if (error) throw new Error(error.message || "Failed to update password.");
          currentProfile = data;
          if ($("settingsCurrentPasswordInput")) $("settingsCurrentPasswordInput").value = "";
          if ($("settingsNewPasswordInput")) $("settingsNewPasswordInput").value = "";
          if (statusEl) statusEl.textContent = "Password updated successfully.";
        } catch (err) {
          if (statusEl) statusEl.textContent = err.message || "Failed to update password.";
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
        if (statusEl) statusEl.textContent = "Default Keyboard selected.";
      });
      strangerKbBtn?.addEventListener("click", () => {
        draftKeyboardMode = "stranger";
        setKeyboardPreference("stranger");
        syncKb();
        if (statusEl) statusEl.textContent = "STRANGER Keyboard selected.";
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
        if (statusEl) statusEl.textContent = "User unblocked.";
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
  closeBtn.textContent = "Close";
  closeBtn.addEventListener("click", () => closeModal(null));
  $("modalActions").appendChild(closeBtn);

  renderView(currentView);
  $("appModal").hidden = false;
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
  if (searching) {
    cancelRequested = true;
    setSearchingUI(false);
  }
  currentProfile = null;
  resetPartnerProfileState();
  setActiveProfileIdStorage(null);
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

  if (!savedActiveId) {
    showScreen("authScreen");
    return;
  }

  try {
    await getAuthSession();
    const profile = await fetchProfileById(savedActiveId);
    currentProfile = profile;
    renderHubProfileUI(profile);
    updateActiveChatBannerUI();
    showScreen("hubScreen");
  } catch {
    setActiveProfileIdStorage(null);
    closeAuthModal();
    showScreen("authScreen");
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

const MAX_VIDEO_BYTES = 15 * 1024 * 1024;
const MAX_VIDEO_SECONDS = 60;
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm"];

// VOICE NOTE STATE
const MAX_VOICE_BYTES = 5 * 1024 * 1024;
const MAX_VOICE_SECONDS = 60;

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
  const raw = String(text || "").trim();
  if (!raw) return null;
  if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(raw)) {
    return "Email addresses are not allowed in chat.";
  }
  if (/(https?:\/\/|www\.|t\.me\/|wa\.me\/|bit\.ly\/|instagram\.com\/|tiktok\.com\/|youtu\.be\/|youtube\.com\/)/i.test(raw) ||
      /\b[a-z0-9-]+\.(com|net|org|id|co\.id|io|me|ly|gg|xyz|tv|app|info|biz|site|online|link|tk|ml)\b/i.test(raw)) {
    return "Links and URLs are not allowed in chat.";
  }
  const digitRuns = raw.match(/(?:\+?\d[\s().-]*){8,}/g);
  if (digitRuns && digitRuns.some((seg) => seg.replace(/\D/g, "").length >= 8)) {
    return "Phone numbers are not allowed in chat.";
  }
  return null;
}

function getReplyDisplayText(reply) {
  if (!reply) return "";
  if (reply.message_type === "photo") {
    return reply.content ? `Photo · ${reply.content}` : "Photo";
  }
  if (reply.message_type === "video") {
    return reply.content ? `Video · ${reply.content}` : "Video";
  }
  if (reply.message_type === "voice") {
    const parsed = parseVoiceContent(reply.content);
    return parsed.duration > 0
      ? `Voice note · ${formatVoiceDuration(parsed.duration)}`
      : "Voice note";
  }
  const sr = parseStoryReplyPayload(reply.content);
  if (sr) {
    return sr.text ? `Story reply: ${sr.text}` : "Story reply";
  }
  return reply.content || "Message";
}

function syncSendButtonMode() {
  const inputEl = $("messageInput");
  const sendBtn = $("sendBtn");
  const chatInputEl = $("chatInputBox") || document.querySelector(".chat-input");
  if (!inputEl || !sendBtn || !chatInputEl) return;

  const isFriend = activeChatMode === "friend";
  const hasDraft =
    inputEl.value.trim().length > 0 ||
    (isFriend && (Boolean(selectedPhoto) || Boolean(selectedVideo)));
  const showMic = isFriend && !hasDraft;

  chatInputEl.classList.toggle("has-draft", hasDraft);
  sendBtn.classList.toggle("is-mic", showMic);
  sendBtn.setAttribute(
    "aria-label",
    showMic ? "Record voice note" : "Send message"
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
    arrow.textContent = isOpen ? "⌄" : "›";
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
  if (activeChatMode !== "friend") return;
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
    setChatNotice("Failed to start voice recorder.", 4000);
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
    if (voiceSeconds >= MAX_VOICE_SECONDS) {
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
    reader.onerror = () => reject(new Error("Failed to read audio file."));
    reader.readAsDataURL(blob);
  });
}

async function sendGlobalVoiceNote(blob, durationSeconds) {
  if (!blob || sendingVoice || activeChatMode !== "global" || !currentProfile) return;
  if (blob.size > 1.5 * 1024 * 1024) {
    setChatNotice("Global Chat voice note limit is 1.5 MB.", 4000);
    return;
  }

  sendingVoice = true;
  setChatNotice("Sending voice note...");

  const msgId = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : ("gv-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));
  const rawAvatar = (currentProfile.avatar_url || "").trim();
  const senderName = (currentProfile.display_name || "").trim() || "Anonymous";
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
    if (!sentViaDb && globalDbAvailable !== false) {
      const { error } = await supabase
        .from(GLOBAL_MESSAGES_TABLE)
        .insert({
          id: msgId,
          sender_id: currentProfile.id,
          sender_name: senderName,
          sender_avatar: rawAvatar || null,
          message_type: "voice",
          content: contentPayload,
          created_at: createdAt
        });
      if (!error) {
        sentViaDb = true;
        globalDbAvailable = true;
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
      throw new Error("Voice note is too large for live broadcast without DB.");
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
    setChatNotice(err.message || "Failed to send voice note.", 4000);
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

  if (!blob || sendingVoice || !conversationId) return;

  if (blob.size > MAX_VOICE_BYTES) {
    setChatNotice("Voice note size limit is 5 MB.", 4000);
    return;
  }

  sendingVoice = true;
  setChatNotice("Sending voice note...");

  const currentConversation = conversationId;
  const currentToken = token;
  const replyTarget = replyingTo;

  const ext = blob.type.includes("mp4") || blob.type.includes("m4a")
    ? "m4a"
    : blob.type.includes("ogg")
    ? "ogg"
    : "webm";

  const file = new File([blob], `voice-${Date.now()}.${ext}`, {
    type: blob.type || "audio/webm"
  });

  try {
    const authSession = await getAuthSession();

    const form = new FormData();
    form.append("token", currentToken);
    form.append("conversationId", currentConversation);
    form.append("durationSeconds", String(durationSeconds));
    form.append("file", file, file.name);

    const response = await fetch(
      `${SUPABASE_URL}/functions/v1/send-voice`,
      {
        method: "POST",
        headers: {
          "apikey": SUPABASE_ANON_KEY,
          "Authorization": `Bearer ${authSession.access_token}`
        },
        body: form
      }
    );

    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error("Invalid server response.");
    }

    if (!response.ok || result.success === false) {
      throw new Error(
        result.error || result.message || "Failed to send voice note."
      );
    }

    if (!result.message) {
      throw new Error("Server did not return voice note data.");
    }

    if (conversationId !== currentConversation) {
      return;
    }

    addMessage({
      ...result.message,
      message_type: result.message.message_type || "voice",
      content: result.message.content || `${result.audioUrl}|${durationSeconds}`,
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

    cancelReply();
    clearChatNotice();
  } catch (error) {
    setChatNotice("Failed to send voice note: " + error.message, 4500);
  } finally {
    sendingVoice = false;
    syncSendButtonMode();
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
  const matchSec = rawContent.match(/(\d+(?:\.\d+)?)\s*s\b/i);
  const parsedDuration =
    typeof parsed?.duration === "number" && Number.isFinite(parsed.duration) && parsed.duration > 0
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
  badgeLabel.textContent = "VOICE";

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
      throw new Error(result.message || "Unable to load voice note.");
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
    timeLabel.textContent = "Loading...";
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
      timeLabel.textContent = "Load failed";
      setChatNotice(
        "Unable to play voice note: " + (error.message || "An error occurred."),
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
    timeLabel.textContent = "Load failed";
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
  return activeChatMode === "global" || activeChatMode === "friend" || Boolean(conversationId);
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
    const secs = Math.max(0, Math.floor((Date.now() - searchStartedAt) / 1000));
    if ($("searchElapsedText")) {
      $("searchElapsedText").textContent = `${secs}d`;
    }
  };

  if ($("searchTipText")) {
    $("searchTipText").textContent = BOREDOM_SEARCH_TIPS[0];
  }
  updateElapsed();

  searchElapsedInterval = setInterval(updateElapsed, 1000);
  searchTipInterval = setInterval(() => {
    tipIndex = (tipIndex + 1) % BOREDOM_SEARCH_TIPS.length;
    if ($("searchTipText") && searching) {
      $("searchTipText").textContent = BOREDOM_SEARCH_TIPS[tipIndex];
    }
  }, 3600);
}

function setSearchingUI(active) {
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

const legalPages = {
  privacy: `
    <p class="legal-meta">
      STRANGER · Updated December 8, 2026
    </p>

    <h3>1. Zero-Email Identity</h3>
    <p>
      STRANGER lets you sign up and connect using a generated Random ID
      (str-xxxxxx) and password—no email address or phone number is collected.
    </p>

    <h3>2. Profile &amp; Social Data</h3>
    <p>
      To support Friend Chat and mutual connections, STRANGER stores your chosen
      display name, profile photo, bio, follow relationships, and 24-hour Stories.
    </p>

    <h3>3. Chats, Media &amp; Expiry</h3>
    <p>
      1-on-1 Stranger Chat and Global Chat are text-only. Mutual followers in
      Friend Chat can share text, photos, videos, and voice notes. Stories
      automatically expire after 24 hours.
    </p>

    <h3>4. Contact &amp; Link Protection</h3>
    <p>
      To protect user privacy and prevent spam, sharing phone numbers, email
      addresses, and external links is blocked across all chat rooms and Stories.
    </p>

    <h3>5. Security &amp; User Control</h3>
    <p>
      You can delete messages, clear your own chat history without affecting the
      other person, unfollow, block, or report users at any time.
    </p>
  `,

  rules: `
    <p class="legal-meta">
      STRANGER · Terms of Use
    </p>

    <p>
      By using STRANGER, you agree to keep conversations respectful, safe, and
      responsible across all rooms.
    </p>

    <h3>1. Respect Everyone</h3>
    <p>
      Harassment, hate speech, threats, bullying, or impersonation are strictly
      prohibited.
    </p>

    <h3>2. No Scams or Spam</h3>
    <p>
      Do not use STRANGER for fraud, extortion, solicitation, or repetitive spam.
    </p>

    <h3>3. No Personal Contact Info or Links</h3>
    <p>
      Sharing phone numbers, email addresses, or external URLs is not allowed in
      Stranger Chat, Global Chat, Friend Chat, or Stories.
    </p>

    <h3>4. Mutual Consent for Friend Chat</h3>
    <p>
      Direct messaging with media (photos, videos, voice notes) and Stories is
      reserved for mutual followers. Respect boundaries and unfollow or block if
      needed.
    </p>

    <h3>5. Reporting &amp; Enforcement</h3>
    <p>
      Use the Report or Block tools if someone violates these rules. Accounts
      that abuse the platform may be restricted or removed.
    </p>
  `,

  about: `
    <p class="legal-meta">
      STRANGER · Meet as Strangers, Stay as Friends
    </p>

    <h3>Start Anonymous. Connect Real.</h3>
    <p>
      STRANGER begins with spontaneous, anonymous conversations—either 1-on-1
      random chat or the 24/7 Global room—without requiring your email or phone
      number.
    </p>

    <h3>From Strangers to Friends</h3>
    <p>
      When a conversation clicks, follow each other. Once you mutually follow,
      you unlock Friend Chat with photos, videos, voice notes, and 24-hour
      Stories.
    </p>

    <h3>Built for Privacy</h3>
    <p>
      Your Random ID keeps you in control. Block, unfollow, or clear your chat
      history anytime.
    </p>

    <p class="legal-brand">
      MEET AS STRANGERS · STAY AS FRIENDS
    </p>
  `
};

// =========================
// CUSTOM MODAL SYSTEM
// =========================

function closeModal(value = null) {
  $("appModal").hidden = true;

  if (modalResolver) {
    const resolve = modalResolver;
    modalResolver = null;
    resolve(value);
  }
}

function showModal(title, content, actions = []) {
  if (modalResolver) {
    closeModal(null);
  }

  $("modalTitle").textContent = title;
  $("modalBody").innerHTML = content;
  $("modalActions").innerHTML = "";

  for (const action of actions) {
    const button = document.createElement("button");

    button.type = "button";
    button.className =
      "modal-action-btn " + (action.className || "");

    button.textContent = action.label;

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
  const titles = {
    privacy: "Privacy Policy",
    rules: "Terms of Use",
    about: "About STRANGER",
    help: "Help Center"
  };

  if (page === "help") {
    showModal(
      titles.help,
      `
        <p class="legal-meta">FAQ &amp; SUPPORT · STRANGER</p>
        <h3>How do Random IDs work?</h3>
        <p>Your account is tied to a unique ID (str-xxxxxx) and password—no email or phone number needed. Save your ID to sign in from any device.</p>
        <h3>1-on-1 vs Global Chat</h3>
        <p>STRANGER CHAT pairs you randomly with one person. STRANGER CHAT GLOBAL is a 24/7 room where anyone can join, chat, react, and leave anytime.</p>
        <h3>Blocking &amp; Reporting</h3>
        <p>You can report abusive users in 1-on-1 chat or manage blocked users anytime in Settings → Blocked Users.</p>
        <h3>Keyboard</h3>
        <p>Switch between Default Keyboard and STRANGER Keyboard anytime in Settings.</p>
        <p class="legal-brand">STRANGER</p>
      `,
      [{ label: "Close", value: true, className: "primary" }]
    );
    return;
  }

  if (!legalPages[page]) return;

  showModal(
    titles[page],
    legalPages[page],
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

function showScreen(name) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  $(name).classList.add("active");

  if (name === "hubScreen") {
    updateActiveChatBannerUI();
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// =========================
// TYPING INDICATOR
// =========================

async function sendTypingBroadcast(isTyping) {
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

function showRemoteTyping(isTyping) {
  clearTimeout(remoteTypingTimer);

  if (!isTyping) {
    $("typingIndicator").hidden = true;
    return;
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
  if (!conversationId) return;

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
    throw new Error("Failed to create anonymous identity.");
  }

  return authData.session;
}

async function callFunction(name, body) {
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
    throw new Error(`Invalid server response from ${name}.`);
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
    throw new Error("Please select a photo first.");
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Photo format must be JPG, PNG, or WebP.");
  }

  if (file.size > 20 * 1024 * 1024) {
    throw new Error("Original photo size must be 20 MB or less.");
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
      throw new Error("Failed to process photo.");
    }

    context.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        result => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error("Failed to process photo."));
          }
        },
        file.type,
        file.type === "image/png" ? undefined : 0.86
      );
    });

    if (blob.size > 8 * 1024 * 1024) {
      throw new Error(
        "Processed photo is still over 8 MB. Please choose a smaller photo."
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
      error.message || "Failed to process photo. Try another one."
    );

  } finally {
    if (bitmap) bitmap.close();
  }
}

function clearSelectedPhoto() {
  selectedPhoto = null;

  $("photoInput").value = "";
  $("photoPreview").hidden = true;
  $("photoFileName").textContent = "Photo selected";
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

async function sendPhoto() {
  if (!selectedPhoto || sendingPhoto || sendingVideo || sending || !conversationId) {
    return;
  }

  sendingPhoto = true;

  $("sendBtn").disabled = true;
  setChatNotice("Sending photo...");

  const currentConversation = conversationId;
  const currentToken = token;
  const photoToSend = selectedPhoto;
  const replyTarget = replyingTo;

  try {
    const authSession = await getAuthSession();

    const form = new FormData();

    form.append("token", currentToken);
    form.append("conversationId", currentConversation);
    form.append("file", photoToSend, photoToSend.name);

    const response = await fetch(
      `${SUPABASE_URL}/functions/v1/send-photo`,
      {
        method: "POST",
        headers: {
          "apikey": SUPABASE_ANON_KEY,
          "Authorization": `Bearer ${authSession.access_token}`
        },
        body: form
      }
    );

    let result;

    try {
      result = await response.json();
    } catch {
      throw new Error("Invalid server response.");
    }

    if (!response.ok || result.success === false) {
      throw new Error(
        result.error || result.message || "Failed to send photo."
      );
    }

    if (!result.message) {
      throw new Error("Server did not return photo data.");
    }

    if (conversationId !== currentConversation) {
      return;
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

    closeAttachMenu();
    setEmojiPanel(false);
    closeStrangerKeyboard();

    clearSelectedPhoto();
    cancelReply();

    clearChatNotice();

  } catch (error) {
    setChatNotice("Failed to send photo: " + error.message, 4500);

  } finally {
    sendingPhoto = false;
    $("sendBtn").disabled = false;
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
  video.playsInline = true;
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
      reject(new Error("Failed to read video duration."));
    }, 8000);

    videoEl.onloadedmetadata = () => {
      clearTimeout(timer);
      const duration = videoEl.duration;
      cleanup();

      if (!Number.isFinite(duration) || duration <= 0) {
        reject(new Error("Invalid or unreadable video duration."));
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
    throw new Error("Please select a video first.");
  }

  if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
    throw new Error("Video format must be MP4 or WebM.");
  }

  if (file.size <= 0 || file.size > MAX_VIDEO_BYTES) {
    throw new Error("Video size must be 15 MB or less.");
  }

  const duration = await getVideoDuration(file);
  if (duration > MAX_VIDEO_SECONDS) {
    throw new Error("Video duration must be 60 seconds or less.");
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
  $("videoFileName").textContent = "Video dipilih";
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

  setChatNotice("Memeriksa video...");

  try {
    const processed = await processVideo(file);
    selectedVideo = processed.file;
    selectedVideoDuration = processed.durationSeconds;

    $("videoFileName").textContent =
      `${selectedVideo.name} (${selectedVideoDuration}d)`;
    $("videoPreview").hidden = false;

    setChatNotice("Video siap dikirim.", 3000);
  } catch (error) {
    clearSelectedVideo();
    setChatNotice(error.message, 4000);
  } finally {
    syncSendButtonMode();
  }
}

async function sendVideo() {
  if (
    !selectedVideo ||
    sendingVideo ||
    sendingPhoto ||
    sending ||
    !conversationId
  ) {
    return;
  }

  sendingVideo = true;
  $("sendBtn").disabled = true;
  setChatNotice("Mengirim video...");

  const currentConversation = conversationId;
  const currentToken = token;
  const videoToSend = selectedVideo;
  const durationToSend = selectedVideoDuration;
  const replyTarget = replyingTo;

  try {
    const authSession = await getAuthSession();

    const form = new FormData();
    form.append("token", currentToken);
    form.append("conversationId", currentConversation);
    form.append("file", videoToSend, videoToSend.name);
    if (durationToSend) {
      form.append("durationSeconds", String(durationToSend));
    }

    const response = await fetch(
      `${SUPABASE_URL}/functions/v1/send-video`,
      {
        method: "POST",
        headers: {
          "apikey": SUPABASE_ANON_KEY,
          "Authorization": `Bearer ${authSession.access_token}`
        },
        body: form
      }
    );

    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error("Invalid server response.");
    }

    if (!response.ok || result.success === false) {
      throw new Error(
        result.error || result.message || "Failed to send video."
      );
    }

    if (!result.message) {
      throw new Error("Server did not return video data.");
    }

    if (conversationId !== currentConversation) {
      return;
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

    closeAttachMenu();
    setEmojiPanel(false);
    closeStrangerKeyboard();
    clearSelectedVideo();
    cancelReply();
    clearChatNotice();
  } catch (error) {
    setChatNotice("Failed to send video: " + error.message, 4500);
  } finally {
    sendingVideo = false;
    $("sendBtn").disabled = false;
    syncSendButtonMode();
  }
}

function extractInlineMediaDataUrl(content, prefix, jsonKey) {
  if (typeof content !== "string") return "";
  if (content.startsWith(prefix)) return content;
  if (content.startsWith("{")) {
    try {
      const parsed = JSON.parse(content);
      if (parsed && typeof parsed[jsonKey] === "string" && parsed[jsonKey].startsWith(prefix)) {
        return parsed[jsonKey];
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
  viewBox.textContent = "Opening video...";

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
        throw new Error(result.message || "Unable to load video.");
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
    videoEl.loop = true;
    videoEl.playsInline = true;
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
      errDiv.textContent = "Failed to play video.";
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
      "Unable to open video: " + (error.message || "An error occurred."),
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
  arrow.textContent = "›";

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

  view.textContent = "Opening photo...";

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
          result.message || "Unable to open photo."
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
      errEl.textContent = "Failed to load photo.";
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
      title.textContent = "Photo";
    }

    setChatNotice(
      "Unable to open photo: " + (error.message || "An error occurred."),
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
    throw new Error("Session token is not available yet.");
  }

  cancelPromise = (async () => {
    const result = await callFunction(
      "cancel-search",
      { token }
    );

    if (result.matched && result.conversationId) {
      cancelRequested = false;
      updatePartnerProfileFromPayload(result);
      await openChat(result.conversationId);
      return;
    }

    setSearchingUI(false);

    setHomeStatus(
      result.cancelled
        ? "Search canceled."
        : "No active search queue."
    );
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

  setSearchStatusText("Membatalkan pencarian...");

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
    setHomeStatus("Cancel failed: " + error.message);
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

    setSearchStatusText("Looking for someone...");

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
      updatePartnerProfileFromPayload(result);
      await openChat(result.conversationId);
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
          setHomeStatus("Search canceled.");
        }
      } catch (cancelError) {
        setSearchingUI(false);
        setHomeStatus("Cancel failed: " + cancelError.message);
      }

      return;
    }

    setSearchingUI(false);

    setHomeStatus("Error: " + error.message);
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
        updatePartnerProfileFromPayload(result);
        await openChat(result.conversationId);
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
    isMine: Boolean(message.isMine)
  };

  $("replyPreview").hidden = false;

  $("replySender").textContent = message.isMine
    ? "Replying to your message"
    : "Replying to message";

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

function removeMessageElementFromDom(messageId) {
  const item = document.querySelector(`[data-message-id="${messageId}"]`);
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

async function deleteMessageFromChat(message, action) {
  const isFriend = activeChatMode === "friend";
  if (!message || !message.id) return;
  if (!isFriend && (!conversationId || !token)) return;
  if (isFriend && !activeFriendChat?.conversationId) return;

  const confirmMessage = action === "everyone"
    ? "Delete this message for everyone? This cannot be undone."
    : "Delete this message from your view only?";

  const confirmed = await showConfirmation(
    "Delete Message",
    confirmMessage,
    action === "everyone" ? "Delete for Everyone" : "Delete"
  );

  if (!confirmed) return;

  if (isFriend) {
    const convId = activeFriendChat.conversationId;
    setChatNotice("Deleting message...", 0);
    try {
      if (action === "everyone" && message.isMine) {
        try {
          await callFriendsApi("delete_message", {
            conversationId: convId,
            messageId: message.id
          });
        } catch (err) {
          console.warn("Server delete_message skipped:", err.message);
        }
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
      setChatNotice(error.message || "Failed to delete message.", 4000);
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
        result.message || "Failed to delete message."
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
    setChatNotice(error.message || "Failed to delete message.", 4000);
  }
}

function addMessage(message) {
  if (!message || !message.id) return;

  if (knownMessages.has(message.id)) return;

  knownMessages.add(message.id);
  messageCache.set(message.id, message);

  const messagesEl = $("messages");
  const shouldAutoScroll = Boolean(message.isMine) || isNearBottom(messagesEl);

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
  hideButton.textContent = "Delete for me";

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
    deleteEveryoneButton.textContent = "Delete for everyone";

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
    deleteOption,
    deleteSubmenu
  );

  if (message.reply) {
    const quote = document.createElement("div");
    quote.className = "message-reply";

    const replyContent = getReplyDisplayText(message.reply);

    quote.textContent =
      (message.reply.isMine ? "You: " : "Them: ") +
      replyContent;

    quote.addEventListener("click", () => {
      const original = document.querySelector(
        `[data-message-id="${message.reply.id}"]`
      );

      if (original) {
        original.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });

        original.classList.add("message-highlight");

        setTimeout(() => {
          original.classList.remove("message-highlight");
        }, 1200);
      }
    });

    item.appendChild(quote);
  }

  const toggleItemContextMenu = () => {
    closeAllMessageMenus(item);

    const isOpen = contextMenu.style.display !== "none";

    contextMenu.style.display = isOpen ? "none" : "flex";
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
    title.textContent = "Photo";

    const arrow = document.createElement("span");
    arrow.className = "photo-message-arrow";
    arrow.textContent = "›";

    const view = document.createElement("div");
    view.className = "photo-view";

    header.addEventListener("click", () => {
      if (typeof openReceivedPhoto === "function") {
        openReceivedPhoto(message, card, header);
      }
    });

    header.append(icon, title, arrow);
    topRow.append(header, createMediaMoreButton(toggleItemContextMenu));
    card.append(topRow, view);
    item.appendChild(card);

    messageTarget = card;

  } else if (message.message_type === "video") {
    const videoCard = renderVideoMessageCard(message, toggleItemContextMenu);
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
      lbl.textContent = "Replied to story";
      previewCard.appendChild(lbl);

      if (storyReply.storyType === "text") {
        const box = document.createElement("div");
        box.className = "story-reply-thumb-text";
        box.style.backgroundColor = storyReply.storyBg || "#0f172a";
        box.textContent = storyReply.storyContent || "Story";
        previewCard.appendChild(box);
      } else if (storyReply.storyType === "photo" && storyReply.storyContent) {
        const thumb = document.createElement("img");
        thumb.className = "story-reply-thumb-img";
        thumb.src = storyReply.storyContent;
        thumb.alt = "Story photo";
        previewCard.appendChild(thumb);
      } else if (storyReply.storyType === "video") {
        const vBadge = document.createElement("div");
        vBadge.className = "story-reply-thumb-video";
        vBadge.textContent = "▶ Video";
        previewCard.appendChild(vBadge);
      }

      if (storyReply.storyCaption) {
        const cap = document.createElement("span");
        cap.className = "story-reply-thumb-cap";
        cap.textContent = storyReply.storyCaption;
        previewCard.appendChild(cap);
      }

      item.appendChild(previewCard);
    }

    const content = document.createElement("div");
    content.className = "message-content";
    content.textContent = storyReply ? (storyReply.text || "") : message.content;

    item.appendChild(content);

    messageTarget = content;
  }

  const time = document.createElement("div");
  time.className = "message-time";
  time.textContent = formatMessageTime(message.created_at);

  item.appendChild(time);
  item.appendChild(contextMenu);

  if (messageTarget) {
    messageTarget.addEventListener("click", event => {
      if (
        event.target.closest(
          "button, img, video, audio, input[type='range'], .voice-play-btn, .voice-scrubber"
        )
      ) {
        return;
      }

      event.stopPropagation();
      toggleItemContextMenu();
    });
  }

  contextMenu.addEventListener("click", event => {
    event.stopPropagation();
  });

  document.addEventListener("click", event => {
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

  messagesEl.appendChild(item);

  const picker = document.createElement("div");
  picker.className = "message-reaction-picker";
  picker.style.display = "none";

  REACTION_EMOJIS.forEach(emoji => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = emoji;

    button.addEventListener("click", event => {
      event.stopPropagation();

      setMessageReaction(message.id, emoji);
      picker.style.display = "none";
    });

    picker.appendChild(button);
  });

  item._reactionPicker = picker;
  item.appendChild(picker);

  if (shouldAutoScroll) {
    scrollToBottom(messagesEl, true);
  }

  loadMessageReactions(message.id);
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
      result.message || result.error || "Failed to load messages."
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

    setHomeStatus("Your partner ended the conversation.");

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

  for (const message of result.messages || []) {
    if (!knownMessages.has(message.id)) {
      hasChanges = true;
      addMessage(message);
    }
  }

  if (hasChanges || forceReactions || (result.messages && result.messages.length > 0)) {
    await refreshAllMessageReactions({ force: forceReactions });
  }
}

async function loadMessageReactions(messageId) {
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
  const action = previous?.myReaction === emoji ? "remove" : "set";
  const nextEmoji = action === "set" ? emoji : null;

  if (activeChatMode === "friend") {
    if (!currentProfile?.id || !activeFriendChat?.conversationId) return;
    applyGlobalReactionUpdate(messageId, currentProfile.id, nextEmoji);
    hideReactionPickers();
    callFriendsApi("react_message", {
      conversationId: activeFriendChat.conversationId,
      messageId,
      reaction: nextEmoji
    }).catch((err) => console.warn("Server react_message skipped:", err.message));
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

function hideReactionPickers() {
  document.querySelectorAll(
    ".message-reaction-picker"
  ).forEach(picker => {
    picker.style.display = "none";
  });
}

function showReactionPicker(messageElement) {
  hideReactionPickers();

  const picker = messageElement._reactionPicker;

  if (!picker) return;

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

  let top = messageRect.bottom + 8;

  if (top + pickerRect.height > window.innerHeight - 8) {
    top = messageRect.top - pickerRect.height - 8;
  }

  top = Math.max(
    8,
    Math.min(top, window.innerHeight - pickerRect.height - 8)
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
      closeAllMessageMenus();
      showReactionPicker(messageElement);
    }

    reactionPressTimer = null;
    reactionPressTarget = null;

  }, 550);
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
    closeAllMessageMenus();
    showReactionPicker(messageElement);
  });

  messages.addEventListener("click", event => {
    if (!event.target.closest(".message")) {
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
        $("chatStatus").textContent = "Connected";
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

function configureChatHeaderUI(mode, customTitle = "", customAvatarUrl = null) {
  const isGlobal = mode === "global";
  const isFriend = mode === "friend";
  const chatScreenEl = $("chatScreen");
  if (chatScreenEl) {
    chatScreenEl.classList.toggle("is-friend-chat", isFriend);
  }
  const hdrImg = $("chatHeaderAvatarImg");
  const hdrFallback = $("chatHeaderAvatarFallback");
  const hdrSvg = $("chatHeaderLogoSvg");
  const hdrWrap = $("chatHeaderAvatarWrap");
  if (hdrImg && hdrSvg) {
    if (isFriend) {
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
          hdrFallback.textContent = (customTitle || "F").trim().charAt(0).toUpperCase() || "◈";
          hdrFallback.hidden = false;
          hdrFallback.style.display = "grid";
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
    $("chatBrandTitle").textContent = isFriend
      ? (customTitle || "Friend")
      : isGlobal
      ? "STRANGER GLOBAL"
      : "STRANGER";
  }
  if ($("chatBrandSubtitle")) {
    $("chatBrandSubtitle").textContent = isFriend
      ? "Friend Direct Message"
      : isGlobal
      ? "Shared room for all users"
      : "Anonymous chat";
  }
  if ($("chatIntroText")) {
    $("chatIntroText").textContent = isFriend
      ? "FRIEND DIRECT MESSAGE"
      : isGlobal
      ? "GLOBAL CHAT ROOM · JOIN & LEAVE ANYTIME"
      : "ANONYMOUS CONVERSATION";
  }
  const actionsMenu = $("chatActionsMenu") || document.querySelector(".chat-actions");
  if (actionsMenu) {
    actionsMenu.hidden = isGlobal;
  }
  if ($("attachBtn")) {
    $("attachBtn").hidden = !isFriend;
  }
  if (!isFriend) {
    if (typeof clearSelectedPhoto === "function") clearSelectedPhoto();
    if (typeof clearSelectedVideo === "function") clearSelectedVideo();
    if (typeof closeAttachMenu === "function") closeAttachMenu();
    if (typeof stopVoiceRecording === "function" && isRecordingVoice) stopVoiceRecording("cancel");
  }
  if ($("addFriendChatBtn")) $("addFriendChatBtn").hidden = isFriend || isGlobal;
  if ($("unfriendChatBtn")) $("unfriendChatBtn").hidden = !isFriend;
  if ($("clearFriendChatBtn")) $("clearFriendChatBtn").hidden = !isFriend;
  if ($("blockFriendChatBtn")) $("blockFriendChatBtn").hidden = !isFriend;
  if ($("nextBtn")) $("nextBtn").hidden = isFriend;
  if ($("endBtn")) $("endBtn").hidden = isFriend;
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
  for (const r of rows) {
    const msgMs = Date.parse(r.created_at || "") || 0;
    if (msgMs > lastSeenMs && isMessageTaggingMe(r, myMsgIds)) {
      tagCount += 1;
    }
  }

  updateGlobalTagBadgeUI(tagCount);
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
  for (const row of rows) {
    if (row.sender_id && isUserBlocked(row.sender_id)) continue;
    if (row.sender_id === currentProfile?.id && row.id) {
      recordMyGlobalMessageId(row.id);
    }
    if (row.sender_id && (row.sender_name || row.sender_avatar)) {
      const existing = globalProfileCache.get(row.sender_id);
      globalProfileCache.set(row.sender_id, {
        display_name: (row.sender_name || "").trim() || existing?.display_name || "Stranger",
        avatar_url: (row.sender_avatar || "").trim() || existing?.avatar_url || null
      });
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
    if (globalReactionsByMsg.has(row.id)) {
      const entry = globalReactionsByMsg.get(row.id);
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
      $("chatStatus").textContent = `Connected · ${onlineCount} online`;
    })
    .on("broadcast", { event: "global_message" }, ({ payload }) => {
      if (activeChatMode !== "global" || !payload || !payload.id) return;
      if (payload.sender_id && isUserBlocked(payload.sender_id)) return;
      if (payload.sender_id && (payload.sender_name || payload.sender_avatar)) {
        const existing = globalProfileCache.get(payload.sender_id);
        globalProfileCache.set(payload.sender_id, {
          display_name: (payload.sender_name || "").trim() || existing?.display_name || "Stranger",
          avatar_url: (payload.sender_avatar || "").trim() || existing?.avatar_url || null
        });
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
    });

  if (globalDbAvailable) {
    ch = ch.on(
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
      $("chatStatus").textContent = "Connected · 1 online";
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
      $("chatStatus").textContent = "Reconnecting...";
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

async function openGlobalChat() {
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
  $("chatStatus").textContent = "Connecting...";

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
  const senderName = (currentProfile.display_name || "").trim() || "Anonim";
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
    } else if (globalDbAvailable !== false) {
      const { error } = await supabase
        .from(GLOBAL_MESSAGES_TABLE)
        .insert({
          id: msgId,
          sender_id: currentProfile.id,
          sender_name: senderName,
          sender_avatar: rawAvatar || null,
          message_type: "text",
          content,
          reply_to_id: replyTarget ? replyTarget.id : null,
          created_at: createdAt
        });
      if (!error) {
        sentViaDb = true;
        globalDbAvailable = true;
      } else {
        console.warn("Simpan pesan global ke DB gagal:", error.message);
        setChatNotice("Failed to save to Global DB: " + error.message, 4500);
      }
    }

    if (!sentViaRealtime && !sentViaDb && pendingGlobalBroadcasts.length === 0) {
      subscribeGlobalChannel();
      throw new Error("Global Chat is reconnecting. Please try sending again.");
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
    setChatNotice(error.message || "Failed to send message.", 3500);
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
    throw new Error("Please sign in first.");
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
  const safeServerTs = Number.isFinite(parsedServer) ? parsedServer : 0;
  const buffer = isOwnMessage ? 5000 : 1000;
  const targetTs = Math.max(Date.now(), safeServerTs) + buffer;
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
  if (lastSender && currentProfile?.id && lastSender === currentProfile.id) {
    return false;
  }
  const msgTime = Date.parse(rawTs);
  if (!Number.isFinite(msgTime)) return false;
  const readMap = getFriendLastReadMap();
  const lastRead = Number(readMap[friendObj.conversationId]) || 0;
  return msgTime > lastRead;
}

function countUnreadFriends() {
  return (friendsOverviewCache?.friends || []).filter(isFriendUnread).length;
}

function updateFriendsBadgeUI() {
  const badge = $("friendsNotifBadge");
  const reqCount = (friendsOverviewCache?.incomingRequests || []).length;
  if (badge) {
    if (reqCount > 0) {
      badge.textContent = reqCount > 99 ? "99+" : String(reqCount);
      badge.hidden = false;
    } else {
      badge.textContent = "0";
      badge.hidden = true;
    }
  }
  const unreadDot = $("friendsUnreadDot");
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
}

async function refreshFriendsOverview() {
  if (!currentProfile?.id) return null;
  try {
    const res = await callFriendsApi("list_overview");
    if (res?.success) {
      friendsOverviewCache = {
        friends: Array.isArray(res.friends) ? res.friends : [],
        incomingRequests: Array.isArray(res.incomingRequests) ? res.incomingRequests : [],
        outgoingIds: Array.isArray(res.outgoingIds) ? res.outgoingIds : []
      };
      if (res.myStats && currentProfile) {
        currentProfile.followers_count = Number(res.myStats.followers_count) || 0;
        currentProfile.following_count = Number(res.myStats.following_count) || 0;
        currentProfile.likes_count = Number(res.myStats.likes_count) || 0;
        if ($("hubFollowersCount")) $("hubFollowersCount").textContent = String(currentProfile.followers_count);
        if ($("hubFollowingCount")) $("hubFollowingCount").textContent = String(currentProfile.following_count);
        if ($("hubLikesCount")) $("hubLikesCount").textContent = String(currentProfile.likes_count);
      }
      updateFriendsBadgeUI();
      return friendsOverviewCache;
    }
  } catch (err) {
    console.warn("Friends overview failed:", err.message);
  }
  return null;
}

function startFriendsOverviewLoop() {
  if (friendsOverviewTimer) clearInterval(friendsOverviewTimer);
  refreshFriendsOverview();
  friendsOverviewTimer = setInterval(() => {
    if (currentProfile?.id && activeChatMode !== "friend" && !document.hidden) {
      refreshFriendsOverview();
    }
  }, 15000);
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

async function openUserMiniProfile(targetId, fallbackName = "Stranger", fallbackAvatar = null) {
  const cleanId = String(targetId || "").trim();
  if (!cleanId || cleanId === currentProfile?.id) return;

  let prof = {
    id: cleanId,
    display_name: fallbackName,
    avatar_url: fallbackAvatar,
    bio: "",
    followers_count: 0,
    following_count: 0,
    likes_count: 0
  };
  try {
    const { data, error } = await supabase
      .from(USER_PROFILES_TABLE)
      .select("id, display_name, bio, avatar_url, followers_count, following_count, likes_count")
      .eq("id", cleanId)
      .maybeSingle();
    if (!error && data) {
      prof = { ...prof, ...data };
    } else if (error) {
      const { data: basic } = await supabase
        .from(USER_PROFILES_TABLE)
        .select("id, display_name, bio, avatar_url")
        .eq("id", cleanId)
        .maybeSingle();
      if (basic) prof = { ...prof, ...basic };
    }
  } catch {}

  let existingFriend = (friendsOverviewCache.friends || []).find((f) => f.id === cleanId);
  let isFollowingTarget = Boolean(existingFriend) || (friendsOverviewCache.outgoingIds || []).includes(cleanId);
  const followsMe = Boolean(existingFriend) || (friendsOverviewCache.incomingRequests || []).some((r) => r.senderId === cleanId);
  const blocked = isUserBlocked(cleanId);
  let followersVal = Number(prof.followers_count) || 0;
  const followingVal = Number(prof.following_count) || 0;
  const likesVal = Number(prof.likes_count) || 0;

  const relLabel = existingFriend
    ? "Mutual Friends"
    : followsMe
    ? "Follows you"
    : isFollowingTarget
    ? "Following"
    : "";

  const html = `
    <div class="mini-profile-sheet">
      <div class="mini-profile-card">
        <div class="mini-profile-top">
          <div class="avatar-preview-circle large">
            <img id="miniProfAvatarImg" alt="Profile photo" hidden>
            <span id="miniProfAvatarFallback" class="avatar-fallback">◈</span>
          </div>
          <div class="mini-profile-ident">
            <h3>${escapeHtmlText((prof.display_name || "").trim() || "Stranger")}</h3>
            <span class="mini-profile-id-pill">${escapeHtmlText(cleanId)}</span>
            <span id="miniProfRelBadge" class="mini-profile-rel-badge"${relLabel ? "" : " hidden"}>${escapeHtmlText(relLabel)}</span>
          </div>
        </div>
        <div class="mini-profile-stats-row">
          <div class="mini-profile-stat">
            <strong id="miniProfFollowersVal">${followersVal}</strong>
            <span>Followers</span>
          </div>
          <div class="mini-profile-stat">
            <strong id="miniProfFollowingVal">${followingVal}</strong>
            <span>Following</span>
          </div>
          <div class="mini-profile-stat">
            <strong>${likesVal}</strong>
            <span>Likes</span>
          </div>
        </div>
        <div class="mini-profile-bio-box">
          <span class="mini-profile-bio-label">BIO</span>
          <p class="mini-profile-bio">${escapeHtmlText((prof.bio || "").trim() || "No bio yet.")}</p>
        </div>
      </div>
      <div id="miniProfStatus" class="status auth-status"></div>
    </div>
  `;

  if (modalResolver) closeModal(null);
  $("modalTitle").textContent = "Profile";
  $("modalBody").innerHTML = html;
  $("modalActions").innerHTML = "";
  renderAvatarElement($("miniProfAvatarImg"), $("miniProfAvatarFallback"), prof.avatar_url);

  const blockBtn = document.createElement("button");
  blockBtn.type = "button";
  blockBtn.className = "modal-action-btn block-anim-btn" + (blocked ? " is-blocked" : "");
  blockBtn.textContent = blocked ? "Unblock" : "Block";
  blockBtn.addEventListener("click", () => {
    blockBtn.classList.remove("is-pulsing");
    void blockBtn.offsetWidth;
    blockBtn.classList.add("is-pulsing");
    setTimeout(() => blockBtn.classList.remove("is-pulsing"), 280);

    if (isUserBlocked(cleanId)) {
      unblockUser(cleanId);
      blockBtn.classList.remove("is-blocked");
      blockBtn.textContent = "Block";
      if ($("miniProfStatus")) $("miniProfStatus").textContent = "User unblocked.";
    } else {
      blockUser(cleanId, prof.display_name);
      blockBtn.classList.add("is-blocked");
      blockBtn.textContent = "Unblock";
      if ($("miniProfStatus")) $("miniProfStatus").textContent = "User blocked.";
    }
  });

  const followBtn = document.createElement("button");
  followBtn.type = "button";

  const msgBtn = document.createElement("button");
  msgBtn.type = "button";
  msgBtn.className = "modal-action-btn primary";
  msgBtn.textContent = "Message";
  msgBtn.hidden = !existingFriend;
  msgBtn.addEventListener("click", () => {
    if (existingFriend) {
      closeModal(null);
      openFriendChat(existingFriend);
    }
  });

  const syncMiniFollowUI = () => {
    const badgeEl = $("miniProfRelBadge");
    if (existingFriend) {
      followBtn.className = "modal-action-btn is-following";
      followBtn.textContent = "Unfollow";
      msgBtn.hidden = false;
      if (badgeEl) {
        badgeEl.textContent = "Mutual Friends";
        badgeEl.hidden = false;
      }
    } else if (isFollowingTarget) {
      followBtn.className = "modal-action-btn is-following";
      followBtn.textContent = "Unfollow";
      msgBtn.hidden = true;
      if (badgeEl) {
        badgeEl.textContent = "Following";
        badgeEl.hidden = false;
      }
    } else {
      followBtn.className = "modal-action-btn primary";
      followBtn.textContent = followsMe ? "Follow Back" : "Follow";
      msgBtn.hidden = true;
      if (badgeEl) {
        badgeEl.textContent = followsMe ? "Follows you" : "";
        badgeEl.hidden = !followsMe;
      }
    }
  };

  syncMiniFollowUI();

  followBtn.addEventListener("click", async () => {
    followBtn.disabled = true;
    const wasFollowing = isFollowingTarget;
    followBtn.textContent = wasFollowing ? "Unfollowing..." : "Following...";
    try {
      const res = await callFriendsApi(wasFollowing ? "unfollow" : "follow", { targetId: cleanId });
      await refreshFriendsOverview();
      existingFriend = (friendsOverviewCache.friends || []).find((f) => f.id === cleanId);
      isFollowingTarget = !wasFollowing;
      if (typeof res?.targetFollowersCount === "number") {
        followersVal = res.targetFollowersCount;
      } else {
        followersVal = Math.max(0, followersVal + (wasFollowing ? -1 : 1));
      }
      if ($("miniProfFollowersVal")) $("miniProfFollowersVal").textContent = String(followersVal);
      if (typeof res?.myFollowingCount === "number" && currentProfile) {
        currentProfile.following_count = res.myFollowingCount;
        if ($("hubFollowingCount")) $("hubFollowingCount").textContent = String(res.myFollowingCount);
      }
      syncMiniFollowUI();
      if ($("miniProfStatus")) {
        $("miniProfStatus").textContent = wasFollowing
          ? "Unfollowed."
          : (existingFriend || res?.isMutual)
          ? "Mutual follow! You are now friends."
          : "Followed!";
      }
    } catch (err) {
      syncMiniFollowUI();
      if ($("miniProfStatus")) $("miniProfStatus").textContent = err.message || "Action failed.";
    } finally {
      followBtn.disabled = false;
    }
  });

  $("modalActions").append(blockBtn, followBtn, msgBtn);
  $("appModal").hidden = false;
}

let activeFriendsScreenTab = "chats";

function renderFriendsScreenList() {
  const listContainer = $("friendsScreenList");
  const chatsTabBtn = $("friendsTabChatsBtn");
  const reqsTabBtn = $("friendsTabRequestsBtn");
  const titleEl = $("friendsScreenTitle");
  if (!listContainer) return;

  const friends = friendsOverviewCache.friends || [];
  const reqs = friendsOverviewCache.incomingRequests || [];

  if (chatsTabBtn) {
    chatsTabBtn.textContent = `Chats (${friends.length})`;
    chatsTabBtn.classList.toggle("is-active", activeFriendsScreenTab === "chats");
  }
  if (reqsTabBtn) {
    reqsTabBtn.textContent = `Followers (${reqs.length})`;
    reqsTabBtn.classList.toggle("is-active", activeFriendsScreenTab === "requests");
  }
  if (titleEl) {
    titleEl.textContent = activeFriendsScreenTab === "requests" ? "Follow Back" : "Friend Chat";
  }

  if (activeFriendsScreenTab === "chats") {
    if (friends.length === 0) {
      listContainer.innerHTML = '<div class="friends-empty-state">No mutual friends yet. Follow someone in Global Chat or 1-on-1 chat and have them follow you back.</div>';
      return;
    }

    listContainer.innerHTML = '<div class="friends-list-stack">' + friends.map((f, idx) => {
      const unread = isFriendUnread(f);
      return `
      <button type="button" class="friend-list-row${unread ? " is-unread" : ""}" data-open-friend="${idx}">
        <div class="avatar-preview-circle small">
          <img id="friendRowImg_${idx}" alt="Friend photo" hidden>
          <span id="friendRowFb_${idx}" class="avatar-fallback">◈</span>
        </div>
        <div class="friend-row-meta">
          <strong>${escapeHtmlText((f.profile?.display_name || "").trim() || "Stranger")}</strong>
          <small>${escapeHtmlText((() => {
            const clearedAt = getFriendClearedAt(f.conversationId);
            const msgTs = Date.parse(f.lastMessageAt || 0);
            if (clearedAt && Number.isFinite(msgTs) && msgTs <= clearedAt) return "Tap to start chatting";
            const sr = parseStoryReplyPayload(f.lastMessage);
            return sr ? ("Replied to story: " + (sr.text || "")) : (f.lastMessage || "Tap to start chatting");
          })())}</small>
        </div>
        ${unread ? '<span class="friend-row-unread-dot" aria-label="Unread message"></span>' : ""}
        <span class="settings-row-chevron">›</span>
      </button>
    `;
    }).join("") + "</div>";

    friends.forEach((f, idx) => {
      renderAvatarElement($(`friendRowImg_${idx}`), $(`friendRowFb_${idx}`), f.profile?.avatar_url);
    });

    listContainer.querySelectorAll("[data-open-friend]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-open-friend"));
        const friend = friends[idx];
        if (friend) openFriendChat(friend);
      });
    });
  } else {
    if (reqs.length === 0) {
      listContainer.innerHTML = '<div class="friends-empty-state">No new followers to follow back.</div>';
      return;
    }

    listContainer.innerHTML = '<div class="friends-list-stack">' + reqs.map((r, idx) => `
      <div class="friend-list-row">
        <div class="avatar-preview-circle small">
          <img id="reqRowImg_${idx}" alt="Requester photo" hidden>
          <span id="reqRowFb_${idx}" class="avatar-fallback">◈</span>
        </div>
        <div class="friend-row-meta">
          <strong>${escapeHtmlText((r.profile?.display_name || "").trim() || "Stranger")}</strong>
          <small>${escapeHtmlText(r.senderId)}</small>
        </div>
        <div class="friend-req-actions">
          <button type="button" class="friend-accept-btn" data-req-accept="${escapeHtmlAttr(r.id)}">Follow Back</button>
          <button type="button" class="friend-decline-btn" data-req-reject="${escapeHtmlAttr(r.id)}">Remove</button>
        </div>
      </div>
    `).join("") + "</div>";

    reqs.forEach((r, idx) => {
      renderAvatarElement($(`reqRowImg_${idx}`), $(`reqRowFb_${idx}`), r.profile?.avatar_url);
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
  showScreen("friendsScreen");
  renderStoriesTray();
  const listContainer = $("friendsScreenList");
  if (listContainer && (friendsOverviewCache.friends || []).length === 0 && (friendsOverviewCache.incomingRequests || []).length === 0) {
    listContainer.innerHTML = '<div class="friends-empty-state">Loading...</div>';
  } else {
    renderFriendsScreenList();
  }
  await Promise.all([refreshFriendsOverview(), refreshFriendStories()]);
  renderStoriesTray();
  renderFriendsScreenList();
}

const friendChatMemoryCache = new Map();

function renderFriendMessagesBatch(rows, convId) {
  if (!Array.isArray(rows) || !convId) return;
  const hiddenSet = getFriendHiddenMessagesSet();
  const clearedAt = getFriendClearedAt(convId);
  for (const row of rows) {
    if (hiddenSet.has(row.id)) continue;
    const rowTs = Date.parse(row.created_at || 0);
    if (clearedAt && Number.isFinite(rowTs) && rowTs <= clearedAt) continue;
    let replyObj = null;
    if (row.reply_to_id) {
      const target = messageCache.get(row.reply_to_id);
      if (target) {
        replyObj = {
          id: target.id,
          content: target.content,
          message_type: target.message_type || "text",
          isMine: target.sender_id === currentProfile.id || Boolean(target.isMine)
        };
      }
    }
    addMessage({
      ...row,
      reply: replyObj,
      message_type: row.message_type || "text",
      isMine: row.sender_id === currentProfile.id
    });
    if (row.reactions && typeof row.reactions === "object") {
      const counts = {};
      for (const r of Object.values(row.reactions)) {
        if (r) counts[r] = (counts[r] || 0) + 1;
      }
      const myReaction = currentProfile?.id ? (row.reactions[currentProfile.id] || null) : null;
      messageReactionCache.set(row.id, { counts, myReaction });
      renderMessageReactions(row.id);
    }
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
      renderFriendMessagesBatch(res.messages, convId);
      const serverIds = new Set(res.messages.map((r) => r.id));
      for (const existingId of Array.from(knownMessages)) {
        if (!serverIds.has(existingId)) {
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
  Promise.all([disconnectGlobalChatChannel(), disconnectFriendChatChannel()]).catch(() => {});

  activeChatMode = "friend";
  activeFriendChat = friendObj;
  markFriendConversationRead(friendObj.conversationId, friendObj.lastMessageAt || null, false);
  partnerProfile = friendObj.profile || { id: friendObj.id, display_name: "Friend", avatar_url: null };
  configureChatHeaderUI("friend", partnerProfile.display_name || "Friend", partnerProfile.avatar_url || null);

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
  $("chatStatus").textContent = "Direct Message";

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
      const otherOnline = Object.keys(state).some((k) => k !== currentProfile.id);
      $("chatStatus").textContent = otherOnline ? "Online" : "Direct Message";
    })
    .on("broadcast", { event: "friend_message" }, ({ payload }) => {
      if (activeChatMode !== "friend" || !payload?.id) return;
      addMessage({
        ...payload,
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
    .subscribe(async (status) => {
      if (activeChatMode !== "friend") return;
      if (status === "SUBSCRIBED") {
        friendRealtimeReady = true;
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
  }, 7000);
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

    addMessage({
      ...msgObj,
      reply: replyTarget
        ? {
            id: replyTarget.id,
            content: replyTarget.content,
            message_type: replyTarget.message_type,
            isMine: replyTarget.isMine
          }
        : null,
      isMine: true
    });

    if (friendChannel && friendRealtimeReady) {
      await friendChannel.send({
        type: "broadcast",
        event: "friend_message",
        payload: msgObj
      });
    }
    markFriendConversationRead(activeFriendChat.conversationId, msgObj.created_at, true);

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
    setChatNotice(err.message || "Failed to send message.", 3500);
  } finally {
    sending = false;
    $("sendBtn").disabled = false;
  }
}

async function sendFriendVoiceNote(blob, durationSeconds) {
  if (!blob || sendingVoice || activeChatMode !== "friend" || !activeFriendChat?.conversationId) return;
  if (blob.size > 1.5 * 1024 * 1024) {
    setChatNotice("Friend Chat voice note limit is 1.5 MB.", 4000);
    return;
  }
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
    addMessage({ ...msgObj, isMine: true });
    if (friendChannel && friendRealtimeReady) {
      await friendChannel.send({
        type: "broadcast",
        event: "friend_message",
        payload: msgObj
      });
    }
    markFriendConversationRead(activeFriendChat.conversationId, msgObj.created_at, true);
    clearChatNotice();
  } catch (err) {
    setChatNotice(err.message || "Failed to send voice note.", 4000);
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
    markFriendConversationRead(convId, msgObj.created_at, true);
    closeAttachMenu();
    setEmojiPanel(false);
    closeStrangerKeyboard();
    clearSelectedPhoto();
    cancelReply();
    clearChatNotice();
  } catch (err) {
    setChatNotice(err.message || "Failed to send photo.", 4500);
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
  if (selectedVideo.size > 3.5 * 1024 * 1024) {
    setChatNotice("Friend Chat video limit is 3.5 MB.", 4000);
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
    const videoData = await blobToDataUrl(videoToSend);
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
    markFriendConversationRead(convId, msgObj.created_at, true);
    closeAttachMenu();
    setEmojiPanel(false);
    closeStrangerKeyboard();
    clearSelectedVideo();
    cancelReply();
    clearChatNotice();
  } catch (err) {
    setChatNotice(err.message || "Failed to send video.", 4500);
  } finally {
    sendingVideo = false;
    $("sendBtn").disabled = false;
    syncSendButtonMode();
  }
}

async function openChat(id) {
  if (!id) return;

  await disconnectGlobalChatChannel();
  await disconnectFriendChatChannel();
  activeFriendChat = null;
  activeChatMode = "random";
  configureChatHeaderUI("random");

  const isReopeningSameChat =
    conversationId === id && messageCache.size > 0;

  stopActiveAudioPlayback();
  stopVoiceRecording("cancel");
  resetTypingState();
  clearAllPhotoCountdowns();
  realtimeReady = false;

  setSearchingUI(false);
  conversationId = id;
  updateActiveChatBannerUI();

  if (!isReopeningSameChat) {
    resetPartnerProfileState();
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

  $("chatStatus").textContent = "Connecting...";

  subscribeRealtime();

  try {
    await loadMessages({ forceReactions: true });

  } catch (error) {
    setChatNotice("Failed to load messages: " + error.message, 4500);
  }

  if (conversationId !== id) return;

  startMessagePolling();
}

async function handleChatBackToHub() {
  const wasGlobal = activeChatMode === "global";
  const wasFriend = activeChatMode === "friend";
  await disconnectGlobalChatChannel();
  await disconnectFriendChatChannel();
  activeFriendChat = null;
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

  if (wasFriend) {
    knownMessages.clear();
    messageCache.clear();
    messageReactionCache.clear();
    $("messages").innerHTML = "";
    openFriendsScreen("chats");
    return;
  }

  if (wasGlobal) {
    markGlobalChatSeenNow();
    knownMessages.clear();
    messageCache.clear();
    messageReactionCache.clear();
    $("messages").innerHTML = "";
    startGlobalTagWatcher();
    setHomeStatus(
      conversationId
        ? "Random chat is still active. Tap Resume Active Chat to return."
        : "You left Stranger Global Chat."
    );
  } else {
    setHomeStatus(
      conversationId
        ? "Conversation is still active. Tap Resume Active Chat to return."
        : ""
    );
  }

  showScreen("hubScreen");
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
      throw new Error("Server did not return the message.");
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
  if (!conversationId || reporting) return;

  closeChatActionsMenu();

  const currentConversation = conversationId;

  const reasons = [
    "Pelecehan",
    "Penipuan",
    "Spam",
    "Ancaman",
    "Inappropriate messages",
    "Lainnya"
  ];

  const buttons = reasons.map((reason, index) => ({
    label: `${index + 1}. ${reason}`,
    value: index,
    className: "report-choice"
  }));

  buttons.push({
    label: "Cancel",
    value: null
  });

  const selected = await showModal(
    "Report User",
    "<p>Select the reason that best describes the issue.</p>",
    buttons
  );

  if (selected === null) return;

  const reason = reasons[selected];

  const confirmed = await showConfirmation(
    "Konfirmasi Laporan",
    `Submit report for "${reason}"?`,
    "Submit Report"
  );

  if (!confirmed) return;

  reporting = true;
  $("reportBtn").disabled = true;
  setChatNotice("Mengirim laporan...");

  try {
    await callFunction(
      "report-user",
      {
        token,
        conversationId: currentConversation,
        reason
      }
    );

    if (conversationId !== currentConversation) return;

    setChatNotice(
      "Report submitted. Thank you for helping keep STRANGER safe.",
      3500
    );

    closeChatActionsMenu();

    await showModal(
      "Laporan Terkirim",
      "<p>Terima kasih telah membantu menjaga keamanan STRANGER.</p>",
      [
        {
          label: "Close",
          value: true,
          className: "primary"
        }
      ]
    );

  } catch (error) {
    if (conversationId !== currentConversation) return;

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

    conversationId = null;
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

    showScreen("hubScreen");

    cancelRequested = false;
    searchReady = true;
    searchRequestPromise = null;

    setSearchingUI(true);
    setSearchStatusText("Mencari orang baru...");

    searchRequestPromise = callFunction(
      "next-partner",
      {
        token,
        profileId: currentProfile?.id || null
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
      updatePartnerProfileFromPayload(result);
      await openChat(result.conversationId);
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
          setHomeStatus("Search canceled.");
        }
      } catch (cancelError) {
        setSearchingUI(false);
        setHomeStatus("Cancel failed: " + cancelError.message);
      }

      return;
    }

    setSearchingUI(false);

    setHomeStatus("Failed to find a partner: " + error.message);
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
    "Akhiri"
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

    conversationId = null;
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

    setSearchingUI(false);

    showScreen("hubScreen");

    setHomeStatus("Conversation ended.");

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
    setAuthStatus(err.message || "Failed to process photo.");
  }
});

$("registerProfileForm")?.addEventListener("submit", handleRegisterSubmit);

$("openEditProfileBtn")?.addEventListener("click", openEditProfileModal);
$("openSettingsBtn")?.addEventListener("click", () => openSettingsModal("main"));

$("copyProfileIdBtn")?.addEventListener("click", async () => {
  if (!currentProfile?.id) return;
  try {
    await navigator.clipboard?.writeText(currentProfile.id);
    setHomeStatus(`ID ${currentProfile.id} copied.`);
  } catch {
    setHomeStatus(`Your ID: ${currentProfile.id}`);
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

$("friendsHubBtn")?.addEventListener(
  "click",
  () => openFriendsScreen("chats")
);

$("friendRequestsHubBtn")?.addEventListener(
  "click",
  () => openFriendsScreen("requests")
);

$("friendsBackToHubBtn")?.addEventListener(
  "click",
  () => {
    refreshFriendsOverview();
    showScreen("hubScreen");
  }
);

document.querySelectorAll("[data-friends-screen-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFriendsScreenTab = btn.getAttribute("data-friends-screen-tab") === "requests" ? "requests" : "chats";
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
      (res?.isMutual || res?.status === "accepted") ? "Mutual follow! You are now friends." : "Followed!",
      3000
    );
    refreshFriendsOverview();
  } catch (err) {
    setChatNotice(err.message || "Failed to follow user.", 3500);
  }
});

$("clearFriendChatBtn")?.addEventListener("click", async () => {
  closeChatActionsMenu();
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
      { label: "Unfollow", value: true, className: "danger" }
    ]
  );
  if (!confirmed) return;
  try {
    await callFriendsApi("unfollow", { targetId: activeFriendChat.id });
    await refreshFriendsOverview();
    handleChatBackToHub();
  } catch (err) {
    setChatNotice(err.message || "Failed to unfollow.", 3500);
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

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      for (const reg of registrations) {
        await reg.unregister();
      }
      if ("caches" in window) {
        const cacheKeys = await caches.keys();
        await Promise.all(cacheKeys.map((key) => caches.delete(key)));
      }
    } catch (err) {
      console.warn("Failed to clear old service worker:", err);
    }
  });
}


function parseStoryReplyPayload(raw) {
  if (typeof raw !== "string" || !raw.startsWith("{")) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.__storyReply === true) return parsed;
  } catch {}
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
  if (!currentProfile?.id) throw new Error("Please sign in first.");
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
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ago`;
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
          <span id="myStoryTrayFb" class="avatar-fallback">◈</span>
        </div>
        <span id="myStoryAddBadge" class="story-add-badge" role="button" aria-label="Add story" title="Add story">+</span>
      </div>
      <span class="story-tray-label">Your Story</span>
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
            <span id="storyTrayFb_${idx}" class="avatar-fallback">◈</span>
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

  const html = `
    <div class="story-composer-sheet">
      <div class="story-mode-pills">
        <button type="button" class="story-mode-pill is-active" data-story-mode="text">Text</button>
        <button type="button" class="story-mode-pill" data-story-mode="photo">Photo</button>
        <button type="button" class="story-mode-pill" data-story-mode="video">Video</button>
      </div>

      <div id="storyTextPanel">
        <div id="storyTextStage" class="story-text-stage" style="background:${activeBg}">
          <textarea id="storyTextInput" class="story-text-input" maxlength="280" placeholder="Write a story..."></textarea>
        </div>
        <div class="story-color-row" style="margin-top:10px">
          ${STORY_BG_PRESETS.map((c, i) => `<button type="button" class="story-color-swatch${i === 0 ? " is-active" : ""}" data-story-bg="${c}" style="background:${c}" aria-label="Color ${i + 1}"></button>`).join("")}
        </div>
      </div>

      <div id="storyMediaPanel" hidden>
        <div class="story-media-picker-box">
          <input id="storyMediaFileInput" type="file" accept="image/*" hidden>
          <img id="storyPhotoPreview" class="story-media-preview" alt="Story preview" hidden>
          <video id="storyVideoPreview" class="story-media-preview" controls playsinline muted hidden></video>
          <button id="storyPickMediaBtn" class="modal-action-btn" type="button" style="flex:none">Choose Photo</button>
          <small id="storyMediaHint" style="color:#64748b;font-size:11px">Visible to mutual friends for 24 hours.</small>
        </div>
        <input id="storyMediaCaption" class="story-caption-input" type="text" maxlength="160" placeholder="Add a caption (optional)..." style="margin-top:8px">
      </div>

      <div id="storyComposerStatus" class="status auth-status"></div>
    </div>
  `;

  if (modalResolver) closeModal(null);
  $("modalTitle").textContent = "Add Story";
  $("modalBody").innerHTML = html;
  $("modalActions").innerHTML = "";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "modal-action-btn";
  cancelBtn.textContent = "Cancel";
  cancelBtn.addEventListener("click", () => closeModal(null));

  const postBtn = document.createElement("button");
  postBtn.type = "button";
  postBtn.className = "modal-action-btn primary";
  postBtn.textContent = "Share Story";

  $("modalActions").append(cancelBtn, postBtn);
  $("appModal").hidden = false;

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
        pickBtn.textContent = activeMode === "photo" ? "Choose Photo" : "Choose Video";
        mediaHint.textContent = activeMode === "photo"
          ? "Photo is compressed automatically · 24h expiry"
          : "Max video size 3.5 MB · 24h expiry";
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
      } else {
        if (file.size > 3.5 * 1024 * 1024) {
          if (statusEl) statusEl.textContent = "Video limit is 3.5 MB.";
          fileInput.value = "";
          return;
        }
        mediaDataUrl = await blobToDataUrl(file);
        videoPrev.src = mediaDataUrl;
        videoPrev.hidden = false;
        photoPrev.hidden = true;
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = err.message || "Failed to load media.";
    }
  });

  postBtn.addEventListener("click", async () => {
    let storyType = activeMode;
    let content = "";
    let caption = "";

    if (storyType === "text") {
      content = ($("storyTextInput")?.value || "").trim();
      if (!content) {
        if (statusEl) statusEl.textContent = "Write something for your story.";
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
      content = mediaDataUrl;
      caption = ($("storyMediaCaption")?.value || "").trim();
      const violation = findBlockedContactOrLinkViolation(caption);
      if (violation) {
        if (statusEl) statusEl.textContent = violation;
        return;
      }
    }

    postBtn.disabled = true;
    postBtn.textContent = "Sharing...";
    try {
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
      postBtn.textContent = "Share Story";
      if (statusEl) statusEl.textContent = err.message || "Failed to share story.";
    }
  });
}

function closeStoryViewer() {
  if (storyAutoAdvanceTimer) {
    clearTimeout(storyAutoAdvanceTimer);
    storyAutoAdvanceTimer = null;
  }
  const overlay = $("storyViewerOverlay");
  const wrap = $("storyContentWrap");
  if (wrap) wrap.innerHTML = "";
  if (overlay) overlay.hidden = true;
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
        <div class="story-progress-fill" id="storyProgFill_${i}"></div>
      </div>
    `).join("");
  }

  renderAvatarElement($("storyAuthorImg"), $("storyAuthorFb"), group.profile?.avatar_url);
  if ($("storyAuthorName")) $("storyAuthorName").textContent = isMine ? "Your Story" : ((group.profile?.display_name || "").trim() || "Friend");
  if ($("storyTimeLabel")) $("storyTimeLabel").textContent = formatStoryRelativeTime(story.created_at);
  if ($("storyMoreBtn")) $("storyMoreBtn").hidden = !isMine;
  if ($("storyMoreMenu")) $("storyMoreMenu").hidden = true;
  if ($("storyReplyBar")) $("storyReplyBar").hidden = isMine;
  document.querySelector(".story-viewer-shell")?.classList.toggle("is-own-story", isMine);
  if ($("storyReplyInput")) $("storyReplyInput").value = "";

  const wrap = $("storyContentWrap");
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
      if (img.naturalWidth && img.naturalHeight && (img.naturalHeight / img.naturalWidth) >= 1.25) {
        img.classList.add("is-cover");
      }
    };
    wrap.append(bgImg, img);
  } else if (story.story_type === "video") {
    const bgVid = document.createElement("video");
    bgVid.className = "story-media-backdrop";
    bgVid.src = story.content;
    bgVid.muted = true;
    bgVid.autoplay = true;
    bgVid.loop = true;
    bgVid.playsInline = true;
    bgVid.setAttribute("aria-hidden", "true");

    const vid = document.createElement("video");
    vid.className = "story-media-el";
    vid.src = story.content;
    vid.autoplay = true;
    vid.playsInline = true;
    vid.controls = false;
    vid.onloadedmetadata = () => {
      if (vid.videoWidth && vid.videoHeight && (vid.videoHeight / vid.videoWidth) >= 1.25) {
        vid.classList.add("is-cover");
      }
    };
    vid.onended = () => stepStoryViewer(1);
    wrap.append(bgVid, vid);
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
    activeFill.style.width = "100%";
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
    const vid = $("storyContentWrap")?.querySelector("video");
    if (vid && !vid.paused) vid.pause();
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
    const vid = $("storyContentWrap")?.querySelector("video");
    if (vid && vid.paused) vid.play().catch(() => {});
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

const handleStoryStageRelease = () => {
  if (!storyHoldStartAt) return;
  const heldMs = Date.now() - storyHoldStartAt;
  const zone = storyHoldZone;
  storyHoldStartAt = 0;
  storyHoldZone = null;
  resumeStoryTimer();
  if (heldMs < 220 && zone) {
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
$("storyDeleteBtn")?.addEventListener("click", async () => {
  const group = activeStoryViewerState?.groups?.[activeStoryViewerState.groupIndex];
  const story = group?.stories?.[activeStoryViewerState.storyIndex];
  if (!story?.id) return;
  try {
    await callStoriesApi("delete_story", { storyId: story.id });
    group.stories.splice(activeStoryViewerState.storyIndex, 1);
    await refreshFriendStories();
    if (group.stories.length === 0) {
      closeStoryViewer();
    } else {
      activeStoryViewerState.storyIndex = Math.min(activeStoryViewerState.storyIndex, group.stories.length - 1);
      renderActiveStorySlide();
    }
  } catch (err) {
    console.warn("Delete story failed:", err.message);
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
    if (input) input.placeholder = "Mutual follow required to reply.";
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
      friendObj.lastMessage = replyPayload;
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
    setHomeStatus("That is your own ID.");
    return;
  }

  const defaultSearchBtnHtml = btn ? btn.innerHTML : "";
  if (btn) {
    btn.disabled = true;
    btn.style.opacity = "0.65";
  }
  try {
    const { data, error } = await supabase
      .from(USER_PROFILES_TABLE)
      .select("id, display_name, bio, avatar_url")
      .eq("id", raw)
      .maybeSingle();

    if (error || !data) {
      await showModal(
        "User Not Found",
        `<p>No user found with ID <code>${escapeHtmlText(raw)}</code>.</p>`,
        [{ label: "OK", value: true, className: "primary" }]
      );
      return;
    }

    if (input) input.value = "";
    openUserMiniProfile(data.id, data.display_name, data.avatar_url);
  } catch (err) {
    setHomeStatus(err.message || "Failed to search ID.");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.style.opacity = "1";
      btn.innerHTML = defaultSearchBtnHtml;
    }
  }
});
