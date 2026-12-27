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
  const Guide = (window.BTGuide = {
    active: false,
    step: 0,
    steps: [
      { key: 'welcome', title: '欢迎来到你的花屿花园', body: '我是晚星。在这里种花有个小秘诀：先放一个花盆，再放进一颗种子。来，我陪你一起把第一盆花种好吧！', btn: '开始种花', target: null },
      { key: 'pots', title: '第 1 步 · 打开花盆架', body: '点击这里打开「花盆架」，挑一只你最喜欢的花盆。', btn: '打开花盆架', target: '[data-guide-id="dock-pots"]', action: 'open-pots' },
      { key: 'placePot', title: '第 2 步 · 摆放到草坪', body: '点击一只花盆选中它，然后点击草坪上的虚线空位（或直接把花盆拖到草坪上）。', btn: '已放好花盆', target: '#bt-stage' },
      { key: 'seeds', title: '第 3 步 · 打开种子袋', body: '空花盆放好啦！现在点开「种子袋」，给花盆选一颗种子吧。', btn: '打开种子袋', target: '[data-guide-id="dock-seeds"]', action: 'open-seeds' },
      { key: 'plant', title: '第 4 步 · 把种子放进花盆', body: '在种子袋里点选一颗种子，然后点击草坪上的空花盆（也可以直接把种子拖到花盆上）。', btn: '种下它', target: '[data-guide-id="seed-bag"]' },
      { key: 'water', title: '第 5 步 · 给种子浇水', body: '小种子刚安家，快给它浇一次水吧！选中花盆后，在右侧照料面板或点击下面按钮浇水。', btn: '去浇水', target: '[data-guide-id="care-water"]', action: 'water-selected' },
      { key: 'done', title: '太棒了，第一盆花已经种下！', body: '倒计时结束后花盆上方会亮起金色「可收获」徽章。你还可以去「任务」领每日宝箱、去「实验室」杂交新品种，随时回来我都会在。', btn: '开始自由花园时光', target: null },
    ],

    isDone() { try { return localStorage.getItem(GUIDE_KEY()) === '1'; } catch (e) { return true; } },
    markDone() { try { localStorage.setItem(GUIDE_KEY(), '1'); } catch (e) {} },

    start(manual) {
      if (manual) { this.active = true; this.step = 0; }
      else { this.active = true; this.step = 0; }
      this.render();
    },

    closeGuide() {
      this.active = false;
      this.render();
    },

    finish() {
      this.active = false;
      this.markDone();
      this.render();
      toast(t('花匠引导完成！祝你在花屿种出满园繁花 🌸'));
    },

    skip() {
      this.active = false;
      this.markDone();
      this.render();
    },

    notify(evt) {
      if (!this.active) return;
      const s = this.steps[this.step];
      if (!s) return;
      if (this.step === 1 && (evt === 'tray:pots' || evt === 'open-pots')) this.go(this.step + 1);
      else if (this.step === 2 && (evt === 'potPlaced' || evt === 'planted')) this.go(3);
      else if (this.step === 3 && (evt === 'tray:seeds' || evt === 'open-seeds')) this.go(4);
      else if (this.step === 4 && evt === 'planted') this.go(5);
      else if (this.step === 5 && evt === 'water') this.go(6);
      // Fallback sync with actual state
      this.syncStepWithState();
    },

    syncStepWithState() {
      if (!this.active || !view) return;
      const potsPlaced = (view.garden?.plots || []).some((p) => p.placedPotKey && !p.job);
      const plantedInZone = (view.garden?.plots || []).some((p) => p.job);
      if (this.step === 2 && potsPlaced) this.step = 3;
      if (this.step === 4 && plantedInZone && BT.state.selectedPlotIndex !== null) { /* wait for user to plant */ }
    },

    go(i) {
      this.step = Math.max(0, Math.min(this.steps.length - 1, i));
      this.render();
    },

    next() {
      const s = this.steps[this.step];
      if (!s) return this.finish();
      if (s.action === 'open-pots') { BT.state.tray = 'pots'; BT.renderAll(); }
      if (s.action === 'open-seeds') { BT.state.tray = 'seeds'; BT.renderContent(); }
      if (s.action === 'water-selected') {
        const idx = BT.state.selectedPlotIndex !== null ? BT.state.selectedPlotIndex : ((view.garden?.plots || []).find((p) => p.job)?.index);
        if (idx !== undefined && idx !== null) BT.carePlot(idx, 'water');
      }
      if (this.step >= this.steps.length - 1) return this.finish();
      this.step++;
      this.render();
    },

    onTabChange() {
      if (this.active && typeof activeTab !== 'undefined' && activeTab !== 'garden') this.skip();
    },

    render() {
      const root = document.getElementById('bt-guide-root');
      if (!root) return;
      if (!this.active) { root.innerHTML = ''; return; }
      // Do not overlap prologue cinematic or story epilogue
      const guideRoot = document.getElementById('guide-root');
      if (guideRoot && guideRoot.innerHTML.trim() && !guideRoot.querySelector('.guide-pill')) {
        root.innerHTML = '';
        return;
      }
      const s = this.steps[this.step] || this.steps[0];
      let ring = '';
      if (s.target) {
        const target = document.querySelector(s.target);
        if (target) {
          const r = target.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            ring = `<div class="bt-guide-ring" style="left:${Math.max(4, r.left - 6)}px;top:${Math.max(4, r.top - 6)}px;width:${r.width + 12}px;height:${r.height + 12}px"></div>`;
          }
        }
      }
      root.innerHTML = `${ring}
        <div class="bt-companion-guide" role="dialog" aria-live="polite">
          <div class="bt-comp-head">
            <img class="bt-comp-avatar" src="./assets/cinematic/cine-vesper.jpg" alt="Vesper" />
            <div style="flex:1;min-width:0">
              <div class="bt-comp-step">${t('晚星的花匠小课堂')} · ${this.step + 1}/${this.steps.length}</div>
              <div class="bt-comp-title">${t(s.title)}</div>
            </div>
            <button type="button" class="bt-btn bt-btn-xs bt-btn-ghost" data-ga="guide-skip">${t('跳过')}</button>
          </div>
          <div class="bt-comp-body">${t(s.body)}</div>
          <div class="bt-row" style="justify-content:space-between">
            <span class="bt-muted" style="font-size:11px">${this.step > 0 ? t('也可以直接动手操作，我会自动跟上') : ''}</span>
            <button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="guide-next">${t(s.btn)} →</button>
          </div>
        </div>`;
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
})();
