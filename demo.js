// 演示模式：全部逻辑在浏览器本地运行，数据保存在 localStorage
function makeLedger(currency, delta, reason, refType, refId, createdAt) {
  return {
    id: uid(),
    currency,
    delta,
    reason,
    refType: refType || null,
    refId: refId || null,
    createdAt: createdAt || new Date().toISOString(),
  };
}

function demoGrowSeconds(flower) {
  return Math.min(10, Math.max(3, Math.round(flower.growSeconds / 10)));
}

// ---- 演示模式：品级 / 花市 / 赠礼 辅助 ----

function demoDailyMultiplier(flowerKey) {
  const day = new Date().getDate();
  let h = 0;
  for (const ch of String(flowerKey || '')) h = (h * 31 + ch.charCodeAt(0)) % 97;
  return Number((0.9 + ((day * 7 + h) % 26) / 100).toFixed(2));
}

function demoUnitPrice(flowerKey, grade) {
  const g = parseGrade(grade);
  if (g === 'LEGENDARY') return 0;
  const flower = flowerByKey(flowerKey);
  const meta = GRADE_META[g];
  const factor = Math.min(2.2, Math.max(0.7, (Number(flower.yieldCoins) || 15) / 30));
  const quality = g === 'COMMON' ? 70 : g === 'UNCOMMON' ? 82 : 92;
  const qualityFactor = 0.8 + quality / 250;
  return Math.max(1, Math.round(meta.basePrice * factor * qualityFactor * demoDailyMultiplier(flowerKey)));
}

function demoAddGraded(state, flowerKey, grade, qty = 1) {
  const g = parseGrade(grade);
  state.gradedBlooms = state.gradedBlooms || {};
  state.gradedBlooms[flowerKey] = state.gradedBlooms[flowerKey] || {};
  state.gradedBlooms[flowerKey][g] = (state.gradedBlooms[flowerKey][g] || 0) + qty;
  state.blooms[flowerKey] = (state.blooms[flowerKey] || 0) + qty;
}

function demoTakeGraded(state, flowerKey, qty, gradePreference) {
  const buckets = state.gradedBlooms?.[flowerKey] || {};
  const order = gradePreference
    ? [parseGrade(gradePreference)]
    : ['COMMON', 'UNCOMMON', 'RARE', 'LEGENDARY'];
  let remaining = qty;
  const taken = [];
  for (const g of order) {
    if (remaining <= 0) break;
    const have = Number(buckets[g] || 0);
    if (have <= 0) continue;
    const use = Math.min(have, remaining);
    buckets[g] = have - use;
    remaining -= use;
    taken.push({ grade: g, quantity: use });
  }
  if (remaining > 0) return null;
  state.blooms[flowerKey] = Math.max(0, (state.blooms[flowerKey] || 0) - qty);
  return taken;
}

function demoRollGrade(job) {
  let weights = { COMMON: 60, UNCOMMON: 20, RARE: 15, LEGENDARY: 5 };
  const seedGrade = job.seedGrade ? parseGrade(job.seedGrade) : null;
  if (!job.seedId && !seedGrade) {
    weights = { COMMON: 78, UNCOMMON: 22, RARE: 0, LEGENDARY: 0 };
  } else if (seedGrade === 'UNCOMMON') {
    weights = { COMMON: 35, UNCOMMON: 40, RARE: 21, LEGENDARY: 4 };
  } else if (seedGrade === 'RARE') {
    weights = { COMMON: 25, UNCOMMON: 35, RARE: 32, LEGENDARY: 8 };
  } else if (seedGrade === 'LEGENDARY') {
    weights = { COMMON: 5, UNCOMMON: 20, RARE: 40, LEGENDARY: 35 };
  }
  if (job.threeParents) { weights.RARE += 8; weights.LEGENDARY += 4; }
  const items = Array.isArray(job.items) ? job.items : [];
  if (items.includes('starlight_stabilizer')) { weights.RARE += 8; weights.LEGENDARY += 3; }
  if (items.includes('moonlight_nutrient')) { weights.RARE += 4; weights.LEGENDARY += 8; }
  const total = GRADE_ORDER.reduce((sum, g) => sum + (weights[g] || 0), 0);
  let roll = Math.random() * total;
  for (const g of GRADE_ORDER) {
    roll -= weights[g] || 0;
    if (roll <= 0) return g;
  }
  return 'COMMON';
}

function demoSeedMarket(state) {
  if (!state.market) state.market = { listings: [], auctions: [], recentSales: [] };
  const now = Date.now();
  if (!state.market.listings.length) {
    const mk = (id, sellerId, sellerName, flowerKey, grade, quantity, price, hours) => ({
      id,
      sellerId,
      sellerName,
      flowerKey,
      grade,
      quality: grade === 'RARE' ? 92 : grade === 'UNCOMMON' ? 84 : 72,
      quantity,
      askPrice: price,
      totalPrice: price * quantity,
      status: 'ACTIVE',
      createdAt: new Date(now - 3600 * 1000).toISOString(),
      expiresAt: new Date(now + hours * 3600 * 1000).toISOString(),
    });
    state.market.listings = [
      mk('demo-listing-1', 'demo-luna', 'Luna', 'moonbell', 'UNCOMMON', 2, Math.round(demoUnitPrice('moonbell', 'UNCOMMON') * 1.5), 72),
      mk('demo-listing-2', 'demo-xiaoman', '小满', 'ember_lily', 'COMMON', 3, Math.round(demoUnitPrice('ember_lily', 'COMMON') * 1.3), 72),
      mk('demo-listing-3', 'demo-aran', '阿岚', 'aurora_lily', 'RARE', 1, Math.round(demoUnitPrice('aurora_lily', 'RARE') * 1.6), 48),
    ];
  }
  if (!state.market.auctions.length) {
    state.market.auctions = [
      {
        id: 'demo-auction-1',
        sellerId: 'demo-aran',
        sellerName: '阿岚',
        flowerKey: 'suncrown_peony',
        grade: 'LEGENDARY',
        quality: 100,
        title: '日冕牡丹·首绽',
        startPrice: 2400,
        currentPrice: 2400,
        currentBidderId: null,
        currentBidderName: null,
        bidCount: 0,
        status: 'ACTIVE',
        createdAt: new Date(now - 1800 * 1000).toISOString(),
        endsAt: new Date(now + 24 * 3600 * 1000).toISOString(),
      },
    ];
  }
  if (!state.gifts.length) {
    state.gifts = [
      {
        id: 'demo-gift-1',
        direction: 'received',
        senderId: 'demo-luna',
        senderName: 'Luna',
        recipientId: 'demo-player',
        recipientName: 'Mira',
        flowerKey: 'moonbell',
        grade: 'UNCOMMON',
        quantity: 2,
        message: '谢谢你昨天来我的花园浇水，这两朵月铃花送给你！',
        cardTitle: '月光之约',
        flowerLanguage: '感谢与陪伴',
        vaseKey: '玻璃花器',
        accessoryKey: '月光缎带',
        status: 'PENDING',
        claimedAt: null,
        createdAt: new Date(now - 600 * 1000).toISOString(),
      },
      {
        id: 'demo-gift-2',
        direction: 'sent',
        senderId: 'demo-player',
        senderName: 'Mira',
        recipientId: 'demo-xiaoman',
        recipientName: '小满',
        flowerKey: 'stardust_pea',
        grade: 'COMMON',
        quantity: 3,
        message: '送你几枝星尘豌豆，祝你今天开心。',
        cardTitle: '星尘问候',
        flowerLanguage: '温柔的陪伴',
        vaseKey: '',
        accessoryKey: '',
        status: 'CLAIMED',
        claimedAt: new Date(now - 7200 * 1000).toISOString(),
        createdAt: new Date(now - 8000 * 1000).toISOString(),
      },
    ];
  }
  if (!state.announcements.length) {
    state.announcements = [
      {
        id: 'demo-announce-1',
        kind: 'LEGENDARY_HARVEST',
        playerId: 'demo-aran',
        playerName: '阿岚',
        flowerKey: 'suncrown_peony',
        flowerName: '日冕牡丹',
        message: '花匠 阿岚 在花园中培育出了顶级「日冕牡丹」！',
        createdAt: new Date(now - 3600 * 1000).toISOString(),
      },
    ];
  }
}

function createDemoFriend(id, nickname, friendCode, xp, likeCount, entries) {
  const now = Date.now();
  const plots = Array.from({ length: 6 }, (_, index) => {
    const entry = entries.find((item) => item.index === index);
    if (!entry) return { index, job: null };
    return {
      index,
      job: {
        flowerKey: entry.flowerKey,
        startedAt: new Date(now - 60000).toISOString(),
        finishesAt: new Date(now + entry.seconds * 1000).toISOString(),
      },
    };
  });
  return {
    playerId: id,
    nickname,
    friendCode,
    xp,
    since: new Date(now).toISOString(),
    likeCount,
    wateredAt: null,
    likedAt: null,
    garden: { plots },
  };
}

function createDemoSocial() {
  const now = new Date().toISOString();
  return {
    friendCode: 'BLM7DEMO',
    friends: [
      createDemoFriend('demo-luna', 'Luna', 'LUNA2026', 320, 2, [
        { index: 0, flowerKey: 'moonbell', seconds: 300 },
        { index: 1, flowerKey: 'stardust_pea', seconds: 180 },
      ]),
      createDemoFriend('demo-xiaoman', '小满', 'XIAOMAN26', 140, 0, [
        { index: 2, flowerKey: 'ember_lily', seconds: 600 },
      ]),
    ],
    candidates: [
      {
        id: 'demo-mira',
        nickname: 'Mira',
        friendCode: 'MIRA2026',
        xp: 720,
        likeCount: 5,
        entries: [{ index: 0, flowerKey: 'opal_rose', seconds: 900 }],
      },
    ],
    messages: {
      'demo-luna': [
        {
          id: 'demo-luna-msg-1',
          playerId: 'demo-luna',
          authorId: 'demo-player',
          authorNickname: 'Mira',
          content: '你的月光铃开得真好！',
          createdAt: now,
          canDelete: true,
        },
      ],
      'demo-xiaoman': [],
    },
    myMessages: [
      {
        id: 'demo-my-msg-1',
        playerId: 'demo-player',
        authorId: 'demo-luna',
        authorNickname: 'Luna',
        content: '你的花园真漂亮！',
        createdAt: now,
        canDelete: true,
      },
    ],
    visitors: [
      {
        playerId: 'demo-luna',
        nickname: 'Luna',
        friendCode: 'LUNA2026',
        visits: 3,
        lastVisitedAt: now,
      },
    ],
    recentInteractions: [
      {
        id: 'demo-interaction-1',
        type: 'LIKE',
        fromPlayerId: 'demo-luna',
        nickname: 'Luna',
        createdAt: now,
      },
    ],
  };
}

function demoFriendGardenView(friend, now) {
  const plots = (friend.garden?.plots || []).map((plot) => {
    if (!plot.job) return { index: plot.index, job: null };
    const finishes = new Date(plot.job.finishesAt).getTime();
    return {
      index: plot.index,
      job: {
        ...plot.job,
        flowerName: flowerName(plot.job.flowerKey),
        state: now >= finishes ? 'READY' : 'GROWING',
        remainingSeconds: Math.max(0, Math.ceil((finishes - now) / 1000)),
      },
    };
  });
  return {
    plots,
    decorations: [],
    growingCount: plots.filter((plot) => plot.job?.state === 'GROWING').length,
    readyCount: plots.filter((plot) => plot.job?.state === 'READY').length,
  };
}

