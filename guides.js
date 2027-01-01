/* 花园故事 / 商店 / 实验室新手引导（Web 版，与 App 引导体验同步）
 * 说明：本文件仅包含 Web 前端引导逻辑与 UI，不包含任何 App 源代码。
 */
(function () {
  const GUIDE_EN = {
    '种下第一颗生命种子': 'Plant your first life seed',
    '生命种子已经准备好了。打开下方「种子袋」选一颗花种，再点草坪上的空花盆种下；也可以直接点「帮我种下」。': 'Your living seeds are ready. Open the Seed Bag below, pick a seed, and tap an empty pot on the lawn—or tap "Plant for me".',
    '帮我种下': 'Plant for me',
    '挑一颗种子种进花盆': 'Pick a seed to plant',
    '点选下方种子袋里的一颗花种，再点击草坪上有花盆的位置种下。也可以点「帮我种下」。': 'Pick a seed from the Seed Bag below, then tap a pot on the lawn to plant it. Or tap "Plant for me".',
    '种子已拿好，点花盆种下': 'Seed in hand—tap a pot',
    '现在点击草坪上的空花盆，就能把种子种下去啦！': 'Tap any empty pot on the lawn to plant your seed!',
    '花盆需要先就位': 'Place a pot first',
    '先在草坪空位放好一个花盆（点下方「花盆架」选一个），再种下生命种子。': 'Place an empty pot on the lawn first (tap "Pots" below to choose one), then plant your living seed.',
    '去放花盆': 'Open Pots',
    '给生命种子浇水': 'Water your living seed',
    '点击「浇水」唤醒种子生长。浇水后种子就会开始生长，施肥完全可选、不影响开花！': 'Tap "Water" to wake the seed and start growth. Watering alone activates growth—fertilizer is completely optional and never required for blooming!',
    '帮我浇水': 'Water for me',
    '打开花盆照料并浇水': 'Water your seed',
    '点击这盆正在等待的种子，选择「浇水」。浇水即可唤醒生长，施肥可选。': 'Tap this pot and choose "Water". Watering alone wakes the seed—fertilizer is optional.',
    '生命种子正在为你发芽': 'Your living seed is sprouting',
    '浇水完成，种子已经开始生长！很快就会为你开出第一朵花，成熟后我会提醒你收获。（施肥为可选加速，不是必需）': 'Watering is done and growth has begun! It will bloom for you very soon, and I\'ll let you know when it\'s ready to harvest. (Fertilizer is optional, not required.)',
    '知道了，等花开': 'Got it, wait for bloom',
    '第一朵花开了！去收获吧': 'Your first bloom is ready!',
    '生命种子已经成熟！点击发光的花朵或「收获」按钮，收下你的第一朵花。': 'Your first flower has bloomed! Tap the glowing flower or the "Harvest" button to collect it.',
    '第一朵花收获成功！你的花园正式苏醒啦。': 'First bloom harvested! Your garden is officially awake.',
    '第一朵花收获成功！': 'First flower harvested!',
    '晚星想对你说': 'A gentle note from Vesper',
    '欢迎来到真正的花屿。': 'Welcome to the real Bloomtopia.',
    '你刚刚跳过了序章，但丝毫不影响你继续种花。这盆花是你亲手种下、浇灌并收获的——晚星一直在花影里看着你，也很为你开心。': 'You skipped the prologue, and that\'s perfectly fine. You planted, watered, and harvested this flower all on your own—and Vesper has been quietly cheering for you among the petals.',
    '领取晚星回礼（可选）': 'Claim Vesper\'s gift (optional)',
    '晚星回礼已领取': 'Vesper\'s gift claimed',
    '去逛逛': 'Keep exploring',
    '谢谢你喜欢第一朵花。晚星说，花屿的每一片花瓣，都会记得你的手温。': 'Thank you for nurturing the first bloom. Vesper says every petal in Bloomtopia remembers the warmth of your hands.',
    '回礼暂时没领成功，稍后再试也没关系。': 'The gift couldn\'t be claimed right now. You can try again later—no rush.',
    '最小化': 'Minimize',
    '打开种子袋': 'Open Seed Bag',
    '背包里暂时没有可播种的种子，已为你打开种子袋；若为空可去种子铺选购。': 'No plantable seeds in your bag right now. Opening your Seed Bag—if it\'s empty, you can visit the Seed Shop.'
  };
  try {
    window.BLOOM_L10N_EXTRA = window.BLOOM_L10N_EXTRA || {};
    Object.keys(GUIDE_EN).forEach((k) => {
      if (!window.BLOOM_L10N_EXTRA[k]) window.BLOOM_L10N_EXTRA[k] = GUIDE_EN[k];
    });
  } catch (err) { /* 忽略词典预注入失败 */ }

  const T = (zh, vars) => {
    let out = window.BloomI18n ? window.BloomI18n.t(zh) : zh;
    try {
      const en = window.BloomI18n ? window.BloomI18n.getLang() === 'en' : false;
      if (en && out === zh && GUIDE_EN[zh]) out = GUIDE_EN[zh];
    } catch (err) { /* 忽略 */ }
    if (Array.isArray(vars)) {
      vars.forEach((v, i) => { out = String(out).replace(new RegExp('\\{' + i + '\\}', 'g'), String(v)); });
    }
    return out;
  };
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
  let prologueAutoOpening = false;
  let prologueAutoBlockedUntil = 0;
  let storyCoachPausedForManual = false;
  let lastGrowthPollAt = 0;
  let growthPollInFlight = false;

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
    if (!job || job.deadAt || job.state === 'DEAD') return false;
    // 未首次浇水激活的休眠种子不会成熟（服务端每次刷新会重置 startedAt/finishesAt）
    if (job.waterActivated === false) return false;
    if (job.canHarvest === true || job.ready === true || job.state === 'READY' || job.status === 'READY') return true;
    if (typeof gardenStageForJob === 'function') {
      try {
        return gardenStageForJob(job, currentNow()).ready;
      } catch (err) {
        /* 回退 */
      }
    }
    const fin = job.finishesAt ? new Date(job.finishesAt).getTime() : NaN;
    return !Number.isNaN(fin) && currentNow() >= fin;
  }

  function storyRemaining(job) {
    if (!job || job.waterActivated === false) return 0;
    if (job.finishesAt) {
      const fin = new Date(job.finishesAt).getTime();
      if (!Number.isNaN(fin)) return Math.max(0, fin - currentNow());
    }
    return 0;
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
    if (!job || job.deadAt || job.state === 'DEAD') return 'plant';
    if (jobReady(job)) return 'harvest';
    if (job.waterActivated === true) return 'waiting';
    return 'care';
  }

  function clearStoryNotify() {
    /* 浏览器通知由统一循环判断，无需额外定时器 */
  }

  function scheduleAutoPrologue() {
    try {
      if (prologueAutoOpening || Date.now() < prologueAutoBlockedUntil) return;
      if (window.BloomCinematic && typeof window.BloomCinematic.isOpen === 'function' && window.BloomCinematic.isOpen()) return;
      if (!window.BloomCinematic || typeof window.BloomCinematic.open !== 'function') return;
      const st = loadStory();
      if (!st || st.phase !== 'intro') return;
      prologueAutoOpening = true;
      window.BloomCinematic.open({
        isReplay: false,
        auto: true,
        onFinish: (info) => {
          prologueAutoOpening = false;
          handleCinePrologueFinish(info || { skipped: true });
        },
        onClose: () => {
          prologueAutoOpening = false;
          prologueAutoBlockedUntil = Date.now() + 15000;
        }
      });
    } catch (err) {
      prologueAutoOpening = false;
    }
  }

  function pollGardenGrowth() {
    try {
      const st = loadStory();
      if (!st || (st.phase !== 'care' && st.phase !== 'waiting' && st.phase !== 'harvest')) return;
      if (typeof mode !== 'undefined' && mode === 'demo') return;
      if (growthPollInFlight || Date.now() - lastGrowthPollAt < 2500) return;
      let reqFn = null;
      if (window.BT && typeof window.BT.api === 'function') reqFn = () => window.BT.api('GET', '/garden');
      else if (typeof apiAdapter !== 'undefined' && apiAdapter && typeof apiAdapter.request === 'function' && apiAdapter.token) {
        reqFn = () => apiAdapter.request('GET', '/garden');
      }
      if (!reqFn) return;
      lastGrowthPollAt = Date.now();
      growthPollInFlight = true;
      Promise.resolve(reqFn()).then((res) => {
        growthPollInFlight = false;
        if (!res || !Array.isArray(res.plots)) return;
        if (typeof view !== 'undefined' && view && view.garden) {
          view.garden.plots = res.plots;
          if (res.zoneSlots) view.garden.zoneSlots = res.zoneSlots;
          if (res.flowers) view.garden.flowers = res.flowers;
          if (res.decorations) view.garden.decorations = res.decorations;
          if (res.decorationSlots !== undefined) view.garden.decorationSlots = res.decorationSlots;
        }
        const beforePhase = st.phase;
        const prevPlot = res.plots.find((p) => Number(p.index) === Number(st.plotIndex));
        const prevJobState = prevPlot && prevPlot.job ? String(prevPlot.job.state || '') : '';
        reconcileStory();
        const after = loadStory();
        if (after && (after.phase !== beforePhase || (after.phase === 'harvest' && prevJobState !== 'READY'))) {
          if (window.BT && typeof window.BT.renderContent === 'function' && !window.BT.modal) {
            try { window.BT.renderContent(); } catch (err) { /* 忽略 */ }
          }
          refreshOverlay();
        }
      }).catch(() => { growthPollInFlight = false; });
    } catch (err) {
      growthPollInFlight = false;
    }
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
      scheduleAutoPrologue();
      return;
    }
    if (state.phase === 'plant') {
      // 严格等待真实播种回调 onGardenPlanted 推进到 care，避免场上已有地块/旧快照抢走 1/5 引导
      lastStoryPhase = state.phase;
      return;
    }

    if (state.phase === 'care' || state.phase === 'waiting' || state.phase === 'harvest') {
      if (!job || job.deadAt || job.state === 'DEAD') {
        if (state.phase === 'harvest') {
          state.phase = 'completed';
          // 保留原 epilogueSeen（正常看完序章为 true，不弹打断卡；跳过早为 false，给温和欢迎卡）
          state.epilogueSeen = state.epilogueSeen === true;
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
              safeToast(T('花开了！回花园收获第一朵花吧'));
              if (typeof activeTab !== 'undefined' && activeTab !== 'garden') {
                showBrowserNotification(T('花开了！'), T('你在院子里种下的花成熟了，快回花园收获第一朵花吧。'));
              }
            }
          }
        } else if (derived === 'waiting' || state.phase === 'waiting' || state.watered) {
          // 浇水激活即推进 waiting（单向推进，不因过期快照回退导致闪烁/卡死），施肥可选
          if (state.phase !== 'waiting' || !state.watered) {
            state.phase = 'waiting';
            state.watered = true;
            storyWaitingDismissed = false;
            changed = true;
          }
        } else {
          // 尚未浇水激活：停留在 care 提示浇水
          if (state.phase !== 'care') {
            state.phase = 'care';
            changed = true;
          }
        }
      }
      if (changed) saveStory(state);
      // 收获完成不再调用会覆盖 phase/epilogueSeen 的 opening/complete，仅重试未完成的上报
      if (changed && state.phase === 'completed' && state.pendingSync) {
        try { window.BloomOpeningSync?.retryPending?.(); } catch (err) { /* 忽略 */ }
      }
      if (lastStoryPhase !== state.phase) storyCoachPausedForManual = false;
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

  function findAnchorEl(sel) {
    if (!sel) return null;
    try {
      const parts = String(sel).split(',');
      for (let i = 0; i < parts.length; i++) {
        const s = parts[i].trim();
        if (!s) continue;
        const el = document.querySelector(s);
        if (el) return el;
      }
    } catch (err) { /* 忽略 */ }
    return null;
  }

  function modernPlotNodeSel(index) {
    if (index === null || index === undefined || Number.isNaN(Number(index))) return '';
    return `.bt-plot-node[data-plot-idx="${Number(index)}"]`;
  }

  // ---------- 引导内容配置 ----------
  function storyHint(state) {
    const job = storyJob(state);
    const plotIndex = state.plotIndex;
    if (state.phase === 'plant') {
      const armed = !!(window.BT && window.BT.state && window.BT.state.armedSeed);
      const seedTrayOpen = !!(window.BT && window.BT.state && window.BT.state.tray === 'seeds');
      const potsTrayOpen = !!(window.BT && window.BT.state && window.BT.state.tray === 'pots');
      const base = { stepText: '1/5', icon: '🌱', dim: false, skipAction: 'story-skip' };
      if (armed) {
        return Object.assign(base, {
          title: T('种子已拿好，点花盆种下'),
          detail: T('现在点击草坪上的空花盆，就能把种子种下去啦！'),
          anchor: '.bt-plot-node:not(.bt-bare-slot), .bt-plot-node',
          primaryTitle: T('帮我种下'),
          primaryAction: 'story-quick-plant',
        });
      }
      if (potsTrayOpen) {
        return Object.assign(base, {
          icon: '🪴',
          title: T('花盆需要先就位'),
          detail: T('先在草坪空位放好一个花盆（点下方「花盆架」选一个），再种下生命种子。'),
          anchor: '[data-guide-id="dock-pots"]',
          primaryTitle: T('帮我种下'),
          primaryAction: 'story-quick-plant',
        });
      }
      if (seedTrayOpen) {
        return Object.assign(base, {
          title: T('挑一颗种子种进花盆'),
          detail: T('点选下方种子袋里的一颗花种，再点击草坪上有花盆的位置种下。也可以点「帮我种下」。'),
          anchor: '.bt-tray [data-drag-seed], [data-guide-id="dock-seeds"]',
          primaryTitle: T('帮我种下'),
          primaryAction: 'story-quick-plant',
        });
      }
      return Object.assign(base, {
        title: T('种下第一颗生命种子'),
        detail: T('生命种子已经准备好了。打开下方「种子袋」选一颗花种，再点草坪上的空花盆种下；也可以直接点「帮我种下」。'),
        anchor: '[data-guide-id="dock-seeds"], [data-guide="garden-sprout"], [data-guide="garden-sow"]',
        primaryTitle: T('帮我种下'),
        primaryAction: 'story-quick-plant',
      });
    }
    if (state.phase === 'care') {
      if (!job || plotIndex === null || plotIndex === undefined) return null;
      if (!state.watered) {
        const waterVisible = findAnchorEl('[data-guide-id="care-water"]:not([disabled]), [data-guide="garden-water"]:not([disabled])');
        const plotSel = modernPlotNodeSel(plotIndex) || '.bt-plot-node';
        return {
          stepText: '2/5',
          icon: '💧',
          title: T('给生命种子浇水'),
          detail: waterVisible
            ? T('点击「浇水」唤醒种子生长。浇水后种子就会开始生长，施肥完全可选、不影响开花！')
            : T('点击这盆正在等待的种子，选择「浇水」。浇水即可唤醒生长，施肥可选。'),
          anchor: waterVisible
            ? '[data-guide-id="care-water"]:not([disabled]), [data-guide="garden-water"]:not([disabled])'
            : `${plotSel}, #bt-watering-can-btn`,
          primaryTitle: T('帮我浇水'),
          primaryAction: 'story-water-now',
          skipAction: 'story-skip',
          dim: false,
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
          title: T('生命种子正在为你发芽'),
          detail: T('浇水完成，种子已经开始生长！很快就会为你开出第一朵花，成熟后我会提醒你收获。（施肥为可选加速，不是必需）'),
          anchor: null,
          primaryTitle: T('知道了，等花开'),
          primaryAction: 'story-waiting-dismiss',
          skipTitle: T('最小化'),
          skipAction: 'story-waiting-dismiss',
          dim: false,
        };
      }
      return { type: 'pill', plotIndex };
    }
    if (state.phase === 'harvest') {
      const harvestVisible = findAnchorEl('[data-guide-id="care-harvest"], [data-guide="garden-harvest"]');
      const plotSel = modernPlotNodeSel(plotIndex) || '.bt-plot-node';
      return {
        stepText: '5/5',
        icon: '✨',
        title: T('第一朵花开了！去收获吧'),
        detail: T('生命种子已经成熟！点击发光的花朵或「收获」按钮，收下你的第一朵花。'),
        anchor: harvestVisible
          ? '[data-guide-id="care-harvest"], [data-guide="garden-harvest"]'
          : `${plotSel}, [data-guide="garden-harvest"]`,
        primaryTitle: T('去收获'),
        primaryAction: 'story-open-plot',
        skipAction: 'story-skip',
        dim: false,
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
      <div class="guide-card" style="top:${top}px" role="dialog" aria-modal="false" aria-label="${esc(cfg.title)}">
        <div class="guide-card-head">
          <span class="guide-icon">${esc(cfg.icon || '✨')}</span>
          <strong class="guide-title">${esc(cfg.title)}</strong>
          <span class="guide-step">${esc(cfg.stepText || '')}</span>
        </div>
        <p class="guide-detail">${esc(cfg.detail)}</p>
        <div class="guide-actions">
          <button class="guide-skip" data-guide-action="${esc(cfg.skipAction || 'story-skip')}">${esc(cfg.skipTitle || T('跳过引导'))}</button>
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
    prologueAutoOpening = false;
    if (info.isReplay || info.closedOnly) {
      // 重温或纯关闭：不改变任何引导 phase
      overlaySig = '';
      refreshOverlay();
      return;
    }
    if (info.autoSkipped) {
      // 服务端已完成过序章，已由 applyServerSeen 写入本地
      overlaySig = '';
      reconcileStory();
      refreshOverlay();
      return;
    }
    // cinematic.js 已写入 phase:'plant' 并上报服务端（keepLocalPhase）。这里做幂等兜底，绝不改成 completed。
    const state = loadStory() || {};
    state.phase = 'plant';
    state.plotIndex = null;
    state.watered = false;
    state.fertilized = false;
    state.epilogueSeen = info.epilogueSeen !== undefined ? !!info.epilogueSeen : !info.skipped;
    state.epilogueCardShown = false;
    saveStory(state);
    writeJSON('bloom.guestNudgeUntil', Date.now() + 30 * 60 * 1000);
    storyWaitingDismissed = false;
    storyCoachPausedForManual = false;
    lastStoryPhase = 'plant';
    overlaySig = '';
    try {
      if (typeof activeTab !== 'undefined' && activeTab !== 'garden') {
        if (window.BT && typeof window.BT.go === 'function') window.BT.go('garden');
        else activeTab = 'garden';
      }
    } catch (err) { /* 忽略 */ }
    reconcileStory();
    refreshOverlay();
  }

  window.BloomStoryGuards = {
    canShowGuestBanner() {
      try {
        if (typeof view === 'undefined' || !view || !view.account || !view.account.isGuest) return false;
        const state = loadStory();
        // 第一朵花与序章惊喜完成前，绝不展示注册横幅；未看尾声/欢迎卡前也不展示
        if (!state || (state.phase !== 'completed' && state.phase !== 'skipped')) return false;
        if (!state.epilogueSeen) return false;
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

  function welcomeCardHtml(state) {
    const key = state.flowerKey || 'stardust_pea';
    const claimed = !!state.epilogueRewardClaimed;
    const giftBtn = claimed
      ? `<button class="guide-primary" type="button" disabled style="opacity:.65;">✓ ${esc(T('晚星回礼已领取'))}</button>`
      : `<button class="guide-skip" type="button" data-guide-action="story-claim-bloom-reward" style="color:#ffe3a1;">🎁 ${esc(T('领取晚星回礼（可选）'))}</button>`;
    let artInner = '';
    try {
      if (typeof flowerSvg === 'function') artInner = flowerSvg(key, { stage: 'bloom' });
    } catch (err) { artInner = ''; }
    return `
      <div class="guide-card" style="top:88px;pointer-events:auto;" role="dialog" aria-modal="false" aria-label="${esc(T('欢迎来到真正的花屿。'))}">
        <div class="guide-card-head">
          <span class="guide-icon">🌸</span>
          <strong class="guide-title">${esc(T('欢迎来到真正的花屿。'))}</strong>
        </div>
        <div style="display:flex;gap:12px;align-items:center;margin-top:10px;">
          <div style="width:64px;height:64px;flex:none;">${artInner}</div>
          <p class="guide-detail" style="margin:0;">${esc(T('你刚刚跳过了序章，但丝毫不影响你继续种花。这盆花是你亲手种下、浇灌并收获的——晚星一直在花影里看着你，也很为你开心。'))}</p>
        </div>
        <div class="guide-actions" style="margin-top:12px;flex-wrap:wrap;">
          ${giftBtn}
          <span class="guide-spacer"></span>
          <button class="guide-primary" type="button" data-guide-action="story-epilogue-close">${esc(T('去逛逛'))}</button>
        </div>
      </div>`;
  }

  function waitingPillHtml() {
    return `<button class="garden-story-pill" data-guide-action="story-waiting-expand">🌱 ${esc(T('生命种子成长中 ·'))} <span data-guide-pill-time>--:--</span> ›</button>`;
  }

  function computeOverlay() {
    if (typeof view === 'undefined' || !view) return null;
    const tab = typeof activeTab !== 'undefined' ? activeTab : 'garden';

    if (tab === 'garden') {
      const state = loadStory();
      if (!state) return null;
      if (state.phase === 'intro') return null; // 序章由 BloomCinematic.open 全屏打开
      if (state.phase === 'skipped') return null;
      if (state.phase === 'completed') {
        const hasModal = !!(window.harvestReveal || window.bloomActionItem || window.sceneDetailOpen || window.sceneGalleryOpen || window.labClaimResult || window.shopConfirmItem || window.authModal || window.rewardReveal);
        // 正常看完序章（epilogueSeen=true）不强行打断；跳过序章且未弹过欢迎卡时给温和欢迎卡
        if (state.epilogueSeen || state.epilogueCardShown || hasModal) return null;
        return {
          kind: 'welcome',
          sig: `welcome:${state.flowerKey || 'stardust_pea'}:${state.epilogueRewardClaimed ? 1 : 0}:${LANG()}`,
          html: welcomeCardHtml(state),
          state,
        };
      }
      if (storyCoachPausedForManual) return null;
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
    if (!overlay) {
      if (root.innerHTML !== '') root.innerHTML = '';
      overlaySig = '';
      lastScrollKey = '';
      return;
    }

    if (overlay.sig !== overlaySig) {
      overlaySig = overlay.sig;
      root.innerHTML = overlay.html;
      const cfg = overlay.cfg;
      if (cfg && cfg.scrollAnchor) {
        const scrollKey = overlay.sig;
        if (lastScrollKey !== scrollKey) {
          lastScrollKey = scrollKey;
          setTimeout(() => {
            const anchor = findAnchorEl(cfg.anchor);
            if (anchor && anchor.scrollIntoView) {
              anchor.scrollIntoView({ block: 'center', behavior: 'smooth' });
            }
            setTimeout(() => positionOverlay(overlay), 420);
          }, 180);
        }
      } else {
        lastScrollKey = '';
      }
    }

    positionOverlay(overlay);
  }

  function positionOverlay(overlay) {
    if (!overlay) return;
    const root = guideRootEl();
    if (!root) return;
    const barEl = document.querySelector('.bt-topbar, #bt-topbar, .app-topbar');
    const barBottom = barEl ? Math.max(0, barEl.getBoundingClientRect().bottom) : 0;
    const minCardTop = barBottom + 12;
    if (overlay.kind === 'welcome') {
      const welcomeCard = root.querySelector('.guide-card');
      if (welcomeCard) {
        const curTop = parseFloat(welcomeCard.style.top) || 88;
        const nextTop = Math.max(curTop, Math.round(minCardTop));
        if (Math.round(parseFloat(welcomeCard.style.top) || 0) !== nextTop) welcomeCard.style.top = `${nextTop}px`;
      }
      return;
    }
    if (overlay.kind === 'intro' || overlay.kind === 'epilogue') return;

    if (overlay.kind === 'pill') {
      const pillTime = root.querySelector('[data-guide-pill-time]');
      if (pillTime && overlay.state) {
        const job = storyJob(overlay.state);
        if (job) pillTime.textContent = formatRemaining(storyRemaining(job));
      }
      return;
    }

    const cfg = overlay.cfg || {};
    const cardEl = root.querySelector('.guide-card');
    const spotlight = root.querySelector('[data-guide-spot]');
    const ring = root.querySelector('[data-guide-ring]');
    const blockers = root.querySelector('[data-guide-blockers]');
    if (!spotlight || !ring || !blockers) return;

    const anchor = cfg.anchor ? findAnchorEl(cfg.anchor) : null;
    const rect = anchor ? anchor.getBoundingClientRect() : null;
    const rectValid = !!(rect && rect.width > 0 && rect.height > 0);

    if (cardEl) {
      const cardH = cardEl.offsetHeight || 140;
      let cardTopPos = Math.max(Number(cfg.cardTop) || 76, minCardTop);
      if (rectValid) {
        const centerY = rect.top + rect.height / 2;
        if (centerY < window.innerHeight * 0.5) {
          // 目标在上半屏 -> 卡片放到下半屏（避开底部导航与顶栏）
          const bottomFit = window.innerHeight - cardH - 96;
          cardTopPos = Math.max(minCardTop, bottomFit);
        } else {
          // 目标在下半屏 -> 优先放目标上方；放不下时贴顶栏下方，绝不钻到顶栏底下
          const aboveTop = rect.top - cardH - 14;
          cardTopPos = aboveTop >= minCardTop ? aboveTop : minCardTop;
        }
      }
      cardTopPos = Math.min(cardTopPos, Math.max(minCardTop, window.innerHeight - cardH - 24));
      cardEl.style.animation = 'none';
      cardEl.style.top = `${Math.round(cardTopPos)}px`;
    }

    if (!rectValid) {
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

    spotlight.style.display = cfg.dim === false ? 'none' : 'block';
    spotlight.style.left = `${hole.left}px`;
    spotlight.style.top = `${hole.top}px`;
    spotlight.style.width = `${hole.width}px`;
    spotlight.style.height = `${hole.height}px`;

    ring.style.display = 'block';
    ring.style.left = `${hole.left}px`;
    ring.style.top = `${hole.top}px`;
    ring.style.width = `${hole.width}px`;
    ring.style.height = `${hole.height}px`;

    blockers.style.display = cfg.dim === false ? 'none' : 'block';
    if (cfg.dim === false) return;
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

  async function storyQuickPlant() {
    const state = loadStory();
    if (!state || state.phase !== 'plant') return;
    try {
      const seeds = ((view && view.breeding && view.breeding.seeds) || []).filter((sd) => !sd.consumedAt && sd.id);
      const plots = ((view && view.garden && view.garden.plots) || []).filter((p) => p.unlocked !== false && !p.job);
      const curZone = (window.BT && window.BT.state && window.BT.state.zone) || 'main';
      const freePotted = plots.filter((p) => p.placedPotKey);
      let plot = freePotted.find((p) => (p.zone || 'main') === curZone) || freePotted[0] || null;
      if (!seeds.length) {
        if (window.BT && window.BT.state) {
          window.BT.state.tray = 'seeds';
          if (typeof window.BT.renderContent === 'function') window.BT.renderContent();
        }
        safeToast(T('背包里暂时没有可播种的种子，已为你打开种子袋；若为空可去种子铺选购。'), false);
        return;
      }
      if (!plot && window.BT && typeof window.BT.api === 'function') {
        const barePlots = plots.filter((p) => p.unlocked !== false && !p.job && !p.placedPotKey);
        const bare = barePlots.find((p) => (p.zone || 'main') === curZone) || barePlots[0];
        if (bare) {
          try {
            const potKey = (typeof window.BT.potEntry === 'function' && window.BT.potEntry(window.BT.state && window.BT.state.selectedPotKey).key) || 'pot_clay_basic';
            const placeReq = () => window.BT.api('POST', `/garden/plots/${bare.index}/place-pot`, { potKey });
            if (typeof window.BT.act === 'function') await window.BT.act(placeReq, null);
            else await placeReq();
            const nowFree = ((view && view.garden && view.garden.plots) || []).filter((p) => p.unlocked !== false && !p.job && p.placedPotKey);
            plot = nowFree.find((p) => (p.zone || 'main') === curZone) || nowFree[0] || null;
          } catch (err) {}
        }
      }
      if (!plot) {
        if (window.BT && window.BT.state) {
          window.BT.state.tray = 'pots';
          if (typeof window.BT.renderContent === 'function') window.BT.renderContent();
        }
        return;
      }
      if (window.BT && typeof window.BT.plantSeedIntoPlot === 'function') {
        const zone = plot.zone || 'main';
        if (window.BT.state && zone !== window.BT.state.zone && typeof window.BT.switchZone === 'function') {
          try { window.BT.switchZone(zone); } catch (err) { /* 忽略 */ }
        }
        const seed = seeds[0];
        const ok = await window.BT.plantSeedIntoPlot(Number(plot.index), { seedId: seed.id, flowerKey: seed.speciesKey });
        if (ok) return;
      }
      // 兜底：打开空盆选种弹窗或种子袋
      window.selectedPlotIndex = Number(plot.index);
      if (window.BT) {
        if (window.BT.state) window.BT.state.selectedPlotIndex = Number(plot.index);
        if (typeof window.BT.openModal === 'function') window.BT.openModal({ type: 'seedPicker', plotIndex: Number(plot.index) });
        else if (typeof window.BT.renderContent === 'function') window.BT.renderContent();
      }
    } catch (err) { /* 忽略 */ }
    overlaySig = '';
    refreshOverlay();
  }

  async function storyWaterNow() {
    const state = loadStory();
    if (!state || state.phase !== 'care' || state.plotIndex === null || state.plotIndex === undefined) return;
    const idx = Number(state.plotIndex);
    const btn = findAnchorEl('[data-guide-id="care-water"]:not([disabled]), [data-guide="garden-water"]:not([disabled])');
    if (window.BT && typeof window.BT.carePlot === 'function') {
      try {
        await window.BT.carePlot(idx, 'water');
        // BT.carePlot 成功后会触发 onGardenAction；兜底再对账一次服务端状态
        reconcileStory();
        refreshOverlay();
        return;
      } catch (err) { /* 忽略，继续 DOM 按钮兜底 */ }
    }
    if (btn && typeof btn.click === 'function') {
      btn.click();
      return;
    }
    try {
      if (typeof carePlot === 'function') { carePlot('water'); return; }
    } catch (err) { /* 忽略 */ }
  }

  async function storyClaimBloomReward(btnEl) {
    const state = loadStory();
    if (!state || state.epilogueRewardClaimed) return;
    if (btnEl) btnEl.disabled = true;
    try {
      let res = null;
      if (window.BT && typeof window.BT.api === 'function') res = await window.BT.api('POST', '/story/prologue/bloom-reward', {});
      else if (typeof apiAdapter !== 'undefined' && apiAdapter && typeof apiAdapter.request === 'function') {
        res = await apiAdapter.request('POST', '/story/prologue/bloom-reward', {});
      }
      const cur = loadStory() || state;
      cur.epilogueRewardClaimed = true;
      saveStory(cur);
      const coins = res && (res.coins ?? (res.reward && res.reward.coins));
      const seedKeys = res && (res.seeds || (res.reward && res.reward.seeds));
      let msg = T('晚星回礼已领取');
      if (coins || (Array.isArray(seedKeys) && seedKeys.length)) {
        msg += coins ? ` · +${coins} ` : '';
        msg += (Array.isArray(seedKeys) && seedKeys.length) ? `🌱×${seedKeys.length}` : '';
      }
      safeToast(msg, false);
      try {
        if (typeof reload === 'function') await reload();
        if (window.BT && typeof window.BT.renderContent === 'function' && !window.BT.modal) window.BT.renderContent();
      } catch (err) { /* 忽略 */ }
    } catch (err) {
      // 失败静默友好提示，不阻断卡片关闭与继续游玩
      safeToast(T('回礼暂时没领成功，稍后再试也没关系。'), false);
    }
    overlaySig = '';
    refreshOverlay();
  }

  // ---------- 动作处理 ----------
  function handleGuideAction(action, btnEl) {
    const state = loadStory();
    if (action === 'story-quick-plant') { storyQuickPlant(); return; }
    if (action === 'story-water-now') { storyWaterNow(); return; }
    if (action === 'story-claim-bloom-reward') { storyClaimBloomReward(btnEl); return; }
    if (action === 'story-waiting-expand') {
      storyWaitingDismissed = false;
      overlaySig = '';
      refreshOverlay();
      return;
    }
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
        state.epilogueSeen = true;
        saveStory(state);
      }
      if (state && state.pendingSync) {
        try { window.BloomOpeningSync?.retryPending?.(); } catch (err) { /* 忽略 */ }
      }
      clearStoryNotify();
      overlaySig = '';
      refreshOverlay();
      return;
    }
    if (action === 'story-open-plot') {
      if (state && state.plotIndex !== null && state.plotIndex !== undefined) {
        const idx = Number(state.plotIndex);
        window.selectedPlotIndex = idx;
        window.pendingSpot = null;
        if (window.BT) {
          if (window.BT.state) window.BT.state.selectedPlotIndex = idx;
          if (typeof window.BT.selectPlotAndMaybeOpen === 'function') {
            try { window.BT.selectPlotAndMaybeOpen(idx); } catch (err) { /* 忽略 */ }
          } else if (typeof window.BT.renderContent === 'function') {
            try { window.BT.renderContent(); } catch (err) { /* 忽略 */ }
          }
        } else {
          try { if (typeof renderContent === 'function') renderContent(); } catch (err) { /* 忽略 */ }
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
        state.epilogueCardShown = true;
        saveStory(state);
      }
      try { window.BloomOpeningSync?.retryPending?.(); } catch (err) { /* 忽略 */ }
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
    if (index !== null && typeof index === 'object') index = index.index != null ? index.index : index.plotIndex;
    const idx = Number(index);
    if (Number.isNaN(idx)) return;
    const active = state.phase === 'plant'
      || (state.phase === 'care' && !state.watered && Number(state.plotIndex) === idx);
    if (!active) return;
    // 只摆放了空花盆（还没播种）时不推进到 care，避免来回抖动
    try {
      if (typeof view !== 'undefined' && view && view.garden) {
        const plot = (view.garden.plots || []).find((p) => Number(p.index) === idx);
        if (plot && !plot.job) return;
      }
    } catch (err) { /* 忽略 */ }
    state.phase = 'care';
    state.plotIndex = idx;
    state.watered = false;
    state.fertilized = false;
    storyWaitingDismissed = false;
    storyCoachPausedForManual = false;
    saveStory(state);
    window.selectedPlotIndex = idx;
    window.pendingSpot = null;
    if (window.BT && window.BT.state) window.BT.state.selectedPlotIndex = idx;
    lastStoryPhase = state.phase;
    overlaySig = '';
    refreshOverlay();
  }

  function onGardenAction(type, index) {
    const state = loadStory();
    if (!state || (state.phase !== 'care' && state.phase !== 'waiting')) return;
    if (Number(state.plotIndex) !== Number(index)) return;
    if (type === 'water') state.watered = true;
    if (type === 'fertilize') state.fertilized = true;
    // 浇水成功即推进到 waiting，施肥可选不强求
    if (state.watered && type === 'water') {
      state.phase = 'waiting';
      storyWaitingDismissed = false;
      requestNotifyPermission();
    }
    lastStoryPhase = state.phase;
    saveStory(state);
    overlaySig = '';
    refreshOverlay();
  }

  function onGardenHarvested(first, second) {
    const state = loadStory();
    if (!state) return;
    const active = state.phase === 'care' || state.phase === 'waiting' || state.phase === 'harvest';
    if (!active) return;
    let reveal = null;
    let idx = null;
    if (typeof first === 'number' || (typeof first === 'string' && first !== '' && !Number.isNaN(Number(first)))) {
      idx = Number(first);
      reveal = second && typeof second === 'object' ? second : null;
    } else if (first && typeof first === 'object') {
      reveal = first;
      if (first.index !== undefined && first.index !== null) idx = Number(first.index);
      else if (window.BT && window.BT.modal && window.BT.modal.plotIndex !== undefined && window.BT.modal.plotIndex !== null) idx = Number(window.BT.modal.plotIndex);
    }
    if (idx !== null && state.plotIndex !== null && state.plotIndex !== undefined && Number(state.plotIndex) !== idx) {
      return; // 收获的是其它花盆，不打断当前引导目标
    }
    const prevEpilogueSeen = state.epilogueSeen === true;
    state.phase = 'completed';
    state.flowerKey = (reveal && (reveal.flowerKey || (reveal.flower && reveal.flower.key))) || state.flowerKey || 'stardust_pea';
    state.plotIndex = idx !== null ? idx : state.plotIndex;
    state.epilogueCardShown = false;
    state.epilogueSeen = prevEpilogueSeen ? true : false;
    lastStoryPhase = state.phase;
    saveStory(state);
    if (state.pendingSync) {
      try { window.BloomOpeningSync?.retryPending?.(); } catch (err) { /* 忽略 */ }
    }
    clearStoryNotify();
    overlaySig = '';
    refreshOverlay();
    if (prevEpilogueSeen) {
      // 正常看完序章：不强行弹尾声卡，只 toast 首花收获成功
      safeToast(T('第一朵花收获成功！你的花园正式苏醒啦。'), false);
    } else {
      safeToast(T('第一朵花收获成功！'), false);
    }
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
      state.epilogueCardShown = true;
      saveStory(state);
      if (state.pendingSync) {
        try { window.BloomOpeningSync?.retryPending?.(); } catch (err) { /* 忽略 */ }
      }
    }
    overlaySig = '';
    refreshOverlay();
  }

  function suppressBtGuideIfNeeded() {
    try {
      if (!window.BTGuide || storyCoachPausedForManual) return;
      const st = loadStory();
      if (!st) return;
      if (st.phase === 'intro' || st.phase === 'plant' || st.phase === 'care' || st.phase === 'waiting' || st.phase === 'harvest') {
        if (typeof window.BTGuide.isDone === 'function' && !window.BTGuide.isDone() && typeof window.BTGuide.markDone === 'function') {
          window.BTGuide.markDone();
        }
        if (window.BTGuide.active && typeof window.BTGuide.closeGuide === 'function') window.BTGuide.closeGuide();
      }
    } catch (err) { /* 忽略 */ }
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
      reconcileStory();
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
    clearOverlay() {
      storyCoachPausedForManual = true;
      overlaySig = '';
      refreshOverlay();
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
      handleGuideAction(target.dataset.guideAction, target);
    },
    true,
  );

  // 周期循环：等待倒计时、成熟对账、位置跟随、服务端生长状态轮询
  setInterval(() => {
    if (typeof view === 'undefined' || !view) return;
    suppressBtGuideIfNeeded();
    reconcileStory();
    pollGardenGrowth();
    checkLabReadyNotifications();
    refreshOverlay();
  }, 400);

  window.addEventListener('resize', () => refreshOverlay());
  window.addEventListener('scroll', () => refreshOverlay(), true);
})();
