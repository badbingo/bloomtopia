/* 花园故事 / 商店 / 实验室新手引导（Web 版，与 App 引导体验同步）
 * 说明：本文件仅包含 Web 前端引导逻辑与 UI，不包含任何 App 源代码。
 */
(function () {
  const T = (zh, vars) => (window.BloomI18n ? window.BloomI18n.t(zh, vars) : zh);
  const LANG = () => (window.BloomI18n ? window.BloomI18n.getLang() : 'zh');
  const STORY_PREFIX = 'bloomtopia-garden-story-v2:';
  const SHOP_SEEN_PREFIX = 'bloomtopia-shop-guide-seen-v1:';
  const LAB_SEEN_PREFIX = 'bloomtopia-lab-guide-seen-v1:';
  const NOTIFIED_PREFIX = 'bloomtopia-notified-jobs-v1:';

  const SPRout_NX = 0.5;
  const SPROUT_NY = 0.6;

  let guideRoot = null;
  let storyWaitingDismissed = false;
  let shopGuideStep = 0;
  let labGuideStep = 0;
  let overlaySig = '';
  let lastScrollKey = '';
  let forcedGuide = null;
  let forcedStep = null;
  let labBaselineReady = null;
  let lastStoryPhase = null;
  let storyToastShownForPhase = null;

  // ---------- 基础工具 ----------
  function playerKey() {
    try {
      if (typeof mode !== 'undefined' && mode === 'api') {
        const dev = (typeof apiAdapter !== 'undefined' && apiAdapter.deviceId) || 'guest';
        return `api:${dev}`;
      }
    } catch (err) {
      /* 忽略 */
    }
    return 'demo';
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (err) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      /* 忽略 */
    }
  }

  function readFlag(key) {
    try {
      return localStorage.getItem(key) === '1';
    } catch (err) {
      return false;
    }
  }

  function writeFlag(key) {
    try {
      localStorage.setItem(key, '1');
    } catch (err) {
      /* 忽略 */
    }
  }

  function storyKey() {
    return STORY_PREFIX + playerKey();
  }
  function shopSeenKey() {
    return SHOP_SEEN_PREFIX + playerKey();
  }
  function labSeenKey() {
    return LAB_SEEN_PREFIX + playerKey();
  }
  function notifiedKey() {
    return NOTIFIED_PREFIX + playerKey();
  }

  function safeToast(message, isError) {
    try {
      if (typeof toast === 'function') toast(message, isError);
    } catch (err) {
      /* 忽略 */
    }
  }

  function requestNotifyPermission() {
    try {
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
      }
    } catch (err) {
      /* 忽略 */
    }
  }

  function showBrowserNotification(title, body) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      const n = new Notification(title, { body, tag: 'bloomtopia-guide', renotify: false });
      n.onclick = () => {
        window.focus();
        n.close();
      };
    } catch (err) {
      /* 忽略 */
    }
  }

  function storyJob(state) {
    if (!state || state.plotIndex === null || state.plotIndex === undefined) return null;
    if (typeof view === 'undefined' || !view || !view.garden) return null;
    const plot = (view.garden.plots || []).find((p) => Number(p.index) === Number(state.plotIndex));
    return plot ? plot.job || null : null;
  }

  function storyPlot(state) {
    if (!state || state.plotIndex === null || state.plotIndex === undefined) return null;
    if (typeof view === 'undefined' || !view || !view.garden) return null;
    return (view.garden.plots || []).find((p) => Number(p.index) === Number(state.plotIndex)) || null;
  }

  function jobReady(job) {
    if (!job) return false;
    if (job.state === 'READY' || job.status === 'READY') return true;
    if (typeof gardenStageForJob === 'function') {
      try {
        return gardenStageForJob(job, currentNow()).ready;
      } catch (err) {
        /* 回退 */
      }
    }
    return Date.now() >= new Date(job.finishesAt).getTime();
  }

  // ---------- 调试参数（仅用于本地验证） ----------
  function applyDebugParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('resetGuides') === '1') {
        [storyKey(), shopSeenKey(), labSeenKey(), notifiedKey()].forEach((k) => localStorage.removeItem(k));
        if (typeof DEMO_KEY !== 'undefined') localStorage.removeItem(DEMO_KEY);
        storyWaitingDismissed = false;
        shopGuideStep = 0;
        labGuideStep = 0;
        overlaySig = '';
        lastStoryPhase = null;
        params.delete('resetGuides');
        const next = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}${window.location.hash || ''}`;
        window.history.replaceState(null, '', next);
      }
      const guide = params.get('guide');
      if (guide === 'shop' || guide === 'lab' || guide === 'garden') {
        forcedGuide = guide;
        forcedStep = params.get('step');
      }
    } catch (err) {
      /* 忽略 */
    }
  }

  function prepareForcedGarden(step) {
    const state = loadStory() || { phase: 'intro', plotIndex: null, watered: false, fertilized: false, epilogueSeen: false };
    const firstJobPlot = ((view?.garden?.plots) || []).find((p) => p.job);
    const s = String(step || 'intro');
    if (s === 'intro' || s === '1') {
      state.phase = 'intro';
      state.plotIndex = null;
      state.epilogueSeen = false;
    } else if (s === 'plant' || s === '2') {
      state.phase = 'plant';
      state.plotIndex = null;
      state.watered = false;
      state.fertilized = false;
      state.epilogueSeen = false;
      window.selectedPlotIndex = null;
      window.pendingSpot = null;
    } else if (s === 'care' || s === 'water' || s === '3') {
      state.phase = 'care';
      state.plotIndex = firstJobPlot ? firstJobPlot.index : null;
      state.watered = false;
      state.fertilized = false;
      state.epilogueSeen = false;
      if (state.plotIndex !== null) {
        window.selectedPlotIndex = state.plotIndex;
        window.pendingSpot = null;
      }
    } else if (s === 'fertilize' || s === '4') {
      state.phase = 'care';
      state.plotIndex = firstJobPlot ? firstJobPlot.index : null;
      state.watered = true;
      state.fertilized = false;
      state.epilogueSeen = false;
      if (state.plotIndex !== null) {
        window.selectedPlotIndex = state.plotIndex;
        window.pendingSpot = null;
      }
    } else if (s === 'waiting' || s === '5') {
      state.phase = 'waiting';
      state.plotIndex = firstJobPlot ? firstJobPlot.index : null;
      state.watered = true;
      state.fertilized = true;
      state.epilogueSeen = false;
      storyWaitingDismissed = true;
    } else if (s === 'harvest' || s === '6') {
      state.phase = 'harvest';
      state.plotIndex = firstJobPlot ? firstJobPlot.index : null;
      state.watered = true;
      state.fertilized = true;
      state.epilogueSeen = false;
    } else if (s === 'epilogue' || s === 'completed' || s === '7') {
      state.phase = 'completed';
      state.plotIndex = null;
      state.epilogueSeen = false;
      state.flowerKey = state.flowerKey || 'stardust_pea';
    }
    saveStory(state);
  }

  // ---------- 花园故事状态 ----------
  function loadStory() {
    return readJSON(storyKey(), null);
  }

  function saveStory(state) {
    writeJSON(storyKey(), state);
  }

  function syncOpeningDone(opts) {
    try {
      if (typeof mode !== 'undefined' && mode === 'demo') return;
      if (window.BloomOpeningSync) window.BloomOpeningSync.complete(opts || { completed: true });
    } catch (err) { /* 忽略序章服务端同步异常，不影响本地流程 */ }
  }

  function shouldStartStory() {
    if (!view || !view.garden) return false;
    const plots = view.garden.plots || [];
    const hasJob = plots.some((p) => p.job);
    const level = Number(view.progression?.level?.level || 1);
    return !hasJob && level <= 1;
  }

  function derivedStoryPhase(job) {
    if (!job) return 'plant';
    if (job.state === 'DEAD') return 'plant';
    if (jobReady(job)) return 'harvest';
    return 'care';
  }

  function clearStoryNotify() {
    /* 浏览器通知由统一循环判断，无需额外定时器 */
  }

  function reconcileStory() {
    if (typeof view === 'undefined' || !view) return;
    if (forcedGuide === 'garden') return;
    let state = loadStory();
    if (!state) {
      if (!shouldStartStory()) return;
      state = { phase: 'intro', plotIndex: null, watered: false, fertilized: false, epilogueSeen: false };
      saveStory(state);
    }
    let changed = false;
    const job = storyJob(state);

    if (state.phase === 'intro') {
      lastStoryPhase = 'intro';
      return;
    }
    if (state.phase === 'plant') {
      const jobs = (view.garden?.plots || []).filter((p) => p.job);
      const candidate = jobs.length === 1 ? jobs[0] : null;
      if (candidate && Number(candidate.index) === Number(window.storyJustPlantedPlot)) {
        // 刚播种的过渡状态，由动作钩子处理
      } else if (candidate) {
        const derived = derivedStoryPhase(candidate.job);
        if (derived !== 'plant') {
          state.plotIndex = candidate.index;
          state.watered = false;
          state.fertilized = false;
          state.phase = derived === 'harvest' ? 'harvest' : 'care';
          changed = true;
        }
      }
      lastStoryPhase = state.phase;
      if (changed) saveStory(state);
      return;
    }

    if (state.phase === 'care' || state.phase === 'waiting' || state.phase === 'harvest') {
      if (!job) {
        if (state.phase === 'harvest') {
          state.phase = 'completed';
          state.epilogueSeen = false;
          state.flowerKey = state.flowerKey || 'stardust_pea';
          changed = true;
        } else {
          state.phase = 'plant';
          state.plotIndex = null;
          state.watered = false;
          state.fertilized = false;
          storyWaitingDismissed = false;
          changed = true;
        }
      } else {
        const derived = derivedStoryPhase(job);
        if (derived === 'plant') {
          state.phase = 'plant';
          state.plotIndex = null;
          state.watered = false;
          state.fertilized = false;
          storyWaitingDismissed = false;
          changed = true;
        } else if (derived === 'harvest') {
          if (state.phase !== 'harvest') {
            const wasWaiting = state.phase === 'waiting';
            state.phase = 'harvest';
            storyWaitingDismissed = false;
            changed = true;
            if (wasWaiting) {
              if (typeof activeTab !== 'undefined' && activeTab !== 'garden') {
                safeToast(T('花开了！回花园收获第一朵花吧'));
                showBrowserNotification(T('花开了！'), T('你在院子里种下的花成熟了，快回花园收获第一朵花吧。'));
              }
            }
          }
        } else {
          if (state.phase === 'harvest') {
            state.phase = state.watered && state.fertilized ? 'waiting' : 'care';
            changed = true;
          } else if (state.phase === 'care' && state.watered && state.fertilized) {
            state.phase = 'waiting';
            storyWaitingDismissed = false;
            changed = true;
          }
        }
      }
      if (changed) saveStory(state);
      if (changed && state.phase === 'completed') syncOpeningDone({ completed: true, plotIndex: state.plotIndex });
      lastStoryPhase = state.phase;
      return;
    }

    if (state.phase === 'completed') {
      lastStoryPhase = 'completed';
    }
  }

  // ---------- 商店引导状态 ----------
  function getShopGuideItemKey(items) {
    if (!Array.isArray(items)) return null;
    const seeds = items.filter((item) => item.itemType === 'SEED');
    const affordable = (item) => item.affordable !== undefined ? !!item.affordable : true;
    const pick = seeds.find(affordable) || seeds[0] || items.find(affordable) || items[0];
    return pick ? pick.key : null;
  }

  function finishShopGuide() {
    writeFlag(shopSeenKey());
    shopGuideStep = 0;
    overlaySig = '';
    refreshOverlay();
  }

  function startShopGuideIfNeeded() {
    if (forcedGuide === 'shop') return;
    if (shopGuideStep === 0 && !readFlag(shopSeenKey())) {
      window.shopTypeFilter = 'ALL';
      window.shopSearch = '';
      shopGuideStep = 1;
      overlaySig = '';
    }
  }

  // ---------- 实验室引导状态 ----------
  function finishLabGuide() {
    writeFlag(labSeenKey());
    labGuideStep = 0;
    overlaySig = '';
    refreshOverlay();
  }

  function startLabGuideIfNeeded() {
    if (forcedGuide === 'lab') return;
    if (labGuideStep === 0 && !readFlag(labSeenKey())) {
      labGuideStep = 1;
      overlaySig = '';
    }
  }

  // ---------- 引导内容配置 ----------
  function storyHint(state) {
    const job = storyJob(state);
    const plotIndex = state.plotIndex;
    if (state.phase === 'plant') {
      if (window.selectedPlotIndex !== null && window.selectedPlotIndex !== undefined) {
        return {
          stepText: '1/5',
          icon: '🌱',
          title: T('把生命种子种进花圃'),
          detail: T('花圃已经准备好啦！确认花种是「星尘豌豆」，再点击下方金色的「种下生命种子」按钮。'),
          anchor: '[data-guide="garden-sow"]',
          primaryTitle: null,
          primaryAction: null,
          skipAction: 'story-skip',
          scrollAnchor: true,
        };
      }
      return {
        stepText: '1/5',
        icon: '👆',
        title: T('花屿的草坪上，生命种子在发光'),
        detail: T('点一下草坪上发着微光的种子，把它种进花圃，开始你的第一朵花。'),
        anchor: '[data-guide="garden-sprout"]',
        primaryTitle: null,
        primaryAction: null,
        skipAction: 'story-skip',
      };
    }
    if (state.phase === 'care') {
      if (!job || plotIndex === null || plotIndex === undefined) return null;
      const panelOpen = window.selectedPlotIndex !== null && window.selectedPlotIndex !== undefined
        && Number(window.selectedPlotIndex) === Number(plotIndex);
      if (!state.watered) {
        if (panelOpen) {
          return {
            stepText: '2/5',
            icon: '💧',
            title: T('给生命种子浇水'),
            detail: T('点击「浇水」，让土壤保持湿润，小芽才会健康长大。'),
            anchor: '[data-guide="garden-water"]',
            primaryTitle: null,
            primaryAction: null,
            skipAction: 'story-skip',
            scrollAnchor: true,
          };
        }
        return {
          stepText: '2/5',
          icon: '👆',
          title: T('照料你的生命种子'),
          detail: T('点一下花圃里的小芽，打开照料面板。'),
          anchor: null,
          primaryTitle: T('打开照料面板'),
          primaryAction: 'story-open-plot',
          skipAction: 'story-skip',
        };
      }
      if (!state.fertilized) {
        if (panelOpen) {
          return {
            stepText: '3/5',
            icon: '🌿',
            title: T('给小芽施肥'),
            detail: T('点击「施肥」，补充养分，小芽会长得更壮。'),
            anchor: '[data-guide="garden-fertilize"]',
            primaryTitle: null,
            primaryAction: null,
            skipAction: 'story-skip',
            scrollAnchor: true,
          };
        }
        return {
          stepText: '3/5',
          icon: '👆',
          title: T('继续照料小芽'),
          detail: T('点一下花圃里的小芽，打开照料面板。'),
          anchor: null,
          primaryTitle: T('打开照料面板'),
          primaryAction: 'story-open-plot',
          skipAction: 'story-skip',
        };
      }
      return null;
    }
    if (state.phase === 'waiting') {
      if (!job) return null;
      if (!storyWaitingDismissed) {
        return {
          stepText: '4/5',
          icon: '⏳',
          title: T('生命种子正在苏醒'),
          detail: T('浇水和施肥都完成啦！晚星留下的生命种子只需要大约 5 分钟就会盛开，成熟后我会提醒你回来收获。'),
          anchor: null,
          primaryTitle: T('知道了'),
          primaryAction: 'story-waiting-dismiss',
          skipAction: 'story-skip',
          dim: false,
        };
      }
      if (window.selectedPlotIndex === null || window.selectedPlotIndex === undefined) {
        return {
          type: 'pill',
          plotIndex: plotIndex,
        };
      }
      return null;
    }
    if (state.phase === 'harvest') {
      if (plotIndex === null || plotIndex === undefined) return null;
      const panelOpen = window.selectedPlotIndex !== null && window.selectedPlotIndex !== undefined
        && Number(window.selectedPlotIndex) === Number(plotIndex);
      if (panelOpen) {
        return {
          stepText: '5/5',
          icon: '✨',
          title: T('花开了！'),
          detail: T('点击「收获」，收下你亲手种出的第一朵花。'),
          anchor: '[data-guide="garden-harvest"]',
          primaryTitle: null,
          primaryAction: null,
          skipAction: 'story-skip',
          scrollAnchor: true,
        };
      }
      return {
        stepText: '5/5',
        icon: '👆',
        title: T('第一朵花开了！'),
        detail: T('点击花圃里盛开的花，把它收获下来吧。'),
        anchor: null,
        primaryTitle: T('去收获'),
        primaryAction: 'story-open-plot',
        skipAction: 'story-skip',
      };
    }
    return null;
  }

  function shopHint(step) {
    if (step === 1) {
      return {
        stepText: '1/3',
        icon: '🪙',
        title: T('钱包与货币'),
        detail: T('这里显示你拥有的金币与星辰。商品会标价其中一种货币，余额不足时无法购买。'),
        anchor: '#wallet',
        primaryTitle: T('下一步'),
        primaryAction: 'shop-next',
        skipAction: 'shop-skip',
        cardTop: 76,
      };
    }
    if (step === 2) {
      return {
        stepText: '2/3',
        icon: '🔍',
        title: T('搜索与分类'),
        detail: T('按「花朵 / 种子 / 肥料 / 装饰」快速筛选，也可以在上方搜索框直接搜索想要的商品。'),
        anchor: '[data-guide="shop-filter"]',
        primaryTitle: T('下一步'),
        primaryAction: 'shop-next',
        skipAction: 'shop-skip',
        cardTop: 76,
      };
    }
    if (step === 3) {
      return {
        stepText: '3/3',
        icon: '🛍',
        title: T('购买前先确认'),
        detail: T('商品会标明价格与效果，点击「购买」后会先弹出确认。种子购买后可在花园播种。'),
        anchor: '[data-guide="shop-item"]',
        primaryTitle: T('开始购物'),
        primaryAction: 'shop-next',
        skipAction: 'shop-skip',
        cardTop: 76,
        scrollAnchor: true,
      };
    }
    return null;
  }

  function labHint(step) {
    if (step === 1) {
      return {
        stepText: '1/4',
        icon: '🌿',
        title: T('第 1 步：选择母本和父本'),
        detail: T('在亲本 A / 亲本 B 中各选一朵花，亲本 C 可选（三亲杂交）。母本决定株型和主色，父本影响副色和瓣形。'),
        anchor: '[data-guide="lab-parents"]',
        primaryTitle: T('下一步'),
        primaryAction: 'lab-next',
        skipAction: 'lab-skip',
        cardTop: 76,
        scrollAnchor: true,
      };
    }
    if (step === 2) {
      return {
        stepText: '2/4',
        icon: '🧪',
        title: T('第 2 步：选择杂交道具'),
        detail: T('可选花粉稳定剂、基因催化剂等道具，提高成功率或稀有品级概率；没有道具也可以直接培育。'),
        anchor: '[data-guide="lab-items"]',
        primaryTitle: T('下一步'),
        primaryAction: 'lab-next',
        skipAction: 'lab-skip',
        cardTop: 76,
        scrollAnchor: true,
      };
    }
    if (step === 3) {
      return {
        stepText: '3/4',
        icon: '⚡',
        title: T('第 3 步：开始培育'),
        detail: T('确认亲本与道具后点击「开始培育」。培育会消耗金币，完成后回到「培育中的胚珠」领取种子。'),
        anchor: '[data-guide="lab-cross"]',
        primaryTitle: T('下一步'),
        primaryAction: 'lab-next',
        skipAction: 'lab-skip',
        cardTop: 76,
        scrollAnchor: true,
      };
    }
    if (step === 4) {
      return {
        stepText: '4/4',
        icon: '🎁',
        title: T('第 4 步：领取培育结果'),
        detail: T('到点后点击「领取种子」，成功会弹出庆祝提示并进入我的种子；失败会累积保底，提高下次成功率。'),
        anchor: '[data-guide="lab-jobs"]',
        primaryTitle: T('知道了'),
        primaryAction: 'lab-next',
        skipAction: 'lab-skip',
        cardTop: 76,
        scrollAnchor: true,
      };
    }
    return null;
  }

  // ---------- 覆盖层渲染 ----------
  function guideRootEl() {
    if (!guideRoot) {
      guideRoot = document.getElementById('guide-root');
      if (!guideRoot) {
        guideRoot = document.createElement('div');
        guideRoot.id = 'guide-root';
        document.body.appendChild(guideRoot);
      }
    }
    return guideRoot;
  }

  function coachHtml(cfg) {
    const top = Number.isFinite(Number(cfg.cardTop)) ? Number(cfg.cardTop) : 76;
    const primary = cfg.primaryTitle
      ? `<button class="guide-primary" data-guide-action="${esc(cfg.primaryAction || '')}">${esc(cfg.primaryTitle)}</button>`
      : '';
    return `
      <div class="guide-spotlight" data-guide-spot></div>
      <div class="guide-blockers" data-guide-blockers>
        <span data-block="top"></span><span data-block="bottom"></span><span data-block="left"></span><span data-block="right"></span>
      </div>
      <div class="guide-ring" data-guide-ring></div>
      <div class="guide-card" style="top:${top}px" role="dialog" aria-modal="true" aria-label="${esc(cfg.title)}">
        <div class="guide-card-head">
          <span class="guide-icon">${esc(cfg.icon || '✨')}</span>
          <strong class="guide-title">${esc(cfg.title)}</strong>
          <span class="guide-step">${esc(cfg.stepText || '')}</span>
        </div>
        <p class="guide-detail">${esc(cfg.detail)}</p>
        <div class="guide-actions">
          <button class="guide-skip" data-guide-action="${esc(cfg.skipAction || 'skip')}">${esc(T('跳过引导'))}</button>
          <span class="guide-spacer"></span>
          ${primary}
        </div>
      </div>`;
  }

  function introHtml() {
    return `<div class="bloom-cine-host" data-bloom-cine></div>`;
  }

  async function handleCinePrologueFinish(result) {
    const info = result || {};
    if (info.isReplay) {
      // 纯影像回放：不标记完成、不回传服务端、不上报完成埋点
      return;
    }
    const state = loadStory() || { phase: 'intro', plotIndex: null, watered: false, fertilized: false, epilogueSeen: false };
    if (info.skippedBeforePlant) {
      state.phase = 'skipped';
      state.plotIndex = null;
      state.epilogueSeen = true;
    } else {
      state.phase = 'completed';
      if (info.plotIndex !== null && info.plotIndex !== undefined) state.plotIndex = Number(info.plotIndex);
      state.watered = true;
      state.epilogueSeen = true;
    }
    saveStory(state);
    syncOpeningDone({ skipped: !!info.skippedBeforePlant, completed: !info.skippedBeforePlant && info.completed !== false, plotIndex: state.plotIndex });
    writeJSON('bloom.guestNudgeUntil', Date.now() + 30 * 60 * 1000);
    overlaySig = '';
    refreshOverlay();
    try {
      if (typeof reload === 'function') await reload();
      if (typeof render === 'function') render();
      if (typeof renderContent === 'function') renderContent();
    } catch (err) { /* 忽略局部刷新失败 */ }
    overlaySig = '';
    refreshOverlay();
  }

  window.BloomStoryGuards = {
    canShowGuestBanner() {
      try {
        if (typeof view === 'undefined' || !view || !view.account || !view.account.isGuest) return false;
        const state = loadStory();
        // 第一朵花与序章惊喜完成前，绝不展示注册横幅
        if (!state || (state.phase !== 'completed' && state.phase !== 'skipped')) return false;
        const until = Number(readJSON('bloom.guestNudgeUntil', 0) || 0);
        return Date.now() >= until;
      } catch (err) {
        return false;
      }
    },
  };

  function epilogueHtml(state) {
    const key = state.flowerKey || 'stardust_pea';
    const isGuest = typeof view !== 'undefined' && view?.account?.isGuest;
    const actions = isGuest
      ? `<button class="guide-skip" data-guide-action="story-epilogue-close">${esc(T('先逛逛'))}</button>
         <span class="guide-spacer"></span>
         <button class="guide-primary" data-guide-action="story-open-bind">${esc(T('注册领奖励 →'))}</button>`
      : `<span class="guide-spacer"></span>
         <button class="guide-primary" data-guide-action="story-epilogue-close">${esc(T('继续探索花园'))}</button>`;
    const guestBlock = isGuest
      ? `<div class="epilogue-reward">
           <div class="epilogue-reward-title">${esc(T('🎁 注册正式账号 · 正式玩家注册礼'))}</div>
           <div class="epilogue-reward-chips">
             <span>${esc(T('🪙 金币 +300'))}</span><span>${esc(T('✨ 星辰 +30'))}</span><span>${esc(T('🌱 种子 ×3'))}</span>
           </div>
           <div class="epilogue-reward-note">${esc(T('保留当前花园进度，正式成为花屿注册玩家，与 App 实时同步。'))}</div>
         </div>`
      : '';
    return `
      <div class="guide-fullscreen" data-guide-fullscreen>
        <div class="guide-story-card" role="dialog" aria-modal="true" aria-label="${esc(T('第一朵花，收成了！'))}">
          <div class="guide-eyebrow">${esc(T('序章 · 花开'))}</div>
          <div class="guide-story-art">
            <span class="guide-story-glow"></span>
            <span class="guide-story-sprout">${flowerSvg(key, { stage: 'bloom' })}</span>
          </div>
          <h2 class="guide-story-title">${esc(T('第一朵花，收成了！'))}</h2>
          <p class="guide-story-text">${esc(T('你亲手把来自花屿的生命种子，养成了一盆美丽的花。晚星的第一句回声，已经顺着花香传进你心里。'))}<br><br>${isGuest ? esc(T('花屿还有更多花与记忆等你唤醒。注册正式账号，就能正式成为花屿的注册花匠。')) : esc(T('继续去种下更多花，把晚星的故事一段一段找回来吧。'))}</p>
          ${guestBlock}
          <div class="guide-story-actions">${actions}</div>
        </div>
      </div>`;
  }

  function waitingPillHtml() {
    return `<button class="garden-story-pill" data-guide-action="story-open-plot">🌱 ${esc(T('生命种子成长中 ·'))} <span data-guide-pill-time>--:--</span> ›</button>`;
  }

  function computeOverlay() {
    if (typeof view === 'undefined' || !view) return null;
    const tab = typeof activeTab !== 'undefined' ? activeTab : 'garden';

    if (tab === 'garden') {
      const state = loadStory();
      if (!state) return null;
      if (state.phase === 'intro') {
        return { kind: 'intro', sig: `intro:${storyKey()}`, html: introHtml() };
      }
      if (state.phase === 'skipped') return null;
      if (state.phase === 'completed') {
        const hasModal = !!(window.harvestReveal || window.bloomActionItem || window.sceneDetailOpen || window.sceneGalleryOpen || window.labClaimResult || window.shopConfirmItem || window.authModal || window.rewardReveal);
        if (state.epilogueSeen || hasModal) return null;
        return { kind: 'epilogue', sig: `epilogue:${state.flowerKey || 'stardust_pea'}:${view?.account?.isGuest ? 'guest' : 'member'}:${LANG()}`, html: epilogueHtml(state) };
      }
      const hint = storyHint(state);
      if (!hint) return null;
      if (hint.type === 'pill') {
        return { kind: 'pill', sig: `pill:${state.plotIndex}:${LANG()}`, html: waitingPillHtml(), state };
      }
      const sig = `coach:${state.phase}:${hint.stepText}:${hint.title}:${hint.anchor || ''}:${hint.primaryTitle || ''}:${LANG()}`;
      return { kind: 'coach', cfg: hint, sig, html: coachHtml(hint), state };
    }

    if (tab === 'shop' && shopGuideStep > 0) {
      const hint = shopHint(shopGuideStep);
      if (!hint) return null;
      return { kind: 'coach', cfg: hint, sig: `shop:${shopGuideStep}:${hint.anchor}:${LANG()}`, html: coachHtml(hint) };
    }

    if ((tab === 'lab' || tab === 'breeding') && labGuideStep > 0) {
      const hint = labHint(labGuideStep);
      if (!hint) return null;
      return { kind: 'coach', cfg: hint, sig: `lab:${labGuideStep}:${hint.anchor}:${LANG()}`, html: coachHtml(hint) };
    }

    return null;
  }

  function refreshOverlay() {
    const root = guideRootEl();
    if (!root) return;
    if (typeof view === 'undefined' || !view) {
      if (root.innerHTML !== '') root.innerHTML = '';
      overlaySig = '';
      return;
    }

    const overlay = computeOverlay();
    root.classList.toggle('guide-cine-active', !!(overlay && overlay.kind === 'intro'));
    if (overlay && window.BloomModernGuide && overlay.kind !== 'intro' && overlay.kind !== 'epilogue') {
      if (root.innerHTML !== '') root.innerHTML = '';
      overlaySig = '';
      return;
    }
    if (!overlay) {
      if (root.innerHTML !== '') root.innerHTML = '';
      overlaySig = '';
      lastScrollKey = '';
      return;
    }

    if (overlay.sig !== overlaySig) {
      overlaySig = overlay.sig;
      root.innerHTML = overlay.html;
      if (overlay.kind === 'intro' && window.BloomCinematic) {
        window.BloomCinematic.mount(root.querySelector('[data-bloom-cine]'), {
          onFinish: (result) => handleCinePrologueFinish(result),
          onStart: () => handleCinePrologueFinish({ plotIndex: null, completed: true }),
          onSkip: () => handleCinePrologueFinish({ skippedBeforePlant: true, completed: false }),
        });
      }
      const cfg = overlay.cfg;
      if (cfg && cfg.scrollAnchor) {
        const scrollKey = overlay.sig;
        if (lastScrollKey !== scrollKey) {
          lastScrollKey = scrollKey;
          setTimeout(() => {
            const anchor = cfg.anchor ? document.querySelector(cfg.anchor) : null;
            if (anchor && anchor.scrollIntoView) {
              anchor.scrollIntoView({ block: 'center', behavior: 'smooth' });
            }
            setTimeout(positionOverlay, 420);
          }, 180);
        }
      } else {
        lastScrollKey = '';
      }
    }

    positionOverlay(overlay);
  }

  function positionOverlay(overlay) {
    if (!overlay || overlay.kind === 'intro' || overlay.kind === 'epilogue') return;
    const root = guideRootEl();
    if (!root) return;

    if (overlay.kind === 'pill') {
      const pillTime = root.querySelector('[data-guide-pill-time]');
      if (pillTime && overlay.state) {
        const job = storyJob(overlay.state);
        if (job) {
          const remaining = Math.max(0, new Date(job.finishesAt).getTime() - currentNow());
          pillTime.textContent = formatRemaining(remaining);
        }
      }
      return;
    }

    const cfg = overlay.cfg;
    const cardEl = root.querySelector('.guide-card');
    if (cardEl) {
      const barEl = document.querySelector('.app-topbar');
      const barH = barEl ? barEl.getBoundingClientRect().height : 0;
      const cardTop = Math.max(Number(cfg.cardTop) || 76, barH + 8);
      cardEl.style.top = `${cardTop}px`;
    }
    const spotlight = root.querySelector('[data-guide-spot]');
    const ring = root.querySelector('[data-guide-ring]');
    const blockers = root.querySelector('[data-guide-blockers]');
    const anchor = cfg.anchor ? document.querySelector(cfg.anchor) : null;
    if (!spotlight || !ring || !blockers) return;

    if (!anchor || cfg.dim === false) {
      spotlight.style.display = 'none';
      ring.style.display = 'none';
      blockers.style.display = 'none';
      return;
    }
    const rect = anchor.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      spotlight.style.display = 'none';
      ring.style.display = 'none';
      blockers.style.display = 'none';
      return;
    }

    const pad = 6;
    const hole = {
      left: Math.max(4, rect.left - pad),
      top: Math.max(4, rect.top - pad),
      right: Math.min(window.innerWidth - 4, rect.right + pad),
      bottom: Math.min(window.innerHeight - 4, rect.bottom + pad),
    };
    hole.width = Math.max(0, hole.right - hole.left);
    hole.height = Math.max(0, hole.bottom - hole.top);

    spotlight.style.display = 'block';
    spotlight.style.left = `${hole.left}px`;
    spotlight.style.top = `${hole.top}px`;
    spotlight.style.width = `${hole.width}px`;
    spotlight.style.height = `${hole.height}px`;

    ring.style.display = 'block';
    ring.style.left = `${hole.left}px`;
    ring.style.top = `${hole.top}px`;
    ring.style.width = `${hole.width}px`;
    ring.style.height = `${hole.height}px`;

    blockers.style.display = 'block';
    const top = blockers.querySelector('[data-block="top"]');
    const bottom = blockers.querySelector('[data-block="bottom"]');
    const left = blockers.querySelector('[data-block="left"]');
    const right = blockers.querySelector('[data-block="right"]');
    const W = window.innerWidth;
    const H = window.innerHeight;
    if (top) {
      top.style.left = '0px';
      top.style.top = '0px';
      top.style.width = `${W}px`;
      top.style.height = `${hole.top}px`;
    }
    if (bottom) {
      bottom.style.left = '0px';
      bottom.style.top = `${hole.bottom}px`;
      bottom.style.width = `${W}px`;
      bottom.style.height = `${Math.max(0, H - hole.bottom)}px`;
    }
    if (left) {
      left.style.left = '0px';
      left.style.top = `${hole.top}px`;
      left.style.width = `${hole.left}px`;
      left.style.height = `${hole.height}px`;
    }
    if (right) {
      right.style.left = `${hole.right}px`;
      right.style.top = `${hole.top}px`;
      right.style.width = `${Math.max(0, W - hole.right)}px`;
      right.style.height = `${hole.height}px`;
    }
  }

  // ---------- 动作处理 ----------
  function handleGuideAction(action) {
    const state = loadStory();
    if (action === 'story-start') {
      if (state) {
        state.phase = 'plant';
        saveStory(state);
      }
      requestNotifyPermission();
      try {
        if (typeof renderContent === 'function') renderContent();
      } catch (err) {
        /* 忽略 */
      }
      overlaySig = '';
      refreshOverlay();
      return;
    }
    if (action === 'story-skip') {
      if (state) {
        state.phase = 'skipped';
        state.plotIndex = null;
        saveStory(state);
      }
      syncOpeningDone({ skipped: true, completed: false, plotIndex: null });
      clearStoryNotify();
      overlaySig = '';
      refreshOverlay();
      return;
    }
    if (action === 'story-open-plot') {
      if (state && state.plotIndex !== null && state.plotIndex !== undefined) {
        window.selectedPlotIndex = Number(state.plotIndex);
        window.pendingSpot = null;
        try {
          if (typeof renderContent === 'function') renderContent();
        } catch (err) {
          /* 忽略 */
        }
      }
      overlaySig = '';
      refreshOverlay();
      return;
    }
    if (action === 'story-waiting-dismiss') {
      storyWaitingDismissed = true;
      overlaySig = '';
      refreshOverlay();
      return;
    }
    if (action === 'story-epilogue-close') {
      if (state) {
        state.epilogueSeen = true;
        saveStory(state);
      }
      syncOpeningDone({ completed: true, plotIndex: state ? state.plotIndex : null });
      overlaySig = '';
      refreshOverlay();
      return;
    }
    if (action === 'story-open-bind') {
      try {
        if (typeof openAuthModal === 'function') openAuthModal('bind');
      } catch (err) {
        /* 忽略 */
      }
      overlaySig = '';
      refreshOverlay();
      return;
    }
    if (action === 'shop-next') {
      if (shopGuideStep < 3) {
        if (shopGuideStep === 2) {
          window.shopTypeFilter = 'ALL';
          window.shopSearch = '';
          try {
            if (typeof renderContent === 'function') renderContent();
          } catch (err) {
            /* 忽略 */
          }
        }
        shopGuideStep += 1;
        overlaySig = '';
        refreshOverlay();
      } else {
        finishShopGuide();
      }
      return;
    }
    if (action === 'shop-skip') {
      finishShopGuide();
      return;
    }
    if (action === 'lab-next') {
      if (labGuideStep < 4) {
        labGuideStep += 1;
        overlaySig = '';
        refreshOverlay();
      } else {
        finishLabGuide();
      }
      return;
    }
    if (action === 'lab-skip') {
      finishLabGuide();
      return;
    }
  }

  // ---------- 对 App 动作的钩子 ----------
  function onSproutTap() {
    const state = loadStory();
    if (!state || state.phase !== 'plant') return;
    try {
      if (typeof selectEmptySpot === 'function') {
        selectEmptySpot(SPRout_NX, SPROUT_NY);
      }
    } catch (err) {
      /* 忽略 */
    }
    overlaySig = '';
    refreshOverlay();
  }

  function onGardenPlanted(index) {
    const state = loadStory();
    if (!state) return;
    const active = state.phase === 'plant' || state.phase === 'intro'
      || (state.phase === 'care' && Number(state.plotIndex) === Number(index));
    if (!active) return;
    state.phase = 'care';
    state.plotIndex = Number(index);
    state.watered = false;
    state.fertilized = false;
    saveStory(state);
    window.selectedPlotIndex = Number(index);
    window.pendingSpot = null;
    overlaySig = '';
    try {
      if (typeof renderContent === 'function') renderContent();
    } catch (err) {
      /* 忽略 */
    }
    refreshOverlay();
  }

  function onGardenAction(type, index) {
    const state = loadStory();
    if (!state || state.phase !== 'care') return;
    if (Number(state.plotIndex) !== Number(index)) return;
    if (type === 'water') state.watered = true;
    if (type === 'fertilize') state.fertilized = true;
    if (state.watered && state.fertilized) {
      state.phase = 'waiting';
      storyWaitingDismissed = false;
      requestNotifyPermission();
    }
    saveStory(state);
    overlaySig = '';
    refreshOverlay();
  }

  function onGardenHarvested(index, reveal) {
    const state = loadStory();
    if (!state) return;
    const active = state.phase === 'care' || state.phase === 'waiting' || state.phase === 'harvest';
    if (!active || Number(state.plotIndex) !== Number(index)) return;
    state.phase = 'completed';
    state.epilogueSeen = false;
    state.flowerKey = (reveal && reveal.flowerKey) || state.flowerKey || 'stardust_pea';
    saveStory(state);
    syncOpeningDone({ completed: true, plotIndex: index });
    clearStoryNotify();
    overlaySig = '';
    refreshOverlay();
  }

  function onGardenReady() {
    reconcileStory();
    refreshOverlay();
  }

  function onLabCrossed() {
    if (labGuideStep > 0 && labGuideStep < 4) {
      labGuideStep = 4;
      overlaySig = '';
      refreshOverlay();
    }
  }

  /// 游客绑定正式账号成功：结束序章引导，避免关闭注册礼弹层后再弹一遍尾声
  function onAccountBound() {
    const state = loadStory();
    if (state) {
      state.phase = 'completed';
      state.epilogueSeen = true;
      saveStory(state);
      syncOpeningDone({ completed: true, plotIndex: state.plotIndex });
    }
    overlaySig = '';
    refreshOverlay();
  }

  // ---------- 实验室：就绪提醒 ----------
  function updateLabDot() {
    if (typeof view === 'undefined' || !view) return;
    const tabEl = document.querySelector('#bottom-nav .bottom-tab[data-tab="lab"]');
    if (!tabEl) return;
    const ready = (view.breeding?.jobs || []).some((job) => jobReady(job));
    tabEl.classList.toggle('has-dot', ready);
  }

  function checkLabReadyNotifications() {
    updateLabDot();
    if (typeof view === 'undefined' || !view || !view.breeding) return;
    const jobs = view.breeding.jobs || [];
    const readyIds = jobs.filter((job) => jobReady(job)).map((job) => String(job.id));
    if (labBaselineReady === null) {
      labBaselineReady = new Set(readyIds);
      writeJSON(notifiedKey(), Array.from(labBaselineReady));
      return;
    }
    const stored = new Set(readJSON(notifiedKey(), []));
    const all = new Set([...stored, ...labBaselineReady]);
    let newlyReady = [];
    readyIds.forEach((id) => {
      if (!all.has(id)) {
        newlyReady.push(id);
        all.add(id);
      }
    });
    if (newlyReady.length) {
      writeJSON(notifiedKey(), Array.from(all));
      const tab = typeof activeTab !== 'undefined' ? activeTab : '';
      if (tab !== 'lab' && tab !== 'breeding') {
        safeToast(T('培育完成！去实验室领取种子吧'));
        showBrowserNotification(T('培育完成'), T('遗传实验室有新的种子可以领取了。'));
      } else if (typeof render === 'function') {
        setTimeout(() => {
          if (typeof view !== 'undefined' && view) render();
        }, 0);
      }
    }
  }

  // ---------- 对外接口 ----------
  window.gardenStorySproutHtml = function gardenStorySproutHtml(zone) {
    if (zone !== 'main') return '';
    const state = loadStory();
    if (!state || state.phase !== 'plant') return '';
    if (window.selectedPlotIndex !== null && window.selectedPlotIndex !== undefined) return '';
    const point = lawnPointPercent('main', SPRout_NX, SPROUT_NY);
    return `<button class="scene-story-sprout" style="left:${point.left.toFixed(2)}%;top:${point.top.toFixed(2)}%" data-action="story-sprout" data-guide="garden-sprout" aria-label="${esc(T('生命种子正在发光'))}">
      <span class="sprout-glow"></span>
      <span class="sprout-art">${flowerSvg('stardust_pea', { stage: 'sprout' })}</span>
      <em>${esc(T('点我种下生命种子'))}</em>
    </button>`;
  };

  // 语言切换时重新渲染当前引导层
  window.addEventListener('bloom-lang-change', () => {
    const st = loadStory();
    // 序章内部自行无损切换中英文字，不重置当前幕或正在生长的花
    if (st && st.phase === 'intro') return;
    overlaySig = '';
    refreshOverlay();
  });

  window.BloomGuides = {
    applyDebugParams,
    init() {
      applyDebugParams();
      guideRootEl();
      if (forcedGuide === 'shop') {
        activeTab = 'shop';
        shopGuideStep = Math.max(1, Math.min(3, Number(forcedStep) || 1));
      } else if (forcedGuide === 'lab') {
        activeTab = 'lab';
        labGuideStep = Math.max(1, Math.min(4, Number(forcedStep) || 1));
      } else if (forcedGuide === 'garden') {
        activeTab = 'garden';
        prepareForcedGarden(forcedStep);
      }
      if (forcedGuide) {
        overlaySig = '';
        if (typeof render === 'function') render();
      }
      refreshOverlay();
    },
    onRender() {
      reconcileStory();
      if (typeof activeTab !== 'undefined' && !window.BloomModernGuide) {
        if (activeTab === 'shop') startShopGuideIfNeeded();
        if (activeTab === 'lab' || activeTab === 'breeding') startLabGuideIfNeeded();
      }
      checkLabReadyNotifications();
      refreshOverlay();
    },
    onSproutTap,
    onGardenPlanted,
    onGardenAction,
    onGardenHarvested,
    onGardenReady,
    onLabCrossed,
    onAccountBound,
    getShopGuideItemKey,
    finishShopGuide,
    finishLabGuide,
    requestNotifyPermission,
    resetDemoGuides() {
      try {
        localStorage.removeItem(STORY_PREFIX + 'demo');
        localStorage.removeItem(SHOP_SEEN_PREFIX + 'demo');
        localStorage.removeItem(LAB_SEEN_PREFIX + 'demo');
        localStorage.removeItem(NOTIFIED_PREFIX + 'demo');
      } catch (err) {
        /* 忽略 */
      }
      storyWaitingDismissed = false;
      shopGuideStep = 0;
      labGuideStep = 0;
      overlaySig = '';
      lastScrollKey = '';
      labBaselineReady = null;
      lastStoryPhase = null;
      window.shopTypeFilter = 'ALL';
      window.shopSearch = '';
    },
    resetGuideFor(type) {
      if (type === 'lab') {
        try {
          localStorage.removeItem(labSeenKey());
        } catch (err) {
          /* 忽略 */
        }
        labGuideStep = 1;
        overlaySig = '';
        refreshOverlay();
      }
    },
    isShopGuideActive() {
      return shopGuideStep > 0;
    },
    isLabGuideActive() {
      return labGuideStep > 0;
    },
    handleGuideAction,
  };

  // 点击事件（捕获阶段，避免被页面其他点击处理干扰）
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target && event.target.closest ? event.target.closest('[data-guide-action]') : null;
      if (!target) return;
      event.preventDefault();
      event.stopPropagation();
      handleGuideAction(target.dataset.guideAction);
    },
    true,
  );

  // 周期循环：等待倒计时、成熟对账、位置跟随
  setInterval(() => {
    if (typeof view === 'undefined' || !view) return;
    reconcileStory();
    checkLabReadyNotifications();
    refreshOverlay();
  }, 400);

  window.addEventListener('resize', () => refreshOverlay());
  window.addEventListener('scroll', () => refreshOverlay(), true);
})();