function saveDemoState(state) {
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(state));
  } catch (e) {
    // 忽略本地存储异常
  }
}

function createDemoState() {
  const iso = new Date().toISOString();
  const state = {
    wallet: { coins: 100, dew: 20, petals: 5, stardust: 0 },
    plots: Array.from({ length: TOTAL_PLOTS }, () => ({ job: null })),
    blooms: {},
    gradedBlooms: {},
    seeds: [],
    breedingJobs: [],
    specimens: [],
    market: { listings: [], auctions: [], recentSales: [] },
    gifts: [],
    announcements: [],
    discoveries: {},
    orders: [],
    orderTotal: 0,
    ledger: [
      makeLedger('coins', 100, 'WELCOME_GRANT', 'player', 'demo', iso),
      makeLedger('dew', 20, 'WELCOME_GRANT', 'player', 'demo', iso),
      makeLedger('petals', 5, 'WELCOME_GRANT', 'player', 'demo', iso),
    ],
    stats: {
      plantCount: 0,
      harvestCount: 0,
      breedCount: 0,
      completedOrders: 0,
      shopPurchaseCount: 0,
      earnedCoins: 0,
    },
    claimed: {},
    xp: 0,
    quests: {},
    social: createDemoSocial(),
    events: EVENT_TEMPLATES.map((template) => ({
      key: template.key,
      startsAt: new Date(Date.now() - 86400000).toISOString(),
      endsAt: new Date(Date.now() + template.durationDays * 86400000).toISOString(),
    })),
    eventClaims: {},
    notifications: [
      {
        id: 'demo-welcome',
        type: 'SYSTEM',
        title: '欢迎来到 Bloomtopia',
        body: '你的花园已经准备好了，快去播种第一朵花吧！',
        data: { source: 'welcome' },
        readAt: null,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'demo-watered',
        type: 'GARDEN_WATERED',
        title: '好友来浇水啦',
        body: 'Luna 给你的花园浇了水，生长中的花朵加速了 60 秒',
        data: { fromPlayerId: 'demo-luna', jobsAffected: 1 },
        readAt: null,
        createdAt: new Date(Date.now() - 60000).toISOString(),
      },
    ],
    pushTokens: [],
    tutorial: { startedAt: iso, skippedAt: null, completedAt: null },
    tutorialClaims: {},
    items: {},
    decorations: [],
  };
  ensureDemoOrders(state);
  return state;
}

function loadDemoState() {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.wallet && Array.isArray(parsed.plots)) {
        parsed.xp = Number.isFinite(parsed.xp) ? parsed.xp : 0;
        parsed.quests = parsed.quests && typeof parsed.quests === 'object' ? parsed.quests : {};
        parsed.social = parsed.social && typeof parsed.social === 'object' ? parsed.social : createDemoSocial();
        if (!Array.isArray(parsed.events) || !parsed.events.length) {
          parsed.events = EVENT_TEMPLATES.map((template) => ({
            key: template.key,
            startsAt: new Date(Date.now() - 86400000).toISOString(),
            endsAt: new Date(Date.now() + template.durationDays * 86400000).toISOString(),
          }));
        }
        parsed.eventClaims = parsed.eventClaims && typeof parsed.eventClaims === 'object' ? parsed.eventClaims : {};
        parsed.notifications = Array.isArray(parsed.notifications) ? parsed.notifications : [];
        parsed.pushTokens = Array.isArray(parsed.pushTokens) ? parsed.pushTokens : [];
        parsed.tutorial = parsed.tutorial && typeof parsed.tutorial === 'object' ? parsed.tutorial : { startedAt: new Date().toISOString(), skippedAt: null, completedAt: null };
        parsed.tutorialClaims = parsed.tutorialClaims && typeof parsed.tutorialClaims === 'object' ? parsed.tutorialClaims : {};
        parsed.items = parsed.items && typeof parsed.items === 'object' ? parsed.items : {};
        parsed.decorations = Array.isArray(parsed.decorations) ? parsed.decorations : [];
        // 兼容旧存档：地块扩展到 18 块（3 场景 × 6），并补齐分级花库 / 花市 / 赠礼字段
        if (!Array.isArray(parsed.plots) || parsed.plots.length < TOTAL_PLOTS) {
          const existing = Array.isArray(parsed.plots) ? parsed.plots : [];
          parsed.plots = Array.from({ length: TOTAL_PLOTS }, (_, i) => existing[i] || { job: null });
        }
        parsed.blooms = parsed.blooms && typeof parsed.blooms === 'object' ? parsed.blooms : {};
        parsed.gradedBlooms = parsed.gradedBlooms && typeof parsed.gradedBlooms === 'object' ? parsed.gradedBlooms : {};
        parsed.seeds = Array.isArray(parsed.seeds) ? parsed.seeds : [];
        parsed.breedingJobs = Array.isArray(parsed.breedingJobs) ? parsed.breedingJobs : [];
        parsed.specimens = Array.isArray(parsed.specimens) ? parsed.specimens : [];
        parsed.market = parsed.market && typeof parsed.market === 'object' ? parsed.market : { listings: [], auctions: [], recentSales: [] };
        parsed.market.listings = Array.isArray(parsed.market.listings) ? parsed.market.listings : [];
        parsed.market.auctions = Array.isArray(parsed.market.auctions) ? parsed.market.auctions : [];
        parsed.market.recentSales = Array.isArray(parsed.market.recentSales) ? parsed.market.recentSales : [];
        parsed.gifts = Array.isArray(parsed.gifts) ? parsed.gifts : [];
        parsed.announcements = Array.isArray(parsed.announcements) ? parsed.announcements : [];
        // 旧数据中只有总量没有品级拆分时，默认按普通品级补齐
        for (const [flowerKey, quantity] of Object.entries(parsed.blooms)) {
          if (Number(quantity) > 0 && !parsed.gradedBlooms[flowerKey]) {
            parsed.gradedBlooms[flowerKey] = { COMMON: Number(quantity) };
          }
        }
        parsed.social.messages = parsed.social.messages && typeof parsed.social.messages === 'object' ? parsed.social.messages : {};
        parsed.social.myMessages = Array.isArray(parsed.social.myMessages) ? parsed.social.myMessages : [];
        parsed.social.visitors = Array.isArray(parsed.social.visitors) ? parsed.social.visitors : [];
        parsed.social.recentInteractions = Array.isArray(parsed.social.recentInteractions) ? parsed.social.recentInteractions : [];
        ensureDemoOrders(parsed);
        return parsed;
      }
    }
  } catch (e) {
    // 解析失败时重建
  }
  const state = createDemoState();
  saveDemoState(state);
  return state;
}

function ensureDemoOrders(state) {
  const now = Date.now();
  state.orders = Array.isArray(state.orders) ? state.orders : [];
  state.orderTotal = Number.isFinite(state.orderTotal) ? state.orderTotal : state.orders.length;

  for (const order of state.orders) {
    if (order.status === 'ACTIVE' && order.expiresAt && new Date(order.expiresAt).getTime() <= now) {
      order.status = 'EXPIRED';
    }
  }

  const active = state.orders.filter((order) => order.status === 'ACTIVE');
  const activeKeys = new Set(active.map((order) => order.templateKey));

  while (active.length < 3) {
    const start = state.orderTotal % ORDER_TEMPLATES.length;
    let chosen = null;
    for (let i = 0; i < ORDER_TEMPLATES.length; i += 1) {
      const candidate = ORDER_TEMPLATES[(start + i) % ORDER_TEMPLATES.length];
      if (!activeKeys.has(candidate.key)) {
        chosen = candidate;
        break;
      }
    }
    if (!chosen) break;

    const order = {
      id: uid(),
      templateKey: chosen.key,
      title: chosen.title,
      description: chosen.description,
      status: 'ACTIVE',
      rewards: {
        coins: chosen.rewardCoins,
        petals: chosen.rewardPetals,
        stardust: chosen.rewardStardust,
      },
      expiresAt: new Date(now + 24 * 3600 * 1000).toISOString(),
      completedAt: null,
      createdAt: new Date(now).toISOString(),
    };
    state.orders.push(order);
    activeKeys.add(chosen.key);
    active.push(order);
    state.orderTotal += 1;
  }
}

function discoverDemo(state, flowerKey, source) {
  if (!state.discoveries[flowerKey]) {
    state.discoveries[flowerKey] = {
      discoveredAt: new Date().toISOString(),
      firstSource: source,
    };
  }
}

function demoProgress(state, conditionType) {
  const map = {
    PLANT_COUNT: state.stats.plantCount,
    HARVEST_COUNT: state.stats.harvestCount,
    BREED_COUNT: state.stats.breedCount,
    COMPLETE_ORDERS: state.stats.completedOrders,
    DISCOVER_FLOWERS: Object.keys(state.discoveries).length,
    SHOP_PURCHASE_COUNT: state.stats.shopPurchaseCount,
    EARN_COINS: state.stats.earnedCoins,
  };
  return map[conditionType] || 0;
}

function buildDemoLeaderboard(state, type, scope) {
  const me = {
    playerId: 'demo-player',
    nickname: 'Mira',
    xp: state.xp || 0,
    codex: Object.keys(state.discoveries || {}).length,
    orders: state.stats?.completedOrders || 0,
    harvest: state.stats?.harvestCount || 0,
  };
  const others = [
    { playerId: 'demo-luna', nickname: 'Luna', xp: 720, codex: 6, orders: 5, harvest: 24 },
    { playerId: 'demo-xiaoman', nickname: '小满', xp: 420, codex: 4, orders: 2, harvest: 12 },
    { playerId: 'demo-aran', nickname: '阿岚', xp: 180, codex: 3, orders: 1, harvest: 6 },
  ];
  const players = [me, ...others];
  const metric = (player) => (type === 'level' ? player.xp : player[type] || 0);
  const allowed =
    scope === 'friends'
      ? new Set(['demo-player', ...((state.social && state.social.friends) || []).map((friend) => friend.playerId)])
      : null;
  const ranked = players
    .filter((player) => !allowed || allowed.has(player.playerId))
    .sort(
      (a, b) =>
        metric(b) - metric(a) ||
        b.xp - a.xp ||
        a.playerId.localeCompare(b.playerId),
    )
    .map((player, index) => ({
      rank: index + 1,
      playerId: player.playerId,
      nickname: player.nickname,
      level: levelInfo(player.xp).level,
      xpTotal: player.xp,
      value: metric(player),
      isMe: player.playerId === 'demo-player',
    }));
  return {
    serverTime: new Date().toISOString(),
    type,
    scope,
    limit: 20,
    total: ranked.length,
    entries: ranked,
    me: ranked.find((entry) => entry.isMe) || null,
  };
}

