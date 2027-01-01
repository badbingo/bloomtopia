// ============================================================================
// game-pot-art-sync.js — 10 款花盆商店/花盆架同步、花谱缺图与 5★ RarePotless 立绘、场景背景防缓存
// 必须在所有业务脚本（含 ux-enhancements.js、game-garden.js、ultimate-flower-web.js）之后加载。
// 只做包装（wrapper）与 HTML 后处理，不修改被禁改脚本源文件；新增类名/自定义属性均以 pps 前缀标识。
// ============================================================================
(function () {
  if (typeof window === 'undefined' || !window.BT || window.__ppsLoaded) return;
  window.__ppsLoaded = true;
  const BT = window.BT;
  const VERSION = '20270101';
  const SCENE_CACHE_Q = '?v=' + VERSION;
  const esc = (s) => BT.esc(s == null ? '' : s);
  const t = (s, vars) => BT.t(s, vars);
  const isEn = () => (typeof BT.isEn === 'function' ? BT.isEn() : (window.BloomI18n && BloomI18n.getLang() === 'en'));

  function getView() {
    try {
      if (typeof view !== 'undefined' && view) return view;
    } catch (_) { /* ignore */ }
    return window.view || null;
  }

  function shopItems() {
    const v = getView();
    return (v && v.shop && Array.isArray(v.shop.items)) ? v.shop.items : [];
  }

  // --------------------------------------------------------------------------
  // 0. 本地补充花名（花谱/图鉴 10 张缺图 + 两款 5★ 季节花本地名称兜底）与 l10n
  // --------------------------------------------------------------------------
  const EXTRA_FLOWER_META = {
    bone_orchid: { zh: '骨语兰', en: 'Bonewhisper Orchid', rarity: 'UNCOMMON' },
    cinder_thread: { zh: '烬丝草', en: 'Emberthread Grass', rarity: 'COMMON' },
    elder_sprout: { zh: '古木芽', en: 'Ancientwood Sprout', rarity: 'COMMON' },
    glow_spore: { zh: '荧光孢', en: 'Glowspore', rarity: 'COMMON' },
    iris_moss: { zh: '瞳心苔', en: 'Pupilheart Moss', rarity: 'COMMON' },
    maw_trap: { zh: '噬口苔', en: 'Maw Moss', rarity: 'COMMON' },
    quartz_bud: { zh: '晶芽', en: 'Crystal Sprout', rarity: 'COMMON' },
    silver_wing: { zh: '银翼草', en: 'Silverwing Grass', rarity: 'UNCOMMON' },
    tide_bell: { zh: '潮汐铃', en: 'Tidebell', rarity: 'UNCOMMON' },
    twin_vine: { zh: '双生藤', en: 'Twinvine', rarity: 'UNCOMMON' },
    moon_tide_hydrangea: { zh: '月汐绣球', en: 'Moon-Tide Hydrangea', rarity: 'RARE' },
    lantern_bell_orchid: { zh: '灯语铃兰', en: 'Lantern Bell Orchid', rarity: 'RARE' },
  };

  window.BLOOM_L10N_EXTRA = window.BLOOM_L10N_EXTRA || {};
  const l10nExtra = window.BLOOM_L10N_EXTRA;
  BT.POTS.forEach((p) => {
    if (p.zhName && p.enName && !l10nExtra[p.zhName]) l10nExtra[p.zhName] = p.enName;
    if (p.zhDesc && p.enDesc && !l10nExtra[p.zhDesc]) l10nExtra[p.zhDesc] = p.enDesc;
  });
  if (!l10nExtra['生长加速 +{0}%']) l10nExtra['生长加速 +{0}%'] = 'Growth Speed +{0}%';
  if (!l10nExtra['星尘花盆专属：浇水后生长速度 +{0}%（播种时生效）']) {
    l10nExtra['星尘花盆专属：浇水后生长速度 +{0}%（播种时生效）'] = 'Stardust pot exclusive: +{0}% growth speed after watering (takes effect at sowing)';
  }
  Object.keys(EXTRA_FLOWER_META).forEach((k) => {
    const m = EXTRA_FLOWER_META[k];
    if (m.zh && m.en && !l10nExtra[m.zh]) l10nExtra[m.zh] = m.en;
  });

  function flowerLabel(key, fallback) {
    const k = String(key || '');
    const meta = EXTRA_FLOWER_META[k];
    if (meta) return isEn() ? (l10nExtra[meta.zh] || meta.en) : meta.zh;
    if (typeof BT.uxFlowerName === 'function') {
      const zn = BT.uxFlowerName(k, fallback || k);
      if (zn) return zn;
    }
    if (typeof flowerByKey === 'function') {
      const f = flowerByKey(k);
      if (f && f.name && f.name !== k) return isEn() ? (t(f.name) !== f.name ? t(f.name) : f.name) : f.name;
    }
    return fallback || k;
  }

  // 将缺失花名注册进 FLOWER_MAP（仅在本地未注册或仅有 key 占位时写入，不覆盖服务端目录）
  try {
    if (typeof window.registerFlowerCatalog === 'function' && typeof window.flowerByKey === 'function') {
      const toRegister = [];
      Object.keys(EXTRA_FLOWER_META).forEach((k) => {
        const cur = window.flowerByKey(k);
        const meta = EXTRA_FLOWER_META[k];
        const needsName = !cur || cur.name === k;
        const isStubSeasonal = (k === 'moon_tide_hydrangea' || k === 'lantern_bell_orchid') && cur && !cur.growSeconds;
        if (needsName || isStubSeasonal) {
          toRegister.push({ key: k, name: meta.zh, rarity: meta.rarity });
        }
      });
      if (toRegister.length) window.registerFlowerCatalog(toRegister);
    }
  } catch (_) { /* ignore */ }

  if (typeof BT.flowerTitle === 'function' && !BT.flowerTitle.__ppsWrapped) {
    const prevTitle = BT.flowerTitle;
    const titleFn = function (key, fallback) {
      if (!key) return fallback || '';
      const k = String(key);
      if (EXTRA_FLOWER_META[k]) return flowerLabel(k);
      const v = prevTitle.call(this, k, fallback);
      if (!v || v === k) return flowerLabel(k, fallback || k);
      return v;
    };
    titleFn.__ppsWrapped = true;
    BT.flowerTitle = titleFn;
  }

  // --------------------------------------------------------------------------
  // 1. 本地花朵 PNG 清单（磁盘实际存在的 37 张 <flowerKey>.png）
  // --------------------------------------------------------------------------
  const LOCAL_FLOWER_PNGS = [
    'blush_rose', 'bone_orchid', 'cinder_thread', 'cloud_poppy', 'coral_anemone',
    'crimson_lantern_camellia', 'dew_tulip', 'diamond_prism', 'elder_sprout', 'frost_orchid',
    'frostbell', 'froststar_tulip', 'glow_spore', 'golden_iris', 'honey_clover',
    'honey_sunflower', 'iris_moss', 'lavender_hush', 'maw_trap', 'mist_orchid',
    'moonbell', 'opal_lily', 'peach_cosmos', 'pearl_camellia', 'quartz_bud',
    'rose_quartz', 'silver_wing', 'star_tulip', 'stardust_pea', 'sunlace',
    'tide_bell', 'twin_vine', 'violet_sage', 'willow_wisp', 'wind_poppy',
    'amethyst_bloom', 'amber_marigold',
  ];
  const LOCAL_FLOWER_PNG_SET = Object.create(null);
  LOCAL_FLOWER_PNGS.forEach((k) => { LOCAL_FLOWER_PNG_SET[k] = true; });
  const SPECIAL_FORM_KEYS = { crimson_lantern_camellia: true, froststar_tulip: true };

  function isDiamondFlower(key, traits) {
    if (traits && (traits.customSpeciesKey || traits.customName)) return true;
    if (typeof window.flowerIsDiamondSpecies === 'function') {
      try { return !!window.flowerIsDiamondSpecies(key, traits || null); } catch (_) { return false; }
    }
    return /^diamond_|^flower_/i.test(String(key || ''));
  }

  // --------------------------------------------------------------------------
  // 2. 5★ RARE RarePotless 立绘表（与 iOS RarePotless*.imageset 27 款及 canopyBase 对齐表一一对应）
  //    使用条件与 iOS 对齐：speciesRarity === 'RARE'、非钻石花、非特殊定制形态、非 seed 阶段
  // --------------------------------------------------------------------------
  const RARE_POTLESS_MAP = {
    stardust_pea: { file: 'RarePotless_stardust_pea.png', canopyBase: 0.65, species: 'StardustPea' },
    moonbell: { file: 'RarePotless_moonbell.png', canopyBase: 0.77, species: 'Moonbell' },
    ember_lily: { file: 'RarePotless_ember_lily.png', canopyBase: 0.8, species: 'EmberLily' },
    opal_rose: { file: 'RarePotless_opal_rose.png', canopyBase: 0.72, species: 'OpalRose' },
    moonlit_pea: { file: 'RarePotless_moonlit_pea.png', canopyBase: 0.73, species: 'MoonlitPea' },
    ember_bell: { file: 'RarePotless_ember_bell.png', canopyBase: 0.71, species: 'EmberBell' },
    opal_lily: { file: 'RarePotless_opal_lily.png', canopyBase: 0.82, species: 'OpalLily' },
    sunlace: { file: 'RarePotless_sunlace.png', canopyBase: 0.76, species: 'Sunlace' },
    frostbell: { file: 'RarePotless_frostbell.png', canopyBase: 0.77, species: 'Frostbell' },
    rose_quartz: { file: 'RarePotless_rose_quartz.png', canopyBase: 0.625, species: 'RoseQuartz' },
    aurora_lily: { file: 'RarePotless_aurora_lily.png', canopyBase: 0.775, species: 'AuroraLily' },
    honey_clover: { file: 'RarePotless_honey_clover.png', canopyBase: 0.73, species: 'HoneyClover' },
    dew_tulip: { file: 'RarePotless_dew_tulip.png', canopyBase: 0.83, species: 'DewTulip' },
    coral_anemone: { file: 'RarePotless_coral_anemone.png', canopyBase: 0.52, species: 'CoralAnemone' },
    mist_orchid: { file: 'RarePotless_mist_orchid.png', canopyBase: 0.82, species: 'MistOrchid' },
    honey_sunflower: { file: 'RarePotless_honey_sunflower.png', canopyBase: 0.8, species: 'HoneySunflower' },
    starlight_hyacinth: { file: 'RarePotless_starlight_hyacinth.png', canopyBase: 0.86, species: 'StarlightHyacinth' },
    snowdrop_pearl: { file: 'RarePotless_snowdrop_pearl.png', canopyBase: 0.75, species: 'SnowdropPearl' },
    twilight_camellia: { file: 'RarePotless_twilight_camellia.png', canopyBase: 0.52, species: 'TwilightCamellia' },
    suncrown_peony: { file: 'RarePotless_suncrown_peony.png', canopyBase: 0.705, species: 'SuncrownPeony' },
    golden_iris: { file: 'RarePotless_golden_iris.png', canopyBase: 0.82, species: 'GoldenIris' },
    silver_peony: { file: 'RarePotless_silver_peony.png', canopyBase: 0.62, species: 'SilverPeony' },
    galaxy_lily: { file: 'RarePotless_galaxy_lily.png', canopyBase: 0.8, species: 'GalaxyLily' },
    blush_rose: { file: 'RarePotless_blush_rose.png', canopyBase: 0.58, species: 'BlushRose' },
    frost_orchid: { file: 'RarePotless_frost_orchid.png', canopyBase: 0.8, species: 'FrostOrchid' },
    moon_tide_hydrangea: { file: 'RarePotless_moon_tide_hydrangea.png', canopyBase: 0.73, species: 'MoonTideHydrangea' },
    lantern_bell_orchid: { file: 'RarePotless_lantern_bell_orchid.png', canopyBase: 0.75, species: 'LanternBellOrchid' },
  };

  function rarePotlessFor(key, opts) {
    const k = String(key || '');
    const info = RARE_POTLESS_MAP[k];
    if (!info) return null;
    if (SPECIAL_FORM_KEYS[k]) return null;
    opts = opts || {};
    const traits = opts.traits || null;
    if (isDiamondFlower(k, traits)) return null;
    const stage = opts.stage || 'bloom';
    if (stage === 'seed') return null;
    let rarity = '';
    if (opts.rarity) {
      const r = String(opts.rarity).toUpperCase();
      if (r !== 'LEGENDARY') rarity = r;
    }
    if (!rarity) {
      if (typeof window.flowerSpeciesRarity === 'function') {
        try { rarity = window.flowerSpeciesRarity(k, opts.rarity, traits); } catch (_) { rarity = ''; }
      }
      if (!rarity && typeof window.flowerByKey === 'function') {
        const f = window.flowerByKey(k);
        rarity = (f && f.rarity) || 'COMMON';
      }
    }
    if (String(rarity).toUpperCase() !== 'RARE') return null;
    return {
      key: k,
      file: info.file,
      src: './assets/flowers/' + info.file,
      canopyBase: info.canopyBase,
      species: info.species,
      stage: stage,
    };
  }

  // --------------------------------------------------------------------------
  // 3. BT.avatar 与全局 flowerSvg 的花图映射接管
  // --------------------------------------------------------------------------
  {
    const prevAvatar = BT.avatar;
    BT.avatar = function (key, opts) {
      opts = opts || {};
      const sz = opts.size || 44;
      const k = String(key || '');
      if (opts.discovered !== false) {
        const rp = rarePotlessFor(k, { stage: 'bloom', rarity: opts.rarity, traits: opts.traits });
        if (rp) {
          return `<span class="bt-inline-avatar pps-avatar" style="width:${sz}px;height:${sz}px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0"><img class="pps-avatar-img" src="${rp.src}" alt="${esc(flowerLabel(k))}" style="width:100%;height:100%;object-fit:contain" loading="lazy" draggable="false" /></span>`;
        }
        if (LOCAL_FLOWER_PNG_SET[k] && !isDiamondFlower(k, opts.traits)) {
          return `<span class="bt-inline-avatar pps-avatar" style="width:${sz}px;height:${sz}px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0"><img class="pps-avatar-img" src="./assets/flowers/${k}.png" alt="${esc(flowerLabel(k))}" style="width:100%;height:100%;object-fit:contain" loading="lazy" draggable="false" /></span>`;
        }
      }
      return typeof prevAvatar === 'function' ? prevAvatar.call(this, key, opts) : '';
    };
  }

  if (typeof window.flowerSvg === 'function' && !window.flowerSvg.__ppsWrapped) {
    const prevFlowerSvg = window.flowerSvg;
    const flowerSvgWrapper = function (flowerKey, opts) {
      opts = opts || {};
      const k = String(flowerKey || '');
      const stage = opts.stage || 'bloom';
      if (opts.discovered !== false && stage === 'bloom') {
        const rp = rarePotlessFor(k, { stage: stage, rarity: opts.rarity, traits: opts.traits });
        if (rp) {
          return `<span class="flower-figure pps-flower-figure" style="width:100%;height:100%;display:block;position:relative"><img class="flower-svg flower-img pps-flower-img" src="${rp.src}" alt="${esc(flowerLabel(k))}" style="width:100%;height:100%;object-fit:contain;display:block" draggable="false" /></span>`;
        }
        if (stage === 'bloom' && LOCAL_FLOWER_PNG_SET[k] && !isDiamondFlower(k, opts.traits)) {
          return `<span class="flower-figure pps-flower-figure" style="width:100%;height:100%;display:block;position:relative"><img class="flower-svg flower-img pps-flower-img" src="./assets/flowers/${k}.png" alt="${esc(flowerLabel(k))}" style="width:100%;height:100%;object-fit:contain;display:block" draggable="false" /></span>`;
        }
      }
      return prevFlowerSvg.call(this, flowerKey, opts);
    };
    flowerSvgWrapper.__ppsWrapped = true;
    window.flowerSvg = flowerSvgWrapper;
  }

  // --------------------------------------------------------------------------
  // 4. HTML 结构工具（纯字符串处理，浏览器与 Node 环境行为一致）
  // --------------------------------------------------------------------------
  function findDivEnd(html, start) {
    if (start < 0 || start >= html.length) return -1;
    let depth = 0;
    let i = start;
    while (i < html.length) {
      const nextOpen = html.indexOf('<div', i);
      const nextClose = html.indexOf('</div', i);
      if (nextClose === -1) return -1;
      if (nextOpen !== -1 && nextOpen < nextClose) {
        const ch = html.charAt(nextOpen + 4);
        if (ch === ' ' || ch === '>' || ch === '\n' || ch === '\t' || ch === '/') depth++;
        i = nextOpen + 4;
      } else {
        depth--;
        if (depth === 0) {
          const gt = html.indexOf('>', nextClose);
          return gt === -1 ? nextClose + 5 : gt + 1;
        }
        i = nextClose + 5;
      }
    }
    return -1;
  }

  function replaceInnerAtDiv(html, divStart, innerHtml) {
    if (divStart < 0) return html;
    const gt = html.indexOf('>', divStart);
    const end = findDivEnd(html, divStart);
    if (gt < 0 || end < 0) return html;
    return html.slice(0, gt + 1) + innerHtml + html.slice(end - 6);
  }

  function replaceDivBlock(html, openTagRegex, fn) {
    const re = new RegExp(openTagRegex.source, openTagRegex.flags.includes('g') ? openTagRegex.flags : openTagRegex.flags + 'g');
    const out = [];
    let cursor = 0;
    let m;
    while ((m = re.exec(html)) !== null) {
      const start = html.lastIndexOf('<div', m.index);
      if (start < cursor || start < 0) continue;
      const end = findDivEnd(html, start);
      if (end < 0 || end <= start) continue;
      out.push(html.slice(cursor, start));
      out.push(fn(html.slice(start, end), start, end));
      cursor = end;
      re.lastIndex = cursor;
    }
    out.push(html.slice(cursor));
    return out.join('');
  }

  function appendSceneCacheBuster(html) {
    if (typeof html !== 'string' || html.indexOf('assets/scenes/') === -1) return html;
    return html.replace(/((?:\.\/)?assets\/scenes\/[A-Za-z0-9_]+\.jpg)(?!\?)/g, '$1' + SCENE_CACHE_Q);
  }

  // --------------------------------------------------------------------------
  // 5. 商店花盆卡片：名称/描述/价格（服务端 price/currency 优先）/徽标/排序
  // --------------------------------------------------------------------------
  function findServerPotShopItem(pe) {
    const list = shopItems();
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      if (!it) continue;
      if (it.key === pe.key) return it;
      if (it.itemType === 'FLOWER_POT' && BT.potEntry(it.key).key === pe.key) return it;
    }
    return null;
  }

  function potKeyFromCard(cardHtml) {
    const direct = cardHtml.match(/data-pot-key="([^"]+)"/) || cardHtml.match(/data-item-key="([^"]+)"/);
    const btn = cardHtml.match(/data-ga="shop-buy-modal"[^>]*data-key="([^"]+)"/) || cardHtml.match(/data-key="([^"]+)"/);
    const img = cardHtml.match(/\.\/assets\/pots\/Pot_([a-z0-9_]+)\.png/i);
    const candidates = [direct && direct[1], btn && btn[1], img && img[1]].filter(Boolean);
    for (let i = 0; i < candidates.length; i++) {
      const c = String(candidates[i]);
      const pe = BT.potEntry(c);
      if (pe && !pe.isFallbackPot) return pe.key;
    }
    return null;
  }

  function processShopCard(cardHtml) {
    const pKey = potKeyFromCard(cardHtml);
    const isPotCard = pKey || /data-guide-id="shop-pot-card"|\/pots\/Pot_|data-pot-key="pot_/.test(cardHtml);
    if (!pKey || !isPotCard) return { html: cardHtml, sortMeta: null };
    const pe = BT.potEntry(pKey);
    if (!pe || pe.isFallbackPot) return { html: cardHtml, sortMeta: null };

    const si = findServerPotShopItem(pe);
    const cur = (si && si.currency) || pe.currency || 'coins';
    const priceRaw = (si && si.price !== undefined && si.price !== null) ? si.price : pe.price;
    const price = Number(priceRaw);
    const bonus = Number(pe.growthBonusPct || 0);
    const nameEsc = esc(BT.potName(pe.key));
    const descEsc = esc(BT.potDesc(pe.key));

    let c = cardHtml;
    // 5.1 根节点 data-pot-key / data-item-key / pps-pot-card 标记
    const openEnd = c.indexOf('>');
    if (openEnd > 0) {
      let openTag = c.slice(0, openEnd);
      openTag = /\sdata-pot-key="[^"]*"/.test(openTag)
        ? openTag.replace(/\sdata-pot-key="[^"]*"/, ' data-pot-key="' + esc(pe.key) + '"')
        : openTag + ' data-pot-key="' + esc(pe.key) + '"';
      if (/\sdata-item-key="[^"]*"/.test(openTag)) {
        openTag = openTag.replace(/\sdata-item-key="[^"]*"/, ' data-item-key="' + esc(pe.key) + '"');
      }
      openTag = openTag.replace(/class="([^"]*)"/, (m, cls) => (cls.indexOf('pps-pot-card') !== -1 ? m : 'class="' + cls + ' pps-pot-card"'));
      c = openTag + c.slice(openEnd);
    }

    // 5.2 移除旧的 pps 徽标（幂等）并在 .bt-shop-art 注入 +X% 徽标与正确立绘
    c = c.replace(/<span\b[^>]*class="[^"]*\bpps-shop-bonus\b[^"]*"[^>]*>[\s\S]*?<\/span>/g, '');
    const artClassIdx = c.search(/class="[^"]*\bbt-shop-art\b/);
    if (artClassIdx >= 0) {
      const artStart = c.lastIndexOf('<div', artClassIdx);
      const artEnd = findDivEnd(c, artStart);
      if (artStart >= 0 && artEnd > artStart) {
        let artBlock = c.slice(artStart, artEnd);
        const imgMatch = artBlock.match(/<img\b[^>]*>/);
        if (imgMatch && /\/pots\//.test(imgMatch[0])) {
          let newImg = imgMatch[0].replace(/src="[^"]*"/, 'src="' + esc(BT.potImg(pe.key)) + '"');
          if (newImg === imgMatch[0] && !/src="/.test(newImg)) newImg = newImg.replace('<img', '<img src="' + esc(BT.potImg(pe.key)) + '"');
          if (/alt="[^"]*"/.test(newImg)) newImg = newImg.replace(/alt="[^"]*"/, 'alt="' + nameEsc + '"');
          artBlock = artBlock.replace(imgMatch[0], newImg);
        }
        const artOpenGt = artBlock.indexOf('>');
        const badge = bonus > 0
          ? `<span class="pps-shop-bonus" title="${esc(t('生长加速 +{0}%', [bonus]))}">✦ ${esc(t('生长加速 +{0}%', [bonus]))}</span>`
          : '';
        artBlock = artBlock.slice(0, artOpenGt + 1) + badge + artBlock.slice(artOpenGt + 1);
        c = c.slice(0, artStart) + artBlock + c.slice(artEnd);
      }
    }

    // 5.3 卡片标题与描述（兼容 ux-enhancements 与 game-pages-a 两种结构）
    const titleMatch = c.match(/<div\b[^>]*class="[^"]*shop-card-title[^"]*"[^>]*>/);
    if (titleMatch) {
      const tStart = c.indexOf(titleMatch[0]);
      c = replaceInnerAtDiv(c, tStart, nameEsc);
    } else {
      const artAfter = c.search(/class="[^"]*\bbt-shop-art\b/);
      if (artAfter >= 0) {
        const artEnd = findDivEnd(c, c.lastIndexOf('<div', artAfter));
        const nextDiv = c.indexOf('<div', artEnd);
        if (nextDiv >= 0) {
          const end = findDivEnd(c, nextDiv);
          const gt = c.indexOf('>', nextDiv);
          const inner = c.slice(gt + 1, end - 6);
          if (inner.indexOf('<div') === -1) c = replaceInnerAtDiv(c, nextDiv, nameEsc);
        }
      }
    }
    const descMatch = c.match(/<div\b[^>]*class="[^"]*shop-card-desc[^"]*"[^>]*>/);
    if (descMatch && descEsc) {
      c = replaceInnerAtDiv(c, c.indexOf(descMatch[0]), descEsc);
    }

    // 5.4 价格与货币（优先服务端 si.price / si.currency，且优先星尘色突出）
    const btnIdx = c.indexOf('data-ga="shop-buy-modal"');
    if (btnIdx >= 0) {
      const btnTagStart = c.lastIndexOf('<button', btnIdx);
      const segStart = Math.max(0, btnTagStart - 900);
      const seg = c.slice(segStart, btnTagStart >= 0 ? btnTagStart : btnIdx);
      const spans = [];
      const spanRe = /<span\b[^>]*>[\s\S]*?<\/span>/g;
      let sm;
      while ((sm = spanRe.exec(seg)) !== null) spans.push({ start: sm.index, end: sm.index + sm[0].length, text: sm[0] });
      if (spans.length) {
        const last = spans[spans.length - 1];
        const tail = seg.slice(last.end).trim();
        if (tail === '' && last.text.indexOf('bt-badge') === -1 && /\d/.test(last.text)) {
          const isStardust = cur === 'stardust';
          const newSpan = `<span class="${isStardust ? 'pps-price-stardust' : 'pps-price-coins'}" style="font-weight:800;font-size:14px;color:${isStardust ? '#bfe6ff' : 'var(--bt-gold-bright)'}">${isStardust ? '✦' : BT.curSymbol('coins')} ${esc(BT.num(Number.isFinite(price) ? price : 0))}</span>`;
          c = c.slice(0, segStart + last.start) + newSpan + c.slice(segStart + last.end);
        }
      }
    }

    return {
      html: c,
      sortMeta: { star: cur === 'stardust' ? 1 : 0, price: Number.isFinite(price) ? price : 0, order: BT.POTS.indexOf(pe) },
    };
  }

  function enhanceShopHtml(input) {
    const html = typeof input === 'string' ? input : '';
    if (!html || html.indexOf('bt-shop-item') === -1) return html;

    // 先收集所有 .bt-shop-item 记录
    const cardRecords = [];
    const cardRe = /class="[^"]*\bbt-shop-item\b[^"]*"/g;
    let m;
    let cursor = 0;
    while ((m = cardRe.exec(html)) !== null) {
      const start = html.lastIndexOf('<div', m.index);
      if (start < cursor || start < 0) continue;
      const end = findDivEnd(html, start);
      if (end < 0 || end <= start) continue;
      const processed = processShopCard(html.slice(start, end));
      cardRecords.push({ start: start, end: end, html: processed.html, sortMeta: processed.sortMeta });
      cursor = end;
      cardRe.lastIndex = cursor;
    }
    if (!cardRecords.length) return html;

    // 收集 .bt-shop-grid 容器，在容器内对花盆槽位重排
    const gridRanges = [];
    const gridRe = /class="[^"]*\bbt-shop-grid\b[^"]*"/g;
    cursor = 0;
    while ((m = gridRe.exec(html)) !== null) {
      const start = html.lastIndexOf('<div', m.index);
      if (start < cursor || start < 0) continue;
      const end = findDivEnd(html, start);
      if (end < 0 || end <= start) continue;
      gridRanges.push({ start: start, end: end });
      cursor = end;
      gridRe.lastIndex = cursor;
    }

    const cmpPot = (a, b) => (a.star - b.star) || (a.price - b.price) || (a.order - b.order);

    const orphanCards = cardRecords.filter((r) => !gridRanges.some((g) => r.start >= g.start && r.end <= g.end));
    const chunks = [];
    let pos = 0;
    let gIdx = 0;
    let cIdx = 0;
    while (gIdx < gridRanges.length || cIdx < orphanCards.length) {
      const g = gIdx < gridRanges.length ? gridRanges[gIdx] : null;
      const oc = cIdx < orphanCards.length ? orphanCards[cIdx] : null;
      if (g && (!oc || g.start < oc.start)) {
        const inGrid = cardRecords.filter((r) => r.start >= g.start && r.end <= g.end);
        chunks.push(html.slice(pos, g.start));
        if (inGrid.some((r) => r.sortMeta)) {
          const potCardsSorted = inGrid.filter((r) => r.sortMeta).map((r) => ({ meta: r.sortMeta, html: r.html })).sort((a, b) => cmpPot(a.meta, b.meta));
          let potIdx = 0;
          let innerPos = g.start;
          inGrid.forEach((r) => {
            chunks.push(html.slice(innerPos, r.start));
            chunks.push(r.sortMeta ? potCardsSorted[potIdx++].html : r.html);
            innerPos = r.end;
          });
          chunks.push(html.slice(innerPos, g.end));
        } else {
          chunks.push(html.slice(g.start, g.end));
        }
        pos = g.end;
        gIdx++;
      } else if (oc) {
        chunks.push(html.slice(pos, oc.start));
        chunks.push(oc.html);
        pos = oc.end;
        cIdx++;
      } else {
        break;
      }
    }
    chunks.push(html.slice(pos));
    return chunks.join('');
  }

  if (typeof BT.renderShopResultsHtml === 'function' && !BT.renderShopResultsHtml.__ppsWrapped) {
    const prevResults = BT.renderShopResultsHtml;
    const wrappedResults = function () { return enhanceShopHtml(prevResults.apply(this, arguments)); };
    wrappedResults.__ppsWrapped = true;
    BT.renderShopResultsHtml = wrappedResults;
  }
  if (typeof BT.pages.shop === 'function' && !BT.pages.shop.__ppsWrapped) {
    const prevShop = BT.pages.shop;
    const wrappedShop = function () { return enhanceShopHtml(prevShop.apply(this, arguments)); };
    wrappedShop.__ppsWrapped = true;
    BT.pages.shop = wrappedShop;
  }

  // --------------------------------------------------------------------------
  // 6. 花盆架卡片 + 花园单盆（Pot 后层 + 花立绘按 canopyBase 对齐土面 + PotFront 遮根）+ 背景防缓存
  // --------------------------------------------------------------------------
  function processPotShelfCard(cardHtml) {
    const m = cardHtml.match(/data-pot-key="([^"]+)"/) || cardHtml.match(/data-drag-pot="([^"]+)"/);
    const guideM = cardHtml.match(/data-guide-id="pot-card-([^"]+)"/);
    const rawKey = (m && m[1]) || (guideM ? 'pot_' + guideM[1] : '');
    if (!rawKey) return cardHtml;
    const pe = BT.potEntry(rawKey);
    if (!pe || pe.isFallbackPot) return cardHtml;

    let c = cardHtml.replace(/<span\b[^>]*class="[^"]*\bpps-pot-bonus\b[^"]*"[^>]*>[\s\S]*?<\/span>/g, '');
    const openEnd = c.indexOf('>');
    if (openEnd > 0) {
      let openTag = c.slice(0, openEnd);
      openTag = /\sdata-pot-key="[^"]*"/.test(openTag)
        ? openTag.replace(/\sdata-pot-key="[^"]*"/, ' data-pot-key="' + esc(pe.key) + '"')
        : openTag + ' data-pot-key="' + esc(pe.key) + '"';
      c = openTag + c.slice(openEnd);
    }
    const nameMatch = c.match(/<div\b[^>]*class="[^"]*bt-pot-card-name[^"]*"[^>]*>/);
    if (nameMatch) c = replaceInnerAtDiv(c, c.indexOf(nameMatch[0]), esc(BT.potName(pe.key)));

    const thumbIdx = c.indexOf('bt-pot-thumb');
    if (thumbIdx >= 0) {
      const imgM = c.slice(thumbIdx, thumbIdx + 500).match(/<img\b[^>]*>/);
      if (imgM) {
        const newImg = imgM[0].replace(/src="[^"]*"/, 'src="' + esc(BT.potImg(pe.key)) + '"');
        c = c.slice(0, thumbIdx) + c.slice(thumbIdx).replace(imgM[0], newImg);
      }
    }
    const bonus = Number(pe.growthBonusPct || 0);
    if (bonus > 0) {
      const tag = `<span class="pps-pot-bonus" title="${esc(t('生长加速 +{0}%', [bonus]))}">✦ +${bonus}%</span>`;
      const stateIdx = c.search(/<div\b[^>]*class="[^"]*bt-pot-card-state\b/);
      if (stateIdx >= 0) {
        c = c.slice(0, stateIdx) + tag + c.slice(stateIdx);
      } else {
        c = c.slice(0, c.length - 6) + tag + '</div>';
      }
    }
    return c;
  }

  function uCalc(n) {
    return 'calc(' + Number(n).toFixed(2) + ' * var(--u, 1.5px))';
  }

  function buildPotlessAnchorHtml(rp, pot, stage, dead, job) {
    const stageScaleMap = dead
      ? { sprout: 0.58, bud: 0.72, bloom: 0.85 }
      : { sprout: 0.58, bud: 0.85, bloom: 1.45 };
    const stageScale = stageScaleMap[stage] || 0.85;
    const rawSize = job && job.traits && job.traits.size != null ? Number(job.traits.size) : 1;
    const sizeFactor = Math.min(1.12, Math.max(0.88, Number.isFinite(rawSize) ? rawSize : 1));
    const refH = pot ? pot.bloomTarget : 104;
    const fullCanvasH = (refH * stageScale * sizeFactor) / 0.70;
    const canopyBase = rp.canopyBase;
    const bottomFromTop = Math.min(0.965, canopyBase + 0.028);
    const sPot = pot ? pot.displayH / pot.ah : 1;
    const rootLandFrac = pot && pot.rootLandFrac != null ? pot.rootLandFrac : 0.08;
    const soilOffsetBase = pot ? (pot.soilAbove - rootLandFrac * pot.ry) * sPot : 8;

    // 锚点框 = 土面 rootLand（底）到花冠顶部（顶），花冠底缘恰好落在 rootLand 上
    const anchorH = canopyBase * fullCanvasH;
    const imgW = fullCanvasH;
    const imgH = fullCanvasH;
    const imgBottom = -(1 - canopyBase) * fullCanvasH;
    const clipBottomPct = ((1 - bottomFromTop) * 100).toFixed(3);
    const filterCss = dead ? 'filter:grayscale(.85) sepia(.4) brightness(.75);animation:none;' : '';
    return `<div class="bt-plant-anchor pps-plant-anchor" data-pps-potless="${esc(rp.file)}" style="bottom:${uCalc(soilOffsetBase)};left:0;width:${uCalc(imgW)};height:${uCalc(anchorH)};z-index:3;transform:translateX(-50%)"><div class="bt-plant-art pps-plant-art" style="${filterCss}"><img class="pps-plant-img" src="${esc(rp.src)}" alt="${esc(BT.flowerTitle(job.flowerKey, job.flowerName))}" draggable="false" style="--pps-w:${uCalc(imgW)};--pps-h:${uCalc(imgH)};--pps-bottom:${uCalc(imgBottom)};clip-path:inset(0 0 ${clipBottomPct}% 0)" /></div></div>`;
  }

  function processPlotNodeBlock(blockHtml, plot) {
    if (!plot) return blockHtml;
    let b = blockHtml;
    const pot = plot.placedPotKey ? BT.potEntry(plot.placedPotKey) : null;
    const job = plot.job && plot.job.flowerKey ? plot.job : null;

    let stage = 'bloom';
    let dead = false;
    let diamond = false;
    if (job) {
      const now = BT.now();
      const started = new Date(job.startedAt).getTime() || now;
      const finish = new Date(job.finishesAt).getTime() || now;
      const pct = Math.min(100, Math.max(0, ((now - started) / Math.max(1, finish - started)) * 100));
      dead = !!(job.deadAt || job.state === 'DEAD');
      const dormant = job.waterActivated === false && !dead;
      const ready = !dead && !dormant && (job.state === 'READY' || finish - now <= 0);
      stage = dormant ? 'seed' : dead ? 'sprout' : (ready || pct >= 86 ? 'bloom' : pct >= 45 ? 'bud' : pct >= 12 ? 'sprout' : 'seed');
      const rarity = typeof window.flowerSpeciesRarity === 'function' ? window.flowerSpeciesRarity(job.flowerKey) : 'COMMON';
      diamond = (typeof window.flowerIsDiamondSpecies === 'function' && window.flowerIsDiamondSpecies(job.flowerKey, job.traits || null)) || job.seedGrade === 'LEGENDARY' || job.grade === 'LEGENDARY' || rarity === 'LEGENDARY';
    }

    // 花立绘：仅盛开阶段用 RarePotless 整株立绘（按 canopyBase 对齐土面）；
    // 幼苗/花苞保留原有阶段素材，避免 5★ 花刚浇水就显示成盛开花朵
    if (job && pot && !diamond && stage === 'bloom') {
      const rarity = typeof window.flowerSpeciesRarity === 'function' ? window.flowerSpeciesRarity(job.flowerKey) : 'COMMON';
      const rp = rarePotlessFor(job.flowerKey, { stage: stage, rarity: rarity, traits: job.traits || null });
      if (rp) {
        const newAnchor = buildPotlessAnchorHtml(rp, pot, stage, dead, job);
        const anchorRe = b.match(/<div\b[^>]*class="[^"]*\bbt-plant-anchor\b[^"]*"[^>]*>/);
        if (anchorRe) {
          const aStart = b.indexOf(anchorRe[0]);
          const aEnd = findDivEnd(b, aStart);
          if (aEnd > aStart) b = b.slice(0, aStart) + newAnchor + b.slice(aEnd);
        } else {
          const backEnd = b.indexOf('/>', b.indexOf('bt-pot-back')) + 2;
          if (backEnd > 1) b = b.slice(0, backEnd) + newAnchor + b.slice(backEnd);
        }
      }
    }

    // 花盆前后层：Pot_<short> 后层 (z-index:2) + PotFront_<short> 前层 (z-index:4)
    if (pot && job && !diamond) {
      const potSrc = BT.potImg(pot.key, false);
      const frontSrc = BT.potImg(pot.key, true);
      const backRe = b.match(/<img\b[^>]*class="[^"]*bt-pot-back[^"]*"[^>]*>/);
      if (backRe) {
        const nb = backRe[0].replace(/src="[^"]*"/, 'src="' + esc(potSrc) + '"');
        b = b.replace(backRe[0], nb);
      }
      const frontRe = b.match(/<img\b[^>]*class="[^"]*bt-pot-front[^"]*"[^>]*>/);
      if (frontRe) {
        let nf = frontRe[0].replace(/src="[^"]*"/, 'src="' + esc(frontSrc) + '"');
        nf = nf.replace(/z-index:\s*\d+/, 'z-index:4');
        b = b.replace(frontRe[0], nf);
      } else {
        const sPot = pot.displayH / pot.ah;
        const potW = pot.aw * sPot;
        const frontTag = `<img class="bt-pot-front pps-pot-front" src="${esc(frontSrc)}" style="bottom:0;left:0;width:${uCalc(potW)};height:${uCalc(pot.displayH)};transform:translateX(-50%);z-index:4" alt="" draggable="false" />`;
        const anchorRe = b.match(/<div\b[^>]*class="[^"]*\bbt-plant-anchor\b[^"]*"[^>]*>/);
        if (anchorRe) {
          const aEnd = findDivEnd(b, b.indexOf(anchorRe[0]));
          if (aEnd > 0) b = b.slice(0, aEnd) + frontTag + b.slice(aEnd);
        } else {
          b = b.slice(0, b.lastIndexOf('</div>')) + frontTag + b.slice(b.lastIndexOf('</div>'));
        }
      }
    }
    return b;
  }

  function findGardenPlot(idxStr, zone) {
    const v = getView();
    const plots = (v && v.garden && Array.isArray(v.garden.plots)) ? v.garden.plots : [];
    let found = plots.find((p) => p && String(p.index) === String(idxStr) && (p.zone || 'main') === (zone || 'main'));
    if (!found) found = plots.find((p) => p && String(p.index) === String(idxStr));
    return found || null;
  }

  function enhanceGardenHtml(input) {
    if (typeof input !== 'string' || !input) return input;
    let html = appendSceneCacheBuster(input);

    // 花盆架卡片
    html = replaceDivBlock(html, /class="[^"]*\bbt-pot-card\b[^"]*"/, processPotShelfCard);

    // 花园单盆节点（外嵌一次遍历，避免嵌套 .bt-plot-node 干扰）
    if (html.indexOf('bt-plot-node') !== -1) {
      const re = /class="[^"]*\bbt-plot-node\b[^"]*"/g;
      const out = [];
      let cursor = 0;
      let m;
      while ((m = re.exec(html)) !== null) {
        const start = html.lastIndexOf('<div', m.index);
        if (start < cursor || start < 0) continue;
        const end = findDivEnd(html, start);
        if (end < 0 || end <= start) continue;
        const block = html.slice(start, end);
        const idxM = block.slice(0, 400).match(/data-plot-idx="([^"]+)"/);
        const zoneM = block.slice(0, 400).match(/data-plot-zone="([^"]*)"/);
        const plot = idxM ? findGardenPlot(idxM[1], zoneM ? zoneM[1] : 'main') : null;
        out.push(html.slice(cursor, start));
        out.push(processPlotNodeBlock(block, plot));
        cursor = end;
        re.lastIndex = cursor;
      }
      out.push(html.slice(cursor));
      html = out.join('');
    }
    return html;
  }

  // 公共场景背景 URL 函数包一层，其它页面（图鉴/背包场景卡）调用时也自动带版本号
  if (typeof window.sceneBackgroundUrl === 'function' && !window.sceneBackgroundUrl.__ppsWrapped) {
    const prevBgUrl = window.sceneBackgroundUrl;
    const bgWrapper = function () {
      const u = prevBgUrl.apply(this, arguments);
      return (typeof u === 'string' && u && u.indexOf('?') === -1) ? u + SCENE_CACHE_Q : u;
    };
    bgWrapper.__ppsWrapped = true;
    window.sceneBackgroundUrl = bgWrapper;
  }

  if (typeof BT.pages.garden === 'function' && !BT.pages.garden.__ppsWrapped) {
    const prevGarden = BT.pages.garden;
    const gardenWrapper = function () {
      return enhanceGardenHtml(prevGarden.apply(this, arguments));
    };
    gardenWrapper.__ppsWrapped = true;
    BT.pages.garden = gardenWrapper;
  }

  // --------------------------------------------------------------------------
  // 7. 背包/仓库花盆名称统一走 BT.potName（含模态内缓存列表与场景卡背景防缓存）
  // --------------------------------------------------------------------------
  const LEGACY_POT_NAMES = {
    pot_celadon_tall: ['青瓷收腰高盆'],
    pot_mauve_urn: ['藕紫陶瓮'],
    pot_star_gilt_urn: ['星穹鎏金珐琅盆'],
  };

  function localizeBagPotNames(html) {
    if (typeof html !== 'string' || !html) return html;
    let out = html;
    BT.POTS.forEach((p) => {
      const target = esc(BT.potName(p.key));
      const names = [p.zhName].concat(LEGACY_POT_NAMES[p.key] || []);
      names.forEach((n) => {
        const e = esc(n);
        if (out.indexOf(e) === -1) return;
        out = out.split('>' + e + '<').join('>' + target + '<');
        out = out.split('title="' + e + '"').join('title="' + target + '"');
        out = out.split('aria-label="' + e + '"').join('aria-label="' + target + '"');
      });
    });
    return out;
  }

  if (BT.modals && typeof BT.modals.backpack === 'function' && !BT.modals.backpack.__ppsWrapped) {
    const prevBag = BT.modals.backpack;
    const bagWrapper = function () {
      return appendSceneCacheBuster(localizeBagPotNames(prevBag.apply(this, arguments)));
    };
    bagWrapper.__ppsWrapped = true;
    BT.modals.backpack = bagWrapper;
  }

  if (typeof BT.itemNameOf === 'function' && !BT.itemNameOf.__ppsWrapped) {
    const prevItemNameOf = BT.itemNameOf;
    const nameFn = function (item, fallback) {
      const key = item && typeof item === 'object' ? (item.itemKey || item.key) : item;
      if (key && String(key).indexOf('pot_') === 0) {
        const pe = BT.potEntry(key);
        if (pe && !pe.isFallbackPot) return BT.potName(pe.key);
      }
      return prevItemNameOf.apply(this, arguments);
    };
    nameFn.__ppsWrapped = true;
    BT.itemNameOf = nameFn;
  }

  // --------------------------------------------------------------------------
  // 8. 注入 pps- 样式与对外自检接口
  // --------------------------------------------------------------------------
  const STYLE_ID = 'pps-pot-art-style';
  const CSS_TEXT = [
    '.bt-shop-item .pps-shop-bonus{position:absolute;top:0;left:0;z-index:3;font-size:10.5px;font-weight:800;line-height:1.3;padding:3px 7px;border-radius:999px;background:rgba(32,22,58,.92);border:1px solid rgba(191,230,255,.55);color:#bfe6ff;box-shadow:0 2px 8px rgba(0,0,0,.28);pointer-events:none}',
    '.pps-price-stardust,.bt-shop-item .pps-price-stardust{color:#bfe6ff !important;text-shadow:0 0 10px rgba(150,215,255,.28)}',
    '.bt-pot-card .pps-pot-bonus{display:inline-flex;align-items:center;justify-content:center;margin-top:-1px;padding:1px 8px;border-radius:999px;font-size:10.5px;font-weight:800;line-height:1.4;color:#bfe6ff;background:rgba(36,26,64,.88);border:1px solid rgba(191,230,255,.48)}',
    '.bt-plant-art.pps-plant-art{position:relative;display:block;width:100%;height:100%;overflow:visible;transform-origin:50% 100%}',
    '.bt-plant-art img.pps-plant-img,.pps-plant-art .pps-plant-img{position:absolute !important;left:50% !important;bottom:var(--pps-bottom) !important;width:var(--pps-w) !important;height:var(--pps-h) !important;max-width:none !important;max-height:none !important;object-fit:contain !important;transform:translateX(-50%) !important;transform-origin:50% 92%;user-select:none;-webkit-user-drag:none}',
    '.pps-avatar-img{user-select:none;-webkit-user-drag:none}',
  ].join('\n');

  function injectStyles() {
    if (typeof document === 'undefined' || !document.createElement || !document.head) return;
    if (document.getElementById(STYLE_ID)) return;
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = CSS_TEXT;
    document.head.appendChild(st);
  }
  injectStyles();

  BT.pps = {
    version: VERSION,
    rarePotlessMap: RARE_POTLESS_MAP,
    localFlowerPngs: LOCAL_FLOWER_PNGS,
    extraFlowerMeta: EXTRA_FLOWER_META,
    rarePotlessFor: rarePotlessFor,
    enhanceShopHtml: enhanceShopHtml,
    enhanceGardenHtml: enhanceGardenHtml,
    localizeBagPotNames: localizeBagPotNames,
    injectStyles: injectStyles,
  };
})();
