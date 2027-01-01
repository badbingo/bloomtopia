// Bloomtopia Web — Modern Game Shell & Core Runtime
(function () {
  window.BloomModernGuide = true;

  const BT = (window.BT = {
    cache: {},
    core: { me: null, tasksToday: null, side: null, burst: null, world: null, story: null, letters: null },
    _promises: {},
    modal: null,
    modals: {},
    actions: {},
    pages: {},
    busy: false,
    lang: null,
    state: {
      zone: (typeof window.currentZone === 'string' && window.currentZone) || 'main',
      tray: null,
      seedBagTab: 'seeds',
      selectedPotKey: 'pot_clay_basic',
      armedSeed: null,
      selectedPlotIndex: null,
      decorKey: null,
      shopFilter: 'SEED',
      shopSearch: '',
      crossParentSlot: null,
      storyFilter: 'all',
    },
    lab: { sub: 'cross', a: null, b: null, c: null, picking: null, items: [], preview: null, previewing: false },
    sub: {},
  });

  // ---- Localization & formatting helpers ----
  BT.t = function (zh, vars) {
    return window.BloomI18n ? window.BloomI18n.t(zh, vars) : zh;
  };
  const t = BT.t;
  BT.isEn = function () {
    return !!(window.BloomI18n && window.BloomI18n.isEn());
  };
  BT.esc = function (s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };
  BT.num = function (n) {
    const v = Number(n || 0);
    if (Math.abs(v) >= 1000000) return (v / 1000000).toFixed(1).replace(/\.0$/, '') + (BT.isEn() ? 'M' : 'M');
    if (Math.abs(v) >= 10000 && BT.isEn()) return (v / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return v.toLocaleString(BT.isEn() ? 'en-US' : 'zh-CN');
  };
  BT.dur = function (ms) {
    const s = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };
  BT.longDur = function (sec) {
    sec = Math.max(0, Math.round(Number(sec) || 0));
    if (BT.isEn()) {
      if (sec >= 3600) return `${Math.floor(sec / 3600)}h ${Math.floor((sec % 3600) / 60)}m`;
      if (sec >= 60) return `${Math.floor(sec / 60)}m ${sec % 60}s`;
      return `${sec}s`;
    }
    if (sec >= 3600) return `${Math.floor(sec / 3600)} 小时 ${Math.floor((sec % 3600) / 60) ? Math.floor((sec % 3600) / 60) + ' 分' : ''}`.trim();
    if (sec >= 60) return `${Math.floor(sec / 60)} 分${sec % 60 ? ' ' + (sec % 60) + ' 秒' : ''}`;
    return `${sec} 秒`;
  };
  BT.now = function () {
    return Date.now() + (apiAdapter.serverOffset || 0);
  };

  // ---- Pot catalog (identical geometry to iOS FlowerPotCatalog) ----
  BT.POTS = [
    { shortKey: 'clay_basic', key: 'pot_clay_basic', zhName: '粗陶素盆', enName: 'Basic Clay Pot', zhDesc: '赤陶素烧圆腹盆，盆沿厚实温润，是每位花匠的第一只花盆（默认免费拥有）。购买即永久解锁样式使用权，可在花园无限摆放。', enDesc: 'Round belly fired-clay pot with a thick, warm rim — every gardener’s very first pot (owned by default). Unlocks permanently for unlimited placement in your garden.', aw: 201, ah: 175, soilAbove: 150, ry: 13.6, rootLandFrac: 0.08, displayH: 72, bloomTarget: 94, footFrac: 0.485, price: 300, currency: 'coins', growthBonusPct: 0 },
    { shortKey: 'white_ceramic', key: 'pot_white_ceramic', zhName: '素白瓷筒盆', enName: 'Plain White Ceramic Pot', zhDesc: '素白釉面直筒瓷盆，线条干净利落，衬得花色更清透。购买即永久解锁样式使用权，可在花园无限摆放。', enDesc: 'Plain white glazed cylindrical porcelain pot with clean lines that make flower colors clearer. Unlocks permanently for unlimited garden placement.', aw: 164, ah: 177, soilAbove: 154, ry: 13.0, rootLandFrac: 0.08, displayH: 78, bloomTarget: 98, footFrac: 0.585, price: 600, currency: 'coins', growthBonusPct: 0 },
    { shortKey: 'mauve_urn', key: 'pot_mauve_urn', zhName: '原石粗陶盆', enName: 'Raw Stone Clay Pot', zhDesc: '原石打磨的粗陶厚壁盆，盆口随形起伏、岩纹质朴，像从山间拾回的一方小石臼。购买即永久解锁样式使用权，可在花园无限摆放。', enDesc: 'Thick-walled coarse clay pot ground from raw stone, with an organic rim and natural rock texture like a stone mortar from the hills. Unlocks permanently for unlimited garden placement.', aw: 207, ah: 165, soilAbove: 134, ry: 16.1, rootLandFrac: 0.08, displayH: 76, bloomTarget: 96, footFrac: 0.466, price: 1200, currency: 'coins', growthBonusPct: 0 },
    { shortKey: 'ivory_relief', key: 'pot_ivory_relief', zhName: '象牙浮雕瓷盆', enName: 'Ivory Relief Porcelain Pot', zhDesc: '象牙白瓷胎细腻，器身缠枝浮雕描金，圈足鎏金。购买即永久解锁样式使用权，可在花园无限摆放。', enDesc: 'Fine ivory-white porcelain with raised scrolling-branch relief traced in gold and a gilded ring foot. Unlocks permanently for unlimited garden placement.', aw: 185, ah: 183, soilAbove: 159, ry: 12.4, rootLandFrac: 0.08, displayH: 86, bloomTarget: 106, footFrac: 0.551, price: 1800, currency: 'coins', growthBonusPct: 0 },
    { shortKey: 'frost_moon_glass', key: 'pot_frost_moon_glass', zhName: '霜月琉璃盆', enName: 'Frost Moon Glass Pot', zhDesc: '半透明冰蓝琉璃质地，盆壁星光流转，在月光下会泛出星砂般的光。星尘花盆专属：浇水后生长速度 +10%（播种时生效）。购买即永久解锁样式使用权，可在花园无限摆放。', enDesc: 'Translucent ice-blue glazed glass with starlight drifting across its walls and star-sand shimmer under moonlight. Stardust pot exclusive: +10% growth speed after watering (takes effect at sowing). Unlocks permanently for unlimited garden placement.', aw: 187, ah: 175, soilAbove: 149, ry: 13.6, rootLandFrac: 0.08, displayH: 88, bloomTarget: 108, footFrac: 0.511, price: 68, currency: 'stardust', growthBonusPct: 10 },
    { shortKey: 'crimson_lantern', key: 'pot_crimson_lantern', zhName: '绯灯金边盆', enName: 'Crimson Gold-Edged Pot', zhDesc: '绛红陶胎描金卷草纹，高脚圈足托起一盏暖灯般的绯色。星尘花盆专属：浇水后生长速度 +15%（播种时生效）。购买即永久解锁样式使用权，可在花园无限摆放。', enDesc: 'Deep crimson clay traced with gilt scrollwork, its tall foot cradling a warm lantern-red glow. Stardust pot exclusive: +15% growth speed after watering (takes effect at sowing). Unlocks permanently for unlimited garden placement.', aw: 189, ah: 181, soilAbove: 158, ry: 12.4, rootLandFrac: 0.08, displayH: 88, bloomTarget: 108, footFrac: 0.534, price: 98, currency: 'stardust', growthBonusPct: 15 },
    { shortKey: 'wood_barrel', key: 'pot_wood_barrel', zhName: '藤蔓木桶盆', enName: 'Vine-Wrapped Barrel Pot', zhDesc: '橡木桶改制的花盆，铁箍两道、藤蔓攀缘，带着果园的质朴气息。购买即永久解锁样式使用权，可在花园无限摆放。', enDesc: 'An oak barrel repurposed as a planter, bound with two iron hoops and climbing vines with rustic orchard charm. Unlocks permanently for unlimited garden placement.', aw: 221, ah: 193, soilAbove: 157, ry: 14.3, rootLandFrac: 0.08, displayH: 86, bloomTarget: 106, footFrac: 0.556, price: 2600, currency: 'coins', growthBonusPct: 0 },
    { shortKey: 'moon_pearl_crown', key: 'pot_moon_pearl_crown', zhName: '月华珠冕幻彩瓷盆', enName: 'Moon Pearl Crown Iridescent Pot', zhDesc: '月华珍珠母贝幻彩釉，粉青渐变如珠光流转，盆口描一圈柔光。星尘花盆专属：浇水后生长速度 +25%（播种时生效）。购买即永久解锁样式使用权，可在花园无限摆放。', enDesc: 'Moonlit mother-of-pearl iridescent glaze shifting from blush to celadon with a soft halo around the rim. Stardust pot exclusive: +25% growth speed after watering (takes effect at sowing). Unlocks permanently for unlimited garden placement.', aw: 209, ah: 183, soilAbove: 156, ry: 13.6, rootLandFrac: 0.08, displayH: 96, bloomTarget: 114, footFrac: 0.478, price: 128, currency: 'stardust', growthBonusPct: 25 },
    { shortKey: 'celadon_tall', key: 'pot_celadon_tall', zhName: '青瓷莲纹盆', enName: 'Celadon Lotus Pot', zhDesc: '青瓷釉色温润，盆身浮雕莲瓣层叠绽放，清雅出尘。购买即永久解锁样式使用权，可在花园无限摆放。', enDesc: 'Warm, lustrous celadon glaze with layered relief lotus petals in full bloom — pure and refined. Unlocks permanently for unlimited garden placement.', aw: 207, ah: 177, soilAbove: 150, ry: 14.9, rootLandFrac: 0.08, displayH: 84, bloomTarget: 104, footFrac: 0.451, price: 3400, currency: 'coins', growthBonusPct: 0 },
    { shortKey: 'star_gilt_urn', key: 'pot_star_gilt_urn', zhName: '星穹紫晶盆', enName: 'Star Dome Amethyst Pot', zhDesc: '紫晶星穹质感盆身，两道星环流光环绕托底，仿佛把一小片夜空捧在手里。星尘花盆专属：浇水后生长速度 +30%（播种时生效）。购买即永久解锁样式使用权，可在花园无限摆放。', enDesc: 'Amethyst star-dome finish with two glowing star rings orbiting its base, like holding a slice of night sky. Stardust pot exclusive: +30% growth speed after watering (takes effect at sowing). Unlocks permanently for unlimited garden placement.', aw: 279, ah: 180, soilAbove: 154, ry: 10.5, rootLandFrac: 0.08, displayH: 80, bloomTarget: 104, footFrac: 0.314, price: 168, currency: 'stardust', growthBonusPct: 30 },
  ].map((p) => Object.assign(p, {
    name: p.zhName,
    assetWidth: p.aw,
    assetHeight: p.ah,
    soilAboveBottomPx: p.soilAbove,
    soilRadiusYPx: p.ry,
    displayHeight: p.displayH,
    bloomTargetHeight: p.bloomTarget,
    potTextureName: `Pot_${p.shortKey}`,
    frontTextureName: `PotFront_${p.shortKey}`,
  }));
  BT.potEntry = function (key) {
    const raw = String(key === undefined || key === null ? '' : key).trim();
    const k = raw || 'pot_clay_basic';
    const short = k.replace(/^pot_/, '');
    const found = BT.POTS.find((p) => p.key === k || p.shortKey === short);
    if (found) return found;
    if (!raw) return BT.POTS[0];
    // 未知花盆键保留请求自身的 key，不兜底错配成粗陶素盆
    return Object.assign({}, BT.POTS[0], {
      key: k.startsWith('pot_') ? k : `pot_${k}`,
      shortKey: short,
      zhName: k,
      enName: k,
      name: k,
      zhDesc: '',
      enDesc: '',
      growthBonusPct: 0,
      isFallbackPot: true,
    });
  };
  BT.potName = function (key) {
    const p = BT.potEntry(key);
    if (p.isFallbackPot) return String(key || p.zhName);
    if (BT.isEn()) {
      const en = BT.t(p.zhName);
      return en && en !== p.zhName ? en : (p.enName || p.zhName);
    }
    return p.zhName;
  };
  BT.potDesc = function (key) {
    const p = BT.potEntry(key);
    if (p.isFallbackPot) return '';
    if (BT.isEn()) {
      const en = BT.t(p.zhDesc);
      return en && en !== p.zhDesc ? en : (p.enDesc || '');
    }
    return p.zhDesc;
  };
  BT.potImg = function (key, front) {
    const p = BT.potEntry(key);
    return `./assets/pots/${front ? 'PotFront_' : 'Pot_'}${p.isFallbackPot ? 'clay_basic' : p.shortKey}.png`;
  };
  BT.potUnlocked = function (key) {
    const full = BT.potEntry(key).key;
    if (full === 'pot_clay_basic') return true;
    const items = (view && view.inventory && view.inventory.items) || [];
    if (items.some((i) => i.itemKey === full && Number(i.quantity) >= 1)) return true;
    const shop = (view && view.shop && view.shop.items) || [];
    const s = shop.find((i) => i.key === full);
    return !!(s && Number(s.owned) >= 1);
  };
  BT.codexList = function () {
    const c = view && view.codex;
    return Array.isArray(c) ? c : (c && Array.isArray(c.flowers) ? c.flowers : []);
  };
  BT.shopItem = function (key) {
    return (((view && view.shop && view.shop.items) || []).find((i) => i.key === key)) || null;
  };

  BT.flowerTitle = function (key, fallback) {
    if (!key) return fallback || '';
    const f = flowerByKey(key);
    if (f && f.name && f.name !== key) return f.name;
    return fallback || key;
  };

  BT.gradeMeta = function (grade) {
    const g = String(grade || 'COMMON').toUpperCase();
    return GRADE_META[g] || GRADE_META.COMMON;
  };
  BT.gradeName = function (grade) {
    if (!grade) return '';
    const m = BT.gradeMeta(grade);
    const map = { COMMON: '普通', UNCOMMON: '高级', RARE: '稀有', LEGENDARY: '顶级' };
    return BT.t(map[m.key] || m.name);
  };
  BT.rarityBadge = function (rarity) {
    const map = { COMMON: ['', '普通'], UNCOMMON: ['bt-badge-jade', '高级'], RARE: ['bt-badge-blue', '稀有'], LEGENDARY: ['bt-badge-gold', '传说'] };
    const [cls, label] = map[String(rarity || 'COMMON').toUpperCase()] || map.COMMON;
    return `<span class="bt-badge ${cls}">${BT.esc(BT.t(label))}</span>`;
  };
  BT.gradeBadge = function (grade) {
    if (!grade) return '';
    const cls = { COMMON: '', UNCOMMON: 'bt-badge-jade', RARE: 'bt-badge-blue', LEGENDARY: 'bt-badge-gold' }[String(grade).toUpperCase()] || '';
    return `<span class="bt-badge ${cls}">${BT.esc(BT.gradeName(grade))}</span>`;
  };

  const COIN_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" style="vertical-align:-3px" aria-hidden="true"><defs><radialGradient id="btCg" cx="38%" cy="32%" r="70%"><stop offset="0%" stop-color="#fff1a8"/><stop offset="55%" stop-color="#f2c14e"/><stop offset="100%" stop-color="#b77a17"/></radialGradient></defs><circle cx="12" cy="12" r="10.5" fill="url(#btCg)" stroke="#8a5a0b" stroke-width="1.2"/><circle cx="12" cy="12" r="7.2" fill="none" stroke="#fff3b0" stroke-opacity=".7" stroke-width="1"/><path d="M12 7.5l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z" fill="#9b6610"/></svg>';
  BT.curSymbol = function (currency) {
    if (currency === 'coins') return COIN_SVG;
    return { stardust: '<span style="color:#bfe6ff">✦</span>', petals: '<span style="color:#f3a3c4">✿</span>', dew: '<span style="color:#8fd4ff">💧</span>', xp: '<span style="color:#e8c778">★</span>' }[currency] || '•';
  };
  BT.rewardHtml = function (r, compact) {
    if (!r) return '';
    const parts = [];
    const push = (key, label) => {
      if (r[key] !== undefined && r[key] !== null && Number(r[key]) !== 0) {
        parts.push(`<span>${BT.curSymbol(key)} ${compact ? '' : '+' }${BT.num(r[key])} ${BT.esc(label || '')}</span>`);
      }
    };
    if (compact) {
      ['coins', 'stardust', 'petals', 'xp'].forEach((k) => {
        if (Number(r[k]) > 0) parts.push(`<span title="${BT.t(k === 'xp' ? '经验' : k === 'coins' ? '金币' : k === 'stardust' ? '星辰' : '花瓣')}">${BT.curSymbol(k)} ${BT.num(r[k])}</span>`);
      });
    } else {
      push('coins', t('金币'));
      push('stardust', t('星辰'));
      push('petals', t('花瓣'));
      push('dew', t('露水'));
      push('xp', t('经验'));
    }
    if (r.itemKey && Number(r.itemQty)) parts.push(`<span>🎁 ${BT.esc(r.itemKey)} ×${r.itemQty}</span>`);
    return `<span class="bt-row" style="gap:8px;font-size:12px;color:var(--bt-gold-bright)">${parts.join('') || `<span class="bt-muted">${t('奖励')}</span>`}</span>`;
  };

  BT.avatar = function (key, opts) {
    opts = opts || {};
    return `<span class="bt-inline-avatar" style="width:${opts.size || 44}px;height:${opts.size || 44}px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">${flowerSvg(key, { stage: 'bloom', rarity: opts.rarity, traits: opts.traits, grade: opts.grade, animated: false })}</span>`;
  };

  // ---- Friendly API error mapping ----
  const ERR_MAP = {
    INSUFFICIENT_COINS: ['金币不足，先去收获花朵或完成任务吧', 'Not enough coins. Harvest flowers or complete quests first.'],
    INSUFFICIENT_STARDUST: ['星辰不足', 'Not enough stardust.'],
    ALREADY_WATERED: ['土壤水分已经很充足啦', 'Soil is already fully watered.'],
    NUTRIENTS_FULL: ['养分已满，不需要再施肥了', 'Nutrients are already full.'],
    NOTHING_TO_WATER: ['这块地还没有可以浇水的花', 'Nothing to water on this plot.'],
    NOTHING_TO_FERTILIZE: ['这块地还没有可以施肥的花', 'Nothing to fertilize on this plot.'],
    FLOWER_NOT_READY: ['花朵还没成熟，再等等吧', 'Flower is not ready to harvest yet.'],
    PLOT_OCCUPIED: ['这个花盆里已经种着花啦', 'This pot already has a growing flower.'],
    PLOT_ALREADY_HAS_POT: ['这个位置已经有花盆了', 'There is already a pot here.'],
    PLOT_HAS_NO_POT: ['这里没有空花盆可以收回', 'There is no empty pot to return.'],
    PLOT_NOT_EMPTY: ['请先收回空花盆', 'Please return the empty pot first.'],
    FLOWER_POT_NOT_OWNED: ['这款花盆尚未解锁，前往商店解锁永久使用权', 'Pot style not unlocked yet. Visit the Shop to unlock it permanently.'],
    FLOWER_POT_REQUIRED: ['非钻石花卉需要先摆放花盆', 'Non-diamond flowers require a flower pot.'],
    DIAMOND_GREENHOUSE_ONLY: ['钻石级花卉只能种在温室花房', 'Diamond flowers can only grow in the Greenhouse.'],
    DIAMOND_POT_CONFLICT: ['钻石级花卉无需花盆，请先收起花盆', 'Diamond flowers grow without pots. Return the pot first.'],
    DIAMOND_LINEAGE_BREED_ONLY: ['钻石花种只能通过杂交培育获得', 'Diamond lineage species can only be bred.'],
    SEED_ALREADY_USED: ['这颗种子已经被种下了', 'This seed has already been planted.'],
    SEED_NOT_FOUND: ['找不到这颗种子', 'Seed not found.'],
    ITEM_NOT_OWNED: ['缺少所需道具', 'Required item not owned.'],
    JOB_NOT_RUNNING: ['培育已结束或不可加速', 'Breeding job is no longer running.'],
    USERNAME_INVALID: ['用户名需为 3-20 位字母、数字或下划线', 'Username must be 3-20 letters, digits or underscores.'],
    EMAIL_INVALID: ['请输入正确的邮箱地址', 'Please enter a valid email address.'],
    PASSWORD_INVALID: ['密码长度需为 8-64 位', 'Password must be 8-64 characters.'],
    CODE_INVALID: ['验证码不正确，请重新输入', 'Incorrect verification code.'],
    CODE_EXPIRED: ['验证码已过期，请重新获取', 'Code expired. Please request a new one.'],
    CODE_SEND_TOO_FREQUENT: ['发送太频繁啦，请稍后再试', 'Sending too frequently. Please try again shortly.'],
    USERNAME_TAKEN: ['该用户名已被使用', 'Username already taken.'],
    EMAIL_ALREADY_REGISTERED: ['该邮箱已注册，请直接登录', 'Email already registered. Please sign in.'],
    EMAIL_NOT_REGISTERED: ['该邮箱尚未注册正式账号', 'Email is not registered yet.'],
    INVALID_CREDENTIALS: ['账号或密码不正确', 'Incorrect account or password.'],
    LOGGED_IN_ELSEWHERE: ['你的账号已在 App 端登录，当前网页端已退出，请重新登录', 'This account is now signed in on the App. You have been signed out on the web — please sign in again.'],
  };
  BT.friendlyError = function (raw) {
    raw = String(raw || '');
    // 服务端按 x-lang 返回的中文业务提示（花种未解锁/除虫肥料不足/分解被拒/花艺超上限等）直接透传给玩家
    if (!BT.isEn() && /[一-龥]/.test(raw)) return raw;
    for (const code of Object.keys(ERR_MAP)) {
      if (raw.includes(code)) return BT.isEn() ? ERR_MAP[code][1] : ERR_MAP[code][0];
    }
    if (raw.includes('INSUFFICIENT_COINS')) return BT.isEn() ? ERR_MAP.INSUFFICIENT_COINS[1] : ERR_MAP.INSUFFICIENT_COINS[0];
    // Server messages may already be localized by x-lang
    return raw || t('操作失败，请稍后重试');
  };

  // ---- Data cache & core extras ----
  BT.api = function (method, path, body) {
    return apiAdapter.request(method, path, body);
  };

  BT.ensure = function (key, fetcher, opts) {
    opts = opts || {};
    if (!opts.force && Object.prototype.hasOwnProperty.call(BT.cache, key)) {
      return Promise.resolve(BT.cache[key]);
    }
    if (BT._promises[key]) return BT._promises[key];
    const p = Promise.resolve()
      .then(fetcher)
      .then((data) => {
        BT.cache[key] = data;
        delete BT._promises[key];
        return data;
      })
      .catch((err) => {
        delete BT._promises[key];
        BT.cache[key] = { __error: BT.friendlyError(err) };
        return BT.cache[key];
      });
    BT._promises[key] = p;
    return p;
  };

  BT.softRender = function () {
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA') && active.value && active.closest('.bt-modal, .bt-content')) {
      return;
    }
    BT.renderAll();
  };

  BT.loadModule = function (key, fetcher) {
    if (Object.prototype.hasOwnProperty.call(BT.cache, key)) return;
    if (BT._promises[key]) return;
    BT.ensure(key, fetcher).then(() => BT.softRender());
  };

  BT.loadCoreExtras = function (force) {
    const get = (path) => BT.api('GET', path).catch(() => null);
    const jobs = [
      ['me', () => get('/auth/me')],
      ['tasksToday', () => get('/tasks/today')],
      ['side', () => get('/tasks/side')],
      ['burst', () => get('/garden/bloom-burst')],
      ['world', () => get('/world')],
      ['story', () => get('/story')],
      ['letters', () => get('/story/letters')],
    ];
    return Promise.all(
      jobs.map(([k, fn]) => {
        if (!force && BT.core[k]) return Promise.resolve(BT.core[k]);
        return fn().then((v) => {
          BT.core[k] = v;
          return v;
        });
      })
    ).then(() => {
      BT.coreLoaded = true;
      return BT.core;
    });
  };

  // ---- Busy + action runner ----
  BT.setBusy = function (on) {
    BT.busy = on;
    let bar = document.getElementById('bt-busy-bar');
    if (on && !bar) {
      bar = document.createElement('div');
      bar.id = 'bt-busy-bar';
      bar.className = 'bt-busy-bar';
      document.body.appendChild(bar);
    } else if (!on && bar) {
      bar.remove();
    }
    document.body.style.cursor = on ? 'progress' : '';
  };

  BT.act = async function (fn, successMsg, opts) {
    opts = opts || {};
    if (BT.busy) return false;
    BT.setBusy(true);
    const modalAtStart = BT.modal;
    try {
      const result = await fn();
      await reload();
      BT.cache = {};
      if (!opts.skipExtras) BT.loadCoreExtras(true).then(() => BT.softRender()).catch(() => {});
      if (opts.after) await opts.after(result);
      if (!opts.keepModal && BT.modal === modalAtStart) {
        BT.modal = null;
        window.authModal = null;
      }
      if (typeof render === 'function') render();
      if (successMsg) toast(typeof successMsg === 'function' ? successMsg(result) : successMsg);
      return result === undefined ? true : result;
    } catch (err) {
      toast(BT.friendlyError(err), true);
      if (!opts.keepModal) BT.renderModals();
      if (typeof renderContent === 'function' && opts.rerenderOnError) renderContent();
      return false;
    } finally {
      BT.setBusy(false);
    }
  };

  // ---- Navigation ----
  BT.NAV = [
    { id: 'garden', label: '花园', icon: './assets/ui/nav-garden.png' },
    { id: 'lab', label: '实验室', icon: './assets/ui/nav-lab.png' },
    { id: 'shop', label: '商店', icon: './assets/ui/nav-shop.png' },
    { id: 'tasks', label: '任务', icon: './assets/ui/nav-task.png' },
    { id: 'social', label: '好友', icon: './assets/ui/nav-social.png' },
    { id: 'more', label: '更多', icon: './assets/ui/nav-more.png' },
  ];

  // Route groups mapped under each main tab for active nav state
  const ROUTE_PARENT = {
    garden: 'garden', lab: 'lab', breeding: 'lab', shop: 'shop', tasks: 'tasks',
    progression: 'tasks', tutorial: 'tasks', achievements: 'tasks', orders: 'tasks',
    social: 'social', leaderboard: 'social', events: 'more', more: 'more',
    floristry: 'more', market: 'more', world: 'more', gacha: 'more', pass: 'more',
    story: 'more', letters: 'more', diamond: 'more', codex: 'more', notifications: 'more',
    ledger: 'more', settings: 'more', weekly: 'more', checkin: 'more', levels: 'more',
  };
  BT.activeMainTab = function () {
    const cur = typeof activeTab !== 'undefined' ? activeTab : 'garden';
    return ROUTE_PARENT[cur] || 'more';
  };

  BT.go = function (tab, opts) {
    opts = opts || {};
    activeTab = tab;
    if (!opts.keepZone && tab !== 'garden') BT.state.armedSeed = BT.state.armedSeed; // preserve armed seed intentionally
    if (typeof closeAllModals === 'function') {
      closeAllModals();
    }
    BT.modal = null;
    window.authModal = null;
    BT.closeGuide();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (typeof render === 'function') render();
    BT.tryAutoStartGuideForTab();
  };

  // ---- Modal framework ----
  BT.modalSeq = 0;
  BT.openModal = function (m) {
    BT.modalSeq++;
    BT.modal = m;
    window.authModal = m.type === 'auth' ? { tab: m.tab || 'account' } : null;
    BT.renderModals();
  };
  BT.closeModal = function () {
    BT.modalSeq++;
    BT.modal = null;
    window.authModal = null;
    BT.renderModals();
  };
  BT._autoDismissTimer = null;
  function clearAutoDismissTimer() {
    if (BT._autoDismissTimer) { clearTimeout(BT._autoDismissTimer); BT._autoDismissTimer = null; }
  }
  BT.renderModals = function () {
    const root = document.getElementById('bt-modal-root');
    if (!root) return;
    clearAutoDismissTimer();
    if (!BT.modal) {
      root.innerHTML = '';
      return;
    }
    const renderer = BT.modals[BT.modal.type];
    if (!renderer) {
      root.innerHTML = '';
      return;
    }
    const inner = renderer(BT.modal);
    if (!inner) {
      root.innerHTML = '';
      return;
    }
    root.innerHTML = `<div class="bt-modal-backdrop" data-bt-backdrop="1"><div class="bt-modal ${BT.modal.sizeClass || ''}" role="dialog" aria-modal="true">${inner}</div></div>`;
    const modalEl = root.querySelector('.bt-modal');
    if (modalEl) bindModalSwipe(modalEl);
    // 纯提醒类弹窗：到时间自动消失，不需要再点一次确认按钮
    const autoMs = Number(BT.modal.autoDismissMs || 0);
    if (autoMs > 0) {
      const seq = BT.modalSeq;
      BT._autoDismissTimer = setTimeout(() => {
        BT._autoDismissTimer = null;
        if (BT.modalSeq === seq && BT.modal) BT.closeModal();
      }, autoMs);
    }
  };
  // 所有弹窗提示都支持跟手拖动，顺划动方向甩出关闭；小幅拖动回弹
  function bindModalSwipe(el) {
    let sx = 0, sy = 0, dx = 0, dy = 0, active = false, seq = 0;
    const start = (x, y) => {
      sx = x; sy = y; dx = 0; dy = 0; active = true;
      seq = BT.modalSeq;
      delete el.dataset.dragged;
      el.style.transition = 'none';
      el.style.willChange = 'transform';
    };
    const move = (x, y) => {
      if (!active) return;
      dx = x - sx; dy = y - sy;
      if (Math.abs(dx) + Math.abs(dy) > 6) {
        el.dataset.dragged = '1';
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      }
    };
    const end = () => {
      if (!active) return;
      active = false;
      el.style.transition = 'transform .18s ease-out, opacity .18s ease-out';
      if (Math.abs(dx) > 44 || Math.abs(dy) > 36) {
        const horizontal = Math.abs(dx) >= Math.abs(dy);
        const exitX = horizontal ? (dx >= 0 ? 460 : -460) : dx;
        const exitY = horizontal ? dy : (dy >= 0 ? 460 : -460);
        el.style.transform = `translate(${exitX}px, ${exitY}px)`;
        el.style.opacity = '0';
        setTimeout(() => {
          if (BT.modalSeq === seq && BT.modal) BT.closeModal();
        }, 170);
      } else {
        el.style.transform = '';
        el.style.opacity = '';
      }
      dx = 0; dy = 0;
      setTimeout(() => { delete el.dataset.dragged; }, 350);
    };
    el.addEventListener('click', (e) => {
      if (el.dataset.dragged === '1') { e.stopPropagation(); e.preventDefault(); }
    }, true);
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest && e.target.closest('input,textarea,select')) return;
      start(e.clientX, e.clientY);
      const mv = (ev) => move(ev.clientX, ev.clientY);
      const up = () => {
        window.removeEventListener('pointermove', mv);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        end();
      };
      window.addEventListener('pointermove', mv);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    });
  }
  BT.modalShell = function (title, body, foot, opts) {
    opts = opts || {};
    return `<div class="bt-modal-head">
      <h3 class="bt-modal-title">${title}</h3>
      <button type="button" class="bt-modal-close" data-ga="close-modal" aria-label="Close">✕</button>
    </div>
    <div class="bt-modal-body">${body}</div>
    ${foot ? `<div class="bt-modal-foot">${foot}</div>` : ''}`;
  };

  window.closeAllModals = function () {
    window.sceneDetailOpen = false;
    window.sceneGalleryOpen = false;
    window.harvestReveal = null;
    window.bloomActionItem = null;
    window.bloomActionTab = null;
    window.shopConfirmItem = null;
    window.labClaimResult = null;
    window.labHelpOpen = false;
    window.rewardReveal = null;
    window.authModal = null;
    BT.modalSeq++;
    BT.modal = null;
    if (BT._autoDismissTimer) { clearTimeout(BT._autoDismissTimer); BT._autoDismissTimer = null; }
    const root = document.getElementById('bt-modal-root');
    if (root) root.innerHTML = '';
  };

  window.openAuthModal = function (tab) {
    BT.openModal({ type: 'auth', tab: tab === 'bind' ? 'bind' : tab === 'login' ? 'login' : tab === 'reset' ? 'reset' : 'account' });
  };
  BT.openAuth = function (tab) {
    BT.openModal({ type: 'auth', tab: tab || (view && view.account && view.account.isGuest ? 'bind' : 'account') });
  };

  // ---- HUD & Navigation rendering ----
  BT.currencyPill = function (kind, val, label) {
    const iconInner = kind === 'stardust' ? '✦' : kind === 'petals' ? '✿' : kind === 'dew' ? '💧' : '';
    return `<button type="button" class="bt-cur bt-cur-${kind}" data-ga="open-wallet-info" title="${BT.esc(label)}">
      <span class="bt-cur-icon">${iconInner}</span><span>${BT.num(val)}</span>
      ${kind === 'coins' ? '<span class="bt-cur-add">+</span>' : ''}
    </button>`;
  };

  BT.renderHUD = function () {
    const el = document.getElementById('bt-topbar');
    if (!el) return;
    const isEn = BT.isEn();
    const wallet = (view && view.wallet) || {};
    const progLevel = (view && view.progression && view.progression.level) || BT.core.tasksToday?.level || {};
    const level = progLevel.level || 1;
    const xpPct = Number(progLevel.percent || (progLevel.xpToNext ? (progLevel.xpInLevel / progLevel.xpToNext) * 100 : 0)) || 0;
    const unread = Number(view && view.notifications && view.notifications.unreadCount) || 0;
    const isGuest = view && view.account ? view.account.isGuest : true;
    const nick = (view && view.account && (view.account.nickname || view.account.username)) || t('游客花匠');
    const langLabel = isEn ? '中文' : 'EN';
    const claimableTasks = BT.taskClaimableCount();

    el.innerHTML = `
      <button type="button" class="bt-brand" data-ga="nav" data-target="garden">
        <img class="bt-brand-logo" src="./assets/ui/bloom-logo-badge.png" alt="Bloomtopia" />
        <div>
          <div class="bt-brand-title">Bloomtopia</div>
          <div class="bt-brand-sub" id="brand-sub">${isEn ? 'Flower Island · Web Edition' : t('花屿 · 与 App 实时同步')}</div>
        </div>
      </button>
      <button type="button" class="bt-level-pill" data-ga="nav" data-target="progression" title="${BT.t('主线任务')}">
        <span class="bt-level-badge">${level}</span>
        <div class="bt-level-info">
          <div class="bt-level-title"><span>Lv.${level}</span><span>${BT.num(progLevel.xpInLevel || 0)}/${BT.num(progLevel.xpToNext || 100)}</span></div>
          <div class="bt-xp-bar"><i style="width:${Math.min(100, Math.max(0, xpPct))}%"></i></div>
        </div>
      </button>
      <div class="bt-currencies">
        ${BT.currencyPill('coins', wallet.coins, t('金币'))}
        ${BT.currencyPill('stardust', wallet.stardust, t('星辰'))}
        ${BT.currencyPill('petals', wallet.petals, t('花瓣'))}
        <div style="display:none">${wallet.dew}</div>
      </div>
      <div class="bt-hud-actions">
        <button type="button" class="bt-bag-top-btn" data-ga="open-backpack" data-bag-entry="hud" title="${t('我的背包 · 快捷中心')}" aria-label="${t('背包')}"><img src="./assets/ui/backpack-bag.png" alt=""/></button>
        <button type="button" id="btn-lang" class="bt-icon-btn bt-lang-btn lang-chip" data-ga="toggle-lang" aria-label="Switch language">${langLabel}</button>
        <button type="button" class="bt-icon-btn" data-ga="nav" data-target="notifications" title="${BT.t('通知')}">🔔${unread ? `<span class="bt-notify-dot">${unread > 99 ? '99+' : unread}</span>` : ''}</button>
        <button type="button" class="bt-icon-btn" data-ga="nav" data-target="tasks" title="${BT.t('任务中心')}">${claimableTasks ? '🎁' : '☀️'}${claimableTasks ? `<span class="bt-notify-dot">${claimableTasks > 99 ? '99+' : claimableTasks}</span>` : ''}</button>
        <button type="button" class="bt-account-btn" data-ga="account">
          <span class="bt-avatar-circle">${isGuest ? '🌱' : '✿'}</span>
          <span class="bt-account-meta">
            <span class="bt-account-name">${BT.esc(nick)}</span>
            <span class="bt-account-tag">${isGuest ? t('游客 · 点我绑定') : t('正式花匠')}</span>
          </span>
        </button>
      </div>`;
  };

  BT.taskClaimableCount = function () {
    let n = 0;
    const td = BT.core.tasksToday;
    if (td) {
      (td.daily?.tasks || []).forEach((q) => { if (q.canClaim) n++; });
      (td.activity?.chests || []).forEach((c) => { if (c.canClaim) n++; });
      if (td.weeklyChest?.canClaim) n++;
      // 每日花语猜谜未答完时计入「待完成」，与任务页里的猜谜卡片对应
      if (td.riddle && td.riddle.available) n++;
    }
    (view?.progression?.quests || []).forEach((q) => { if (q.canClaim) n++; });
    (view?.achievements?.achievements || []).forEach((a) => { if (a.unlocked && !a.claimed) n++; });
    return n;
  };
  BT.labReadyCount = function () {
    return ((view && view.breeding && view.breeding.jobs) || []).filter((j) => j.state !== 'CLAIMED' && new Date(j.finishesAt).getTime() <= BT.now()).length;
  };
  BT.readyFlowerCount = function () {
    return ((view && view.garden && view.garden.plots) || []).filter((p) => p.job && (p.job.state === 'READY' || new Date(p.job.finishesAt).getTime() <= BT.now() || p.job.deadAt)).length;
  };

  BT.renderNav = function () {
    const cur = BT.activeMainTab();
    const rail = document.getElementById('bt-rail');
    const mob = document.getElementById('bt-mobile-nav');
    const badges = {
      lab: BT.labReadyCount(),
      tasks: BT.taskClaimableCount(),
      social: (view?.social?.incomingRequests || []).length,
    };
    if (rail) {
      rail.innerHTML = BT.NAV.map((n) => `
        <button type="button" class="bt-rail-btn ${cur === n.id ? 'active' : ''}" data-ga="nav" data-target="${n.id}" ${n.id === 'garden' ? 'data-guide-id="nav-garden"' : n.id === 'lab' ? 'data-guide-id="nav-lab"' : n.id === 'shop' ? 'data-guide-id="nav-shop"' : ''}>
          <img src="${n.icon}" alt="" />
          <span>${BT.t(n.label)}</span>
          ${badges[n.id] ? `<b class="bt-rail-badge">${badges[n.id] > 99 ? '99+' : badges[n.id]}</b>` : ''}
        </button>`).join('') + `
        <div class="bt-rail-spacer"></div>
        <button type="button" class="bt-rail-guide-btn" data-ga="start-guide" title="${BT.t('新手引导')}">✨ ${BT.t('新手引导')}</button>`;
    }
    if (mob) {
      mob.innerHTML = BT.NAV.map((n) => `
        <button type="button" class="bt-mnav-btn ${cur === n.id ? 'active' : ''}" data-ga="nav" data-target="${n.id}">
          <img src="${n.icon}" alt="" />
          <span>${BT.t(n.label)}</span>
          ${badges[n.id] ? `<b class="bt-mnav-dot">${badges[n.id] > 99 ? '99+' : badges[n.id]}</b>` : ''}
        </button>`).join('');
    }
  };

  // ---- Page dispatch ----
  BT.pageFrame = function (tab) {
    const titleMap = {
      garden: '花园', lab: '遗传实验室', shop: '花屿商店', tasks: '任务中心', social: '好友与邻里',
      more: '花屿万象', floristry: '花艺工坊', market: '鲜花集市', world: '花屿世界', gacha: '星辉祈愿',
      pass: '季节通行证', story: '花园物语', letters: '晚星的信笺', diamond: '钻石花图鉴', codex: '花种图鉴',
      leaderboard: '花匠排行榜', events: '活动与赛季', orders: '鲜花订单', notifications: '消息通知',
      ledger: '经济账本', settings: '设置与账号', progression: '主线任务', achievements: '花匠成就', tutorial: '新手修行',
      weekly: '周报表', breeding: '遗传实验室',
    };
    return `<div class="bt-empty" style="margin-top:40px">
      <div style="font-size:34px;margin-bottom:10px">🌿</div>
      <div style="font-size:16px;color:var(--bt-gold-bright);margin-bottom:8px">${BT.t(titleMap[tab] || '正在加载')}</div>
      <div class="bt-muted">${BT.t('页面正在准备中…')}</div>
    </div>`;
  };

  BT.renderContent = function () {
    const root = document.getElementById('content');
    if (!root) return;
    if (!view) {
      root.innerHTML = `<div class="bt-card bt-card-pad" style="max-width:560px;margin:50px auto;text-align:center">
        <img src="./assets/ui/bloom-logo-badge.png" style="width:76px;height:76px;border-radius:20px;margin-bottom:14px" alt="" />
        <h2 style="font-family:var(--bt-serif);color:var(--bt-gold-bright);margin:0 0 10px">${BT.t('正在唤醒花屿')}</h2>
        <p class="bt-muted">${BT.t('正在自动连接 Bloomtopia 后台并完成花园登录…')}</p>
        ${typeof apiError !== 'undefined' && apiError ? `<p style="color:#ffb3b3">${BT.esc(apiError)}</p><button type="button" class="bt-btn bt-btn-primary" data-action="retry-api">${BT.t('重新连接')}</button>` : '<div class="bt-skeleton" style="height:8px;margin-top:20px"></div>'}
      </div>`;
      return;
    }
    const tab = typeof activeTab !== 'undefined' ? activeTab : 'garden';
    const fn = BT.pages[tab] || BT.pages.garden || ((x) => BT.pageFrame(tab));
    try {
      root.innerHTML = fn(tab);
    } catch (err) {
      console.error('[BT page render error]', tab, err);
      root.innerHTML = `<div class="bt-card bt-card-pad"><h3>${BT.t('页面渲染出现问题')}</h3><p class="bt-muted">${BT.esc(err.message)}</p><button type="button" class="bt-btn bt-btn-primary" data-ga="nav" data-target="garden">${BT.t('返回花园')}</button></div>`;
    }
  };

  BT.renderAll = function () {
    const curLang = window.BloomI18n ? BloomI18n.getLang() : 'zh';
    if (BT.lang !== curLang) {
      BT.lang = curLang;
      BT.cache = {};
      BT.core = { me: null, tasksToday: null, side: null, burst: null, world: null, story: null, letters: null };
      if (view) {
        BT.loadCoreExtras(true).then(() => BT.softRender());
      }
    } else if (view && !BT.coreLoaded) {
      BT.loadCoreExtras(false).then(() => BT.softRender());
    }
    BT.renderHUD();
    BT.renderNav();
    BT.renderContent();
    BT.renderModals();
    try { window.BloomGuides?.onRender?.(); } catch (e) { /* ignore */ }
    try { window.BTGuide?.render?.(); } catch (e) { /* ignore */ }
  };

  // ---- 1s live ticker (updates timers in place, never rebuilds inputs) ----
  let lastAutoReload = 0;
  BT.tick = function () {
    const now = BT.now();
    let newlyReady = false;
    document.querySelectorAll('[data-bt-finish]').forEach((el) => {
      const finish = Number(el.dataset.btFinish);
      const start = Number(el.dataset.btStart || 0);
      if (!finish) return;
      const remain = finish - now;
      const txt = remain <= 0 ? BT.t('可领取') : BT.dur(remain);
      const countEl = el.querySelector('[data-bt-count]') || (el.hasAttribute('data-bt-self') ? el : null);
      if (countEl && countEl.textContent !== txt) countEl.textContent = txt;
      const pct = remain <= 0 ? 100 : Math.min(100, Math.max(0, ((now - start) / Math.max(1, finish - start)) * 100));
      const bar = el.querySelector('.bt-progress > i') || el.querySelector('[data-bt-bar]');
      if (bar) bar.style.width = `${pct}%`;
      if (remain <= 0 && !el.dataset.btNotified) {
        el.dataset.btNotified = '1';
        if (el.dataset.btAutoReload === '1') newlyReady = true;
      }
    });
    // Grow timers on garden plots
    document.querySelectorAll('[data-bt-grow-finish]').forEach((el) => {
      const finish = Number(el.dataset.btGrowFinish);
      const start = Number(el.dataset.btGrowStart || 0);
      const remain = finish - now;
      if (remain > 0) {
        const txt = BT.dur(remain);
        const c = el.querySelector('[data-bt-count]');
        if (c && c.textContent !== txt) c.textContent = txt;
        const pct = Math.min(99, Math.max(2, ((now - start) / Math.max(1, finish - start)) * 100));
        const bar = el.querySelector('.bt-progress > i');
        if (bar) bar.style.width = `${pct}%`;
      } else if (!el.dataset.btBloomFlipped) {
        el.dataset.btBloomFlipped = '1';
        newlyReady = true;
      }
    });
    if (newlyReady && Date.now() - lastAutoReload > 12000 && !BT.busy && !BT.modal) {
      lastAutoReload = Date.now();
      reload().then(() => {
        BT.loadCoreExtras(true).then(() => BT.renderAll());
      }).catch(() => {});
    }
    // Guide reposition on resize/scroll handled by BTGuide
  };
  setInterval(BT.tick, 1000);

  // ---- Global event delegation for data-ga ----
  document.addEventListener('click', (ev) => {
    const backdrop = ev.target.closest && ev.target.closest('[data-bt-backdrop]');
    if (backdrop && ev.target === backdrop) {
      BT.closeModal();
      return;
    }
    const el = ev.target.closest && ev.target.closest('[data-ga]');
    if (!el) return;
    const act = el.dataset.ga;
    const handler = BT.actions[act];
    if (!handler) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (el.disabled) return;
    try {
      const r = handler(el, ev);
      if (r && typeof r.catch === 'function') r.catch((err) => toast(BT.friendlyError(err), true));
    } catch (err) {
      console.error('[BT action error]', act, err);
      toast(BT.friendlyError(err), true);
    }
  });

  BT.actions['toggle-lang'] = () => {
    const next = window.BloomI18n && BloomI18n.isEn() ? 'zh' : 'en';
    if (window.BloomI18n) BloomI18n.setLang(next);
    BT.api('PATCH', '/players/me/language', { language: next }).catch(() => {});
  };
  BT.actions['nav'] = (el) => BT.go(el.dataset.target);
  BT.actions['close-modal'] = () => BT.closeModal();
  BT.actions['account'] = () => BT.openAuth(view && view.account && view.account.isGuest ? 'bind' : 'account');
  BT.actions['open-wallet-info'] = (el) => {
    if (el.classList.contains('bt-cur-coins')) BT.go('market');
    else BT.openModal({ type: 'walletExchange' });
  };
  BT.actions['start-guide'] = () => { if (window.BTGuide) BTGuide.start(true); };

  BT.tryAutoStartGuideForTab = function () {
    setTimeout(() => {
      if (window.BTGuide) BTGuide.onTabChange();
    }, 350);
  };

  // Override legacy modal renderer so legacy code never injects old modals
  window.renderModals = function () { return ''; };
})();