function buildDemoTutorial(state, iso) {
  const tutorial = state.tutorial || {
    startedAt: iso,
    skippedAt: null,
    completedAt: null,
  };
  const claims = state.tutorialClaims || {};
  const status = tutorial.completedAt
    ? 'COMPLETED'
    : tutorial.skippedAt
      ? 'SKIPPED'
      : 'IN_PROGRESS';
  const stats = {
    CONFIRM: 0,
    PLANT_COUNT: state.stats?.plantCount || 0,
    HARVEST_COUNT: state.stats?.harvestCount || 0,
    SHOP_PURCHASE_COUNT: state.stats?.shopPurchaseCount || 0,
    DISCOVER_FLOWERS: Object.keys(state.discoveries || {}).length,
    BREED_COUNT: state.stats?.breedCount || 0,
    COMPLETE_ORDERS: state.stats?.completedOrders || 0,
  };
  let currentFound = false;
  let currentStepKey = null;
  const steps = TUTORIAL_STEPS.map((step, index) => {
    const claimedAt = claims[step.key] || null;
    const claimed = !!claimedAt;
    const previousClaimed = TUTORIAL_STEPS.slice(0, index).every(
      (previous) => !!claims[previous.key],
    );
    const unlocked = claimed || previousClaimed;
    const current = status === 'IN_PROGRESS' && !claimed && previousClaimed && !currentFound;
    if (current) {
      currentFound = true;
      currentStepKey = step.key;
    }
    const progress =
      step.conditionType === 'CONFIRM'
        ? claimed
          ? step.target
          : 0
        : stats[step.conditionType] || 0;
    const completed = claimed || progress >= step.target;
    const canComplete =
      status === 'IN_PROGRESS' &&
      !claimed &&
      previousClaimed &&
      (step.conditionType === 'CONFIRM' || progress >= step.target);
    return {
      key: step.key,
      title: step.title,
      description: step.description,
      hint: step.hint,
      sortOrder: step.sortOrder,
      conditionType: step.conditionType,
      target: step.target,
      progress,
      completed,
      claimed,
      claimedAt,
      unlocked,
      current,
      canComplete,
      rewards: step.rewards,
    };
  });
  const completedCount = steps.filter((step) => step.claimed).length;
  const percent =
    steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 100;
  return {
    serverTime: iso,
    status,
    startedAt: tutorial.startedAt,
    skippedAt: tutorial.skippedAt || null,
    completedAt: tutorial.completedAt || null,
    currentStepKey,
    progress: { total: steps.length, completed: completedCount, percent },
    steps,
  };
}

function buildDemoFlowers(state, iso, now) {
  demoSeedMarket(state);
  const graded = state.gradedBlooms || {};
  const items = [];
  for (const [flowerKey, buckets] of Object.entries(graded)) {
    const flower = flowerByKey(flowerKey);
    for (const g of GRADE_ORDER) {
      const quantity = Number(buckets?.[g] || 0);
      if (quantity <= 0) continue;
      const meta = GRADE_META[g];
      const unitPrice = demoUnitPrice(flowerKey, g);
      const mult = demoDailyMultiplier(flowerKey);
      items.push({
        flowerKey,
        flowerName: flower.name,
        rarity: flower.rarity,
        grade: g,
        gradeName: meta.name,
        quantity,
        unitPrice,
        totalValue: unitPrice * quantity,
        marketMultiplier: mult,
        trend: mult > 1.03 ? 'up' : mult < 0.97 ? 'down' : 'flat',
        canSell: g !== 'LEGENDARY',
        canMarket: g === 'UNCOMMON' || g === 'RARE',
        canAuction: g === 'LEGENDARY',
        canDecompose: g !== 'LEGENDARY',
        canGift: true,
        decomposeStardust: meta.decomposeStardust,
      });
    }
  }
  items.sort((a, b) => GRADE_ORDER.indexOf(b.grade) - GRADE_ORDER.indexOf(a.grade) || a.flowerKey.localeCompare(b.flowerKey));
  const byGrade = { COMMON: 0, UNCOMMON: 0, RARE: 0, LEGENDARY: 0 };
  let totalValue = 0;
  for (const item of items) {
    byGrade[item.grade] += item.quantity;
    totalValue += item.totalValue;
  }
  const pityCount = Number(state.gradePity || 0);
  const inventory = {
    serverTime: iso,
    date: iso.slice(0, 10),
    items,
    summary: {
      byGrade,
      totalBlooms: items.reduce((sum, item) => sum + item.quantity, 0),
      totalValue,
      pityCount,
      pityRareBonus: Math.min(10, pityCount * 2),
      pityLegendaryBonus: Math.min(5, pityCount),
    },
    marketIndex: FLOWERS.map((flower) => {
      const mult = demoDailyMultiplier(flower.key);
      return {
        flowerKey: flower.key,
        flowerName: flower.name,
        rarity: flower.rarity,
        multiplier: mult,
        trend: mult > 1.03 ? 'up' : mult < 0.97 ? 'down' : 'flat',
        prices: {
          COMMON: demoUnitPrice(flower.key, 'COMMON'),
          UNCOMMON: demoUnitPrice(flower.key, 'UNCOMMON'),
          RARE: demoUnitPrice(flower.key, 'RARE'),
        },
      };
    }),
  };
  const rules = {
    serverTime: iso,
    grades: GRADE_ORDER.map((g) => ({ key: g, ...GRADE_META[g] })),
    baseWeights: { COMMON: 60, UNCOMMON: 20, RARE: 15, LEGENDARY: 5 },
    gates: {
      UNCOMMON: '品质≥60 或 杂交后代',
      RARE: '杂交 + 品质≥80 + （稀有血统 或 微气候适宜 或 同伴共生）',
      LEGENDARY: '三亲杂交 + 基因突变 + 品质≥95 + 月华营养液 + （节气契合或夜间）+ （共生或微气候）+ 稀有血统',
    },
    catalysts: [
      { key: 'starlight_stabilizer', name: '星辉稳定剂', description: '杂交时使用，提升子代潜力，并让顶级判定满足催化剂条件。' },
      { key: 'moonlight_nutrient', name: '月华营养液', description: '滋养胚珠，顶级品级必备的催化剂之一。' },
    ],
    pricing: {
      basePrices: {
        COMMON: GRADE_META.COMMON.basePrice,
        UNCOMMON: GRADE_META.UNCOMMON.basePrice,
        RARE: GRADE_META.RARE.basePrice,
        LEGENDARY: '不可直接出售，仅可拍卖 / 收藏 / 赠送',
      },
      decomposeStardust: {
        COMMON: GRADE_META.COMMON.decomposeStardust,
        UNCOMMON: GRADE_META.UNCOMMON.decomposeStardust,
        RARE: GRADE_META.RARE.decomposeStardust,
        LEGENDARY: 0,
      },
      marketTaxRate: 0.05,
      legendaryAuctionMinStart: 2000,
    },
    gift: { dailySendLimit: 6, dailyReceiveLimit: 12, sameFriendDailyLimit: 2, maxQuantity: 9 },
    today: iso.slice(0, 10),
  };
  const activeListings = (state.market.listings || [])
    .filter((l) => l.status === 'ACTIVE' && (!l.expiresAt || new Date(l.expiresAt).getTime() > now))
    .map((l) => ({
      ...l,
      flowerName: flowerName(l.flowerKey),
      gradeName: gradeName(l.grade),
      remainingSeconds: Math.max(0, Math.ceil((new Date(l.expiresAt).getTime() - now) / 1000)),
      isMine: l.sellerId === 'demo-player',
    }));
  const activeAuctions = (state.market.auctions || [])
    .filter((a) => a.status === 'ACTIVE' && (!a.endsAt || new Date(a.endsAt).getTime() > now))
    .map((a) => ({
      ...a,
      flowerName: flowerName(a.flowerKey),
      gradeName: gradeName(a.grade),
      minNextBid: Math.max(Number(a.currentPrice) + 50, Math.ceil(Number(a.currentPrice) * 1.05)),
      isMine: a.sellerId === 'demo-player',
      isLeading: a.currentBidderId === 'demo-player',
      remainingSeconds: Math.max(0, Math.ceil((new Date(a.endsAt).getTime() - now) / 1000)),
    }));
  const market = {
    serverTime: iso,
    date: iso.slice(0, 10),
    taxRate: 0.05,
    listingTtlHours: 72,
    legendaryAuctionFloor: 2000,
    listings: activeListings.filter((l) => !l.isMine),
    myListings: activeListings.filter((l) => l.isMine),
    auctions: activeAuctions,
    myAuctions: activeAuctions.filter((a) => a.isMine),
    recentSales: state.market.recentSales || [],
    wallet: { ...state.wallet },
  };
  const today = iso.slice(0, 10);
  const giftsToday = (state.gifts || []).filter((g) => String(g.createdAt || '').slice(0, 10) === today);
  const quota = {
    sentToday: giftsToday.filter((g) => g.direction === 'sent').length,
    sendLimit: 6,
    receivedToday: giftsToday.filter((g) => g.direction === 'received').reduce((sum, g) => sum + Number(g.quantity || 1), 0),
    receiveLimit: 12,
    sameFriendDailyLimit: 2,
    maxQuantity: 9,
  };
  const mapGift = (g, direction) => ({
    ...g,
    direction,
    flowerName: flowerName(g.flowerKey),
    gradeName: gradeName(g.grade),
  });
  const gifts = {
    received: {
      box: 'received',
      gifts: (state.gifts || []).filter((g) => g.direction === 'received').map((g) => mapGift(g, 'received')),
      quota,
    },
    sent: {
      box: 'sent',
      gifts: (state.gifts || []).filter((g) => g.direction === 'sent').map((g) => mapGift(g, 'sent')),
      quota,
    },
  };
  const announcements = (state.announcements || [])
    .slice()
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return { rules, inventory, market, gifts, announcements };
}

