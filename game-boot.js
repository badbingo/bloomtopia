// Bloomtopia Web — Render Overrides & Companion Onboarding Guide
(function () {
  // 1. Override legacy render functions before app.js init() async reload resolves
  window.render = function () { window.BT.renderAll(); };
  window.renderContent = function () { window.BT.renderContent(); };
  window.renderModals = function () { return ''; };

  const BT = window.BT;
  const t = BT.t;

  // Ensure #guide-root stays positioned above our content for cinematic/epilogue
  const gStyle = document.createElement('style');
  gStyle.textContent = `
    #guide-root { position: relative; z-index: 1650; pointer-events: none; }
    #guide-root > * { pointer-events: auto; }
    .bt-companion-guide {
      position: fixed; right: 22px; bottom: 24px; z-index: 1750;
      width: min(360px, calc(100vw - 28px));
      background: linear-gradient(165deg, rgba(24, 62, 46, 0.97), rgba(11, 31, 23, 0.98));
      border: 1.5px solid rgba(232, 199, 120, 0.65); border-radius: 22px;
      box-shadow: 0 22px 60px rgba(0, 0, 0, 0.6), 0 0 24px rgba(232, 199, 120, 0.14);
      padding: 16px 18px 16px; color: var(--bt-text);
      animation: btFadeIn .3s ease;
    }
    .bt-comp-head { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
    .bt-comp-avatar { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; border: 2px solid var(--bt-gold); flex-shrink: 0; box-shadow: 0 0 14px rgba(232,199,120,.35); }
    .bt-comp-step { font-size: 10.5px; color: var(--bt-gold); font-weight: 700; letter-spacing: 1.5px; }
    .bt-comp-title { font-family: var(--bt-serif); font-size: 16px; font-weight: 700; color: #fff1d0; margin-top: 2px; }
    .bt-comp-body { font-size: 13px; line-height: 1.7; color: #dcebe0; margin-bottom: 12px; }
    .bt-guide-glow { position: relative; }
    .bt-guide-ring {
      position: fixed; z-index: 1740; pointer-events: none;
      border: 2px solid #f7e3ac; border-radius: 16px;
      box-shadow: 0 0 0 4px rgba(247, 227, 172, 0.16), 0 0 26px rgba(247, 227, 172, 0.55);
      transition: all .3s ease;
    }
    @media (max-width: 860px) {
      .bt-companion-guide { left: 12px; right: 12px; bottom: 86px; width: auto; padding: 13px 15px; }
      .bt-comp-avatar { width: 42px; height: 42px; }
      .bt-comp-body { font-size: 12.5px; line-height: 1.6; margin-bottom: 9px; }
    }
  `;
  document.head.appendChild(gStyle);

  // 2. Companion Onboarding Guide (non-blocking, gentle, reactive to real game events)
  const GUIDE_KEY = () => 'bloom-web-companion-guide:' + (apiAdapter?.deviceId || 'anon');
  const escHtml = (s) => (BT.esc ? BT.esc(String(s ?? '')) : String(s ?? ''));
  async function loadShopItemsForGuide() {
    try {
      const res = await BT.api('GET', '/economy/shop');
      return (res && res.shop && res.shop.items) || (res && res.items) || [];
    } catch (e) {
      try { const r2 = await BT.api('GET', '/shop'); return (r2 && r2.items) || []; } catch (e2) { return []; }
    }
  }
  const Guide = (window.BTGuide = {
    active: false,
    step: 0,
    rafId: 0,
    syncTimer: 0,
    stepEnteredAt: 0,
    lastAutoPotOk: false,
    steps: [
      { id: 'welcome', icon: '🌱', title: '种下你的第一朵生命花', stepLabel: '0/3' },
      { id: 'pots', icon: '🪴', title: '第 1 步 · 打开花盆栏', stepLabel: '1/3' },
      { id: 'placePot', icon: '🖐️', title: '把花盆拖到草坪', stepLabel: '1/3' },
      { id: 'seeds', icon: '🌱', title: '第 2 步 · 打开种子袋', stepLabel: '2/3' },
      { id: 'plant', icon: '🖐️', title: '把种子拖进花盆', stepLabel: '2/3' },
      { id: 'water', icon: '💧', title: '第 3 步 · 拖浇水壶唤醒种子', stepLabel: '3/3' },
      { id: 'done', icon: '🌿', title: '小芽破土，开始生长啦！', stepLabel: '完成' },
    ],
    isDone() { try { return localStorage.getItem(GUIDE_KEY()) === '1'; } catch (e) { return true; } },
    markDone() { try { localStorage.setItem(GUIDE_KEY(), '1'); } catch (e) {} },
    allPlots() { try { if (typeof view !== 'undefined' && view) return view.garden?.plots || []; } catch (_) {} return []; },
    detailFor(id) {
      switch (id) {
        case 'welcome': return '跟着屏幕上的小手三步上手：拖花盆到草坪 → 拖种子进花盆 → 拖浇水壶浇透水激活生长。';
        case 'pots': return '点一下左下方发光的「花盆架」按钮，小圆盆/卡片就会从按钮身后冒出来。';
        case 'placePot': return '按住一只花盆卡片不松手，拖到草坪空位松手即可摆好（同款花盆可摆很多只，不扣数量）。';
        case 'seeds': return '花盆摆好啦！点一下发光的「种子袋」按钮，找到生命种子。';
        case 'plant': return '按住一颗种子小胶囊，拖到草坪上刚摆好的空花盆里松手。';
        case 'water': return '按住右侧「浇水壶」拖到花盆上方停住 1 秒喷水——浇透水种子才发芽！手指不松开移到下一盆可连续浇，抬手即停。';
        case 'done': return '种子已喝饱水破土而出，约 5 分钟就会盛开，成熟时点击花朵即可收获。施肥不用急：以后想加速或提品质，随时点开那盆花施肥即可。';
        default: return '';
      }
    },
    start(manual, force) {
      if (!force && !manual && this.active) return;
      try { BloomGuides.clearOverlay?.(); } catch (_) {}
      if (location.hash && location.hash.indexOf('#garden') !== 0) {
        // 不在花园页时先切到花园页再启动
        if (window.BT && BT.navigate) BT.navigate('garden');
      }
      this.active = true;
      this.step = 0;
      this.stepEnteredAt = Date.now();
      this.render();
      this.startLoop();
    },
    setStep(n) {
      const idx = Math.max(0, Math.min(this.steps.length - 1, n));
      if (idx === this.step && this.active) { this.render(); return; }
      this.cleanupTransientClasses();
      this.step = idx;
      this.stepEnteredAt = Date.now();
      const phaseMap = { pots: 'pots', placePot: 'pots', seeds: 'seeds', plant: 'seeds', water: 'water', done: 'done' };
      this.render();
    },
    go(i) { this.setStep(i); },
    closeGuide() { this.active = false; this.cleanupDom(); },
    onTabChange() { if (this.active && typeof activeTab !== 'undefined' && activeTab !== 'garden') this.finish(); },
    next() {
      if (this.step === 0) { this.setStep(1); return; }
      if (this.step >= this.steps.length - 1) { this.finish(); return; }
      this.setStep(this.step + 1);
    },
    skip() { this.markDone(); this.active = false; this.cleanupDom(); },
    finish() {
      this.active = false;
      this.markDone();
      this.cleanupDom();
    },
    cleanupTransientClasses() {
      document.querySelectorAll('.bt-tool-fab.guide-glow').forEach((b) => b.classList.remove('guide-glow'));
    },
    cleanupDom() {
      cancelAnimationFrame(this.rafId);
      clearInterval(this.syncTimer);
      this.rafId = 0;
      this.syncTimer = 0;
      this.cleanupTransientClasses();
      const root = document.getElementById('bt-guide-root');
      if (root) root.innerHTML = '';
      const m = document.getElementById('bt-guide-motion');
      if (m) m.remove();
    },
    notify(type) {
      if (!this.active) return;
      const id = this.steps[this.step].id;
      if (id === 'placePot' && type === 'potPlaced') {
        this.lastAutoPotOk = true;
        setTimeout(() => { if (this.active && this.steps[this.step].id === 'placePot') this.setStep(3); }, 350);
      } else if (id === 'plant' && type === 'planted') {
        setTimeout(() => { if (this.active && this.steps[this.step].id === 'plant') this.setStep(5); }, 350);
      } else if (id === 'water' && type === 'water') {
        setTimeout(() => { if (this.active && this.steps[this.step].id === 'water') this.setStep(6); }, 450);
      }
    },
    handSvg() {
      return `<svg viewBox="0 0 48 58" width="46" height="56" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="btgSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3da"/><stop offset="1" stop-color="#f4c993"/></linearGradient></defs>
        <rect x="15.5" y="45" width="26" height="11.5" rx="3" fill="#174f39" stroke="#f2d482" stroke-width="1.5"/>
        <path d="M17 32 L17 10 C17 5.5 19.5 3.5 23 3.5 C26.5 3.5 29 5.5 29 10 L29 22 C31 19.5 33.5 19 35 20 C36.2 20.6 37.2 22 37.5 24 C39 22.5 41 22.4 42.5 23.5 C43.8 24.8 44 26.5 44 28.5 C45.5 28.6 47.4 28.8 48 30.5 C48.6 32.5 48.2 37 46.5 39.5 C44 44.5 40.5 49 40.5 49 L15 49 C12.5 45.5 11 42.5 10.5 39 C9 34.5 5.5 33.5 3.5 31.5 C2 29.8 1.2 27.5 2.2 26 C3.2 24.6 6 24 8.5 24.5 L17 32 Z" fill="url(#btgSkin)" stroke="#5c381f" stroke-width="1.8" stroke-linejoin="round"/>
      </svg>`;
    },
    async openPots() {
      BT.state.decorKey = null;
      BT.state.tray = 'pots';
      BT.renderContent();
      this.setStep(2);
    },
    async openSeeds() {
      BT.state.decorKey = null;
      BT.state.tray = 'seeds';
      BT.renderContent();
      if (!document.querySelector('.bt-tray [data-drag-seed]') && BT.state.seedBagTab !== 'species') {
        BT.state.seedBagTab = 'species';
        BT.renderContent();
      }
      window.scrollTo(0, 0);
      this.setStep(4);
    },
    async autoPlacePot() {
      let key = BT.state.selectedPotKey || 'pot_clay_basic';
      if (!BT.potUnlocked(key)) key = (BT.POTS || []).map((p) => p.key).find((k) => BT.potUnlocked(k)) || 'pot_clay_basic';
      const ok = await BT.placePotAt(0.45, 0.5, key);
      if (ok) {
        BT.state.selectedPlotIndex = null;
        window.selectedPlotIndex = null;
        BT.renderContent();
        window.scrollTo(0, 0);
        this.lastAutoPotOk = true;
        setTimeout(() => { if (this.active && this.steps[this.step].id === 'placePot') this.setStep(3); }, 500);
      }
    },
    async autoWater() {
      const tp = this.targetPotPoint();
      const idx = tp.plot ? tp.plot.index : (BT.state.selectedPlotIndex !== null ? BT.state.selectedPlotIndex : null);
      if (idx === null || idx === undefined) { toast('请先把种子种进花盆并点击它', true); return; }
      const r = await BT.carePlot(idx, 'water');
      if (r) this.setStep(6);
    },
    async autoPlant() {
      const plots = (this.allPlots()).filter((p) => (p.zone || 'main') === 'main');
      const pot = plots.find((p) => !p.job && p.placedPotKey);
      if (!pot) { toast('请先把花盆拖到草坪上', true); return; }
      const r = await BT.act(async () => {
        let bag = (await BT.api('GET', '/breeding'))?.seeds || [];
        let cand = bag.find((s) => !s.consumedAt);
        if (!cand) {
          const items = (await loadShopItemsForGuide()).filter((it) => it.itemType === 'SEED' && it.unlocked !== false && (it.currency === 'coins' || !it.currency || !it.stardustPrice));
          items.sort((a, z) => Number(a.price || 0) - Number(z.price || 0));
          const pick = items[0];
          if (!pick) throw new Error('请先去种子铺购买一颗种子');
          await BT.api('POST', '/economy/shop/' + encodeURIComponent(pick.key) + '/buy', { quantity: 1 });
          bag = (await BT.api('GET', '/breeding'))?.seeds || [];
          cand = bag.find((s) => !s.consumedAt);
        }
        if (!cand) throw new Error('没有可用种子');
        return await BT.api('POST', `/garden/plots/${pot.index}/plant`, { seedId: cand.id });
      }, () => t('已播下种子，浇点水唤醒它吧'), {
        after: async () => {
          BT.state.armedSeed = null;
          if (window.BTGuide) BTGuide.notify('planted');
        },
      });
      if (r) {
        BT.state.selectedPlotIndex = null;
        window.selectedPlotIndex = null;
        BT.renderContent();
        window.scrollTo(0, 0);
        this.setStep(5);
      }
    },
    targetPotPoint() {
      const plots = (this.allPlots()).filter((p) => (p.zone || 'main') === (BT.state.zone || 'main'));
      const dormant = plots.find((p) => p.job && p.job.waterActivated === false);
      const jobPlot = dormant || plots.find((p) => p.job);
      if (jobPlot && BT.plotScreenPoint) return { pt: BT.plotScreenPoint(jobPlot.index), plot: jobPlot };
      const emptyPot = plots.find((p) => !p.job && p.placedPotKey);
      if (emptyPot && BT.plotScreenPoint) return { pt: BT.plotScreenPoint(emptyPot.index), plot: emptyPot };
      if (BT.lawnScreenPoint) return { pt: BT.lawnScreenPoint(0.46, 0.58), plot: null };
      return { pt: { x: innerWidth * 0.45, y: innerHeight * 0.42 }, plot: null };
    },
    rectCenter(r) { return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; },
    rectOf(sel) {
      const el = document.querySelector(sel);
      return el ? el.getBoundingClientRect() : null;
    },
    computeDemo(u) {
      const id = this.steps[this.step].id;
      const W = innerWidth, H = innerHeight;
      if (id === 'pots' || id === 'seeds') {
        const r = this.rectOf(id === 'pots' ? '[data-guide-id="dock-pots"]' : '[data-guide-id="dock-seeds"]');
        const c = this.rectCenter(r) || { x: W * 0.25, y: H * 0.7 };
        const press = u >= 0.18 && u <= 0.62;
        const op = u < 0.08 ? u / 0.08 : u > 0.9 ? (1 - u) / 0.1 : 1;
        return { kind: 'tap', pos: { x: c.x, y: c.y + (press ? 3 : 0) }, scale: press ? 0.94 : 1, op, press, ring: Math.max(0, Math.min(1, (u - 0.2) / 0.5)) };
      }
      if (id === 'placePot') {
        const card = document.querySelector('.bt-tray [data-drag-pot]:not(.locked)');
        const start = card ? this.rectCenter(card.getBoundingClientRect()) : (this.rectCenter(this.rectOf('[data-guide-id="dock-pots"]')) || { x: 120, y: H * 0.6 });
        let lawn = (BT.lawnScreenPoint && BT.lawnScreenPoint(0.48, 0.5)) || { x: W * 0.45, y: H * 0.45 };
        const layerEl = document.querySelector('.bt-tray-anchor-layer');
        if (layerEl) {
          const topY = layerEl.getBoundingClientRect().top;
          if (lawn.y > topY - 32) lawn.y = Math.max(H * 0.24, topY - 32);
        }
        return this.dragLayout(u, start, lawn, 'pot', 2.8);
      }
      if (id === 'plant') {
        const chip = document.querySelector('.bt-tray [data-drag-seed]');
        const start = chip ? this.rectCenter(chip.getBoundingClientRect()) : (this.rectCenter(this.rectOf('[data-guide-id="dock-seeds"]')) || { x: W * 0.6, y: H * 0.7 });
        const plots = (this.allPlots()).filter((p) => (p.zone || 'main') === 'main' && !p.job && p.placedPotKey);
        const pot = plots[0];
        const end = pot && BT.plotScreenPoint ? BT.plotScreenPoint(pot.index) : ((BT.lawnScreenPoint && BT.lawnScreenPoint(0.5, 0.62)) || { x: W * 0.5, y: H * 0.5 });
        return this.dragLayout(u, start, end, 'seed', 2.8);
      }
      // water
      const start = this.rectCenter(this.rectOf('#bt-watering-can-btn')) || { x: W * 0.88, y: H * 0.4 };
      const tp = this.targetPotPoint();
      const size = (BT.wcSize && BT.wcSize()) || { w: 170, h: 122 };
      const off = (BT.wcOffsets && BT.wcOffsets(size, true)) || { lx: -140, ly: 110 };
      let end = { x: tp.pt.x - off.lx, y: tp.pt.y - off.ly };
      end.x = Math.max(110, Math.min(W - 56, end.x));
      end.y = Math.max(215, Math.min(H - 180, end.y));
      const c1 = { x: start.x + (end.x - start.x) * 0.25, y: start.y + (end.y - start.y) * 0.12 - 34 };
      const c2 = { x: start.x + (end.x - start.x) * 0.78, y: end.y - (end.y - start.y) * 0.22 - 20 };
      let pos = start, op = 1;
      if (u < 0.14) pos = start;
      else if (u < 0.46) pos = this.bezier(start, c1, c2, end, this.ease((u - 0.14) / 0.32));
      else if (u < 0.86) pos = end;
      else { const k = (u - 0.86) / 0.14; pos = { x: end.x + k * 18, y: end.y + k * 24 }; op = Math.max(0, 1 - k * 1.5); }
      return { kind: 'water', pos, start, end, potPt: tp.pt, potPlot: tp.plot, size, op, pouring: u >= 0.46 && u < 0.86, pourP: Math.max(0, Math.min(1, (u - 0.46) / 0.40)) };
    },
    dragLayout(u, start, end, kind, dur) {
      const c1 = { x: start.x + (end.x - start.x) * 0.25, y: start.y + (end.y - start.y) * 0.12 - 34 };
      const c2 = { x: start.x + (end.x - start.x) * 0.78, y: end.y - (end.y - start.y) * 0.22 - 20 };
      let pos = start, scale = 1, op = 1, payloadOp = 1, hidePayload = false;
      if (u < 0.14) { scale = 0.86 + 0.14 * (u / 0.14); }
      else if (u < 0.52) { pos = this.bezier(start, c1, c2, end, this.ease((u - 0.14) / 0.38)); }
      else if (u < 0.70) {
        const k = (u - 0.52) / 0.18;
        pos = { x: end.x + k * 14, y: end.y - k * 22 };
        hidePayload = k > 0.32; payloadOp = 1 - Math.min(1, k * 1.6);
      } else {
        const k = (u - 0.70) / 0.30;
        pos = { x: end.x + 14 + k * 16, y: end.y - 22 - k * 18 };
        op = Math.max(0, 1 - k * 1.4); payloadOp = 0; hidePayload = true;
      }
      return { kind, pos, start, end, scale, op, payloadOp, hidePayload, ring: Math.max(0, Math.min(1, (u - 0.52) / 0.24)) };
    },
    bezier(p0, c1, c2, p1, t) {
      const s = 1 - t;
      return { x: s*s*s*p0.x + 3*s*s*t*c1.x + 3*s*t*t*c2.x + t*t*t*p1.x, y: s*s*s*p0.y + 3*s*s*t*c1.y + 3*s*t*t*c2.y + t*t*t*p1.y };
    },
    ease(x) { const v = Math.max(0, Math.min(1, x)); return v < 0.5 ? 2*v*v : 1 - Math.pow(-2*v + 2, 2) / 2; },

    render() {
      if (!this.active) { this.cleanupDom(); return; }
      const guideRoot = document.getElementById('guide-root');
      if (guideRoot && guideRoot.innerHTML.trim() && !guideRoot.querySelector('.guide-pill')) {
        const r = document.getElementById('bt-guide-root');
        if (r) r.innerHTML = '';
        const m = document.getElementById('bt-guide-motion');
        if (m) m.remove();
        return;
      }
      const s = this.steps[this.step];
      let root = document.getElementById('bt-guide-root');
      if (!root) { root = document.createElement('div'); root.id = 'bt-guide-root'; document.body.appendChild(root); }
      let motion = document.getElementById('bt-guide-motion');
      if (!motion) {
        motion = document.createElement('div');
        motion.id = 'bt-guide-motion';
        motion.innerHTML = `
          <svg class="btg-svg" id="btg-svg">
            <path id="btg-trail-bg" fill="none" stroke="rgba(8,36,24,.62)" stroke-width="8" stroke-linecap="round" stroke-dasharray="10 7"/>
            <path id="btg-trail" fill="none" stroke="#ffe287" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 7"/>
            <g id="btg-stream"></g>
            <circle id="btg-tap-ripple" fill="none" stroke="#ffe287" stroke-width="3" opacity="0"/>
          </svg>
          <div class="btg-ring" id="btg-ring-main" style="display:none"></div>
          <div class="btg-ring pot-ring" id="btg-ring-sub" style="display:none"></div>
          <div class="btg-lawn-target" id="btg-lawn-target" style="display:none"></div>
          <div class="btg-payload" id="btg-payload" style="display:none"></div>
          <div class="btg-hand" id="btg-hand">${this.handSvg()}</div>
          `;
        document.body.appendChild(motion);
      }

      let btnHtml = '';
      let ghostBtn = '';
      if (s.id === 'welcome') {
        btnHtml = `<button type="button" class="btg-btn" data-btg-act="next">开始种花 →</button>`;
      } else if (s.id === 'pots') {
        btnHtml = `<button type="button" class="btg-btn" data-btg-act="open-pots">打开花盆栏</button>`;
      } else if (s.id === 'placePot') {
        btnHtml = `<button type="button" class="btg-btn" data-btg-act="auto-pot">帮我摆好花盆</button>`;
      } else if (s.id === 'seeds') {
        btnHtml = `<button type="button" class="btg-btn" data-btg-act="open-seeds">打开种子袋</button>`;
      } else if (s.id === 'plant') {
        btnHtml = `<button type="button" class="btg-btn" data-btg-act="auto-plant">自动种下种子</button>`;
      } else if (s.id === 'water') {
        btnHtml = `<button type="button" class="btg-btn" data-btg-act="auto-water">一键浇这盆</button>`;
      } else if (s.id === 'done') {
        btnHtml = `<button type="button" class="btg-btn" data-btg-act="finish">开始自由花园时光</button>`;
      }
      if (s.id !== 'welcome' && s.id !== 'done') ghostBtn = `<button type="button" class="btg-btn ghost" data-btg-act="next">下一步 ›</button>`;

      let stepNum = 0;
      if (s.id === 'pots' || s.id === 'placePot') stepNum = 1;
      else if (s.id === 'seeds' || s.id === 'plant') stepNum = 2;
      else if (s.id === 'water' || s.id === 'done') stepNum = 3;

      const trio = s.id === 'welcome' ? `<div class="btg-anim-trio">
        <div class="chip"><img src="${BT.potImg('pot_clay_basic')}" alt=""/></div><span class="arr">→</span>
        <div class="chip">${BT.avatar('stardust_pea', { size: 34 })}</div><span class="arr">→</span>
        <div class="chip"><img src="./assets/ui/watering-can.png" alt=""/></div>
      </div>` : '';

      root.innerHTML = `<div class="btg-card" id="btg-card">
        <div class="btg-card-head">
          <div class="btg-icon-circle">${s.icon}</div>
          <div>
            <div class="btg-title">${escHtml(s.title)}</div>
            <div class="btg-dots">${[1, 2, 3].map((k) => `<span class="${k <= stepNum ? (k === stepNum ? 'cur' : 'on') : ''}"></span>`).join('')}</div>
          </div>
          <span class="btg-step-pill">${escHtml(s.stepLabel)}</span>
        </div>
        ${trio}
        <p class="btg-detail">${escHtml(this.detailFor(s.id))}</p>
        <div class="btg-foot">
          <button type="button" class="btg-btn skip" data-btg-act="skip">跳过引导</button>
          <span style="flex:1"></span>
          ${ghostBtn}
          ${btnHtml}
        </div>
      </div>`;

      // 预置拖拽物品幻影内容（位置由 rAF 每帧刷新）
      const payload = document.getElementById('btg-payload');
      if (payload) {
        if (s.id === 'placePot') {
          let key = BT.state.selectedPotKey || 'pot_clay_basic';
          payload.innerHTML = `<div class="btg-badge"><img src="${BT.potImg(key)}" alt=""/></div>`;
        } else if (s.id === 'plant') {
          const plots = (this.allPlots()).filter((p) => (p.zone || 'main') === 'main' && !p.job && p.placedPotKey);
          payload.innerHTML = `<div class="btg-badge">${BT.avatar('stardust_pea', { size: 42 })}</div>`;
        } else if (s.id === 'water') {
          const size = (BT.wcSize && BT.wcSize()) || { w: 170, h: 122 };
          payload.style.width = size.w + 'px';
          payload.style.height = size.h + 'px';
          payload.innerHTML = `<img src="./assets/ui/watering-can.png" alt="" style="width:100%;height:100%;object-fit:contain"/>`;
        } else {
          payload.innerHTML = '';
        }
      }
      this.startLoop();
    },

    startLoop() {
      cancelAnimationFrame(this.rafId);
      clearInterval(this.syncTimer);
      const tick = (ts) => {
        if (!this.active) return;
        this.updateMotion(ts);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
      this.syncTimer = setInterval(() => {
        if (!this.active) return;
        // 用户自己点击了底栏按钮打开子目录时自动推进对应步骤
        const id = this.steps[this.step].id;
        if (id === 'pots' && BT.state.tray === 'pots') this.setStep(2);
        else if (id === 'seeds' && BT.state.tray === 'seeds') this.setStep(4);
        else this.updateRingsOnly();
      }, 350);
    },

    updateRingsOnly() {
      if (!this.active) return;
      this.placeRing('btg-ring-main', this.primaryAnchorRect());
      this.placeRing('btg-ring-sub', this.secondaryAnchorRect(), true);
      this.placeCardSmart();
    },

    primaryAnchorRect() {
      const id = this.steps[this.step].id;
      if (id === 'pots') return this.rectOf('[data-guide-id="dock-pots"]');
      if (id === 'seeds') return this.rectOf('[data-guide-id="dock-seeds"]');
      if (id === 'placePot') return this.rectOf('.bt-tray [data-drag-pot]:not(.locked)') || this.rectOf('[data-guide-id="dock-pots"]');
      if (id === 'plant') return this.rectOf('.bt-tray [data-drag-seed]') || this.rectOf('[data-guide-id="dock-seeds"]');
      if (id === 'water') return this.rectOf('#bt-watering-can-btn');
      return null;
    },
    secondaryAnchorRect() {
      const id = this.steps[this.step].id;
      if (id === 'plant') {
        const plots = (this.allPlots()).filter((p) => (p.zone || 'main') === 'main' && !p.job && p.placedPotKey);
        if (plots[0] && BT.plotScreenPoint) {
          const sp = BT.plotScreenPoint(plots[0].index);
          if (sp) return { left: sp.x - 38, top: sp.y - 34, width: 76, height: 68, right: sp.x + 38, bottom: sp.y + 34 };
        }
      }
      if (id === 'water') {
        const tp = this.targetPotPoint();
        if (tp.pt) return { left: tp.pt.x - 40, top: tp.pt.y - 34, width: 80, height: 68, right: tp.pt.x + 40, bottom: tp.pt.y + 34 };
      }
      return null;
    },
    placeRing(id, r, potRing) {
      const el = document.getElementById(id);
      if (!el) return;
      if (!r || r.width <= 0) { el.style.display = 'none'; return; }
      el.style.display = 'block';
      el.style.left = (r.left - 7) + 'px';
      el.style.top = (r.top - 7) + 'px';
      el.style.width = (r.width + 14) + 'px';
      el.style.height = (r.height + 14) + 'px';
    },
    placeCardSmart() {
      const card = document.getElementById('btg-card');
      if (!card) return;
      const anchor = this.primaryAnchorRect();
      const cw = Math.min(356, innerWidth - 24);
      const ch = card.offsetHeight || 175;
      let left, top;
      if (innerWidth > 720) {
        left = innerWidth - cw - 20; top = innerHeight - ch - 22;
      } else {
        left = 12; top = innerHeight - ch - 92;
      }
      if (anchor && anchor.width > 0) {
        const overlap = !(left + cw < anchor.left - 12 || left > anchor.right + 12 || top + ch < anchor.top - 12 || top > anchor.bottom + 12);
        if (overlap) {
          top = anchor.top - ch - 14;
          if (top < 60) top = Math.min(innerHeight - ch - 76, anchor.bottom + 14);
          left = Math.max(12, Math.min(innerWidth - cw - 12, anchor.left + anchor.width / 2 - cw / 2));
        }
      }
      card.style.left = Math.round(left) + 'px';
      card.style.top = Math.round(top) + 'px';
      card.style.right = 'auto';
      card.style.bottom = 'auto';
    },

    updateMotion(ts) {
      const s = this.steps[this.step];
      const hand = document.getElementById('btg-hand');
      const payload = document.getElementById('btg-payload');
      const trail = document.getElementById('btg-trail');
      const trailBg = document.getElementById('btg-trail-bg');
      const stream = document.getElementById('btg-stream');
      const tapRipple = document.getElementById('btg-tap-ripple');
      const lawnT = document.getElementById('btg-lawn-target');
      if (!hand || !payload) return;

      this.updateRingsOnly();

      const cycle = s.id === 'water' ? 3.8 : 2.8;
      const u = (ts / 1000 % cycle) / cycle;
      const hideDemo = !!(window.BTWaterTool && window.BTWaterTool.active);

      if (s.id === 'welcome' || s.id === 'done' || hideDemo) {
        hand.style.opacity = '0';
        payload.style.display = 'none';
        if (trail) { trail.style.opacity = '0'; trailBg.style.opacity = '0'; }
        if (stream) stream.innerHTML = '';
        if (tapRipple) tapRipple.setAttribute('opacity', '0');
        if (lawnT) lawnT.style.display = 'none';
        return;
      }

      const L = this.computeDemo(u);
      const wcFab = document.getElementById('bt-watering-can-btn');
      if (wcFab) wcFab.classList.toggle('guide-glow', s.id === 'water');

      if (L.kind === 'tap') {
        hand.style.opacity = String(L.op);
        hand.style.transform = `translate(${(L.pos.x - 22).toFixed(1)}px, ${(L.pos.y - 4).toFixed(1)}px) scale(${L.scale})`;
        payload.style.display = 'none';
        trail.style.opacity = '0'; trailBg.style.opacity = '0';
        stream.innerHTML = '';
        lawnT.style.display = 'none';
        tapRipple.setAttribute('cx', L.pos.x);
        tapRipple.setAttribute('cy', L.pos.y);
        tapRipple.setAttribute('r', String(18 + L.ring * 36));
        tapRipple.setAttribute('opacity', String(Math.max(0, 0.95 - L.ring)));
        return;
      }

      if (tapRipple) tapRipple.setAttribute('opacity', '0');
      const isWater = L.kind === 'water';
      const c1 = { x: L.start.x + (L.end.x - L.start.x) * 0.25, y: L.start.y + (L.end.y - L.start.y) * 0.12 - 34 };
      const c2 = { x: L.start.x + (L.end.x - L.start.x) * 0.78, y: L.end.y - (L.end.y - L.start.y) * 0.22 - 20 };
      const dAttr = `M ${L.start.x} ${L.start.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${L.end.x} ${L.end.y}`;
      trail.setAttribute('d', dAttr); trailBg.setAttribute('d', dAttr);
      trail.style.opacity = String(L.op || 1); trailBg.style.opacity = String(L.op || 1);
      const dashOff = String(-(ts / 28) % 17);
      trail.setAttribute('stroke-dashoffset', dashOff); trailBg.setAttribute('stroke-dashoffset', dashOff);

      if (isWater) {
        lawnT.style.display = 'none';
        const pot = L.potPt;
        // 青色目标圈进度由 pot ring 显示，附环形进度
        stream.innerHTML = L.pouring ? (() => {
          const off = BT.wcOffsets(L.size, true);
          const nxp = L.pos.x + off.nox, nyp = L.pos.y + off.noy;
          const mx = (nxp + pot.x) / 2 - 10, my = Math.min(nyp, pot.y) - 6;
          const prog = Math.round(L.pourP * 360);
          const R = 40;
          const ex = pot.x + Math.sin(prog * Math.PI / 180) * R;
          const ey = pot.y - Math.cos(prog * Math.PI / 180) * R;
          const arc = L.pourP > 0.02 ? `<path d="M ${pot.x} ${pot.y - R} A ${R} ${R} 0 ${prog > 180 ? 1 : 0} 1 ${ex} ${ey}" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>` : '';
          return `
            <path d="M ${nxp} ${nyp} Q ${mx - 6} ${my} ${pot.x - 6} ${pot.y}" fill="none" stroke="#7fe3ff" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="8 5" stroke-dashoffset="${-(ts / 20) % 13}"/>
            <path d="M ${nxp} ${nyp} Q ${mx} ${my} ${pot.x} ${pot.y}" fill="none" stroke="#eaffff" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="6 7" stroke-dashoffset="${-(ts / 16) % 13}"/>
            <path d="M ${nxp} ${nyp} Q ${mx + 6} ${my} ${pot.x + 6} ${pot.y}" fill="none" stroke="#9beeff" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 8" stroke-dashoffset="${-(ts / 24) % 14}"/>
            <circle cx="${pot.x}" cy="${pot.y}" r="13" fill="rgba(130,232,255,.3)"/>
            <ellipse cx="${pot.x}" cy="${pot.y}" rx="36" ry="28" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="4"/>
            ${arc}
            <g transform="translate(${pot.x}, ${pot.y - 56})"><rect x="-34" y="-11" width="68" height="22" rx="11" fill="rgba(8,52,72,.88)"/><text x="0" y="4" text-anchor="middle" fill="#e6fbff" font-size="11" font-weight="700">浇水中…</text></g>`;
        })() : '';
        // 浇水壶幻影定位（手柄中心跟随 finger）
        const offNow = BT.wcOffsets(L.size, !!L.pouring);
        payload.style.display = 'flex';
        payload.style.opacity = String(L.op);
        payload.style.width = L.size.w + 'px';
        payload.style.height = L.size.h + 'px';
        payload.style.transform = `translate(${(L.pos.x + offNow.icx - L.size.w / 2).toFixed(1)}px, ${(L.pos.y + offNow.icy - L.size.h / 2).toFixed(1)}px)`;
        const img = payload.querySelector('img');
        if (img) img.style.transform = `rotate(${offNow.angle}deg)`;
      } else {
        stream.innerHTML = '';
        // 目标圈
        if (s.id === 'placePot') {
          lawnT.style.display = 'block';
          lawnT.style.left = L.end.x + 'px';
          lawnT.style.top = L.end.y + 'px';
        } else {
          lawnT.style.display = 'none';
        }
        const payloadOffsetY = s.id === 'placePot' ? -34 : -32;
        payload.style.display = L.hidePayload ? 'none' : 'flex';
        payload.style.width = '58px'; payload.style.height = '58px';
        payload.style.opacity = String(L.payloadOp);
        payload.style.transform = `translate(${(L.pos.x - 14 - 29).toFixed(1)}px, ${(L.pos.y + payloadOffsetY - 29).toFixed(1)}px)`;
      }

      hand.style.opacity = String(L.op);
      hand.style.transform = `translate(${(L.pos.x - 22).toFixed(1)}px, ${(L.pos.y - 4).toFixed(1)}px) scale(${L.scale || 1})`;
    },
  });


  BT.closeGuide = function () { Guide.closeGuide(); };
  BT.actions['guide-next'] = () => Guide.next();
  BT.actions['guide-skip'] = () => Guide.skip();

  // Auto-start guide only after prologue finished/skipped & epilogue closed, gentle timing
  let autoTries = 0;
  const autoTimer = setInterval(() => {
    autoTries++;
    if (autoTries > 60 || Guide.active || Guide.isDone()) { clearInterval(autoTimer); return; }
    try {
      if (typeof view === 'undefined' || !view) return;
      if (typeof activeTab !== 'undefined' && activeTab !== 'garden') return;
      const sKey = 'bloomtopia-garden-story-v2:api:' + (apiAdapter?.deviceId || '');
      const st = JSON.parse(localStorage.getItem(sKey) || 'null');
      const guideRoot = document.getElementById('guide-root');
      const prologueBusy = guideRoot && guideRoot.innerHTML.trim().length > 10;
      const nonIntro = st && st.phase !== 'intro';
      if (!prologueBusy && st && nonIntro) {
        // If a flower job was created during cinematic, show a light welcome tip instead of full pot walkthrough
        if ((view.garden?.plots || []).some((p) => p.job)) {
          Guide.markDone();
          clearInterval(autoTimer);
          return;
        }
        Guide.start(false);
        clearInterval(autoTimer);
      }
    } catch (e) { /* ignore */ }
  }, 2200);

  // Make stage position placement trigger guide notify
  const origPlacePotAt = BT.placePotAt;
  BT.placePotAt = async function (nx, ny, potKey, opts) {
    const r = await origPlacePotAt(nx, ny, potKey, opts);
    if (r) Guide.notify('potPlaced');
    return r;
  };

  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest && ev.target.closest('[data-btg-act]');
    if (!btn || !Guide.active) return;
    const act = btn.dataset.btgAct;
    ev.preventDefault();
    if (act === 'next') Guide.next();
    else if (act === 'skip') Guide.skip();
    else if (act === 'open-pots') Guide.openPots();
    else if (act === 'open-seeds') Guide.openSeeds();
    else if (act === 'auto-pot') Guide.autoPlacePot();
    else if (act === 'auto-plant') Guide.autoPlant();
    else if (act === 'auto-water') Guide.autoWater();
    else if (act === 'finish') Guide.finish();
  });

  // URL 调试/演示参数：?btGuide=water / placePot / plant 及 ?openTray=pots
  (function () {
    try {
      const qs = new URLSearchParams(location.search);
      const gKey = qs.get('btGuide');
      const openTray = qs.get('openTray');
      if (!gKey && !openTray) return;
      const map = { welcome: 0, pots: 1, placePot: 2, seeds: 3, plant: 4, water: 5, done: 6 };
      let tries = 0;
      const timer = setInterval(() => {
        tries++;
        if (tries > 60) { clearInterval(timer); return; }
        const stage = document.getElementById('bt-stage');
        if (!stage || !window.BTGuide) return;
        clearInterval(timer);
        if (openTray === 'pots' || openTray === 'seeds' || openTray === 'decor') {
          BT.state.tray = openTray;
          BT.state.decorKey = null;
          BT.renderContent();
        }
        if (gKey) {
          setTimeout(() => {
            window.BTGuide.start(true, true);
            const idx = map[gKey] !== undefined ? map[gKey] : (parseInt(gKey, 10) || 0);
            window.BTGuide.setStep(idx);
          }, 700);
        }
      }, 300);
    } catch (_) {}
  })();
})();
