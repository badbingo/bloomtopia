// Bloomtopia Web — 小游戏大厅壳与注册表（供 merge / stack 等小游戏模块挂载）
(function () {
  'use strict';

  window.BTMiniGames = {
    games: {},
    order: [],
    register(id, def) {
      if (!id || !def) return;
      this.games[id] = def;
      if (!this.order.includes(id)) this.order.push(id);
      if (isOpen && !activeGameId && overlayEl && overlayEl.isConnected) {
        renderLobby();
      }
    },
    open(gameId) {
      openHub(gameId);
    },
    close() {
      closeHub();
    },
  };

  const HUB_L10N = {
    '小游戏乐园': 'Mini-game Arcade',
    '返回大厅': 'Back to Lobby',
    '关闭': 'Close',
    '进入游戏': 'Play',
    '选择一款小游戏，开启轻松闯关时光': 'Pick a mini-game and start your adventure',
    '在这里畅玩花屿小游戏：合成花露、巧消花牌，闯关赢取金币、星辰与花种奖励。': 'Play Bloomtopia mini-games: merge flower dew, stack flower tiles, and win coins, stardust, and seeds.',
    '暂无已加载的小游戏，请稍后再试': 'No mini-games loaded yet. Please try again shortly.',
    '该小游戏暂未加载，请稍后再试': 'This mini-game is not loaded yet. Please try again later.',
    '立即进入 →': 'Play Now →',
    '花露合成、花牌叠叠消等休闲玩法，闯关赢金币与花种好礼': 'Dew Merge, Flower Stack and more — clear levels for coins and seed rewards!',
    '小游戏加载失败': 'Failed to load mini-game',
    '通关赢取金币与花种好礼': 'Win coins and seed rewards',
    '款小游戏': 'games',
  };

  let overlayEl = null;
  let bodyEl = null;
  let activeGameId = null;
  let activeCleanup = null;
  let isOpen = false;
  let bodyLocked = false;
  let prevBodyOverflow = '';
  let docBound = false;

  function isEn() {
    try {
      if (window.BT && typeof window.BT.isEn === 'function') return !!window.BT.isEn();
    } catch (e) { /* ignore */ }
    try {
      if (window.BloomI18n && typeof window.BloomI18n.getLang === 'function') {
        return window.BloomI18n.getLang() === 'en';
      }
    } catch (e) { /* ignore */ }
    return false;
  }

  function esc(s) {
    const str = s === undefined || s === null ? '' : String(s);
    if (window.BT && typeof window.BT.esc === 'function') return window.BT.esc(str);
    return str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function formatVars(text, vars) {
    if (vars === undefined || vars === null) return text;
    let out = String(text);
    if (Array.isArray(vars)) {
      vars.forEach((v, i) => {
        out = out.replace(new RegExp('\\{' + i + '\\}', 'g'), () => String(v));
      });
    } else if (typeof vars === 'object') {
      Object.keys(vars).forEach((k) => {
        out = out.replace(new RegExp('\\{' + k + '\\}', 'g'), () => String(vars[k]));
      });
    }
    return out;
  }

  function t(zh, vars) {
    let out = zh;
    try {
      if (typeof window.t === 'function') out = window.t(zh);
      else if (window.BT && typeof window.BT.t === 'function') out = window.BT.t(zh);
      else if (window.BloomI18n && typeof window.BloomI18n.t === 'function') out = window.BloomI18n.t(zh);
    } catch (e) {
      out = zh;
    }
    if (isEn() && HUB_L10N[zh]) out = HUB_L10N[zh];
    return formatVars(out || zh, vars);
  }

  function showToast(msg, isErr) {
    try {
      if (typeof window.toast === 'function') { window.toast(msg, !!isErr); return; }
      if (window.BT && typeof window.BT.toast === 'function') { window.BT.toast(msg, !!isErr); }
    } catch (e) { /* ignore */ }
  }

  function makeApi() {
    return {
      call(method, path, body) {
        try {
          if (window.BT && typeof window.BT.api === 'function') {
            return body === undefined ? window.BT.api(method, path) : window.BT.api(method, path, body);
          }
          if (window.apiAdapter && typeof window.apiAdapter.request === 'function') {
            return window.apiAdapter.request(method, path, body);
          }
        } catch (err) {
          return Promise.reject(err);
        }
        return Promise.reject(new Error('API unavailable'));
      },
      t(zh, vars) {
        return t(zh, vars);
      },
      isEn() {
        return isEn();
      },
      toast(msg, isErr) {
        showToast(msg, !!isErr);
      },
      async refreshWallet() {
        try {
          if (typeof window.reload === 'function') await window.reload();
        } catch (e) { /* ignore */ }
        try {
          if (window.BT && typeof window.BT.renderHUD === 'function') window.BT.renderHUD();
        } catch (e) { /* ignore */ }
      },
      closeHub() {
        window.BTMiniGames.close();
      },
    };
  }

  function injectStyles() {
    if (document.getElementById('mgh-hub-style')) return;
    const style = document.createElement('style');
    style.id = 'mgh-hub-style';
    style.textContent = `
.mgh-overlay, .mgh-overlay *, .mgh-overlay *::before, .mgh-overlay *::after { box-sizing: border-box; }
.mgh-overlay {
  position: fixed; inset: 0; z-index: 1760;
  display: flex; flex-direction: column;
  width: 100%; height: 100dvh;
  color: #f3efe2;
  background:
    radial-gradient(ellipse at 15% 0%, rgba(91, 176, 126, 0.22), transparent 55%),
    radial-gradient(ellipse at 90% 100%, rgba(232, 199, 120, 0.14), transparent 50%),
    linear-gradient(165deg, #0d261d 0%, #071912 52%, #0b2119 100%);
  font-family: inherit;
  -webkit-tap-highlight-color: transparent;
}
.mgh-topbar {
  flex: 0 0 auto; display: flex; align-items: center; gap: 10px;
  padding: calc(10px + env(safe-area-inset-top, 0px)) 14px 10px;
  background: rgba(8, 28, 20, 0.86);
  border-bottom: 1px solid rgba(232, 199, 120, 0.22);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  z-index: 3;
}
.mgh-back-wrap { flex: 0 0 auto; min-width: 38px; display: flex; align-items: center; }
.mgh-title-wrap { flex: 1; min-width: 0; text-align: center; }
.mgh-title {
  margin: 0; font-family: var(--bt-serif, Georgia, serif); font-size: 20px; font-weight: 800;
  color: #fff1cd; letter-spacing: 0.5px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.mgh-subtitle { font-size: 11px; color: #9ec3ae; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mgh-right-wrap { flex: 0 0 auto; min-width: 38px; display: flex; justify-content: flex-end; }
.mgh-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 4px;
  border: 1px solid rgba(232, 199, 120, 0.34); border-radius: 999px;
  background: rgba(21, 54, 40, 0.92); color: #fff1cd;
  font-size: 13px; font-weight: 700; cursor: pointer; font-family: inherit;
  transition: transform .16s ease, border-color .16s ease, background .16s ease;
  white-space: nowrap;
}
.mgh-btn:hover { border-color: #e8c778; background: rgba(31, 74, 54, 0.96); }
.mgh-btn:active { transform: scale(0.97); }
.mgh-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.mgh-btn-back { min-height: 38px; padding: 0 12px; }
.mgh-btn-close { width: 38px; height: 38px; padding: 0; font-size: 16px; flex: 0 0 38px; }
.mgh-body {
  flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden;
  -webkit-overflow-scrolling: touch; overscroll-behavior: contain;
  padding: 16px 14px calc(28px + env(safe-area-inset-bottom, 0px));
}
.mgh-container { max-width: 960px; margin: 0 auto; width: 100%; }
.mgh-hero {
  position: relative; overflow: hidden; border-radius: 22px; padding: 20px;
  margin-bottom: 16px;
  background: linear-gradient(135deg, rgba(29, 74, 52, 0.92), rgba(12, 35, 26, 0.95));
  border: 1px solid rgba(232, 199, 120, 0.32);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.28);
}
.mgh-hero-kicker { font-size: 11px; font-weight: 700; letter-spacing: 1.6px; color: #e8c778; text-transform: uppercase; }
.mgh-hero-title { margin: 6px 0 6px; font-size: 24px; line-height: 1.25; color: #fff3d1; font-family: var(--bt-serif, Georgia, serif); }
.mgh-hero-desc { margin: 0; font-size: 13px; line-height: 1.65; color: #cbe2d3; max-width: 640px; }
.mgh-hero-meta { margin-top: 12px; display: flex; flex-wrap: wrap; gap: 8px; }
.mgh-pill {
  display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 999px;
  font-size: 11px; color: #e9f4eb; background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
.mgh-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; }
.mgh-card {
  position: relative; overflow: hidden; border-radius: 22px; padding: 18px;
  background: linear-gradient(155deg, rgba(25, 64, 47, 0.96), rgba(12, 35, 27, 0.98));
  border: 1px solid rgba(232, 199, 120, 0.28);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.26);
  display: flex; flex-direction: column; gap: 12px;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}
.mgh-card:hover { transform: translateY(-3px); border-color: rgba(232, 199, 120, 0.65); box-shadow: 0 18px 36px rgba(0, 0, 0, 0.34); }
.mgh-card-head { display: flex; align-items: center; gap: 12px; }
.mgh-card-icon {
  width: 58px; height: 58px; flex: 0 0 58px; border-radius: 18px;
  display: flex; align-items: center; justify-content: center; font-size: 32px;
  background: radial-gradient(circle at 30% 25%, rgba(255, 246, 205, 0.26), rgba(232, 199, 120, 0.1));
  border: 1px solid rgba(232, 199, 120, 0.42);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.15), 0 6px 16px rgba(0,0,0,0.25);
}
.mgh-card-names { flex: 1; min-width: 0; }
.mgh-card-name { font-family: var(--bt-serif, Georgia, serif); font-size: 20px; font-weight: 800; color: #fff1cd; }
.mgh-card-alt { font-size: 12px; color: #9ec3ae; margin-top: 2px; }
.mgh-card-desc { font-size: 13px; line-height: 1.65; color: #d3e6d9; flex: 1; }
.mgh-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-top: 2px; }
.mgh-btn-primary {
  display: inline-flex; align-items: center; justify-content: center;
  border: 1px solid rgba(255, 239, 184, 0.75); border-radius: 999px;
  background: linear-gradient(135deg, #ffe8a3, #e8b85a 65%, #c98e2e);
  color: #2b1d06; font-weight: 800; font-size: 13px; padding: 10px 18px;
  cursor: pointer; font-family: inherit; box-shadow: 0 6px 16px rgba(232, 184, 90, 0.24);
  white-space: nowrap;
}
.mgh-btn-primary:hover { filter: brightness(1.05); }
.mgh-btn-primary:active { transform: scale(0.97); }
.mgh-empty-box {
  padding: 34px 20px; text-align: center; border-radius: 20px;
  background: rgba(255,255,255,0.04); border: 1px dashed rgba(232,199,120,0.3); color: #bdd8c8;
}
.mgh-mount { width: 100%; }
.mgh-entry-card.mgh-entry-card {
  width: 100%; min-height: 116px;
  background: radial-gradient(circle at 88% 20%, rgba(255, 222, 128, 0.26), transparent 42%), linear-gradient(135deg, #215640, #102e22) !important;
  border: 1px solid rgba(232, 199, 120, 0.55) !important;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 240, 190, 0.14);
}
.mgh-entry-card .mgh-entry-row {
  display: flex; align-items: center; justify-content: space-between; gap: 14px; width: 100%; text-align: left;
}
.mgh-entry-left { flex: 1; min-width: 0; }
.mgh-entry-cta {
  flex: 0 0 auto; padding: 9px 14px; border-radius: 999px; font-size: 12px; font-weight: 800;
  color: #2b1d06; background: linear-gradient(135deg, #ffe7a3, #e8b85a);
}
@media (max-width: 560px) {
  .mgh-topbar { padding-left: 10px; padding-right: 10px; gap: 8px; }
  .mgh-title { font-size: 17px; }
  .mgh-subtitle { display: none; }
  .mgh-btn-back { padding: 0 10px; font-size: 12px; min-height: 36px; }
  .mgh-btn-close { width: 36px; height: 36px; flex-basis: 36px; }
  .mgh-body { padding: 12px 10px calc(22px + env(safe-area-inset-bottom, 0px)); }
  .mgh-hero { padding: 16px 14px; border-radius: 18px; }
  .mgh-hero-title { font-size: 20px; }
  .mgh-grid { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .mgh-card { padding: 15px; border-radius: 20px; }
  .mgh-entry-cta { padding: 8px 10px; font-size: 11px; }
}
`;
    document.head.appendChild(style);
  }

  function ensureOverlay() {
    injectStyles();
    if (overlayEl && overlayEl.isConnected) return;
    overlayEl = document.createElement('div');
    overlayEl.className = 'mgh-overlay';
    overlayEl.setAttribute('role', 'dialog');
    overlayEl.setAttribute('aria-modal', 'true');
    overlayEl.setAttribute('aria-label', t('小游戏乐园'));
    overlayEl.innerHTML = `
      <div class="mgh-topbar">
        <div class="mgh-back-wrap">
          <button type="button" class="mgh-btn mgh-btn-back" data-mgh-home="1" style="display:none">‹ ${esc(t('返回大厅'))}</button>
        </div>
        <div class="mgh-title-wrap">
          <h2 class="mgh-title" data-mgh-title>🌈 ${esc(t('小游戏乐园'))}</h2>
          <div class="mgh-subtitle">小游戏乐园 / Mini-game Arcade</div>
        </div>
        <div class="mgh-right-wrap">
          <button type="button" class="mgh-btn mgh-btn-close" data-mgh-close="1" aria-label="${esc(t('关闭'))}" title="${esc(t('关闭'))}">✕</button>
        </div>
      </div>
      <div class="mgh-body" data-mgh-body></div>
    `;
    bodyEl = overlayEl.querySelector('[data-mgh-body]');
    overlayEl.addEventListener('click', onOverlayClick);
    document.body.appendChild(overlayEl);
  }

  function onOverlayClick(ev) {
    const target = ev.target;
    if (!target || !target.closest) return;
    const closeBtn = target.closest('[data-mgh-close]');
    if (closeBtn) {
      ev.preventDefault();
      window.BTMiniGames.close();
      return;
    }
    const homeBtn = target.closest('[data-mgh-home]');
    if (homeBtn) {
      ev.preventDefault();
      showLobby();
      return;
    }
    const gameBtn = target.closest('[data-mgh-game]');
    if (gameBtn && bodyEl && bodyEl.contains(gameBtn)) {
      ev.preventDefault();
      openGame(gameBtn.getAttribute('data-mgh-game'));
    }
  }

  function syncHeader(gameId) {
    if (!overlayEl) return;
    const backBtn = overlayEl.querySelector('[data-mgh-home]');
    if (backBtn) backBtn.style.display = gameId ? '' : 'none';
    const titleEl = overlayEl.querySelector('[data-mgh-title]');
    const def = gameId ? window.BTMiniGames.games[gameId] : null;
    if (titleEl) {
      titleEl.textContent = def
        ? `${def.icon || '🎮'} ${isEn() ? (def.titleEn || def.titleZh || gameId) : (def.titleZh || def.titleEn || gameId)}`
        : `🌈 ${t('小游戏乐园')}`;
    }
  }

  function cleanupActive() {
    if (typeof activeCleanup === 'function') {
      const fn = activeCleanup;
      activeCleanup = null;
      try { fn(); } catch (e) { console.warn('[MiniGamesHub] cleanup error', e); }
    }
  }

  function showLobby() {
    cleanupActive();
    activeGameId = null;
    activeCleanup = null;
    syncHeader(null);
    renderLobby();
  }

  function renderLobby() {
    if (!bodyEl) return;
    const hub = window.BTMiniGames;
    const en = isEn();
    const cards = hub.order
      .map((id) => ({ id, def: hub.games[id] }))
      .filter((item) => item.def)
      .map(({ id, def }) => {
        const title = en ? (def.titleEn || def.titleZh || id) : (def.titleZh || def.titleEn || id);
        const alt = en ? (def.titleZh || '') : (def.titleEn || '');
        const desc = en ? (def.descEn || def.descZh || '') : (def.descZh || def.descEn || '');
        return `
          <div class="mgh-card">
            <div class="mgh-card-head">
              <div class="mgh-card-icon">${esc(def.icon || '🎮')}</div>
              <div class="mgh-card-names">
                <div class="mgh-card-name">${esc(title)}</div>
                ${alt ? `<div class="mgh-card-alt">${esc(alt)}</div>` : ''}
              </div>
            </div>
            <div class="mgh-card-desc">${esc(desc)}</div>
            <div class="mgh-card-foot">
              <span class="mgh-pill">${esc(id)}</span>
              <button type="button" class="mgh-btn-primary" data-mgh-game="${esc(id)}">${esc(t('进入游戏'))} →</button>
            </div>
          </div>`;
      }).join('');

    bodyEl.innerHTML = `
      <div class="mgh-container">
        <div class="mgh-hero">
          <div class="mgh-hero-kicker">Bloomtopia · Mini Games</div>
          <h3 class="mgh-hero-title">${esc(t('选择一款小游戏，开启轻松闯关时光'))}</h3>
          <p class="mgh-hero-desc">${esc(t('在这里畅玩花屿小游戏：合成花露、巧消花牌，闯关赢取金币、星辰与花种奖励。'))}</p>
          <div class="mgh-hero-meta">
            <span class="mgh-pill">🎮 ${hub.order.length} ${esc(t('款小游戏'))}</span>
            <span class="mgh-pill">🏆 ${esc(t('通关赢取金币与花种好礼'))}</span>
          </div>
        </div>
        ${cards
          ? `<div class="mgh-grid">${cards}</div>`
          : `<div class="mgh-empty-box">${esc(t('暂无已加载的小游戏，请稍后再试'))}</div>`}
      </div>`;
    bodyEl.scrollTop = 0;
  }

  function openGame(gameId) {
    const hub = window.BTMiniGames;
    const def = hub.games[gameId];
    if (!def || typeof def.mount !== 'function') {
      showToast(t('该小游戏暂未加载，请稍后再试'), true);
      showLobby();
      return;
    }
    cleanupActive();
    activeGameId = gameId;
    activeCleanup = null;
    syncHeader(gameId);
    if (!bodyEl) return;
    bodyEl.scrollTop = 0;
    bodyEl.innerHTML = '<div class="mgh-mount" data-mgh-mount></div>';
    const mountEl = bodyEl.querySelector('[data-mgh-mount]');
    try {
      const ret = def.mount(mountEl, makeApi());
      if (typeof ret === 'function') activeCleanup = ret;
    } catch (err) {
      console.error('[MiniGamesHub] mount failed:', gameId, err);
      mountEl.innerHTML = `<div class="mgh-empty-box"><p>${esc(t('小游戏加载失败'))}</p><p style="font-size:12px;opacity:.8">${esc(err && err.message ? err.message : String(err))}</p></div>`;
    }
  }

  function openHub(gameId) {
    const wasOpen = isOpen && overlayEl && overlayEl.isConnected;
    if (!wasOpen) {
      isOpen = true;
      ensureOverlaySafe();
    }
    const hub = window.BTMiniGames;
    if (gameId) {
      openGame(gameId);
      return;
    }
    if (!wasOpen || activeGameId || !bodyEl || !bodyEl.querySelector('.mgh-card, .mgh-empty-box')) {
      showLobby();
    }
  }

  function ensureOverlaySafe() {
    ensureOverlay();
    try {
      if (!bodyLocked) {
        prevBodyOverflow = document.body.style && document.body.style.overflow || '';
        if (document.body && document.body.style) document.body.style.overflow = 'hidden';
        bodyLocked = true;
      }
    } catch (e) { /* ignore */ }
  }

  function closeHub() {
    cleanupActive();
    activeGameId = null;
    isOpen = false;
    if (overlayEl && overlayEl.parentNode) overlayEl.parentNode.removeChild(overlayEl);
    overlayEl = null;
    bodyEl = null;
    try {
      if (bodyLocked) {
        if (document.body && document.body.style) document.body.style.overflow = prevBodyOverflow || '';
        bodyLocked = false;
      }
    } catch (e) { /* ignore */ }
  }

  function wrapMorePage() {
    const BT = window.BT;
    if (!BT || !BT.pages || typeof BT.pages.more !== 'function') return false;
    const orig = BT.pages.more;
    if (orig.__mgHubWrapped || orig.__mghHubWrapped) return true;
    const wrapped = function () {
      const html = orig.apply(this, arguments) || '';
      const en = isEn();
      const title = en ? 'Mini-game Arcade' : t('小游戏乐园');
      const sub = en
        ? 'Dew Merge, Flower Stack & more — win coins and seeds!'
        : t('花露合成、花牌叠叠消等休闲玩法，闯关赢金币与花种好礼');
      return String(html) + `
      <div style="margin-top:14px">
        <button type="button" class="bt-menu-card mgh-entry-card" data-mgh-open="1">
          <div class="mgh-entry-row" style="position:relative;z-index:1">
            <div class="mgh-entry-left">
              <span class="bt-menu-icon">🎡</span>
              <div class="bt-menu-title">${esc(title)}</div>
              <div class="bt-menu-sub">${esc(sub)}</div>
            </div>
            <span class="mgh-entry-cta">${esc(t('立即进入 →'))}</span>
          </div>
        </button>
      </div>`;
    };
    wrapped.__mgHubWrapped = true;
    wrapped.__mghHubWrapped = true;
    wrapped.__mgHubOrig = orig;
    BT.pages.more = wrapped;
    return true;
  }

  function bindGlobalEvents() {
    if (docBound) return;
    docBound = true;

    document.addEventListener('click', (ev) => {
      const rawTarget = ev.target;
      const target = (typeof Element !== 'undefined' && rawTarget instanceof Element) ? rawTarget : null;
      const el = target ? target.closest('[data-mgh-open]') : null;
      if (!el) return;
      ev.preventDefault();
      ev.stopPropagation();
      const gameId = el.getAttribute('data-mgh-game-id') || undefined;
      window.BTMiniGames.open(gameId);
    });

    window.addEventListener('keydown', (ev) => {
      if (!isOpen || ev.key !== 'Escape' || ev.defaultPrevented) return;
      if (overlayEl && overlayEl.querySelector('[data-mgh-modal]')) return;
      ev.preventDefault();
      window.BTMiniGames.close();
    });

    window.addEventListener('bloom-lang-change', () => {
      if (!isOpen || !overlayEl || !overlayEl.isConnected) return;
      if (activeGameId) syncHeader(activeGameId);
      else renderLobby();
    });

    window.addEventListener('bt-mini-games-ready', () => {
      if (isOpen && !activeGameId) renderLobby();
    });

    const BT = window.BT;
    if (BT && BT.actions) {
      BT.actions['open-mini-game-hub'] = function (el) {
        const gid = el && el.dataset ? (el.dataset.mghGame || el.dataset.gameId || '') : '';
        window.BTMiniGames.open(gid || undefined);
      };
    }

    if (!wrapMorePage() && document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => wrapMorePage(), { once: true });
    }
  }

  bindGlobalEvents();
  try { window.dispatchEvent(new CustomEvent('bt-mini-games-ready')); } catch (e) { /* ignore */ }
})();