function buildDemoView(state, options) {
  const now = Date.now();
  const iso = new Date(now).toISOString();
  const lbType = options?.leaderboardType || 'level';
  const lbScope = options?.leaderboardScope || 'global';
  const level = levelInfo(state.xp || 0);
  const sceneTier = sceneTierForLevel(level.level);

  const decorations = (state.decorations || [])
    .map((placed) => {
      const item = SHOP_ITEMS.find((entry) => entry.key === placed.decorationKey);
      return item
        ? {
            slot: placed.slot,
            zone: placed.zone || 'main',
            decorationKey: placed.decorationKey,
            name: item.name,
            description: item.description,
            placedAt: placed.placedAt || iso,
            posX: Number.isFinite(Number(placed.posX)) && placed.posX !== null ? Number(placed.posX) : null,
            posY: Number.isFinite(Number(placed.posY)) && placed.posY !== null ? Number(placed.posY) : null,
          }
        : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.zone.localeCompare(b.zone) || a.slot - b.slot);
  const garden = {
    plots: state.plots.map((plot, index) => {
      const zone = zoneForPlotIndex(index);
      const posX = Number.isFinite(Number(plot.posX)) && plot.posX !== null ? Number(plot.posX) : null;
      const posY = Number.isFinite(Number(plot.posY)) && plot.posY !== null ? Number(plot.posY) : null;
      if (!plot.job) return { index, zone, posX, posY, job: null };
      const job = plot.job;
      const flower = flowerByKey(job.flowerKey);
      const finishes = new Date(job.finishesAt).getTime();
      return {
        index,
        zone,
        posX,
        posY,
        job: {
          ...job,
          flowerName: flower.name,
          state: now >= finishes ? 'READY' : 'GROWING',
          remainingSeconds: Math.max(0, Math.ceil((finishes - now) / 1000)),
        },
      };
    }),
    flowers: FLOWERS,
    decorations,
    decorationSlots: 3,
    world: {
      playerLevel: level.level,
      sceneTier,
      scenes: SCENE_ZONES.map((zone) => ({
        ...SCENE_EFFECTS[zone],
        climateImpactPct: Math.round(SCENE_EFFECTS[zone].climateImpact * 100),
      })),
    },
  };

  const codexFlowers = FLOWERS.map((flower) => {
    const discovery = state.discoveries[flower.key];
    return {
      ...flower,
      phenotype: phenotypeOf(flower.genes),
      discovered: !!discovery,
      discoveredAt: discovery?.discoveredAt || null,
      firstSource: discovery?.firstSource || null,
    };
  });
  const discoveredCount = codexFlowers.filter((flower) => flower.discovered).length;
  const codex = {
    progress: {
      discovered: discoveredCount,
      total: codexFlowers.length,
      percent: Math.round((discoveredCount / codexFlowers.length) * 100),
    },
    flowers: codexFlowers,
  };

  const achList = ACHIEVEMENTS.map((achievement) => {
    const progress = demoProgress(state, achievement.conditionType);
    const claim = state.claimed[achievement.key];
    return {
      ...achievement,
      progress,
      unlocked: progress >= achievement.target,
      claimed: !!claim,
      claimedAt: claim || null,
      rewards: {
        coins: achievement.rewardCoins,
        petals: achievement.rewardPetals,
        stardust: achievement.rewardStardust,
      },
    };
  });
  const achievements = {
    stats: {
      plantCount: state.stats.plantCount,
      harvestCount: state.stats.harvestCount,
      breedCount: state.stats.breedCount,
      completedOrders: state.stats.completedOrders,
      discoveredFlowers: Object.keys(state.discoveries).length,
      shopPurchaseCount: state.stats.shopPurchaseCount,
      earnedCoins: state.stats.earnedCoins,
    },
    summary: {
      total: achList.length,
      unlocked: achList.filter((item) => item.unlocked).length,
      claimed: achList.filter((item) => item.claimed).length,
    },
    achievements: achList,
  };

  const balanceOf = (currency) => {
    if (currency === 'coins') return Number(state.wallet.coins) || 0;
    if (currency === 'dew') return Number(state.wallet.dew) || 0;
    if (currency === 'petals') return Number(state.wallet.petals) || 0;
    if (currency === 'stardust') return Number(state.wallet.stardust) || 0;
    return 0;
  };
  const shop = {
    items: SHOP_ITEMS.map((item) => ({
      ...item,
      flowerName: item.flowerKey ? flowerName(item.flowerKey) : null,
      owned:
        item.itemType === 'FERTILIZER' || item.itemType === 'DECORATION'
          ? state.items?.[item.key] || 0
          : 0,
      affordable: balanceOf(item.currency) >= item.price,
    })),
  };
  const inventory = {
    serverTime: iso,
    items: SHOP_ITEMS.filter(
      (item) =>
        (item.itemType === 'FERTILIZER' || item.itemType === 'DECORATION') &&
        (state.items?.[item.key] || 0) > 0,
    ).map((item) => ({
      itemKey: item.key,
      name: item.name,
      description: item.description,
      itemType: item.itemType,
      effectSeconds: item.effectSeconds,
      quantity: state.items[item.key],
      updatedAt: iso,
    })),
  };

  const breedingJobs = (state.breedingJobs || [])
    .filter((job) => job.status === 'INCUBATING' || job.status === 'READY')
    .map((job) => {
      const finishes = new Date(job.finishesAt).getTime();
      const status = job.status === 'INCUBATING' && now >= finishes ? 'READY' : job.status;
      return {
        ...job,
        status,
        parentAName: flowerName(job.parentAKey),
        parentBName: flowerName(job.parentBKey),
        parentCName: job.parentCKey ? flowerName(job.parentCKey) : null,
        remainingSeconds: Math.max(0, Math.ceil((finishes - now) / 1000)),
      };
    });
  const breeding = {
    breedingCostCoins: 10,
    breedingCostThreeCoins: 35,
    consecutiveFailures: Number(state.breedingFailures || 0),
    pityBonus: Math.min(25, Number(state.breedingFailures || 0) * 5),
    blooms: Object.entries(state.blooms)
      .filter(([, quantity]) => quantity > 0)
      .map(([flowerKey, quantity]) => ({
        flowerKey,
        flowerName: flowerName(flowerKey),
        quantity,
        grades: state.gradedBlooms?.[flowerKey] || { COMMON: quantity },
      }))
      .sort((a, b) => a.flowerKey.localeCompare(b.flowerKey)),
    specimens: (state.specimens || []).map((specimen) => ({
      ...specimen,
      speciesName: flowerName(specimen.speciesKey),
      gradeName: gradeName(specimen.grade || 'COMMON'),
    })),
    jobs: breedingJobs,
    items: (state.items ? Object.keys(state.items) : [])
      .map((key) => SHOP_ITEMS.find((item) => item.key === key))
      .filter((item) => item && item.breedingItem && (state.items[item.key] || 0) > 0)
      .map((item) => ({ ...item, quantity: state.items[item.key] })),
    seeds: state.seeds
      .filter((seed) => !seed.consumedAt)
      .map((seed) => ({
        ...seed,
        speciesName: flowerName(seed.speciesKey),
        gradeName: gradeName(seed.grade || 'COMMON'),
        phenotype: seed.phenotype || phenotypeOf(seed.genes),
      })),
    recipes: RECIPES.map((recipe) => ({
      parentAKey: recipe.parentAKey,
      parentAName: flowerName(recipe.parentAKey),
      parentBKey: recipe.parentBKey,
      parentBName: flowerName(recipe.parentBKey),
      offspringKey: recipe.offspringKey,
      offspringName: flowerName(recipe.offspringKey),
    })),
  };

  ensureDemoOrders(state);
  const activeOrders = state.orders
    .filter((order) => order.status === 'ACTIVE')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.templateKey.localeCompare(b.templateKey))
    .map((order) => {
      const template = ORDER_TEMPLATES.find((item) => item.key === order.templateKey);
      const requirements = (template?.requirements || []).map((req) => {
        const owned = state.blooms[req.flowerKey] || 0;
        return {
          flowerKey: req.flowerKey,
          flowerName: flowerName(req.flowerKey),
          quantity: req.quantity,
          owned,
          ready: owned >= req.quantity,
        };
      });
      const expired = order.expiresAt && new Date(order.expiresAt).getTime() <= now;
      return {
        ...order,
        status: expired ? 'EXPIRED' : order.status,
        requirements,
        canComplete: order.status === 'ACTIVE' && !expired && requirements.every((req) => req.ready),
      };
    });
  const historyOrders = state.orders
    .filter((order) => order.status !== 'ACTIVE')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((order) => ({
      ...order,
      requirements: [],
      canComplete: false,
    }));
  const orders = { activeOrders, history: historyOrders };

  const entries = [...state.ledger].sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id),
  );
  const groupMap = new Map();
  const currencyMap = new Map();
  for (const entry of entries) {
    const key = `${entry.currency}::${entry.reason}`;
    const group = groupMap.get(key) || { currency: entry.currency, reason: entry.reason, totalDelta: 0, count: 0 };
    group.totalDelta += Number(entry.delta);
    group.count += 1;
    groupMap.set(key, group);
    currencyMap.set(entry.currency, (currencyMap.get(entry.currency) || 0) + Number(entry.delta));
  }
  const ledger = {
    entries,
    summary: {
      wallet: { ...state.wallet },
      byCurrency: Array.from(currencyMap.entries())
        .map(([currency, totalDelta]) => ({ currency, totalDelta }))
        .sort((a, b) => a.currency.localeCompare(b.currency)),
      summary: Array.from(groupMap.values()).sort(
        (a, b) => a.currency.localeCompare(b.currency) || a.reason.localeCompare(b.reason),
      ),
    },
  };

  const questsClaimed = state.quests || {};
  const questList = QUESTS.map((quest, index) => {
    const progress = demoProgress(state, quest.conditionType);
    const claim = questsClaimed[quest.key];
    const claimed = !!claim;
    const previousClaimed = QUESTS.slice(0, index).every((prev) => !!questsClaimed[prev.key]);
    const unlocked = claimed || previousClaimed;
    const completed = progress >= quest.target;
    return {
      ...quest,
      progress,
      unlocked,
      current: false,
      claimed,
      claimedAt: claim || null,
      completed,
      canClaim: unlocked && !claimed && completed,
      rewards: {
        xp: quest.rewardXp,
        coins: quest.rewardCoins,
        petals: quest.rewardPetals,
        stardust: quest.rewardStardust,
      },
    };
  });
  let currentQuestKey = null;
  const currentQuest = questList.find((item) => item.unlocked && !item.claimed);
  if (currentQuest) {
    currentQuest.current = true;
    currentQuestKey = currentQuest.key;
  }
  const progression = {
    level: levelInfo(state.xp || 0),
    summary: {
      total: questList.length,
      claimed: questList.filter((item) => item.claimed).length,
      currentQuestKey,
    },
    quests: questList,
  };

  const socialFriends = ((state.social && state.social.friends) || []).map((friend) => {
    const nextWaterAt = friend.wateredAt
      ? new Date(new Date(friend.wateredAt).getTime() + 86400000)
      : null;
    const nextLikeAt = friend.likedAt
      ? new Date(new Date(friend.likedAt).getTime() + 86400000)
      : null;
    return {
      playerId: friend.playerId,
      nickname: friend.nickname,
      friendCode: friend.friendCode,
      level: levelInfo(friend.xp || 0).level,
      xpTotal: friend.xp || 0,
      friendSince: friend.since,
      likeCount: friend.likeCount || 0,
      wateredAt: friend.wateredAt || null,
      likedAt: friend.likedAt || null,
      nextWaterAt: nextWaterAt && nextWaterAt.getTime() > now ? nextWaterAt.toISOString() : null,
      nextLikeAt: nextLikeAt && nextLikeAt.getTime() > now ? nextLikeAt.toISOString() : null,
      canWater: !nextWaterAt || nextWaterAt.getTime() <= now,
      canLike: !nextLikeAt || nextLikeAt.getTime() <= now,
      garden: demoFriendGardenView(friend, now),
    };
  });
  const social = {
    serverTime: iso,
    profile: {
      playerId: 'demo-player',
      nickname: 'Mira',
      friendCode: (state.social && state.social.friendCode) || 'BLM7DEMO',
      level: levelInfo(state.xp || 0).level,
      xpTotal: state.xp || 0,
    },
    friends: socialFriends,
    incomingRequests: [],
    outgoingRequests: [],
    myMessages: { ownerId: 'demo-player', messages: state.social?.myMessages || [] },
    visitors: {
      visitors: state.social?.visitors || [],
      recentInteractions: state.social?.recentInteractions || [],
    },
  };

  const eventStats = {
    plantCount: state.stats.plantCount,
    harvestCount: state.stats.harvestCount,
    breedCount: state.stats.breedCount,
    completedOrders: state.stats.completedOrders,
    discoveredFlowers: Object.keys(state.discoveries || {}).length,
    shopPurchaseCount: state.stats.shopPurchaseCount,
    earnedCoins: state.stats.earnedCoins,
  };
  const eventPoints =
    eventStats.plantCount * EVENT_POINTS_FORMULA.plant +
    eventStats.harvestCount * EVENT_POINTS_FORMULA.harvest +
    eventStats.breedCount * EVENT_POINTS_FORMULA.breed +
    eventStats.completedOrders * EVENT_POINTS_FORMULA.order +
    eventStats.discoveredFlowers * EVENT_POINTS_FORMULA.discovery +
    eventStats.shopPurchaseCount * EVENT_POINTS_FORMULA.shopPurchase;
  const progressForEvent = (conditionType) => {
    const map = {
      PLANT_COUNT: eventStats.plantCount,
      HARVEST_COUNT: eventStats.harvestCount,
      BREED_COUNT: eventStats.breedCount,
      COMPLETE_ORDERS: eventStats.completedOrders,
      DISCOVER_FLOWERS: eventStats.discoveredFlowers,
      SHOP_PURCHASE_COUNT: eventStats.shopPurchaseCount,
      EARN_COINS: eventStats.earnedCoins,
      EVENT_POINTS: eventPoints,
    };
    return map[conditionType] || 0;
  };
  const eventList = EVENT_TEMPLATES.map((template) => {
    const timing = (state.events || []).find((item) => item.key === template.key) || {
      startsAt: new Date(now - 86400000).toISOString(),
      endsAt: new Date(now + template.durationDays * 86400000).toISOString(),
    };
    const startsMs = new Date(timing.startsAt).getTime();
    const endsMs = new Date(timing.endsAt).getTime();
    const status = now < startsMs ? 'UPCOMING' : now > endsMs ? 'ENDED' : 'ACTIVE';
    const milestones = template.milestones.map((milestone) => {
      const claim = (state.eventClaims || {})[milestone.key];
      const progress = progressForEvent(milestone.conditionType);
      const completed = progress >= milestone.target;
      return {
        key: milestone.key,
        title: milestone.title,
        description: milestone.description,
        sortOrder: milestone.sortOrder,
        conditionType: milestone.conditionType,
        target: milestone.target,
        progress,
        completed,
        claimed: !!claim,
        claimedAt: claim || null,
        canClaim: status === 'ACTIVE' && !claim && completed,
        rewards: {
          xp: milestone.rewardXp,
          coins: String(milestone.rewardCoins),
          petals: String(milestone.rewardPetals),
          stardust: milestone.rewardStardust,
        },
      };
    });
    return {
      key: template.key,
      title: template.title,
      description: template.description,
      kind: template.kind,
      status,
      startsAt: timing.startsAt,
      endsAt: timing.endsAt,
      points: eventPoints,
      stats: eventStats,
      summary: {
        total: milestones.length,
        claimed: milestones.filter((item) => item.claimed).length,
        claimable: milestones.filter((item) => item.canClaim).length,
      },
      milestones,
    };
  });
  const eventsData = {
    serverTime: iso,
    pointsFormula: EVENT_POINTS_FORMULA,
    events: eventList,
  };

  const notificationList = (state.notifications || [])
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((item) => ({
      ...item,
      read: !!item.readAt,
      readAt: item.readAt || null,
    }));
  const notificationsData = {
    serverTime: iso,
    unreadCount: notificationList.filter((item) => !item.read).length,
    total: notificationList.length,
    notifications: notificationList,
  };
  const pushTokensData = {
    serverTime: iso,
    devices: (state.pushTokens || []).slice(),
  };
  const tutorialData = buildDemoTutorial(state, iso);

  return {
    serverTime: iso,
    wallet: { ...state.wallet },
    garden,
    codex,
    achievements,
    progression,
    social,
    leaderboard: buildDemoLeaderboard(state, lbType, lbScope),
    events: eventsData,
    notifications: notificationsData,
    pushTokens: pushTokensData,
    tutorial: tutorialData,
    shop,
    inventory,
    breeding,
    orders,
    ledger,
    flowers: buildDemoFlowers(state, iso, now),
  };
}

