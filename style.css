@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap');

/* ==================================================
   STRANGER — BLACK + CHARCOAL / GRAPHITE THEME
   Auth + Hub + Random Chat + Custom Keyboard
================================================== */

:root {
  color-scheme: dark;

  --bg: #090a0f;
  --bg-elevated: #0e1017;
  --surface: #141720;
  --surface-2: #1c202c;
  --surface-3: #262b3b;

  --primary: #9ca3b8;
  --primary-light: #e2e6f0;
  --primary-dark: #6b7285;

  --search-blue: #5a87f2;
  --search-blue-bright: #759eff;
  --search-blue-deep: #4368cc;

  --search-red: #e0526b;
  --search-red-bright: #f26d84;
  --search-red-deep: #a82842;

  --text: #f3f4f8;
  --muted: #9aa1b2;
  --subtle: #666d7e;

  --border: rgba(255, 255, 255, 0.08);
  --border-accent: rgba(255, 255, 255, 0.16);
  --top-rim: rgba(255, 255, 255, 0.42);
  --soft-rim: rgba(255, 255, 255, 0.18);

  --danger: #f07a8e;
  --success: #5fd7a6;

  --radius-sm: 11px;
  --radius-md: 15px;
  --radius-lg: 20px;
  --radius-xl: 24px;

  --shadow-soft: 0 10px 24px rgba(0, 0, 0, 0.34);
  --shadow-float: 0 20px 52px rgba(0, 0, 0, 0.52);
}

*,
*::before,
*::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

[hidden] {
  display: none !important;
}

html {
  min-height: 100%;
  background: var(--bg);
  scroll-behavior: smooth;
}

body {
  min-height: 100vh;
  min-height: 100dvh;
  overflow-x: hidden;
  background:
    radial-gradient(ellipse at 50% -12%, rgba(255, 255, 255, 0.06), transparent 52%),
    radial-gradient(circle at 85% 84%, rgba(148, 156, 176, 0.05), transparent 42%),
    var(--bg);
  color: var(--text);
  font-family: 'DM Sans', sans-serif;
}

button,
input,
textarea {
  font: inherit;
}

button {
  cursor: pointer;
  touch-action: manipulation;
}

button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

button:focus-visible,
input:focus-visible,
textarea:focus-visible,
summary:focus-visible {
  outline: 1.5px solid rgba(255, 255, 255, 0.45);
  outline-offset: 2px;
}

::selection {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
}

button:not(:disabled) {
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease,
    box-shadow 0.16s ease,
    transform 0.13s ease,
    filter 0.15s ease;
}

button:not(:disabled):active {
  filter: brightness(0.96);
}

button:disabled:active {
  transform: none !important;
}

/* ==================================================
   APP & SCREEN LAYOUT
================================================== */

.app {
  width: 100%;
  max-width: 600px;
  min-height: 100vh;
  min-height: 100dvh;
  margin: 0 auto;
  padding: 0 18px;
  position: relative;
}

.screen {
  display: none;
  min-height: 100vh;
  min-height: 100dvh;
}

.screen.active {
  display: flex;
  flex-direction: column;
  animation: screenEnter 0.25s ease both;
}

/* ==================================================
   CUSTOM GRAPHITE LOGO MARK + TOP RIM HIGHLIGHT
================================================== */

.brand-mark {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  font-family: 'Outfit', sans-serif;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 3.6px;
  color: var(--text);
}

.brand-icon {
  position: relative;
  isolation: isolate;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  padding: 0;
  overflow: hidden;
  display: grid;
  place-items: center;
  border: 1px solid var(--border-accent);
  border-top-color: var(--top-rim);
  border-radius: 15px;
  background: #0d1018;
  color: #ffffff;
  box-shadow: none;
}

.logo-mark-svg {
  width: 100%;
  height: 100%;
  display: block;
}

.brand-mark:hover .brand-icon {
  transform: translateY(-1px);
  border-top-color: rgba(255, 255, 255, 0.62);
  box-shadow: none;
}

.brand-icon.small {
  width: 36px;
  height: 36px;
  border-radius: 11px;
}

.brand-icon.small .logo-mark-svg {
  width: 100%;
  height: 100%;
}

/* ==================================================
   HALAMAN 1: AUTH SCREEN (LOGIN & DAFTAR)
================================================== */

.auth-screen {
  font-family: 'Plus Jakarta Sans', sans-serif;
}

.auth-shell {
  position: relative;
  isolation: isolate;
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
  padding:
    max(16px, env(safe-area-inset-top))
    0
    max(18px, env(safe-area-inset-bottom));
}

.auth-visual-stage {
  position: relative;
  width: 100%;
  min-height: 235px;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: var(--radius-xl);
  background:
    radial-gradient(ellipse 75% 65% at 50% 18%, rgba(88, 72, 245, 0.48), transparent 72%),
    radial-gradient(ellipse 90% 80% at 50% 5%, rgba(90, 135, 242, 0.28), transparent 75%);
  mask-image: linear-gradient(to bottom, #000 58%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, #000 58%, transparent 100%);
}

.auth-glow-ribs {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 6px;
  padding: 12px 4px 0;
  pointer-events: none;
}

.auth-glow-rib {
  display: block;
  width: 100%;
  height: 32px;
  border-radius: 999px;
  background: linear-gradient(
    180deg,
    rgba(104, 88, 255, 0.42) 0%,
    rgba(36, 46, 128, 0.24) 55%,
    rgba(9, 10, 15, 0.85) 100%
  );
  border-top: 1px solid rgba(176, 178, 255, 0.26);
  box-shadow: 0 4px 18px rgba(67, 56, 202, 0.26);
}

.auth-glow-rib.rib-2 { opacity: 0.88; }
.auth-glow-rib.rib-3 { opacity: 0.72; }
.auth-glow-rib.rib-4 { opacity: 0.54; }
.auth-glow-rib.rib-5 { opacity: 0.36; }
.auth-glow-rib.rib-6 { opacity: 0.18; }

.auth-center-brand {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-top: -18px;
}

.auth-hero-icon {
  width: 58px;
  height: 58px;
  border-radius: 17px;
  border-color: rgba(196, 208, 255, 0.52);
  box-shadow:
    0 0 32px rgba(124, 108, 255, 0.65),
    0 10px 24px rgba(0, 0, 0, 0.55),
    inset 0 1px 2px rgba(255, 255, 255, 0.38);
}

.auth-center-brand-name {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 4.5px;
  color: #ffffff;
  text-shadow: 0 2px 16px rgba(124, 108, 255, 0.6);
}

.auth-hero {
  text-align: left;
  padding: 2px 2px 4px;
}

.auth-kicker {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1.8px;
  color: var(--muted);
  margin-bottom: 8px;
}

.auth-title {
  font-family: 'Space Grotesk', sans-serif;
  font-size: clamp(28px, 7.6vw, 38px);
  line-height: 1.08;
  letter-spacing: -1px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 10px;
}

.auth-title span {
  background: linear-gradient(105deg, #ffffff 0%, #c8cedc 60%, #8d95a8 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.auth-subtitle {
  max-width: 420px;
  color: var(--muted);
  font-size: 12.5px;
  line-height: 1.55;
  margin-bottom: 18px;
}

.auth-switch-row {
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.auth-switch-btn {
  width: 100%;
  min-height: 48px;
  padding: 12px 18px;
  border-radius: 999px;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
}

.auth-btn-outline {
  border: 1px solid rgba(255, 255, 255, 0.34);
  background: rgba(12, 14, 22, 0.72);
  color: #ffffff;
}

.auth-btn-outline:hover:not(:disabled) {
  border-color: rgba(255, 255, 255, 0.62);
  background: rgba(255, 255, 255, 0.08);
}

.auth-btn-solid {
  border: 1px solid #ffffff;
  background: #ffffff;
  color: #090a0f;
  box-shadow: 0 10px 26px rgba(255, 255, 255, 0.16);
}

.auth-btn-solid:hover:not(:disabled) {
  filter: brightness(0.95);
}

.auth-switch-btn:active:not(:disabled),
.auth-switch-btn.is-pressed {
  transform: scale(0.985);
}

/* POPUP MODAL LOGIN & DAFTAR */
.auth-modal-box {
  background: transparent;
  border: none;
  box-shadow: none;
  max-height: 88vh;
  max-height: 88dvh;
  overflow: visible;
}

.auth-card {
  position: relative;
  width: 100%;
  max-height: 86vh;
  max-height: 86dvh;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 22px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-top-color: rgba(255, 255, 255, 0.24);
  border-radius: 24px;
  background:
    radial-gradient(ellipse 85% 38% at 50% 0%, rgba(90, 135, 242, 0.14), transparent 72%),
    rgba(13, 16, 26, 0.92);
  backdrop-filter: blur(22px) saturate(135%);
  -webkit-backdrop-filter: blur(22px) saturate(135%);
  box-shadow:
    0 28px 68px rgba(0, 0, 0, 0.72),
    inset 0 1px 0 rgba(255, 255, 255, 0.14);
}

.auth-modal-close {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 2;
}

.auth-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.auth-panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding-bottom: 8px;
  padding-right: 42px;
  border-bottom: 1px solid var(--border);
}

.auth-panel-head h2 {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
}

.auth-panel-head span {
  font-size: 11px;
  color: var(--muted);
}

.auth-label {
  display: block;
  font-size: 11px;
  font-weight: 600;
  color: var(--primary-light);
  margin-top: 2px;
}

.auth-input-row {
  display: flex;
  gap: 8px;
  align-items: stretch;
}

.auth-input,
.auth-textarea {
  width: 100%;
  border: 1px solid var(--border-accent);
  border-radius: var(--radius-sm);
  background: var(--bg-elevated);
  color: var(--text);
  font-size: 13px;
  line-height: 1.5;
  outline: none;
}

.auth-input {
  flex: 1;
  min-width: 0;
  min-height: 42px;
  padding: 9px 12px;
}

.auth-textarea {
  padding: 9px 12px;
  resize: none;
  min-height: 62px;
}

.auth-input:focus,
.auth-textarea:focus {
  border-color: rgba(117, 158, 255, 0.65);
  box-shadow: 0 0 0 2px rgba(90, 135, 242, 0.16);
}

.auth-input::placeholder,
.auth-textarea::placeholder {
  color: var(--subtle);
}

.generated-id-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px 8px 14px;
  border: 1px solid var(--border-accent);
  border-radius: var(--radius-sm);
  background: var(--bg-elevated);
}

.generated-id-code {
  font-family: 'Space Grotesk', monospace;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.8px;
  color: var(--success);
}

.auth-primary-btn {
  min-height: 42px;
  padding: 0 18px;
  border: 1px solid rgba(117, 158, 255, 0.45);
  border-top-color: rgba(255, 255, 255, 0.58);
  border-radius: var(--radius-sm);
  background: linear-gradient(125deg, #5a87f2 0%, #4368cc 100%);
  color: #ffffff;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: 0 8px 18px rgba(59, 98, 204, 0.25);
}

.auth-primary-btn.full-width {
  width: 100%;
  margin-top: 4px;
}

.auth-primary-btn:hover:not(:disabled) {
  filter: brightness(1.05);
}

.auth-primary-btn:active:not(:disabled) {
  transform: scale(0.985);
}

.auth-secondary-btn {
  min-height: 34px;
  padding: 0 12px;
  border: 1px solid var(--border-accent);
  border-radius: 9px;
  background: var(--surface-3);
  color: var(--text);
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.password-toggle-btn {
  min-height: 42px;
  padding: 0 12px;
  border-radius: var(--radius-sm);
}

.auth-secondary-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.12);
}

.auth-secondary-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.auth-ghost-btn {
  min-height: 34px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: var(--danger);
  font-size: 11px;
  font-weight: 600;
}

.auth-ghost-btn:hover:not(:disabled) {
  background: rgba(240, 122, 142, 0.12);
}

.avatar-picker-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;
}

.avatar-preview-circle {
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  border-radius: 50%;
  overflow: hidden;
  display: grid;
  place-items: center;
  border: 1px solid var(--border-accent);
  border-top-color: var(--top-rim);
  background: linear-gradient(145deg, var(--surface-3), var(--surface-2));
}

.avatar-preview-circle.large {
  width: 60px;
  height: 60px;
}

.avatar-preview-circle img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.avatar-fallback {
  font-size: 18px;
  color: var(--primary-light);
}

.avatar-picker-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.saved-ids-box {
  margin-top: 4px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.saved-ids-label {
  font-size: 10px;
  color: var(--muted);
}

.saved-ids-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.saved-id-pill {
  padding: 5px 10px;
  border: 1px solid var(--border-accent);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  color: var(--primary-light);
  font-family: 'Space Grotesk', monospace;
  font-size: 11px;
  font-weight: 600;
}

.saved-id-pill:hover {
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
}

.saved-id-pill:active {
  transform: scale(0.96);
}

.auth-status {
  margin-top: 10px;
  min-height: 18px;
  text-align: center;
}

/* ==================================================
   AVATAR CROPPER MODAL
================================================== */

.avatar-crop-modal {
  z-index: 1200;
}

.avatar-crop-box {
  max-width: 390px;
}

.avatar-crop-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.avatar-crop-hint {
  margin-bottom: 0 !important;
  font-size: 12px;
  color: var(--muted);
  text-align: center;
}

.avatar-crop-stage {
  position: relative;
  width: 260px;
  height: 260px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-accent);
  background: #07080c;
  overflow: hidden;
  touch-action: none;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
}

.avatar-crop-stage:active {
  cursor: grabbing;
}

#avatarCropCanvas {
  display: block;
  width: 260px;
  height: 260px;
  touch-action: none;
}

.avatar-crop-controls {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar-crop-zoom-label {
  font-size: 11px;
  font-weight: 700;
  color: var(--primary-light);
  flex-shrink: 0;
}

.avatar-crop-zoom {
  flex: 1;
  min-width: 0;
  accent-color: var(--search-blue-bright);
  cursor: pointer;
}

/* ==================================================
   HALAMAN 2: HUB FITUR & PROFIL
================================================== */

.hub-shell {
  justify-content: flex-start;
  gap: 14px;
  padding-top: max(14px, env(safe-area-inset-top));
}

.hub-body {
  width: 100%;
  max-width: 420px;
  margin: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
}

/* MODERN BUBBLE-STYLE PROFILE CARD */
.profile-summary-card {
  position: relative;
  width: 100%;
  min-height: 92px;
  padding: 16px;
  border: 1px solid var(--border-accent);
  border-top-color: var(--top-rim);
  border-radius: 20px 20px 6px 20px;
  background: linear-gradient(145deg, #343b4d 0%, #202533 100%);
  box-shadow:
    0 8px 22px rgba(0, 0, 0, 0.36),
    inset 0 1px 0 rgba(255, 255, 255, 0.16);
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.profile-card-actions {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.edit-profile-icon-btn,
.hub-settings-btn {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-top-color: rgba(255, 255, 255, 0.32);
  border-radius: 9px;
  background: rgba(10, 12, 18, 0.36);
  color: var(--primary-light);
}

.edit-profile-icon-btn svg,
.hub-settings-btn svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.edit-profile-icon-btn:hover:not(:disabled),
.hub-settings-btn:hover:not(:disabled) {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.16);
  border-top-color: rgba(255, 255, 255, 0.52);
}

.edit-profile-icon-btn:active:not(:disabled),
.hub-settings-btn:active:not(:disabled) {
  transform: scale(0.94);
}

.profile-summary-top {
  display: flex;
  align-items: center;
  gap: 13px;
  padding-right: 44px;
}

.profile-summary-meta {
  min-width: 0;
  flex: 1;
}

.profile-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.hub-display-name {
  font-family: 'Outfit', sans-serif;
  font-size: 18px;
  font-weight: 700;
  color: #ffffff;
  overflow-wrap: anywhere;
}

.id-chip-btn {
  padding: 3px 8px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 999px;
  background: rgba(10, 12, 18, 0.34);
  color: var(--primary-light);
  font-size: 10px;
}

.id-chip-btn:hover {
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
}

.id-chip-btn:active {
  transform: scale(0.96);
}

.id-chip-btn code {
  font-family: 'Space Grotesk', monospace;
  font-weight: 700;
}

.hub-bio-text {
  color: rgba(243, 244, 248, 0.8);
  font-size: 12px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.hub-topbar {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 2px 2px 6px;
}

.hub-brand-wordmark {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #ffffff;
}

.hub-access-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(95, 215, 166, 0.35);
  background: rgba(95, 215, 166, 0.14);
  color: #7ee8be;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
}

.hub-section-label {
  width: 100%;
  margin: 4px 2px -2px;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.2px;
  color: var(--muted);
}

/* STATISTIK FOLLOWERS, FOLLOWING, LIKES (3 KARTU TERPISAH) */
.profile-stats-card {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.profile-stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 13px 8px;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.24);
  border-radius: 16px;
  background: linear-gradient(155deg, rgba(28, 32, 44, 0.92), rgba(18, 21, 30, 0.96));
  box-shadow: var(--shadow-soft);
}

.profile-stat-value {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 19px;
  font-weight: 700;
  color: #ffffff;
  font-variant-numeric: tabular-nums;
}

.profile-stat-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--muted);
  letter-spacing: 0.2px;
}

/* ANIMATED HOME STATUS TOAST (AUTO-HIDE 5 DETIK) */
.home-status-toast {
  align-self: center;
  max-width: 100%;
  margin-top: 4px;
  padding: 7px 14px;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  background: linear-gradient(145deg, rgba(32, 37, 50, 0.92), rgba(18, 21, 30, 0.94));
  color: var(--primary-light);
  font-size: 11px;
  font-weight: 600;
  text-align: center;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.34);
}

.home-status-toast:empty {
  display: none !important;
}

.home-status-toast.is-visible {
  animation: homeStatusIn 0.26s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.home-status-toast.is-hiding {
  animation: homeStatusOut 0.26s ease both;
}

/* PENGATURAN MODAL */
.settings-modal-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.settings-logout-btn {
  width: 100%;
  min-height: 42px;
  margin-top: 6px;
  padding: 9px 14px;
  border: 1px solid rgba(255, 194, 206, 0.35);
  border-radius: var(--radius-sm);
  background: linear-gradient(120deg, #d6647c, #ae425b);
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
}

.settings-logout-btn:hover:not(:disabled) {
  filter: brightness(1.06);
}

.settings-logout-btn:active:not(:disabled) {
  transform: scale(0.985);
}

.hub-modes {
  margin-top: 2px;
}

/* TOMBOL LANJUTKAN CHAT AKTIF */
.mode-btn.resume-chat-btn {
  border-color: rgba(95, 215, 166, 0.36);
  border-top-color: rgba(255, 255, 255, 0.42);
  background: linear-gradient(135deg, #1b2d29 0%, #131e1c 100%);
  box-shadow:
    0 10px 22px rgba(0, 0, 0, 0.34),
    inset 0 1px 0 rgba(95, 215, 166, 0.16);
  animation: replyAppear 0.18s ease both;
}

.mode-btn.resume-chat-btn:hover:not(:disabled) {
  border-color: rgba(95, 215, 166, 0.58);
  background: linear-gradient(135deg, #213833 0%, #162421 100%);
}

.mode-btn.resume-chat-btn .mode-icon {
  color: var(--success);
  font-size: 17px;
  font-weight: 700;
}

.mode-btn.resume-chat-btn .mode-text strong {
  color: #ffffff;
}

.mode-btn.resume-chat-btn .mode-text small {
  color: #b7ebd4;
}

.mode-btn.resume-chat-btn .mode-arrow {
  color: var(--success);
}

/* KOTAK STRANGER CHAT (BIRU SAAT IDLE, MERAH + ANIMASI SAAT MENCARI) */
.stranger-chat-card {
  width: 100%;
  border-radius: var(--radius-md);
  border: 1px solid rgba(117, 158, 255, 0.35);
  border-top-color: rgba(255, 255, 255, 0.55);
  background: linear-gradient(125deg, #5a87f2 0%, #4970d8 60%, #3b5dc0 100%);
  box-shadow:
    0 10px 22px rgba(59, 98, 204, 0.26),
    inset 0 1px 0 rgba(255, 255, 255, 0.25);
  overflow: hidden;
  transition:
    background 0.22s ease,
    border-color 0.22s ease,
    box-shadow 0.22s ease;
}

.stranger-chat-card .mode-btn.chat-mode {
  border: none;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.search-radar-dot {
  display: none;
}

.search-radar-ring {
  display: none;
}

.stranger-chat-card.is-searching {
  border-color: rgba(255, 148, 168, 0.55);
  border-top-color: rgba(255, 255, 255, 0.65);
  background: linear-gradient(125deg, var(--search-red) 0%, #c83955 55%, var(--search-red-deep) 100%);
  box-shadow:
    0 12px 26px rgba(200, 57, 85, 0.36),
    inset 0 1px 0 rgba(255, 255, 255, 0.28);
  animation: searchCardPulse 2.2s ease-in-out infinite;
}

.stranger-chat-card.is-searching .mode-icon {
  position: relative;
  width: 22px;
  height: 22px;
  color: transparent;
}

.stranger-chat-card.is-searching .search-radar-dot {
  display: block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.85);
}

.stranger-chat-card.is-searching .search-radar-ring {
  display: block;
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  animation: searchRadarPing 1.4s cubic-bezier(0.16, 1, 0.3, 1) infinite;
}

.search-inside-box {
  padding: 10px 16px 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(15, 6, 10, 0.26);
  display: flex;
  flex-direction: column;
  gap: 10px;
  animation: replyAppear 0.18s ease both;
}

.search-inside-top {
  display: flex;
  align-items: center;
  gap: 11px;
}

.search-wave-loader {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 22px;
  flex-shrink: 0;
}

.search-wave-loader span {
  width: 3.5px;
  height: 8px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.45);
  animation: waveBarBounce 1.05s ease-in-out infinite;
}

.search-wave-loader span:nth-child(2) { animation-delay: 0.12s; }
.search-wave-loader span:nth-child(3) { animation-delay: 0.24s; }
.search-wave-loader span:nth-child(4) { animation-delay: 0.36s; }
.search-wave-loader span:nth-child(5) { animation-delay: 0.48s; }

.search-tip-text {
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
}

.search-inside-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.search-elapsed-text {
  font-family: 'Space Grotesk', monospace;
  font-size: 11px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.88);
  font-variant-numeric: tabular-nums;
}

.inside-cancel-btn {
  margin-top: 0;
  min-width: 82px;
  min-height: 32px;
  padding: 4px 14px;
  border-color: rgba(255, 255, 255, 0.36);
  background: rgba(15, 6, 10, 0.38);
  color: #ffffff;
  font-size: 11px;
}

.inside-cancel-btn:hover:not(:disabled) {
  background: rgba(15, 6, 10, 0.58);
  border-color: rgba(255, 255, 255, 0.65);
}

.coming-soon-badge {
  flex-shrink: 0;
  padding: 4px 8px;
  border: 1px solid var(--border-accent);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  color: var(--muted);
  font-family: 'Outfit', sans-serif;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.1px;
}

/* EDIT PROFIL & KEYBOARD SETTINGS IN MODAL */
.edit-profile-modal-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.profile-section-toggle-btn {
  width: 100%;
  min-height: 40px;
  padding: 8px 12px;
  margin-top: 2px;
  border: 1px solid var(--border-accent);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  color: var(--text);
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.profile-section-toggle-btn:hover:not(:disabled) {
  background: var(--surface-3);
  border-top-color: rgba(255, 255, 255, 0.3);
}

.password-change-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: rgba(9, 10, 15, 0.55);
  animation: replyAppear 0.16s ease both;
}

.keyboard-choice-box {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 8px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: rgba(9, 10, 15, 0.55);
  animation: replyAppear 0.16s ease both;
}

.keyboard-choice-btn {
  min-height: 42px;
  padding: 8px 10px;
  border: 1px solid var(--border-accent);
  border-radius: 9px;
  background: var(--surface-2);
  color: var(--muted);
  font-size: 11px;
  font-weight: 700;
  text-align: center;
}

.keyboard-choice-btn:hover:not(:disabled) {
  color: var(--text);
  background: var(--surface-3);
}

.keyboard-choice-btn.is-selected {
  color: #ffffff;
  border-color: rgba(117, 158, 255, 0.55);
  background: linear-gradient(125deg, #5a87f2 0%, #4368cc 100%);
}

/* ==================================================
   HOME SCREEN & MOVING AMBIENT BACKGROUND
================================================== */

.home {
  position: relative;
  isolation: isolate;
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding:
    max(28px, env(safe-area-inset-top))
    0
    max(22px, env(safe-area-inset-bottom));
  text-align: center;
  animation: fadeIn 0.38s ease both;
}

.home-ambient {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

.ambient-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.38;
  will-change: transform;
}

.orb-one {
  width: 280px;
  height: 280px;
  top: 8%;
  left: -50px;
  background: radial-gradient(circle, rgba(168, 178, 204, 0.22), rgba(168, 178, 204, 0) 70%);
  animation: orbFloatOne 13s ease-in-out infinite alternate;
}

.orb-two {
  width: 320px;
  height: 320px;
  top: 36%;
  right: -70px;
  background: radial-gradient(circle, rgba(90, 135, 242, 0.18), rgba(90, 135, 242, 0) 70%);
  animation: orbFloatTwo 16s ease-in-out infinite alternate;
}

.orb-three {
  width: 250px;
  height: 250px;
  bottom: 10%;
  left: 18%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.11), rgba(255, 255, 255, 0) 70%);
  animation: orbFloatThree 18s ease-in-out infinite alternate;
}

.home-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 390px;
  margin: auto 0;
  padding: 16px 0;
}

.home-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  margin-bottom: 18px;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  color: var(--primary-light);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.7px;
}

.online-dot {
  width: 6px;
  height: 6px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--success);
  box-shadow: 0 0 8px rgba(95, 215, 166, 0.55);
  animation: onlinePulse 2.4s ease-in-out infinite;
}

.home h1 {
  font-family: 'Outfit', sans-serif;
  font-size: clamp(40px, 10.6vw, 54px);
  line-height: 1.08;
  letter-spacing: -2px;
  font-weight: 700;
  margin-bottom: 14px;
}

.home h1 span {
  display: inline-block;
  background: linear-gradient(105deg, #ffffff 0%, #c8cedc 55%, #8d95a8 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.home p {
  max-width: 310px;
  margin: 0 auto 24px;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.72;
}

.mode-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.mode-btn {
  position: relative;
  width: 100%;
  min-height: 58px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 18px;
  border: 1px solid var(--border-accent);
  border-top-color: var(--top-rim);
  border-radius: var(--radius-md);
  background: linear-gradient(140deg, var(--surface-2), var(--surface));
  color: var(--text);
  text-align: left;
  box-shadow: var(--shadow-soft);
}

.mode-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  border-top-color: rgba(255, 255, 255, 0.58);
}

.mode-btn.chat-mode {
  border-color: rgba(117, 158, 255, 0.35);
  border-top-color: rgba(255, 255, 255, 0.55);
  background: linear-gradient(125deg, #5a87f2 0%, #4970d8 60%, #3b5dc0 100%);
  box-shadow:
    0 10px 22px rgba(59, 98, 204, 0.26),
    inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

.mode-btn.chat-mode:hover:not(:disabled) {
  filter: brightness(1.04);
  border-top-color: rgba(255, 255, 255, 0.72);
  box-shadow:
    0 12px 26px rgba(59, 98, 204, 0.32),
    inset 0 1px 0 rgba(255, 255, 255, 0.32);
}

.mode-btn.chat-mode:active:not(:disabled),
.mode-btn.chat-mode.is-blue-flash {
  transform: scale(0.985);
}

.mode-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
  transform: none;
}

.mode-info {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.mode-icon {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: rgba(255, 255, 255, 0.92);
}

.mode-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.mode-text strong {
  font-family: 'Outfit', sans-serif;
  font-size: 13px;
  letter-spacing: 0.8px;
}

.mode-text small {
  color: rgba(255, 255, 255, 0.84);
  font-size: 11px;
  line-height: 1.35;
}

.mode-arrow {
  flex-shrink: 0;
  font-size: 18px;
  color: rgba(255, 255, 255, 0.92);
}

.mode-btn:hover:not(:disabled) .mode-arrow {
  transform: translateX(3px);
}

.global-btn-trailing {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.global-tag-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 7px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.36);
  background: linear-gradient(135deg, var(--search-red-bright), var(--search-red));
  color: #ffffff;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  box-shadow: 0 4px 12px rgba(224, 82, 107, 0.42);
  animation: messageIn 0.2s ease both;
}

.mode-btn.has-tag-notif {
  border-color: rgba(242, 109, 132, 0.48);
  border-top-color: rgba(255, 255, 255, 0.46);
  box-shadow:
    0 10px 24px rgba(224, 82, 107, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.14);
}

.cancel-search-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  align-self: center;
  width: auto;
  min-width: 112px;
  min-height: 36px;
  margin-top: 6px;
  padding: 6px 18px;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.32);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  color: var(--muted);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.2px;
}

.cancel-search-btn:hover:not(:disabled) {
  color: var(--text);
  background: rgba(255, 255, 255, 0.09);
  border-top-color: rgba(255, 255, 255, 0.48);
}

.cancel-search-btn:active:not(:disabled),
.cancel-search-btn.is-cancel-flash {
  transform: scale(0.97);
}

.cancel-search-btn:disabled {
  opacity: 0.5;
  cursor: wait;
}

.status {
  color: var(--primary-light);
  font-size: 12px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.home-content .status {
  margin-top: 10px;
  min-height: 18px;
}

.home-footer {
  position: relative;
  z-index: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.footer-links {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  color: var(--subtle);
  font-size: 10px;
}

.footer-link {
  border: none;
  border-radius: 6px;
  padding: 2px 6px;
  background: transparent;
  color: var(--muted);
  font-size: 10px;
}

.footer-link:hover {
  color: #ffffff;
}

.footer-link:active {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.12);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
}

.footer-copy {
  color: var(--subtle);
  font-size: 9px;
}

.footer-slogan {
  color: #9ba2b4;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2.3px;
}

/* ==================================================
   CHAT SCREEN
================================================== */

#chatScreen {
  height: 100vh;
  height: 100dvh;
  min-height: 0;
  overflow: hidden;
  position: relative;
  isolation: isolate;
}

.chat-header {
  min-height: 60px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 6px 2px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
  position: relative;
  z-index: 20;
  background: rgba(11, 13, 19, 0.88);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  animation: headerEnter 0.25s ease both;
}

.chat-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.chat-back-btn {
  width: 34px;
  height: 34px;
  padding: 0;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  color: var(--text);
  font-size: 16px;
  font-weight: 700;
  flex-shrink: 0;
}

.chat-back-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.12);
  border-top-color: rgba(255, 255, 255, 0.34);
}

.chat-back-btn:active:not(:disabled) {
  transform: scale(0.96);
}

.chat-brand {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.chat-brand-text h2 {
  font-family: 'Outfit', sans-serif;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 1.6px;
}

.chat-subtitle {
  display: block;
  margin-top: 1px;
  color: var(--muted);
  font-size: 10px;
}

.connection-indicator {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
  color: var(--success);
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
}

.chat-intro {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 12px 0 8px;
  color: var(--subtle);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.6px;
  flex-shrink: 0;
}

.chat-intro-line {
  width: 24px;
  height: 1px;
  background: var(--border-accent);
}

/* ==================================================
   MESSAGES & INDICATORS
================================================== */

.messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 8px 2px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.22) transparent;
  scroll-behavior: auto;
}

.messages::-webkit-scrollbar {
  width: 4px;
}

.messages::-webkit-scrollbar-track {
  background: transparent;
}

.messages::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
}

.message {
  position: relative;
  z-index: 1;
  overflow: visible;
  width: fit-content;
  max-width: 78%;
  padding: 6px 10px 5px;
  border: 1px solid var(--border);
  border-top-color: rgba(255, 255, 255, 0.14);
  border-radius: 13px 13px 13px 4px;
  background: linear-gradient(155deg, #212634, #161923);
  color: var(--text);
  font-size: 12.5px;
  line-height: 1.4;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  align-self: flex-start;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
  animation: messageIn 0.18s ease both;
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
  touch-action: pan-y;
}

/* SENDER AVATAR + NAME HEADER INSIDE EVERY CHAT BUBBLE (COMPACT) */
.message-sender-bar {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 2px;
}

.message.mine .message-sender-bar {
  flex-direction: row-reverse;
}

.message-sender-avatar {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  border-radius: 50%;
  overflow: hidden;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: linear-gradient(145deg, var(--surface-3), var(--surface-2));
}

.message-sender-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.message-sender-avatar-fallback {
  font-size: 8px;
  line-height: 1;
  color: var(--primary-light);
}

.message-sender-name {
  min-width: 0;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.2;
  color: var(--primary-light);
  opacity: 0.92;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.message.mine .message-sender-name {
  color: #ffffff;
}

.message.has-photo .message-sender-bar,
.message.has-video .message-sender-bar,
.message.has-voice .message-sender-bar {
  padding: 1px 3px 2px;
  margin-bottom: 3px;
}

.message:not(.mine).has-reactions {
  margin-bottom: 10px;
  padding-bottom: 10px;
}

.message.mine.has-reactions {
  margin-bottom: 18px;
}

.message.menu-open {
  z-index: 250;
}

.message.has-photo,
.message.has-video,
.message.has-voice {
  width: min(224px, 72vw);
  max-width: min(224px, 72vw);
  padding: 5px;
  display: flex;
  flex-direction: column;
  overflow: visible;
}

.message.has-photo.photo-opened,
.message.has-video.video-opened {
  width: min(224px, 72vw);
  max-width: min(224px, 72vw);
  padding: 5px;
  display: flex;
  flex-direction: column;
  overflow: visible;
}

.message.mine {
  align-self: flex-end;
  border: 1px solid rgba(117, 158, 255, 0.45);
  border-top-color: rgba(255, 255, 255, 0.46);
  border-radius: 14px 14px 4px 14px;
  background: linear-gradient(135deg, #4f7df3 0%, #3762db 100%);
  color: #ffffff;
  box-shadow:
    0 6px 16px rgba(55, 98, 219, 0.26),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.message.mine.has-photo,
.message.mine.has-video,
.message.mine.has-voice {
  width: min(224px, 72vw);
  max-width: min(224px, 72vw);
  padding: 5px;
  display: flex;
  flex-direction: column;
  overflow: visible;
}

.message.mine.has-photo.photo-opened,
.message.mine.has-video.video-opened {
  width: min(224px, 72vw);
  max-width: min(224px, 72vw);
  padding: 5px;
  display: flex;
  flex-direction: column;
  overflow: visible;
}

/* MODERN VOICE NOTE CARD & PLAYER */
.voice-message-card {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.24);
  border-radius: 12px;
  background: linear-gradient(145deg, rgba(16, 19, 28, 0.72), rgba(10, 12, 18, 0.56));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

.message.mine .voice-message-card {
  background: linear-gradient(145deg, rgba(14, 17, 25, 0.42), rgba(9, 11, 17, 0.28));
  border-color: rgba(255, 255, 255, 0.24);
  border-top-color: rgba(255, 255, 255, 0.34);
}

.voice-play-btn {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.36);
  border-radius: 999px;
  background: linear-gradient(145deg, var(--surface-3), var(--surface-2));
  color: var(--text);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.32);
}

.message.mine .voice-play-btn {
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.08));
  border-color: rgba(255, 255, 255, 0.32);
  color: #ffffff;
}

.voice-play-btn:hover:not(:disabled) {
  transform: scale(1.04);
  border-top-color: rgba(255, 255, 255, 0.58);
}

.voice-play-btn:active:not(:disabled) {
  transform: scale(0.93);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.14);
}

.voice-play-btn svg {
  width: 15px;
  height: 15px;
  fill: currentColor;
  display: block;
}

.voice-message-card.is-playing .voice-play-btn {
  border-color: rgba(117, 158, 255, 0.65);
  border-top-color: rgba(255, 255, 255, 0.72);
  background: linear-gradient(135deg, var(--search-blue), var(--search-blue-deep));
  color: #ffffff;
  box-shadow: 0 0 14px rgba(90, 135, 242, 0.38);
}

.voice-track-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.voice-custom-track {
  position: relative;
  width: 100%;
  height: 18px;
  display: flex;
  align-items: center;
  cursor: pointer;
  touch-action: none;
}

.voice-scrubber {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 4px;
  border-radius: 999px;
  outline: none;
  cursor: pointer;
  margin: 0;
  background: linear-gradient(
    to right,
    var(--primary-light) 0%,
    var(--primary-light) var(--progress, 0%),
    rgba(255, 255, 255, 0.16) var(--progress, 0%),
    rgba(255, 255, 255, 0.16) 100%
  );
}

.message.mine .voice-scrubber {
  background: linear-gradient(
    to right,
    #ffffff 0%,
    #ffffff var(--progress, 0%),
    rgba(255, 255, 255, 0.22) var(--progress, 0%),
    rgba(255, 255, 255, 0.22) 100%
  );
}

.voice-message-card.is-playing .voice-scrubber {
  background: linear-gradient(
    to right,
    var(--search-blue-bright) 0%,
    var(--search-blue-bright) var(--progress, 0%),
    rgba(255, 255, 255, 0.18) var(--progress, 0%),
    rgba(255, 255, 255, 0.18) 100%
  );
}

.voice-scrubber::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: #ffffff;
  border: 1.5px solid var(--surface);
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.55);
  cursor: pointer;
  transition: transform 0.12s ease;
}

.voice-scrubber::-webkit-slider-thumb:hover {
  transform: scale(1.15);
}

.voice-scrubber::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: #ffffff;
  border: 1.5px solid var(--surface);
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.55);
  cursor: pointer;
}

.voice-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.voice-time-label {
  font-size: 10px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--muted);
}

.message.mine .voice-time-label {
  color: rgba(255, 255, 255, 0.78);
}

.voice-badge-label {
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.1px;
  color: var(--primary-light);
  opacity: 0.78;
}

.voice-message-card.is-error .voice-time-label {
  color: var(--danger);
}

.message-content {
  font-size: 12.5px;
  line-height: 1.4;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
}

.message-time {
  margin-top: 2px;
  padding: 0 1px;
  color: rgba(226, 230, 240, 0.5);
  font-size: 8.5px;
  line-height: 1;
  text-align: right;
}

.message.mine .message-time {
  color: rgba(255, 255, 255, 0.72);
}

.message.has-photo .message-time,
.message.has-video .message-time,
.message.has-voice .message-time {
  margin-top: 3px;
  padding: 1px 5px;
  border-radius: 7px;
  background: rgba(10, 12, 18, 0.34);
}

.message.mine.has-photo .message-time,
.message.mine.has-video .message-time,
.message.mine.has-voice .message-time {
  background: rgba(10, 12, 18, 0.24);
}

.message-reply {
  padding: 4px 7px;
  margin-bottom: 4px;
  border-left: 2px solid rgba(255, 255, 255, 0.62);
  border-radius: 5px 8px 8px 5px;
  background: rgba(255, 255, 255, 0.07);
  color: #e9ecf4;
  font-size: 10.5px;
  line-height: 1.35;
  cursor: pointer;
  overflow-wrap: anywhere;
}

.message.mine .message-reply {
  border-left-color: #ffffff;
  background: rgba(10, 12, 18, 0.32);
  color: #ffffff;
}

.message-highlight {
  outline: 1.5px solid rgba(255, 255, 255, 0.55);
  outline-offset: 2px;
  box-shadow: 0 0 12px rgba(255, 255, 255, 0.14);
}

#chatNotice {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  max-width: 100%;
  min-height: 24px;
  margin-bottom: 6px;
  padding: 4px 10px;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.28);
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.05);
  color: var(--primary-light);
  font-size: 11px;
  line-height: 1.4;
  flex-shrink: 0;
}

#chatNotice:empty {
  display: none !important;
}

.typing-indicator {
  min-height: 30px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px 2px 6px;
  color: var(--muted);
  font-size: 11px;
  animation: typingAppear 0.18s ease both;
}

.typing-dots {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 7px 10px;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.26);
  border-radius: 12px 12px 12px 4px;
  background: var(--surface-2);
}

.typing-dots span {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #ffffff;
  animation: typingBounce 1.1s ease-in-out infinite;
}

.typing-dots span:nth-child(2) {
  animation-delay: 0.15s;
}

.typing-dots span:nth-child(3) {
  animation-delay: 0.3s;
}

/* ==================================================
   BOTTOM PANEL, VOICE RECORD BAR & INPUT CONTROLS
================================================== */

.bottom-panel {
  position: relative;
  z-index: 5;
  flex-shrink: 0;
  padding: 8px 0 max(12px, env(safe-area-inset-bottom));
  background: linear-gradient(
    to top,
    var(--bg) 84%,
    rgba(9, 10, 15, 0.94) 94%,
    transparent 100%
  );
}

.reply-preview,
.photo-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 12px;
  margin-bottom: 8px;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.28);
  border-left: 2.5px solid rgba(255, 255, 255, 0.68);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.05);
  animation: replyAppear 0.18s ease both;
}

.reply-preview-content {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.reply-sender {
  color: var(--primary-light);
  font-size: 10px;
  font-weight: 700;
}

.reply-text {
  max-width: 260px;
  color: var(--text);
  font-size: 11px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.cancel-reply-btn,
#cancelPhotoBtn,
#cancelVideoBtn {
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.07);
  color: var(--text);
  font-size: 15px;
}

.cancel-reply-btn:active,
#cancelPhotoBtn:active,
#cancelVideoBtn:active {
  background: rgba(255, 255, 255, 0.16);
  border-color: var(--soft-rim);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
}

.photo-preview-info {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--primary-light);
  font-size: 11px;
}

.photo-preview-info svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
}

#photoFileName,
#videoFileName {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* MODERN VOICE RECORD BAR (TANPA GEMBOK) */
.voice-record-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 14px;
  margin-bottom: 8px;
  border: 1px solid var(--border-accent);
  border-top-color: var(--top-rim);
  border-radius: var(--radius-md);
  background: linear-gradient(145deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow-soft);
  animation: replyAppear 0.16s ease both;
}

.voice-record-status {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.voice-rec-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--danger);
  box-shadow: 0 0 8px rgba(240, 122, 142, 0.65);
  flex-shrink: 0;
  animation: voicePulse 1.1s ease-in-out infinite;
}

.voice-rec-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--muted);
}

.voice-timer {
  font-variant-numeric: tabular-nums;
  font-size: 13px;
  font-weight: 700;
  color: var(--text);
}

.voice-record-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.voice-action-btn {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  border-top-color: rgba(255, 255, 255, 0.22);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.05);
  color: var(--text);
  font-size: 16px;
  font-weight: 700;
}

.voice-action-btn.cancel:hover:not(:disabled) {
  border-color: rgba(240, 122, 142, 0.42);
  background: rgba(240, 122, 142, 0.16);
  color: #ffd6de;
}

.voice-action-btn.cancel:active:not(:disabled) {
  transform: scale(0.94);
  background: rgba(240, 122, 142, 0.24);
  border-color: rgba(240, 122, 142, 0.55);
}

.voice-action-btn.send {
  border-color: rgba(117, 158, 255, 0.45);
  border-top-color: rgba(255, 255, 255, 0.55);
  background: linear-gradient(125deg, var(--search-blue) 0%, var(--search-blue-deep) 100%);
  color: #ffffff;
  box-shadow: 0 6px 16px rgba(59, 98, 204, 0.3);
}

.voice-action-btn.send:hover:not(:disabled) {
  filter: brightness(1.06);
}

.voice-action-btn.send:active:not(:disabled) {
  transform: scale(0.94);
  box-shadow: 0 0 0 2px rgba(90, 135, 242, 0.25);
}

.chat-input {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  padding: 5px 6px;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.26);
  border-radius: 25px;
  background: linear-gradient(145deg, rgba(28, 32, 44, 0.96), rgba(18, 21, 30, 0.98));
  box-shadow: var(--shadow-soft);
}

.chat-input:focus-within {
  border-top-color: var(--top-rim);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
}

.chat-input.is-recording .attach-wrap,
.chat-input.is-recording .photo-select-btn,
.chat-input.is-recording .emoji-toggle-btn,
.chat-input.is-recording #messageInput,
.chat-input.is-recording #sendBtn {
  opacity: 0.45;
  pointer-events: none;
}

/* ATTACHMENT WRAPPER & POPOVER MENU */
.attach-wrap {
  position: relative;
  flex-shrink: 0;
}

.attach-btn,
.photo-select-btn,
.emoji-toggle-btn {
  width: 38px;
  height: 38px;
  min-width: 38px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.04);
  color: var(--primary-light);
}

.attach-btn:hover,
.photo-select-btn:hover,
.emoji-toggle-btn:hover {
  background: rgba(255, 255, 255, 0.09);
  border-color: var(--soft-rim);
}

.attach-btn:active,
.attach-btn.is-open,
.photo-select-btn:active,
.emoji-toggle-btn:active {
  transform: scale(0.95);
  background: rgba(255, 255, 255, 0.15);
  border-color: var(--soft-rim);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.12);
}

.attach-btn.is-open svg {
  transform: rotate(45deg);
}

.attach-btn svg,
.photo-select-btn svg,
.emoji-toggle-btn svg {
  width: 19px;
  height: 19px;
  display: block;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform 0.16s ease;
}

.attach-menu {
  position: absolute;
  left: 0;
  bottom: calc(100% + 8px);
  z-index: 40;
  min-width: 164px;
  padding: 5px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  border: 1px solid var(--border-accent);
  border-top-color: var(--top-rim);
  border-radius: var(--radius-md);
  background: linear-gradient(155deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow-float);
  animation: menuIn 0.15s ease both;
}

.attach-menu-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 11px;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: var(--text);
  font-size: 12px;
  font-weight: 600;
  text-align: left;
}

.attach-menu-item:hover {
  background: rgba(255, 255, 255, 0.08);
}

.attach-menu-item:active {
  background: rgba(255, 255, 255, 0.14);
}

.attach-menu-item svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* MULTI-LINE AUTO-EXPAND TEXTAREA AGAR SEMUA TEKS TERLIHAT */
.chat-input textarea,
.chat-input input {
  flex: 1;
  width: 0;
  min-width: 0;
  height: 40px;
  min-height: 40px;
  max-height: 120px;
  padding: 9px 8px;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text);
  font-size: 13px;
  line-height: 1.45;
  resize: none;
  overflow-y: auto;
  overflow-x: hidden;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
  direction: ltr;
  text-align: left;
  -webkit-appearance: none;
  appearance: none;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.22) transparent;
}

.chat-input textarea::-webkit-scrollbar {
  width: 3px;
}

.chat-input textarea::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
}

.chat-input textarea::placeholder,
.chat-input input::placeholder {
  color: var(--subtle);
}

.attach-btn,
.emoji-toggle-btn {
  border-radius: 50% !important;
}

.send-btn {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 1px solid rgba(117, 158, 255, 0.5);
  border-top-color: rgba(255, 255, 255, 0.55);
  border-radius: 50%;
  background: linear-gradient(135deg, #5a87f2 0%, #4368cc 100%);
  color: #ffffff;
  font-size: 19px;
  font-weight: 700;
  box-shadow: 0 4px 14px rgba(67, 104, 204, 0.36);
}

.send-btn .send-arrow {
  display: inline;
}

.send-btn .mic-icon {
  display: none;
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.85;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.send-btn.is-mic .send-arrow {
  display: none;
}

.send-btn.is-mic .mic-icon {
  display: block;
}

.send-btn:hover:not(:disabled) {
  filter: brightness(1.06);
  border-top-color: rgba(255, 255, 255, 0.62);
}

.send-btn:active:not(:disabled) {
  transform: scale(0.94);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.16);
}

/* EMOJI PANEL */
.emoji-panel {
  display: flex;
  flex-direction: column;
  margin-top: 8px;
  padding: 8px 10px 10px;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.28);
  border-radius: var(--radius-md);
  background: linear-gradient(150deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow-soft);
  animation: menuIn 0.16s ease both;
}

.emoji-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 2px 8px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 6px;
}

.emoji-panel-header span {
  color: var(--muted);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.4px;
}

.emoji-panel-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.emoji-delete-btn,
.emoji-close-btn {
  min-width: 34px;
  height: 28px;
  padding: 0 8px;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface-3);
  color: var(--primary-light);
  font-size: 14px;
  font-weight: 700;
  user-select: none;
  -webkit-user-select: none;
}

@media (hover: hover) {
  .emoji-delete-btn:hover:not(:disabled) {
    background: rgba(240, 122, 142, 0.1);
    border-color: rgba(240, 122, 142, 0.26);
    color: #ffc2ce;
  }
}

.emoji-delete-btn.is-holding,
.emoji-delete-btn.is-red-flash {
  background: rgba(240, 122, 142, 0.2);
  border-color: rgba(240, 122, 142, 0.5);
  color: #ffd6de;
  box-shadow: 0 0 0 2px rgba(240, 122, 142, 0.14);
  transform: scale(0.96);
}

@media (hover: hover) {
  .emoji-close-btn:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.08);
    border-color: var(--soft-rim);
    color: var(--text);
  }
}

.emoji-close-btn:active:not(:disabled) {
  background: rgba(255, 255, 255, 0.14);
  border-color: var(--soft-rim);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
}

.emoji-grid {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 4px;
  max-height: 170px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.22) transparent;
}

.emoji-grid button {
  width: 100%;
  min-width: 0;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: var(--text);
  font-size: 20px;
}

@media (hover: hover) {
  .emoji-grid button:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: var(--border);
  }
}

.emoji-grid button.is-pressed {
  background: rgba(255, 255, 255, 0.14);
  border-color: var(--soft-rim);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
  transform: scale(0.95);
}

/* CUSTOM KEYBOARD */
.stranger-keyboard {
  width: 100%;
  margin-top: 8px;
  padding: 10px 7px 12px;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.28);
  border-radius: var(--radius-md);
  background: linear-gradient(160deg, #171b26, #0e1118);
  box-shadow: var(--shadow-soft);
  user-select: none;
  -webkit-user-select: none;
}

.keyboard-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 6px 8px;
  color: var(--muted);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.4px;
}

.keyboard-header button {
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface-3);
  color: var(--primary-light);
  font-size: 18px;
  font-weight: 700;
  line-height: 1;
  padding: 0;
}

.keyboard-header button:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.1);
  border-color: var(--soft-rim);
  color: #ffffff;
}

.keyboard-header button:active:not(:disabled) {
  transform: translateY(1px);
  background: rgba(255, 255, 255, 0.16);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
}

.keyboard-keys {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.keyboard-row {
  display: flex;
  justify-content: center;
  gap: 5px;
  width: 100%;
}

.keyboard-key {
  flex: 1;
  min-width: 0;
  height: 40px;
  border: 1px solid var(--border);
  border-top-color: rgba(255, 255, 255, 0.14);
  border-radius: 8px;
  background: var(--surface-2);
  color: var(--text);
  font-size: 15px;
  font-weight: 500;
  padding: 0 2px;
}

.keyboard-key:active {
  background: rgba(255, 255, 255, 0.16);
  border-color: var(--soft-rim);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
  transform: translateY(1px);
}

.keyboard-key.special {
  flex: 1.45;
  background: var(--surface-3);
  color: var(--primary-light);
  font-size: 12px;
}

.keyboard-key.delete-key.is-holding,
.keyboard-key.delete-key.is-red-flash {
  background: rgba(240, 122, 142, 0.2);
  border-color: rgba(240, 122, 142, 0.5);
  color: #ffd6de;
  box-shadow: 0 0 0 2px rgba(240, 122, 142, 0.14);
  transform: translateY(1px);
}

.keyboard-key.accent {
  background: linear-gradient(145deg, #3c4356, #252a38);
  border-top-color: rgba(255, 255, 255, 0.36);
  color: #ffffff;
  font-weight: 700;
}

.keyboard-key.accent:active {
  filter: brightness(1.08);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.14);
}

.keyboard-key.space {
  flex: 4.4;
  font-size: 12px;
}

/* BOTTOM TOOLBAR & ACTION MENU */
.bottom-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 9px 2px 0;
}

.privacy-label {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 10px;
}

.privacy-icon {
  color: var(--primary-light);
  font-size: 12px;
}

.chat-actions {
  position: relative;
}

.chat-actions summary {
  list-style: none;
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  color: var(--text);
  font-size: 16px;
  font-weight: 700;
  user-select: none;
  cursor: pointer;
}

.menu-dots {
  line-height: 1;
}

.chat-actions summary::-webkit-details-marker {
  display: none;
}

.chat-actions summary:hover,
.chat-actions[open] summary {
  border-color: var(--soft-rim);
  background: var(--surface-2);
}

.chat-actions summary:active {
  background: rgba(255, 255, 255, 0.12);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
}

.menu-icon {
  color: var(--primary-light);
  letter-spacing: 1.5px;
}

.action-menu {
  position: absolute;
  z-index: 60;
  right: 0;
  top: calc(100% + 8px);
  width: 215px;
  padding: 6px;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.28);
  border-radius: var(--radius-md);
  background: var(--surface-2);
  box-shadow: var(--shadow-float);
  animation: menuIn 0.16s ease both;
}

.action-menu button {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--text);
  text-align: left;
  font-size: 12px;
  font-weight: 600;
}

.action-menu button:hover {
  background: rgba(255, 255, 255, 0.06);
}

.action-menu button:active {
  background: rgba(255, 255, 255, 0.12);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.09);
}

.action-menu-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.action-menu .next-btn .action-menu-icon {
  color: var(--primary-light);
}

.action-menu .end-btn {
  color: var(--danger);
}

.action-menu .end-btn .action-menu-icon {
  color: var(--danger);
}

.group-icon-pill-btn {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 40px !important;
  height: 40px !important;
  padding: 0 !important;
  border-radius: 999px !important;
}

.group-icon-pill-btn svg,
.group-remove-member-btn svg,
.friend-accept-btn svg,
.friend-decline-btn svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.message-reaction-picker button.is-selected {
  background: rgba(59, 130, 246, 0.22);
  box-shadow: inset 0 0 0 1.5px rgba(59, 130, 246, 0.55);
  border-radius: 999px;
}

.message-reaction-picker button.reaction-clear-btn {
  font-size: 13px;
  font-weight: 700;
  color: #ef4444;
  border-left: 1px solid rgba(148, 163, 184, 0.28);
  padding-left: 8px;
  margin-left: 2px;
}

/* ==================================================
   CONTEXT MENU, REACTIONS, PHOTO & VIDEO CARD
================================================== */

.message-context-menu {
  position: absolute;
  z-index: 10050;
  top: 38px;
  left: 6px;
  width: 212px;
  max-width: min(232px, 76vw);
  display: none;
  flex-direction: column;
  gap: 4px;
  padding: 6px;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.28);
  border-radius: 13px;
  background: linear-gradient(160deg, rgba(31, 36, 49, 0.99), rgba(18, 21, 30, 0.99));
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  animation: menuIn 0.14s ease both;
}

.message.mine .message-context-menu {
  left: auto;
  right: 6px;
}

.message-context-option {
  width: 100%;
  min-height: 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 11px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.02);
  color: #f6b6c2;
  font-size: 12px;
  font-weight: 600;
  text-align: left;
}

@media (hover: hover) {
  .message-context-option:hover {
    background: rgba(240, 122, 142, 0.1);
    border-color: rgba(240, 122, 142, 0.22);
    color: #ffd0d8;
  }
}

.message-context-option.expanded {
  background: rgba(240, 122, 142, 0.08);
  border-color: rgba(240, 122, 142, 0.18);
  color: #f9c2cc;
}

.message-context-option.is-red-flash {
  background: rgba(240, 122, 142, 0.2);
  border-color: rgba(240, 122, 142, 0.48);
  color: #ffd6de;
  box-shadow: 0 0 0 2px rgba(240, 122, 142, 0.14);
}

.context-option-label {
  display: inline-flex;
  align-items: center;
  gap: 9px;
}

.context-option-label svg {
  flex-shrink: 0;
  color: var(--danger);
}

.context-chevron {
  flex-shrink: 0;
  opacity: 0.72;
  transition: transform 0.16s ease, opacity 0.16s ease;
}

.message-context-option.expanded .context-chevron {
  transform: rotate(90deg);
  opacity: 1;
}

.message-delete-submenu {
  display: none;
  flex-direction: column;
  gap: 3px;
  margin-top: 2px;
  padding: 5px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  background: rgba(9, 10, 15, 0.82);
}

.delete-choice-btn {
  width: 100%;
  min-height: 36px;
  display: flex;
  align-items: center;
  padding: 8px 10px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: #d6dbe8;
  font-size: 11px;
  font-weight: 600;
  text-align: left;
}

@media (hover: hover) {
  .delete-choice-btn:hover {
    background: rgba(255, 255, 255, 0.08);
    color: #ffffff;
  }
}

.delete-choice-btn:active {
  background: rgba(255, 255, 255, 0.14);
}

.delete-choice-btn.danger-choice {
  color: var(--danger);
}

@media (hover: hover) {
  .delete-choice-btn.danger-choice:hover {
    background: rgba(240, 122, 142, 0.1);
    color: #ffd0d8;
  }
}

.delete-choice-btn.danger-choice.is-red-flash {
  background: rgba(240, 122, 142, 0.2);
  border-color: rgba(240, 122, 142, 0.48);
  color: #ffd6de;
  box-shadow: 0 0 0 2px rgba(240, 122, 142, 0.14);
}

.message-reaction-picker {
  display: none;
  position: fixed;
  z-index: 99999;
  padding: 7px 10px;
  gap: 6px;
  align-items: center;
  white-space: nowrap;
  background: rgba(28, 32, 44, 0.98);
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.28);
  border-radius: 999px;
  box-shadow: var(--shadow-float);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.message-reaction-picker button {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: transparent;
  font-size: 20px;
}

.message-reaction-picker button:hover {
  transform: translateY(-2px) scale(1.1);
  background: rgba(255, 255, 255, 0.08);
}

.message-reaction-picker button:active {
  transform: scale(0.94);
  background: rgba(255, 255, 255, 0.16);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
}

.message-reactions {
  position: absolute;
  z-index: 20;
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 3px;
  margin-top: 0;
  padding: 2px 6px;
  border: 1px solid var(--border-accent);
  border-radius: 999px;
  background: rgba(16, 20, 29, 0.95);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.38);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  white-space: nowrap;
  pointer-events: auto;
  animation: reactionBottomIn 0.15s ease both;
}

.message:not(.mine) .message-reactions {
  bottom: -11px;
  left: 10px;
  right: auto;
}

.message.mine .message-reactions {
  bottom: -22px;
  left: auto;
  right: 8px;
}

.message-reaction-item {
  min-height: 20px;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 0 3px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--muted);
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
}

.message-reaction-item:hover {
  color: var(--text);
  background: rgba(255, 255, 255, 0.06);
}

.message-reaction-item.mine {
  background: transparent;
  border: none;
  color: #ffffff;
}

/* PHOTO & VIDEO CARD IDENTIK DI DALAM BUBBLE */
.photo-message-card,
.video-message-card {
  position: relative;
  width: 100%;
  max-width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--border-accent);
  border-top-color: rgba(255, 255, 255, 0.24);
  border-radius: 12px;
  background: rgba(10, 12, 18, 0.45);
}

.message.mine .photo-message-card,
.message.mine .video-message-card {
  background: rgba(10, 12, 18, 0.28);
  border-color: rgba(255, 255, 255, 0.24);
}

.photo-message-card.is-opened,
.message.video-opened .video-message-card {
  padding: 0;
  border: 1px solid var(--border-accent);
  border-radius: 12px;
  background: rgba(10, 12, 18, 0.35);
  overflow: hidden;
  box-shadow: none;
}

.photo-message-card.is-opened .photo-message-header,
.message.video-opened .video-message-header {
  display: flex;
  min-height: 30px;
  padding: 5px 8px;
  background: rgba(10, 12, 18, 0.42);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 0;
}

.media-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  width: 100%;
}

.media-more-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border: 1px solid transparent;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.06);
  color: #ffffff;
  font-size: 16px;
  line-height: 1;
}

.media-more-btn:hover {
  background: rgba(255, 255, 255, 0.14);
  border-color: var(--border-accent);
}

.photo-message-header,
.video-message-header {
  flex: 1;
  min-width: 0;
  min-height: 26px;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 0;
  border-radius: 7px;
  padding: 2px 4px;
  background: transparent;
  color: var(--text);
  text-align: left;
}

.photo-message-header:hover:not(:disabled),
.video-message-header:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.06);
}

.message.mine .photo-message-header,
.message.mine .video-message-header {
  color: #ffffff;
}

.photo-message-icon {
  color: var(--primary-light);
  font-size: 15px;
  flex-shrink: 0;
}

.message.mine .photo-message-icon {
  color: #ffffff;
}

.photo-message-title {
  flex: 1;
  font-size: 11px;
  font-weight: 700;
}

.photo-message-arrow {
  color: var(--muted);
  font-size: 18px;
  flex-shrink: 0;
}

.message.mine .photo-message-arrow {
  color: rgba(255, 255, 255, 0.82);
}

.photo-view,
.video-view {
  margin-top: 7px;
  font-size: 11px;
  color: var(--muted);
}

.photo-view:empty,
.video-view:empty {
  display: none;
}

.photo-message-card.is-opened .photo-view,
.message.video-opened .video-view {
  margin-top: 0;
  display: block;
  width: 100%;
  height: auto;
}

.photo-view img {
  display: block;
  width: 100%;
  height: auto;
  max-width: 100%;
  max-height: none;
  object-fit: contain;
  border-radius: 0;
  background: var(--bg);
}

.photo-expired,
.video-message-error {
  padding: 5px 0 1px;
  color: var(--danger);
  font-size: 10px;
  text-align: center;
}

.video-message-player {
  display: block;
  width: 100%;
  height: auto;
  max-width: 100%;
  max-height: none;
  border-radius: 0;
  background: #000;
}

.photo-fullscreen {
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  flex-direction: column;
  background: rgba(5, 6, 10, 0.97);
  overflow: hidden;
}

.photo-fullscreen-btn {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 100001;
  width: 42px;
  height: 42px;
  border: 1px solid var(--soft-rim);
  border-radius: 50%;
  background: var(--surface-2);
  color: var(--text);
  font-size: 24px;
}

.photo-fullscreen-btn:active {
  background: rgba(255, 255, 255, 0.16);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.12);
}

.photo-fullscreen-stage {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  touch-action: none;
}

.photo-fullscreen-image {
  width: 100%;
  height: 100%;
  max-width: 100vw;
  max-height: 100vh;
  max-height: 100dvh;
  object-fit: contain;
  border-radius: 0;
  touch-action: none;
}

/* ==================================================
   MODAL
================================================== */

.app-modal {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
}

.modal-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(5, 6, 10, 0.84);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  animation: fadeIn 0.18s ease both;
}

.modal-box {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 420px;
  max-height: 84vh;
  max-height: 84dvh;
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-top-color: rgba(255, 255, 255, 0.24);
  border-radius: 24px;
  background:
    radial-gradient(ellipse 85% 38% at 50% 0%, rgba(90, 135, 242, 0.12), transparent 72%),
    rgba(13, 16, 26, 0.92);
  backdrop-filter: blur(22px) saturate(135%);
  -webkit-backdrop-filter: blur(22px) saturate(135%);
  box-shadow:
    0 28px 68px rgba(0, 0, 0, 0.72),
    inset 0 1px 0 rgba(255, 255, 255, 0.14);
  overflow: hidden;
  animation: modalIn 0.2s ease both;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  flex-shrink: 0;
}

.modal-header h2 {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.2px;
}

.modal-close {
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  color: var(--text);
  font-size: 18px;
}

.modal-close:active {
  background: rgba(255, 255, 255, 0.14);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
}

.modal-body {
  padding: 16px 18px;
  overflow-y: auto;
  overscroll-behavior: contain;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.75;
}

.modal-body p {
  margin-bottom: 12px;
}

.modal-body h3 {
  margin: 16px 0 6px;
  color: var(--text);
  font-family: 'Outfit', sans-serif;
  font-size: 13px;
}

.modal-body h3:first-child {
  margin-top: 0;
}

.modal-body .legal-meta {
  margin-bottom: 14px;
  color: var(--primary-light);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.2px;
}

.modal-body .legal-brand {
  margin-top: 16px;
  color: var(--primary-light);
  font-weight: 800;
  letter-spacing: 2px;
  text-align: center;
}

.modal-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 14px 20px 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  flex-shrink: 0;
}

.modal-action-btn {
  flex: 1;
  min-height: 42px;
  padding: 10px 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  color: var(--text);
  font-family: 'Space Grotesk', sans-serif;
  font-size: 12px;
  font-weight: 700;
}

.modal-action-btn:active {
  transform: scale(0.985);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.12);
}

.modal-action-btn.primary {
  border-color: rgba(117, 158, 255, 0.45);
  border-top-color: rgba(255, 255, 255, 0.45);
  background: linear-gradient(135deg, #5a87f2 0%, #4368cc 100%);
  color: #ffffff;
}

.modal-action-btn.danger {
  border: 1px solid rgba(255, 194, 206, 0.35);
  background: linear-gradient(120deg, #d6647c, #ae425b);
  color: #ffffff;
}

.modal-action-btn.danger:active {
  box-shadow: 0 0 0 2px rgba(240, 122, 142, 0.22);
}

.modal-action-btn.report-choice {
  flex: 1 1 100%;
  text-align: left;
}

/* ==================================================
   ANIMATIONS & RESPONSIVE
================================================== */

@keyframes homeStatusIn {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes homeStatusOut {
  from {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translateY(-6px) scale(0.96);
  }
}

@keyframes voicePulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(0.85); }
}

@keyframes screenEnter {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes headerEnter {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes messageIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes typingAppear {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes typingBounce {
  0%, 60%, 100% { opacity: 0.35; transform: translateY(0); }
  30% { opacity: 1; transform: translateY(-3px); }
}

@keyframes menuIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes replyAppear {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes modalIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes reactionBottomIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes onlinePulse {
  0%, 100% { box-shadow: 0 0 4px rgba(95, 215, 166, 0.25); }
  50% { box-shadow: 0 0 9px rgba(95, 215, 166, 0.55); }
}

@keyframes waveBarBounce {
  0%, 100% { height: 7px; opacity: 0.55; }
  50% { height: 20px; opacity: 1; }
}

@keyframes searchRadarPing {
  0% {
    opacity: 0.9;
    transform: scale(0.45);
  }
  100% {
    opacity: 0;
    transform: scale(1.65);
  }
}

@keyframes searchCardPulse {
  0%, 100% { box-shadow: 0 10px 24px rgba(200, 57, 85, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.24); }
  50% { box-shadow: 0 14px 30px rgba(224, 82, 107, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.36); }
}

@keyframes orbFloatOne {
  0% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(42px, 28px) scale(1.08); }
  100% { transform: translate(16px, -22px) scale(0.96); }
}

@keyframes orbFloatTwo {
  0% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(-46px, -26px) scale(1.1); }
  100% { transform: translate(-18px, 34px) scale(0.95); }
}

@keyframes orbFloatThree {
  0% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(34px, -28px) scale(1.06); }
  100% { transform: translate(-24px, -12px) scale(0.98); }
}

@media (max-width: 380px) {
  .app { padding-left: 14px; padding-right: 14px; }
  .home h1 { font-size: 38px; letter-spacing: -1.8px; }
  .auth-title { font-size: 32px; letter-spacing: -1px; }
  .emoji-grid { grid-template-columns: repeat(7, minmax(0, 1fr)); }
  .keyboard-key { height: 38px; font-size: 14px; }
}

@media (min-width: 700px) {
  body { padding: 24px 0; }
  .app {
    max-width: 620px;
    min-height: calc(100vh - 48px);
    min-height: calc(100dvh - 48px);
    padding: 0 24px;
    border: 1px solid var(--border-accent);
    border-top-color: rgba(255, 255, 255, 0.28);
    border-radius: var(--radius-xl);
    background: rgba(14, 17, 24, 0.72);
    box-shadow: var(--shadow-float);
  }
  #chatScreen { border-radius: var(--radius-lg); }
  .message { max-width: 72%; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}


/* ==================================================
   FUTURISTIC CYAN-VIOLET NEON + MINIMALIST OBSIDIAN
================================================== */

:root {
  --bg: #070a12;
  --bg-elevated: #0c101d;
  --surface: #111728;
  --surface-2: #161e33;
  --surface-3: #1e2842;
  --neon-cyan: #22d3ee;
  --neon-blue: #3b82f6;
  --neon-violet: #8b5cf6;
  --neon-gradient: linear-gradient(105deg, #22d3ee 0%, #4f6df5 52%, #8b5cf6 100%);
}

body {
  background:
    radial-gradient(ellipse 75% 42% at 50% -8%, rgba(34, 211, 238, 0.11), transparent 62%),
    radial-gradient(circle at 86% 85%, rgba(139, 92, 246, 0.08), transparent 46%),
    var(--bg);
}

/* Modals & Auth Card (Ref 1000329072.jpg) */
.auth-card,
.modal-box {
  border: 1px solid rgba(56, 189, 248, 0.18);
  border-top-color: rgba(34, 211, 238, 0.36);
  border-radius: 22px;
  background:
    radial-gradient(ellipse 80% 35% at 50% 0%, rgba(34, 211, 238, 0.1), transparent 70%),
    rgba(13, 18, 31, 0.94);
  box-shadow:
    0 24px 64px rgba(0, 0, 0, 0.78),
    0 0 28px rgba(34, 211, 238, 0.06);
}

.auth-label {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.3px;
  text-transform: uppercase;
  color: var(--neon-cyan);
}

.auth-input,
.auth-textarea {
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 13px;
  background: #131b2e;
}

.auth-input:focus,
.auth-textarea:focus {
  border-color: rgba(34, 211, 238, 0.65);
  box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.14);
}

.auth-primary-btn,
.modal-action-btn.primary {
  border: none;
  border-radius: 14px;
  background: var(--neon-gradient);
  color: #ffffff;
  font-weight: 700;
  letter-spacing: 0.6px;
  box-shadow:
    0 8px 26px rgba(59, 130, 246, 0.34),
    0 0 18px rgba(34, 211, 238, 0.22);
}

.auth-primary-btn:hover:not(:disabled),
.modal-action-btn.primary:hover:not(:disabled) {
  filter: brightness(1.07);
}

/* Hub Profile & Room Cards (Ref 1000329074.jpg) */
.profile-summary-card {
  border: 1px solid rgba(56, 189, 248, 0.2);
  border-top-color: rgba(34, 211, 238, 0.35);
  border-radius: 20px;
  background:
    radial-gradient(circle at 18% 20%, rgba(34, 211, 238, 0.1), transparent 55%),
    linear-gradient(155deg, rgba(22, 30, 51, 0.94), rgba(13, 18, 31, 0.98));
}

.profile-summary-card .avatar-preview-circle.large {
  border: 2px solid rgba(34, 211, 238, 0.55);
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.22);
}

.profile-stat-item {
  border: 1px solid rgba(56, 189, 248, 0.14);
  border-top-color: rgba(255, 255, 255, 0.18);
  background: linear-gradient(155deg, rgba(20, 27, 46, 0.92), rgba(12, 16, 29, 0.96));
}

.mode-btn.chat-mode {
  border: 1px solid rgba(56, 189, 248, 0.35);
  border-top-color: rgba(255, 255, 255, 0.45);
  background: linear-gradient(115deg, #1d74f5 0%, #3b5ef5 55%, #6347eb 100%);
  box-shadow:
    0 12px 28px rgba(45, 118, 245, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

/* Chat Bubbles & Composer (Ref 1000329073.jpg) */
.message {
  background: #192136;
  border-color: rgba(255, 255, 255, 0.07);
}

.message.mine {
  border: 1px solid rgba(56, 189, 248, 0.32);
  border-top-color: rgba(255, 255, 255, 0.35);
  background: linear-gradient(135deg, #2185ff 0%, #1668e3 100%);
  box-shadow: 0 6px 18px rgba(29, 116, 245, 0.28);
}

.attach-btn {
  border-color: rgba(56, 189, 248, 0.35);
  background: linear-gradient(135deg, #2185ff, #1668e3);
  color: #ffffff;
}

.send-btn {
  border-color: rgba(56, 189, 248, 0.4);
  background: linear-gradient(135deg, #22d3ee 0%, #2575fc 100%);
  box-shadow: 0 4px 14px rgba(34, 211, 238, 0.28);
}


/* ==================================================
   IG DM STYLE COMPACT PILL BUBBLES + EXTERNAL AVATAR
================================================== */

.messages {
  padding: 8px 6px 12px;
  gap: 7px;
}

.message {
  max-width: calc(78% - 34px);
  padding: 6px 12px 5px;
  border-radius: 18px 18px 18px 6px;
}

.message:not(.mine) {
  margin-left: 34px;
}

.message.mine {
  margin-right: 34px;
  border-radius: 18px 18px 6px 18px;
}

.message-sender-bar {
  margin-bottom: 1px;
  gap: 0;
}

.message-sender-avatar {
  position: absolute;
  bottom: 1px;
  width: 26px;
  height: 26px;
  border: 1.5px solid rgba(56, 189, 248, 0.42);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);
}

.message:not(.mine) .message-sender-avatar {
  left: -34px;
}

.message.mine .message-sender-avatar {
  right: -34px;
}

.message-sender-name {
  font-size: 9.5px;
  font-weight: 700;
  opacity: 0.78;
  line-height: 1.15;
}

.message.has-photo,
.message.has-video,
.message.has-voice,
.message.mine.has-photo,
.message.mine.has-video,
.message.mine.has-voice {
  width: min(220px, 68vw);
  max-width: min(220px, 68vw);
}

/* Hide sender name inside chat bubbles (keep external circular avatar only) */
.message-sender-name {
  display: none !important;
}

.message-sender-bar {
  margin: 0 !important;
  padding: 0 !important;
  height: 0;
  border: none !important;
}


/* ==================================================
   SETTINGS LINKS, BLOCKED USERS & LIGHT MODE THEME
================================================== */

.settings-links-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}

.settings-link-pill {
  flex: 1 1 auto;
  min-height: 34px;
  padding: 6px 10px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  color: var(--muted);
  font-family: 'Space Grotesk', sans-serif;
  font-size: 11px;
  font-weight: 600;
}

.settings-link-pill:hover {
  color: var(--text);
  border-color: var(--border-accent);
}

.blocked-users-box {
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.03);
}

.blocked-empty-text {
  margin: 0 !important;
  font-size: 11.5px;
  color: var(--muted);
  text-align: center;
}

.blocked-users-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.blocked-user-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
}

.blocked-user-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.blocked-user-meta strong {
  font-size: 12px;
  color: var(--text);
}

.blocked-user-meta code {
  font-size: 10px;
  color: var(--muted);
}

.unblock-user-btn {
  padding: 5px 10px;
  border: 1px solid var(--border-accent);
  border-radius: 999px;
  background: transparent;
  color: var(--text);
  font-size: 10.5px;
  font-weight: 700;
}

/* LIGHT MODE THEME */
:root[data-theme="light"] {
  color-scheme: light;
  --bg: #f3f6fc;
  --bg-elevated: #ffffff;
  --surface: #ffffff;
  --surface-2: #f8fafc;
  --surface-3: #e2e8f0;
  --text: #0f172a;
  --muted: #475569;
  --subtle: #94a3b8;
  --border: rgba(15, 23, 42, 0.1);
  --border-accent: rgba(15, 23, 42, 0.16);
  --top-rim: rgba(255, 255, 255, 0.9);
  --shadow-soft: 0 8px 22px rgba(15, 23, 42, 0.07);
  --shadow-float: 0 20px 50px rgba(15, 23, 42, 0.14);
}

:root[data-theme="light"] body {
  background:
    radial-gradient(ellipse 75% 42% at 50% -8%, rgba(59, 130, 246, 0.12), transparent 62%),
    var(--bg);
}

:root[data-theme="light"] .hub-brand-wordmark,
:root[data-theme="light"] .hub-display-name,
:root[data-theme="light"] .profile-stat-value,
:root[data-theme="light"] .chat-brand-text h2,
:root[data-theme="light"] .modal-header h2,
:root[data-theme="light"] .auth-panel-head h2 {
  color: #0f172a;
}

:root[data-theme="light"] .profile-summary-card,
:root[data-theme="light"] .profile-stat-item,
:root[data-theme="light"] .mode-btn:not(.chat-mode),
:root[data-theme="light"] .auth-card,
:root[data-theme="light"] .modal-box {
  background: #ffffff;
  border-color: rgba(15, 23, 42, 0.1);
  color: #0f172a;
}

:root[data-theme="light"] .mode-btn:not(.chat-mode) .mode-text small,
:root[data-theme="light"] .mode-btn:not(.chat-mode) .mode-icon,
:root[data-theme="light"] .mode-btn:not(.chat-mode) .mode-arrow {
  color: #475569;
}

:root[data-theme="light"] .auth-input,
:root[data-theme="light"] .auth-textarea,
:root[data-theme="light"] .chat-input,
:root[data-theme="light"] .profile-section-toggle-btn,
:root[data-theme="light"] .keyboard-choice-btn {
  background: #f1f5f9;
  color: #0f172a;
  border-color: rgba(15, 23, 42, 0.12);
}

:root[data-theme="light"] .chat-header {
  background: rgba(255, 255, 255, 0.88);
}

:root[data-theme="light"] .message:not(.mine) {
  background: #ffffff;
  color: #0f172a;
  border-color: rgba(15, 23, 42, 0.1);
}

:root[data-theme="light"] .message:not(.mine) .message-time {
  color: #64748b;
}

:root[data-theme="light"] .auth-label {
  color: #0284c7;
}


/* ==================================================
   LIGHT MODE COMPLETE POLISH (FIX ALL CONTRAST & SURFACES)
================================================== */

:root[data-theme="light"] .auth-visual-stage {
  background:
    radial-gradient(ellipse 75% 65% at 50% 18%, rgba(59, 130, 246, 0.2), transparent 72%),
    radial-gradient(ellipse 90% 80% at 50% 5%, rgba(99, 102, 241, 0.14), transparent 75%);
}

:root[data-theme="light"] .auth-glow-rib {
  background: linear-gradient(
    180deg,
    rgba(99, 102, 241, 0.16) 0%,
    rgba(59, 130, 246, 0.08) 55%,
    rgba(243, 246, 252, 0.9) 100%
  );
  border-top: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 4px 14px rgba(59, 130, 246, 0.08);
}

:root[data-theme="light"] .auth-center-brand-name {
  color: #0f172a;
  text-shadow: 0 2px 12px rgba(255, 255, 255, 0.9);
}

:root[data-theme="light"] .auth-title {
  color: #0f172a;
}

:root[data-theme="light"] .auth-title span {
  background: linear-gradient(105deg, #2563eb 0%, #6366f1 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

:root[data-theme="light"] .auth-btn-outline {
  border: 1px solid rgba(15, 23, 42, 0.18);
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
}

:root[data-theme="light"] .auth-btn-solid {
  border: none;
  background: linear-gradient(105deg, #2563eb 0%, #4f46e5 100%);
  color: #ffffff;
  box-shadow: 0 10px 24px rgba(37, 99, 235, 0.25);
}

:root[data-theme="light"] .hub-bio-text,
:root[data-theme="light"] .id-chip-btn {
  color: #475569;
}

:root[data-theme="light"] .id-chip-btn {
  background: #f1f5f9;
  border-color: rgba(15, 23, 42, 0.1);
}

:root[data-theme="light"] .edit-profile-icon-btn,
:root[data-theme="light"] .hub-settings-btn {
  background: #f1f5f9;
  border-color: rgba(15, 23, 42, 0.1);
  color: #334155;
}

:root[data-theme="light"] .bottom-panel {
  background: linear-gradient(
    to top,
    #f3f6fc 84%,
    rgba(243, 246, 252, 0.92) 94%,
    transparent 100%
  );
}

:root[data-theme="light"] .chat-back-btn,
:root[data-theme="light"] .chat-actions summary,
:root[data-theme="light"] .emoji-toggle-btn {
  background: #f1f5f9;
  border-color: rgba(15, 23, 42, 0.1);
  color: #334155;
}

:root[data-theme="light"] .emoji-toggle-btn svg {
  stroke: #334155;
}

:root[data-theme="light"] .message:not(.mine) .message-reply {
  border-left-color: #3b82f6;
  background: #f1f5f9;
  color: #334155;
}

:root[data-theme="light"] .reply-preview,
:root[data-theme="light"] .photo-preview {
  background: #ffffff;
  color: #0f172a;
  border-color: rgba(15, 23, 42, 0.12);
  border-left-color: #3b82f6;
}

:root[data-theme="light"] .emoji-panel {
  background: #ffffff;
  border-color: rgba(15, 23, 42, 0.1);
}

:root[data-theme="light"] .emoji-delete-btn,
:root[data-theme="light"] .emoji-close-btn {
  background: #f1f5f9;
  border-color: rgba(15, 23, 42, 0.12);
  color: #0f172a !important;
}

:root[data-theme="light"] .stranger-keyboard {
  background: #e2e8f0;
  border-color: rgba(15, 23, 42, 0.12);
}

:root[data-theme="light"] .keyboard-header {
  color: #475569;
}

:root[data-theme="light"] .keyboard-header button {
  background: #ffffff;
  border-color: rgba(15, 23, 42, 0.12);
  color: #0f172a;
}

:root[data-theme="light"] .keyboard-key {
  background: #ffffff;
  border-color: rgba(15, 23, 42, 0.1);
  color: #0f172a !important;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}

:root[data-theme="light"] .keyboard-key.special,
:root[data-theme="light"] .keyboard-key.is-special,
:root[data-theme="light"] .keyboard-key.wide,
:root[data-theme="light"] .keyboard-key.key-action {
  background: #cbd5e1;
  color: #0f172a !important;
}

:root[data-theme="light"] .keyboard-key.key-enter {
  background: linear-gradient(135deg, #2563eb, #4f46e5);
  color: #ffffff !important;
}

:root[data-theme="light"] .message-reaction-item {
  background: #ffffff;
  border-color: rgba(15, 23, 42, 0.12);
  color: #0f172a;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.1);
}

:root[data-theme="light"] .message-reaction-item.mine {
  background: #dbeafe;
  border-color: #93c5fd;
  color: #1d4ed8;
}

:root[data-theme="light"] .message-context-menu,
:root[data-theme="light"] .action-menu,
:root[data-theme="light"] .attach-menu,
:root[data-theme="light"] .message-reaction-picker {
  background: #ffffff;
  border-color: rgba(15, 23, 42, 0.12);
  color: #0f172a;
}

:root[data-theme="light"] .message-context-option,
:root[data-theme="light"] .action-menu button,
:root[data-theme="light"] .attach-menu-item {
  color: #0f172a;
}


/* ==================================================
   LIGHT MODE CONTRAST & SHADOW REFINEMENT
================================================== */

:root[data-theme="light"] .profile-summary-card {
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05) !important;
}

:root[data-theme="light"] .profile-stat-item,
:root[data-theme="light"] .mode-btn:not(.chat-mode) {
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.05) !important;
}

:root[data-theme="light"] .hub-access-badge {
  background: #d1fae5;
  border-color: #a7f3d0;
  color: #047857;
}

:root[data-theme="light"] .mode-btn.chat-mode,
:root[data-theme="light"] .mode-btn.chat-mode .mode-text strong,
:root[data-theme="light"] .mode-btn.chat-mode .mode-text small,
:root[data-theme="light"] .mode-btn.chat-mode .mode-icon,
:root[data-theme="light"] .mode-btn.chat-mode .mode-arrow,
:root[data-theme="light"] .stranger-chat-card.is-searching .mode-btn.chat-mode,
:root[data-theme="light"] .stranger-chat-card.is-searching .mode-text strong,
:root[data-theme="light"] .stranger-chat-card.is-searching .mode-text small,
:root[data-theme="light"] .stranger-chat-card.is-searching .mode-arrow {
  color: #ffffff !important;
}

:root[data-theme="light"] .inside-cancel-btn {
  background: rgba(255, 255, 255, 0.18) !important;
  border-color: rgba(255, 255, 255, 0.42) !important;
  color: #ffffff !important;
}

:root[data-theme="light"] .chat-notice,
:root[data-theme="light"] .home-status-toast {
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.12) !important;
  color: #334155 !important;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.08) !important;
}

:root[data-theme="light"] .status {
  color: #475569;
}

:root[data-theme="light"] .message-reactions {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
}

:root[data-theme="light"] .coming-soon-badge {
  background: #f1f5f9;
  border-color: rgba(15, 23, 42, 0.12);
  color: #475569;
}


/* ==================================================
   CLEAN REACTION PILLS & LIGHT MODE VOICE NOTE CARD
================================================== */

.message:not(.mine).has-reactions,
.message.mine.has-reactions {
  margin-bottom: 16px !important;
  padding-bottom: 10px !important;
}

.message:not(.mine) .message-reactions {
  bottom: -12px !important;
  left: 10px !important;
  right: auto !important;
}

.message.mine .message-reactions {
  bottom: -12px !important;
  right: 10px !important;
  left: auto !important;
}

:root[data-theme="light"] .message-reactions {
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.12) !important;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.1) !important;
  padding: 2px 7px !important;
}

:root[data-theme="light"] .message-reaction-item {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  color: #334155 !important;
  padding: 0 3px !important;
}

:root[data-theme="light"] .message-reaction-item.mine {
  background: transparent !important;
  border: none !important;
  color: #2563eb !important;
}

:root[data-theme="light"] .message:not(.mine) .voice-message-card {
  background: #f1f5f9;
  border-color: rgba(15, 23, 42, 0.1);
}

:root[data-theme="light"] .message:not(.mine) .voice-play-btn {
  background: #2563eb;
  color: #ffffff;
}

:root[data-theme="light"] .message:not(.mine) .voice-time-label,
:root[data-theme="light"] .message:not(.mine) .voice-badge-label {
  color: #475569;
}


/* ==================================================
   LIGHT MODE PREVIEW BARS, MENUS & STRUCTURED MODALS
================================================== */

:root[data-theme="light"] .photo-preview,
:root[data-theme="light"] .photo-preview-info,
:root[data-theme="light"] #photoFileName,
:root[data-theme="light"] #videoFileName,
:root[data-theme="light"] .reply-preview,
:root[data-theme="light"] .reply-sender,
:root[data-theme="light"] .reply-text {
  background: #ffffff !important;
  color: #0f172a !important;
  border-color: rgba(15, 23, 42, 0.12) !important;
}

:root[data-theme="light"] .photo-preview svg,
:root[data-theme="light"] .photo-preview button,
:root[data-theme="light"] .cancel-reply-btn {
  color: #334155 !important;
  stroke: #334155 !important;
}

:root[data-theme="light"] .action-menu button,
:root[data-theme="light"] .action-menu button span,
:root[data-theme="light"] .attach-menu-item,
:root[data-theme="light"] .attach-menu-item svg,
:root[data-theme="light"] .message-context-option {
  color: #0f172a !important;
}

:root[data-theme="light"] .generated-id-box {
  background: #f1f5f9;
  border-color: rgba(15, 23, 42, 0.12);
}

:root[data-theme="light"] .generated-id-code {
  color: #047857;
}

:root[data-theme="light"] .auth-secondary-btn,
:root[data-theme="light"] .saved-id-chip {
  background: #f1f5f9;
  border-color: rgba(15, 23, 42, 0.12);
  color: #0f172a;
}

:root[data-theme="light"] .auth-ghost-btn {
  color: #dc2626;
}

:root[data-theme="light"] .modal-close {
  background: #f1f5f9;
  border-color: rgba(15, 23, 42, 0.12);
  color: #0f172a;
}

:root[data-theme="light"] .modal-action-btn:not(.primary):not(.danger) {
  background: #f1f5f9;
  border-color: rgba(15, 23, 42, 0.12);
  color: #0f172a;
}

/* Edit Profile & Settings Structured Layout (Ref 1000330255 & 1000330254) */
.edit-photo-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface-2);
}

.edit-photo-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.edit-photo-meta strong {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 13px;
  color: var(--text);
}

.edit-photo-meta p {
  margin: 0 !important;
  font-size: 11px;
  line-height: 1.4;
  color: var(--muted);
}

.field-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  margin-bottom: 4px;
}

.field-label-row .auth-label {
  margin: 0;
}

.field-char-counter {
  font-size: 10.5px;
  font-weight: 600;
  color: var(--muted);
}

.settings-profile-strip {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 11px 12px;
  margin-bottom: 6px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface-2);
}

.avatar-preview-circle.small {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
}

.settings-strip-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.settings-strip-meta strong {
  font-family: 'Space Grotesk', monospace;
  font-size: 12.5px;
  color: var(--text);
}

.settings-id-badge {
  width: fit-content;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.12);
  color: #2563eb;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.6px;
}

.compact-btn {
  min-height: 30px !important;
  padding: 4px 11px !important;
  font-size: 11px !important;
  border-radius: 999px !important;
}

.settings-group-title {
  margin: 10px 2px 4px !important;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  color: var(--muted);
}


/* ==================================================
   ICON BUTTONS, SETTINGS SUB-PAGES & LIGHT MODE BOXES
================================================== */

.icon-only-btn {
  width: 42px;
  min-width: 42px !important;
  height: 42px;
  padding: 0 !important;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.btn-svg-icon {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.settings-subpage-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  margin-bottom: 4px;
  border-bottom: 1px solid var(--border);
}

.settings-back-btn {
  padding: 6px 12px;
  border: 1px solid var(--border-accent);
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--text);
  font-family: 'Space Grotesk', sans-serif;
  font-size: 11.5px;
  font-weight: 700;
}

.settings-subpage-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--muted);
}

.settings-info-content {
  padding-top: 4px;
}

:root[data-theme="light"] .password-change-box,
:root[data-theme="light"] .keyboard-choice-box,
:root[data-theme="light"] .blocked-users-box,
:root[data-theme="light"] .edit-photo-card,
:root[data-theme="light"] .settings-profile-strip {
  background: #f8fafc !important;
  border: 1px solid rgba(15, 23, 42, 0.09) !important;
}

:root[data-theme="light"] .saved-id-chip {
  background: #f1f5f9 !important;
  border: 1px solid rgba(15, 23, 42, 0.14) !important;
  color: #0f172a !important;
}

:root[data-theme="light"] .avatar-preview-circle {
  background: #e2e8f0 !important;
  border-color: rgba(15, 23, 42, 0.12) !important;
}

:root[data-theme="light"] .avatar-fallback {
  color: #475569 !important;
}

:root[data-theme="light"] .keyboard-choice-btn.is-selected {
  background: linear-gradient(135deg, #2563eb, #4f46e5) !important;
  border-color: transparent !important;
  color: #ffffff !important;
}


/* ==================================================
   LIGHT MODE MEDIA CARDS (VN, PHOTO, VIDEO) & TIMESTAMPS
================================================== */

:root[data-theme="light"] .message:not(.mine).has-photo .message-time,
:root[data-theme="light"] .message:not(.mine).has-video .message-time,
:root[data-theme="light"] .message:not(.mine).has-voice .message-time {
  background: transparent !important;
  color: #64748b !important;
}

:root[data-theme="light"] .message.mine.has-photo .message-time,
:root[data-theme="light"] .message.mine.has-video .message-time,
:root[data-theme="light"] .message.mine.has-voice .message-time {
  background: transparent !important;
  color: rgba(255, 255, 255, 0.85) !important;
}

:root[data-theme="light"] .message:not(.mine) .photo-message-card,
:root[data-theme="light"] .message:not(.mine) .video-message-card {
  background: #f1f5f9 !important;
  border-color: rgba(15, 23, 42, 0.1) !important;
  color: #0f172a !important;
}

:root[data-theme="light"] .message.mine .voice-message-card,
:root[data-theme="light"] .message.mine .photo-message-card,
:root[data-theme="light"] .message.mine .video-message-card {
  background: rgba(255, 255, 255, 0.16) !important;
  border-color: rgba(255, 255, 255, 0.28) !important;
  color: #ffffff !important;
}


.icon-trash-btn {
  width: 38px !important;
  min-width: 38px !important;
  height: 38px !important;
  padding: 0 !important;
  display: inline-grid !important;
  place-items: center;
  border-radius: 12px !important;
  border: 1px solid rgba(220, 38, 38, 0.22) !important;
  background: rgba(220, 38, 38, 0.08) !important;
  color: #dc2626 !important;
  flex-shrink: 0;
}

.icon-trash-btn:hover:not(:disabled) {
  background: rgba(220, 38, 38, 0.14) !important;
  border-color: rgba(220, 38, 38, 0.36) !important;
}


/* ==================================================
   2-WAY TIMESTAMP & NON-OVERLAPPING REACTIONS
================================================== */

.message:not(.mine) .message-time {
  text-align: right !important;
}

.message.mine .message-time {
  text-align: left !important;
}

.message:not(.mine) .message-reactions {
  left: 10px !important;
  right: auto !important;
  bottom: -12px !important;
}

.message.mine .message-reactions {
  right: 10px !important;
  left: auto !important;
  bottom: -12px !important;
}

.message:not(.mine).has-reactions,
.message.mine.has-reactions {
  min-width: 82px;
  padding-bottom: 14px !important;
  margin-bottom: 18px !important;
}

@import url('https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600;6..72,700&display=swap');

/* ==================================================
   MINIMALIST ICONS, SERIF ACCENTS, GROUPED DIVIDERS & DELETE SUBMENU FIX
================================================== */

.auth-title,
.hub-brand-wordmark,
.chat-brand-text h2,
.modal-header h2,
.auth-panel-head h2 {
  font-family: 'Newsreader', Georgia, serif !important;
  letter-spacing: -0.2px !important;
}

.icon-only-btn {
  width: 36px !important;
  min-width: 36px !important;
  height: 36px !important;
  border-radius: 11px !important;
}

.icon-trash-btn {
  width: 34px !important;
  min-width: 34px !important;
  height: 34px !important;
  border-radius: 10px !important;
}

.btn-svg-icon {
  width: 15px !important;
  height: 15px !important;
}

.edit-profile-icon-btn,
.hub-settings-btn {
  width: 32px !important;
  height: 32px !important;
  border-radius: 10px !important;
}

.edit-profile-icon-btn svg,
.hub-settings-btn svg {
  width: 15px !important;
  height: 15px !important;
}

.settings-group-card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface-2);
  overflow: hidden;
}

.settings-group-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  border: none;
  border-bottom: 1px solid var(--border);
  background: transparent;
  color: var(--text);
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  font-weight: 600;
  text-align: left;
}

.settings-group-row:last-child {
  border-bottom: none;
}

.settings-group-row:hover {
  background: rgba(15, 23, 42, 0.04);
}

.settings-row-chevron {
  font-size: 16px;
  color: var(--muted);
  line-height: 1;
}

:root[data-theme="light"] .message-delete-submenu {
  background: #f8fafc !important;
  border: 1px solid rgba(15, 23, 42, 0.08) !important;
}

:root[data-theme="light"] .delete-choice-btn {
  color: #0f172a !important;
}

:root[data-theme="light"] .delete-choice-btn.danger,
:root[data-theme="light"] .delete-choice-btn:last-child {
  color: #dc2626 !important;
}

:root[data-theme="light"] .settings-back-btn {
  background: #f1f5f9 !important;
  border-color: rgba(15, 23, 42, 0.12) !important;
  color: #0f172a !important;
}


/* ==================================================
   CLEAN SLATE LABELS TIGHTLY PAIRED WITH INPUT BOXES
================================================== */

:root[data-theme="light"] .auth-label {
  font-family: 'DM Sans', sans-serif !important;
  font-size: 11.5px !important;
  font-weight: 600 !important;
  letter-spacing: 0 !important;
  text-transform: none !important;
  color: #334155 !important;
  margin: 6px 0 4px 2px !important;
}

:root[data-theme="light"] .field-label-row {
  margin: 8px 2px 4px 2px !important;
}

:root[data-theme="light"] .field-label-row .auth-label {
  margin: 0 !important;
}

:root[data-theme="light"] .auth-input,
:root[data-theme="light"] .auth-textarea {
  background: #f8fafc !important;
  border: 1px solid rgba(15, 23, 42, 0.14) !important;
  color: #0f172a !important;
}

:root[data-theme="light"] .auth-input:focus,
:root[data-theme="light"] .auth-textarea:focus {
  background: #ffffff !important;
  border-color: #3b82f6 !important;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12) !important;
}


/* ==================================================
   EDITORIAL MINIMALIST + BOTTOM SHEET REDESIGN
   Single Accent (#2563eb), Zero Box-in-Box Clutter
================================================== */

:root[data-theme="light"] {
  --bg: #f8fafc;
  --surface: #ffffff;
  --surface-2: #f1f5f9;
  --text: #0f172a;
  --muted: #64748b;
  --border: rgba(15, 23, 42, 0.08);
  --border-accent: rgba(15, 23, 42, 0.14);
}

:root[data-theme="light"] body {
  background: #f8fafc !important;
}

/* 1. EDITORIAL AUTH SCREEN */
.editorial-auth-shell {
  justify-content: space-between !important;
  padding-top: max(22px, env(safe-area-inset-top)) !important;
  padding-bottom: max(22px, env(safe-area-inset-bottom)) !important;
}

.editorial-auth-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.editorial-auth-top .auth-brand-mark {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #0f172a;
}

.editorial-tag {
  padding: 5px 10px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  border-radius: 999px;
  background: #ffffff;
  color: #475569;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
}

.editorial-auth-hero {
  margin: auto 0;
  padding: 20px 0 !important;
}

.editorial-auth-hero .auth-title {
  font-size: clamp(36px, 10vw, 48px) !important;
  line-height: 1.04 !important;
  font-weight: 600 !important;
  margin-bottom: 14px !important;
}

.editorial-auth-hero .auth-title span {
  background: none !important;
  -webkit-background-clip: unset !important;
  background-clip: unset !important;
  color: #2563eb !important;
  font-style: italic;
}

.editorial-auth-hero .auth-subtitle {
  color: #475569 !important;
  font-size: 13.5px !important;
  line-height: 1.6 !important;
  margin-bottom: 26px !important;
}

.editorial-auth-hero .auth-btn-solid {
  background: #2563eb !important;
  color: #ffffff !important;
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.22) !important;
}

.editorial-auth-hero .auth-btn-outline {
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.14) !important;
  color: #0f172a !important;
  box-shadow: none !important;
}

/* 2. FRAMELESS HUB PROFILE + 1-LINE STATS + CLEAN HIERARCHY */
:root[data-theme="light"] .hub-topbar {
  padding: 6px 2px 10px;
}

:root[data-theme="light"] .profile-summary-card {
  padding: 8px 2px 14px !important;
  border: none !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}

:root[data-theme="light"] .profile-summary-card .avatar-preview-circle.large {
  width: 56px;
  height: 56px;
  border: 1.5px solid rgba(15, 23, 42, 0.12) !important;
  box-shadow: none !important;
}

:root[data-theme="light"] .hub-display-name {
  font-family: 'Newsreader', Georgia, serif !important;
  font-size: 20px !important;
  font-weight: 700 !important;
}

:root[data-theme="light"] .profile-stats-card {
  display: flex !important;
  align-items: center;
  justify-content: space-around;
  gap: 0 !important;
  padding: 12px 4px !important;
  margin-bottom: 4px;
  border-top: 1px solid rgba(15, 23, 42, 0.08) !important;
  border-bottom: 1px solid rgba(15, 23, 42, 0.08) !important;
}

:root[data-theme="light"] .profile-stat-item {
  flex: 1;
  flex-direction: row !important;
  gap: 5px !important;
  padding: 2px 6px !important;
  border: none !important;
  border-right: 1px solid rgba(15, 23, 42, 0.08) !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}

:root[data-theme="light"] .profile-stat-item:last-child {
  border-right: none !important;
}

:root[data-theme="light"] .profile-stat-value {
  font-size: 14px !important;
  font-weight: 700 !important;
}

:root[data-theme="light"] .profile-stat-label {
  font-size: 12px !important;
  font-weight: 500 !important;
}

:root[data-theme="light"] .mode-btn.chat-mode {
  background: #2563eb !important;
  border: none !important;
  border-radius: 18px !important;
  box-shadow: 0 10px 24px rgba(37, 99, 235, 0.2) !important;
}

:root[data-theme="light"] .mode-btn:not(.chat-mode) {
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.09) !important;
  border-radius: 16px !important;
  box-shadow: none !important;
}

/* 3. AIRY CHAT ROOM (ZERO HEAVY SHADOWS) */
:root[data-theme="light"] .chat-header {
  background: rgba(248, 250, 252, 0.9) !important;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07) !important;
}

:root[data-theme="light"] .message:not(.mine) {
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.08) !important;
  box-shadow: none !important;
}

:root[data-theme="light"] .message.mine {
  background: #2563eb !important;
  border: none !important;
  box-shadow: none !important;
}

:root[data-theme="light"] .chat-input {
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.1) !important;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05) !important;
}

:root[data-theme="light"] .attach-btn,
:root[data-theme="light"] .send-btn {
  background: #2563eb !important;
  border: none !important;
  box-shadow: none !important;
}

:root[data-theme="light"] .auth-primary-btn,
:root[data-theme="light"] .modal-action-btn.primary {
  background: #2563eb !important;
  border: none !important;
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.2) !important;
}

:root[data-theme="light"] .modal-action-btn.primary {
  border-radius: 999px !important;
  letter-spacing: 0 !important;
}

.modal-action-btn[hidden] {
  display: none !important;
}

/* 4. BOTTOM SHEET MODALS ON MOBILE */
.sheet-handle {
  width: 36px;
  height: 4px;
  margin: 10px auto 2px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.14);
  flex-shrink: 0;
}

.auth-card .sheet-handle {
  margin: -6px auto 12px;
}

@media (max-width: 639px) {
  .app-modal {
    align-items: flex-end !important;
    padding: 0 !important;
  }

  .modal-box,
  .auth-modal-box {
    max-width: 100% !important;
    width: 100% !important;
    margin: 0 !important;
  }

  .modal-box,
  .auth-card {
    border-radius: 26px 26px 0 0 !important;
    border-bottom: none !important;
    max-height: 90dvh !important;
    padding-bottom: max(16px, env(safe-area-inset-bottom)) !important;
    animation: sheetSlideUp 0.24s cubic-bezier(0.22, 1, 0.36, 1) both !important;
  }
}

@keyframes sheetSlideUp {
  from {
    opacity: 0;
    transform: translateY(36px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}


/* ==================================================
   OPENING PHOTO TEXT FIX + EDITORIAL SEARCHING + GROUPED SHEETS
================================================== */

:root[data-theme="light"] .message.mine .photo-message-card,
:root[data-theme="light"] .message.mine .photo-message-card *,
:root[data-theme="light"] .message.mine .video-message-card,
:root[data-theme="light"] .message.mine .video-message-card * {
  color: #ffffff !important;
}

:root[data-theme="light"] .message:not(.mine) .photo-message-card,
:root[data-theme="light"] .message:not(.mine) .photo-message-card *,
:root[data-theme="light"] .message:not(.mine) .video-message-card,
:root[data-theme="light"] .message:not(.mine) .video-message-card * {
  color: #0f172a !important;
}

:root[data-theme="light"] .stranger-chat-card.is-searching {
  border: 1.5px solid rgba(37, 99, 235, 0.32) !important;
  border-radius: 18px !important;
  background: #ffffff !important;
  box-shadow: 0 10px 28px rgba(37, 99, 235, 0.1) !important;
  overflow: hidden;
}

:root[data-theme="light"] .stranger-chat-card.is-searching .mode-btn.chat-mode {
  background: #eff6ff !important;
  border-radius: 0 !important;
  border-bottom: 1px solid rgba(37, 99, 235, 0.12) !important;
  box-shadow: none !important;
}

:root[data-theme="light"] .stranger-chat-card.is-searching .mode-btn.chat-mode,
:root[data-theme="light"] .stranger-chat-card.is-searching .mode-text strong,
:root[data-theme="light"] .stranger-chat-card.is-searching .mode-text small,
:root[data-theme="light"] .stranger-chat-card.is-searching .mode-arrow {
  color: #0f172a !important;
}

:root[data-theme="light"] .stranger-chat-card.is-searching .search-radar-dot {
  background: #2563eb !important;
}

:root[data-theme="light"] .stranger-chat-card.is-searching .search-radar-ring {
  border-color: rgba(37, 99, 235, 0.45) !important;
}

:root[data-theme="light"] .search-inside-box {
  background: #ffffff !important;
  padding: 14px 16px !important;
}

:root[data-theme="light"] .search-wave-loader span {
  background: #2563eb !important;
}

:root[data-theme="light"] .search-tip-text {
  color: #334155 !important;
}

:root[data-theme="light"] .search-elapsed-text {
  color: #64748b !important;
}

:root[data-theme="light"] .inside-cancel-btn {
  background: rgba(220, 38, 38, 0.08) !important;
  border: 1px solid rgba(220, 38, 38, 0.24) !important;
  color: #dc2626 !important;
  border-radius: 999px !important;
}

:root[data-theme="light"] .modal-box,
:root[data-theme="light"] .auth-card {
  background: #f8fafc !important;
}

:root[data-theme="light"] .modal-header {
  background: #ffffff;
}

.sheet-input-group {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: #ffffff;
  overflow: hidden;
}

.sheet-input-cell {
  padding: 10px 12px;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.sheet-input-cell:last-child {
  border-bottom: none;
}

.sheet-input-cell .auth-label {
  margin: 0 !important;
}

.signup-identity-strip {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: #ffffff;
}

.signup-avatar-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.signup-avatar-btns {
  display: flex;
  align-items: center;
  gap: 6px;
}

.signup-id-box {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.edit-avatar-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 6px 0 12px;
}

.avatar-preview-circle.xlarge {
  width: 78px;
  height: 78px;
}

.edit-avatar-hero-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.edit-avatar-hint {
  margin: 0 !important;
  font-size: 11px;
  color: var(--muted);
}

:root[data-theme="light"] .settings-group-card,
:root[data-theme="light"] .settings-profile-strip {
  background: #ffffff !important;
  border-color: rgba(15, 23, 42, 0.08) !important;
}

.settings-logout-row {
  color: #dc2626 !important;
  font-weight: 700 !important;
}

.settings-logout-row .settings-row-chevron {
  color: #dc2626 !important;
}


/* Seamless inputs inside .sheet-input-group */
:root[data-theme="light"] .sheet-input-cell .auth-input,
:root[data-theme="light"] .sheet-input-cell .auth-textarea {
  background: transparent !important;
  border: none !important;
  border-radius: 0 !important;
  padding: 2px 0 !important;
  min-height: 28px !important;
  box-shadow: none !important;
}

:root[data-theme="light"] .sheet-input-cell .auth-input:focus,
:root[data-theme="light"] .sheet-input-cell .auth-textarea:focus {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  outline: none !important;
}

:root[data-theme="light"] .sheet-input-cell:focus-within {
  background: rgba(37, 99, 235, 0.03);
}


/* ==================================================
   TAP-TO-EDIT AVATAR OVERLAY BADGES & CLEAN RANDOM ID
================================================== */

.avatar-tap-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.avatar-badge-cam {
  position: absolute !important;
  bottom: -2px !important;
  right: -2px !important;
  width: 24px !important;
  min-width: 24px !important;
  height: 24px !important;
  padding: 0 !important;
  border-radius: 999px;
  border: 2px solid #ffffff;
  background: #2563eb;
  color: #ffffff;
  display: grid;
  place-items: center;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35);
}

.avatar-badge-cam.large-badge {
  width: 28px;
  height: 28px;
  bottom: 0;
  right: 0;
}

.avatar-badge-remove {
  position: absolute !important;
  top: -3px !important;
  right: -3px !important;
  width: 22px !important;
  min-width: 22px !important;
  height: 22px !important;
  padding: 0 !important;
  border-radius: 999px;
  border: 2px solid #ffffff;
  background: #ef4444;
  color: #ffffff;
  display: grid;
  place-items: center;
  box-shadow: 0 2px 6px rgba(239, 68, 68, 0.32);
}

.badge-svg-icon {
  width: 12px;
  height: 12px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.avatar-badge-cam.large-badge .badge-svg-icon {
  width: 13px;
  height: 13px;
}

.clean-id-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 2px 0;
}

.clean-id-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.clean-id-code {
  font-family: 'Space Grotesk', monospace;
  font-size: 16px;
  font-weight: 700;
  color: #047857;
  letter-spacing: 0.4px;
}

.clean-reroll-btn {
  width: 30px !important;
  min-width: 30px !important;
  height: 30px !important;
  padding: 0 !important;
  border: none !important;
  border-radius: 999px;
  background: transparent;
  color: #475569;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.clean-reroll-btn:hover {
  background: rgba(15, 23, 42, 0.06);
  color: #0f172a;
}

@keyframes rerollSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.clean-reroll-btn.is-spinning svg {
  animation: rerollSpin 0.38s ease;
}

.avatar-preview-circle.xlarge {
  width: 84px !important;
  height: 84px !important;
}


/* ==================================================
   FRIENDS SHEET, REQUESTS & MINI PROFILE
================================================== */

.friends-tabs-bar {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 4px;
  margin-bottom: 12px;
  border-radius: 14px;
  background: #f1f5f9;
}

.friends-tab-btn {
  min-height: 36px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #64748b;
  font-family: 'DM Sans', sans-serif;
  font-size: 12.5px;
  font-weight: 700;
}

.friends-tab-btn.is-active {
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
}

.friends-list-stack {
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 16px;
  background: #ffffff;
  overflow: hidden;
}

.friend-list-row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 11px 13px;
  border: none;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
  background: transparent;
  text-align: left;
}

.friend-list-row:last-child {
  border-bottom: none;
}

.friend-list-row:hover {
  background: #f8fafc;
}

.friend-row-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.friend-row-meta strong {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.friend-row-meta small {
  font-size: 11.5px;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chat-preview-label {
  font-weight: 700;
  color: #15803d;
}

.friend-req-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.friend-accept-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 999px;
  background: #2563eb;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
}

.friend-decline-btn {
  padding: 6px 10px;
  border: 1px solid rgba(15, 23, 42, 0.14);
  border-radius: 999px;
  background: #ffffff;
  color: #475569;
  font-size: 11px;
  font-weight: 700;
}

.friends-empty-state {
  padding: 26px 14px;
  text-align: center;
  color: #64748b;
  font-size: 12.5px;
  line-height: 1.5;
}

.mini-profile-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  padding: 8px 6px 4px;
}

.mini-profile-hero h3 {
  margin: 0;
  font-family: 'Newsreader', Georgia, serif;
  font-size: 20px;
  color: #0f172a;
}

.mini-profile-bio {
  margin: 0 !important;
  font-size: 12.5px;
  color: #475569;
  max-width: 280px;
}

.message:not(.mine) .message-sender-avatar.is-clickable {
  cursor: pointer;
}


/* ==================================================
   HUB FRIEND CHAT BAR & DEDICATED FRIENDS SCREEN
================================================== */

.hub-friends-bar {
  width: 100%;
  display: flex;
  align-items: stretch;
  gap: 8px;
  margin: 4px 0 6px;
}

.hub-friend-chat-btn {
  flex: 1;
  min-height: 44px;
  padding: 0 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  border-radius: 14px;
  background: #ffffff;
  color: #0f172a;
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  font-weight: 700;
}

.hub-friend-chat-btn:hover {
  background: #f8fafc;
}

.hub-friend-notif-btn {
  position: relative;
  width: 48px;
  min-width: 48px;
  min-height: 44px;
  padding: 0;
  display: grid;
  place-items: center;
  border: 1px solid rgba(15, 23, 42, 0.1);
  border-radius: 14px;
  background: #ffffff;
  color: #0f172a;
}

.hub-friend-notif-btn:hover {
  background: #f8fafc;
}

.hub-notif-count {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 19px;
  height: 19px;
  padding: 0 5px;
  border-radius: 999px;
  border: 2px solid #f8fafc;
  background: #ef4444;
  color: #ffffff;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 10px;
  font-weight: 700;
  display: grid;
  place-items: center;
  line-height: 1;
}

.friends-screen-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 12px 0 20px;
  overflow-y: auto;
}

.friends-screen-list {
  flex: 1;
  min-height: 0;
}


/* ==================================================
   FRIEND CHAT HEADER AVATAR, NO BUBBLE AVATARS, MINI PROFILE & BLOCK ANIMATION
================================================== */

.chat-header-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.brand-icon.small.is-friend-avatar {
  border-radius: 999px !important;
  border: 1.5px solid rgba(15, 23, 42, 0.12) !important;
  box-shadow: none !important;
}

/* Hide avatars on bubbles inside Friend DM Chat */
#chatScreen.is-friend-chat .message-sender-avatar {
  display: none !important;
}

#chatScreen.is-friend-chat .message:not(.mine) {
  margin-left: 0 !important;
}

#chatScreen.is-friend-chat .message.mine {
  margin-right: 0 !important;
}

/* Editorial Minimalist Mini Profile Card */
.mini-profile-sheet {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mini-profile-card {
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 18px;
  background: #ffffff;
  overflow: hidden;
}

.mini-profile-top {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
}

.mini-profile-ident {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.mini-profile-ident h3 {
  margin: 0;
  font-family: 'Newsreader', Georgia, serif;
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.15;
}

.mini-profile-id-pill {
  width: fit-content;
  padding: 3px 9px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #475569;
  font-family: 'Space Grotesk', monospace;
  font-size: 11px;
  font-weight: 600;
}

.mini-profile-bio-box {
  padding: 12px 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mini-profile-bio-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.9px;
  color: #94a3b8;
}

.mini-profile-bio {
  margin: 0 !important;
  font-size: 13px;
  line-height: 1.5;
  color: #334155;
  text-align: left !important;
  max-width: none !important;
}

/* Block Button Micro-Animation */
.block-anim-btn {
  transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease !important;
}

.block-anim-btn.is-blocked {
  background: rgba(239, 68, 68, 0.08) !important;
  border-color: rgba(239, 68, 68, 0.26) !important;
  color: #dc2626 !important;
}

@keyframes blockPop {
  0% { transform: scale(1); }
  45% { transform: scale(0.93); }
  100% { transform: scale(1); }
}

.block-anim-btn.is-pulsing {
  animation: blockPop 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}


/* ==================================================
   UNREAD DOT, HEADER AVATAR FALLBACK & MINI PROFILE STATS
================================================== */

.hub-friend-chat-btn {
  position: relative;
}

.hub-unread-dot {
  position: absolute;
  top: -4px;
  right: -4px;
  width: 11px;
  height: 11px;
  border-radius: 999px;
  background: #ef4444;
  border: 2px solid #f8fafc;
  box-shadow: 0 2px 6px rgba(239, 68, 68, 0.35);
}

.hub-unread-dot[hidden] {
  display: none !important;
}

.friend-list-row.is-unread .friend-row-meta strong {
  color: #0f172a;
}

.friend-list-row.is-unread .friend-row-meta small {
  color: #0f172a;
  font-weight: 600;
}

.friend-row-unread-dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  background: #ef4444;
  flex-shrink: 0;
  margin-right: 4px;
}

#chatHeaderLogoSvg[hidden],
#chatHeaderAvatarImg[hidden],
#chatHeaderAvatarFallback[hidden] {
  display: none !important;
}

.chat-header-avatar-fallback {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  background: #eef2ff;
  color: #2563eb;
  font-family: 'Newsreader', Georgia, serif;
  font-size: 16px;
  font-weight: 700;
}

.mini-profile-stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
  background: #f8fafc;
}

.mini-profile-stat {
  padding: 10px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  position: relative;
}

.mini-profile-stat + .mini-profile-stat::before {
  content: "";
  position: absolute;
  left: 0;
  top: 22%;
  bottom: 22%;
  width: 1px;
  background: rgba(15, 23, 42, 0.08);
}

.mini-profile-stat strong {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
}

.mini-profile-stat span {
  font-size: 11px;
  color: #64748b;
  font-weight: 500;
}

.hub-notif-count[hidden] {
  display: none !important;
}

.mini-profile-rel-badge {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  margin-top: 2px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.1);
  color: #2563eb;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.3px;
}

.modal-action-btn.is-following {
  background: #f1f5f9 !important;
  color: #0f172a !important;
  border: 1px solid rgba(15, 23, 42, 0.14) !important;
}


/* ==================================================
   FRIEND STORIES (TRAY, COMPOSER SHEET & VIEWER)
================================================== */

.stories-tray {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 2px 2px 12px;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  flex-shrink: 0;
}

.stories-tray::-webkit-scrollbar {
  display: none;
}

.story-tray-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  width: 64px;
  flex-shrink: 0;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
}

.story-ring {
  position: relative;
  width: 58px;
  height: 58px;
  padding: 2.5px;
  border-radius: 999px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  display: grid;
  place-items: center;
  transition: transform 0.16s ease, border-color 0.2s ease;
}

.story-tray-item:active .story-ring {
  transform: scale(0.95);
}

.story-ring.has-unseen {
  border-color: #2563eb;
}

.story-ring.is-mine-empty {
  border: 1.5px dashed #94a3b8;
}

.story-ring-inner {
  width: 100%;
  height: 100%;
  border-radius: 999px;
  overflow: hidden;
  background: #f1f5f9;
  display: grid;
  place-items: center;
}

.story-ring-inner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.story-ring-inner .avatar-fallback {
  font-size: 16px;
}

.story-add-badge {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 20px;
  height: 20px;
  border-radius: 999px;
  border: 2px solid #f8fafc;
  background: #2563eb;
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  display: grid;
  place-items: center;
  line-height: 1;
}

.story-tray-label {
  width: 100%;
  font-family: 'DM Sans', sans-serif;
  font-size: 11px;
  font-weight: 600;
  color: #334155;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Story Composer Sheet */
.story-composer-sheet {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.story-mode-pills {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  padding: 4px;
  border-radius: 14px;
  background: #f1f5f9;
}

.story-mode-pill {
  min-height: 36px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #64748b;
  font-family: 'DM Sans', sans-serif;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.story-mode-pill.is-active {
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
}

.story-text-stage {
  border-radius: 18px;
  padding: 20px 16px;
  min-height: 170px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease;
}

.story-text-input {
  width: 100%;
  min-height: 110px;
  border: none;
  outline: none;
  resize: none;
  background: transparent;
  color: #ffffff;
  font-family: 'Newsreader', Georgia, serif;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
  text-align: center;
}

.story-text-input::placeholder {
  color: rgba(255, 255, 255, 0.65);
}

.story-color-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.story-color-swatch {
  width: 26px;
  height: 26px;
  border-radius: 999px;
  border: 2px solid transparent;
  cursor: pointer;
  transition: transform 0.15s ease;
}

.story-color-swatch.is-active {
  border-color: #0f172a;
  transform: scale(1.14);
}

.story-media-picker-box {
  border: 1.5px dashed rgba(15, 23, 42, 0.16);
  border-radius: 18px;
  background: #f8fafc;
  padding: 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 170px;
  text-align: center;
}

.story-media-preview {
  max-width: 100%;
  max-height: 210px;
  border-radius: 12px;
  object-fit: contain;
}

.story-caption-input {
  width: 100%;
  min-height: 40px;
  padding: 9px 13px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  border-radius: 12px;
  background: #f8fafc;
  color: #0f172a;
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  outline: none;
}

/* Fullscreen Story Viewer */
.story-viewer-overlay[hidden] {
  display: none !important;
}

.story-viewer-overlay {
  position: fixed;
  inset: 0;
  z-index: 950;
  background: #090d16;
  display: flex;
  justify-content: center;
  align-items: stretch;
}

.story-viewer-shell {
  width: 100%;
  max-width: 460px;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
  background: #0d121d;
  color: #ffffff;
}

.story-progress-bars {
  display: flex;
  gap: 4px;
  padding: 12px 12px 6px;
  z-index: 4;
}

.story-progress-track {
  flex: 1;
  height: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.25);
  overflow: hidden;
}

.story-progress-fill {
  height: 100%;
  width: 0%;
  background: #ffffff;
  border-radius: 999px;
}

.story-progress-track.is-done .story-progress-fill {
  width: 100%;
}

.story-viewer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 12px 10px;
  z-index: 4;
}

.story-viewer-author {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.story-viewer-author-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.story-viewer-author-meta strong {
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.story-viewer-author-meta small {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.68);
}

.story-viewer-head-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.story-head-btn {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(15, 23, 42, 0.5);
  color: #ffffff;
  font-size: 16px;
  font-weight: 700;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.story-head-btn[hidden] {
  display: none !important;
}

.story-stage {
  flex: 1;
  min-height: 0;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.story-nav-zone {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 32%;
  z-index: 3;
}

.story-nav-zone.prev { left: 0; }
.story-nav-zone.next { right: 0; }

.story-content-wrap {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
  position: relative;
}

.story-text-card {
  width: 100%;
  height: 100%;
  border-radius: 18px;
  padding: 28px 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-family: 'Newsreader', Georgia, serif;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.45;
  color: #ffffff;
  word-break: break-word;
}

.story-media-el {
  max-width: 100%;
  max-height: 100%;
  border-radius: 14px;
  object-fit: contain;
}

.story-viewer-caption {
  position: absolute;
  left: 18px;
  right: 18px;
  bottom: 18px;
  padding: 10px 14px;
  border-radius: 12px;
  background: rgba(9, 13, 22, 0.72);
  color: #ffffff;
  font-size: 13px;
  line-height: 1.4;
  text-align: center;
}

.story-reply-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px 16px;
  background: rgba(9, 13, 22, 0.9);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 4;
}

.story-reply-bar[hidden] {
  display: none !important;
}

.story-reply-bar input {
  flex: 1;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
  font-size: 13px;
  outline: none;
}

.story-reply-bar button {
  min-height: 40px;
  padding: 0 16px;
  border-radius: 999px;
  border: none;
  background: #2563eb;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.story-reply-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 6px;
}

.story-reply-card-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.3px;
  opacity: 0.72;
}

.story-reply-thumb-text {
  padding: 10px 12px;
  border-radius: 12px;
  color: #ffffff;
  font-family: 'Newsreader', Georgia, serif;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
  max-width: 180px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.story-reply-thumb-img {
  width: 72px;
  height: 98px;
  border-radius: 12px;
  object-fit: cover;
  display: block;
  border: 1px solid rgba(15, 23, 42, 0.1);
}

.story-reply-thumb-video {
  width: 76px;
  height: 98px;
  border-radius: 12px;
  background: #0f172a;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  display: grid;
  place-items: center;
  text-align: center;
  padding: 6px;
}

.story-reply-thumb-cap {
  font-size: 11px;
  opacity: 0.78;
  max-width: 160px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}


/* ==================================================
   UNIFIED EDITORIAL MINIMALIST DESIGN PASS
================================================== */

body,
button,
input,
textarea,
select {
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
}

#friendsScreenTitle,
#chatBrandTitle,
#modalTitle,
.hub-brand-text,
.auth-brand-mark span {
  font-family: 'Newsreader', Georgia, serif !important;
  letter-spacing: -0.02em;
}

/* Unified flat hairline cards & controls */
:root[data-theme="light"] .brand-icon,
:root[data-theme="light"] .brand-mark:hover .brand-icon,
:root[data-theme="light"] .hub-unread-dot,
:root[data-theme="light"] .hub-notif-count {
  box-shadow: none !important;
}

:root[data-theme="light"] .chat-back-btn,
:root[data-theme="light"] .chat-actions summary,
:root[data-theme="light"] .hub-icon-btn {
  border: 1px solid rgba(15, 23, 42, 0.08) !important;
  background: #ffffff !important;
  color: #0f172a !important;
  box-shadow: none !important;
}

:root[data-theme="light"] .chat-back-btn:hover,
:root[data-theme="light"] .chat-actions summary:hover,
:root[data-theme="light"] .hub-icon-btn:hover {
  background: #f1f5f9 !important;
}

/* Friends screen header, story tray, tabs & list harmony */
#friendsScreen .chat-header {
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
}

#friendsScreen .stories-tray {
  margin-bottom: 12px;
  padding: 4px 2px 14px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
}

#friendsScreen .friends-tabs-bar {
  margin-bottom: 12px;
  padding: 4px;
  border-radius: 14px;
  background: #f1f5f9;
  border: 1px solid rgba(15, 23, 42, 0.05);
}

#friendsScreen .friends-tab-btn {
  border-radius: 10px;
  font-family: 'DM Sans', sans-serif;
  font-weight: 600;
  color: #64748b;
  box-shadow: none !important;
}

#friendsScreen .friends-tab-btn.is-active {
  background: #ffffff;
  color: #0f172a;
  border: 1px solid rgba(15, 23, 42, 0.06);
}

#friendsScreen .friends-list-stack {
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 18px;
  background: #ffffff;
  overflow: hidden;
  box-shadow: none !important;
}

#friendsScreen .friend-list-row {
  background: #ffffff;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
}

#friendsScreen .friend-list-row:last-child {
  border-bottom: none;
}

#friendsScreen .friend-list-row:hover {
  background: #f8fafc;
}

/* Unified Chat Composer & Attach Popup */
:root[data-theme="light"] .chat-input {
  border: 1px solid rgba(15, 23, 42, 0.09) !important;
  background: #ffffff !important;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04) !important;
}

:root[data-theme="light"] .attach-btn,
:root[data-theme="light"] .send-btn {
  width: 38px;
  height: 38px;
  border-radius: 999px;
  background: #2563eb !important;
  border: none !important;
  color: #ffffff !important;
  box-shadow: none !important;
}

:root[data-theme="light"] .attach-menu {
  border: 1px solid rgba(15, 23, 42, 0.09) !important;
  border-radius: 16px !important;
  background: #ffffff !important;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.1) !important;
}

:root[data-theme="light"] .attach-menu-item {
  color: #0f172a !important;
  font-family: 'DM Sans', sans-serif !important;
  font-weight: 600 !important;
}

:root[data-theme="light"] .attach-menu-item:hover {
  background: #f1f5f9 !important;
}

/* Unified Modal & Bottom Sheet Polish */
:root[data-theme="light"] .modal-box,
:root[data-theme="light"] .auth-modal-box {
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.08) !important;
}

:root[data-theme="light"] .modal-header {
  border-bottom: 1px solid rgba(15, 23, 42, 0.07) !important;
}

:root[data-theme="light"] .modal-actions {
  border-top: 1px solid rgba(15, 23, 42, 0.07) !important;
}

:root[data-theme="light"] .modal-action-btn {
  border-radius: 999px !important;
  font-family: 'DM Sans', sans-serif !important;
  font-weight: 700 !important;
  font-size: 13px !important;
  min-height: 44px;
}

/* Story Viewer consistency */
.story-viewer-author .avatar-preview-circle.small {
  border: 1.5px solid rgba(255, 255, 255, 0.3);
}

.story-reply-bar input {
  font-family: 'DM Sans', sans-serif;
}


/* ==================================================
   STORY VIEWER FULL-BLEED + THREE-DOTS MENU + DETACHED STORY REPLY
================================================== */

.story-viewer-shell {
  background: #000000 !important;
}

.story-viewer-top {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 6;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.58) 0%, rgba(0, 0, 0, 0.22) 65%, transparent 100%);
  padding-bottom: 18px;
}

.story-content-wrap {
  padding: 0 !important;
}

.story-media-backdrop {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(28px) brightness(0.62);
  transform: scale(1.16);
  z-index: 0;
  pointer-events: none;
}

.story-media-el {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  border-radius: 0 !important;
  object-fit: contain;
}

.story-media-el.is-cover {
  object-fit: cover;
}

.story-text-card {
  border-radius: 0 !important;
  padding: 90px 28px 80px !important;
}

.story-more-wrap {
  position: relative;
}

.story-more-menu[hidden] {
  display: none !important;
}

.story-more-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 148px;
  padding: 6px;
  border-radius: 14px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  background: #ffffff;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.28);
  display: flex;
  flex-direction: column;
  gap: 2px;
  z-index: 20;
}

.story-more-menu button {
  width: 100%;
  min-height: 36px;
  padding: 0 12px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #0f172a;
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.story-more-menu button:hover {
  background: #f1f5f9;
}

.story-more-menu button.is-danger {
  color: #dc2626;
}

/* Detached Instagram-style Story Reply Bubble */
.message.has-story-reply {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  padding: 0 !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
}

.message.has-story-reply.mine {
  align-items: flex-end !important;
}

.message.has-story-reply:not(.mine) {
  align-items: flex-start !important;
}

.story-reply-card {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  background: transparent !important;
  display: flex;
  flex-direction: column;
  gap: 4px;
  cursor: pointer;
  text-align: left;
  transition: transform 0.14s ease, opacity 0.14s ease;
}

.message.has-story-reply.mine .story-reply-card {
  align-items: flex-end;
}

.message.has-story-reply:not(.mine) .story-reply-card {
  align-items: flex-start;
}

.story-reply-card:active {
  transform: scale(0.97);
  opacity: 0.85;
}

.story-reply-card-label {
  font-size: 10px;
  font-weight: 600;
  color: #64748b !important;
  opacity: 1 !important;
}

.story-reply-thumb-img {
  width: 74px;
  height: 106px;
  border-radius: 14px;
  object-fit: cover;
  border: 1.5px solid rgba(15, 23, 42, 0.1);
}

.story-reply-thumb-text {
  padding: 10px 13px;
  border-radius: 14px;
  max-width: 170px;
  font-size: 12px;
}

.story-reply-thumb-video {
  width: 74px;
  height: 106px;
  border-radius: 14px;
}

.message.has-story-reply .message-content {
  padding: 9px 14px !important;
  border-radius: 18px !important;
  font-size: 14px;
  line-height: 1.4;
  max-width: 100%;
  word-break: break-word;
}

.message.has-story-reply.mine .message-content {
  background: #2563eb !important;
  color: #ffffff !important;
}

.message.has-story-reply:not(.mine) .message-content {
  background: #ffffff !important;
  color: #0f172a !important;
  border: 1px solid rgba(15, 23, 42, 0.08) !important;
}

.message.has-story-reply .message-time {
  color: #94a3b8 !important;
  padding: 0 4px;
}


/* ==================================================
   STORY REPLY OVERLAY + DETACHED PHOTO-STYLE BUBBLE + CLEAN MEDIA HEADER
================================================== */

.story-reply-bar {
  position: absolute !important;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 18px 14px 18px !important;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.52) 0%, rgba(0, 0, 0, 0.16) 65%, transparent 100%) !important;
  border-top: none !important;
  z-index: 6;
}

.story-reply-bar input {
  background: rgba(15, 23, 42, 0.55) !important;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.28) !important;
  color: #ffffff !important;
}

.story-reply-bar input::placeholder {
  color: rgba(255, 255, 255, 0.72);
}

#storyReplySendBtn {
  width: 40px;
  height: 40px;
  min-width: 40px;
  padding: 0 !important;
  border-radius: 999px !important;
  background: #2563eb !important;
  color: #ffffff !important;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

/* Force detached transparent wrapper for Story Reply in Light Theme */
:root[data-theme="light"] .message.has-story-reply,
:root[data-theme="light"] .message.mine.has-story-reply,
:root[data-theme="light"] .message:not(.mine).has-story-reply {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  padding: 0 !important;
}

:root[data-theme="light"] .story-reply-card {
  padding: 0 !important;
  background: transparent !important;
  border: none !important;
}

:root[data-theme="light"] .story-reply-thumb-img,
:root[data-theme="light"] .story-reply-thumb-video,
:root[data-theme="light"] .story-reply-thumb-text {
  border: 3px solid #ffffff;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.08);
}

/* Seamless Photo & Video Opened Header */
.photo-message-card.is-opened .photo-message-header,
.message.video-opened .video-message-header {
  background: transparent !important;
  border-bottom: none !important;
  padding: 2px 4px !important;
  min-height: 28px !important;
}

.photo-message-card.is-opened .media-card-top,
.message.video-opened .media-card-top {
  padding: 2px 4px 6px;
}

.media-more-btn {
  background: transparent !important;
  border: none !important;
}

.media-more-btn:hover {
  background: rgba(255, 255, 255, 0.14) !important;
}

:root[data-theme="light"] .message:not(.mine) .media-more-btn {
  color: #0f172a !important;
}

:root[data-theme="light"] .message:not(.mine) .media-more-btn:hover {
  background: rgba(15, 23, 42, 0.06) !important;
}

.story-viewer-caption {
  position: absolute !important;
  left: 18px !important;
  right: 18px !important;
  bottom: 84px !important;
  z-index: 5 !important;
  width: fit-content;
  max-width: calc(100% - 36px);
  margin: 0 auto;
  padding: 10px 16px !important;
  border-radius: 14px !important;
  background: rgba(9, 13, 22, 0.72) !important;
  backdrop-filter: blur(8px);
  color: #ffffff !important;
  font-size: 13px;
  line-height: 1.4;
  text-align: center;
  pointer-events: none;
}

.story-viewer-shell.is-own-story .story-viewer-caption {
  bottom: 26px !important;
}

.reply-quote-text {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}

:root[data-theme="light"] .mode-btn.resume-chat-btn {
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.1) !important;
  box-shadow: none !important;
}

:root[data-theme="light"] .mode-btn.resume-chat-btn .mode-text strong {
  color: #0f172a !important;
}

:root[data-theme="light"] .mode-btn.resume-chat-btn .mode-text small {
  color: #64748b !important;
}

:root[data-theme="light"] .mode-btn.resume-chat-btn .mode-icon,
:root[data-theme="light"] .mode-btn.resume-chat-btn .mode-arrow {
  color: #16a34a !important;
}

.message.has-story-reply .message-reactions {
  position: static !important;
  margin-top: 2px !important;
}

.message.has-story-reply.has-reactions {
  padding-bottom: 0 !important;
  margin-bottom: 8px !important;
}


/* ==================================================
   HUB SEARCH BY ID + WHITE STRANGER CHAT BUTTON WITH ICON
================================================== */

.hub-topbar {
  gap: 8px;
}

.hub-id-search-form {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  padding: 0 5px 0 11px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.09);
  background: #ffffff;
}

.hub-id-search-form:focus-within {
  border-color: rgba(37, 99, 235, 0.45);
}

.hub-search-icon {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  fill: none;
  stroke: #64748b;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.hub-id-search-form input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: #0f172a;
  font-family: 'DM Sans', sans-serif;
  font-size: 12px;
  font-weight: 500;
}

.hub-id-search-form input::placeholder {
  color: #94a3b8;
}

.hub-search-submit {
  height: 28px;
  padding: 0 11px;
  border: none;
  border-radius: 999px;
  background: #2563eb;
  color: #ffffff;
  font-family: 'DM Sans', sans-serif;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
}

.hub-access-badge {
  flex-shrink: 0;
}

/* White STRANGER CHAT card matching STRANGER CHAT GLOBAL */
:root[data-theme="light"] .stranger-chat-card:not(.is-searching) {
  border: none !important;
  background: transparent !important;
  box-shadow: none !important;
}

:root[data-theme="light"] .stranger-chat-card:not(.is-searching) .mode-btn.chat-mode {
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.08) !important;
  box-shadow: none !important;
}

:root[data-theme="light"] .stranger-chat-card:not(.is-searching) .mode-btn.chat-mode:hover:not(:disabled) {
  background: #f8fafc !important;
}

:root[data-theme="light"] .stranger-chat-card:not(.is-searching) .mode-btn.chat-mode .mode-text strong {
  color: #0f172a !important;
}

:root[data-theme="light"] .stranger-chat-card:not(.is-searching) .mode-btn.chat-mode .mode-text small,
:root[data-theme="light"] .stranger-chat-card:not(.is-searching) .mode-btn.chat-mode .mode-arrow {
  color: #64748b !important;
}

.stranger-idle-icon {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: #64748b;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.stranger-chat-card:not(.is-searching) .search-radar-dot,
.stranger-chat-card:not(.is-searching) .search-radar-ring {
  display: none !important;
}

.stranger-chat-card.is-searching .stranger-idle-icon {
  display: none !important;
}

.hub-id-search-form {
  padding: 0 5px 0 14px;
}

.hub-search-submit {
  width: 28px;
  height: 28px;
  padding: 0;
  display: grid;
  place-items: center;
}


/* ==================================================
   ANDROID WEBVIEW / EDGE-TO-EDGE SAFE AREA CLEARANCE
================================================== */

.editorial-auth-top,
.hub-topbar,
.chat-header {
  padding-top: max(12px, env(safe-area-inset-top, 0px));
}

.story-viewer-top {
  padding-top: env(safe-area-inset-top, 0px);
}

:root.is-webview-edge .editorial-auth-top,
:root.is-webview-edge .chat-header {
  padding-top: max(28px, env(safe-area-inset-top, 28px)) !important;
}

:root.is-webview-edge .hub-topbar {
  padding-top: max(18px, env(safe-area-inset-top, 18px)) !important;
}

:root.is-webview-edge .hub-shell {
  padding-top: 4px !important;
}

:root.is-webview-edge .story-viewer-top {
  padding-top: max(28px, env(safe-area-inset-top, 28px)) !important;
}

:root[data-theme="light"] .typing-dots {
  background: #f1f5f9 !important;
  border: 1px solid rgba(15, 23, 42, 0.08) !important;
}

:root[data-theme="light"] .typing-dots span {
  background: #64748b !important;
}


/* ==================================================
   APP-WIDE ONLINE PRESENCE DOT & OFFLINE HEADER STATUS
================================================== */

.friend-avatar-wrap {
  position: relative;
  flex-shrink: 0;
}

.friend-avatar-online-dot {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 11px;
  height: 11px;
  border-radius: 999px;
  background: #10b981;
  border: 2px solid #ffffff;
}

.friend-avatar-online-dot[hidden] {
  display: none !important;
}

.online-dot.is-offline {
  background: #ef4444 !important;
  box-shadow: none !important;
  animation: none !important;
}

.friend-avatar-online-dot.is-offline {
  background: #ef4444 !important;
}

.connection-indicator.is-offline {
  color: #ef4444 !important;
}


/* ==================================================
   WHATSAPP-STYLE UNREAD MESSAGES DIVIDER
================================================== */

.unread-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 10px 0 8px;
  width: 100%;
}

.unread-divider::before,
.unread-divider::after {
  content: "";
  flex: 1;
  height: 1px;
  background: rgba(37, 99, 235, 0.22);
}

.unread-divider span {
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.1);
  color: #2563eb;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.2px;
  white-space: nowrap;
}


/* ==================================================
   FRIEND GROUP CHAT
================================================== */

#friendsScreen .chat-header {
  justify-content: space-between;
}

.new-group-header-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 12px;
  border-radius: 999px;
  border: 1px solid rgba(59, 130, 246, 0.35);
  background: rgba(37, 99, 235, 0.16);
  color: #93c5fd;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s ease, background 0.15s ease;
}

.new-group-header-btn:active {
  transform: scale(0.96);
}

.group-badge-pill {
  display: inline-block;
  margin-left: 6px;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.18);
  color: #60a5fa;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.3px;
  vertical-align: middle;
}

.group-create-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
}

.group-member-pick-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 220px;
  overflow-y: auto;
  padding-right: 2px;
}

.group-member-pick-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
  cursor: pointer;
}

.group-member-pick-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.group-member-pick-left strong {
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.group-info-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  text-align: left;
}

.group-info-member-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
}

.group-admin-pill {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.16);
  color: #34d399;
  font-size: 10px;
  font-weight: 700;
}

.group-remove-member-btn {
  padding: 4px 9px;
  border-radius: 8px;
  border: 1px solid rgba(239, 68, 68, 0.35);
  background: rgba(239, 68, 68, 0.14);
  color: #f87171;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

.group-rename-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.group-rename-row .auth-input {
  flex: 1;
}

:root[data-theme="light"] .new-group-header-btn {
  background: rgba(37, 99, 235, 0.1);
  border-color: rgba(37, 99, 235, 0.25);
  color: #2563eb;
}

:root[data-theme="light"] .group-badge-pill {
  background: rgba(37, 99, 235, 0.1);
  color: #2563eb;
}

:root[data-theme="light"] .group-member-pick-row,
:root[data-theme="light"] .group-info-member-row {
  border-color: rgba(15, 23, 42, 0.1);
  background: #f8fafc;
}

:root[data-theme="light"] .group-admin-pill {
  background: rgba(16, 185, 129, 0.14);
  color: #059669;
}

:root[data-theme="light"] .group-remove-member-btn {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}


/* Group Chat: show sender avatar + name on incoming messages */
#chatScreen.is-group-chat .message:not(.mine) .message-sender-bar {
  height: auto !important;
  margin-bottom: 3px !important;
}

#chatScreen.is-group-chat .message:not(.mine) .message-sender-name {
  display: inline-block !important;
  font-size: 11px;
  font-weight: 700;
  color: #60a5fa;
  opacity: 1;
}

:root[data-theme="light"] #chatScreen.is-group-chat .message:not(.mine) .message-sender-name {
  color: #2563eb;
}


/* Unread count badge on Group row */
.friend-row-unread-badge {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: #ef4444;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.22);
}

/* Polished Group Info Profile Header & Member Avatars */
.group-info-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  padding: 12px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.group-info-avatar-wrap {
  position: relative;
  width: 72px;
  height: 72px;
}

.group-info-avatar-circle {
  width: 72px;
  height: 72px;
  border-radius: 999px;
  overflow: hidden;
  display: grid;
  place-items: center;
  background: rgba(59, 130, 246, 0.16);
  border: 2px solid rgba(59, 130, 246, 0.35);
  font-size: 28px;
}

.group-info-avatar-circle img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.group-info-photo-btn {
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid rgba(59, 130, 246, 0.35);
  background: rgba(37, 99, 235, 0.16);
  color: #93c5fd;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

.group-info-desc-text {
  font-size: 12.5px;
  color: var(--muted);
  line-height: 1.45;
  margin: 0;
  white-space: pre-wrap;
}

.group-info-textarea {
  width: 100%;
  min-height: 64px;
  resize: vertical;
  padding: 9px 12px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.04);
  color: var(--text);
  font-family: inherit;
  font-size: 13px;
}

.group-member-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.group-member-left strong {
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:root[data-theme="light"] .group-info-hero {
  background: #f8fafc;
  border-color: rgba(15, 23, 42, 0.08);
}

:root[data-theme="light"] .group-info-photo-btn {
  background: rgba(37, 99, 235, 0.1);
  border-color: rgba(37, 99, 235, 0.25);
  color: #2563eb;
}

:root[data-theme="light"] .group-info-textarea {
  background: #ffffff;
  border-color: rgba(15, 23, 42, 0.14);
  color: #0f172a;
}


/* ==================================================
   3-TAB MOBILE HUB & BOTTOM NAVIGATION BAR
================================================== */

.hub-shell {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 100dvh;
  padding-bottom: 0 !important;
}

.hub-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px 10px;
}

.hub-topbar-title {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.3px;
}

.hub-topbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hub-icon-btn {
  position: relative;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  color: var(--text);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.hub-icon-btn svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.hub-icon-btn .hub-notif-count {
  position: absolute;
  top: -4px;
  right: -4px;
}

.hub-body {
  flex: 1;
  overflow-y: auto;
  padding: 4px 16px calc(82px + env(safe-area-inset-bottom, 0px)) !important;
}

.hub-tab-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hub-tab-panel[hidden] {
  display: none !important;
}

#hubTabChats .hub-id-search-form {
  width: 100%;
  max-width: none;
}

.discover-hero-header {
  padding: 6px 2px 2px;
}

.discover-hero-header h2 {
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 800;
}

.discover-hero-header p {
  margin: 0;
  font-size: 12.5px;
  color: var(--muted);
}

.hub-bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 90;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  align-items: center;
  padding: 8px 12px calc(10px + env(safe-area-inset-bottom, 0px));
  background: rgba(13, 16, 24, 0.92);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.hub-bottom-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 4px 0;
  border: none;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  transition: color 0.15s ease, transform 0.12s ease;
}

.hub-bottom-tab:active {
  transform: scale(0.95);
}

.hub-bottom-tab.is-active {
  color: #60a5fa;
}

.hub-bottom-icon {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 28px;
  border-radius: 999px;
}

.hub-bottom-tab.is-active .hub-bottom-icon {
  background: rgba(59, 130, 246, 0.16);
}

.hub-bottom-icon svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.hub-bottom-label {
  font-size: 11px;
  font-weight: 700;
}

.hub-bottom-badge {
  position: absolute;
  top: -3px;
  right: 2px;
  min-width: 17px;
  height: 17px;
  padding: 0 5px;
  border-radius: 999px;
  background: #ef4444;
  color: #ffffff;
  font-size: 10px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.hub-bottom-badge[hidden] {
  display: none !important;
}

#chatScreen.is-friend-chat .chat-brand,
#chatScreen.is-group-chat .chat-brand {
  cursor: pointer;
}

:root[data-theme="light"] .hub-icon-btn {
  border-color: rgba(15, 23, 42, 0.1);
  background: #f1f5f9;
  color: #0f172a;
}

:root[data-theme="light"] .hub-bottom-nav {
  background: rgba(255, 255, 255, 0.94);
  border-top-color: rgba(15, 23, 42, 0.08);
}

:root[data-theme="light"] .hub-bottom-tab.is-active {
  color: #2563eb;
}

:root[data-theme="light"] .hub-bottom-tab.is-active .hub-bottom-icon {
  background: rgba(37, 99, 235, 0.12);
}

/* ==================================================
   UNIFIED MODERN UI POLISH (AUTH, PROFILE, GROUP INFO)
================================================== */

/* 1. Unified Sans-Serif Typography (no serif mismatch) */
.auth-panel-head h2,
.modal-title,
.hub-display-name,
#hubDisplayName,
.discover-hero-header h2,
.hub-topbar-title {
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
  letter-spacing: -0.015em !important;
}

.hub-topbar-title {
  font-size: 23px !important;
  font-weight: 800 !important;
}

/* 2. Auth Modal (Sign In & Create Account) */
.auth-panel-head {
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  gap: 4px !important;
  padding-bottom: 12px !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

:root[data-theme="light"] .auth-panel-head {
  border-bottom-color: rgba(15, 23, 42, 0.08);
}

.auth-panel-head h2 {
  font-size: 20px !important;
  font-weight: 800 !important;
  margin: 0 !important;
}

.auth-panel-head span {
  font-size: 13px !important;
  color: var(--muted) !important;
}

.sheet-input-group .sheet-input-cell {
  padding: 12px 14px !important;
}

.password-toggle-btn {
  border: none !important;
  background: transparent !important;
  box-shadow: none !important;
  width: 34px !important;
  height: 34px !important;
  min-width: 34px !important;
  color: var(--muted) !important;
  border-radius: 999px !important;
}

.password-toggle-btn:hover {
  background: rgba(148, 163, 184, 0.14) !important;
}

:root[data-theme="light"] .saved-ids-label {
  color: #64748b !important;
  font-size: 11.5px !important;
  font-weight: 600 !important;
}

:root[data-theme="light"] .saved-id-pill {
  background: #eff6ff !important;
  border-color: #bfdbfe !important;
  color: #1d4ed8 !important;
  font-weight: 700 !important;
}

:root[data-theme="light"] .saved-id-pill:hover {
  background: #dbeafe !important;
  color: #1e40af !important;
}

/* 3. Profile Tab Polish (Instagram Style) */
#hubTabProfile .profile-summary-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px !important;
  border-radius: 18px !important;
}

.profile-edit-pill-btn {
  width: 100%;
  padding: 9px 14px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: var(--text);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.1s ease;
}

.profile-edit-pill-btn:active {
  transform: scale(0.985);
}

:root[data-theme="light"] .profile-edit-pill-btn {
  background: #f1f5f9;
  border-color: rgba(15, 23, 42, 0.1);
  color: #0f172a;
}

:root[data-theme="light"] .profile-edit-pill-btn:hover {
  background: #e2e8f0;
}

/* 4. Edit Profile & Edit Group Unified Modal */
.edit-avatar-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
}

.edit-remove-photo-btn {
  border: none;
  background: transparent;
  color: #ef4444;
  font-size: 12.5px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 8px;
  cursor: pointer;
}

.edit-remove-photo-btn:hover {
  background: rgba(239, 68, 68, 0.08);
}

.sheet-input-cell .field-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.sheet-input-cell .auth-input,
.sheet-input-cell .auth-textarea {
  border: none !important;
  background: transparent !important;
  padding: 4px 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}

/* 5. Group Info Clean WhatsApp Layout */
.group-info-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  padding: 12px 10px 16px;
  border: none !important;
  background: transparent !important;
}

.group-info-avatar-circle {
  width: 84px !important;
  height: 84px !important;
}

.group-info-title {
  margin: 6px 0 0;
  font-size: 20px;
  font-weight: 800;
  color: var(--text);
}

.group-info-subtitle {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--muted);
}

.group-info-desc-text {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.45;
  color: var(--muted);
  max-width: 300px;
}

.group-info-actions-row {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.group-info-pill-btn {
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: var(--text);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.group-info-pill-btn.primary {
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
}

:root[data-theme="light"] .group-info-pill-btn {
  background: #f1f5f9;
  border-color: rgba(15, 23, 42, 0.1);
  color: #0f172a;
}

:root[data-theme="light"] .group-info-pill-btn.primary {
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
}

.group-members-head {
  padding: 0 2px;
  margin-bottom: 6px;
}

.group-members-card {
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.03);
  overflow: hidden;
}

:root[data-theme="light"] .group-members-card {
  border-color: rgba(15, 23, 42, 0.09);
  background: #ffffff;
}

.group-members-card .group-info-member-row,
.group-members-card .group-member-pick-row {
  border: none !important;
  border-radius: 0 !important;
  margin: 0 !important;
  padding: 11px 14px !important;
  background: transparent !important;
}

.group-members-card .group-info-member-row + .group-info-member-row,
.group-members-card .group-member-pick-row + .group-member-pick-row {
  border-top: 1px solid rgba(255, 255, 255, 0.07) !important;
}

:root[data-theme="light"] .group-members-card .group-info-member-row + .group-info-member-row,
:root[data-theme="light"] .group-members-card .group-member-pick-row + .group-member-pick-row {
  border-top-color: rgba(15, 23, 42, 0.06) !important;
}

.group-remove-member-btn {
  width: 32px !important;
  height: 32px !important;
  padding: 0 !important;
  border-radius: 999px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex-shrink: 0;
  border: 1px solid rgba(239, 68, 68, 0.22) !important;
  background: rgba(239, 68, 68, 0.08) !important;
  color: #ef4444 !important;
  transition: transform 0.12s ease, background 0.15s ease;
}

.group-remove-member-btn:active {
  transform: scale(0.93);
  background: rgba(239, 68, 68, 0.16) !important;
}

.group-remove-member-btn svg {
  width: 15px !important;
  height: 15px !important;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* Incoming Message Toast Notification */
.incoming-msg-toast {
  position: fixed;
  top: calc(12px + env(safe-area-inset-top, 0px));
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  width: min(92vw, 380px);
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 11px 14px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(15, 23, 42, 0.94);
  color: #f8fafc;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  text-align: left;
  cursor: pointer;
}

.incoming-msg-toast[hidden] {
  display: none !important;
}

.incoming-msg-dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  background: #3b82f6;
  flex-shrink: 0;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.22);
}

.incoming-msg-meta {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  gap: 2px;
}

.incoming-msg-meta strong {
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.incoming-msg-meta small {
  font-size: 12px;
  color: #cbd5e1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:root[data-theme="light"] .incoming-msg-toast {
  background: rgba(255, 255, 255, 0.96);
  border-color: rgba(15, 23, 42, 0.1);
  color: #0f172a;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.14);
}

:root[data-theme="light"] .incoming-msg-meta small {
  color: #475569;
}

/* Group Membership Lifecycle (System Pill, Kicked Bar, Status Badges) */
.group-system-pill {
  align-self: center;
  margin: 8px auto;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.14);
  color: var(--muted);
  font-size: 11.5px;
  font-weight: 600;
  text-align: center;
  max-width: 85%;
}

.group-status-pill {
  display: inline-flex;
  align-items: center;
  margin-left: 6px;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.2px;
}

.group-status-pill.is-new {
  background: rgba(16, 185, 129, 0.16);
  color: #10b981;
}

.group-status-pill.is-kicked {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
}

.group-status-pill.is-pending {
  background: rgba(245, 158, 11, 0.16);
  color: #d97706;
}

.group-status-pill.is-req {
  background: rgba(59, 130, 246, 0.16);
  color: #3b82f6;
}

.kicked-group-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 14px 16px calc(14px + env(safe-area-inset-bottom, 0px));
  background: rgba(15, 23, 42, 0.65);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  text-align: center;
}

.kicked-group-bar[hidden] {
  display: none !important;
}

.kicked-group-text {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
}

.kicked-group-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  max-width: 340px;
}

.kicked-rejoin-btn,
.kicked-delete-btn {
  flex: 1;
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.kicked-rejoin-btn {
  border: none;
  background: #2563eb;
  color: #ffffff;
}

.kicked-rejoin-btn:disabled {
  opacity: 0.6;
  cursor: default;
}

.kicked-delete-btn {
  border: 1px solid rgba(239, 68, 68, 0.35);
  background: rgba(239, 68, 68, 0.12);
  color: #ef4444;
}

:root[data-theme="light"] .kicked-group-bar {
  background: #f8fafc;
  border-top-color: rgba(15, 23, 42, 0.08);
}

/* Ensure incoming toast sender name and preview never collapse */
.incoming-msg-meta {
  flex: 1;
  min-width: 0;
}

.incoming-msg-meta strong {
  color: #f8fafc;
}

:root[data-theme="light"] .incoming-msg-meta strong {
  color: #0f172a;
}

.friend-row-pin-badge {
  display: inline-flex;
  align-items: center;
  margin-left: 6px;
  font-size: 11px;
  opacity: 0.78;
  vertical-align: middle;
}


/* Aesthetic Tab Icons, Group Info Action Cards & Compact Kicked Bar */
.friends-tab-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  position: relative;
}

.tab-svg-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.friends-tab-btn .hub-notif-count {
  position: static;
  margin-left: 2px;
}

.group-action-card-wrap {
  margin-bottom: 12px;
}

.group-action-card-wrap.is-bottom {
  margin-top: 12px;
  margin-bottom: 4px;
}

.group-action-row-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: none;
  background: transparent;
  color: var(--primary-light);
  font-size: 13.5px;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.group-action-row-btn:hover {
  background: rgba(255, 255, 255, 0.05);
}

:root[data-theme="light"] .group-action-row-btn {
  color: #2563eb;
}

:root[data-theme="light"] .group-action-row-btn:hover {
  background: rgba(15, 23, 42, 0.04);
}

.group-action-row-btn.is-danger {
  color: #ef4444 !important;
}

.group-action-row-btn svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.kicked-group-bar {
  flex-direction: row !important;
  justify-content: space-between !important;
  align-items: center !important;
  gap: 12px !important;
  padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px)) !important;
  text-align: left !important;
}

.kicked-group-text {
  flex: 1;
  min-width: 0;
  font-size: 12.5px !important;
}

.kicked-group-actions {
  width: auto !important;
  flex-shrink: 0;
  gap: 8px !important;
}

.kicked-icon-btn {
  flex: none !important;
  width: 38px !important;
  height: 38px !important;
  padding: 0 !important;
  border-radius: 999px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
}

.kicked-icon-btn svg {
  width: 17px;
  height: 17px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}


/* Full-width balanced mobile/app layout & APK safe-area spacing */
.app {
  width: 100%;
  max-width: 560px;
  padding: 0;
  box-sizing: border-box;
}

.auth-shell,
.editorial-auth-shell {
  width: 100%;
  padding-left: max(20px, env(safe-area-inset-left, 20px)) !important;
  padding-right: max(20px, env(safe-area-inset-right, 20px)) !important;
  padding-top: max(24px, env(safe-area-inset-top, 24px)) !important;
  padding-bottom: max(24px, env(safe-area-inset-bottom, 24px)) !important;
  box-sizing: border-box;
}

.editorial-auth-top {
  padding-top: max(12px, env(safe-area-inset-top, 12px));
}

.hub-shell {
  width: 100%;
  padding-left: 0 !important;
  padding-right: 0 !important;
  box-sizing: border-box;
}

.hub-topbar,
:root[data-theme="light"] .hub-topbar {
  width: 100%;
  padding:
    max(16px, env(safe-area-inset-top, 16px))
    max(18px, env(safe-area-inset-right, 18px))
    12px
    max(18px, env(safe-area-inset-left, 18px)) !important;
  box-sizing: border-box;
}

.hub-body {
  width: 100% !important;
  max-width: 100% !important;
  padding:
    4px
    max(18px, env(safe-area-inset-right, 18px))
    calc(88px + env(safe-area-inset-bottom, 0px))
    max(18px, env(safe-area-inset-left, 18px)) !important;
  box-sizing: border-box;
}

.chat-header {
  padding-left: max(16px, env(safe-area-inset-left, 16px)) !important;
  padding-right: max(16px, env(safe-area-inset-right, 16px)) !important;
  padding-top: max(14px, env(safe-area-inset-top, 14px)) !important;
  box-sizing: border-box;
}

:root.is-webview-edge .editorial-auth-top,
:root.is-webview-edge .chat-header {
  padding-top: max(32px, env(safe-area-inset-top, 32px)) !important;
}

:root.is-webview-edge .hub-topbar {
  padding-top: max(28px, env(safe-area-inset-top, 28px)) !important;
}

.home-content {
  padding: 16px max(18px, env(safe-area-inset-right, 18px)) 16px max(18px, env(safe-area-inset-left, 18px));
  max-width: 440px;
}

.hub-bottom-nav {
  width: 100%;
  max-width: 560px;
  left: 50%;
  right: auto;
  transform: translateX(-50%);
  padding-left: max(14px, env(safe-area-inset-left, 14px));
  padding-right: max(14px, env(safe-area-inset-right, 14px));
  box-sizing: border-box;
}

/* Search bar pill alignment polish */
.hub-id-search-form {
  height: 40px !important;
  padding: 0 0 0 16px !important;
  gap: 8px !important;
  overflow: hidden;
  box-sizing: border-box;
}

.hub-id-search-form input {
  font-size: 13px !important;
  line-height: 1.3;
}

.hub-search-submit {
  width: 38px !important;
  height: 38px !important;
  padding: 0 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex-shrink: 0;
}

/* Consistent safe-area left/right spacing inside all chat screens */
#chatScreen .messages {
  padding:
    10px
    max(14px, env(safe-area-inset-right, 14px))
    14px
    max(14px, env(safe-area-inset-left, 14px)) !important;
  box-sizing: border-box;
}

#chatScreen .bottom-panel {
  padding:
    6px
    max(14px, env(safe-area-inset-right, 14px))
    calc(12px + env(safe-area-inset-bottom, 0px))
    max(14px, env(safe-area-inset-left, 14px)) !important;
  box-sizing: border-box;
}

#chatScreen .kicked-group-bar {
  margin:
    0
    calc(-1 * max(14px, env(safe-area-inset-right, 14px)))
    calc(-1 * calc(12px + env(safe-area-inset-bottom, 0px)))
    calc(-1 * max(14px, env(safe-area-inset-left, 14px))) !important;
  padding-left: max(16px, env(safe-area-inset-left, 16px)) !important;
  padding-right: max(16px, env(safe-area-inset-right, 16px)) !important;
}


/* Kicked bar waiting animation & cancel rejoin button */
.kicked-group-status {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
}

.kicked-waiting-anim {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.kicked-waiting-anim[hidden] {
  display: none !important;
}

.kicked-waiting-ring {
  width: 18px;
  height: 18px;
  border-radius: 999px;
  border: 2.5px solid rgba(37, 99, 235, 0.22);
  border-top-color: #2563eb;
  animation: kickedSpin 0.85s linear infinite;
}

@keyframes kickedSpin {
  to { transform: rotate(360deg); }
}

.kicked-cancel-btn {
  border: 1px solid rgba(239, 68, 68, 0.35);
  background: rgba(239, 68, 68, 0.12);
  color: #ef4444;
}

.kicked-cancel-btn[hidden],
.kicked-rejoin-btn[hidden],
.kicked-delete-btn[hidden] {
  display: none !important;
}

/* Neat Rejoin Requests buttons inside Group Info */
.rejoin-req-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.rejoin-accept-btn,
.rejoin-decline-btn {
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.12s ease, opacity 0.15s ease;
}

.rejoin-accept-btn:active,
.rejoin-decline-btn:active {
  transform: scale(0.94);
}

.rejoin-accept-btn {
  border: none;
  background: #2563eb;
  color: #ffffff;
}

.rejoin-decline-btn {
  border: 1px solid rgba(15, 23, 42, 0.14);
  background: #ffffff;
  color: #475569;
}

.rejoin-accept-btn svg,
.rejoin-decline-btn svg {
  width: 15px;
  height: 15px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2.3;
  stroke-linecap: round;
  stroke-linejoin: round;
}


/* Visible blinking highlight when jumping to a tagged/replied message */
@keyframes messageTagPulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(37, 99, 235, 0);
    outline: 2px solid rgba(37, 99, 235, 0);
    transform: scale(1);
  }
  18%, 52%, 82% {
    box-shadow: 0 0 0 5px rgba(37, 99, 235, 0.28), 0 0 18px rgba(37, 99, 235, 0.45);
    outline: 2.5px solid #2563eb;
    outline-offset: 2px;
    transform: scale(1.025);
  }
  35%, 68% {
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1), 0 0 6px rgba(37, 99, 235, 0.15);
    outline: 2px solid rgba(37, 99, 235, 0.35);
    outline-offset: 2px;
    transform: scale(1);
  }
}

.message-highlight {
  position: relative;
  z-index: 20;
  animation: messageTagPulse 1.75s ease-in-out 1 !important;
}


/* ==================================================
   VISUAL ELEVATION, ANIMATIONS & POLISHED CARDS
================================================== */

:root[data-theme="light"] body {
  background: #f1f5f9 !important;
}

@keyframes hubPanelEnter {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes cardPopIn {
  from {
    opacity: 0;
    transform: translateY(6px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.hub-tab-panel:not([hidden]) {
  animation: hubPanelEnter 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.hub-icon-btn,
.friends-tab-btn,
.hub-bottom-tab,
.mode-btn,
.friend-list-row {
  transition: transform 0.14s ease, box-shadow 0.18s ease, background 0.18s ease, border-color 0.18s ease;
}

.hub-icon-btn:active,
.profile-edit-icon-btn:active,
.friend-list-row:active,
.mode-btn:active:not(:disabled) {
  transform: scale(0.975);
}

/* Custom SVG Pin Badge */
.friend-row-pin-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: 6px;
  color: #2563eb;
  opacity: 0.9;
  vertical-align: middle;
}

.friend-row-pin-badge svg {
  width: 13px;
  height: 13px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2.1;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* Chat row right-aligned timestamp & unread badge */
.friend-row-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
  gap: 5px;
  flex-shrink: 0;
  margin-left: 8px;
}

.friend-row-time {
  font-size: 11px;
  font-weight: 600;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.friend-list-row.is-unread .friend-row-time {
  color: #2563eb;
  font-weight: 700;
}

/* Illustrated Notifications Empty State */
.notif-empty-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 6px;
  padding: 34px 20px;
  border-radius: 18px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04);
  animation: none;
}

.notif-empty-icon {
  width: 48px;
  height: 48px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.1);
  color: #2563eb;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}

.notif-empty-icon svg {
  width: 22px;
  height: 22px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.notif-empty-card strong {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
}

.notif-empty-card span {
  font-size: 12.5px;
  color: #64748b;
  max-width: 250px;
  line-height: 1.45;
}

/* Chats list card elevation */
:root[data-theme="light"] .friends-list-stack,
:root[data-theme="light"] .friends-tabs-bar,
:root[data-theme="light"] .hub-id-search-form {
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04);
}

/* Discover Mode Cards with Tinted Icon Badges */
:root[data-theme="light"] .hub-modes .mode-btn {
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.07) !important;
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04) !important;
  animation: cardPopIn 0.26s ease both;
}

:root[data-theme="light"] .hub-modes .mode-btn:hover:not(:disabled) {
  box-shadow: 0 6px 18px rgba(37, 99, 235, 0.08) !important;
  border-color: rgba(37, 99, 235, 0.2) !important;
}

.hub-modes .mode-icon {
  width: 40px !important;
  height: 40px !important;
  border-radius: 12px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex-shrink: 0;
  font-weight: 700;
}

#startBtn .mode-icon {
  background: rgba(37, 99, 235, 0.11);
  color: #2563eb;
}

#startBtn .stranger-idle-icon {
  stroke: #2563eb;
}

#globalChatBtn .mode-icon {
  background: rgba(99, 102, 241, 0.12);
  color: #4f46e5;
  font-size: 18px;
}

#videoComingSoonBtn .mode-icon {
  background: rgba(100, 116, 139, 0.1);
  color: #64748b;
  font-size: 14px;
}

#resumeActiveChatBtn .mode-icon {
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
}

/* Clean Horizontal Profile Card, Edit Icon Button & Compact 3-Column Stat Boxes */
:root[data-theme="light"] .profile-summary-card,
.profile-summary-card {
  position: relative;
  border-radius: 20px !important;
  padding: 16px 48px 16px 16px !important;
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.07) !important;
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04) !important;
  animation: cardPopIn 0.24s ease both;
}

:root[data-theme="light"] .profile-summary-top,
.profile-summary-top {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  gap: 14px !important;
  padding: 0 !important;
  margin: 0 !important;
}

.profile-summary-card .avatar-preview-circle.large {
  width: 64px !important;
  height: 64px !important;
  flex-shrink: 0;
  border: 2px solid rgba(37, 99, 235, 0.14) !important;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
}

.profile-summary-meta {
  flex: 1;
  min-width: 0;
  text-align: left !important;
}

.profile-name-row {
  display: flex !important;
  align-items: center !important;
  flex-wrap: wrap !important;
  gap: 7px !important;
}

.hub-bio-text {
  margin: 4px 0 0 !important;
  text-align: left !important;
}

.profile-edit-icon-btn {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 2;
  width: 34px;
  height: 34px;
  padding: 0;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #f8fafc;
  color: #0f172a;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.profile-edit-icon-btn svg {
  width: 15px;
  height: 15px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.id-chip-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.id-chip-copy-icon {
  width: 12px;
  height: 12px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 0.7;
}

:root[data-theme="light"] .profile-stats-card,
.profile-stats-card {
  display: grid !important;
  grid-template-columns: repeat(3, 1fr) !important;
  gap: 8px !important;
  background: transparent !important;
  border: none !important;
  border-top: none !important;
  border-bottom: none !important;
  box-shadow: none !important;
  padding: 0 !important;
  margin-top: 10px !important;
}

:root[data-theme="light"] .profile-stat-item,
.profile-stat-item {
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.07) !important;
  border-radius: 14px !important;
  padding: 11px 6px !important;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04) !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 2px !important;
  animation: cardPopIn 0.26s ease both;
}

:root[data-theme="light"] .profile-stat-value,
.profile-stat-value {
  font-size: 17px !important;
  font-weight: 800 !important;
  color: #0f172a !important;
  line-height: 1.15;
}

:root[data-theme="light"] .profile-stat-label,
.profile-stat-label {
  font-size: 11px !important;
  font-weight: 600 !important;
  color: #64748b !important;
}

:root[data-theme="light"] .profile-stat-item::after,
.profile-stat-item::after {
  display: none !important;
}


/* Red unread dot on Resume Active Chat */
.resume-chat-unread-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.18);
  flex-shrink: 0;
}

.resume-chat-unread-dot[hidden] {
  display: none !important;
}


/* Unified Red Badges & Red Dots across entire app */
.hub-bottom-badge,
.global-tag-badge,
.friend-row-unread-badge {
  min-width: 18px !important;
  height: 18px !important;
  padding: 0 5px !important;
  border: none !important;
  border-radius: 999px !important;
  background: #ef4444 !important;
  color: #ffffff !important;
  font-family: 'DM Sans', sans-serif !important;
  font-size: 10.5px !important;
  font-weight: 800 !important;
  line-height: 1 !important;
  box-shadow: none !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex-shrink: 0;
}

.friend-row-unread-dot,
.resume-chat-unread-dot {
  width: 9px !important;
  height: 9px !important;
  margin: 0 !important;
  border-radius: 999px !important;
  background: #ef4444 !important;
  box-shadow: none !important;
  flex-shrink: 0;
}

.hub-bottom-badge[hidden],
.global-tag-badge[hidden],
.friend-row-unread-badge[hidden] {
  display: none !important;
}

/* === Sound & Feedback Toggle Switches === */
.settings-toggle-row {
  cursor: default;
}

.settings-toggle-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.settings-toggle-meta small {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-muted, #64748b);
}

.settings-switch {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  flex-shrink: 0;
  cursor: pointer;
}

.settings-switch input {
  opacity: 0;
  width: 0;
  height: 0;
  position: absolute;
}

.settings-switch-slider {
  position: absolute;
  inset: 0;
  background: rgba(148, 163, 184, 0.35);
  border-radius: 999px;
  transition: background-color 0.2s ease;
}

.settings-switch-slider::before {
  content: "";
  position: absolute;
  width: 18px;
  height: 18px;
  left: 3px;
  top: 3px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.25);
  transition: transform 0.2s ease;
}

.settings-switch input:checked + .settings-switch-slider {
  background: #2563eb;
}

.settings-switch input:checked + .settings-switch-slider::before {
  transform: translateX(20px);
}

/* === Inline Action Button & Settings Row Icons === */
.modal-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.btn-inline-svg {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  opacity: 0.92;
}

.settings-row-left {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.settings-row-svg {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
  color: var(--accent, #2563eb);
  opacity: 0.9;
}

.settings-logout-row .settings-row-svg {
  color: #dc2626;
}

/* === Redesigned Adjust Profile Photo Modal & Edit Profile Remove Photo Pill === */
.avatar-crop-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.avatar-crop-hint {
  margin: 0;
  font-size: 12.5px;
  font-weight: 500;
  color: #64748b;
  text-align: center;
}

.avatar-crop-stage {
  width: 268px;
  height: 268px;
  border-radius: 26px;
  overflow: hidden;
  background: #0f172a;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.22);
  border: 1px solid rgba(148, 163, 184, 0.25);
  touch-action: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

#avatarCropCanvas {
  width: 268px;
  height: 268px;
  display: block;
  border-radius: 26px;
}

.avatar-crop-controls-card {
  width: 100%;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.avatar-crop-controls-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.avatar-crop-zoom-label {
  font-size: 12px;
  font-weight: 700;
  color: #334155;
  letter-spacing: 0.02em;
}

.avatar-crop-zoom-value {
  font-size: 12px;
  font-weight: 700;
  color: #2563eb;
  font-variant-numeric: tabular-nums;
}

.avatar-crop-controls-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.avatar-crop-step-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #0f172a;
  font-size: 16px;
  font-weight: 600;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
}

.avatar-crop-zoom {
  flex: 1;
  min-width: 0;
  accent-color: #2563eb;
  height: 4px;
  cursor: pointer;
}

.avatar-crop-reset-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
  cursor: pointer;
}

.avatar-crop-reset-btn:active,
.avatar-crop-step-btn:active {
  transform: scale(0.95);
}

.edit-remove-photo-btn {
  margin-top: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid rgba(239, 68, 68, 0.25);
  background: rgba(239, 68, 68, 0.08);
  color: #dc2626;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.12s ease;
}

.edit-remove-photo-btn:active {
  background: rgba(239, 68, 68, 0.16);
  transform: scale(0.96);
}

.edit-remove-photo-btn[hidden] {
  display: none !important;
}

#modalAvatarWrap {
  cursor: pointer;
}

/* === Redesigned Story Reply Preview Card (DM Chat) === */
.message.has-story-reply {
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  padding: 0 !important;
}

.message.has-story-reply.mine {
  align-items: flex-end !important;
}

.message.has-story-reply:not(.mine) {
  align-items: flex-start !important;
}

.message.has-story-reply .story-reply-card {
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
  margin: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  border-top: none !important;
  border-bottom: none !important;
  border-radius: 0 !important;
  cursor: pointer;
  max-width: 170px;
}

.message.has-story-reply.mine .story-reply-card {
  align-items: flex-end !important;
  padding: 0 9px 0 0 !important;
  border-left: none !important;
  border-right: 2.5px solid #cbd5e1 !important;
}

.message.has-story-reply:not(.mine) .story-reply-card {
  align-items: flex-start !important;
  padding: 0 0 0 9px !important;
  border-right: none !important;
  border-left: 2.5px solid #cbd5e1 !important;
}

.message.has-story-reply .story-reply-card-label {
  font-size: 10.5px !important;
  font-weight: 600 !important;
  color: #64748b !important;
  letter-spacing: 0.01em !important;
  line-height: 1.2 !important;
}

.message.has-story-reply .story-reply-media-frame {
  position: relative !important;
  display: block !important;
  border-radius: 14px !important;
  overflow: hidden !important;
  border: none !important;
  outline: none !important;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.14) !important;
  background: transparent !important;
  line-height: 0 !important;
}

.message.has-story-reply .story-reply-thumb-img {
  display: block !important;
  width: 88px !important;
  height: 122px !important;
  object-fit: cover !important;
  border: none !important;
  border-radius: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  box-shadow: none !important;
}

.message.has-story-reply .story-reply-thumb-video {
  position: relative !important;
  width: 88px !important;
  height: 122px !important;
  background: linear-gradient(160deg, #1e293b 0%, #0f172a 100%) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  border: none !important;
  border-radius: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  box-shadow: none !important;
  overflow: hidden !important;
}

.message.has-story-reply .story-reply-thumb-video-el {
  position: absolute !important;
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  opacity: 0.92 !important;
}

.message.has-story-reply .story-reply-play-chip {
  position: relative !important;
  z-index: 2 !important;
  width: 32px !important;
  height: 32px !important;
  border-radius: 50% !important;
  background: rgba(15, 23, 42, 0.62) !important;
  backdrop-filter: blur(6px) !important;
  color: #ffffff !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding-left: 2px !important;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.28) !important;
}

.message.has-story-reply .story-reply-thumb-text {
  min-width: 88px !important;
  max-width: 150px !important;
  min-height: 64px !important;
  padding: 12px 14px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  text-align: center !important;
  font-size: 13px !important;
  font-weight: 700 !important;
  line-height: 1.3 !important;
  color: #ffffff !important;
  border: none !important;
  border-radius: 0 !important;
  margin: 0 !important;
  box-shadow: none !important;
}

.message.has-story-reply .story-reply-thumb-cap {
  position: absolute !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  padding: 16px 7px 6px !important;
  font-size: 10.5px !important;
  font-weight: 600 !important;
  line-height: 1.25 !important;
  color: #ffffff !important;
  background: linear-gradient(to top, rgba(15, 23, 42, 0.85), rgba(15, 23, 42, 0)) !important;
  text-align: left !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}

.story-reply-card:active .story-reply-media-frame {
  transform: scale(0.96);
}

/* === Clean New STRANGER Brand Logo (No Dark Border / Outer Rim) === */
.brand-icon:not(.is-friend-avatar) {
  border: none !important;
  background: transparent !important;
  box-shadow: 0 5px 14px rgba(37, 99, 235, 0.24) !important;
  padding: 0 !important;
  overflow: hidden !important;
}

.brand-icon:not(.is-friend-avatar)::before,
.brand-icon:not(.is-friend-avatar)::after {
  display: none !important;
}

.brand-icon:not(.is-friend-avatar) .logo-mark-svg {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  border-radius: inherit !important;
  display: block !important;
}

/* === Delete Story Loading Spinner & Anti-Spam State === */
#storyDeleteBtn.is-deleting {
  opacity: 0.72;
  pointer-events: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.story-delete-spinner {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #ef4444;
  display: inline-block;
  flex-shrink: 0;
  animation: storyDeleteSpin 0.65s linear infinite;
}

.story-delete-loading-pill {
  position: fixed;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 10020;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 11px 18px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.88);
  backdrop-filter: blur(8px);
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}

.story-delete-loading-pill[hidden] {
  display: none !important;
}

@keyframes storyDeleteSpin {
  to { transform: rotate(360deg); }
}

/* === Safe-Area Full Media Fit (Immersive Edge-to-Edge, No Crop) === */
.story-viewer-content,
#storyContentWrap {
  padding-top: calc(env(safe-area-inset-top, 0px) + 4px) !important;
  padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 4px) !important;
  padding-left: env(safe-area-inset-left, 0px) !important;
  padding-right: env(safe-area-inset-right, 0px) !important;
  box-sizing: border-box !important;
}

.story-media-el,
.story-media-el.is-cover {
  object-fit: contain !important;
  width: 100% !important;
  height: 100% !important;
  max-width: 100% !important;
  max-height: 100% !important;
  border-radius: 0 !important;
}

.story-viewer-top {
  padding-top: calc(env(safe-area-inset-top, 0px) + 10px) !important;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0)) !important;
}

.story-reply-bar {
  padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 10px) !important;
}

.photo-fullscreen-stage {
  padding: calc(env(safe-area-inset-top, 0px) + 8px) env(safe-area-inset-right, 0px) calc(env(safe-area-inset-bottom, 0px) + 8px) env(safe-area-inset-left, 0px) !important;
  box-sizing: border-box !important;
}

/* Balanced responsive safe-area insets for Hub, Chat & Bottom Nav */
.hub-topbar {
  padding-top: calc(env(safe-area-inset-top, 0px) + 14px) !important;
}

.hub-bottom-nav {
  padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 8px) !important;
}

.chat-header {
  padding-top: calc(env(safe-area-inset-top, 0px) + 10px) !important;
}

.bottom-panel {
  padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 10px) !important;
}

.photo-fullscreen-image,
.video-fullscreen-player {
  max-width: 100% !important;
  max-height: 100% !important;
  width: auto !important;
  height: auto !important;
  object-fit: contain !important;
}

.photo-fullscreen-btn {
  top: calc(env(safe-area-inset-top, 0px) + 14px) !important;
  right: calc(env(safe-area-inset-right, 0px) + 14px) !important;
}

/* === Redesigned Group Info Profile Card (Matching User Profile Modal) === */
.group-profile-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06);
  overflow: hidden;
  margin-bottom: 14px;
}

.group-profile-top {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 16px 14px;
}

.group-profile-avatar {
  width: 68px !important;
  height: 68px !important;
  flex-shrink: 0;
  border: 2px solid #e2e8f0 !important;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
  cursor: pointer;
}

.group-profile-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.group-profile-name {
  margin: 0;
  font-size: 19px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
  word-break: break-word;
}

.group-profile-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.1);
  color: #2563eb;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.group-profile-edit-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #334155;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  transition: transform 0.12s ease, background-color 0.15s ease;
}

.group-profile-edit-btn:active {
  transform: scale(0.94);
  background: #e2e8f0;
}

.group-profile-stats {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 10px;
  border-top: 1px solid #f1f5f9;
  border-bottom: 1px solid #f1f5f9;
  background: #f8fafc;
}

.group-profile-stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.group-profile-stat strong {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
}

.group-profile-stat span {
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
}

.group-profile-stat-div {
  width: 1px;
  height: 24px;
  background: #e2e8f0;
}

.group-profile-desc-box {
  padding: 12px 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.group-profile-desc-label {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: #64748b;
}

.group-profile-desc-text {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.45;
  color: #334155;
  word-break: break-word;
}

/* === Native App Density (WhatsApp-style Edge-to-Edge & Snug Rhythm) + Profile Fix + Collapsible Stories === */
.hub-topbar,
:root[data-theme="light"] .hub-topbar {
  padding-top: max(env(safe-area-inset-top, 0px), 10px) !important;
  padding-bottom: 6px !important;
  padding-left: max(env(safe-area-inset-left, 0px), 14px) !important;
  padding-right: max(env(safe-area-inset-right, 0px), 14px) !important;
}

.hub-body {
  padding-top: 2px !important;
  padding-bottom: calc(74px + max(env(safe-area-inset-bottom, 0px), 8px)) !important;
  padding-left: max(env(safe-area-inset-left, 0px), 10px) !important;
  padding-right: max(env(safe-area-inset-right, 0px), 10px) !important;
}

/* Tighter vertical rhythm inside Chats tab */
#hubTabChats.hub-tab-panel {
  gap: 7px !important;
}

#hubTabChats .hub-id-search-form {
  height: 38px !important;
  margin: 0 !important;
  padding: 0 0 0 14px !important;
}

#hubTabChats .hub-search-submit {
  width: 36px !important;
  height: 36px !important;
}

#friendsStoriesTray.stories-tray {
  gap: 10px !important;
  padding: 2px 2px 4px !important;
  margin: 0 !important;
}

#hubTabChats .friends-tabs-bar {
  padding: 3px !important;
  border-radius: 12px !important;
  margin: 0 !important;
  box-shadow: 0 1px 6px rgba(15, 23, 42, 0.04) !important;
}

#hubTabChats .friends-tab-btn {
  padding: 6px 10px !important;
  font-size: 13px !important;
  border-radius: 9px !important;
}

/* Edge-to-edge WhatsApp-style chat list (removes floating card box margins) */
#hubTabChats .friends-screen-list {
  margin-left: calc(max(env(safe-area-inset-left, 0px), 10px) * -1) !important;
  margin-right: calc(max(env(safe-area-inset-right, 0px), 10px) * -1) !important;
  width: calc(100% + max(env(safe-area-inset-left, 0px), 10px) + max(env(safe-area-inset-right, 0px), 10px)) !important;
}

#hubTabChats .friends-list-stack,
:root[data-theme="light"] #hubTabChats .friends-list-stack {
  border-radius: 0 !important;
  border-left: none !important;
  border-right: none !important;
  border-top: 1px solid rgba(15, 23, 42, 0.06) !important;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06) !important;
  box-shadow: none !important;
  background: #ffffff !important;
}

#hubTabChats .friend-list-row {
  padding: 10px max(env(safe-area-inset-right, 0px), 14px) 10px max(env(safe-area-inset-left, 0px), 14px) !important;
  gap: 12px !important;
  border-bottom: 1px solid rgba(15, 23, 42, 0.055) !important;
}

#hubTabChats .friend-list-row:last-child {
  border-bottom: none !important;
}

#hubTabChats .friend-list-row .avatar-preview-circle,
#hubTabChats .friend-list-row .friend-avatar {
  width: 48px !important;
  height: 48px !important;
  flex-shrink: 0 !important;
}

/* Keep Discover & Profile clean and slightly denser */
.hub-tab-panel {
  gap: 10px !important;
}

.discover-action-card {
  padding: 13px 14px !important;
  border-radius: 16px !important;
}

/* Profile card: FIX edit pencil button overlapping copy ID pill */
.profile-summary-card {
  padding: 14px 14px !important;
  border-radius: 18px !important;
}

.profile-summary-top {
  gap: 12px !important;
  align-items: center !important;
}

.profile-summary-meta {
  min-width: 0 !important;
  padding-right: 42px !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  gap: 5px !important;
}

.profile-name-row {
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  gap: 5px !important;
  width: 100% !important;
  min-width: 0 !important;
}

.hub-display-name {
  max-width: 100% !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
}

.id-chip-btn {
  max-width: 100% !important;
  flex-shrink: 0 !important;
}

.profile-edit-icon-btn {
  top: 12px !important;
  right: 12px !important;
  width: 34px !important;
  height: 34px !important;
}

/* Snug Chat Screen Header & Bottom Bar (Safe-Area Protected) */
.chat-header {
  padding-top: calc(max(env(safe-area-inset-top, 0px), 10px) + 2px) !important;
  padding-bottom: 6px !important;
  padding-left: max(env(safe-area-inset-left, 0px), 12px) !important;
  padding-right: max(env(safe-area-inset-right, 0px), 12px) !important;
}

.bottom-panel {
  padding-top: 6px !important;
  padding-bottom: max(env(safe-area-inset-bottom, 0px), 10px) !important;
  padding-left: max(env(safe-area-inset-left, 0px), 12px) !important;
  padding-right: max(env(safe-area-inset-right, 0px), 12px) !important;
}

#chatScreen .messages {
  padding-left: max(env(safe-area-inset-left, 0px), 12px) !important;
  padding-right: max(env(safe-area-inset-right, 0px), 12px) !important;
}

.hub-bottom-nav {
  padding-bottom: max(env(safe-area-inset-bottom, 0px), 8px) !important;
  padding-left: max(env(safe-area-inset-left, 0px), 6px) !important;
  padding-right: max(env(safe-area-inset-right, 0px), 6px) !important;
}

/* Collapsible Story Tray on Scroll in Chats */
#friendsStoriesTray.stories-tray {
  max-height: 104px;
  opacity: 1;
  overflow-x: auto;
  overflow-y: hidden;
  transition: max-height 0.24s cubic-bezier(0.22, 1, 0.36, 1),
              opacity 0.18s ease,
              margin 0.24s ease,
              padding 0.24s ease;
  will-change: max-height, opacity;
}

#friendsStoriesTray.stories-tray.is-stories-collapsed {
  max-height: 0 !important;
  opacity: 0 !important;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  pointer-events: none !important;
}

/* === Auth / Welcome Screen Balanced Mobile Polish === */
.auth-shell,
.editorial-auth-shell {
  padding-top: max(env(safe-area-inset-top, 0px), 14px) !important;
  padding-bottom: max(env(safe-area-inset-bottom, 0px), 14px) !important;
  padding-left: max(env(safe-area-inset-left, 0px), 18px) !important;
  padding-right: max(env(safe-area-inset-right, 0px), 18px) !important;
  justify-content: space-between !important;
  gap: 12px !important;
}

.editorial-auth-top {
  padding-top: 2px !important;
  padding-bottom: 0 !important;
  margin: 0 !important;
}

:root.is-webview-edge .editorial-auth-top {
  padding-top: max(env(safe-area-inset-top, 0px), 14px) !important;
}

.editorial-auth-hero {
  margin: auto 0 !important;
  padding: 0 0 22px 0 !important;
  gap: 0 !important;
}

.editorial-auth-hero .auth-kicker {
  margin-bottom: 10px !important;
  font-size: 11px !important;
  letter-spacing: 0.08em !important;
}

.editorial-auth-hero .auth-title {
  font-size: clamp(30px, 8.2vw, 38px) !important;
  line-height: 1.08 !important;
  margin-bottom: 12px !important;
}

.editorial-auth-hero .auth-subtitle {
  font-size: 14px !important;
  line-height: 1.5 !important;
  margin-bottom: 0 !important;
}

.editorial-auth-hero .auth-switch-row {
  margin-top: 20px !important;
  gap: 10px !important;
}

.editorial-auth-hero .auth-switch-btn,
.editorial-auth-hero .auth-btn-solid,
.editorial-auth-hero .auth-btn-outline {
  height: 48px !important;
  min-height: 48px !important;
  padding: 0 18px !important;
  border-radius: 14px !important;
  font-size: 14.5px !important;
  font-weight: 700 !important;
}

.auth-footer {
  padding: 4px 0 2px !important;
  margin: 0 !important;
}

/* === Comprehensive Chat Screen, Bubbles, Pills & Button Polish (v=20261345) === */
.chat-header {
  padding-top: max(env(safe-area-inset-top, 0px), 8px) !important;
  padding-bottom: 8px !important;
  padding-left: max(env(safe-area-inset-left, 0px), 10px) !important;
  padding-right: max(env(safe-area-inset-right, 0px), 10px) !important;
  gap: 8px !important;
  min-height: 54px !important;
}

.chat-header-left {
  gap: 8px !important;
}

.chat-back-btn {
  width: 36px !important;
  height: 36px !important;
  min-width: 36px !important;
  border-radius: 50% !important;
  border: none !important;
  background: rgba(15, 23, 42, 0.045) !important;
  color: #0f172a !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 0 !important;
  box-shadow: none !important;
  transition: transform 0.12s ease, background-color 0.15s ease !important;
}

.chat-back-btn:active {
  transform: scale(0.92) !important;
  background: rgba(15, 23, 42, 0.09) !important;
}

.chat-header .hub-icon-btn,
#chatMenuBtn,
#chatHeaderMenuBtn,
.chat-header-menu-btn {
  width: 36px !important;
  height: 36px !important;
  min-width: 36px !important;
  border: none !important;
  background: rgba(15, 23, 42, 0.045) !important;
  box-shadow: none !important;
}

.chat-header .hub-icon-btn:active,
#chatMenuBtn:active,
#chatHeaderMenuBtn:active {
  transform: scale(0.92) !important;
  background: rgba(15, 23, 42, 0.09) !important;
}

.chat-brand-text h2 {
  font-size: 15px !important;
  line-height: 1.2 !important;
}

.connection-indicator {
  font-size: 11.5px !important;
  line-height: 1.2 !important;
  margin-top: 1px !important;
}

/* Messages spacing & crisp bubbles (Global, Group, DM, Random) */
#chatScreen .messages {
  padding-top: 8px !important;
  padding-bottom: 10px !important;
  padding-left: max(env(safe-area-inset-left, 0px), 10px) !important;
  padding-right: max(env(safe-area-inset-right, 0px), 10px) !important;
  gap: 5px !important;
}

.group-system-pill {
  padding: 4px 11px !important;
  font-size: 11px !important;
  line-height: 1.3 !important;
  margin: 2px auto !important;
  border-radius: 999px !important;
  background: rgba(15, 23, 42, 0.06) !important;
  color: #475569 !important;
}

.message {
  padding: 7px 11px 6px !important;
  border-radius: 15px !important;
  gap: 3px !important;
}

.message-sender-avatar {
  width: 28px !important;
  height: 28px !important;
}

.message-content {
  font-size: 14px !important;
  line-height: 1.38 !important;
}

.message-time {
  font-size: 10px !important;
  line-height: 1.1 !important;
  margin-top: 1px !important;
}

.message-reply {
  padding: 4px 8px !important;
  border-radius: 8px !important;
  margin-bottom: 3px !important;
  font-size: 12px !important;
  line-height: 1.3 !important;
}

/* Sleeker bottom composer bar */
.bottom-panel {
  padding-top: 6px !important;
  padding-bottom: max(env(safe-area-inset-bottom, 0px), 8px) !important;
  padding-left: max(env(safe-area-inset-left, 0px), 10px) !important;
  padding-right: max(env(safe-area-inset-right, 0px), 10px) !important;
}

.input-bar,
.chat-input-shell,
.composer-bar {
  min-height: 46px !important;
  padding: 4px 5px !important;
  border-radius: 24px !important;
  gap: 6px !important;
}

.attach-btn,
.send-btn {
  width: 38px !important;
  height: 38px !important;
  min-width: 38px !important;
  border-radius: 50% !important;
  transition: transform 0.12s ease, filter 0.12s ease !important;
}

.attach-btn:active,
.send-btn:active {
  transform: scale(0.92) !important;
}

/* Unified crisp circular icon buttons (topbar, modals, story viewer) */
.hub-icon-btn {
  width: 36px !important;
  height: 36px !important;
  border: none !important;
  background: rgba(15, 23, 42, 0.045) !important;
  box-shadow: none !important;
  transition: transform 0.12s ease, background-color 0.15s ease !important;
}

.hub-icon-btn:active {
  transform: scale(0.92) !important;
  background: rgba(15, 23, 42, 0.09) !important;
}

.story-head-btn,
.modal-close-btn,
.profile-modal-close {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 0 !important;
  transition: transform 0.12s ease, background-color 0.15s ease !important;
}

.story-head-btn:active,
.modal-close-btn:active,
.profile-modal-close:active {
  transform: scale(0.92) !important;
}

/* Sleek Discover arrow badge */
.mode-arrow {
  width: 30px !important;
  height: 30px !important;
  border-radius: 50% !important;
  background: rgba(15, 23, 42, 0.04) !important;
  color: #475569 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex-shrink: 0 !important;
}

/* === Chat Bubble, Reply Quote Crescent Fix & Snug Spacing (v=20261346) === */
.chat-header {
  background: #ffffff !important;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07) !important;
  box-shadow: none !important;
}

#chatScreen .messages {
  gap: 4px !important;
  padding: 8px max(env(safe-area-inset-right, 0px), 10px) 8px max(env(safe-area-inset-left, 0px), 10px) !important;
}

.message {
  margin: 0 !important;
  padding: 6px 10px 5px !important;
  gap: 2px !important;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04) !important;
}

.message:not(.mine) {
  border-radius: 4px 14px 14px 14px !important;
  border: 1px solid rgba(15, 23, 42, 0.065) !important;
}

.message.mine {
  border-radius: 14px 4px 14px 14px !important;
  border: none !important;
}

/* Fix ugly curved parenthesis border on reply quotes */
.message-reply,
:root[data-theme="light"] .message:not(.mine) .message-reply {
  border-radius: 2px 6px 6px 2px !important;
  border-left: 3px solid #2563eb !important;
  padding: 3px 8px !important;
  margin-bottom: 3px !important;
  background: rgba(15, 23, 42, 0.045) !important;
  color: #334155 !important;
  font-size: 11px !important;
  line-height: 1.3 !important;
  overflow: hidden !important;
}

.message.mine .message-reply {
  border-radius: 2px 6px 6px 2px !important;
  border-left: 3px solid rgba(255, 255, 255, 0.92) !important;
  background: rgba(15, 23, 42, 0.22) !important;
  color: rgba(255, 255, 255, 0.96) !important;
}

.message-content {
  font-size: 14px !important;
  line-height: 1.32 !important;
}

.message-time {
  font-size: 9.5px !important;
  line-height: 1 !important;
  margin-top: 2px !important;
  opacity: 0.78 !important;
}

.message-sender-avatar {
  width: 28px !important;
  height: 28px !important;
  box-shadow: none !important;
  border: 1px solid rgba(15, 23, 42, 0.06) !important;
}

/* Clean, grounded composer bar */
.bottom-panel {
  padding-top: 4px !important;
  padding-bottom: max(env(safe-area-inset-bottom, 0px), 8px) !important;
  background: transparent !important;
}

.input-bar,
.chat-input-shell,
.composer-bar {
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06) !important;
  border: 1px solid rgba(15, 23, 42, 0.08) !important;
  min-height: 44px !important;
  padding: 3px 4px 3px 14px !important;
}

/* === Remove Excess Top Gap on WebView/PWA/Acode Headers (v=20261347) === */
:root.is-webview-edge .chat-header,
:root[data-theme="light"] .chat-header,
.chat-header {
  padding-top: max(env(safe-area-inset-top, 0px), 8px) !important;
  padding-bottom: 8px !important;
}

:root.is-webview-edge .hub-topbar,
:root[data-theme="light"] .hub-topbar,
.hub-topbar {
  padding-top: max(env(safe-area-inset-top, 0px), 8px) !important;
  padding-bottom: 6px !important;
}

:root.is-webview-edge .hub-shell,
.hub-shell {
  padding-top: 0 !important;
}

:root.is-webview-edge .editorial-auth-top,
.editorial-auth-top {
  padding-top: 0 !important;
}

:root.is-webview-edge .story-viewer-top,
.story-viewer-top {
  padding-top: max(env(safe-area-inset-top, 0px), 10px) !important;
}

/* === Fix Chat Horizontal Scroll / Avatar Clearance (v=20261348) === */
#chatScreen,
#chatScreen .messages {
  overflow-x: hidden !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}

#chatScreen .messages {
  padding-left: max(env(safe-area-inset-left, 0px), 10px) !important;
  padding-right: max(env(safe-area-inset-right, 0px), 10px) !important;
  touch-action: pan-y;
}

/* Reserve exact space for external 28px avatars positioned at left/right: -34px */
#chatScreen:not(.is-friend-chat) .message:not(.mine) {
  margin-left: 34px !important;
  margin-right: 0 !important;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}

#chatScreen:not(.is-friend-chat) .message.mine {
  margin-right: 34px !important;
  margin-left: 0 !important;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}

/* Friend DM hides external avatars, so use full width cleanly */
#chatScreen.is-friend-chat .message:not(.mine),
#chatScreen.is-friend-chat .message.mine {
  margin-left: 0 !important;
  margin-right: 0 !important;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}

.message:not(.mine) .message-sender-avatar {
  left: -34px !important;
}

.message.mine .message-sender-avatar {
  right: -34px !important;
}

/* === Fullscreen Photo Viewer Size Fix + Group Avatar & Member Row UX (v=20261349) === */
.photo-fullscreen {
  background: #000000 !important;
}

.photo-fullscreen-stage {
  padding: max(env(safe-area-inset-top, 0px), 12px) 0 max(env(safe-area-inset-bottom, 0px), 12px) 0 !important;
}

.photo-fullscreen-image {
  width: 100vw !important;
  height: auto !important;
  max-width: 100vw !important;
  max-height: 86dvh !important;
  object-fit: contain !important;
  display: block !important;
}

.photo-fullscreen-btn {
  top: calc(max(env(safe-area-inset-top, 0px), 12px) + 6px) !important;
  right: calc(max(env(safe-area-inset-right, 0px), 12px) + 2px) !important;
  background: rgba(255, 255, 255, 0.16) !important;
  color: #ffffff !important;
  border: 1px solid rgba(255, 255, 255, 0.22) !important;
  backdrop-filter: blur(8px) !important;
  -webkit-backdrop-filter: blur(8px) !important;
}

.group-profile-avatar {
  cursor: pointer !important;
  transition: transform 0.12s ease !important;
}

.group-profile-avatar:active {
  transform: scale(0.95) !important;
}

.group-info-member-row.is-clickable-member {
  cursor: pointer !important;
  transition: background-color 0.14s ease !important;
}

.group-info-member-row.is-clickable-member:active {
  background: rgba(37, 99, 235, 0.06) !important;
}

/* === Group Moderator Role, Edit Permission & Kick Requests (v=20261351) === */
.group-member-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.group-mod-pill {
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(79, 70, 229, 0.12);
  color: #4f46e5;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.group-role-toggle-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid rgba(15, 23, 42, 0.12);
  background: #f8fafc;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.12s ease, background-color 0.15s ease, color 0.15s ease;
}

.group-role-toggle-btn.is-mod {
  background: rgba(79, 70, 229, 0.12);
  border-color: rgba(79, 70, 229, 0.28);
  color: #4f46e5;
}

.group-role-toggle-btn:active {
  transform: scale(0.92);
}

.group-mod-perm-card {
  margin-top: 2px;
}

.group-mod-perm-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  cursor: pointer;
}

.group-mod-perm-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.group-mod-perm-text strong {
  font-size: 13.5px;
  color: #0f172a;
}

.group-mod-perm-text span {
  font-size: 11.5px;
  line-height: 1.35;
  color: #64748b;
}

.group-mod-perm-toggle {
  width: 20px;
  height: 20px;
  accent-color: #2563eb;
  flex-shrink: 0;
}

.group-kick-req-item {
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
}

.group-kick-req-item:last-child {
  border-bottom: none;
}

.group-kick-req-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.group-kick-req-meta {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.group-kick-req-meta strong {
  font-size: 13.5px;
  color: #0f172a;
}

.group-kick-req-meta small {
  font-size: 11.5px;
  color: #64748b;
}

.group-kick-req-reason {
  font-size: 12.5px;
  line-height: 1.4;
  color: #334155;
  background: #f8fafc;
  border-left: 3px solid #ef4444;
  border-radius: 2px 8px 8px 2px;
  padding: 6px 10px;
  word-break: break-word;
}

.group-pending-pill {
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(245, 158, 11, 0.14);
  color: #b45309;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
}

.group-kick-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.group-kick-form-desc {
  margin: 0 0 2px;
  font-size: 13.5px;
  line-height: 1.45;
  color: #334155;
}

.group-kick-reason-input {
  width: 100%;
  box-sizing: border-box;
  border-radius: 12px;
  border: 1px solid rgba(15, 23, 42, 0.14);
  padding: 10px 12px;
  font: inherit;
  font-size: 13.5px;
  resize: vertical;
  background: #ffffff;
  color: #0f172a;
}

.group-kick-reason-input:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

/* === Red Kick Request Badge + Request Origin Labels (v=20261355) === */
.group-status-pill.is-kick-req {
  background: rgba(239, 68, 68, 0.14) !important;
  color: #dc2626 !important;
  border: 1px solid rgba(239, 68, 68, 0.25) !important;
}

.group-req-origin {
  font-size: 11px !important;
  line-height: 1.3 !important;
  font-weight: 500 !important;
}

.group-req-origin.is-mod-add {
  color: #2563eb !important;
}

.group-req-origin.is-rejoin {
  color: #b45309 !important;
}


/* === Material You Chats Hub Concept (v=20261362) === */
#hubSearchForm[hidden] {
  display: none !important;
}

#hubSearchForm.is-open {
  animation: hubSearchSlideIn 0.18s ease-out;
}

@keyframes hubSearchSlideIn {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Rounded-square Stories (replacing circular rings) */
.story-ring {
  border-radius: 16px !important;
}

.story-ring-inner,
.story-ring-inner img,
.story-ring-inner .avatar-fallback {
  border-radius: 13px !important;
}

.story-add-badge {
  border-radius: 8px !important;
  right: -3px !important;
  bottom: -3px !important;
}

/* Material 3 coral-red numeric unread badge */
.friend-row-unread-badge {
  min-width: 22px !important;
  height: 22px !important;
  padding: 0 6px !important;
  border-radius: 999px !important;
  background: #f0625d !important;
  color: #ffffff !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  line-height: 1 !important;
  box-shadow: 0 2px 6px rgba(240, 98, 93, 0.28) !important;
}

/* Media preview label with soft mini-icon */
.chat-media-preview {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #2563eb;
  font-weight: 600;
}

.chat-media-preview svg {
  width: 13px;
  height: 13px;
  flex-shrink: 0;
  stroke: currentColor;
  fill: none;
  stroke-width: 2.1;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* Floating Action Button (bottom-right above bottom nav) */
.hub-chat-fab {
  position: fixed;
  right: 18px;
  bottom: calc(max(env(safe-area-inset-bottom, 0px), 10px) + 74px);
  z-index: 42;
  width: 56px;
  height: 56px;
  border: none;
  border-radius: 18px;
  background: #bfdbfe;
  color: #1e3a8a;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 18px rgba(37, 99, 235, 0.2), 0 2px 6px rgba(15, 23, 42, 0.08);
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.14s ease, background 0.14s ease;
}

.hub-chat-fab:hover {
  background: #93c5fd;
}

.hub-chat-fab:active {
  transform: scale(0.94);
}

.hub-chat-fab[hidden] {
  display: none !important;
}

.hub-chat-fab svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* Material You pill indicator on active bottom nav tab */
.hub-bottom-tab .hub-bottom-icon {
  padding: 5px 18px;
  border-radius: 999px;
  transition: background 0.16s ease, color 0.16s ease;
}

.hub-bottom-tab.is-active .hub-bottom-icon,
:root[data-theme="light"] .hub-bottom-tab.is-active .hub-bottom-icon {
  background: #dbeafe !important;
  color: #1d4ed8 !important;
}

/* Leave comfortable scroll room behind FAB */
#hubTabChats .friends-screen-list {
  padding-bottom: 84px !important;
}


/* === Dedicated Search & Contacts Subpages + Fixed FAB & Nav Pill (v=20261363) === */
.hub-chat-fab {
  position: fixed !important;
  right: 18px !important;
  bottom: calc(max(env(safe-area-inset-bottom, 0px), 10px) + 74px) !important;
  z-index: 60 !important;
  width: 56px !important;
  height: 56px !important;
  border-radius: 18px !important;
  background: #bfdbfe !important;
  color: #1e3a8a !important;
  box-shadow: 0 8px 22px rgba(37, 99, 235, 0.22), 0 2px 6px rgba(15, 23, 42, 0.08) !important;
}

/* Fix bottom nav pill centering and badge alignment */
.hub-bottom-tab .hub-bottom-icon {
  width: 56px !important;
  height: 32px !important;
  padding: 0 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  position: relative !important;
  border-radius: 999px !important;
}

.hub-bottom-tab .hub-bottom-icon svg {
  width: 21px !important;
  height: 21px !important;
}

.hub-bottom-tab .hub-bottom-badge {
  top: -3px !important;
  right: 4px !important;
}

/* Subpage full-screen layout */
.subpage-screen {
  background: #f8fafc;
  color: #0f172a;
  display: none;
  flex-direction: column;
  height: 100dvh;
  width: 100%;
  overflow: hidden;
}

.subpage-screen.active {
  display: flex;
}

.subpage-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: calc(max(env(safe-area-inset-top, 0px), 10px) + 6px) 16px 12px;
  background: #f8fafc;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  flex-shrink: 0;
}

.subpage-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #0f172a;
}

.subpage-count-pill {
  margin-left: auto;
  min-width: 26px;
  height: 24px;
  padding: 0 8px;
  border-radius: 999px;
  background: #dbeafe;
  color: #1d4ed8;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.subpage-body {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding: 14px 16px calc(max(env(safe-area-inset-bottom, 0px), 14px) + 24px);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.subpage-search-form {
  margin: 0 !important;
  flex: 0 0 auto !important;
  height: 48px !important;
  min-height: 48px !important;
  max-height: 48px !important;
  align-items: center !important;
}

.subpage-filter-wrap,
.contacts-action-tile {
  flex: 0 0 auto !important;
}

.subpage-hint {
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  color: #64748b;
}

.subpage-result-area {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.search-result-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.search-result-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.search-result-meta strong {
  font-size: 15px;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search-result-meta small {
  font-size: 12px;
  color: #64748b;
}

.search-result-empty {
  padding: 22px 16px;
  text-align: center;
  background: #ffffff;
  border-radius: 16px;
  border: 1px dashed rgba(15, 23, 42, 0.14);
  color: #64748b;
  font-size: 13.5px;
}

.subpage-filter-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 44px;
  padding: 0 14px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.1);
  color: #64748b;
}

.subpage-filter-wrap input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: #0f172a;
}

.contacts-action-tile {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 14px;
  border-radius: 16px;
  border: 1px solid rgba(37, 99, 235, 0.14);
  background: #eff6ff;
  color: #1e3a8a;
  text-align: left;
  cursor: pointer;
}

.contacts-action-tile:active {
  transform: scale(0.99);
}

.contacts-action-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #dbeafe;
  color: #1d4ed8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.contacts-action-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.contacts-action-text strong {
  font-size: 14.5px;
  font-weight: 700;
  color: #1e3a8a;
}

.contacts-action-text small {
  font-size: 12px;
  color: #3b82f6;
}

.contacts-list {
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  overflow: hidden;
}

.contact-manage-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
}

.contact-manage-row:last-child {
  border-bottom: none;
}

.contact-manage-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.contact-manage-meta strong {
  font-size: 14.5px;
  font-weight: 600;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.contact-manage-meta small {
  font-size: 11.5px;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.contact-manage-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.contact-act-btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: transform 0.12s ease, background 0.12s ease;
}

.contact-act-btn:active {
  transform: scale(0.92);
}

.contact-act-btn svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.contact-act-btn.is-chat {
  background: #dbeafe;
  color: #1d4ed8;
}

.contact-act-btn.is-unfollow {
  background: #f1f5f9;
  color: #475569;
  border-color: rgba(15, 23, 42, 0.08);
}

.contact-act-btn.is-block {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.contact-act-btn.is-block.is-blocked {
  background: #dc2626;
  color: #ffffff;
}


/* === Consistent Hairline Dividers on Chats Hub (v=20261365) === */
.hub-topbar {
  border-bottom: 1px solid rgba(15, 23, 42, 0.06) !important;
  padding-bottom: 12px !important;
}

#friendsStoriesTray {
  border-bottom: 1px solid rgba(15, 23, 42, 0.06) !important;
  padding-bottom: 10px !important;
}

.hub-bottom-nav {
  border-top: 1px solid rgba(15, 23, 42, 0.06) !important;
}


/* === Header Vertical Centering & Tighter Larger Stories (v=20261366) === */
.hub-topbar {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  padding: calc(max(env(safe-area-inset-top, 0px), 10px) + 6px) 16px 12px !important;
  min-height: 60px !important;
  box-sizing: border-box !important;
}

.hub-topbar-left {
  display: flex !important;
  align-items: center !important;
  height: 36px !important;
}

.hub-topbar-title {
  margin: 0 !important;
  padding: 0 !important;
  line-height: 1 !important;
  display: flex !important;
  align-items: center !important;
}

.hub-topbar-actions {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
}

/* Remove excess vertical gap above & below Stories and enlarge story cards */
#hubTabChats.hub-tab-panel {
  gap: 0 !important;
}

#friendsStoriesTray {
  padding: 10px 14px 9px !important;
  margin: 0 !important;
  gap: 12px !important;
  align-items: flex-start !important;
}

.story-tray-item {
  width: 70px !important;
  gap: 5px !important;
}

.story-ring {
  width: 68px !important;
  height: 68px !important;
  padding: 2.5px !important;
  border-radius: 18px !important;
}

.story-ring-inner,
.story-ring-inner img,
.story-ring-inner .avatar-fallback {
  border-radius: 14px !important;
}

.story-name {
  font-size: 11.5px !important;
  line-height: 1.2 !important;
}

.friends-tabs-bar {
  margin-top: 10px !important;
  margin-bottom: 8px !important;
}


/* === Group Row Micro-Alignment Precision (v=20261367) === */
.friend-row-meta strong {
  display: inline-flex !important;
  align-items: center !important;
  flex-wrap: nowrap !important;
  gap: 6px !important;
  line-height: 1.25 !important;
  max-width: 100% !important;
}

.group-badge-pill,
.group-status-pill {
  margin-left: 0 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  line-height: 1 !important;
  height: 18px !important;
  padding: 0 7px !important;
  vertical-align: middle !important;
  flex-shrink: 0 !important;
}

.friend-row-pin-badge {
  margin-left: 0 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  vertical-align: middle !important;
  line-height: 1 !important;
  height: 18px !important;
  flex-shrink: 0 !important;
}

.friend-row-pin-badge svg {
  width: 13px !important;
  height: 13px !important;
  display: block !important;
}

.friend-row-meta small {
  display: flex !important;
  align-items: center !important;
  gap: 3px !important;
  line-height: 1.3 !important;
  min-width: 0 !important;
  overflow: hidden !important;
  white-space: nowrap !important;
  text-overflow: ellipsis !important;
}

.chat-preview-label {
  flex-shrink: 0 !important;
  line-height: 1.3 !important;
}

.chat-media-preview {
  display: inline-flex !important;
  align-items: center !important;
  gap: 4px !important;
  line-height: 1.3 !important;
  vertical-align: middle !important;
  flex-shrink: 0 !important;
}

.chat-media-preview svg {
  width: 13px !important;
  height: 13px !important;
  display: block !important;
  transform: translateY(-0.5px);
}

#friendsStoriesTray {
  padding-left: 16px !important;
  padding-right: 16px !important;
}


/* === Exact Stories & Chats/Notif Spacing Precision (v=20261368) === */
#hubTabChats.hub-tab-panel {
  gap: 0 !important;
  padding-top: 0 !important;
}

#friendsStoriesTray.stories-tray {
  max-height: 124px !important;
  padding: 8px 6px 8px !important;
  margin: 0 !important;
  gap: 12px !important;
  border-bottom: 1px solid rgba(15, 23, 42, 0.08) !important;
  box-sizing: border-box !important;
}

#friendsStoriesTray .story-tray-item {
  width: 72px !important;
  gap: 5px !important;
}

#friendsStoriesTray .story-ring {
  width: 70px !important;
  height: 70px !important;
  padding: 2.5px !important;
  border-radius: 18px !important;
}

#friendsStoriesTray .story-ring-inner,
#friendsStoriesTray .story-ring-inner img,
#friendsStoriesTray .story-ring-inner .avatar-fallback {
  border-radius: 14px !important;
}

#hubTabChats .friends-tabs-bar {
  margin: 10px 0 10px !important;
  padding: 3px !important;
}


/* === Bigger Story Card & Tighter Top Gap (v=20261369) === */
#hubScreen .hub-body {
  padding-top: 0 !important;
}

#friendsStoriesTray.stories-tray {
  max-height: 142px !important;
  padding: 6px 6px 8px !important;
  margin: 0 !important;
  gap: 10px !important;
}

#friendsStoriesTray .story-tray-item {
  width: 82px !important;
  gap: 5px !important;
}

#friendsStoriesTray .story-ring {
  width: 80px !important;
  height: 80px !important;
  padding: 2.5px !important;
  border-radius: 20px !important;
}

#friendsStoriesTray .story-ring-inner,
#friendsStoriesTray .story-ring-inner img,
#friendsStoriesTray .story-ring-inner .avatar-fallback {
  border-radius: 16px !important;
}


/* === Circle Stories + Toggle Bar + Reaction Spacing + Full-Height Search Btn (v=20261370) === */
.stories-section-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 6px 2px;
  flex-shrink: 0;
}

.stories-section-label {
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #64748b;
}

.stories-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  border: none;
  background: transparent;
  color: #2563eb;
  font-size: 12px;
  font-weight: 600;
  padding: 3px 6px;
  border-radius: 8px;
  cursor: pointer;
}

.stories-toggle-btn:active {
  background: rgba(37, 99, 235, 0.08);
}

.stories-toggle-chevron {
  transition: transform 0.2s ease;
}

.stories-toggle-btn[aria-expanded="false"] .stories-toggle-chevron {
  transform: rotate(180deg);
}

#friendsStoriesTray.stories-tray {
  max-height: 114px !important;
  padding: 4px 6px 8px !important;
  margin: 0 !important;
  gap: 6px !important;
  border-bottom: 1px solid rgba(15, 23, 42, 0.08) !important;
  transition: max-height 0.22s ease, opacity 0.18s ease, padding 0.2s ease !important;
}

#friendsStoriesTray.stories-tray.is-stories-collapsed {
  max-height: 0 !important;
  opacity: 0 !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  overflow: hidden !important;
  pointer-events: none !important;
}

#friendsStoriesTray .story-tray-item {
  width: 68px !important;
  gap: 4px !important;
}

#friendsStoriesTray .story-ring {
  width: 62px !important;
  height: 62px !important;
  padding: 2.5px !important;
  border-radius: 50% !important;
}

#friendsStoriesTray .story-ring-inner,
#friendsStoriesTray .story-ring-inner img,
#friendsStoriesTray .story-ring-inner .avatar-fallback {
  border-radius: 50% !important;
}

#friendsStoriesTray .story-add-badge {
  border-radius: 50% !important;
  right: -1px !important;
  bottom: -1px !important;
}

/* Fix reaction badge overlapping next message bubble across ALL chats */
.message.has-reactions,
.message:has(.message-reactions) {
  min-width: 82px !important;
  margin-bottom: 20px !important;
  z-index: 4 !important;
}

.message:not(.mine) .message-reactions,
.message.mine .message-reactions {
  bottom: -13px !important;
  z-index: 12 !important;
}

/* Match blue circular Search button to full inner height of 48px search bar */
.subpage-search-form {
  padding: 0 2px 0 16px !important;
  height: 48px !important;
  min-height: 48px !important;
  max-height: 48px !important;
  border-radius: 999px !important;
}

.subpage-search-form #hubSearchBtn,
.subpage-search-form .hub-search-submit {
  width: 44px !important;
  height: 44px !important;
  min-width: 44px !important;
  min-height: 44px !important;
  margin: 0 !important;
  border-radius: 50% !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex-shrink: 0 !important;
}

.subpage-search-form .hub-search-submit svg {
  width: 18px !important;
  height: 18px !important;
}

/* Keep group/friend row unread & timestamp crisp */
.friend-row-right {
  gap: 5px !important;
}


/* === Fix Reaction Overlap Specificity Inside #chatScreen (v=20261371) === */
#chatScreen .message.has-reactions,
#chatScreen .message:has(.message-reactions),
#chatScreen:not(.is-friend-chat) .message:not(.mine).has-reactions,
#chatScreen:not(.is-friend-chat) .message.mine.has-reactions,
#chatScreen.is-friend-chat .message:not(.mine).has-reactions,
#chatScreen.is-friend-chat .message.mine.has-reactions,
#chatScreen:not(.is-friend-chat) .message:not(.mine):has(.message-reactions),
#chatScreen:not(.is-friend-chat) .message.mine:has(.message-reactions),
#chatScreen.is-friend-chat .message:not(.mine):has(.message-reactions),
#chatScreen.is-friend-chat .message.mine:has(.message-reactions) {
  margin-bottom: 20px !important;
  min-width: 82px !important;
  z-index: 4 !important;
}


/* === Group Max Members & Slow Mode Selectors (v=20261373) === */
.group-limit-select {
  appearance: none;
  -webkit-appearance: none;
  min-width: 74px;
  height: 34px;
  padding: 0 24px 0 12px;
  border-radius: 10px;
  border: 1px solid rgba(37, 99, 235, 0.2);
  background: #eff6ff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%232563eb' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 8px center;
  color: #1d4ed8;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
}

.group-limit-select:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
}


/* === Slow Mode Countdown Inside Send/Mic Button (v=20261375) === */
#sendBtn.is-slowmode {
  background: #64748b !important;
  color: #ffffff !important;
  opacity: 1 !important;
  cursor: not-allowed !important;
  box-shadow: none !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 0 !important;
}

#sendBtn.is-slowmode > *:not(.send-slowmode-label),
#sendBtn.is-slowmode svg,
#sendBtn.is-slowmode .send-icon,
#sendBtn.is-slowmode .mic-icon {
  display: none !important;
}

#sendBtn .send-slowmode-label {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  font-size: 13px !important;
  font-weight: 700 !important;
  line-height: 1 !important;
  letter-spacing: -0.02em !important;
  color: #ffffff !important;
  font-variant-numeric: tabular-nums !important;
  pointer-events: none !important;
  margin: 0 !important;
  padding: 0 !important;
}


/* === Flip Context Menu Above Bottom Messages (v=20261377) === */
.message.menu-open {
  z-index: 90 !important;
}

.message-context-menu.open-above {
  top: auto !important;
  bottom: calc(100% + 6px) !important;
  z-index: 95 !important;
}


/* === Featured Top Moderator Permissions Row & Pill Switch (v=20261378) === */
.group-mod-perm-row.is-mod-perm-featured {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(79, 70, 229, 0.05)) !important;
  border-radius: 14px 14px 0 0 !important;
  padding: 13px 14px !important;
}

.group-mod-perm-featured-left {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  flex: 1;
}

.group-mod-perm-shield {
  width: 36px;
  height: 36px;
  border-radius: 11px;
  background: #4f46e5;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 3px 10px rgba(79, 70, 229, 0.28);
}

.group-mod-perm-row.is-mod-perm-featured strong {
  color: #312e81 !important;
}

.group-mod-perm-row.is-mod-perm-featured .group-mod-perm-text span {
  color: #4338ca !important;
}

.group-pill-switch {
  position: relative;
  display: inline-block;
  width: 46px;
  height: 26px;
  flex-shrink: 0;
}

.group-pill-switch input {
  opacity: 0;
  width: 0;
  height: 0;
  position: absolute;
}

.group-pill-slider {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: #cbd5e1;
  transition: background 0.18s ease;
  cursor: pointer;
}

.group-pill-slider::before {
  content: "";
  position: absolute;
  left: 3px;
  top: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.22);
  transition: transform 0.18s ease;
}

.group-pill-switch input:checked + .group-pill-slider {
  background: #4f46e5;
}

.group-pill-switch input:checked + .group-pill-slider::before {
  transform: translateX(20px);
}


/* === Group Profile Rules Chips & Outer Muted Badge (v=20261379) === */
.group-stat-cap {
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
}

.group-rules-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0 16px 14px;
}

.group-rule-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 9px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #475569;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1;
}

.group-rule-chip.is-limit {
  background: #eff6ff;
  color: #1d4ed8;
}

.group-rule-chip.is-slow {
  background: #fef3c7;
  color: #b45309;
}

.group-rule-chip.is-muted {
  background: rgba(239, 68, 68, 0.12);
  color: #dc2626;
}

.friend-row-mute-badge {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 18px !important;
  height: 18px !important;
  border-radius: 999px !important;
  background: rgba(239, 68, 68, 0.12) !important;
  color: #dc2626 !important;
  flex-shrink: 0 !important;
}

.friend-row-mute-badge svg {
  width: 11px !important;
  height: 11px !important;
  fill: none !important;
  stroke: currentColor !important;
  stroke-width: 2.3 !important;
  stroke-linecap: round !important;
  stroke-linejoin: round !important;
}

/* Clickable STRANGER ID chip inside chat bubbles */
.chat-id-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  margin: 0 1px;
  border-radius: 999px;
  border: 1px solid rgba(37, 99, 235, 0.28);
  background: rgba(37, 99, 235, 0.10);
  color: #1d4ed8;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.92em;
  font-weight: 700;
  line-height: 1.35;
  vertical-align: baseline;
  cursor: pointer;
  transition: transform 0.12s ease, background 0.15s ease;
}

.chat-id-chip:active {
  transform: scale(0.96);
}

.chat-id-chip svg {
  width: 12px;
  height: 12px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.3;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex-shrink: 0;
}

.message.mine .chat-id-chip {
  background: rgba(255, 255, 255, 0.22);
  border-color: rgba(255, 255, 255, 0.45);
  color: #ffffff;
}

/* === Anonymous Stranger Chat: Hide external avatars like Friend DM (v=20261384) === */
#chatScreen.is-random-chat .message-sender-bar,
#chatScreen.is-random-chat .message-sender-avatar {
  display: none !important;
}

#chatScreen.is-random-chat .message:not(.mine),
#chatScreen.is-random-chat .message.mine {
  margin-left: 0 !important;
  margin-right: 0 !important;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}

#chatScreen.is-random-chat .message:not(.mine).has-reactions,
#chatScreen.is-random-chat .message.mine.has-reactions,
#chatScreen.is-random-chat .message:not(.mine):has(.message-reactions),
#chatScreen.is-random-chat .message.mine:has(.message-reactions) {
  margin-bottom: 20px !important;
  min-width: 82px !important;
  z-index: 4 !important;
}

/* === Chat Header Title & Subtitle Vertical Alignment Polish (v=20261386) === */
#chatScreen .chat-brand {
  align-items: center !important;
}

#chatScreen .chat-brand-text {
  display: flex !important;
  flex-direction: column !important;
  justify-content: center !important;
  gap: 2px !important;
  padding-top: 2px !important;
}

#chatScreen .chat-brand-text h2,
#chatScreen #chatBrandTitle {
  margin: 0 !important;
  padding: 0 !important;
  line-height: 1.15 !important;
}

#chatScreen .connection-indicator {
  margin: 0 !important;
  padding: 0 !important;
  line-height: 1.15 !important;
}

/* === Full-Page Modals (Settings, Group Info, Profile, Login/Register) (v=20261387) === */
.app-modal.is-fullpage {
  padding: 0 !important;
  align-items: stretch !important;
  justify-content: stretch !important;
  background: var(--bg-soft, #f8fafc) !important;
}

.app-modal.is-fullpage .modal-backdrop {
  display: none !important;
}

.app-modal.is-fullpage .modal-box,
.app-modal.is-fullpage .modal-card,
.app-modal.is-fullpage .auth-modal-box {
  width: 100% !important;
  max-width: 100% !important;
  height: 100dvh !important;
  max-height: 100dvh !important;
  margin: 0 !important;
  border-radius: 0 !important;
  border: none !important;
  box-shadow: none !important;
  display: flex !important;
  flex-direction: column !important;
  background: var(--bg-soft, #f8fafc) !important;
}

.app-modal.is-fullpage .sheet-handle {
  display: none !important;
}

.app-modal.is-fullpage .modal-header {
  flex: 0 0 auto !important;
  padding: max(14px, env(safe-area-inset-top)) 16px 14px !important;
  background: #ffffff !important;
  border-bottom: 1px solid rgba(15, 23, 42, 0.08) !important;
}

.app-modal.is-fullpage .modal-body {
  flex: 1 1 auto !important;
  overflow-y: auto !important;
  -webkit-overflow-scrolling: touch;
  max-height: none !important;
  padding: 16px 16px max(24px, env(safe-area-inset-bottom)) !important;
}

.app-modal.is-fullpage .modal-actions {
  flex: 0 0 auto !important;
  background: #ffffff !important;
  border-top: 1px solid rgba(15, 23, 42, 0.08) !important;
  padding: 12px 16px max(16px, env(safe-area-inset-bottom)) !important;
}

/* Auth modal full-page layout */
#authModal.is-fullpage .auth-card {
  width: 100% !important;
  max-width: 480px !important;
  height: 100dvh !important;
  max-height: 100dvh !important;
  margin: 0 auto !important;
  border-radius: 0 !important;
  border: none !important;
  box-shadow: none !important;
  background: transparent !important;
  padding: max(56px, env(safe-area-inset-top)) 20px max(28px, env(safe-area-inset-bottom)) !important;
  overflow-y: auto !important;
  display: flex !important;
  flex-direction: column !important;
  justify-content: flex-start !important;
}

#authModal.is-fullpage .auth-modal-close {
  top: max(14px, env(safe-area-inset-top)) !important;
  right: 16px !important;
}

#authModal.is-fullpage .signup-identity-strip {
  grid-template-columns: 1fr !important;
  display: flex !important;
  flex-direction: column !important;
}

#authModal.is-fullpage .signup-id-box {
  width: 100% !important;
}

/* === Confirmation & Warning Modals: Centered Dialog Card (v=20261388) === */
#appModal:not(.is-fullpage) {
  align-items: center !important;
  justify-content: center !important;
  padding: 20px !important;
}

#appModal:not(.is-fullpage) .modal-box,
#appModal:not(.is-fullpage) .modal-card {
  width: 100% !important;
  max-width: 380px !important;
  max-height: 80dvh !important;
  margin: auto !important;
  border-radius: 22px !important;
  box-shadow: 0 20px 48px rgba(15, 23, 42, 0.22) !important;
  overflow: hidden !important;
  border: 1px solid rgba(15, 23, 42, 0.08) !important;
}

#appModal:not(.is-fullpage) .sheet-handle {
  display: none !important;
}

#appModal:not(.is-fullpage) .modal-header {
  padding: 18px 18px 12px !important;
}

#appModal:not(.is-fullpage) .modal-body {
  padding: 12px 18px 16px !important;
}

#appModal:not(.is-fullpage) .modal-actions {
  padding: 12px 18px 18px !important;
}

/* === TikTok-Style Profile Page (My Profile + Visited User Profile) (v=20261389) === */
.tt-user-profile-screen {
  background: #ffffff !important;
}

.tt-user-header {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  padding: max(12px, env(safe-area-inset-top)) 14px 12px !important;
  background: #ffffff !important;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07) !important;
  flex: 0 0 auto !important;
}

.tt-header-title {
  margin: 0 !important;
  font-size: 16px !important;
  font-weight: 700 !important;
  color: #0f172a !important;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 65%;
  text-align: center;
}

.tt-profile-scroll {
  flex: 1 1 auto;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  background: #ffffff;
}

.tt-profile-panel {
  background: #ffffff;
  margin: -16px -16px 0;
  padding: 0 0 24px;
  min-height: calc(100% + 16px);
}

.tt-profile-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 20px 20px 18px;
  background: #ffffff;
}

.tt-avatar-circle {
  width: 88px !important;
  height: 88px !important;
  border-radius: 50% !important;
  margin: 0 auto 12px !important;
  border: 2px solid rgba(15, 23, 42, 0.08) !important;
  cursor: pointer;
}

.tt-display-name {
  margin: 0 0 4px !important;
  font-size: 20px !important;
  font-weight: 700 !important;
  color: #0f172a !important;
  line-height: 1.2 !important;
}

.tt-id-meta-row {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}

.tt-id-pill {
  display: inline-flex !important;
  align-items: center !important;
  gap: 3px !important;
  padding: 3px 10px !important;
  margin: 0 0 14px !important;
  border-radius: 999px !important;
  background: #f1f5f9 !important;
  border: 1px solid rgba(15, 23, 42, 0.06) !important;
  color: #475569 !important;
  font-size: 12px !important;
  font-weight: 600 !important;
}

.tt-id-meta-row .tt-id-pill {
  margin-bottom: 0 !important;
}

.tt-stats-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  width: 100%;
  max-width: 320px;
  margin: 2px auto 16px;
}

.tt-stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 64px;
}

.tt-stat-value {
  font-size: 17px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.2;
}

.tt-stat-label {
  font-size: 11.5px;
  font-weight: 500;
  color: #64748b;
  margin-top: 2px;
}

.tt-stat-divider {
  width: 1px;
  height: 22px;
  background: rgba(15, 23, 42, 0.12);
}

.tt-action-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  max-width: 300px;
  margin: 0 auto 12px;
}

.tt-btn {
  flex: 1 1 0;
  height: 40px;
  padding: 0 18px;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  border: 1px solid transparent;
  transition: transform 0.12s ease, opacity 0.12s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.tt-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.tt-btn-primary {
  background: #2563eb;
  color: #ffffff;
}

.tt-btn-secondary {
  background: #f1f5f9;
  color: #0f172a;
  border-color: rgba(15, 23, 42, 0.08);
}

.tt-btn.is-following {
  background: #f1f5f9;
  color: #0f172a;
  border-color: rgba(15, 23, 42, 0.12);
}

.tt-bio-text {
  margin: 2px auto 0 !important;
  max-width: 300px;
  font-size: 13.5px !important;
  line-height: 1.45 !important;
  color: #334155 !important;
  text-align: center !important;
}

.tt-profile-status {
  margin-top: 6px !important;
  font-size: 12px !important;
  min-height: 0 !important;
}

.tt-content-tabs {
  display: flex;
  align-items: stretch;
  border-top: 1px solid rgba(15, 23, 42, 0.08);
  border-bottom: 1px solid rgba(15, 23, 42, 0.08);
  background: #ffffff;
}

.tt-content-tab {
  flex: 1 1 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 44px;
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  color: #94a3b8;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.tt-content-tab svg {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.tt-content-tab.is-active {
  color: #0f172a;
  border-bottom-color: #0f172a;
}

.tt-video-grid-wrap {
  padding: 28px 20px 36px;
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
}

.tt-video-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  max-width: 260px;
  color: #64748b;
}

.tt-video-empty-icon {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: #e2e8f0;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}

.tt-video-empty-icon svg {
  width: 24px;
  height: 24px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.tt-video-empty strong {
  font-size: 14.5px;
  color: #0f172a;
}

.tt-video-empty p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.4;
}

.tt-profile-footer {
  padding: 20px 16px 8px !important;
  background: #f8fafc !important;
}

/* === Refined Left-Avatar Profile, Icon Buttons, Posts Section & Fixed Bottom Nav (v=20261390) === */
#hubScreen .hub-content,
#hubScreen .home-content {
  padding-bottom: calc(90px + env(safe-area-inset-bottom, 0px)) !important;
}

.hub-bottom-nav {
  position: fixed !important;
  bottom: 0 !important;
  z-index: 120 !important;
}

.sp-profile-panel {
  padding: 0 0 24px !important;
  margin: 0 !important;
}

.sp-profile-header {
  background: #ffffff;
  border-radius: 18px;
  border: 1px solid rgba(15, 23, 42, 0.07);
  padding: 16px;
  margin: 12px 14px 12px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
}

.tt-user-profile-screen .sp-profile-header {
  border-radius: 0;
  border: none;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
  margin: 0;
  padding: 18px 16px 16px;
  box-shadow: none;
}

.sp-profile-top-row {
  display: flex;
  align-items: center;
  gap: 13px;
}

.sp-avatar-circle {
  width: 68px !important;
  height: 68px !important;
  border-radius: 50% !important;
  flex-shrink: 0 !important;
  margin: 0 !important;
  border: 2px solid rgba(15, 23, 42, 0.08) !important;
  cursor: pointer;
}

.sp-profile-meta {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.sp-name-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sp-display-name {
  margin: 0 !important;
  font-size: 18px !important;
  font-weight: 700 !important;
  color: #0f172a !important;
  line-height: 1.2 !important;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sp-icon-btn {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  background: #f1f5f9;
  color: #334155;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  padding: 0;
  transition: transform 0.12s ease;
}

.sp-icon-btn:active {
  transform: scale(0.93);
}

.sp-icon-btn svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.sp-id-pill {
  align-self: flex-start;
  display: inline-flex !important;
  align-items: center !important;
  gap: 4px !important;
  padding: 3px 9px !important;
  border-radius: 999px !important;
  background: #f1f5f9 !important;
  border: 1px solid rgba(15, 23, 42, 0.06) !important;
  color: #475569 !important;
  font-size: 11.5px !important;
  font-weight: 600 !important;
}

.sp-user-meta-pills {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
}

.sp-id-static {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #64748b;
  font-size: 11.5px;
  font-weight: 600;
  user-select: none;
  -webkit-user-select: none;
}

.sp-id-static code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
}

.sp-user-icon-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.sp-action-icon-btn {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  background: #f1f5f9;
  color: #0f172a;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: transform 0.12s ease, opacity 0.12s ease;
}

.sp-action-icon-btn:active:not(:disabled) {
  transform: scale(0.93);
}

.sp-action-icon-btn:disabled {
  opacity: 0.55;
}

.sp-action-icon-btn.is-primary {
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
}

.sp-action-icon-btn.is-following {
  background: #f1f5f9;
  border-color: rgba(15, 23, 42, 0.12);
  color: #334155;
}

.sp-action-icon-btn svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.1;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.sp-bio-text {
  margin: 12px 0 0 !important;
  font-size: 13.5px !important;
  line-height: 1.45 !important;
  color: #334155 !important;
  text-align: left !important;
}

.sp-stats-strip {
  display: flex;
  align-items: center;
  justify-content: space-around;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(15, 23, 42, 0.07);
}

.sp-stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 64px;
}

.sp-stat-value {
  font-size: 16px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.2;
}

.sp-stat-label {
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
  margin-top: 2px;
}

.sp-stat-divider {
  width: 1px;
  height: 22px;
  background: rgba(15, 23, 42, 0.1);
}

.sp-posts-header {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 12px 16px;
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: 0.01em;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
  background: #ffffff;
}

.sp-posts-header svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: #2563eb;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.sp-posts-grid-wrap {
  padding: 28px 16px 32px;
  min-height: 210px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
}

.sp-posts-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 5px;
  max-width: 250px;
  color: #64748b;
}

.sp-posts-empty-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: #e2e8f0;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}

.sp-posts-empty-icon svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.sp-posts-empty strong {
  font-size: 14px;
  color: #0f172a;
}

.sp-posts-empty p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.4;
}

.sp-profile-footer {
  padding: 18px 16px 8px !important;
  background: transparent !important;
}

/* === Pixel-Aligned Name/ID/Group Pills & Subtle Hairline Dividers (v=20261391) === */
.sp-profile-meta {
  align-items: flex-start !important;
  gap: 6px !important;
  padding-top: 2px !important;
}

.sp-name-line {
  width: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
  align-items: center !important;
}

.sp-display-name,
.mini-profile-ident h3 {
  margin: 0 !important;
  padding: 0 !important;
  line-height: 1.15 !important;
  text-align: left !important;
}

.sp-id-pill,
.sp-id-static,
.sp-user-meta-pills {
  margin: 0 !important;
  align-self: flex-start !important;
}

.sp-bio-text {
  margin: 14px 0 0 !important;
  padding-top: 12px !important;
  border-top: 1px solid rgba(15, 23, 42, 0.06) !important;
}

.tt-profile-status:empty {
  display: none !important;
}

.tt-profile-status {
  margin-top: 8px !important;
  padding: 6px 10px !important;
  border-radius: 10px !important;
  background: rgba(37, 99, 235, 0.07) !important;
  color: #1d4ed8 !important;
  font-size: 12px !important;
  text-align: left !important;
}

/* Group Info Card: exact left alignment between Group Name & GROUP badge */
.mini-profile-ident {
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  justify-content: center !important;
  gap: 6px !important;
}

.mini-profile-ident .mini-profile-id-pill,
.mini-profile-ident .group-badge-pill,
.group-info-card .group-type-badge {
  margin: 0 !important;
  align-self: flex-start !important;
}

/* === Rock-Solid App-Shell Fixed Bottom Nav (Chats, Discover & Profile) (v=20261392) === */
#hubScreen.active {
  display: flex !important;
  flex-direction: column !important;
  height: 100dvh !important;
  max-height: 100dvh !important;
  overflow: hidden !important;
}

#hubScreen .home.hub-shell {
  display: flex !important;
  flex-direction: column !important;
  height: 100% !important;
  min-height: 0 !important;
  overflow: hidden !important;
  flex: 1 1 auto !important;
}

#hubScreen .home-content,
#hubScreen .hub-content {
  flex: 1 1 auto !important;
  min-height: 0 !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  -webkit-overflow-scrolling: touch !important;
  padding-bottom: 24px !important;
}

#hubScreen .hub-bottom-nav {
  position: relative !important;
  top: auto !important;
  bottom: auto !important;
  left: auto !important;
  right: auto !important;
  transform: none !important;
  flex: 0 0 auto !important;
  width: 100% !important;
  max-width: 100% !important;
  z-index: 120 !important;
  padding-bottom: max(8px, env(safe-area-inset-bottom, 0px)) !important;
}

/* Keep floating compose FAB anchored cleanly above the bottom nav */
#hubScreen .hub-chat-fab {
  position: absolute !important;
  right: 16px !important;
  bottom: calc(76px + env(safe-area-inset-bottom, 0px)) !important;
  z-index: 130 !important;
}

/* === Tight Name + ID Alignment on My Profile & User Profile (v=20261393) === */
.sp-profile-top-row {
  align-items: center !important;
}

.sp-profile-meta {
  display: flex !important;
  flex-direction: column !important;
  justify-content: center !important;
  align-items: flex-start !important;
  gap: 5px !important;
  padding-top: 0 !important;
}

.sp-edit-right-btn {
  margin-left: auto !important;
  align-self: center !important;
  flex-shrink: 0 !important;
}

/* === Exact Pixel Alignment: User Profile Name/ID & Group Profile Name/GROUP Badge (v=20261394) === */
.group-profile-top {
  align-items: center !important;
  gap: 13px !important;
}

.group-profile-meta {
  display: flex !important;
  flex-direction: column !important;
  justify-content: center !important;
  align-items: flex-start !important;
  gap: 5px !important;
  margin: 0 !important;
  padding: 0 !important;
  min-width: 0 !important;
}

.group-profile-name {
  margin: 0 !important;
  padding: 0 !important;
  line-height: 1.15 !important;
  text-align: left !important;
}

.group-profile-badge {
  margin: 0 !important;
  align-self: flex-start !important;
  line-height: 1.2 !important;
}

/* User Profile (#userProfileScreen): identical clean alignment & typography to My Profile */
#userProfileScreen .sp-name-line {
  display: block !important;
  margin: 0 !important;
  padding: 0 !important;
  line-height: 1 !important;
}

#userProfileScreen .sp-display-name {
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif !important;
  margin: 0 !important;
  padding: 0 !important;
  line-height: 1.15 !important;
  text-align: left !important;
}

#userProfileScreen .sp-user-meta-pills {
  display: flex !important;
  align-items: center !important;
  gap: 6px !important;
  margin: 0 !important;
  padding: 0 !important;
}

#userProfileScreen .sp-id-static {
  margin: 0 !important;
  line-height: 1.2 !important;
}

/* === 1-Tap Avatar Action Popover in Edit Profile (v=20261395) === */
.edit-avatar-menu-host {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
}

.edit-avatar-popover {
  position: absolute;
  top: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  min-width: 196px;
  padding: 6px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.09);
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.16);
  display: flex;
  flex-direction: column;
  gap: 2px;
  z-index: 40;
}

.edit-avatar-popover[hidden] {
  display: none !important;
}

.edit-avatar-opt {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border: none;
  border-radius: 11px;
  background: transparent;
  color: #0f172a;
  font-size: 13.5px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.edit-avatar-opt:active {
  background: #f1f5f9;
}

.edit-avatar-opt svg {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex-shrink: 0;
}

.edit-avatar-opt.is-danger {
  color: #dc2626;
}

.edit-avatar-opt.is-danger:active {
  background: rgba(220, 38, 38, 0.08);
}

/* === Staff Room Entry Card inside Group Info (v=20261397) === */
.staff-room-entry-card {
  background: linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%) !important;
  border: 1px solid rgba(79, 70, 229, 0.18) !important;
}

.staff-room-entry-btn {
  width: 100%;
  display: flex !important;
  align-items: center !important;
  gap: 12px !important;
  padding: 13px 14px !important;
  text-align: left !important;
  background: transparent !important;
  border: none !important;
  cursor: pointer;
}

.staff-room-entry-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: #4f46e5;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.staff-room-entry-icon svg {
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.1;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.staff-room-entry-copy {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.staff-room-entry-copy strong {
  font-size: 14px;
  font-weight: 700;
  color: #1e1b4b;
  line-height: 1.2;
}

.staff-room-entry-copy small {
  font-size: 12px;
  color: #4338ca;
  line-height: 1.25;
}

.staff-room-entry-chevron {
  font-size: 20px;
  font-weight: 600;
  color: #4f46e5;
  flex-shrink: 0;
}

/* === Group / Staff Room Segmented Tabs (v=20261399) === */
.group-room-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 3px;
  margin: 8px 12px 2px;
  border-radius: 12px;
  background: #f1f5f9;
  border: 1px solid rgba(15, 23, 42, 0.06);
  box-shadow: 0 1px 6px rgba(15, 23, 42, 0.04);
  flex-shrink: 0;
}

.group-room-tabs[hidden] {
  display: none !important;
}

.group-room-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 34px;
  padding: 6px 10px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: #64748b;
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.14s ease, background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}

.group-room-tab .tab-svg-icon {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.group-room-tab.is-active {
  background: #ffffff;
  color: #0f172a;
  border-color: rgba(15, 23, 42, 0.06);
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.07);
}

.group-room-tab[data-group-room="staff"].is-active {
  color: #4f46e5;
}

.group-room-tab:active {
  transform: scale(0.975);
}

:root[data-theme="dark"] .group-room-tabs {
  background: rgba(148, 163, 184, 0.12);
  border-color: rgba(148, 163, 184, 0.14);
}

:root[data-theme="dark"] .group-room-tab {
  color: #94a3b8;
}

:root[data-theme="dark"] .group-room-tab.is-active {
  background: #1e293b;
  color: #f8fafc;
  border-color: rgba(255, 255, 255, 0.08);
}

:root[data-theme="dark"] .group-room-tab[data-group-room="staff"].is-active {
  color: #a5b4fc;
}

/* === Staff Room Unread Badges & Toast Accent (v=20261401) === */
.group-room-tab-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: #2563eb;
  color: #ffffff;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1;
}

.group-room-tab-badge.is-staff {
  background: #4f46e5;
}

.group-room-tab-badge[hidden] {
  display: none !important;
}

.friend-row-badges {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
}

.friend-row-staff-unread-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-width: 22px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: #4f46e5;
  color: #ffffff;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1;
  box-shadow: 0 1px 4px rgba(79, 70, 229, 0.28);
}

.friend-row-staff-unread-badge svg {
  width: 10px;
  height: 10px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2.3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.incoming-msg-toast.is-staff {
  border-color: rgba(79, 70, 229, 0.35) !important;
  box-shadow: 0 10px 28px rgba(79, 70, 229, 0.18) !important;
}

.incoming-msg-toast.is-staff .incoming-msg-dot {
  background: #4f46e5 !important;
  box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.16) !important;
}

/* === Staff Room Unread Divider Accent (v=20261403) === */
.unread-divider.is-staff span {
  background: rgba(79, 70, 229, 0.1) !important;
  color: #4f46e5 !important;
}

/* === Clean Minimal Tabs & Twin Row Badges (v=20261410) === */
#hubTabChats .friends-tabs-bar {
  gap: 4px !important;
  padding: 3px !important;
}

#hubTabChats .friends-tab-btn {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 6px !important;
  min-height: 36px !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  letter-spacing: -0.01em !important;
}

#hubTabChats .friends-tab-btn .tab-svg-icon {
  width: 15px !important;
  height: 15px !important;
}

#hubTabChats .friends-tab-btn .hub-notif-count {
  min-width: 18px !important;
  height: 18px !important;
  padding: 0 5px !important;
  font-size: 10.5px !important;
  font-weight: 700 !important;
  line-height: 1 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  margin-left: 0 !important;
}

#hubTabChats .friends-tab-btn .hub-notif-count[hidden] {
  display: none !important;
}

.friend-row-badges {
  gap: 5px !important;
  align-items: center !important;
}

.friend-row-unread-badge,
.friend-row-staff-unread-badge {
  height: 20px !important;
  min-width: 20px !important;
  font-size: 10.5px !important;
  line-height: 1 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 0 6px !important;
  box-sizing: border-box !important;
}

/* === Minimal Red Dot Badges on Chats / Notifications Sub-Tabs (v=20261411) === */
#hubTabChats .friends-tab-btn .hub-notif-count {
  width: 7px !important;
  height: 7px !important;
  min-width: 7px !important;
  padding: 0 !important;
  border-radius: 999px !important;
  font-size: 0 !important;
  color: transparent !important;
  overflow: hidden !important;
  background: #ef4444 !important;
  box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.16) !important;
}

/* === Unified Notification Design System (v=20261412) === */
/* 1. All Red Dot Indicators (Chats tab, Notifications tab) */
#hubTabChats .friends-tab-btn .hub-notif-count,
.hub-notif-count.is-dot {
  width: 8px !important;
  height: 8px !important;
  min-width: 8px !important;
  padding: 0 !important;
  border-radius: 999px !important;
  font-size: 0 !important;
  color: transparent !important;
  background: #ef4444 !important;
  box-shadow: 0 0 0 2px #ffffff !important;
  flex-shrink: 0 !important;
}

/* 2. All Regular Numeric Unread Badges (Bottom Nav, Chat Rows, Group Chat Tab) */
.hub-bottom-tab .hub-bottom-badge,
.friend-row-unread-badge,
.group-room-tab-badge:not(.is-staff) {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  min-width: 20px !important;
  height: 20px !important;
  padding: 0 6px !important;
  border-radius: 999px !important;
  background: #ef4444 !important;
  color: #ffffff !important;
  font-family: 'DM Sans', sans-serif !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  line-height: 1 !important;
  box-sizing: border-box !important;
  box-shadow: 0 1px 4px rgba(239, 68, 68, 0.28) !important;
}

.hub-bottom-tab .hub-bottom-badge[hidden],
.friend-row-unread-badge[hidden],
.group-room-tab-badge[hidden] {
  display: none !important;
}

/* 3. Staff Room Numeric Badges (Same exact pill geometry, Indigo accent) */
.friend-row-staff-unread-badge,
.group-room-tab-badge.is-staff {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  min-width: 20px !important;
  height: 20px !important;
  padding: 0 6px !important;
  border-radius: 999px !important;
  background: #4f46e5 !important;
  color: #ffffff !important;
  font-family: 'DM Sans', sans-serif !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  line-height: 1 !important;
  box-sizing: border-box !important;
  box-shadow: 0 1px 4px rgba(79, 70, 229, 0.28) !important;
}

.friend-row-staff-unread-badge[hidden],
.group-room-tab-badge.is-staff[hidden] {
  display: none !important;
}

/* === Universal Red Dot Standard & Global @ Mention Jump Button (v=20261414) === */
.hub-unread-dot,
.friend-row-unread-dot,
.resume-chat-unread-dot,
#hubTabChats .friends-tab-btn .hub-notif-count,
.hub-notif-count.is-dot {
  width: 8px !important;
  height: 8px !important;
  min-width: 8px !important;
  max-width: 8px !important;
  padding: 0 !important;
  border-radius: 999px !important;
  font-size: 0 !important;
  color: transparent !important;
  background: #ef4444 !important;
  border: none !important;
  box-shadow: 0 0 0 2px #ffffff !important;
  box-sizing: content-box !important;
  flex-shrink: 0 !important;
}

.hub-unread-dot[hidden],
.friend-row-unread-dot[hidden],
.resume-chat-unread-dot[hidden],
#hubTabChats .friends-tab-btn .hub-notif-count[hidden] {
  display: none !important;
}

#chatScreen {
  position: relative;
}

.global-mention-jump-btn {
  position: fixed;
  right: 16px;
  bottom: 92px;
  z-index: 40;
  width: 42px;
  height: 42px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #ffffff;
  color: #2563eb;
  font-family: 'DM Sans', sans-serif;
  font-size: 19px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.14);
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.18s ease;
}

.global-mention-jump-btn:active {
  transform: scale(0.94);
}

.global-mention-jump-btn[hidden] {
  display: none !important;
}

.global-mention-jump-btn .gmj-count {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: #ef4444;
  color: #ffffff;
  font-family: 'DM Sans', sans-serif;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  box-shadow: 0 0 0 2px #ffffff, 0 1px 4px rgba(239, 68, 68, 0.28);
}

.global-mention-jump-btn .gmj-count[hidden] {
  display: none !important;
}

:root[data-theme="dark"] .global-mention-jump-btn {
  background: #1e293b;
  color: #60a5fa;
  border-color: rgba(255, 255, 255, 0.12);
}

.message.is-mention-highlight .bubble,
.message.is-mention-highlight {
  animation: mentionPulseHighlight 1.8s ease-out;
}

@keyframes mentionPulseHighlight {
  0% {
    background-color: rgba(37, 99, 235, 0.22);
    border-radius: 14px;
  }
  100% {
    background-color: transparent;
  }
}

/* === Global Reply Jump Icon & Group @ Mention Picker (v=20261417) === */
.global-mention-jump-btn .gmj-reply-icon {
  width: 19px;
  height: 19px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2.3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.group-mention-picker {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 220px;
  overflow-y: auto;
  margin: 0 2px 6px;
  padding: 6px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.14);
}

.group-mention-picker[hidden] {
  display: none !important;
}

.group-mention-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border: none;
  border-radius: 11px;
  background: transparent;
  color: #0f172a;
  font-family: 'DM Sans', sans-serif;
  text-align: left;
  cursor: pointer;
  transition: background 0.14s ease;
}

.group-mention-item:active,
.group-mention-item:hover {
  background: rgba(37, 99, 235, 0.08);
}

.group-mention-avatar {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  overflow: hidden;
  flex-shrink: 0;
  background: #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  color: #334155;
}

.group-mention-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.group-mention-meta {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  flex: 1;
}

.group-mention-name-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.group-mention-name-row strong {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.group-mention-role {
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 999px;
  flex-shrink: 0;
}

.group-mention-role.is-admin {
  background: rgba(16, 185, 129, 0.14);
  color: #059669;
}

.group-mention-role.is-mod {
  background: rgba(79, 70, 229, 0.14);
  color: #4f46e5;
}

.group-mention-id {
  font-size: 11.5px;
  color: #64748b;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

:root[data-theme="dark"] .group-mention-picker {
  background: #1e293b;
  border-color: rgba(255, 255, 255, 0.1);
}

:root[data-theme="dark"] .group-mention-item,
:root[data-theme="dark"] .group-mention-name-row strong {
  color: #f8fafc;
}

:root[data-theme="dark"] .group-mention-id {
  color: #94a3b8;
}

/* === Sleek Compact Inline @str- ID Mention Pill (v=20261418) === */
.chat-id-chip {
  padding: 1px 7px !important;
  gap: 3px !important;
  font-family: 'DM Sans', sans-serif !important;
  font-size: 0.84em !important;
  font-weight: 700 !important;
  line-height: 1.3 !important;
  border-width: 1px !important;
}

.chat-id-chip svg {
  width: 11px !important;
  height: 11px !important;
  stroke-width: 2.3 !important;
}

.chat-id-chip.is-mention {
  background: rgba(37, 99, 235, 0.12) !important;
  border: 1px solid rgba(37, 99, 235, 0.18) !important;
  color: #1d4ed8 !important;
  padding: 1px 6px !important;
  border-radius: 7px !important;
  font-size: 0.85em !important;
  letter-spacing: -0.01em !important;
}

.message.mine .chat-id-chip.is-mention {
  background: rgba(255, 255, 255, 0.22) !important;
  border: 1px solid rgba(255, 255, 255, 0.30) !important;
  color: #ffffff !important;
}

/* === Stacked @ Mention & Reply Jump Buttons (v=20261419) === */
.chat-jump-buttons-stack {
  position: fixed;
  right: 16px;
  bottom: 92px;
  z-index: 40;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  pointer-events: none;
}

.chat-jump-buttons-stack .global-mention-jump-btn {
  position: relative !important;
  right: auto !important;
  bottom: auto !important;
  pointer-events: auto;
}

.chat-jump-buttons-stack .global-mention-jump-btn.is-tag .gmj-at {
  font-family: 'DM Sans', sans-serif;
  font-size: 20px;
  font-weight: 800;
  line-height: 1;
}

.chat-jump-buttons-stack .global-mention-jump-btn.is-tag {
  color: #4f46e5;
}

:root[data-theme="dark"] .chat-jump-buttons-stack .global-mention-jump-btn.is-tag {
  color: #a5b4fc;
}

/* === Empty Avatar SVGs, Gender/Birthday Chips & Profile Privacy (v=20261420) === */
.avatar-empty-svg {
  width: 56%;
  height: 56%;
  stroke: #94a3b8;
  fill: none;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
  display: block;
}

.avatar-empty-svg.is-group {
  width: 60%;
  height: 60%;
}

:root[data-theme="dark"] .avatar-empty-svg {
  stroke: #64748b;
}

.sp-personal-meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
}

.sp-personal-meta-row[hidden] {
  display: none !important;
}

.sp-personal-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  background: #f1f5f9;
  border: 1px solid rgba(15, 23, 42, 0.06);
  color: #334155;
  font-family: 'DM Sans', sans-serif;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
}

.sp-personal-chip svg {
  width: 13px;
  height: 13px;
  stroke: #64748b;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex-shrink: 0;
}

:root[data-theme="dark"] .sp-personal-chip {
  background: rgba(148, 163, 184, 0.14);
  border-color: rgba(148, 163, 184, 0.18);
  color: #e2e8f0;
}

.sheet-select-field {
  width: 100%;
  border: none;
  background: transparent;
  color: #0f172a;
  font-family: 'DM Sans', sans-serif;
  font-size: 14px;
  font-weight: 600;
  padding: 6px 0 2px;
  outline: none;
}

:root[data-theme="dark"] .sheet-select-field {
  color: #f8fafc;
}

.privacy-setting-select {
  padding: 6px 10px;
  border-radius: 10px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  background: #f8fafc;
  color: #0f172a;
  font-family: 'DM Sans', sans-serif;
  font-size: 12.5px;
  font-weight: 600;
  outline: none;
  flex-shrink: 0;
}

:root[data-theme="dark"] .privacy-setting-select {
  background: #1e293b;
  border-color: rgba(255, 255, 255, 0.14);
  color: #f8fafc;
}

.privacy-note-text {
  margin: 10px 4px 0;
  font-size: 12px;
  color: #64748b;
  line-height: 1.45;
}

/* === Fix Empty Avatar Centering, Gender Font & Typed Birthday Fields (v=20261422) === */
.avatar-fallback,
.chat-header-avatar-fallback {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 100% !important;
  height: 100% !important;
  padding: 0 !important;
  margin: 0 !important;
  line-height: 0 !important;
}

.avatar-fallback[hidden],
.chat-header-avatar-fallback[hidden] {
  display: none !important;
}

.avatar-empty-svg {
  width: 54% !important;
  height: 54% !important;
  display: block !important;
  margin: auto !important;
}

.avatar-empty-svg.is-group {
  width: 58% !important;
  height: 58% !important;
}

.sheet-select-field {
  font-family: 'DM Sans', sans-serif !important;
  font-size: 13.5px !important;
  font-weight: 400 !important;
  color: #0f172a !important;
  padding: 6px 0 2px !important;
}

:root[data-theme="dark"] .sheet-select-field {
  color: #f8fafc !important;
}

.birthday-typed-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 4px;
}

.birthday-typed-input {
  width: 62px;
  padding: 8px 6px;
  border-radius: 10px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  background: #f8fafc;
  color: #0f172a;
  font-family: 'DM Sans', sans-serif;
  font-size: 13.5px;
  font-weight: 400;
  text-align: center;
  outline: none;
}

.birthday-typed-input.is-year {
  width: 82px;
}

.birthday-typed-input:focus {
  border-color: #2563eb;
  background: #ffffff;
}

.birthday-typed-sep {
  color: #94a3b8;
  font-size: 14px;
  font-weight: 600;
}

:root[data-theme="dark"] .birthday-typed-input {
  background: #1e293b;
  border-color: rgba(255, 255, 255, 0.14);
  color: #f8fafc;
}

/* === Empty Chat Avatars & Unified Profile Cards (v=20261423) === */
.message-sender-avatar {
  background: #eef2f6 !important;
  border: 1px solid rgba(15, 23, 42, 0.08) !important;
  overflow: hidden !important;
}

.message-sender-avatar-fallback {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 100% !important;
  height: 100% !important;
  padding: 0 !important;
  margin: 0 !important;
  line-height: 0 !important;
  background: #eef2f6 !important;
  color: #94a3b8 !important;
}

.message-sender-avatar-fallback[hidden] {
  display: none !important;
}

.message-sender-avatar-fallback .avatar-empty-svg {
  width: 66% !important;
  height: 66% !important;
  stroke: #94a3b8 !important;
  display: block !important;
  margin: auto !important;
}

:root[data-theme="dark"] .message-sender-avatar,
:root[data-theme="dark"] .message-sender-avatar-fallback {
  background: #1e293b !important;
  border-color: rgba(255, 255, 255, 0.1) !important;
}

.chat-header-avatar-fallback {
  background: #eef2f6 !important;
  border-color: rgba(15, 23, 42, 0.08) !important;
}

.chat-header-avatar-fallback .avatar-empty-svg {
  width: 58% !important;
  height: 58% !important;
}

:root[data-theme="dark"] .chat-header-avatar-fallback {
  background: #1e293b !important;
}

/* Unified Material You Profile Card for My Profile & Visited Profile */
#hubTabProfile .sp-profile-header,
#userProfileScreen .sp-profile-header,
.tt-user-profile-screen .sp-profile-header {
  background: #ffffff !important;
  border-radius: 22px !important;
  border: 1px solid rgba(15, 23, 42, 0.07) !important;
  margin: 14px 14px 12px !important;
  padding: 18px 16px 14px !important;
  box-shadow: 0 6px 24px rgba(15, 23, 42, 0.045) !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-profile-header,
:root[data-theme="dark"] #userProfileScreen .sp-profile-header,
:root[data-theme="dark"] .tt-user-profile-screen .sp-profile-header {
  background: #111827 !important;
  border-color: rgba(255, 255, 255, 0.08) !important;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.35) !important;
}

#hubTabProfile .sp-profile-top-row,
#userProfileScreen .sp-profile-top-row {
  display: flex !important;
  align-items: center !important;
  gap: 14px !important;
}

#hubTabProfile .sp-avatar-circle,
#userProfileScreen .sp-avatar-circle {
  width: 72px !important;
  height: 72px !important;
  border-radius: 50% !important;
  background: #eef2f6 !important;
  border: 2px solid rgba(148, 163, 184, 0.28) !important;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06) !important;
  flex-shrink: 0 !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-avatar-circle,
:root[data-theme="dark"] #userProfileScreen .sp-avatar-circle {
  background: #1e293b !important;
  border-color: rgba(148, 163, 184, 0.22) !important;
}

#hubTabProfile .sp-profile-meta,
#userProfileScreen .sp-profile-meta {
  min-width: 0 !important;
  flex: 1 1 auto !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  gap: 6px !important;
}

#hubTabProfile .sp-display-name,
#userProfileScreen .sp-display-name {
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif !important;
  font-size: 18px !important;
  font-weight: 700 !important;
  letter-spacing: -0.015em !important;
  line-height: 1.2 !important;
  color: #0f172a !important;
  margin: 0 !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-display-name,
:root[data-theme="dark"] #userProfileScreen .sp-display-name {
  color: #f8fafc !important;
}

#hubTabProfile .sp-id-pill,
#userProfileScreen .sp-id-static {
  background: #f1f5f9 !important;
  border: 1px solid rgba(15, 23, 42, 0.06) !important;
  border-radius: 999px !important;
  padding: 3px 10px !important;
  font-size: 12px !important;
  color: #475569 !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-id-pill,
:root[data-theme="dark"] #userProfileScreen .sp-id-static {
  background: rgba(148, 163, 184, 0.14) !important;
  border-color: rgba(148, 163, 184, 0.2) !important;
  color: #cbd5e1 !important;
}

#userProfileScreen .sp-user-icon-actions {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  flex-shrink: 0 !important;
}

#hubTabProfile .sp-bio-text,
#userProfileScreen .sp-bio-text {
  margin: 14px 0 0 !important;
  padding-top: 12px !important;
  border-top: 1px solid rgba(15, 23, 42, 0.06) !important;
  font-size: 13.5px !important;
  line-height: 1.48 !important;
  color: #334155 !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-bio-text,
:root[data-theme="dark"] #userProfileScreen .sp-bio-text {
  border-top-color: rgba(255, 255, 255, 0.08) !important;
  color: #cbd5e1 !important;
}

#hubTabProfile .sp-personal-meta-row,
#userProfileScreen .sp-personal-meta-row {
  margin-top: 10px !important;
  gap: 7px !important;
}

#hubTabProfile .sp-personal-chip,
#userProfileScreen .sp-personal-chip {
  background: #f8fafc !important;
  border: 1px solid rgba(15, 23, 42, 0.08) !important;
  padding: 5px 11px !important;
  font-size: 12px !important;
  font-weight: 600 !important;
  color: #334155 !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-personal-chip,
:root[data-theme="dark"] #userProfileScreen .sp-personal-chip {
  background: rgba(30, 41, 59, 0.75) !important;
  border-color: rgba(148, 163, 184, 0.2) !important;
  color: #e2e8f0 !important;
}

#hubTabProfile .sp-stats-strip,
#userProfileScreen .sp-stats-strip {
  margin-top: 14px !important;
  padding-top: 12px !important;
  border-top: 1px solid rgba(15, 23, 42, 0.06) !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-stats-strip,
:root[data-theme="dark"] #userProfileScreen .sp-stats-strip {
  border-top-color: rgba(255, 255, 255, 0.08) !important;
}

#userProfileScreen .sp-posts-header {
  margin: 0 14px 10px !important;
  border-radius: 14px !important;
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.06) !important;
}

:root[data-theme="dark"] #userProfileScreen .sp-posts-header {
  background: #111827 !important;
  border-color: rgba(255, 255, 255, 0.08) !important;
}

#userProfileScreen .sp-posts-grid-wrap {
  margin: 0 14px 20px !important;
  border-radius: 18px !important;
}

/* === Redesigned Centered Hero Profile Cards (v=20261424) === */
#hubTabProfile .sp-profile-header,
#userProfileScreen .sp-profile-header,
.tt-user-profile-screen .sp-profile-header {
  position: relative !important;
  background: linear-gradient(180deg, rgba(37, 99, 235, 0.055) 0%, #ffffff 38%) !important;
  border-radius: 26px !important;
  border: 1px solid rgba(15, 23, 42, 0.07) !important;
  margin: 12px 14px 12px !important;
  padding: 22px 18px 16px !important;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.055) !important;
  text-align: center !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-profile-header,
:root[data-theme="dark"] #userProfileScreen .sp-profile-header,
:root[data-theme="dark"] .tt-user-profile-screen .sp-profile-header {
  background: linear-gradient(180deg, rgba(59, 130, 246, 0.14) 0%, #111827 40%) !important;
  border-color: rgba(255, 255, 255, 0.09) !important;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.4) !important;
}

#hubTabProfile .sp-profile-top-row,
#userProfileScreen .sp-profile-top-row {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 10px !important;
  width: 100% !important;
}

#hubTabProfile .sp-avatar-circle,
#userProfileScreen .sp-avatar-circle {
  width: 82px !important;
  height: 82px !important;
  border-radius: 50% !important;
  background: #e9eff6 !important;
  border: 3px solid #ffffff !important;
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.09), 0 0 0 1px rgba(15, 23, 42, 0.08) !important;
  margin: 0 auto !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-avatar-circle,
:root[data-theme="dark"] #userProfileScreen .sp-avatar-circle {
  background: #1e293b !important;
  border-color: #111827 !important;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.12) !important;
}

#hubTabProfile .sp-edit-right-btn {
  position: absolute !important;
  top: 14px !important;
  right: 14px !important;
  width: 36px !important;
  height: 36px !important;
  border-radius: 12px !important;
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.09) !important;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06) !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-edit-right-btn {
  background: #1e293b !important;
  border-color: rgba(255, 255, 255, 0.12) !important;
}

#hubTabProfile .sp-profile-meta,
#userProfileScreen .sp-profile-meta {
  width: 100% !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 7px !important;
}

#hubTabProfile .sp-name-line,
#userProfileScreen .sp-name-line {
  display: flex !important;
  justify-content: center !important;
  width: 100% !important;
}

#hubTabProfile .sp-display-name,
#userProfileScreen .sp-display-name {
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif !important;
  font-size: 20px !important;
  font-weight: 700 !important;
  letter-spacing: -0.02em !important;
  line-height: 1.2 !important;
  text-align: center !important;
  color: #0f172a !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-display-name,
:root[data-theme="dark"] #userProfileScreen .sp-display-name {
  color: #f8fafc !important;
}

#userProfileScreen .sp-user-meta-pills {
  display: flex !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 6px !important;
}

#hubTabProfile .sp-id-pill,
#userProfileScreen .sp-id-static {
  background: #f1f5f9 !important;
  border: 1px solid rgba(15, 23, 42, 0.07) !important;
  border-radius: 999px !important;
  padding: 4px 11px !important;
  font-size: 12px !important;
  color: #475569 !important;
  white-space: nowrap !important;
}

#userProfileScreen .sp-user-icon-actions {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 10px !important;
  margin-top: 4px !important;
}

#userProfileScreen .sp-action-icon-btn {
  width: 44px !important;
  height: 38px !important;
  border-radius: 999px !important;
}

#hubTabProfile .sp-bio-text,
#userProfileScreen .sp-bio-text {
  margin: 12px auto 0 !important;
  padding: 0 8px !important;
  border-top: none !important;
  max-width: 300px !important;
  text-align: center !important;
  font-size: 13.5px !important;
  line-height: 1.48 !important;
  color: #475569 !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-bio-text,
:root[data-theme="dark"] #userProfileScreen .sp-bio-text {
  color: #cbd5e1 !important;
}

#hubTabProfile .sp-personal-meta-row,
#userProfileScreen .sp-personal-meta-row {
  display: flex !important;
  flex-wrap: wrap !important;
  justify-content: center !important;
  align-items: center !important;
  gap: 7px !important;
  margin-top: 10px !important;
}

#hubTabProfile .sp-personal-meta-row[hidden],
#userProfileScreen .sp-personal-meta-row[hidden] {
  display: none !important;
}

#hubTabProfile .sp-stats-strip,
#userProfileScreen .sp-stats-strip {
  margin: 14px 0 0 !important;
  padding: 11px 6px !important;
  border-top: none !important;
  border-radius: 16px !important;
  background: #f8fafc !important;
  border: 1px solid rgba(15, 23, 42, 0.055) !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-stats-strip,
:root[data-theme="dark"] #userProfileScreen .sp-stats-strip {
  background: rgba(30, 41, 59, 0.7) !important;
  border-color: rgba(255, 255, 255, 0.07) !important;
}

#hubTabProfile .sp-stat-value,
#userProfileScreen .sp-stat-value {
  font-size: 16px !important;
  font-weight: 700 !important;
}

#hubTabProfile .sp-stat-label,
#userProfileScreen .sp-stat-label {
  font-size: 11.5px !important;
  color: #64748b !important;
}

#userProfileScreen .sp-posts-header {
  margin: 0 14px 10px !important;
  border-radius: 16px !important;
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.06) !important;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03) !important;
}

:root[data-theme="dark"] #userProfileScreen .sp-posts-header {
  background: #111827 !important;
  border-color: rgba(255, 255, 255, 0.08) !important;
}

/* === Center Hero ID Pill, Posts Card & Privacy Row Polish (v=20261425) === */
#hubTabProfile .sp-id-pill,
#hubTabProfile .sp-id-static,
#userProfileScreen .sp-id-pill,
#userProfileScreen .sp-id-static,
#userProfileScreen .sp-user-meta-pills {
  align-self: center !important;
  justify-content: center !important;
  margin-left: auto !important;
  margin-right: auto !important;
}

#userProfileScreen .sp-user-meta-pills {
  display: inline-flex !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  width: auto !important;
  gap: 6px !important;
}

#hubTabProfile .sp-posts-header,
#userProfileScreen .sp-posts-header {
  margin: 0 14px 10px !important;
  border-radius: 16px !important;
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.06) !important;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03) !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-posts-header,
:root[data-theme="dark"] #userProfileScreen .sp-posts-header {
  background: #111827 !important;
  border-color: rgba(255, 255, 255, 0.08) !important;
}

#hubTabProfile .sp-posts-grid-wrap,
#userProfileScreen .sp-posts-grid-wrap {
  margin: 0 14px 20px !important;
  border-radius: 18px !important;
}

.settings-subpage-nav {
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  gap: 10px !important;
}

.settings-subpage-nav .settings-back-btn {
  width: 38px !important;
  height: 38px !important;
  min-width: 38px !important;
  padding: 0 !important;
  border-radius: 12px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  font-size: 18px !important;
  line-height: 1 !important;
}

.settings-subpage-nav .settings-subpage-label {
  font-size: 15px !important;
  font-weight: 700 !important;
  color: #0f172a !important;
  margin: 0 !important;
}

:root[data-theme="dark"] .settings-subpage-nav .settings-subpage-label {
  color: #f8fafc !important;
}

/* === Clean Flat 4-Row Profile System (My Profile & Visited Profile, v=20261428) === */
#hubTabProfile.sp-profile-panel,
#userProfileScreen .tt-profile-scroll {
  background: #ffffff !important;
}

:root[data-theme="dark"] #hubTabProfile.sp-profile-panel,
:root[data-theme="dark"] #userProfileScreen .tt-profile-scroll {
  background: #0f172a !important;
}

#hubTabProfile .sp-profile-header.sp-flat-profile,
#userProfileScreen .sp-profile-header.sp-flat-profile,
.tt-user-profile-screen .sp-profile-header.sp-flat-profile {
  position: relative !important;
  background: #ffffff !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  margin: 0 !important;
  padding: 18px 20px 16px !important;
  text-align: left !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-profile-header.sp-flat-profile,
:root[data-theme="dark"] #userProfileScreen .sp-profile-header.sp-flat-profile,
:root[data-theme="dark"] .tt-user-profile-screen .sp-profile-header.sp-flat-profile {
  background: #0f172a !important;
}

/* Row 1: Identity */
#hubTabProfile .sp-flat-profile .sp-profile-top-row,
#userProfileScreen .sp-flat-profile .sp-profile-top-row {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  justify-content: flex-start !important;
  gap: 15px !important;
  width: 100% !important;
}

#hubTabProfile .sp-flat-profile .sp-avatar-circle,
#userProfileScreen .sp-flat-profile .sp-avatar-circle {
  width: 72px !important;
  height: 72px !important;
  border-radius: 50% !important;
  background: #f1f5f9 !important;
  border: 1px solid rgba(15, 23, 42, 0.08) !important;
  box-shadow: none !important;
  margin: 0 !important;
  flex-shrink: 0 !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-flat-profile .sp-avatar-circle,
:root[data-theme="dark"] #userProfileScreen .sp-flat-profile .sp-avatar-circle {
  background: #1e293b !important;
  border-color: rgba(255, 255, 255, 0.1) !important;
}

#hubTabProfile .sp-flat-profile .sp-profile-meta,
#userProfileScreen .sp-flat-profile .sp-profile-meta {
  flex: 1 1 auto !important;
  min-width: 0 !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  justify-content: center !important;
  gap: 4px !important;
}

#hubTabProfile .sp-flat-profile .sp-name-line,
#userProfileScreen .sp-flat-profile .sp-name-line {
  display: block !important;
  width: 100% !important;
  text-align: left !important;
}

#hubTabProfile .sp-flat-profile .sp-display-name,
#userProfileScreen .sp-flat-profile .sp-display-name {
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif !important;
  font-size: 20px !important;
  font-weight: 700 !important;
  letter-spacing: -0.02em !important;
  line-height: 1.2 !important;
  color: #0f172a !important;
  text-align: left !important;
  margin: 0 !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-flat-profile .sp-display-name,
:root[data-theme="dark"] #userProfileScreen .sp-flat-profile .sp-display-name {
  color: #f8fafc !important;
}

#hubTabProfile .sp-id-plain,
#userProfileScreen .sp-id-plain {
  display: inline-flex !important;
  align-items: center !important;
  gap: 5px !important;
  padding: 0 !important;
  margin: 0 !important;
  background: transparent !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  color: #64748b !important;
  font-size: 12.5px !important;
  font-weight: 500 !important;
  align-self: flex-start !important;
}

#hubTabProfile .sp-id-plain code,
#userProfileScreen .sp-id-plain code {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace !important;
  font-size: 12.5px !important;
  color: #64748b !important;
  background: transparent !important;
  padding: 0 !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-id-plain code,
:root[data-theme="dark"] #userProfileScreen .sp-id-plain code {
  color: #94a3b8 !important;
}

#hubTabProfile .sp-id-plain .id-chip-copy-icon {
  width: 13px !important;
  height: 13px !important;
  stroke: #94a3b8 !important;
  opacity: 0.9 !important;
}

#userProfileScreen .sp-flat-profile .sp-user-meta-pills {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  flex-wrap: wrap !important;
  gap: 8px !important;
  margin: 0 !important;
  align-self: flex-start !important;
}

/* Row 2: Bio + Subtle Inline Gender/Birthday */
#hubTabProfile .sp-bio-block,
#userProfileScreen .sp-bio-block {
  margin-top: 12px !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  gap: 6px !important;
}

#hubTabProfile .sp-flat-profile .sp-bio-text,
#userProfileScreen .sp-flat-profile .sp-bio-text {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  max-width: none !important;
  text-align: left !important;
  font-size: 14px !important;
  line-height: 1.45 !important;
  color: #1e293b !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-flat-profile .sp-bio-text,
:root[data-theme="dark"] #userProfileScreen .sp-flat-profile .sp-bio-text {
  color: #e2e8f0 !important;
}

#hubTabProfile .sp-flat-profile .sp-personal-meta-row,
#userProfileScreen .sp-flat-profile .sp-personal-meta-row {
  display: flex !important;
  flex-wrap: wrap !important;
  align-items: center !important;
  justify-content: flex-start !important;
  gap: 6px !important;
  margin: 0 !important;
}

#hubTabProfile .sp-flat-profile .sp-personal-meta-row[hidden],
#userProfileScreen .sp-flat-profile .sp-personal-meta-row[hidden] {
  display: none !important;
}

#hubTabProfile .sp-flat-profile .sp-personal-chip,
#userProfileScreen .sp-flat-profile .sp-personal-chip {
  background: transparent !important;
  border: none !important;
  border-radius: 0 !important;
  padding: 0 !important;
  font-size: 12.5px !important;
  font-weight: 500 !important;
  color: #64748b !important;
  gap: 4px !important;
}

#hubTabProfile .sp-flat-profile .sp-personal-chip svg,
#userProfileScreen .sp-flat-profile .sp-personal-chip svg {
  width: 13px !important;
  height: 13px !important;
  stroke: #94a3b8 !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-flat-profile .sp-personal-chip,
:root[data-theme="dark"] #userProfileScreen .sp-flat-profile .sp-personal-chip {
  color: #94a3b8 !important;
}

.sp-meta-dot {
  color: #cbd5e1;
  font-size: 13px;
  line-height: 1;
  margin: 0 2px;
}

/* Row 3: Borderless Stats Strip */
#hubTabProfile .sp-flat-profile .sp-stats-strip,
#userProfileScreen .sp-flat-profile .sp-stats-strip {
  margin: 14px 0 0 !important;
  padding: 4px 0 2px !important;
  background: transparent !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}

#hubTabProfile .sp-flat-profile .sp-stat-item,
#userProfileScreen .sp-flat-profile .sp-stat-item {
  align-items: center !important;
}

#hubTabProfile .sp-flat-profile .sp-stat-value,
#userProfileScreen .sp-flat-profile .sp-stat-value {
  font-size: 17px !important;
  font-weight: 700 !important;
  color: #0f172a !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-flat-profile .sp-stat-value,
:root[data-theme="dark"] #userProfileScreen .sp-flat-profile .sp-stat-value {
  color: #f8fafc !important;
}

/* Row 4: Full-Width Clean Action Buttons */
.sp-actions-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  width: 100%;
}

.sp-action-pill-btn {
  flex: 1 1 0;
  height: 40px;
  border-radius: 12px;
  border: 1px solid transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.12s ease, opacity 0.12s ease, background 0.15s ease;
}

.sp-action-pill-btn:active {
  transform: scale(0.98);
}

.sp-action-pill-btn[hidden] {
  display: none !important;
}

.sp-action-pill-btn.is-full {
  flex: 1 1 100%;
}

.sp-action-pill-btn svg {
  width: 15px;
  height: 15px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex-shrink: 0;
}

.sp-action-pill-btn.is-primary {
  background: #2563eb;
  color: #ffffff;
}

.sp-action-pill-btn.is-secondary {
  background: #f1f5f9;
  color: #0f172a;
  border-color: rgba(15, 23, 42, 0.06);
}

:root[data-theme="dark"] .sp-action-pill-btn.is-secondary {
  background: #1e293b;
  color: #f1f5f9;
  border-color: rgba(255, 255, 255, 0.08);
}

/* Unified Posts Tab & Content Area */
#hubTabProfile .sp-posts-header,
#userProfileScreen .sp-posts-header {
  margin: 4px 0 0 !important;
  padding: 12px 20px !important;
  border-radius: 0 !important;
  background: #ffffff !important;
  border: none !important;
  border-top: 1px solid rgba(15, 23, 42, 0.08) !important;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06) !important;
  box-shadow: none !important;
  justify-content: center !important;
}

:root[data-theme="dark"] #hubTabProfile .sp-posts-header,
:root[data-theme="dark"] #userProfileScreen .sp-posts-header {
  background: #0f172a !important;
  border-top-color: rgba(255, 255, 255, 0.08) !important;
  border-bottom-color: rgba(255, 255, 255, 0.06) !important;
}

#hubTabProfile .sp-posts-grid-wrap,
#userProfileScreen .sp-posts-grid-wrap {
  margin: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  border: none !important;
  padding: 28px 20px 24px !important;
}

#hubTabProfile .sp-posts-empty,
#userProfileScreen .sp-posts-empty {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  padding: 12px 16px !important;
}

/* === Speed-Dial FAB, Random Match Radar & Global Room Redesign (v=20261429) === */
.chats-fab-wrap {
  position: fixed;
  right: 18px;
  bottom: 84px;
  z-index: 45;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
  pointer-events: none;
}

.chats-fab-wrap[hidden] {
  display: none !important;
}

.chats-fab-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.28);
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
  z-index: -1;
  pointer-events: auto;
  animation: fabFadeIn 0.16s ease;
}

.chats-fab-backdrop[hidden] {
  display: none !important;
}

@keyframes fabFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.chats-fab-menu {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
  pointer-events: auto;
}

.chats-fab-menu[hidden] {
  display: none !important;
}

.chats-fab-item {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  animation: fabItemPop 0.2s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.chats-fab-item:nth-child(2) {
  animation-delay: 0.03s;
}

@keyframes fabItemPop {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.92);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.chats-fab-label {
  background: #ffffff;
  color: #0f172a;
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 13px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 10px;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.14);
  border: 1px solid rgba(15, 23, 42, 0.06);
  white-space: nowrap;
}

:root[data-theme="dark"] .chats-fab-label {
  background: #1e293b;
  color: #f8fafc;
  border-color: rgba(255, 255, 255, 0.1);
}

.chats-fab-mini-btn {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.18);
  overflow: hidden;
  flex-shrink: 0;
}

.chats-fab-mini-btn.is-contacts {
  background: #eef2f6;
  border: 1px solid rgba(15, 23, 42, 0.08);
  color: #334155;
}

.chats-fab-mini-btn.is-contacts svg {
  width: 24px;
  height: 24px;
  stroke: #475569;
  fill: none;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
}

:root[data-theme="dark"] .chats-fab-mini-btn.is-contacts {
  background: #1e293b;
  border-color: rgba(255, 255, 255, 0.12);
}

:root[data-theme="dark"] .chats-fab-mini-btn.is-contacts svg {
  stroke: #cbd5e1;
}

.chats-fab-mini-btn.is-logo {
  background: #2563eb;
  padding: 0;
}

.chats-fab-logo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.chats-fab-wrap .hub-chat-fab {
  position: static !important;
  pointer-events: auto;
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background 0.2s ease, box-shadow 0.2s ease;
}

.chats-fab-wrap .hub-chat-fab .chats-fab-plus-icon {
  width: 24px;
  height: 24px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2.3;
  stroke-linecap: round;
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.chats-fab-wrap .hub-chat-fab.is-open {
  background: #0f172a !important;
  color: #ffffff !important;
}

:root[data-theme="dark"] .chats-fab-wrap .hub-chat-fab.is-open {
  background: #f8fafc !important;
  color: #0f172a !important;
}

.chats-fab-wrap .hub-chat-fab.is-open .chats-fab-plus-icon {
  transform: rotate(45deg);
}

/* Dedicated Random Match Overlay */
.random-match-overlay {
  position: fixed;
  inset: 0;
  z-index: 300 !important;
  background: rgba(248, 250, 252, 0.96);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  animation: fabFadeIn 0.2s ease;
}

.random-match-overlay[hidden] {
  display: none !important;
}

:root[data-theme="dark"] .random-match-overlay {
  background: rgba(15, 23, 42, 0.95);
}

.random-match-card {
  width: 100%;
  max-width: 340px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 14px;
}

.random-radar-stage {
  position: relative;
  width: 180px;
  height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
}

.random-radar-ring {
  position: absolute;
  border-radius: 50%;
  border: 2px solid rgba(37, 99, 235, 0.35);
  animation: randomRadarPulse 2.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

.random-radar-ring.ring-1 {
  width: 96px;
  height: 96px;
  animation-delay: 0s;
}

.random-radar-ring.ring-2 {
  width: 96px;
  height: 96px;
  animation-delay: 0.8s;
}

.random-radar-ring.ring-3 {
  width: 96px;
  height: 96px;
  animation-delay: 1.6s;
}

@keyframes randomRadarPulse {
  0% {
    transform: scale(0.95);
    opacity: 0.8;
  }
  100% {
    transform: scale(1.95);
    opacity: 0;
  }
}

.random-radar-core {
  position: relative;
  z-index: 2;
  width: 82px;
  height: 82px;
  border-radius: 26px;
  overflow: hidden;
  box-shadow: 0 12px 32px rgba(37, 99, 235, 0.35);
  border: 3px solid #ffffff;
}

.random-radar-core img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.random-match-title {
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 21px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  letter-spacing: -0.02em;
}

:root[data-theme="dark"] .random-match-title {
  color: #f8fafc;
}

.random-match-meta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.random-match-meta[hidden] {
  display: none !important;
}

.random-match-meta .search-tip-text {
  font-size: 13.5px;
  color: #64748b;
  margin: 0;
}

.random-wave-row {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.random-cancel-btn {
  margin-top: 8px;
  min-width: 140px;
  height: 42px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
}

/* Focused Global Room Discover Tab */
.discover-global-panel {
  padding: 16px 16px 96px !important;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.discover-global-panel[hidden] {
  display: none !important;
}

.global-hero-card {
  background: linear-gradient(145deg, #2563eb 0%, #4338ca 100%);
  border-radius: 24px;
  padding: 20px;
  color: #ffffff;
  box-shadow: 0 14px 32px rgba(37, 99, 235, 0.24);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.global-hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.global-hero-emblem {
  width: 48px;
  height: 48px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.24);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 800;
  color: #ffffff;
}

.global-live-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 999px;
  padding: 5px 11px;
  font-size: 12px;
  font-weight: 600;
  color: #ffffff;
}

.global-live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4ade80;
  box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.25);
}

.global-hero-body h2 {
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin: 0 0 6px;
  color: #ffffff;
}

.global-hero-body p {
  font-size: 13.5px;
  line-height: 1.5;
  margin: 0;
  color: rgba(255, 255, 255, 0.88);
}

.global-join-cta {
  width: 100%;
  height: 46px;
  border-radius: 14px;
  border: none;
  background: #ffffff;
  color: #1d4ed8;
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 14.5px;
  font-weight: 700;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: transform 0.12s ease, opacity 0.15s ease;
}

.global-join-cta:active {
  transform: scale(0.985);
}

.global-cta-trailing {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.discover-resume-btn {
  border-radius: 18px !important;
}

.global-guide-card {
  background: #ffffff;
  border-radius: 18px;
  border: 1px solid rgba(15, 23, 42, 0.06);
  padding: 16px 18px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
}

:root[data-theme="dark"] .global-guide-card {
  background: #111827;
  border-color: rgba(255, 255, 255, 0.08);
}

.global-guide-title {
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

:root[data-theme="dark"] .global-guide-title {
  color: #f1f5f9;
}

.global-guide-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.global-guide-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13.5px;
  color: #475569;
  line-height: 1.4;
}

:root[data-theme="dark"] .global-guide-list li {
  color: #cbd5e1;
}

.guide-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #2563eb;
  flex-shrink: 0;
}

/* === Fix Speed-Dial FAB Vertical Stack Alignment (v=20261431) === */
#hubScreen .chats-fab-wrap {
  position: absolute !important;
  right: 18px !important;
  bottom: calc(82px + env(safe-area-inset-bottom, 0px)) !important;
  z-index: 130 !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-end !important;
  gap: 12px !important;
  pointer-events: none !important;
}

#hubScreen .chats-fab-wrap[hidden] {
  display: none !important;
}

#hubScreen .chats-fab-wrap .chats-fab-menu {
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-end !important;
  gap: 12px !important;
  pointer-events: auto !important;
}

#hubScreen .chats-fab-wrap .chats-fab-menu[hidden] {
  display: none !important;
}

#hubScreen .chats-fab-wrap .chats-fab-item {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: flex-end !important;
  gap: 10px !important;
  padding-right: 4px !important;
}

#hubScreen .chats-fab-wrap .chats-fab-mini-btn {
  width: 48px !important;
  height: 48px !important;
  border-radius: 16px !important;
}

#hubScreen .chats-fab-wrap .hub-chat-fab {
  position: static !important;
  inset: auto !important;
  right: auto !important;
  bottom: auto !important;
  left: auto !important;
  top: auto !important;
  margin: 0 !important;
  z-index: 2 !important;
  width: 56px !important;
  height: 56px !important;
  pointer-events: auto !important;
  flex-shrink: 0 !important;
}

#hubScreen .chats-fab-wrap .hub-chat-fab.is-open {
  background: #0f172a !important;
  color: #ffffff !important;
}

:root[data-theme="dark"] #hubScreen .chats-fab-wrap .hub-chat-fab.is-open {
  background: #f8fafc !important;
  color: #0f172a !important;
}

/* === Global Room Activity Preview & Topic Card (v=20261432) === */
.discover-global-panel .global-hero-card {
  padding: 18px !important;
  gap: 13px !important;
}

.global-activity-card {
  width: 100%;
  text-align: left;
  background: #ffffff;
  border-radius: 20px;
  border: 1px solid rgba(15, 23, 42, 0.07);
  padding: 14px 15px 12px;
  box-shadow: 0 3px 14px rgba(15, 23, 42, 0.035);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 11px;
  transition: transform 0.12s ease, background 0.15s ease;
}

.global-activity-card:active {
  transform: scale(0.99);
}

:root[data-theme="dark"] .global-activity-card {
  background: #111827;
  border-color: rgba(255, 255, 255, 0.08);
}

.global-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.global-card-label {
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #475569;
}

:root[data-theme="dark"] .global-card-label {
  color: #cbd5e1;
}

.global-card-more {
  font-size: 11.5px;
  font-weight: 600;
  color: #2563eb;
}

.global-activity-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.global-activity-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-width: 0;
}

.global-activity-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #eef2f6;
  border: 1px solid rgba(15, 23, 42, 0.07);
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.global-activity-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.global-activity-avatar img[hidden] {
  display: none !important;
}

.global-activity-avatar .avatar-fallback .avatar-empty-svg {
  width: 60% !important;
  height: 60% !important;
}

:root[data-theme="dark"] .global-activity-avatar {
  background: #1e293b;
  border-color: rgba(255, 255, 255, 0.1);
}

.global-activity-text {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.global-activity-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.global-activity-meta strong {
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 12.5px;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:root[data-theme="dark"] .global-activity-meta strong {
  color: #f8fafc;
}

.global-activity-meta span {
  font-size: 11px;
  color: #94a3b8;
  flex-shrink: 0;
}

.global-activity-text p {
  margin: 0;
  font-size: 13px;
  color: #64748b;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:root[data-theme="dark"] .global-activity-text p {
  color: #94a3b8;
}

.global-activity-empty {
  font-size: 13px;
  color: #94a3b8;
  padding: 6px 0;
}

/* Current Topic Card */
.global-topic-card {
  display: flex;
  align-items: center;
  gap: 13px;
  background: linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%);
  border: 1px solid rgba(37, 99, 235, 0.12);
  border-radius: 18px;
  padding: 14px 15px;
}

:root[data-theme="dark"] .global-topic-card {
  background: linear-gradient(135deg, #111827 0%, #1e293b 100%);
  border-color: rgba(96, 165, 250, 0.2);
}

.global-topic-icon {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  background: rgba(37, 99, 235, 0.12);
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.global-topic-icon svg {
  width: 20px;
  height: 20px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

:root[data-theme="dark"] .global-topic-icon {
  background: rgba(59, 130, 246, 0.2);
  color: #93c5fd;
}

.global-topic-body {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.global-topic-kicker {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #2563eb;
}

:root[data-theme="dark"] .global-topic-kicker {
  color: #93c5fd;
}

.global-topic-title {
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.25;
}

:root[data-theme="dark"] .global-topic-title {
  color: #f8fafc;
}

.global-topic-desc {
  font-size: 12.5px;
  color: #64748b;
  line-height: 1.35;
}

:root[data-theme="dark"] .global-topic-desc {
  color: #94a3b8;
}

/* === Full-Bleed Edge-to-Edge Discover Hero & Synced Blue Topbar (v=20261433) === */
#hubScreen.is-discover-hero .hub-topbar {
  background: #2563eb !important;
  border-bottom: none !important;
  box-shadow: none !important;
  padding-bottom: 10px !important;
}

#hubScreen.is-discover-hero .hub-topbar-title {
  color: #ffffff !important;
}

#hubScreen.is-discover-hero .hub-topbar .hub-icon-btn {
  background: rgba(255, 255, 255, 0.16) !important;
  border: 1px solid rgba(255, 255, 255, 0.24) !important;
  color: #ffffff !important;
}

#hubScreen.is-discover-hero .hub-topbar .hub-icon-btn svg {
  stroke: #ffffff !important;
}

#hubScreen .discover-global-panel {
  padding: 0 0 92px !important;
  gap: 0 !important;
  background: #ffffff !important;
}

:root[data-theme="dark"] #hubScreen .discover-global-panel {
  background: #0f172a !important;
}

#hubScreen .discover-global-panel .global-hero-card {
  margin: 0 !important;
  border-radius: 0 0 28px 28px !important;
  background: linear-gradient(180deg, #2563eb 0%, #3730a3 100%) !important;
  box-shadow: 0 12px 26px rgba(37, 99, 235, 0.18) !important;
  padding: 8px 20px 22px !important;
  gap: 14px !important;
}

#hubScreen .discover-global-panel .discover-resume-btn {
  margin: 12px 16px 0 !important;
  border-radius: 16px !important;
}

#hubScreen .discover-global-panel .global-activity-card {
  margin: 0 !important;
  border-radius: 0 !important;
  border: none !important;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07) !important;
  box-shadow: none !important;
  background: #ffffff !important;
  padding: 20px 20px 16px !important;
  gap: 12px !important;
}

:root[data-theme="dark"] #hubScreen .discover-global-panel .global-activity-card {
  background: #0f172a !important;
  border-bottom-color: rgba(255, 255, 255, 0.08) !important;
}

#hubScreen .discover-global-panel .global-activity-row {
  padding: 4px 0 !important;
}

#hubScreen .discover-global-panel .global-topic-card {
  margin: 0 !important;
  border-radius: 0 !important;
  border: none !important;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07) !important;
  background: #f8fafc !important;
  padding: 16px 20px !important;
  box-shadow: none !important;
}

:root[data-theme="dark"] #hubScreen .discover-global-panel .global-topic-card {
  background: #111827 !important;
  border-bottom-color: rgba(255, 255, 255, 0.08) !important;
}

/* === Zero-Gap Edge-to-Edge Discover Body & Hero Seam Fix (v=20261435) === */
#hubScreen.is-discover-hero .hub-body {
  padding-top: 0 !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
  margin-top: 0 !important;
  gap: 0 !important;
  background: #ffffff !important;
}

:root[data-theme="dark"] #hubScreen.is-discover-hero .hub-body {
  background: #0f172a !important;
}

#hubScreen.is-discover-hero .hub-topbar {
  margin-bottom: 0 !important;
  border-bottom: none !important;
}

#hubScreen.is-discover-hero .discover-global-panel .global-hero-card {
  margin-top: -1px !important;
  width: 100% !important;
  border-radius: 0 0 28px 28px !important;
}

#hubScreen.is-discover-hero .discover-global-panel .global-activity-card,
#hubScreen.is-discover-hero .discover-global-panel .global-topic-card {
  width: 100% !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
}

/* === Kill 14px .hub-shell gap on Discover tab (v=20261436) === */
#hubScreen.is-discover-hero .hub-shell {
  gap: 0 !important;
  row-gap: 0 !important;
}

/* === Zero Mid-Air Scroll Clipping Across Hub & All Chats (v=20261437) === */
#hubScreen .hub-shell {
  gap: 0 !important;
  row-gap: 0 !important;
}

#hubScreen .hub-body {
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}

#hubTabChats.hub-tab-panel {
  padding-top: 10px !important;
  padding-bottom: 88px !important;
}

#hubTabProfile.sp-profile-panel {
  padding-top: 0 !important;
  padding-bottom: 24px !important;
}

#hubScreen .discover-global-panel {
  padding-bottom: 28px !important;
}

#hubScreen .hub-bottom-nav {
  margin-top: 0 !important;
}

#chatScreen .messages {
  padding-top: 6px !important;
  padding-bottom: 6px !important;
}

#chatScreen .bottom-panel {
  padding-top: 4px !important;
  background: transparent !important;
}

/* === Straight Bottom Edge on Discover Blue Hero (v=20261438) === */
#hubScreen.is-discover-hero .discover-global-panel .global-hero-card {
  border-radius: 0 !important;
  box-shadow: none !important;
}

/* === Smooth Grid 1fr<->0fr Collapsible Stories (v=20261440) === */
#storiesCollapseWrap.stories-collapse-wrap {
  display: grid !important;
  grid-template-rows: 1fr !important;
  flex-shrink: 0 !important;
  overflow: hidden !important;
  transition: grid-template-rows 0.32s cubic-bezier(0.22, 1, 0.36, 1) !important;
  will-change: grid-template-rows;
}

#storiesCollapseWrap.stories-collapse-wrap.is-stories-collapsed {
  grid-template-rows: 0fr !important;
}

#storiesCollapseWrap .stories-collapse-inner {
  min-height: 0 !important;
  overflow: hidden !important;
  opacity: 1 !important;
  transform: translateY(0) scale(1) !important;
  transform-origin: top center !important;
  transition: opacity 0.24s cubic-bezier(0.22, 1, 0.36, 1), transform 0.32s cubic-bezier(0.22, 1, 0.36, 1) !important;
  will-change: opacity, transform;
}

#storiesCollapseWrap.is-stories-collapsed .stories-collapse-inner {
  opacity: 0 !important;
  transform: translateY(-10px) scale(0.97) !important;
  pointer-events: none !important;
}

#hubTabChats .stories-section-bar {
  overflow: visible !important;
  max-height: none !important;
  opacity: 1 !important;
  transition: none !important;
}

#friendsStoriesTray.stories-tray {
  max-height: none !important;
  opacity: 1 !important;
  overflow-x: auto !important;
  overflow-y: hidden !important;
  transition: none !important;
}

/* === Subtle Hairline Divider Between Discover Topbar & Global Room (v=20261441) === */
#hubScreen.is-discover-hero .hub-topbar {
  border-bottom: 1px solid rgba(255, 255, 255, 0.18) !important;
  position: relative !important;
  z-index: 3 !important;
}

#hubScreen.is-discover-hero .discover-global-panel .global-hero-card {
  margin-top: 0 !important;
}

/* === Rotating Radar Search, Red Blips, Timer-Only & Top Random Chat Row (v=20261442) === */
#randomMatchOverlay .random-match-card {
  gap: 18px !important;
  max-width: 340px !important;
}

#randomMatchOverlay .random-radar-stage {
  position: relative !important;
  width: 224px !important;
  height: 224px !important;
  border-radius: 50% !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  margin-bottom: 4px !important;
  background: radial-gradient(circle, rgba(37, 99, 235, 0.08) 0%, rgba(37, 99, 235, 0.03) 62%, rgba(37, 99, 235, 0) 72%) !important;
  overflow: hidden !important;
}

:root[data-theme="dark"] #randomMatchOverlay .random-radar-stage {
  background: radial-gradient(circle, rgba(59, 130, 246, 0.14) 0%, rgba(59, 130, 246, 0.04) 62%, rgba(59, 130, 246, 0) 72%) !important;
}

.random-radar-grid-ring {
  position: absolute !important;
  border-radius: 50% !important;
  border: 1.5px solid rgba(37, 99, 235, 0.18) !important;
  pointer-events: none !important;
}

.random-radar-grid-ring.is-outer {
  width: 212px !important;
  height: 212px !important;
  border-color: rgba(37, 99, 235, 0.22) !important;
}

.random-radar-grid-ring.is-mid {
  width: 154px !important;
  height: 154px !important;
  border-style: dashed !important;
  border-color: rgba(37, 99, 235, 0.2) !important;
}

.random-radar-grid-ring.is-inner {
  width: 102px !important;
  height: 102px !important;
  border-color: rgba(37, 99, 235, 0.25) !important;
}

.random-radar-crosshair {
  position: absolute !important;
  background: rgba(37, 99, 235, 0.12) !important;
  pointer-events: none !important;
}

.random-radar-crosshair.is-h {
  width: 212px !important;
  height: 1px !important;
}

.random-radar-crosshair.is-v {
  height: 212px !important;
  width: 1px !important;
}

.random-radar-sweep {
  position: absolute !important;
  width: 212px !important;
  height: 212px !important;
  border-radius: 50% !important;
  background: conic-gradient(
    from 0deg,
    rgba(37, 99, 235, 0) 0deg,
    rgba(37, 99, 235, 0) 275deg,
    rgba(37, 99, 235, 0.16) 330deg,
    rgba(37, 99, 235, 0.42) 359deg,
    rgba(37, 99, 235, 0) 360deg
  ) !important;
  animation: randomRadarSweepSpin 2.4s linear infinite !important;
  pointer-events: none !important;
  z-index: 1 !important;
}

@keyframes randomRadarSweepSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.random-radar-blip {
  position: absolute !important;
  width: 9px !important;
  height: 9px !important;
  border-radius: 50% !important;
  background: #ef4444 !important;
  box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7), 0 0 10px rgba(239, 68, 68, 0.85) !important;
  opacity: 0 !important;
  z-index: 2 !important;
  pointer-events: none !important;
  animation: randomRadarBlipPulse 2.4s ease-out infinite !important;
}

.random-radar-blip.blip-1 {
  top: 42px !important;
  right: 54px !important;
  animation-delay: 0.25s !important;
}

.random-radar-blip.blip-2 {
  bottom: 48px !important;
  right: 40px !important;
  animation-delay: 0.9s !important;
}

.random-radar-blip.blip-3 {
  bottom: 56px !important;
  left: 44px !important;
  animation-delay: 1.5s !important;
}

.random-radar-blip.blip-4 {
  top: 66px !important;
  left: 38px !important;
  animation-delay: 2.05s !important;
}

@keyframes randomRadarBlipPulse {
  0% {
    opacity: 0;
    transform: scale(0.5);
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.75), 0 0 8px rgba(239, 68, 68, 0.8);
  }
  18% {
    opacity: 1;
    transform: scale(1.1);
    box-shadow: 0 0 0 5px rgba(239, 68, 68, 0.25), 0 0 12px rgba(239, 68, 68, 0.9);
  }
  52% {
    opacity: 0.45;
    transform: scale(0.95);
    box-shadow: 0 0 0 11px rgba(239, 68, 68, 0), 0 0 6px rgba(239, 68, 68, 0.4);
  }
  100% {
    opacity: 0;
    transform: scale(0.6);
    box-shadow: 0 0 0 12px rgba(239, 68, 68, 0), 0 0 0 rgba(239, 68, 68, 0);
  }
}

#randomMatchOverlay .random-radar-core {
  position: relative !important;
  z-index: 4 !important;
  width: 74px !important;
  height: 74px !important;
  border-radius: 24px !important;
  overflow: hidden !important;
  box-shadow: 0 10px 28px rgba(37, 99, 235, 0.35) !important;
  border: 3px solid #ffffff !important;
}

:root[data-theme="dark"] #randomMatchOverlay .random-radar-core {
  border-color: #1e293b !important;
}

.random-match-copy {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  gap: 8px !important;
  width: 100% !important;
}

#randomMatchOverlay .random-match-title {
  font-size: 22px !important;
  font-weight: 800 !important;
  line-height: 1.2 !important;
  letter-spacing: -0.02em !important;
  margin: 0 !important;
}

#randomMatchOverlay .random-match-meta {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  gap: 10px !important;
  margin: 0 !important;
}

#randomMatchOverlay .search-tip-text {
  font-size: 14px !important;
  line-height: 1.45 !important;
  color: #64748b !important;
  margin: 0 !important;
  max-width: 260px !important;
  text-align: center !important;
}

:root[data-theme="dark"] #randomMatchOverlay .search-tip-text {
  color: #94a3b8 !important;
}

#randomMatchOverlay .search-elapsed-text {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  min-width: 76px !important;
  padding: 5px 14px !important;
  border-radius: 999px !important;
  background: rgba(37, 99, 235, 0.08) !important;
  color: #2563eb !important;
  font-size: 14px !important;
  font-weight: 700 !important;
  font-variant-numeric: tabular-nums !important;
  letter-spacing: 0.04em !important;
}

:root[data-theme="dark"] #randomMatchOverlay .search-elapsed-text {
  background: rgba(59, 130, 246, 0.16) !important;
  color: #93c5fd !important;
}

/* Always-on-top Resume Active Random Chat Row in Chats List */
#resumeActiveChatBtn {
  display: none !important;
}

.friend-list-row.is-active-random-row {
  background: rgba(37, 99, 235, 0.06) !important;
  border-bottom: 1px solid rgba(37, 99, 235, 0.14) !important;
}

:root[data-theme="dark"] .friend-list-row.is-active-random-row {
  background: rgba(59, 130, 246, 0.12) !important;
  border-bottom-color: rgba(59, 130, 246, 0.22) !important;
}

.friend-list-row.is-active-random-row .avatar-preview-circle.is-random-logo {
  overflow: hidden !important;
  border-radius: 50% !important;
  border: 2px solid rgba(37, 99, 235, 0.35) !important;
}

.friend-list-row.is-active-random-row .avatar-preview-circle.is-random-logo img {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  display: block !important;
}

.random-row-live-dot {
  position: absolute !important;
  right: 0 !important;
  bottom: 1px !important;
  width: 12px !important;
  height: 12px !important;
  border-radius: 50% !important;
  background: #22c55e !important;
  border: 2px solid #ffffff !important;
  box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.65) !important;
  animation: randomLiveDotPulse 1.8s ease-out infinite !important;
}

:root[data-theme="dark"] .random-row-live-dot {
  border-color: #0f172a !important;
}

@keyframes randomLiveDotPulse {
  0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.65); }
  70% { box-shadow: 0 0 0 6px rgba(34, 197, 94, 0); }
  100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
}

.random-live-pill {
  display: inline-flex !important;
  align-items: center !important;
  margin-left: 6px !important;
  padding: 1.5px 6px !important;
  border-radius: 999px !important;
  background: rgba(34, 197, 94, 0.14) !important;
  color: #16a34a !important;
  font-size: 9.5px !important;
  font-weight: 800 !important;
  letter-spacing: 0.04em !important;
  vertical-align: middle !important;
}

:root[data-theme="dark"] .random-live-pill {
  background: rgba(34, 197, 94, 0.22) !important;
  color: #4ade80 !important;
}

.random-row-subtitle {
  color: #2563eb !important;
  font-weight: 600 !important;
}

:root[data-theme="dark"] .random-row-subtitle {
  color: #93c5fd !important;
}

.random-row-resume-arrow {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 28px !important;
  height: 28px !important;
  border-radius: 50% !important;
  background: rgba(37, 99, 235, 0.12) !important;
  color: #2563eb !important;
}

:root[data-theme="dark"] .random-row-resume-arrow {
  background: rgba(59, 130, 246, 0.2) !important;
  color: #93c5fd !important;
}

/* === Sticky Chats|Notifications Bar + Random Row Red Dot Alignment (v=20261443) === */
#hubTabChats .friends-tabs-bar {
  position: sticky !important;
  top: 0 !important;
  z-index: 15 !important;
  background: #f1f5f9 !important;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06) !important;
}

:root[data-theme="dark"] #hubTabChats .friends-tabs-bar {
  background: #1e293b !important;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.28) !important;
}

.friend-list-row.is-active-random-row .friend-row-right.random-row-right {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  justify-content: flex-end !important;
  gap: 8px !important;
}

.friend-list-row.is-active-random-row .random-row-unread-dot {
  display: inline-block !important;
  width: 9px !important;
  height: 9px !important;
  border-radius: 50% !important;
  background: #ef4444 !important;
  box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.16) !important;
  flex-shrink: 0 !important;
}

/* === Clean Opaque Backing & Gap Around Sticky Chats|Notifications Bar (v=20261444) === */
#hubTabChats .friends-tabs-bar {
  position: sticky !important;
  top: 0 !important;
  z-index: 15 !important;
  margin: 10px 0 8px !important;
  background: #f1f5f9 !important;
  box-shadow:
    0 -12px 0 12px #f8fafc,
    0 2px 10px rgba(15, 23, 42, 0.05) !important;
  border-radius: 14px !important;
}

:root[data-theme="dark"] #hubTabChats .friends-tabs-bar {
  background: #1e293b !important;
  box-shadow:
    0 -12px 0 12px #0f172a,
    0 2px 12px rgba(0, 0, 0, 0.3) !important;
}

/* === Fix Stories Layer Above Sticky Tabs Backdrop (v=20261445) === */
#storiesCollapseWrap.stories-collapse-wrap {
  position: relative !important;
  z-index: 20 !important;
}

#hubTabChats .friends-tabs-bar {
  margin: 10px 0 8px !important;
  z-index: 15 !important;
  box-shadow:
    0 -10px 0 10px #f8fafc,
    0 2px 10px rgba(15, 23, 42, 0.05) !important;
}

:root[data-theme="dark"] #hubTabChats .friends-tabs-bar {
  box-shadow:
    0 -10px 0 10px #0f172a,
    0 2px 12px rgba(0, 0, 0, 0.3) !important;
}

/* === Full-Bleed Straight Sticky Wrapper Matching var(--bg) (v=20261446) === */
#hubTabChats .friends-tabs-sticky-wrap {
  position: sticky !important;
  top: 0 !important;
  z-index: 15 !important;
  width: calc(100% + 24px) !important;
  margin: 0 -12px !important;
  padding: 10px 12px !important;
  background: var(--bg, #f3f6fc) !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06) !important;
  box-sizing: border-box !important;
}

:root[data-theme="dark"] #hubTabChats .friends-tabs-sticky-wrap {
  background: var(--bg, #070a12) !important;
  border-bottom-color: rgba(255, 255, 255, 0.07) !important;
}

#hubTabChats .friends-tabs-bar {
  position: static !important;
  margin: 0 !important;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.05) !important;
}

:root[data-theme="dark"] #hubTabChats .friends-tabs-bar {
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.28) !important;
}

/* === Global Branding, Centered Topbar Title, Nudge Hero Icon & Zero Horizontal Scroll (v=20261450) === */
#hubScreen.is-discover-hero .hub-topbar {
  display: flex !important;
  align-items: center !important;
  padding-top: calc(max(env(safe-area-inset-top, 0px), 10px) + 6px) !important;
  padding-bottom: 11px !important;
}

#hubScreen.is-discover-hero .hub-topbar-title {
  display: inline-flex !important;
  align-items: center !important;
  line-height: 1 !important;
  padding-top: 3px !important;
  margin: 0 !important;
}

#hubScreen.is-discover-hero .discover-global-panel .global-hero-card {
  padding-top: 26px !important;
}

#hubScreen .global-hero-emblem {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  color: #ffffff !important;
}

#hubScreen .global-hero-emblem svg {
  width: 24px !important;
  height: 24px !important;
  display: block !important;
  stroke: #ffffff !important;
}

/* Lock horizontal scroll on Chats/Hub while preserving sticky bars & horizontal Stories swipe */
html,
body,
#hubScreen,
#hubScreen .hub-shell,
#hubScreen .hub-body,
#hubTabChats.hub-tab-panel {
  overflow-x: clip !important;
  max-width: 100% !important;
}

#hubTabChats .friends-tabs-sticky-wrap {
  width: auto !important;
  margin: 0 -12px !important;
  box-sizing: border-box !important;
}

#friendsStoriesTray.stories-tray {
  overflow-x: auto !important;
  touch-action: pan-x pan-y !important;
}

/* === Full-Bleed Edge-to-Edge: Chats, Profile, Group Info & Settings (v=20261451) === */

/* 1. Chats Tab Full-Bleed */
#hubScreen .hub-body {
  padding-left: 0 !important;
  padding-right: 0 !important;
}

#hubTabChats.hub-tab-panel {
  padding-left: 0 !important;
  padding-right: 0 !important;
}

#hubTabChats .stories-section-bar {
  padding-left: 14px !important;
  padding-right: 14px !important;
}

#hubTabChats #friendsStoriesTray {
  padding-left: 14px !important;
  padding-right: 14px !important;
}

#hubTabChats .friends-tabs-sticky-wrap {
  width: 100% !important;
  margin: 0 !important;
  padding: 10px 12px !important;
}

#hubTabChats .friends-list-stack {
  border-radius: 0 !important;
  border-left: none !important;
  border-right: none !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  width: 100% !important;
}

#hubTabChats .friend-list-row {
  padding-left: 14px !important;
  padding-right: 14px !important;
  border-radius: 0 !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  width: 100% !important;
}

/* 2. My Profile Tab Full-Bleed */
#hubTabProfile.sp-profile-panel {
  padding-left: 0 !important;
  padding-right: 0 !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  width: 100% !important;
}

#hubTabProfile > *,
#hubTabProfile .sp-profile-card,
#hubTabProfile .sp-identity-card,
#hubTabProfile .sp-posts-bar,
#hubTabProfile .sp-posts-section,
#hubTabProfile .sp-posts-body {
  border-radius: 0 !important;
  border-left: none !important;
  border-right: none !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}

/* 3. Group Info & Settings Sheets Full-Bleed (keeps small confirmation dialogs untouched) */
#modalBody:has(.group-info-section),
#modalBody:has(.group-info-card),
#modalBody:has(.settings-modal-body) {
  padding-left: 0 !important;
  padding-right: 0 !important;
}

#modalBody .group-info-section,
#modalBody .settings-modal-body {
  padding-left: 0 !important;
  padding-right: 0 !important;
  width: 100% !important;
  box-sizing: border-box !important;
}

#modalBody .group-info-card,
#modalBody .group-members-card,
#modalBody .group-mod-perm-card,
#modalBody .group-info-hero,
#modalBody .group-leave-card,
#modalBody .settings-group-card,
#modalBody .settings-profile-strip,
#modalBody .password-change-box,
#modalBody .keyboard-choice-box,
#modalBody .blocked-users-box,
#modalBody .settings-info-content {
  border-radius: 0 !important;
  border-left: none !important;
  border-right: none !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}

#modalBody .group-info-section > h4,
#modalBody .group-info-section > h5,
#modalBody .group-info-section > .group-members-label,
#modalBody .group-info-section > .group-section-title,
#modalBody .settings-modal-body > .settings-section-label,
#modalBody .settings-modal-body > .settings-sub-header,
#modalBody .settings-subpage-header {
  padding-left: 16px !important;
  padding-right: 16px !important;
}

#modalBody .group-info-member-row,
#modalBody .group-member-pick-row,
#modalBody .settings-row-btn,
#modalBody .settings-item-row {
  padding-left: 16px !important;
  padding-right: 16px !important;
}

#modalBody .group-info-leave-btn,
#modalBody .group-leave-btn {
  border-radius: 0 !important;
  border-left: none !important;
  border-right: none !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  width: 100% !important;
  padding-left: 16px !important;
  padding-right: 16px !important;
}

/* === Balanced 16px Inner Left/Right Breathing Room on Chats Rows (v=20261452) === */
#hubScreen #hubTabChats .friend-list-row,
#hubScreen #hubTabChats #friendsScreenList .friend-list-row {
  padding-left: 16px !important;
  padding-right: 16px !important;
  box-sizing: border-box !important;
}

#hubScreen #hubTabChats .stories-section-bar,
#hubScreen #hubTabChats #friendsStoriesTray,
#hubScreen #hubTabChats .friends-tabs-sticky-wrap {
  padding-left: 16px !important;
  padding-right: 16px !important;
  box-sizing: border-box !important;
}

#hubScreen #hubTabChats .friend-row-right {
  padding-right: 2px !important;
}

/* === Kill Legacy -10px Margin on .friends-screen-list so 16px Row Padding Matches Group Members (v=20261453) === */
#hubScreen #hubTabChats .friends-screen-list,
#hubTabChats #friendsScreenList.friends-screen-list {
  margin-left: 0 !important;
  margin-right: 0 !important;
  width: 100% !important;
  max-width: 100% !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
  box-sizing: border-box !important;
}

#hubScreen #hubTabChats #friendsScreenList .friend-list-row {
  padding-left: 16px !important;
  padding-right: 16px !important;
}

/* === Non-Overlapping Inset Blue Highlight & Zero Post-Blink Re-Animation (v=20261458) === */
@keyframes messageTagPulse {
  0%, 100% {
    box-shadow: inset 0 0 0 0 rgba(37, 99, 235, 0), 0 1px 2px rgba(15, 23, 42, 0.04);
    outline: none;
    transform: none;
  }
  18%, 52%, 82% {
    box-shadow: inset 0 0 0 2.5px #2563eb, 0 0 10px rgba(37, 99, 235, 0.22);
    outline: none;
    transform: none;
  }
  35%, 68% {
    box-shadow: inset 0 0 0 1.5px rgba(37, 99, 235, 0.35), 0 0 4px rgba(37, 99, 235, 0.08);
    outline: none;
    transform: none;
  }
}

.message.mine.message-highlight {
  animation-name: messageTagPulseMine !important;
}

@keyframes messageTagPulseMine {
  0%, 100% {
    box-shadow: inset 0 0 0 0 rgba(255, 255, 255, 0);
    outline: none;
    transform: none;
  }
  18%, 52%, 82% {
    box-shadow: inset 0 0 0 2.5px rgba(255, 255, 255, 0.92), 0 0 10px rgba(37, 99, 235, 0.35);
    outline: none;
    transform: none;
  }
  35%, 68% {
    box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.38);
    outline: none;
    transform: none;
  }
}

.message.no-reanimate:not(.message-highlight) {
  animation: none !important;
}

.message-highlight {
  position: relative;
  z-index: 20;
  animation: messageTagPulse 1.75s ease-in-out 1 forwards !important;
}

/* === Always-Visible Inner Outline Highlight (Zero Overlap, Above Child Content) (v=20261459) === */
@keyframes messageTagPulse {
  0%, 100% {
    outline: 2.5px solid rgba(37, 99, 235, 0);
    outline-offset: -2px;
    box-shadow: 0 0 0 0 rgba(37, 99, 235, 0);
  }
  18%, 52%, 82% {
    outline: 2.5px solid #2563eb;
    outline-offset: -2px;
    box-shadow: 0 0 10px rgba(37, 99, 235, 0.25);
  }
  35%, 68% {
    outline: 2.5px solid rgba(37, 99, 235, 0.35);
    outline-offset: -2px;
    box-shadow: 0 0 4px rgba(37, 99, 235, 0.08);
  }
}

@keyframes messageTagPulseMine {
  0%, 100% {
    outline: 2.5px solid rgba(255, 255, 255, 0);
    outline-offset: -2px;
    box-shadow: 0 0 0 0 rgba(37, 99, 235, 0);
  }
  18%, 52%, 82% {
    outline: 2.5px solid #93c5fd;
    outline-offset: -2px;
    box-shadow: 0 0 12px rgba(37, 99, 235, 0.38);
  }
  35%, 68% {
    outline: 2.5px solid rgba(147, 197, 253, 0.45);
    outline-offset: -2px;
    box-shadow: 0 0 4px rgba(37, 99, 235, 0.12);
  }
}

/* === Universal High-Contrast Amber/Gold Highlight Ring (v=20261460) === */
@keyframes messageTagPulse {
  0%, 100% {
    outline: 2.5px solid rgba(245, 158, 11, 0);
    outline-offset: -2px;
    box-shadow: 0 0 0 0 rgba(245, 158, 11, 0);
  }
  18%, 52%, 82% {
    outline: 2.5px solid #f59e0b;
    outline-offset: -2px;
    box-shadow: 0 0 12px rgba(245, 158, 11, 0.35);
  }
  35%, 68% {
    outline: 2px solid rgba(245, 158, 11, 0.4);
    outline-offset: -2px;
    box-shadow: 0 0 4px rgba(245, 158, 11, 0.12);
  }
}

@keyframes messageTagPulseMine {
  0%, 100% {
    outline: 2.5px solid rgba(251, 191, 36, 0);
    outline-offset: -2px;
    box-shadow: 0 0 0 0 rgba(251, 191, 36, 0);
  }
  18%, 52%, 82% {
    outline: 2.5px solid #fbbf24;
    outline-offset: -2px;
    box-shadow: 0 0 12px rgba(251, 191, 36, 0.42);
  }
  35%, 68% {
    outline: 2px solid rgba(251, 191, 36, 0.45);
    outline-offset: -2px;
    box-shadow: 0 0 4px rgba(251, 191, 36, 0.14);
  }
}

/* === Settings Section Title Padding & Remove Redundant Bottom Close Button (v=20261461) === */
#modalBody .settings-group-title {
  padding-left: 16px !important;
  padding-right: 16px !important;
  box-sizing: border-box !important;
}

#appModal:has(.settings-modal-body) #modalActions,
#appModal:has(.settings-modal-body) .modal-actions {
  display: none !important;
}

#modalBody .settings-modal-body {
  padding-bottom: 24px !important;
}

/* === Clean Single-Line STRANGER ID in Settings Header (v=20261462) === */
#modalBody .settings-profile-strip {
  padding-left: 16px !important;
  padding-right: 16px !important;
}

#modalBody .settings-id-inline {
  display: inline-flex !important;
  align-items: center !important;
  gap: 5px !important;
  flex-wrap: nowrap !important;
  white-space: nowrap !important;
  font-size: 13.5px !important;
  line-height: 1.3 !important;
}

#modalBody .settings-id-label {
  font-size: 11.5px !important;
  font-weight: 700 !important;
  letter-spacing: 0.03em !important;
  color: #64748b !important;
}

:root[data-theme="dark"] #modalBody .settings-id-label {
  color: #94a3b8 !important;
}

#modalBody .settings-id-inline strong {
  font-size: 14px !important;
  font-weight: 700 !important;
  color: #0f172a !important;
}

:root[data-theme="dark"] #modalBody .settings-id-inline strong {
  color: #f8fafc !important;
}

/* === Hide Empty #modalActions Bar on Group Info & Any Empty Modal Footer (v=20261463) === */
#modalActions:empty,
.modal-actions:empty,
#appModal:has(.group-info-section) #modalActions:empty,
#appModal:has(.group-info-card) #modalActions:empty {
  display: none !important;
  padding: 0 !important;
  margin: 0 !important;
  border: none !important;
  min-height: 0 !important;
}

#modalBody:has(.group-info-section),
#modalBody:has(.group-info-card) {
  padding-bottom: max(env(safe-area-inset-bottom, 0px), 24px) !important;
}

/* === Pixel-Locked Identical Topbar Height, Divider, Title & Gear Alignment Across Chats/Global/Profile (v=20261464) === */
#hubScreen .hub-topbar,
#hubScreen.is-discover-hero .hub-topbar {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  padding-top: calc(max(env(safe-area-inset-top, 0px), 10px) + 6px) !important;
  padding-right: 16px !important;
  padding-bottom: 12px !important;
  padding-left: 16px !important;
  min-height: 0 !important;
  box-sizing: border-box !important;
}

#hubScreen .hub-topbar-title,
#hubScreen.is-discover-hero .hub-topbar-title {
  display: inline-flex !important;
  align-items: center !important;
  line-height: 1.2 !important;
  padding: 0 !important;
  margin: 0 !important;
  font-size: 22px !important;
  font-weight: 800 !important;
  vertical-align: middle !important;
}

#hubScreen .hub-topbar-actions,
#hubScreen.is-discover-hero .hub-topbar-actions {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  margin: 0 !important;
  padding: 0 !important;
}

/* === Unified DM Sans Bold Typography Across All Headers & Modals (v=20261465) === */
#modalTitle,
.modal-title,
#chatBrandTitle,
#friendsScreenTitle {
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
  font-weight: 800 !important;
  letter-spacing: -0.02em !important;
}

#appModal:has(.settings-modal-body) #modalTitle,
#appModal:has(.group-info-section) #modalTitle,
#appModal:has(.group-info-card) #modalTitle {
  font-size: 21px !important;
  line-height: 1.2 !important;
}
