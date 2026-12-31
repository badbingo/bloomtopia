/* Bloomtopia Web Garden Parity: zone/plot locks + long-press decor removal + decor slot fixes.
 * Self-contained IIFE. Does not modify game-garden.js; only wraps public BT / apiAdapter hooks and DOM. */
(function () {
  'use strict';
  if (window.__ggpLoaded) return;
  window.__ggpLoaded = true;

  function L(zh, en, vars) {
    const BT = window.BT;
    const isEn = !!(BT && typeof BT.isEn === 'function' && BT.isEn());
    let s = zh;
    if (isEn) {
      const viaT = BT && typeof BT.t === 'function' ? BT.t(zh) : zh;
      s = viaT && viaT !== zh ? viaT : (en || zh);
    }
    if (vars && Array.isArray(vars)) {
      vars.forEach(function (v, i) {
        s = s.split('{' + i + '}').join(String(v));
      });
    }
    return s;
  }

  function esc(s) {
    if (window.BT && window.BT.esc) return window.BT.esc(s);
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toastMsg(msg, isErr) {
    if (typeof window.toast === 'function') {
      window.toast(msg, !!isErr);
      return;
    }
    const el = document.createElement('div');
    el.className = 'ggp-fallback-toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2600);
  }

  function failError(msg) {
    const err = new Error(msg);
    err.toString = function () { return msg; };
    return err;
  }

  function fullSlotsMsg() {
    return L('当前地块的装饰槽位已满，请先长按摆件收起一个', 'Decoration slots here are full. Long-press a decoration to put one away first.');
  }

  // ---------- Data helpers (runtime view from app.js global lexical binding) ----------
  function getView() {
    try { if (typeof view !== 'undefined' && view) return view; } catch (e) { /* ignore */ }
    return window.view || null;
  }

  function getPlots() {
    const v = getView();
    return v && v.garden && Array.isArray(v.garden.plots) ? v.garden.plots : [];
  }

  function getDecos() {
    const v = getView();
    return v && v.garden && Array.isArray(v.garden.decorations) ? v.garden.decorations : [];
  }

  function getMaxSlots() {
    const v = getView();
    const n = Number(v && v.garden && v.garden.decorationSlots);
    // Server MAX_DECORATION_SLOTS is 3 (valid slots 0, 1, 2); never exceed that hard cap.
    return Number.isFinite(n) && n > 0 ? Math.max(1, Math.min(3, Math.floor(n))) : 3;
  }

  function getPlayerLevel() {
    const v = getView() || {};
    const w = (v.garden && v.garden.world) || (window.BT && window.BT.core && window.BT.core.world) || {};
    const pl = v.progression && v.progression.level;
    const lv = w.playerLevel || (pl && typeof pl === 'object' ? pl.level : pl) || 1;
    const n = Number(lv);
    return Number.isFinite(n) && n > 0 ? n : 1;
  }

  function currentZone() {
    return (window.BT && window.BT.state && window.BT.state.zone) || window.currentZone || 'main';
  }

  function plotZoneOf(p) {
    if (p && p.zone) return p.zone;
    const idx = Number(p && p.index);
    if (idx >= 12) return 'pond';
    if (idx >= 6) return 'greenhouse';
    return 'main';
  }

  function findPlot(idx) {
    const list = getPlots();
    for (let i = 0; i < list.length; i++) {
      if (Number(list[i].index) === Number(idx)) return list[i];
    }
    return null;
  }

  function findDeco(slot, zone) {
    const list = getDecos();
    const z = zone || currentZone();
    for (let i = 0; i < list.length; i++) {
      const d = list[i];
      if (Number(d.slot) === Number(slot) && (d.zone || 'main') === z) return d;
    }
    return null;
  }

  function isPlotLocked(idx) {
    const plots = getPlots();
    if (!plots.length) return false; // conservative: never guess lock from level alone
    const p = findPlot(idx);
    return !!(p && p.unlocked === false);
  }

  function isZoneLocked(zone) {
    const ps = getPlots().filter(function (p) { return plotZoneOf(p) === zone; });
    if (!ps.length) return false;
    return ps.every(function (p) { return p.unlocked === false; });
  }

  function fallbackRequiredLevelByIndex(i) {
    i = Number(i);
    if (i >= 15 && i <= 17) return 15;
    if (i >= 12 && i <= 14) return 12;
    if (i >= 9 && i <= 11) return 9;
    if (i >= 6 && i <= 8) return 4;
    return 1;
  }

  function unlockLevelForPlot(plot) {
    if (!plot) return 4;
    const explicit = Number(plot.unlockLevel || plot.requiredLevel || plot.minLevel);
    if (Number.isFinite(explicit) && explicit > 0) return explicit;
    const idx = Number(plot.index);
    if (window.BT && typeof window.BT.plotRequiredLevel === 'function' && Number.isFinite(idx)) {
      const r = Number(window.BT.plotRequiredLevel(idx));
      if (Number.isFinite(r) && r > 0) return r;
    }
    if (Number.isFinite(idx)) return fallbackRequiredLevelByIndex(idx);
    const z = plotZoneOf(plot);
    if (z === 'greenhouse') return 4;
    if (z === 'pond' || z === 'mystic' || z === 'secret') return 12;
    return 1;
  }

  function requiredLevelForZone(zone) {
    const ps = getPlots().filter(function (p) { return plotZoneOf(p) === zone; });
    if (ps.length) {
      const lvls = ps.map(unlockLevelForPlot).filter(function (n) { return n > 0; });
      if (lvls.length) return Math.min.apply(null, lvls);
    }
    if (zone === 'greenhouse') return 4;
    if (zone === 'pond') return 12;
    return 1;
  }

  function plotLockMessage(plot) {
    const req = unlockLevelForPlot(plot);
    const cur = getPlayerLevel();
    const z = plotZoneOf(plot);
    if (z === 'greenhouse') {
      return L('温室需要达到 Lv{0} 后解锁（当前 Lv{1}），继续种花升级吧', 'The Greenhouse unlocks at Lv{0} (currently Lv{1}). Keep growing flowers to level up!', [req, cur]);
    }
    if (z === 'pond') {
      return L('池塘需要达到 Lv{0} 后解锁（当前 Lv{1}），继续种花升级吧', 'Pond Path unlocks at Lv{0} (currently Lv{1}). Keep growing flowers to level up!', [req, cur]);
    }
    return L('该地块需要达到 Lv{0} 后解锁（当前 Lv{1}），继续种花升级吧', 'This plot unlocks at Lv{0} (currently Lv{1}). Keep growing flowers to level up!', [req, cur]);
  }

  function zoneLockMessage(zone) {
    const req = requiredLevelForZone(zone);
    const cur = getPlayerLevel();
    if (zone === 'greenhouse') {
      return L('温室需要达到 Lv{0} 后解锁（当前 Lv{1}），继续种花升级吧', 'The Greenhouse unlocks at Lv{0} (currently Lv{1}). Keep growing flowers to level up!', [req, cur]);
    }
    if (zone === 'pond') {
      return L('池塘需要达到 Lv{0} 后解锁（当前 Lv{1}），继续种花升级吧', 'Pond Path unlocks at Lv{0} (currently Lv{1}). Keep growing flowers to level up!', [req, cur]);
    }
    return L('该区域需要达到 Lv{0} 后解锁（当前 Lv{1}），继续种花升级吧', 'This area unlocks at Lv{0} (currently Lv{1}). Keep growing flowers to level up!', [req, cur]);
  }

  // ---------- Styles ----------
  function injectStyle() {
    if (document.getElementById('ggp-style')) return;
    const st = document.createElement('style');
    st.id = 'ggp-style';
    st.textContent = [
      '.bt-zone-tab { position: relative; }',
      '.bt-zone-tab.ggp-zone-locked { opacity: .78; }',
      '.ggp-zone-lock-tag { position: absolute; top: -8px; right: -8px; z-index: 6; display: inline-flex; align-items: center; padding: 1px 5px; border-radius: 999px; font-size: 9.5px; font-weight: 800; line-height: 1.35; color: #fbe4a4; background: rgba(24, 30, 24, .95); border: 1px solid rgba(232, 199, 120, .72); box-shadow: 0 2px 8px rgba(0,0,0,.42); pointer-events: none; white-space: nowrap; }',
      '.bt-plot-node.ggp-plot-locked { cursor: not-allowed; }',
      '.bt-plot-node.ggp-plot-locked .bt-bare-marker { opacity: .2; filter: grayscale(1); }',
      '.bt-plot-node.ggp-plot-locked .bt-bare-label { opacity: 0; }',
      '.bt-plot-node.ggp-plot-locked .bt-node-anchor { opacity: .48; filter: grayscale(.5); }',
      '.ggp-lock-badge { position: absolute; left: 0; bottom: -26px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 5px 9px; border-radius: 12px; background: rgba(10, 22, 18, .9); border: 1.5px solid rgba(232, 199, 120, .74); box-shadow: 0 6px 16px rgba(0,0,0,.45), 0 0 14px rgba(232,199,120,.18); color: #f7e7a8; pointer-events: auto; cursor: not-allowed; user-select: none; white-space: nowrap; z-index: 30; touch-action: manipulation; }',
      '.ggp-lock-main { font-size: 12px; font-weight: 800; line-height: 1.15; letter-spacing: .2px; }',
      '.ggp-lock-sub { font-size: 10px; font-weight: 600; color: rgba(240, 236, 220, .9); line-height: 1.15; }',
      '.bt-deco-node.ggp-deco-holding .deco-svg, .bt-deco-node.ggp-deco-holding > svg { filter: brightness(1.18) drop-shadow(0 0 12px rgba(247, 211, 111, .85)) !important; }',
      '.ggp-modal-root { position: fixed; inset: 0; z-index: 1900; display: flex; align-items: center; justify-content: center; padding: 20px; box-sizing: border-box; }',
      '.ggp-modal-root *, .ggp-modal-root *::before, .ggp-modal-root *::after { box-sizing: border-box; }',
      '.ggp-backdrop { position: absolute; inset: 0; background: rgba(3, 12, 8, .64); backdrop-filter: blur(3px); }',
      '.ggp-dialog { position: relative; width: min(400px, 92vw); background: linear-gradient(180deg, #153226, #0d2118); border: 1px solid rgba(232,199,120,.48); border-radius: 18px; padding: 20px 18px 16px; box-shadow: 0 20px 60px rgba(0,0,0,.6); color: #f2eee2; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; }',
      '.ggp-title { font-size: 17px; font-weight: 800; text-align: center; color: #f7e3a4; margin-bottom: 12px; }',
      '.ggp-art { width: 76px; height: 76px; margin: 0 auto 12px; display: grid; place-items: center; }',
      '.ggp-art svg, .ggp-art img, .ggp-art .deco-svg { width: 100% !important; height: 100% !important; object-fit: contain; }',
      '.ggp-text { font-size: 14px; line-height: 1.65; color: rgba(242, 238, 226, .92); text-align: center; margin: 0 0 18px; }',
      '.ggp-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }',
      '.ggp-btn { appearance: none; border: 1px solid rgba(255,255,255,.2); background: rgba(255,255,255,.08); color: #f2eee2; border-radius: 12px; padding: 10px 14px; font-size: 13.5px; font-weight: 700; cursor: pointer; flex: 1 1 auto; min-width: 88px; }',
      '.ggp-btn:hover { background: rgba(255,255,255,.14); }',
      '.ggp-btn-primary { background: linear-gradient(135deg, #f2d488, #c39236); color: #221805; border-color: #fbe4a4; }',
      '.ggp-btn-primary:hover { background: linear-gradient(135deg, #f7dfa0, #cf9f3e); }',
      '.ggp-btn:disabled { opacity: .6; cursor: default; }',
      '.ggp-fallback-toast { position: fixed; left: 50%; bottom: 96px; transform: translateX(-50%); z-index: 2100; background: rgba(8,26,19,.94); color: #f7e3a4; border: 1px solid rgba(232,199,120,.5); border-radius: 999px; padding: 10px 18px; font-size: 13px; max-width: 90vw; text-align: center; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  // ---------- DOM enhancement (shared by HTML post-process & MutationObserver) ----------
  function directChildByClass(el, cls) {
    const kids = el.children;
    for (let i = 0; i < kids.length; i++) {
      if (kids[i].classList && kids[i].classList.contains(cls)) return kids[i];
    }
    return null;
  }

  function removeChildrenByClass(el, cls) {
    const list = [];
    const kids = el.children;
    for (let i = 0; i < kids.length; i++) {
      if (kids[i].classList && kids[i].classList.contains(cls)) list.push(kids[i]);
    }
    list.forEach(function (n) { n.remove(); });
  }

  function enhanceContainer(root) {
    if (!root || !root.querySelectorAll) return;

    const plotNodes = root.querySelectorAll('.bt-plot-node[data-plot-idx]');
    plotNodes.forEach(function (node) {
      const idx = Number(node.dataset.plotIdx);
      const locked = isPlotLocked(idx);
      if (locked) {
        if (!node.classList.contains('ggp-plot-locked')) node.classList.add('ggp-plot-locked');
        if (node.dataset.ggpLocked !== '1') node.dataset.ggpLocked = '1';
        const plot = findPlot(idx) || { index: idx, zone: node.dataset.plotZone || currentZone() };
        const lv = unlockLevelForPlot(plot);
        const lang = (window.BT && window.BT.isEn && window.BT.isEn()) ? 'en' : 'zh';
        let badge = directChildByClass(node, 'ggp-lock-badge');
        if (!badge) {
          badge = document.createElement('div');
          badge.className = 'ggp-lock-badge';
          badge.dataset.ggpLockBadge = '1';
          node.appendChild(badge);
        }
        if (badge.dataset.lv !== String(lv) || badge.dataset.lang !== lang || !badge.firstChild) {
          badge.dataset.lv = String(lv);
          badge.dataset.lang = lang;
          badge.innerHTML = '<span class="ggp-lock-main">🔒 Lv' + esc(lv) + '</span><span class="ggp-lock-sub">' + esc(L('未解锁', 'Locked')) + '</span>';
          badge.title = plotLockMessage(plot);
        }
      } else {
        if (node.classList.contains('ggp-plot-locked')) node.classList.remove('ggp-plot-locked');
        if (node.dataset.ggpLocked) delete node.dataset.ggpLocked;
        removeChildrenByClass(node, 'ggp-lock-badge');
      }
    });

    const zoneBtns = root.querySelectorAll('.bt-zone-tab[data-zone], .scene-tab[data-zone]');
    zoneBtns.forEach(function (btn) {
      const z = btn.dataset.zone || 'main';
      const locked = isZoneLocked(z);
      const lv = requiredLevelForZone(z);
      let badge = directChildByClass(btn, 'ggp-zone-lock-tag');
      if (locked) {
        if (!btn.classList.contains('ggp-zone-locked')) btn.classList.add('ggp-zone-locked');
        if (btn.getAttribute('aria-disabled') !== 'true') btn.setAttribute('aria-disabled', 'true');
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'ggp-zone-lock-tag';
          badge.dataset.ggpZoneBadge = '1';
          btn.appendChild(badge);
        }
        const txt = '🔒 Lv' + lv;
        if (badge.textContent !== txt) badge.textContent = txt;
        btn.title = zoneLockMessage(z);
      } else {
        if (btn.classList.contains('ggp-zone-locked')) btn.classList.remove('ggp-zone-locked');
        if (btn.getAttribute('aria-disabled') === 'true') btn.removeAttribute('aria-disabled');
        if (badge) badge.remove();
      }
    });
  }

  let applyingDom = false;
  function enhanceGardenHtml(html) {
    if (typeof html !== 'string' || html.indexOf('bt-stage') === -1) return html;
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    applyingDom = true;
    try {
      enhanceContainer(tmp);
    } finally {
      applyingDom = false;
    }
    return tmp.innerHTML;
  }

  function setupObserver() {
    if (typeof MutationObserver === 'undefined') return;
    let timer = null;
    const mo = new MutationObserver(function () {
      if (applyingDom || timer) return;
      timer = setTimeout(function () {
        timer = null;
        applyingDom = true;
        try {
          enhanceContainer(document);
        } catch (e) { /* ignore */ } finally {
          mo.takeRecords();
          applyingDom = false;
        }
      }, 50);
    });
    const start = function () {
      const target = document.getElementById('content') || document.body;
      if (target) mo.observe(target, { childList: true, subtree: true });
      else setTimeout(start, 300);
    };
    start();
  }

  // ---------- Confirm dialog (self-contained, z-index 1900, not using BT.modal) ----------
  let confirmCtx = null; // { slot, zone, name, decoKey, root, openedAt, busy, prevModalWasDecorInfo }

  function closeConfirm() {
    if (!confirmCtx) return;
    const ctx = confirmCtx;
    confirmCtx = null;
    if (ctx.node) ctx.node.classList.remove('ggp-deco-holding');
    if (ctx.root && ctx.root.parentNode) ctx.root.parentNode.removeChild(ctx.root);
  }

  function openRemoveConfirm(opts) {
    injectStyle();
    if (confirmCtx) closeConfirm();
    const slot = Number(opts.slot);
    const zone = opts.zone || currentZone();
    const d = findDeco(slot, zone);
    const rawName = (d && d.name) || opts.fallbackName || L('装饰', 'Decoration');
    const name = window.BT && window.BT.t && rawName ? window.BT.t(rawName) : rawName;
    const decoKey = (d && d.decorationKey) || opts.decoKey || '';

    const root = document.createElement('div');
    root.className = 'ggp-modal-root';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');

    let artHtml = '';
    try {
      if (decoKey && typeof window.decorationSvg === 'function') {
        artHtml = '<div class="ggp-art">' + window.decorationSvg(decoKey) + '</div>';
      }
    } catch (e) { artHtml = ''; }

    root.innerHTML =
      '<div class="ggp-backdrop" data-ggp-close="1"></div>' +
      '<div class="ggp-dialog">' +
        '<div class="ggp-title">' + esc(L('收起装饰', 'Put Away Decoration')) + '</div>' +
        artHtml +
        '<p class="ggp-text">' + esc(L('要收起「{0}」吗？收起后装饰会放回仓库，可以随时重新摆放，不会消失。', 'Put away "{0}"? After putting it away, the decoration will be returned to your storage. You can place it again anytime—it will not disappear.', [name])) + '</p>' +
        '<div class="ggp-actions">' +
          '<button type="button" class="ggp-btn" data-ggp-cancel="1">' + esc(L('取消', 'Cancel')) + '</button>' +
          '<button type="button" class="ggp-btn ggp-btn-primary" data-ggp-ok="1">' + esc(L('确认收起（放回仓库）', 'Confirm (Return to Storage)')) + '</button>' +
        '</div>' +
      '</div>';

    confirmCtx = {
      slot: slot,
      zone: zone,
      name: name,
      decoKey: decoKey,
      root: root,
      node: opts.node || null,
      openedAt: Date.now(),
      busy: false
    };
    if (confirmCtx.node) confirmCtx.node.classList.add('ggp-deco-holding');
    document.body.appendChild(root);

    root.addEventListener('click', function (ev) {
      ev.stopPropagation();
      const ctx = confirmCtx;
      if (!ctx || ctx.busy) return;
      // Prevent accidental click from lifting finger right after 1s long-press fires
      if (Date.now() - ctx.openedAt < 350) return;
      const okBtn = ev.target.closest('[data-ggp-ok]');
      const cancelBtn = ev.target.closest('[data-ggp-cancel]');
      const backdrop = ev.target.closest('[data-ggp-close]');
      if (cancelBtn || backdrop) {
        closeConfirm();
        return;
      }
      if (okBtn) {
        ev.preventDefault();
        confirmRemoveDecor(ctx, okBtn);
      }
    });
  }

  async function confirmRemoveDecor(ctx, btn) {
    if (ctx.busy || confirmCtx !== ctx) return;
    const BT = window.BT;
    if (BT && BT.busy) return;
    ctx.busy = true;
    if (btn) btn.disabled = true;
    try {
      let ok = false;
      if (BT && typeof BT.act === 'function' && window.apiAdapter) {
        ok = await BT.act(
          function () { return window.apiAdapter.removeDecoration(ctx.slot, ctx.zone); },
          null,
          { keepModal: false }
        );
      } else if (window.apiAdapter) {
        await window.apiAdapter.removeDecoration(ctx.slot, ctx.zone);
        ok = true;
        if (typeof window.reload === 'function') {
          try { await window.reload(); } catch (e) { /* ignore */ }
        }
      }
      if (confirmCtx !== ctx) return; // dialog already closed/cancelled meanwhile
      if (ok) {
        closeConfirm();
        if (BT && typeof BT.renderContent === 'function') {
          try { BT.renderContent(); } catch (e) { /* ignore */ }
        }
        toastMsg(L('已收起「{0}」，已放回仓库', '"{0}" has been put away and returned to your storage.', [ctx.name]));
      } else {
        ctx.busy = false;
        if (btn) btn.disabled = false;
      }
    } catch (err) {
      if (confirmCtx === ctx) {
        ctx.busy = false;
        if (btn) btn.disabled = false;
      }
      toastMsg((BT && BT.friendlyError) ? BT.friendlyError(err) : String(err), true);
    }
  }

  // ---------- Replace-slot tracking for 「更换摆件」 ----------
  let replaceTarget = null; // { slot, zone }

  function firstFreeSlot(zone) {
    const maxSlots = getMaxSlots();
    const zoneDecos = getDecos().filter(function (d) { return (d.zone || 'main') === zone; });
    for (let i = 0; i < maxSlots; i++) {
      const used = zoneDecos.some(function (d) { return Number(d.slot) === i; });
      if (!used) return i;
    }
    return -1;
  }

  function computeLawnNorm(ev, zone) {
    const stage = document.getElementById('bt-stage');
    if (!stage) return { nx: 0.5, ny: 0.6 };
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return { nx: 0.5, ny: 0.6 };
    const leftPct = ((ev.clientX - rect.left) / rect.width) * 100;
    const topPct = ((ev.clientY - rect.top) / rect.height) * 100;
    if (typeof window.lawnNormalizedFromPointClamped === 'function') {
      const norm = window.lawnNormalizedFromPointClamped(zone, leftPct, topPct);
      if (norm && Number.isFinite(norm.nx) && Number.isFinite(norm.ny)) {
        return { nx: Math.round(norm.nx * 1000) / 1000, ny: Math.round(norm.ny * 1000) / 1000 };
      }
    }
    return { nx: 0.5, ny: 0.6 };
  }

  function placeDecorExplicit(slot, key, zone, nx, ny) {
    const BT = window.BT;
    const body = { decorationKey: key, zone: zone };
    if (Number.isFinite(Number(nx)) && Number.isFinite(Number(ny))) {
      body.posX = nx;
      body.posY = ny;
    }
    const msg = (BT && BT.t) ? BT.t('摆件已放进花园') : L('摆件已放进花园', 'Decoration placed in the garden');
    return BT.act(
      function () {
        return window.apiAdapter.request('POST', '/garden/decorations/' + encodeURIComponent(slot), body);
      },
      msg,
      {
        after: function () {
          if (replaceTarget && Number(replaceTarget.slot) === Number(slot) && replaceTarget.zone === zone) {
            replaceTarget = null;
          }
        }
      }
    );
  }

  // ---------- Wrappers on public APIs ----------
  function wrapPagesGarden() {
    const BT = window.BT;
    if (!BT || !BT.pages || typeof BT.pages.garden !== 'function') return false;
    if (BT.pages.garden.__ggpWrapped) return true;
    const orig = BT.pages.garden;
    const wrapped = function () {
      const html = orig.apply(this, arguments);
      try { return enhanceGardenHtml(html); } catch (e) { return html; }
    };
    wrapped.__ggpWrapped = true;
    wrapped.__ggpOrig = orig;
    BT.pages.garden = wrapped;
    return true;
  }

  function wrapSwitchZone() {
    const BT = window.BT;
    if (!BT || typeof BT.switchZone !== 'function' || BT.switchZone.__ggpWrapped) return false;
    const orig = BT.switchZone;
    const wrapped = function (zone) {
      if (isZoneLocked(zone)) {
        toastMsg(zoneLockMessage(zone), true);
        return;
      }
      if (replaceTarget && zone !== replaceTarget.zone) replaceTarget = null;
      return orig.apply(this, arguments);
    };
    wrapped.__ggpWrapped = true;
    wrapped.__ggpOrig = orig;
    BT.switchZone = wrapped;
    return true;
  }

  function wrapPlantSeed() {
    const BT = window.BT;
    if (!BT || typeof BT.plantSeedIntoPlot !== 'function' || BT.plantSeedIntoPlot.__ggpWrapped) return false;
    const orig = BT.plantSeedIntoPlot;
    const wrapped = function (plotIndex, seedOpt) {
      const plot = findPlot(Number(plotIndex));
      if (plot && plot.unlocked === false) {
        toastMsg(plotLockMessage(plot), true);
        return Promise.resolve(false);
      }
      return orig.apply(this, arguments);
    };
    wrapped.__ggpWrapped = true;
    wrapped.__ggpOrig = orig;
    BT.plantSeedIntoPlot = wrapped;
    return true;
  }

  function wrapOpenModal() {
    const BT = window.BT;
    if (!BT || typeof BT.openModal !== 'function' || BT.openModal.__ggpWrapped) return false;
    const orig = BT.openModal;
    const wrapped = function (m) {
      if (m && m.type === 'decorInfo' && Date.now() < suppressDecorInfoUntil) {
        return;
      }
      return orig.apply(this, arguments);
    };
    wrapped.__ggpWrapped = true;
    wrapped.__ggpOrig = orig;
    BT.openModal = wrapped;
    return true;
  }

  function wrapDecorApi() {
    const api = window.apiAdapter;
    if (!api || typeof api.placeDecoration !== 'function' || api.placeDecoration.__ggpWrapped) return false;
    const orig = api.placeDecoration;
    const wrapped = function (slot, decorationKey, zone, posX, posY) {
      const z = zone || 'main';
      const maxSlots = getMaxSlots();
      const zoneDecos = getDecos().filter(function (d) { return (d.zone || 'main') === z; });
      const knownDecos = getDecos().length > 0 || (getView() && getView().garden);

      let s = Number(slot);
      if (slot === null || slot === undefined || slot === '' || !Number.isInteger(s) || s < 0 || s >= maxSlots) {
        s = firstFreeSlot(z);
      }
      if (s < 0) {
        return Promise.reject(failError(fullSlotsMsg()));
      }

      const occupant = zoneDecos.find(function (d) { return Number(d.slot) === s; });
      // Never silently overwrite a different decoration occupying this slot.
      // Drag-moving the same decoration in its own slot has identical decorationKey and passes through.
      if (knownDecos && occupant && occupant.decorationKey !== decorationKey) {
        return Promise.reject(failError(fullSlotsMsg()));
      }
      return orig.call(this, s, decorationKey, z, posX, posY);
    };
    wrapped.__ggpWrapped = true;
    wrapped.__ggpOrig = orig;
    api.placeDecoration = wrapped;
    return true;
  }

  function wrapDecorActions() {
    const BT = window.BT;
    if (!BT || !BT.actions) return false;
    let ok = false;
    if (typeof BT.actions['move-decor-mode'] === 'function' && !BT.actions['move-decor-mode'].__ggpWrapped) {
      const origMove = BT.actions['move-decor-mode'];
      const wrappedMove = function (el) {
        const slot = Number(el && el.dataset && el.dataset.slot);
        const zone = (el && el.dataset && el.dataset.zone) || currentZone();
        if (Number.isFinite(slot)) {
          replaceTarget = { slot: slot, zone: zone };
        }
        const r = origMove.apply(this, arguments);
        if (replaceTarget) {
          toastMsg(L('选择新摆件后点击草坪，即可替换所选槽位的摆件', 'Pick a new decoration and tap the lawn to replace the decoration in that slot.'));
        }
        return r;
      };
      wrappedMove.__ggpWrapped = true;
      wrappedMove.__ggpOrig = origMove;
      BT.actions['move-decor-mode'] = wrappedMove;
      ok = true;
    }
    if (typeof BT.actions['close-tray'] === 'function' && !BT.actions['close-tray'].__ggpWrapped) {
      const origClose = BT.actions['close-tray'];
      const wrappedClose = function () {
        replaceTarget = null;
        return origClose.apply(this, arguments);
      };
      wrappedClose.__ggpWrapped = true;
      wrappedClose.__ggpOrig = origClose;
      BT.actions['close-tray'] = wrappedClose;
      ok = true;
    }
    return ok;
  }

  function ensureWrapped() {
    wrapPagesGarden();
    wrapSwitchZone();
    wrapPlantSeed();
    wrapOpenModal();
    wrapDecorApi();
    wrapDecorActions();
  }

  // ---------- Long-press 1s state ----------
  let lp = null;
  let suppressClickUntil = 0;
  let suppressDecorInfoUntil = 0;

  function clearLp() {
    if (lp && lp.timer) clearTimeout(lp.timer);
    lp = null;
  }

  function setupLongPress() {
    document.addEventListener('pointerdown', function (ev) {
      if (confirmCtx) return;
      if (ev.button !== undefined && ev.button !== 0) return;
      if (!ev.target || !ev.target.closest) return;
      if (ev.target.closest('.ggp-modal-root, [data-ga]')) return;
      const decoNode = ev.target.closest('.bt-deco-node');
      if (!decoNode || !decoNode.closest('#bt-stage')) return;
      clearLp();
      const slot = Number(decoNode.dataset.decoIdx);
      if (!Number.isFinite(slot)) return;
      const state = {
        pid: ev.pointerId,
        x: ev.clientX,
        y: ev.clientY,
        slot: slot,
        zone: decoNode.dataset.decoZone || currentZone(),
        decoKey: decoNode.dataset.decoKey || '',
        node: decoNode,
        fired: false,
        timer: null
      };
      state.timer = setTimeout(function () {
        if (lp !== state || state.fired) return;
        // If original handler already started dragging (>5px movement), don't trigger removal
        if (state.node.classList.contains('bt-deco-dragging')) {
          clearLp();
          return;
        }
        state.fired = true;
        state.timer = null;
        suppressClickUntil = Date.now() + 1200;
        suppressDecorInfoUntil = Date.now() + 1800;
        if (window.BT) window.BT._suppressStageClickUntil = Date.now() + 1200;
        state.node.classList.remove('bt-item-pressing');
        try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) { /* ignore */ }
        openRemoveConfirm({
          slot: state.slot,
          zone: state.zone,
          decoKey: state.decoKey,
          fallbackName: state.node.getAttribute('title') || undefined,
          node: state.node
        });
      }, 1000);
      lp = state;
    }, true);

    document.addEventListener('pointermove', function (ev) {
      if (!lp || lp.fired || ev.pointerId !== lp.pid) return;
      if (Math.hypot(ev.clientX - lp.x, ev.clientY - lp.y) > 8) clearLp();
    }, true);

    function releaseLp(ev) {
      if (!lp) return;
      if (ev && ev.pointerId !== undefined && ev.pointerId !== lp.pid) return;
      const fired = lp.fired;
      clearLp();
      if (fired) {
        const now = Date.now();
        suppressClickUntil = Math.max(suppressClickUntil, now + 700);
        suppressDecorInfoUntil = Math.max(suppressDecorInfoUntil, now + 1100);
        if (window.BT) window.BT._suppressStageClickUntil = Math.max(window.BT._suppressStageClickUntil || 0, now + 700);
      }
    }

    document.addEventListener('pointerup', releaseLp, true);
    document.addEventListener('pointercancel', releaseLp, true);
  }

  // ---------- Capture-phase click guards & fixes ----------
  function isLockedPlotNodeEl(node) {
    if (!node) return false;
    const idx = Number(node.dataset.plotIdx);
    if (getPlots().length) return isPlotLocked(idx);
    return node.dataset.ggpLocked === '1' || node.classList.contains('ggp-plot-locked');
  }

  function setupCaptureClick() {
    document.addEventListener('click', function (ev) {
      if (!ev.target || !ev.target.closest) return;
      if (ev.target.closest('.ggp-modal-root')) return; // our dialog handles its own clicks

      // 1) Suppress ghost click right after long-press removal dialog appears
      if (Date.now() < suppressClickUntil && ev.target.closest('#bt-stage')) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        return;
      }

      // 2) Confirm-before-remove on existing decorInfo modal's remove button
      const removeBtn = ev.target.closest('[data-ga="remove-decor"]');
      if (removeBtn) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        openRemoveConfirm({
          slot: Number(removeBtn.dataset.slot),
          zone: removeBtn.dataset.zone || currentZone()
        });
        return;
      }

      // 3) Locked zone switch tab / capsule button
      const zoneBtn = ev.target.closest('[data-ga="switch-zone"], [data-action="switch-zone"]');
      if (zoneBtn && zoneBtn.dataset.zone) {
        if (isZoneLocked(zoneBtn.dataset.zone)) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          if (window.BT) window.BT._suppressStageClickUntil = Date.now() + 300;
          toastMsg(zoneLockMessage(zoneBtn.dataset.zone), true);
          return;
        }
      }

      // 4) Locked plot click -> friendly lock toast, never open plant/pot modal
      const plotNode = ev.target.closest('.bt-plot-node');
      if (plotNode && isLockedPlotNodeEl(plotNode)) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        if (window.BT) window.BT._suppressStageClickUntil = Date.now() + 350;
        const plot = findPlot(Number(plotNode.dataset.plotIdx)) || { index: Number(plotNode.dataset.plotIdx), zone: plotNode.dataset.plotZone || currentZone() };
        toastMsg(plotLockMessage(plot), true);
        return;
      }

      // 5) Fix 换槽 & 满槽: handle decor placement clicks explicitly with correct slot
      const BT = window.BT;
      const decorKey = BT && BT.state && BT.state.decorKey;
      if (decorKey) {
        const stage = document.getElementById('bt-stage');
        if (stage && stage.contains(ev.target) && !ev.target.closest('[data-ga]') && !plotNode) {
          const decoNode = ev.target.closest('.bt-deco-node');
          const zone = currentZone();
          const inReplace = !!(replaceTarget && replaceTarget.zone === zone && Number.isFinite(replaceTarget.slot));
          // Normal mode: clicking an existing decoration still opens its info modal (non-destructive)
          if (!decoNode || inReplace) {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            BT._suppressStageClickUntil = Date.now() + 500;
            let slot;
            if (inReplace) {
              slot = Number(replaceTarget.slot);
            } else {
              slot = firstFreeSlot(zone);
            }
            if (slot < 0 || slot >= getMaxSlots()) {
              toastMsg(fullSlotsMsg(), true);
              return;
            }
            const norm = computeLawnNorm(ev, zone);
            placeDecorExplicit(slot, decorKey, zone, norm.nx, norm.ny);
            return;
          }
        }
      }

      // 6) Bare-lawn click while current zone is completely locked (e.g. zone became locked while open)
      if (!plotNode && !ev.target.closest('[data-ga]')) {
        const stage = document.getElementById('bt-stage');
        if (stage && stage.contains(ev.target)) {
          const zone = currentZone();
          if (isZoneLocked(zone)) {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            stage._ggpHandled = true;
            if (BT) BT._suppressStageClickUntil = Date.now() + 350;
            toastMsg(zoneLockMessage(zone), true);
          }
        }
      }
    }, true);

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && confirmCtx) {
        ev.stopPropagation();
        closeConfirm();
      }
    }, true);
  }

  // ---------- Boot ----------
  injectStyle();
  ensureWrapped();
  setupObserver();
  setupLongPress();
  setupCaptureClick();
  enhanceContainer(document);

  // Bounded retries in case scripts load slightly out of order; __ggpWrapped keeps it idempotent.
  setTimeout(ensureWrapped, 400);
  setTimeout(ensureWrapped, 1500);
  setTimeout(ensureWrapped, 4000);
})();