// 演示模式操作
const demoActions = {
  plant(index, input) {
    const plot = demoState.plots[index];
    if (!plot) throw new Error('地块不存在');
    if (plot.job) throw new Error('这块地已经种着花了');
    let flowerKey;
    let seedId = null;
    let seedGrade = 'COMMON';
    let seedTraits = null;
    if (input.seedId) {
      const seed = demoState.seeds.find((item) => item.id === input.seedId && !item.consumedAt);
      if (!seed) throw new Error('种子不存在或已使用');
      seed.consumedAt = new Date().toISOString();
      flowerKey = seed.speciesKey;
      seedId = seed.id;
      seedGrade = seed.grade || 'COMMON';
      seedTraits = seed.traits || null;
    } else {
      flowerKey = input.flowerKey;
      if (!FLOWER_MAP[flowerKey]) throw new Error('花种不存在');
    }
    const flower = flowerByKey(flowerKey);
    const now = Date.now();
    const isFirstPlant = Number(demoState.stats?.plantCount || 0) === 0;
    const growSeconds = isFirstPlant ? 25 : demoGrowSeconds(flower);
    plot.job = {
      id: uid(),
      flowerKey,
      seedId,
      seedGrade,
      traits: seedTraits || makeFlowerTraits(flowerKey),
      items: [],
      startedAt: new Date(now).toISOString(),
      finishesAt: new Date(now + growSeconds * 1000).toISOString(),
      rewardCoins: flower.yieldCoins,
      rewardPetals: flower.yieldPetals,
    };
    if (Number.isFinite(Number(input.posX)) && Number.isFinite(Number(input.posY))) {
      plot.posX = clamp01(input.posX);
      plot.posY = clamp01(input.posY);
    }
    demoState.stats.plantCount += 1;
    discoverDemo(demoState, flowerKey, 'PLANT');
    saveDemoState(demoState);
  },

  movePlot(index, posX, posY) {
    const plot = demoState.plots[index];
    if (!plot) throw new Error('花盆不存在');
    plot.posX = clamp01(posX);
    plot.posY = clamp01(posY);
    saveDemoState(demoState);
  },

  water(index) {
    const plot = demoState.plots[index];
    if (!plot || !plot.job) throw new Error('这块地没有可浇水的花');
    if (Date.now() >= new Date(plot.job.finishesAt).getTime()) throw new Error('已经成熟了，直接收获吧');
    plot.job.wateredAt = new Date().toISOString();
    plot.job.moisture = Math.min(100, Number(plot.job.moisture ?? 55) + 10);
    saveDemoState(demoState);
  },

  harvest(index) {
    const plot = demoState.plots[index];
    if (!plot || !plot.job) throw new Error('这块地没有可收获的花');
    const job = plot.job;
    if (Date.now() < new Date(job.finishesAt).getTime()) throw new Error('还没成熟，再等等');
    const grade = demoRollGrade(job);
    const quality = Math.min(100, Math.round(62 + Math.random() * 36 + (grade === 'LEGENDARY' ? 5 : 0)));
    demoState.wallet.coins += job.rewardCoins;
    demoState.wallet.petals += job.rewardPetals;
    demoState.stats.harvestCount += 1;
    demoState.stats.earnedCoins += job.rewardCoins;
    demoAddGraded(demoState, job.flowerKey, grade, 1);
    if (grade === 'RARE' || grade === 'LEGENDARY') {
      demoState.gradePity = 0;
    } else {
      demoState.gradePity = Math.min(5, Number(demoState.gradePity || 0) + 1);
    }
    demoState.ledger.push(makeLedger('coins', job.rewardCoins, 'HARVEST', 'growth_job', job.id));
    demoState.ledger.push(makeLedger('petals', job.rewardPetals, 'HARVEST', 'growth_job', job.id));
    discoverDemo(demoState, job.flowerKey, 'HARVEST');
    if (grade === 'LEGENDARY') {
      demoState.announcements = demoState.announcements || [];
      demoState.announcements.unshift({
        id: uid(),
        kind: 'LEGENDARY_HARVEST',
        playerId: 'demo-player',
        playerName: 'Mira',
        flowerKey: job.flowerKey,
        flowerName: flowerName(job.flowerKey),
        message: `花匠 Mira 在花园中培育出了顶级「${flowerName(job.flowerKey)}」！`,
        createdAt: new Date().toISOString(),
      });
    }
    const reveal = {
      flowerKey: job.flowerKey,
      flowerName: flowerName(job.flowerKey),
      grade,
      gradeName: gradeName(grade),
      quality,
      rewardCoins: job.rewardCoins,
      rewardPetals: job.rewardPetals,
      traits: job.traits || null,
      reasons: [
        job.seedId ? '杂交种子提升了品级权重' : '普通播种以基础权重判定',
        grade === 'LEGENDARY' ? '三亲血统与催化剂共同作用' : `本次判定为${gradeName(grade)}品级`,
      ],
    };
    plot.job = null;
    saveDemoState(demoState);
    return reveal;
  },

  buy(itemKey, quantity) {
    const item = SHOP_ITEMS.find((entry) => entry.key === itemKey);
    if (!item) throw new Error('商品不存在');
    const totalCost = item.price * quantity;
    const currencyLabel = CURRENCY_LABELS[item.currency] || item.currency;
    if ((Number(demoState.wallet[item.currency]) || 0) < totalCost) {
      throw new Error(`${currencyLabel}不足`);
    }
    demoState.wallet[item.currency] -= totalCost;
    demoState.items = demoState.items || {};
    if (item.itemType === 'BLOOM') {
      demoAddGraded(demoState, item.flowerKey, 'COMMON', quantity);
      discoverDemo(demoState, item.flowerKey, 'SHOP');
    } else if (item.itemType === 'SEED') {
      const flower = FLOWER_MAP[item.flowerKey];
      if (!flower) throw new Error('花种不存在');
      for (let i = 0; i < quantity; i += 1) {
        const genes = {
          color: [...flower.genes.color],
          shape: [...flower.genes.shape],
          scent: [...flower.genes.scent],
        };
        demoState.seeds.push({
          id: uid(),
          speciesKey: flower.key,
          genes,
          phenotype: phenotypeOf(genes),
          parentAKey: flower.key,
          parentBKey: flower.key,
          source: 'SHOP',
          consumedAt: null,
          createdAt: new Date().toISOString(),
        });
      }
    } else {
      demoState.items[item.key] = (demoState.items[item.key] || 0) + quantity;
    }
    demoState.stats.shopPurchaseCount += 1;
    demoState.ledger.push(makeLedger(item.currency, -totalCost, 'SHOP_PURCHASE', 'shop_item', item.key));
    saveDemoState(demoState);
  },

  fertilize(index, itemKey) {
    const plot = demoState.plots[index];
    if (!plot || !plot.job) throw new Error('这块地没有可施肥的作物');
    if (itemKey === 'basic_fertilizer') {
      if ((Number(demoState.wallet.coins) || 0) < 15) throw new Error('金币不足（基础施肥需要 15 金币）');
      demoState.wallet.coins -= 15;
      plot.job.fertilizedAt = new Date().toISOString();
      plot.job.nutrients = Math.min(100, Number(plot.job.nutrients ?? 60) + 15);
      demoState.ledger.push(makeLedger('coins', -15, 'FERTILIZE_BASIC', 'growth_job', plot.job.id));
      saveDemoState(demoState);
      return;
    }
    const item = SHOP_ITEMS.find((entry) => entry.key === itemKey);
    if (!item || item.itemType !== 'FERTILIZER' || !item.effectSeconds) throw new Error('肥料不存在');
    demoState.items = demoState.items || {};
    if ((demoState.items[itemKey] || 0) < 1) throw new Error('没有该肥料库存');
    demoState.items[itemKey] -= 1;
    const finishes = new Date(plot.job.finishesAt).getTime();
    plot.job.finishesAt = new Date(
      Math.max(Date.now(), finishes - item.effectSeconds * 1000),
    ).toISOString();
    saveDemoState(demoState);
  },

  cross(parentAKey, parentBKey, options = {}) {
    const a = parentAKey;
    const b = parentBKey;
    const c = options.parentCKey || null;
    const flowerA = FLOWER_MAP[a];
    const flowerB = FLOWER_MAP[b];
    const flowerC = c ? FLOWER_MAP[c] : null;
    if (!flowerA || !flowerB) throw new Error('亲本花种不存在');
    if (c && !flowerC) throw new Error('第三亲本不存在');
    const keys = [a, b, ...(c ? [c] : [])];
    const needed = {};
    for (const key of keys) needed[key] = (needed[key] || 0) + 1;
    for (const [key, count] of Object.entries(needed)) {
      if ((demoState.blooms[key] || 0) < count) throw new Error(`亲本「${flowerName(key)}」花朵库存不足`);
    }
    const pairKeys = [a, b].sort();
    const recipe = RECIPES.find((entry) => entry.parentAKey === pairKeys[0] && entry.parentBKey === pairKeys[1]);
    let offspringKey;
    if (a === b) {
      offspringKey = a;
    } else if (recipe) {
      offspringKey = recipe.offspringKey;
    } else if (c) {
      const alt = RECIPES.find((entry) => {
        const pair = [a, c].sort();
        return entry.parentAKey === pair[0] && entry.parentBKey === pair[1];
      }) || RECIPES.find((entry) => {
        const pair = [b, c].sort();
        return entry.parentAKey === pair[0] && entry.parentBKey === pair[1];
      });
      if (!alt) throw new Error('这些亲本暂未发现杂交配方');
      offspringKey = alt.offspringKey;
    } else {
      throw new Error('这两个花种暂未发现杂交配方');
    }
    const cost = c ? 35 : 10;
    if (demoState.wallet.coins < cost) throw new Error(`金币不足（杂交需要 ${cost} 金币）`);
    const items = Array.isArray(options.items) ? options.items.filter(Boolean) : [];
    for (const itemKey of items) {
      const item = SHOP_ITEMS.find((entry) => entry.key === itemKey && entry.breedingItem);
      if (!item) throw new Error('杂交道具不存在');
      if ((demoState.items?.[itemKey] || 0) < 1) throw new Error(`没有「${item.name}」库存`);
    }
    for (const key of keys) demoTakeGraded(demoState, key, 1);
    demoState.wallet.coins -= cost;
    for (const itemKey of items) demoState.items[itemKey] -= 1;

    const pick = (pair) => pair[Math.floor(Math.random() * pair.length)];
    const genes = {
      color: [pick(flowerA.genes.color), pick(flowerB.genes.color)],
      shape: [pick(flowerA.genes.shape), pick(flowerB.genes.shape)],
      scent: [pick(flowerA.genes.scent), pick(flowerB.genes.scent)],
    };
    if (flowerC) {
      genes.color[1] = pick([genes.color[1], pick(flowerC.genes.color)]);
    }
    const failures = Number(demoState.breedingFailures || 0);
    const successRate = Math.min(95, 72 + (c ? 5 : 0)
      + (items.includes('pollen_stabilizer') ? 15 : 0)
      + (items.includes('seed_guard') ? 10 : 0)
      + (items.includes('starlight_stabilizer') ? 5 : 0)
      + Math.min(25, failures * 5));
    const mutationRate = Math.min(60, 8 + (c ? 6 : 0)
      + (items.includes('gene_catalyst') ? 25 : 0)
      + (items.includes('moonlight_nutrient') ? 10 : 0));
    const mutated = Math.random() * 100 < mutationRate;
    const durationSeconds = items.includes('breeding_booster') ? 8 : 15;
    const job = {
      id: uid(),
      parentAKey: a,
      parentBKey: b,
      parentCKey: c,
      offspringKey,
      genes,
      phenotype: phenotypeOf(genes),
      successRate,
      mutationRate,
      mutated,
      successRoll: Math.random() * 100 < successRate,
      durationSeconds,
      itemsUsed: items,
      status: 'INCUBATING',
      startedAt: new Date().toISOString(),
      finishesAt: new Date(Date.now() + durationSeconds * 1000).toISOString(),
    };
    job.offspringGrade = (() => {
      const weights = { COMMON: 30, UNCOMMON: 40, RARE: 22, LEGENDARY: 8 };
      if (c) { weights.RARE += 8; weights.LEGENDARY += 6; }
      if (mutated) { weights.RARE += 6; weights.LEGENDARY += 4; }
      if (items.includes('starlight_stabilizer')) { weights.RARE += 8; weights.LEGENDARY += 3; }
      if (items.includes('moonlight_nutrient')) { weights.RARE += 4; weights.LEGENDARY += 10; }
      if (c && mutated && items.includes('moonlight_nutrient')) weights.LEGENDARY += 10;
      const total = GRADE_ORDER.reduce((sum, g) => sum + weights[g], 0);
      let roll = Math.random() * total;
      for (const g of GRADE_ORDER) {
        roll -= weights[g];
        if (roll <= 0) return g;
      }
      return 'COMMON';
    })();
    demoState.breedingJobs = demoState.breedingJobs || [];
    demoState.breedingJobs.push(job);
    demoState.ledger.push(makeLedger('coins', -cost, 'BREEDING_COST', 'breeding_job', job.id));
    saveDemoState(demoState);
    return { job };
  },

  claimBreedingJob(jobId) {
    const job = (demoState.breedingJobs || []).find((item) => item.id === jobId);
    if (!job) throw new Error('培育任务不存在');
    if (Date.now() < new Date(job.finishesAt).getTime()) throw new Error('胚珠还没培育完成');
    demoState.breedingJobs = demoState.breedingJobs.filter((item) => item.id !== jobId);
    if (!job.successRoll) {
      demoState.breedingFailures = Math.min(5, Number(demoState.breedingFailures || 0) + 1);
      saveDemoState(demoState);
      return { result: 'FAIL', message: '这次杂交没有成功，下次成功率会更高。' };
    }
    const seed = {
      id: uid(),
      speciesKey: job.offspringKey,
      genes: job.genes,
      phenotype: job.phenotype,
      grade: job.offspringGrade || 'COMMON',
      traits: makeFlowerTraits(job.offspringKey),
      parentAKey: job.parentAKey,
      parentBKey: job.parentBKey,
      parentCKey: job.parentCKey || null,
      source: 'BREEDING',
      consumedAt: null,
      createdAt: new Date().toISOString(),
    };
    demoState.seeds.push(seed);
    demoState.breedingFailures = 0;
    demoState.stats.breedCount += 1;
    discoverDemo(demoState, job.offspringKey, 'BREEDING');
    if (seed.grade === 'LEGENDARY') {
      demoState.announcements = demoState.announcements || [];
      demoState.announcements.unshift({
        id: uid(),
        kind: 'LEGENDARY_BREED',
        playerId: 'demo-player',
        playerName: 'Mira',
        flowerKey: seed.speciesKey,
        flowerName: flowerName(seed.speciesKey),
        message: `花匠 Mira 通过杂交培育出了顶级种子「${flowerName(seed.speciesKey)}」！`,
        createdAt: new Date().toISOString(),
      });
    }
    saveDemoState(demoState);
    return { result: 'SUCCESS', seed, grade: seed.grade };
  },

  speedUpBreedingJob(jobId) {
    const job = (demoState.breedingJobs || []).find((item) => item.id === jobId);
    if (!job) throw new Error('培育任务不存在');
    if (demoState.wallet.coins < 5) throw new Error('金币不足（加速需要 5 金币）');
    demoState.wallet.coins -= 5;
    job.finishesAt = new Date().toISOString();
    job.status = 'READY';
    demoState.ledger.push(makeLedger('coins', -5, 'BREEDING_COST', 'breeding_job', job.id));
    saveDemoState(demoState);
  },

  completeOrder(orderId) {
    ensureDemoOrders(demoState);
    const order = demoState.orders.find((item) => item.id === orderId);
    if (!order) throw new Error('订单不存在');
    if (order.status !== 'ACTIVE') throw new Error('订单已不是进行中状态');
    if (order.expiresAt && new Date(order.expiresAt).getTime() <= Date.now()) throw new Error('订单已过期');
    const template = ORDER_TEMPLATES.find((item) => item.key === order.templateKey);
    const requirements = template?.requirements || [];
    for (const req of requirements) {
      if ((demoState.blooms[req.flowerKey] || 0) < req.quantity) throw new Error('花朵库存不足');
    }
    for (const req of requirements) {
      demoTakeGraded(demoState, req.flowerKey, req.quantity);
    }
    demoState.wallet.coins += order.rewards.coins;
    demoState.wallet.petals += order.rewards.petals;
    demoState.wallet.stardust += order.rewards.stardust;
    demoState.stats.completedOrders += 1;
    demoState.stats.earnedCoins += order.rewards.coins;
    order.status = 'COMPLETED';
    order.completedAt = new Date().toISOString();
    demoState.ledger.push(makeLedger('coins', order.rewards.coins, 'ORDER_REWARD', 'player_order', order.id));
    demoState.ledger.push(makeLedger('petals', order.rewards.petals, 'ORDER_REWARD', 'player_order', order.id));
    if (order.rewards.stardust > 0) {
      demoState.ledger.push(makeLedger('stardust', order.rewards.stardust, 'ORDER_REWARD', 'player_order', order.id));
    }
    ensureDemoOrders(demoState);
    saveDemoState(demoState);
  },

  claimAchievement(key) {
    const achievement = ACHIEVEMENTS.find((item) => item.key === key);
    if (!achievement) throw new Error('成就不存在');
    if (demoState.claimed[key]) throw new Error('该成就奖励已领取');
    const progress = demoProgress(demoState, achievement.conditionType);
    if (progress < achievement.target) throw new Error('成就尚未达成');
    demoState.claimed[key] = new Date().toISOString();
    demoState.wallet.coins += achievement.rewardCoins;
    demoState.wallet.petals += achievement.rewardPetals;
    demoState.wallet.stardust += achievement.rewardStardust;
    if (achievement.rewardCoins > 0) {
      demoState.ledger.push(makeLedger('coins', achievement.rewardCoins, 'ACHIEVEMENT_REWARD', 'achievement', key));
    }
    if (achievement.rewardPetals > 0) {
      demoState.ledger.push(makeLedger('petals', achievement.rewardPetals, 'ACHIEVEMENT_REWARD', 'achievement', key));
    }
    if (achievement.rewardStardust > 0) {
      demoState.ledger.push(makeLedger('stardust', achievement.rewardStardust, 'ACHIEVEMENT_REWARD', 'achievement', key));
    }
    saveDemoState(demoState);
  },

  claimQuest(key) {
    const index = QUESTS.findIndex((item) => item.key === key);
    if (index === -1) throw new Error('主线任务不存在');
    const quest = QUESTS[index];
    if (demoState.quests[key]) throw new Error('该主线奖励已领取');
    const previousClaimed = QUESTS.slice(0, index).every((prev) => !!demoState.quests[prev.key]);
    if (!previousClaimed) throw new Error('请先完成前一个主线任务');
    const progress = demoProgress(demoState, quest.conditionType);
    if (progress < quest.target) throw new Error('主线任务尚未完成');
    demoState.quests[key] = new Date().toISOString();
    demoState.xp = (demoState.xp || 0) + quest.rewardXp;
    demoState.wallet.coins += quest.rewardCoins;
    demoState.wallet.petals += quest.rewardPetals;
    demoState.wallet.stardust += quest.rewardStardust;
    if (quest.rewardCoins > 0) {
      demoState.ledger.push(makeLedger('coins', quest.rewardCoins, 'QUEST_REWARD', 'quest', key));
    }
    if (quest.rewardPetals > 0) {
      demoState.ledger.push(makeLedger('petals', quest.rewardPetals, 'QUEST_REWARD', 'quest', key));
    }
    if (quest.rewardStardust > 0) {
      demoState.ledger.push(makeLedger('stardust', quest.rewardStardust, 'QUEST_REWARD', 'quest', key));
    }
    saveDemoState(demoState);
  },

  sendFriendRequest(friendCode) {
    const code = String(friendCode || '').trim().toUpperCase();
    if (!code) throw new Error('请输入好友码');
    if (code === demoState.social.friendCode) throw new Error('不能添加自己为好友');
    if (demoState.social.friends.some((friend) => friend.friendCode.toUpperCase() === code)) {
      throw new Error('你们已经是好友了');
    }
    const candidate = (demoState.social.candidates || []).find(
      (item) => item.friendCode.toUpperCase() === code,
    );
    if (!candidate) throw new Error('未找到该好友码对应的玩家（演示码：MIRA2026）');
    demoState.social.friends.push(
      createDemoFriend(
        candidate.id,
        candidate.nickname,
        candidate.friendCode,
        candidate.xp,
        candidate.likeCount,
        candidate.entries,
      ),
    );
    demoState.notifications = demoState.notifications || [];
    demoState.notifications.push({
      id: uid(),
      type: 'FRIEND_ACCEPTED',
      title: '好友请求已通过',
      body: `${candidate.nickname} 已同意你的好友请求`,
      data: { friendPlayerId: candidate.id },
      readAt: null,
      createdAt: new Date().toISOString(),
    });
    saveDemoState(demoState);
  },

  waterFriend(friendId) {
    const friend = demoState.social.friends.find((item) => item.playerId === friendId);
    if (!friend) throw new Error('好友不存在');
    const now = Date.now();
    if (friend.wateredAt && now - new Date(friend.wateredAt).getTime() < 86400000) {
      throw new Error('今天已经给这位好友浇过水了');
    }
    friend.wateredAt = new Date(now).toISOString();
    for (const plot of friend.garden.plots) {
      if (!plot.job) continue;
      const finishes = new Date(plot.job.finishesAt).getTime();
      if (finishes > now) {
        plot.job.finishesAt = new Date(Math.max(now, finishes - 60000)).toISOString();
      }
    }
    saveDemoState(demoState);
  },

  likeFriend(friendId) {
    const friend = demoState.social.friends.find((item) => item.playerId === friendId);
    if (!friend) throw new Error('好友不存在');
    const now = Date.now();
    if (friend.likedAt && now - new Date(friend.likedAt).getTime() < 86400000) {
      throw new Error('今天已经给这位好友点过赞了');
    }
    friend.likedAt = new Date(now).toISOString();
    friend.likeCount = (friend.likeCount || 0) + 1;
    saveDemoState(demoState);
  },

  removeFriend(friendId) {
    demoState.social.friends = demoState.social.friends.filter(
      (item) => item.playerId !== friendId,
    );
    saveDemoState(demoState);
  },

  placeDecoration(slot, decorationKey, zone = 'main', posX = null, posY = null) {
    const item = SHOP_ITEMS.find(
      (entry) => entry.key === decorationKey && entry.itemType === 'DECORATION',
    );
    if (!item) throw new Error('装饰不存在');
    if ((demoState.items?.[decorationKey] || 0) < 1) throw new Error('尚未拥有该装饰');
    if (!Number.isInteger(slot) || slot < 0 || slot >= 3) throw new Error('展示位无效');
    const safeZone = SCENE_ZONES.includes(zone) ? zone : 'main';
    demoState.decorations = (demoState.decorations || []).filter(
      (placed) => !((placed.zone || 'main') === safeZone && (placed.slot === slot || placed.decorationKey === decorationKey)),
    );
    demoState.decorations.push({
      slot,
      zone: safeZone,
      decorationKey,
      placedAt: new Date().toISOString(),
      ...(Number.isFinite(Number(posX)) && Number.isFinite(Number(posY)) && posX !== null && posY !== null
        ? { posX: clamp01(posX), posY: clamp01(posY) }
        : {}),
    });
    saveDemoState(demoState);
  },

  removeDecoration(slot, zone = 'main') {
    const safeZone = SCENE_ZONES.includes(zone) ? zone : 'main';
    const before = (demoState.decorations || []).length;
    demoState.decorations = (demoState.decorations || []).filter(
      (placed) => !((placed.zone || 'main') === safeZone && placed.slot === slot),
    );
    if (demoState.decorations.length === before) throw new Error('该展示位没有装饰');
    saveDemoState(demoState);
  },

  // ---- 分级花库：出售 / 分解 / 批量出售 ----
  sellFlower(flowerKey, grade, quantity = 1) {
    const g = parseGrade(grade);
    if (g === 'LEGENDARY') throw new Error('顶级花不可直接出售，请使用拍卖或赠送');
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const taken = demoTakeGraded(demoState, flowerKey, qty, g);
    if (!taken) throw new Error('花朵库存不足');
    const total = demoUnitPrice(flowerKey, g) * qty;
    demoState.wallet.coins += total;
    demoState.ledger.push(makeLedger('coins', total, 'FLOWER_SELL', 'flower_sale', `${flowerKey}:${g}`));
    saveDemoState(demoState);
    return { sold: { flowerKey, grade: g, quantity: qty, unitPrice: demoUnitPrice(flowerKey, g), totalCoins: total } };
  },

  decomposeFlower(flowerKey, grade, quantity = 1) {
    const g = parseGrade(grade);
    if (g === 'LEGENDARY') throw new Error('顶级花不可分解');
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const taken = demoTakeGraded(demoState, flowerKey, qty, g);
    if (!taken) throw new Error('花朵库存不足');
    const stardust = GRADE_META[g].decomposeStardust * qty;
    demoState.wallet.stardust += stardust;
    demoState.ledger.push(makeLedger('stardust', stardust, 'FLOWER_DECOMPOSE', 'flower_decompose', `${flowerKey}:${g}`));
    saveDemoState(demoState);
    return { decomposed: { flowerKey, grade: g, quantity: qty, stardust } };
  },

  sellBatch(items) {
    const list = Array.isArray(items) ? items : [];
    if (!list.length) throw new Error('请选择要出售的花朵');
    let totalCoins = 0;
    for (const item of list) {
      const g = parseGrade(item.grade);
      if (g === 'LEGENDARY') throw new Error('顶级花不可直接出售');
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      const taken = demoTakeGraded(demoState, item.flowerKey, qty, g);
      if (!taken) throw new Error(`「${flowerName(item.flowerKey)}」库存不足`);
      totalCoins += demoUnitPrice(item.flowerKey, g) * qty;
    }
    demoState.wallet.coins += totalCoins;
    demoState.ledger.push(makeLedger('coins', totalCoins, 'FLOWER_SELL', 'flower_sale', 'batch'));
    saveDemoState(demoState);
    return { totalCoins };
  },

  // ---- 花市挂单 / 购买 / 拍卖 ----
  createListing(input) {
    const g = parseGrade(input.grade);
    if (g !== 'UNCOMMON' && g !== 'RARE') throw new Error('只有高级或稀有品级可以挂到花市');
    const qty = Math.max(1, Math.floor(Number(input.quantity) || 1));
    const askPrice = Math.max(1, Math.floor(Number(input.askPrice) || 0));
    const taken = demoTakeGraded(demoState, input.flowerKey, qty, g);
    if (!taken) throw new Error('花朵库存不足');
    demoState.market = demoState.market || { listings: [], auctions: [], recentSales: [] };
    const now = Date.now();
    const listing = {
      id: uid(),
      sellerId: 'demo-player',
      sellerName: 'Mira',
      flowerKey: input.flowerKey,
      grade: g,
      quality: 88,
      quantity: qty,
      askPrice,
      totalPrice: askPrice * qty,
      status: 'ACTIVE',
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + 72 * 3600 * 1000).toISOString(),
    };
    demoState.market.listings.push(listing);
    saveDemoState(demoState);
    return { listing };
  },

  buyListing(listingId) {
    demoState.market = demoState.market || { listings: [], auctions: [], recentSales: [] };
    const listing = demoState.market.listings.find((item) => item.id === listingId && item.status === 'ACTIVE');
    if (!listing) throw new Error('挂单不存在或已下架');
    if (listing.sellerId === 'demo-player') throw new Error('不能购买自己的挂单');
    if (demoState.wallet.coins < listing.totalPrice) throw new Error('金币不足');
    demoState.wallet.coins -= listing.totalPrice;
    demoAddGraded(demoState, listing.flowerKey, listing.grade, listing.quantity);
    listing.status = 'SOLD';
    listing.buyerId = 'demo-player';
    listing.soldAt = new Date().toISOString();
    demoState.market.recentSales.unshift({
      id: uid(),
      flowerKey: listing.flowerKey,
      flowerName: flowerName(listing.flowerKey),
      grade: listing.grade,
      gradeName: gradeName(listing.grade),
      quantity: listing.quantity,
      unitPrice: listing.askPrice,
      totalCoins: listing.totalPrice,
      sellerName: listing.sellerName,
      buyerName: 'Mira',
      channel: 'MARKET',
      createdAt: new Date().toISOString(),
    });
    demoState.ledger.push(makeLedger('coins', -listing.totalPrice, 'MARKET_BUY', 'market_listing', listing.id));
    saveDemoState(demoState);
    return { purchased: { flowerKey: listing.flowerKey, grade: listing.grade, quantity: listing.quantity, totalCoins: listing.totalPrice } };
  },

  cancelListing(listingId) {
    const listing = (demoState.market?.listings || []).find((item) => item.id === listingId && item.status === 'ACTIVE');
    if (!listing) throw new Error('挂单不存在或已结束');
    if (listing.sellerId !== 'demo-player') throw new Error('只能下架自己的挂单');
    listing.status = 'CANCELLED';
    demoAddGraded(demoState, listing.flowerKey, listing.grade, listing.quantity);
    saveDemoState(demoState);
  },

  createAuction(input) {
    const g = parseGrade(input.grade || 'LEGENDARY');
    if (g !== 'LEGENDARY') throw new Error('只有顶级花可以发起拍卖');
    const startPrice = Math.max(2000, Math.floor(Number(input.startPrice) || 2000));
    const taken = demoTakeGraded(demoState, input.flowerKey, 1, 'LEGENDARY');
    if (!taken) throw new Error('没有该顶级花库存');
    demoState.market = demoState.market || { listings: [], auctions: [], recentSales: [] };
    const now = Date.now();
    const auction = {
      id: uid(),
      sellerId: 'demo-player',
      sellerName: 'Mira',
      flowerKey: input.flowerKey,
      grade: 'LEGENDARY',
      quality: 98,
      title: String(input.title || '').trim() || `${flowerName(input.flowerKey)}·拍卖`,
      startPrice,
      currentPrice: startPrice,
      currentBidderId: null,
      currentBidderName: null,
      bidCount: 0,
      status: 'ACTIVE',
      createdAt: new Date(now).toISOString(),
      endsAt: new Date(now + Math.max(1, Number(input.durationHours) || 24) * 3600 * 1000).toISOString(),
    };
    demoState.market.auctions.push(auction);
    saveDemoState(demoState);
    return { auction };
  },

  bidAuction(auctionId, amount) {
    const auction = (demoState.market?.auctions || []).find((item) => item.id === auctionId && item.status === 'ACTIVE');
    if (!auction) throw new Error('拍卖不存在或已结束');
    const minNext = Math.max(Number(auction.currentPrice) + 50, Math.ceil(Number(auction.currentPrice) * 1.05));
    const bid = Math.floor(Number(amount) || 0);
    if (bid < minNext) throw new Error(`出价至少需要 ${minNext} 金币`);
    if (auction.currentBidderId === 'demo-player') throw new Error('你已经是最高出价者');
    if (demoState.wallet.coins < bid) throw new Error('金币不足');
    demoState.wallet.coins -= bid;
    auction.currentPrice = bid;
    auction.currentBidderId = 'demo-player';
    auction.currentBidderName = 'Mira';
    auction.bidCount = Number(auction.bidCount || 0) + 1;
    demoState.ledger.push(makeLedger('coins', -bid, 'AUCTION_BID', 'auction', auction.id));
    saveDemoState(demoState);
    return { auction };
  },

  cancelAuction(auctionId) {
    const auction = (demoState.market?.auctions || []).find((item) => item.id === auctionId && item.status === 'ACTIVE');
    if (!auction) throw new Error('拍卖不存在或已结束');
    if (auction.sellerId !== 'demo-player') throw new Error('只能取消自己的拍卖');
    if (auction.bidCount > 0) throw new Error('已有出价，无法取消');
    auction.status = 'CANCELLED';
    demoAddGraded(demoState, auction.flowerKey, 'LEGENDARY', 1);
    saveDemoState(demoState);
  },

  // ---- 赠礼 ----
  sendGift(input) {
    const friend = (demoState.social.friends || []).find((item) => item.playerId === input.friendId);
    if (!friend) throw new Error('只能赠送给好友');
    const g = parseGrade(input.grade);
    const qty = Math.max(1, Math.min(9, Math.floor(Number(input.quantity) || 1)));
    const taken = demoTakeGraded(demoState, input.flowerKey, qty, g);
    if (!taken) throw new Error('花朵库存不足');
    demoState.gifts = demoState.gifts || [];
    const now = new Date().toISOString();
    const gift = {
      id: uid(),
      direction: 'sent',
      senderId: 'demo-player',
      senderName: 'Mira',
      recipientId: friend.playerId,
      recipientName: friend.nickname,
      flowerKey: input.flowerKey,
      grade: g,
      quantity: qty,
      message: String(input.message || '').slice(0, 120),
      cardTitle: String(input.cardTitle || '').slice(0, 30),
      flowerLanguage: flowerByKey(input.flowerKey).language || flowerByKey(input.flowerKey).flowerLanguage || '',
      vaseKey: String(input.vaseKey || ''),
      accessoryKey: String(input.accessoryKey || ''),
      status: 'PENDING',
      claimedAt: null,
      createdAt: now,
    };
    demoState.gifts.unshift(gift);
    saveDemoState(demoState);
    return { gift };
  },

  claimGift(giftId) {
    const gift = (demoState.gifts || []).find((item) => item.id === giftId);
    if (!gift) throw new Error('礼物不存在');
    if (gift.direction !== 'received') throw new Error('只能领取收到的礼物');
    if (gift.status === 'CLAIMED') throw new Error('这份礼物已经领取过了');
    demoAddGraded(demoState, gift.flowerKey, gift.grade || 'COMMON', Number(gift.quantity || 1));
    gift.status = 'CLAIMED';
    gift.claimedAt = new Date().toISOString();
    saveDemoState(demoState);
    return { claimed: { flowerKey: gift.flowerKey, grade: gift.grade, quantity: gift.quantity } };
  },

  sendGardenMessage(friendId, content) {
    const friend = demoState.social.friends.find((item) => item.playerId === friendId);
    if (!friend) throw new Error('好友不存在');
    const text = String(content || '').trim();
    if (!text) throw new Error('请输入留言内容');
    demoState.social.messages = demoState.social.messages || {};
    demoState.social.messages[friendId] = demoState.social.messages[friendId] || [];
    demoState.social.messages[friendId].unshift({
      id: uid(),
      playerId: friendId,
      authorId: 'demo-player',
      authorNickname: 'Mira',
      content: text,
      createdAt: new Date().toISOString(),
      canDelete: true,
    });
    saveDemoState(demoState);
  },

  deleteGardenMessage(messageId) {
    demoState.social.messages = demoState.social.messages || {};
    for (const friendId of Object.keys(demoState.social.messages)) {
      demoState.social.messages[friendId] = demoState.social.messages[friendId].filter(
        (item) => item.id !== messageId,
      );
    }
    demoState.social.myMessages = (demoState.social.myMessages || []).filter(
      (item) => item.id !== messageId,
    );
    if (socialMessages) {
      for (const friendId of Object.keys(socialMessages)) {
        if (socialMessages[friendId]?.messages) {
          socialMessages[friendId].messages = socialMessages[friendId].messages.filter(
            (item) => item.id !== messageId,
          );
        }
      }
    }
    saveDemoState(demoState);
  },

  claimEventMilestone(eventKey, milestoneKey) {
    const template = EVENT_TEMPLATES.find((item) => item.key === eventKey);
    if (!template) throw new Error('活动不存在');
    const milestone = template.milestones.find((item) => item.key === milestoneKey);
    if (!milestone) throw new Error('里程碑不存在');
    const timing = (demoState.events || []).find((item) => item.key === eventKey);
    if (timing) {
      const now = Date.now();
      if (now < new Date(timing.startsAt).getTime() || now > new Date(timing.endsAt).getTime()) {
        throw new Error('活动未开始或已结束');
      }
    }
    if ((demoState.eventClaims || {})[milestoneKey]) {
      throw new Error('该里程碑奖励已领取');
    }
    const stats = {
      plantCount: demoState.stats.plantCount,
      harvestCount: demoState.stats.harvestCount,
      breedCount: demoState.stats.breedCount,
      completedOrders: demoState.stats.completedOrders,
      discoveredFlowers: Object.keys(demoState.discoveries || {}).length,
      shopPurchaseCount: demoState.stats.shopPurchaseCount,
      earnedCoins: demoState.stats.earnedCoins,
    };
    const points =
      stats.plantCount * EVENT_POINTS_FORMULA.plant +
      stats.harvestCount * EVENT_POINTS_FORMULA.harvest +
      stats.breedCount * EVENT_POINTS_FORMULA.breed +
      stats.completedOrders * EVENT_POINTS_FORMULA.order +
      stats.discoveredFlowers * EVENT_POINTS_FORMULA.discovery +
      stats.shopPurchaseCount * EVENT_POINTS_FORMULA.shopPurchase;
    const map = {
      PLANT_COUNT: stats.plantCount,
      HARVEST_COUNT: stats.harvestCount,
      BREED_COUNT: stats.breedCount,
      COMPLETE_ORDERS: stats.completedOrders,
      DISCOVER_FLOWERS: stats.discoveredFlowers,
      SHOP_PURCHASE_COUNT: stats.shopPurchaseCount,
      EARN_COINS: stats.earnedCoins,
      EVENT_POINTS: points,
    };
    if ((map[milestone.conditionType] || 0) < milestone.target) {
      throw new Error('里程碑尚未达成');
    }
    demoState.eventClaims = demoState.eventClaims || {};
    demoState.eventClaims[milestoneKey] = new Date().toISOString();
    demoState.xp = (demoState.xp || 0) + milestone.rewardXp;
    demoState.wallet.coins += milestone.rewardCoins;
    demoState.wallet.petals += milestone.rewardPetals;
    demoState.wallet.stardust += milestone.rewardStardust;
    if (milestone.rewardCoins > 0) {
      demoState.ledger.push(makeLedger('coins', milestone.rewardCoins, 'EVENT_REWARD', 'event_milestone', milestoneKey));
    }
    if (milestone.rewardPetals > 0) {
      demoState.ledger.push(makeLedger('petals', milestone.rewardPetals, 'EVENT_REWARD', 'event_milestone', milestoneKey));
    }
    if (milestone.rewardStardust > 0) {
      demoState.ledger.push(makeLedger('stardust', milestone.rewardStardust, 'EVENT_REWARD', 'event_milestone', milestoneKey));
    }
    saveDemoState(demoState);
  },

  markNotificationRead(id) {
    const item = (demoState.notifications || []).find((notification) => notification.id === id);
    if (!item) throw new Error('通知不存在');
    if (!item.readAt) item.readAt = new Date().toISOString();
    saveDemoState(demoState);
  },

  markAllNotificationsRead() {
    const nowIso = new Date().toISOString();
    for (const item of demoState.notifications || []) {
      if (!item.readAt) item.readAt = nowIso;
    }
    saveDemoState(demoState);
  },

  deleteNotification(id) {
    demoState.notifications = (demoState.notifications || []).filter(
      (notification) => notification.id !== id,
    );
    saveDemoState(demoState);
  },

  registerPushToken(platform) {
    const token = `demo-${String(platform || 'WEB').toLowerCase()}-${Date.now()}`;
    const preview =
      token.length <= 12
        ? `${token.slice(0, 2)}***${token.slice(-2)}`
        : `${token.slice(0, 6)}...${token.slice(-4)}`;
    const nowIso = new Date().toISOString();
    demoState.pushTokens = demoState.pushTokens || [];
    demoState.pushTokens.unshift({
      id: uid(),
      platform: platform || 'WEB',
      tokenPreview: preview,
      enabled: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    saveDemoState(demoState);
  },

  removePushToken(deviceId) {
    demoState.pushTokens = (demoState.pushTokens || []).filter(
      (device) => device.id !== deviceId,
    );
    saveDemoState(demoState);
  },

  completeTutorialStep(key) {
    const step = TUTORIAL_STEPS.find((item) => item.key === key);
    if (!step) throw new Error('引导步骤不存在');
    demoState.tutorial = demoState.tutorial || { startedAt: new Date().toISOString(), skippedAt: null, completedAt: null };
    demoState.tutorialClaims = demoState.tutorialClaims || {};
    if (demoState.tutorialClaims[key]) throw new Error('该引导步骤已完成');
    const status = demoState.tutorial.completedAt
      ? 'COMPLETED'
      : demoState.tutorial.skippedAt
        ? 'SKIPPED'
        : 'IN_PROGRESS';
    if (status === 'SKIPPED') throw new Error('请先恢复新手引导');
    const index = TUTORIAL_STEPS.findIndex((item) => item.key === key);
    const previousClaimed = TUTORIAL_STEPS.slice(0, index).every(
      (previous) => !!demoState.tutorialClaims[previous.key],
    );
    if (!previousClaimed) throw new Error('请先完成前面的引导步骤');
    const progress = demoProgress(demoState, step.conditionType);
    if (step.conditionType !== 'CONFIRM' && progress < step.target) {
      throw new Error('还未完成该步骤的条件');
    }
    const nowIso = new Date().toISOString();
    demoState.tutorialClaims[key] = nowIso;
    demoState.xp = (demoState.xp || 0) + step.rewards.xp;
    demoState.wallet.coins += step.rewards.coins;
    demoState.wallet.petals += step.rewards.petals;
    demoState.wallet.stardust += step.rewards.stardust;
    if (step.rewards.coins > 0) {
      demoState.ledger.push(makeLedger('coins', step.rewards.coins, 'TUTORIAL_REWARD', 'tutorial_step', key, nowIso));
    }
    if (step.rewards.petals > 0) {
      demoState.ledger.push(makeLedger('petals', step.rewards.petals, 'TUTORIAL_REWARD', 'tutorial_step', key, nowIso));
    }
    if (step.rewards.stardust > 0) {
      demoState.ledger.push(makeLedger('stardust', step.rewards.stardust, 'TUTORIAL_REWARD', 'tutorial_step', key, nowIso));
    }
    if (Object.keys(demoState.tutorialClaims).length >= TUTORIAL_STEPS.length) {
      demoState.tutorial.completedAt = nowIso;
      demoState.tutorial.skippedAt = null;
    }
    saveDemoState(demoState);
  },

  skipTutorial() {
    demoState.tutorial = demoState.tutorial || { startedAt: new Date().toISOString(), skippedAt: null, completedAt: null };
    if (demoState.tutorial.completedAt) throw new Error('新手引导已完成，无需跳过');
    if (!demoState.tutorial.skippedAt) demoState.tutorial.skippedAt = new Date().toISOString();
    saveDemoState(demoState);
  },

  startTutorial() {
    demoState.tutorial = demoState.tutorial || { startedAt: new Date().toISOString(), skippedAt: null, completedAt: null };
    if (demoState.tutorial.skippedAt && !demoState.tutorial.completedAt) {
      demoState.tutorial.skippedAt = null;
    }
    saveDemoState(demoState);
  },
};
