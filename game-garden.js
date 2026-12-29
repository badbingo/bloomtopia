// Bloomtopia Web — Garden Stage & Home Experience (App-synced mechanics)
(function () {
  const BT = window.BT;
  const t = BT.t;
  const esc = BT.esc;

  const STAGE_FACTOR = { seed: 0.42, sprout: 0.66, bud: 0.92, bloom: 1.15 };

  // Shared uniform stage scale (--u in px) measured by ResizeObserver from the real stage box.
  // Every pot, soil offset, plant and badge multiplies by the SAME factor -> zero distortion.
  function cq(basePx) {
    return `calc(${Number(basePx).toFixed(2)} * var(--u, 1.5px))`;
  }
  function updateStageScale() {
    const stage = document.getElementById('bt-stage');
    if (!stage) return;
    const w = stage.clientWidth || 390;
    const h = stage.clientHeight || 335;
    const s = Math.max(0.55, Math.min(w / 390, h / 430));
    stage.style.setProperty('--u', s.toFixed(4) + 'px');
  }
  let _stageRO = null;
  let _observedStageEl = null;
  function ensureStageScale() {
    const stage = document.getElementById('bt-stage');
    if (!stage) return;
    updateStageScale();
    if (typeof ResizeObserver !== 'undefined' && stage !== _observedStageEl) {
      if (_stageRO) _stageRO.disconnect();
      _observedStageEl = stage;
      _stageRO = new ResizeObserver(() => updateStageScale());
      _stageRO.observe(stage);
    }
  }

  function isNight() {
    const world = BT.core.world || (view && view.garden && view.garden.world) || {};
    const key = String(world.timeOfDay?.key || '').toLowerCase();
    if (key) return key === 'night' || !!world.timeOfDay?.isNight;
    return sceneIsNight(view);
  }

  function jobInfo(plot) {
    const job = plot.job;
    if (!job) return null;
    const now = BT.now();
    const started = new Date(job.startedAt).getTime();
    const finish = new Date(job.finishesAt).getTime();
    const remaining = finish - now;
    const pct = Math.min(100, Math.max(0, ((now - started) / Math.max(1, finish - started)) * 100));
    const dead = !!(job.deadAt || job.state === 'DEAD');
    const dormant = job.waterActivated === false && !dead;
    const ready = !dead && !dormant && (job.state === 'READY' || remaining <= 0);
    const stage = dormant ? 'seed' : dead ? 'sprout' : ready || pct >= 86 ? 'bloom' : pct >= 45 ? 'bud' : pct >= 12 ? 'sprout' : 'seed';
    const diamond = flowerIsDiamondSpecies(job.flowerKey, job.traits) || job.seedGrade === 'LEGENDARY' || (job.traits && job.traits.rarity === 'LEGENDARY' && flowerSpeciesRarity(job.flowerKey) === 'LEGENDARY');
    return { job, started, finish, remaining, pct, ready, dead, dormant, stage, diamond };
  }

  function seedDescriptorLabel(d) {
    if (!d) return '';
    const name = BT.flowerTitle(d.flowerKey, d.name);
    return d.grade ? `${name} · ${BT.gradeName(d.grade)}` : name;
  }

  function isDiamondSeed(d) {
    return !!(d && (d.grade === 'LEGENDARY' || flowerIsDiamondSpecies(d.flowerKey, d.traits || null)));
  }

  // ---------- Actions ----------
  BT.placePotAt = async function (nx, ny, potKey, opts) {
    opts = opts || {};
    const zone = BT.state.zone;
    const pot = BT.potEntry(potKey || BT.state.selectedPotKey);
    if (!BT.potUnlocked(pot.key)) {
      toast(t('该花盆尚未解锁，可在商店永久解锁'), true);
      BT.openModal({ type: 'unlockPot', potKey: pot.key });
      return false;
    }
    const plots = (view.garden?.plots || []).filter((p) => (p.zone || 'main') === zone);
    const free = plots.filter((p) => p.unlocked && !p.job && !p.placedPotKey);
    if (!free.length) {
      toast(t('该区域的花盆位已经放满啦，可以先收回空盆或切换场景'), true);
      return false;
    }
    const plot = free[0];
    nx = Math.max(0.08, Math.min(0.92, Number(nx) || 0.5));
    ny = Math.max(0.48, Math.min(0.95, Number(ny) || 0.6));
    BT.state.selectedPotKey = pot.key;
    BT.state.selectedPlotIndex = plot.index;
    window.selectedPlotIndex = plot.index;
    return BT.act(
      () => BT.api('POST', `/garden/plots/${plot.index}/place-pot`, { potKey: pot.key, posX: nx, posY: ny }),
      null,
      {
        skipExtras: false,
        after: async () => {
          window.BloomGuides?.onGardenPlanted?.(plot.index);
        },
      }
    );
  };

  // 「花种播种」列表以服务端 garden.flowers 为准（服务端已筛好可直种花），时长优先用服务端 growSeconds
  BT.serverSpeciesList = function () {
    const gf = view.garden && view.garden.flowers;
    if (!Array.isArray(gf)) {
      return BT.codexList().filter((f) => f.discovered && f.rarity !== 'LEGENDARY' && !flowerIsDiamondSpecies(f.key))
        .map((f) => Object.assign({}, f, { growSeconds: Number(f.growSeconds || 0) }));
    }
    return gf.map((sf) => {
      const key = sf.key || sf.flowerKey;
      const local = (typeof flowerByKey === 'function' && flowerByKey(key)) || null;
      return {
        key,
        name: sf.name || (local && local.name) || key,
        rarity: sf.rarity || (local && local.rarity) || 'COMMON',
        growSeconds: Number(sf.growSeconds ?? (local && local.growSeconds) ?? 0),
        yieldCoins: sf.yieldCoins ?? (local && local.yieldCoins),
      };
    }).filter((f) => !!f.key);
  };

  BT.plantSeedIntoPlot = async function (plotIndex, seedOpt) {
    const seed = seedOpt || BT.state.armedSeed;
    if (!seed) {
      BT.openModal({ type: 'seedPicker', plotIndex });
      return false;
    }
    const plot = (view.garden?.plots || []).find((p) => Number(p.index) === Number(plotIndex));
    if (!plot) return false;
    if (plot.job) {
      toast(t('这个花盆里已经种着花啦'), true);
      return false;
    }
    const zone = plot.zone || 'main';
    const diamond = isDiamondSeed(seed);
    const body = {};
    if (seed.seedId) body.seedId = seed.seedId;
    else {
      const owned = (view.breeding?.seeds || []).find((x) => !x.consumedAt && x.speciesKey === seed.flowerKey);
      if (owned) body.seedId = owned.id;
      else {
        toast(t('背包里还没有这颗花种，请先去种子铺购买或开启种子袋'), true);
        return false;
      }
    }

    if (diamond) {
      if (zone !== 'greenhouse') {
        toast(t('钻石级花卉只能种在温室花房，已为你切换场景'), true);
        BT.switchZone('greenhouse');
        return false;
      }
      if (plot.placedPotKey) {
        toast(t('钻石级花卉无需花盆，请先点击「收回花盆」再播种'), true);
        BT.state.selectedPlotIndex = plotIndex;
        BT.renderContent();
        return false;
      }
    } else {
      if (!plot.placedPotKey) {
        body.potKey = BT.potEntry(seed.potKey || BT.state.selectedPotKey).key;
      }
    }

    const ok = await BT.act(
      () => BT.api('POST', `/garden/plots/${plot.index}/plant`, body),
      (res) => t('已播下「{0}」', [seedDescriptorLabel(seed)]),
      {
        keepModal: false,
        after: async () => {
          BT.state.armedSeed = null;
          if (window.BTGuide && window.BTGuide.active) {
            BT.state.selectedPlotIndex = null;
            window.selectedPlotIndex = null;
          } else {
            BT.state.selectedPlotIndex = plot.index;
            window.selectedPlotIndex = plot.index;
          }
          try { window.BloomAnalytics?.trackEvent('plant', { flowerKey: seed.flowerKey || null, source: seed.seedId ? 'seed' : 'flowerKey' }); } catch (e) {}
          if (window.BTGuide) BTGuide.notify('planted');
          window.BloomGuides?.onGardenPlanted?.(plot.index);
          // Pot item creation / seed consumption updates inventory & breeding seeds — reload already refreshed view
        },
      }
    );
    return ok;
  };

  BT.switchZone = function (zone) {
    if (!SCENE_ZONES.includes(zone)) return;
    BT.state.zone = zone;
    window.currentZone = zone;
    BT.state.selectedPlotIndex = null;
    window.selectedPlotIndex = null;
    BT.renderContent();
  };

  BT.carePlot = async function (index, kind, itemKey) {
    const idx = Number(index);
    const urlMap = { water: 'water', fertilize: 'fertilize', pest: 'pest', clear: 'clear', harvest: 'harvest' };
    const url = urlMap[kind];
    const plot = (view.garden?.plots || []).find((p) => Number(p.index) === Number(index));
    if (!url) return false;
    const wasDormant = !!(plot && plot.job && plot.job.waterActivated === false);
    if (kind === 'harvest') return BT.harvestPlot(idx);
    return BT.act(
      () => BT.api('POST', `/garden/plots/${idx}/${url}`, kind === 'fertilize' ? { itemKey: itemKey || 'basic_fertilizer' } : {}),
      { water: () => (wasDormant ? t('🌱 浇水成功！种子破土发芽，开始生长啦') : t('浇水完成，水分已补充')), fertilize: t('施肥完成，花儿更有精神了'), pest: t('除虫完成：1 次清除并防虫 24 小时'), clear: t('花园整理完成，不会丢失种植记录') }[kind],
      {
        after: async () => {
          window.BloomGuides?.onGardenAction?.(kind, idx);
          if (window.BTGuide) BTGuide.notify(kind);
        },
      }
    );
  };

  BT.harvestPlot = async function (index, opts) {
    opts = opts || {};
    return BT.act(
      async () => {
        const res = await BT.api('POST', `/garden/plots/${Number(index)}/harvest`);
        const h = res && res.harvested;
        try { window.BloomAnalytics?.trackEvent('harvest', { flowerKey: (h && h.flowerKey) || null }); } catch (e) {}
        if (h) {
          setTimeout(() => {
            BT.openModal({ type: 'harvest', data: h, plotIndex: Number(index) });
          }, 40);
        }
        if (window.playChime) { try { playChime('harvest'); } catch (e) {} }
        window.BloomGuides?.onGardenHarvested?.(h || {});
        if (window.BTGuide) BTGuide.notify('harvest');
        return h;
      },
      null,
      { skipExtras: false }
    );
  };

  BT.harvestAll = async function () {
    const ready = (view.garden?.plots || []).filter((p) => p.job && (p.job.state === 'READY' || new Date(p.job.finishesAt).getTime() <= BT.now()) && !p.job.deadAt);
    if (!ready.length) {
      toast(t('还没有成熟可收获的花哦'));
      return;
    }
    await BT.act(
      async () => {
        let coins = 0, count = 0, lastH = null;
        for (const p of ready) {
          try {
            const r = await BT.api('POST', `/garden/plots/${p.index}/harvest`);
            const h = r?.harvested;
            if (h) { count++; coins += Number(h.coins || 0); lastH = h; }
          } catch (e) { /* skip already harvested */ }
        }
        if (count > 0) {
          try { window.BloomAnalytics?.trackEvent('harvest', { count, source: 'harvest_all' }); } catch (e) {}
        }
        if (lastH) setTimeout(() => BT.openModal({ type: 'harvest', data: lastH, batchCount: count, batchCoins: coins, plotIndex: lastH.index }), 40);
        return { count, coins };
      },
      (r) => t('一键收获 {0} 朵花，金币 +{1}', [r ? r.count : 0, r ? r.coins : 0]),
      { after: async () => { window.BloomGuides?.onGardenHarvested?.({}); } }
    );
  };

  BT.waterAll = async function () {
    const targets = (view.garden?.plots || []).filter((p) => p.job && !p.job.deadAt && Number(p.job.moisture ?? 100) < 98 && p.job.state !== 'READY');
    if (!targets.length) {
      toast(t('没有需要浇水的花（土壤水分都很充足）'));
      return;
    }
    await BT.act(
      async () => {
        let n = 0;
        for (const p of targets) {
          try { await BT.api('POST', `/garden/plots/${p.index}/water`, {}); n++; } catch (e) {}
        }
        return n;
      },
      (n) => t('已为 {0} 盆花浇水', [n])
    );
  };

  BT.bloomBurst = async function () {
    if (BT.core.burst && !BT.core.burst.available) {
      toast(t('今日晨露唤醒已使用，明天再来吧'), true);
      return;
    }
    await BT.act(
      async () => {
        const r = await BT.api('POST', '/garden/bloom-burst', {});
        playChimeSafe('burst');
        BT.openModal({ type: 'burstResult', count: r?.affectedCount || r?.count || 0 });
        return r;
      },
      null,
      { skipExtras: false }
    );
  };

  function playChimeSafe(kind) {
    try { if (typeof playChime === 'function') playChime(kind); } catch (e) {}
  }

  // ---------- Render helpers ----------
  function renderPlotNode(plot) {
    const zone = BT.state.zone;
    const pos = plotNormalizedPosition(plot);
    const point = lawnPointPercent(zone, pos.nx, pos.ny);
    const depthOrder = Math.round(pos.ny * 100);
    const selected = Number(BT.state.selectedPlotIndex) === Number(plot.index);
    const potKey = plot.placedPotKey;
    const pot = potKey ? BT.potEntry(potKey) : null;
    const info = jobInfo(plot);
    const job = info ? info.job : null;

    // Bare unlocked slot without pot & job: subtle lawn placement ring
    if (!pot && !job) {
      return `<div class="bt-plot-node bt-bare-slot ${selected ? 'selected' : ''}" data-plot-idx="${plot.index}" data-plot-zone="${esc(plot.zone || zone)}" style="left:${point.left.toFixed(2)}%;top:${point.top.toFixed(2)}%;z-index:${10 + depthOrder}">
        <div class="bt-bare-marker">
          <span class="bt-bare-plus">+</span>
        </div>
        <span class="bt-bare-label">${t('空位 · 放花盆')}</span>
      </div>`;
    }

    let potPart = '';
    let plantPart = '';
    let badgePart = '';
    let frontPart = '';
    let soilOffsetBase = 0;
    let potW = '0px';
    let potH = '0px';
    let potHNum = 0;

    if (pot) {
      const sPot = pot.displayH / pot.ah;
      potHNum = pot.displayH;
      potW = cq(pot.aw * sPot);
      potH = cq(pot.ah * sPot);
      soilOffsetBase = (pot.soilAbove - 0.08 * pot.ry) * sPot;
      potPart = `<img class="bt-pot-back" src="${BT.potImg(pot.key)}" style="bottom:0;left:0;width:${potW};height:${potH};transform:translateX(-50%);z-index:2" alt="${esc(BT.potName(pot.key))}" draggable="false" />`;
    }

    if (job && info) {
      const refH = pot ? pot.bloomTarget : 104;
      const factor = STAGE_FACTOR[info.stage] || 1.2;
      const artHpx = refH * factor * (info.diamond ? 1.08 : 1);
      const artH = cq(artHpx);
      const artW = cq(artHpx * 1.05);
      // Plant SVG ground line sits ~7% above box bottom -> sink box by 7% so stems root into soil surface
      const boxBottomBase = pot ? soilOffsetBase - artHpx * 0.07 : artHpx * 0.02;
      const bottomCss = cq(boxBottomBase);
      const stageOpt = info.dead ? { stage: 'sprout', progress: 1 } : { stage: info.stage, progress: info.pct / 100, grade: job.grade, traits: job.traits || null, rarity: flowerSpeciesRarity(job.flowerKey) };
      plantPart = `<div class="bt-plant-anchor" style="bottom:${bottomCss};left:0;width:${artW};height:${artH};z-index:3;transform:translateX(-50%)">
        <div class="bt-plant-art" style="${info.dead ? 'filter:grayscale(.85) sepia(.4) brightness(.75);animation:none' : ''}">${flowerSvg(job.flowerKey, stageOpt)}</div>
      </div>`;

      if (pot && !info.diamond) {
        frontPart = `<img class="bt-pot-front" src="${BT.potImg(pot.key, true)}" style="bottom:0;left:0;width:${potW};height:${potH};transform:translateX(-50%);z-index:4" alt="" draggable="false" />`;
      }

      const badgeBottom = cq(boxBottomBase + artHpx + 8);
      if (info.dead) {
        badgePart = `<span class="bt-plot-badge" style="bottom:${badgeBottom};left:0">🌿 ${t('待整理')}</span>`;
      } else if (job.pestType) {
        badgePart = `<span class="bt-plot-badge pest" style="bottom:${badgeBottom};left:0">🐛 ${esc(job.pestType)}</span>`;
      } else if (info.dormant) {
        badgePart = `<span class="bt-plot-badge water-needed" style="bottom:${badgeBottom};left:0">💧 ${t('待浇水')}</span>`;
      } else if (info.ready) {
        badgePart = `<span class="bt-plot-badge ready" style="bottom:${badgeBottom};left:0">✨ ${t('可收获')}</span>`;
      } else {
        const moistureLow = Number(job.moisture ?? 80) < 15;
        badgePart = `<span class="bt-plot-badge" style="bottom:${badgeBottom};left:0" data-bt-grow-finish="${info.finish}" data-bt-grow-start="${info.started}" data-bt-auto-reload="1"><span data-bt-count>${BT.dur(info.remaining)}</span></span>`;
        if (moistureLow) {
          badgePart += `<span class="bt-plot-badge pest" title="${esc(t('水分低于 15 进入口渴小憩，减速 50%，浇水后恢复全速'))}" style="bottom:${cq(boxBottomBase + artHpx + 34)};left:0">💧 ${t('口渴小憩')}</span>`;
        }
      }
    } else if (pot) {
      const soilLabelBottom = cq(potHNum + 5);
      badgePart = `<span class="bt-plot-badge empty ${BT.state.armedSeed ? 'armed' : ''}" style="bottom:${soilLabelBottom};left:0">${BT.state.armedSeed ? '🌱 ' + t('点我种下') : '+ ' + t('空盆 · 点我播种')}</span>`;
    }

    const potWShadow = pot ? cq(pot.aw * (pot.displayH / pot.ah) * 1.25) : cq(88);
    const shadowH = pot ? cq(pot.displayH * 0.24) : cq(20);
    const nameLabel = job ? `${BT.flowerTitle(job.flowerKey, job.flowerName)}` : pot ? BT.potName(pot.key) : '';

    return `<div class="bt-plot-node ${selected ? 'selected' : ''} ${!pot ? 'diamond-plot' : ''}" data-plot-idx="${plot.index}" data-plot-zone="${esc(plot.zone || zone)}" title="${esc(nameLabel)} · ${t('按住可拖动移动')}" style="left:${point.left.toFixed(2)}%;top:${point.top.toFixed(2)}%;z-index:${10 + depthOrder}">
      <div class="bt-node-anchor" style="position:absolute;left:0;top:0;width:0;height:0">
        ${selected ? `<div style="position:absolute;left:0;bottom:-4px;transform:translateX(-50%);width:${potWShadow};height:${shadowH};border-radius:50%;background:radial-gradient(ellipse,rgba(247,227,172,.42),transparent 70%);pointer-events:none"></div>` : ''}
        <div class="bt-ground-shadow" style="bottom:${cq(-2)};left:0;transform:translateX(-50%);width:${potWShadow};height:${shadowH};background:radial-gradient(ellipse at center,rgba(0,0,0,.52) 0%,rgba(0,0,0,.22) 52%,transparent 76%)"></div>
        ${potPart}
        ${plantPart}
        ${frontPart}
        ${badgePart}
      </div>
    </div>`;
  }

  function potHBottom(pot, soilBottomCss) {
    // Ground contact offset for flower name caption: slightly below ground point
    return '2px';
  }

  function renderDecoNodes(zone) {
    const decos = (view.garden?.decorations || []).filter((d) => (d.zone || 'main') === zone);
    return decos.map((deco) => {
      const pos = decorationNormalizedPosition(deco);
      const point = lawnPointPercent(zone, pos.nx, pos.ny);
      const z = 10 + Math.round(pos.ny * 100);
      return `<div class="bt-deco-node" data-deco-idx="${deco.slot}" data-deco-zone="${esc(deco.zone || zone)}" data-deco-key="${esc(deco.decorationKey || '')}" style="left:${point.left.toFixed(2)}%;top:${point.top.toFixed(2)}%;z-index:${z}" title="${esc(deco.name || '')}">
        <div class="bt-deco-shadow"></div>
        ${decorationSvg(deco.decorationKey)}
      </div>`;
    }).join('');
  }

  function renderTray() {
    const s = BT.state;
    if (!s.tray) return '';
    if (s.tray === 'pots') {
      return `<div class="bt-tray" data-guide-id="pot-shelf">
        <div class="bt-tray-head">
          <div>
            <span class="bt-tray-title">🪴 ${t('花盆架 · 永久样式')}</span>
            <span class="bt-tray-hint" style="margin-left:10px">${s.armedSeed ? t('已选好种子，点击空盆或拖到花盆里即可种下') : t('点选花盆后点草坪摆放，或直接拖到草坪；再点击空盆放种子')}</span>
          </div>
          <div class="bt-row" style="gap:6px">
            <button type="button" class="bt-btn bt-btn-xs bt-btn-ghost" data-ga="nav" data-target="shop" data-shop-filter="FLOWER_POT">${t('去商店解锁更多花盆')}</button>
            <button type="button" class="bt-btn bt-btn-xs bt-btn-ghost" data-ga="close-tray">✕</button>
          </div>
        </div>
        <div class="bt-pot-grid">
          ${BT.POTS.map((p) => {
            const unlocked = BT.potUnlocked(p.key);
            const sel = s.selectedPotKey === p.key && !s.decorKey;
            const item = BT.shopItem(p.key);
            const price = item ? item.price : p.price;
            const cur = item ? item.currency : p.currency;
            return `<div class="bt-pot-card ${sel ? 'selected' : ''} ${unlocked ? '' : 'locked'}" draggable="true" data-drag-pot="${p.key}" data-ga="select-pot-card" data-pot-key="${p.key}" data-guide-id="pot-card-${p.shortKey}" role="button" tabindex="0">
              ${!unlocked ? `<span class="bt-pot-lock-tag">🔒 ${cur === 'stardust' ? '✦' : BT.curSymbol('coins')}${esc(price)}</span>` : sel ? `<span class="bt-pot-lock-tag" style="border-color:var(--bt-gold)">✓</span>` : ''}
              <div class="bt-pot-thumb"><img src="${BT.potImg(p.key)}" alt="${esc(BT.potName(p.key))}" draggable="false" /></div>
              <div class="bt-pot-card-name">${esc(BT.potName(p.key))}</div>
              <div class="bt-pot-card-state">${unlocked ? (sel ? t('已选中 · 点草坪摆盆') : t('点击摆放 / 拖拽')) : t('点击去解锁')}</div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
    }

    if (s.tray === 'seeds') {
      const seeds = (view.breeding?.seeds || []).filter((x) => !x.consumedAt);
      const grouped = {};
      seeds.forEach((sd) => {
        const k = sd.id;
        grouped[k] = sd;
      });
      // Group identical speciesKey+grade for tidy display, keeping concrete seedIds list
      const groups = {};
      seeds.forEach((sd) => {
        const key = `${sd.speciesKey}|${sd.grade || ''}`;
        if (!groups[key]) groups[key] = { flowerKey: sd.speciesKey, name: sd.speciesName, grade: sd.grade, count: 0, ids: [], quality: sd.quality };
        groups[key].count++;
        groups[key].ids.push(sd.id);
      });
      const seedList = Object.values(groups);
      // 只显示背包真实持有（未消耗）的花种，绝不展示图鉴里无种子的花
      const ownedSpeciesMap = {};
      ((view.breeding && view.breeding.seeds) || []).forEach((sd) => {
        if (sd.consumedAt || !sd.speciesKey) return;
        if (!ownedSpeciesMap[sd.speciesKey]) ownedSpeciesMap[sd.speciesKey] = { count: 0, firstId: sd.id, name: sd.speciesName };
        ownedSpeciesMap[sd.speciesKey].count++;
      });
      const speciesMetaMap = {};
      BT.serverSpeciesList().forEach((f) => { speciesMetaMap[f.key] = f; });
      const allSpecies = Object.keys(ownedSpeciesMap).map((key) => {
        const meta = speciesMetaMap[key] || {};
        const own = ownedSpeciesMap[key];
        return {
          key,
          name: own.name || meta.name || key,
          rarity: meta.rarity || flowerSpeciesRarity(key),
          growSeconds: Number(meta.growSeconds || 0),
          count: own.count,
        };
      });

      const tab = s.seedBagTab;
      let contentHtml = '';
      if (tab === 'seeds') {
        contentHtml = seedList.length
          ? `<div class="bt-seed-grid">${seedList.map((g) => {
              const firstId = g.ids[0];
              const sel = s.armedSeed && (s.armedSeed.seedId === firstId || (s.armedSeed.groupKey === `${g.flowerKey}|${g.grade || ''}` && !s.armedSeed.seedId));
              return `<div class="bt-seed-chip ${sel ? 'selected' : ''}" draggable="true" data-drag-seed="1" data-seed-kind="bag" data-species="${esc(g.flowerKey)}" data-grade="${esc(g.grade || '')}" data-seed-id="${esc(firstId)}" data-group-key="${esc(`${g.flowerKey}|${g.grade || ''}`)}" data-ga="pick-seed-chip" role="button" tabindex="0">
                <span class="bt-seed-avatar">${BT.avatar(g.flowerKey, { size: 38, rarity: flowerSpeciesRarity(g.flowerKey) })}</span>
                <span class="bt-seed-info">
                  <span class="bt-seed-name">${esc(BT.flowerTitle(g.flowerKey, g.name))}</span>
                  <span class="bt-seed-sub">${g.grade ? BT.gradeBadge(g.grade) : ''}<span>${t('库存')} ×${g.count}</span></span>
                </span>
              </div>`;
            }).join('')}</div>`
          : `<div class="bt-empty">${t('背包里暂时没有可播种的种子，去种子铺购买或开启种子袋吧。')}
              <div style="margin-top:10px"><button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="nav" data-target="shop">${t('去种子铺')}</button></div>
            </div>`;
      } else {
        contentHtml = allSpecies.length
          ? `<div class="bt-seed-grid">${allSpecies.map((f) => {
              const key = f.key;
              const sel = s.armedSeed && s.armedSeed.flowerKey === key;
              const growSec = Number(f.growSeconds ?? 0);
              return `<div class="bt-seed-chip ${sel ? 'selected' : ''}" draggable="true" data-drag-seed="1" data-seed-kind="species" data-species="${esc(key)}" data-ga="pick-species-chip" role="button" tabindex="0">
                <span class="bt-seed-avatar">${BT.avatar(key, { size: 38, rarity: flowerSpeciesRarity(key) })}</span>
                <span class="bt-seed-info">
                  <span class="bt-seed-name">${esc(BT.flowerTitle(key, f.name))}</span>
                  <span class="bt-seed-sub">${growSec ? `<span>${esc(BT.longDur(growSec))}</span> · ` : ''}<span>${t('库存')} ×${f.count}</span></span>
                </span>
              </div>`;
            }).join('')}</div>`
          : `<div class="bt-empty">${t('背包里还没有花种，请先去种子铺购买种子。')}
              <div style="margin-top:10px"><button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="nav" data-target="shop">${t('去种子铺')}</button></div>
            </div>`;
      }

      return `<div class="bt-tray" data-guide-id="seed-bag">
        <div class="bt-tray-head">
          <div class="bt-row" style="gap:10px">
            <div class="bt-seg" style="padding:3px">
              <button type="button" class="bt-seg-btn ${tab === 'seeds' ? 'active' : ''}" data-ga="switch-seed-tab" data-tab="seeds">${t('种子袋')} (${seeds.length})</button>
              <button type="button" class="bt-seg-btn ${tab === 'species' ? 'active' : ''}" data-ga="switch-seed-tab" data-tab="species">${t('已有花种')}</button>
            </div>
            <span class="bt-tray-hint">${s.armedSeed ? t('已拿起「{0}」— 点击空盆或拖到花盆种下', [seedDescriptorLabel(s.armedSeed)]) : t('点选或拖动一颗种子到花盆（先放花盆，再放种子）')}</span>
          </div>
          <button type="button" class="bt-btn bt-btn-xs bt-btn-ghost" data-ga="close-tray">✕</button>
        </div>
        ${contentHtml}
      </div>`;
    }

    if (s.tray === 'decor') {
      const maxSlots = Number(view.garden?.decorationSlots || 3);
      const shopDecos = (view.shop?.items || []).filter((i) => i.itemType === 'DECORATION');
      const zoneDecos = (view.garden?.decorations || []).filter((d) => (d.zone || 'main') === s.zone);
      return `<div class="bt-tray">
        <div class="bt-tray-head">
          <span class="bt-tray-hint">${t('选择摆件后点击草坪摆放（当前场景已摆 {0}/{1}）', [zoneDecos.length, maxSlots])}</span>
          <button type="button" class="bt-btn bt-btn-xs bt-btn-ghost" data-ga="close-tray">✕</button>
        </div>
        <div class="bt-pot-grid">
          ${shopDecos.map((d) => {
            const owned = Number(d.owned || 0) > 0;
            const sel = s.decorKey === d.key;
            return `<div class="bt-pot-card ${sel ? 'selected' : ''} ${owned ? '' : 'locked'}" data-ga="select-decor-card" data-decor-key="${esc(d.key)}" data-owned="${owned ? 1 : 0}" role="button" tabindex="0">
              <div class="bt-pot-thumb" style="height:68px;width:100%">${decorationSvg(d.key)}</div>
              <div class="bt-pot-card-name">${esc(d.name)}</div>
              <div class="bt-pot-card-state">${owned ? (sel ? t('已选中 · 点草坪放置') : t('点击放置摆件')) : `🔒 ${d.currency === 'stardust' ? '✦' : BT.curSymbol('coins')}${esc(d.price)}`}</div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
    }
    return '';
  }

  // ---------- Selected Plot Care Panel (shared right column & mobile modal) ----------
  BT.renderPlotCare = function (plot, compact) {
    const job = plot.job;
    const potKey = plot.placedPotKey;
    const pot = potKey ? BT.potEntry(potKey) : null;
    if (!job) {
      return `<div class="bt-context-hero">
          ${pot ? `<div class="bt-context-pot-art"><img src="${BT.potImg(pot.key)}" alt="" /></div>` : '<div class="bt-context-pot-art" style="font-size:40px">🌱</div>'}
          <div>
            <div class="bt-context-title">${pot ? esc(BT.potName(pot.key)) : t('待摆放花盆的位置')}</div>
            <div class="bt-muted" style="font-size:12px">${pot ? t('空花盆 · 下一步：放入一颗花种') : t('先摆一个喜欢的花盆，再种下花种')}</div>
          </div>
        </div>
        <div style="margin:10px 0 12px;font-size:12px;color:var(--bt-text-dim)">
          ${BT.state.armedSeed ? `<div style="color:var(--bt-mint);margin-bottom:10px">🌱 ${t('已准备种子：')}<b>${esc(seedDescriptorLabel(BT.state.armedSeed))}</b></div>` : ''}
          <div class="bt-muted" style="margin-bottom:8px">${t('从下方快速选一颗种子直接种下：')}</div>
        </div>
        ${BT.renderQuickSeedRow(plot)}
        <div class="bt-row" style="margin-top:12px;justify-content:space-between">
          ${pot ? `<button type="button" class="bt-btn bt-btn-sm bt-btn-ghost" data-ga="return-pot" data-index="${plot.index}">${t('收回花盆')}</button>` : `<button type="button" class="bt-btn bt-btn-sm" data-ga="open-tray" data-tray="pots">${t('选择花盆')}</button>`}
          <button type="button" class="bt-btn bt-btn-sm" data-ga="open-tray" data-tray="seeds">${t('打开种子袋')}</button>
        </div>`;
    }

    const info = jobInfo(plot);
    const now = info.pct;
    const moisture = Math.round(Number(job.moisture ?? 0));
    const nutrients = Math.round(Number(job.nutrients ?? 0));
    const health = Math.round(Number(job.health ?? 100));
    const ferts = (view.inventory?.items || []).filter((i) => i.itemType === 'FERTILIZER' && Number(i.quantity) > 0);

    return `<div class="bt-context-hero">
        <div class="bt-context-pot-art">${BT.avatar(job.flowerKey, { size: 76, traits: job.traits, grade: job.grade })}</div>
        <div style="min-width:0">
          <div class="bt-row" style="gap:6px;margin-bottom:4px">${BT.gradeBadge(job.grade)}${job.seedGrade && !job.grade ? BT.gradeBadge(job.seedGrade) : ''}</div>
          <div class="bt-context-title">${esc(BT.flowerTitle(job.flowerKey, job.flowerName))}</div>
          <div class="bt-muted" style="font-size:11.5px">${pot ? esc(BT.potName(pot.key)) : t('无盆栽培')} · ${esc((plot.microclimate && plot.microclimate.label) || '')}</div>
        </div>
      </div>
      <div class="bt-row" style="justify-content:space-between;margin-bottom:8px">
        <span class="bt-muted" style="font-size:12px">${info.dead ? t('可整理后重新种植（不丢失种植记录）') : info.ready ? '🌟 ' + t('已经盛开，可以收获啦！') : (moisture < 15 ? t('口渴小憩 · 减速 50%（不会枯死）') : t('成长进度'))} </span>
        <span class="bt-gold-text" style="font-weight:700;font-size:12.5px" data-bt-grow-finish="${info.finish}" data-bt-grow-start="${info.started}" data-bt-self="1"><span data-bt-count>${info.ready ? t('可收获') : BT.dur(info.remaining)}</span></span>
      </div>
      <div class="bt-progress gold" style="margin-bottom:12px"><i style="width:${info.pct}%"></i></div>
      <div class="bt-stat-row"><span>💧 ${t('水分')}</span><div class="bt-progress blue"><i style="width:${moisture}%"></i></div><span>${moisture}%</span></div>
      <div class="bt-stat-row"><span>🌿 ${t('养分')}</span><div class="bt-progress"><i style="width:${nutrients}%"></i></div><span>${nutrients}%</span></div>
      <div class="bt-stat-row"><span>❤️ ${t('健康')}</span><div class="bt-progress ${health < 50 ? 'gold' : ''}"><i style="width:${health}%"></i></div><span>${health}%</span></div>
      ${job.pestType ? `<div class="bt-badge bt-badge-danger" style="margin-top:10px">🐛 ${t('发现虫害：')}${esc(job.pestType)}</div>` : ''}
      <div class="bt-row" style="margin-top:14px;gap:7px">
        ${info.dead ? `<button type="button" class="bt-btn bt-btn-sm" data-ga="care" data-kind="clear" data-index="${plot.index}" title="${esc(t('花园整理：清理后可重新种植，不会丢失图鉴与种植记录'))}">${t('花园整理')}</button>`
          : info.ready ? `<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="care" data-kind="harvest" data-index="${plot.index}" data-guide-id="care-harvest">🧺 ${t('收获')}</button>`
          : `<button type="button" class="bt-btn bt-btn-sm ${moisture < 95 ? 'bt-btn-jade' : ''}" data-ga="care" data-kind="water" data-index="${plot.index}" data-guide-id="care-water" title="${esc(t('浇水 +30 水分，浇水后恢复全速生长'))}" ${moisture >= 100 ? 'disabled' : ''}>💧 ${t('浇水')}</button>
             <button type="button" class="bt-btn bt-btn-sm" data-ga="care" data-kind="fertilize" data-index="${plot.index}" data-guide-id="care-fertilize" ${nutrients >= 100 ? 'disabled' : ''}>🌿 ${t('施肥')}</button>`}
        ${job.pestType && !info.dead ? `<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="care" data-kind="pest" data-index="${plot.index}" title="${esc(t('除虫 1 次清除并防虫 24 小时'))}">🐛 ${t('除虫')}</button>` : ''}
      </div>
      ${!info.dead && !info.ready && ferts.length ? `<div style="margin-top:10px" class="bt-row"><span class="bt-muted" style="font-size:11px" title="${esc(t('速生营养液减少剩余时间 15%、盛放精华减少 30%'))}">${t('营养液加速（15%/30%）：')}</span>${ferts.slice(0, 2).map((f) => `<button type="button" class="bt-btn bt-btn-xs bt-btn-ghost" title="${esc(t('速生营养液减少剩余时间 15%、盛放精华减少 30%'))}" data-ga="care" data-kind="fertilize" data-item-key="${esc(f.itemKey)}" data-index="${plot.index}">${esc(f.name)} (${f.quantity})</button>`).join('')}</div>` : ''}
      ${!info.dead ? `<div class="bt-muted" style="font-size:11px;margin-top:10px;line-height:1.6">${t('口渴减速50%但不会枯死，品质最低70')} · ${t('浇水 +30 水分')}（${t('基础蒸发约 5/小时，温室约 4、池塘约 3')}）<br>${t('除虫 1 次清除并防虫 24 小时')} · ${t('速生营养液减少剩余时间 15%、盛放精华减少 30%')}</div>` : `<div class="bt-muted" style="font-size:11px;margin-top:10px">${t('花园整理不会丢失图鉴与历史种植记录')}</div>`}
      <div class="bt-muted" style="font-size:11px;margin-top:6px">${t('直接按住花盆拖动可移动位置 · 收获后花盆会收回花架，可再次摆放')}</div>`;
  };

  BT.renderQuickSeedRow = function (plot) {
    const seeds = (view.breeding?.seeds || []).filter((x) => !x.consumedAt).slice(0, 4);
    if (seeds.length) {
      return `<div class="bt-seed-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-height:none">${seeds.map((sd) => `
        <button type="button" class="bt-seed-chip" data-ga="plant-direct-seed" data-seed-id="${esc(sd.id)}" data-species="${esc(sd.speciesKey)}" data-grade="${esc(sd.grade || '')}" data-index="${plot.index}" style="cursor:pointer">
          <span class="bt-seed-avatar">${BT.avatar(sd.speciesKey, { size: 30 })}</span>
          <span class="bt-seed-info"><span class="bt-seed-name">${esc(BT.flowerTitle(sd.speciesKey, sd.speciesName))}</span></span>
        </button>`).join('')}</div>`;
    }
    // 背包没有未消耗种子时，不列出任何不存在的花种，直接给出购买入口
    return `<div class="bt-row" style="gap:6px;flex-wrap:wrap;align-items:center">
      <span class="bt-muted" style="font-size:12px">${t('背包里还没有花种')}</span>
      <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="nav" data-target="shop">${t('去种子铺')}</button>
    </div>`;
  };

  // ---------- Right Column Home Cards ----------
  function renderTodayOverviewCard() {
    const story = BT.core.story;
    const chapters = story?.chapters || [];
    const doneCount = chapters.filter((c) => c.completed).length;
    const nextChapter = chapters.find((c) => c.unlocked && !c.completed) || chapters.find((c) => c.unlocked) || chapters[0];
    const zone = BT.state.zone;
    const zonePlots = (view.garden?.plots || []).filter((p) => (p.zone || 'main') === zone);
    const ready = zonePlots.filter((p) => p.job && (p.job.state === 'READY' || new Date(p.job.finishesAt).getTime() <= BT.now())).length;
    const emptyPots = zonePlots.filter((p) => !p.job && p.placedPotKey).length;
    const bare = zonePlots.filter((p) => !p.job && !p.placedPotKey).length;

    let suggestion = t('今天也是花开的好日子。先选一个喜欢的花盆摆上草坪吧！');
    if (ready > 0) suggestion = t('有 {0} 朵花已经盛开啦！快去收获金币与花朵吧。', [ready]);
    else if (emptyPots > 0) suggestion = t('有 {0} 只空花盆在等种子 —— 点开「种子袋」选一颗种下吧。', [emptyPots]);
    else if (zonePlots.some((p) => p.job)) suggestion = t('花儿正在努力长大，浇水和施肥能让它们开出更高品级。');
    else if (bare > 0) suggestion = t('草坪还空着，从「花盆架」挑一只漂亮花盆开始种花吧。');

    return `<div class="bt-card bt-card-pad bt-context-card">
      <div class="bt-row" style="justify-content:space-between">
        <span class="bt-badge bt-badge-gold">✦ ${t('花匠手记')}</span>
        <span class="bt-muted" style="font-size:11px">${t('主场景 Lv.{0}', [sceneWorldInfo(view).level])}</span>
      </div>
      <div style="font-family:var(--bt-serif);font-size:17px;color:var(--bt-gold-bright);margin:10px 0 6px;font-weight:700">${t('今天想在花园里做什么？')}</div>
      <p class="bt-muted" style="font-size:12.5px;line-height:1.65;margin:0 0 12px">${suggestion}</p>
      <div class="bt-row" style="gap:8px">
        ${ready > 0 ? `<button type="button" class="bt-btn bt-btn-primary bt-btn-sm" data-ga="harvest-all">🧺 ${t('立即收获 ({0})', [ready])}</button>` : ''}
        <button type="button" class="bt-btn bt-btn-sm ${emptyPots ? 'bt-btn-primary' : ''}" data-ga="open-tray" data-tray="pots">🪴 ${t('花盆架')}</button>
        <button type="button" class="bt-btn bt-btn-sm ${emptyPots && !ready ? 'bt-btn-primary' : ''}" data-ga="open-tray" data-tray="seeds">🌱 ${t('种子袋')}</button>
      </div>
    </div>`;
  }

  function renderSelectedPlotCard() {
    const idx = BT.state.selectedPlotIndex;
    if (idx === null || idx === undefined) return null;
    const plot = (view.garden?.plots || []).find((p) => Number(p.index) === Number(idx));
    if (!plot) return null;
    return `<div class="bt-card bt-context-card" data-guide-id="plot-care-panel">
      <div class="bt-between" style="margin-bottom:12px">
        <span class="bt-badge bt-badge-jade">${t('已选花盆')} #${Number(idx) % 6 + 1}</span>
        <button type="button" class="bt-btn bt-btn-xs bt-btn-ghost" data-ga="clear-plot-selection">${t('取消选择')}</button>
      </div>
      ${BT.renderPlotCare(plot, true)}
    </div>`;
  }

  function renderStoryCard() {
    const story = BT.core.story;
    const chapters = story?.chapters || [];
    const done = chapters.filter((c) => c.completed).length;
    const next = chapters.find((c) => c.unlocked && !c.completed);
    const title = next ? next.title : (done >= chapters.length && chapters.length ? t('花园记忆已全部唤醒') : t('花园物语'));
    const desc = next ? next.subtitle : t('与晚星和阿屿一起，在花开声中找回失落的记忆。');
    return `<div class="bt-story-card" data-ga="nav" data-target="story" style="background-image:url('./assets/cinematic/cine-s6-reunion.jpg')">
      <div class="bt-story-body">
        <div class="bt-story-eyebrow">${t('花园物语 · 主线剧情')}</div>
        <div class="bt-story-title">${esc(title)}</div>
        <div class="bt-story-desc">${esc(desc)}</div>
        <div class="bt-between">
          <span class="bt-badge bt-badge-gold">${t('进度 {0}/{1}', [done, chapters.length || 8])}${BT.core.letters?.unreadCount ? ` · ${t('新信')} ${BT.core.letters.unreadCount}` : ''}</span>
          <span class="bt-btn bt-btn-sm bt-btn-primary">${next ? t('继续故事') : t('阅读故事')}</span>
        </div>
      </div>
    </div>`;
  }

  function renderHomeTasksCard() {
    const td = BT.core.tasksToday;
    const list = (td?.daily?.tasks || []).slice().sort((a, b) => (b.canClaim ? 1 : 0) - (a.canClaim ? 1 : 0) || b.progress / b.target - a.progress / a.target).slice(0, 3);
    const act = td?.activity || { points: 0, maxPoints: 170 };
    const chests = act.chests || [];
    return `<div class="bt-card">
      <div class="bt-card-head" style="padding:13px 16px 10px">
        <h3 class="bt-card-title" style="font-size:15px">☀️ ${t('今日花事')}</h3>
        <button type="button" class="bt-btn bt-btn-xs bt-btn-ghost" data-ga="nav" data-target="tasks">${t('全部任务 ›')}</button>
      </div>
      <div style="padding:0 16px 14px">
        ${td ? `
          <div class="bt-between" style="font-size:11.5px;color:var(--bt-muted);margin-bottom:5px">
            <span>${t('今日活跃度')} ${act.points}/${act.maxPoints}</span>
            <span>${chests.filter((c) => c.claimed).length}/${chests.length} ${t('宝箱')}</span>
          </div>
          <div class="bt-progress gold"><i style="width:${Math.min(100, (act.points / Math.max(1, act.maxPoints)) * 100)}%"></i></div>
          ${list.map((q) => `
            <div class="bt-mini-task">
              <div class="bt-mini-task-top">
                <span class="bt-mini-task-title">${esc(q.title)}</span>
                ${q.canClaim ? `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="task-claim" data-key="${esc(q.key)}">${t('领取')}</button>`
                  : q.claimed ? `<span class="bt-badge">${t('已领取')}</span>`
                  : `<span class="bt-muted" style="font-size:11px">${q.progress}/${q.target}</span>`}
              </div>
              <div class="bt-progress ${q.completed ? 'gold' : ''}" style="height:5px"><i style="width:${Math.min(100, (q.progress / Math.max(1, q.target)) * 100)}%"></i></div>
            </div>`).join('')}
        ` : `<div class="bt-skeleton" style="height:120px"></div>`}
      </div>
    </div>`;
  }

  function renderHomeLabCard() {
    const jobs = view.breeding?.jobs || [];
    const active = jobs.filter((j) => j.state !== 'CLAIMED');
    const ready = active.filter((j) => new Date(j.finishesAt).getTime() <= BT.now());
    return `<div class="bt-breeding-card">
      <div class="bt-breeding-top">
        <img class="bt-breeding-thumb" src="./assets/ui/breeding-banner.jpg" alt="" />
        <div style="flex:1;min-width:0">
          <div style="font-family:var(--bt-serif);font-weight:700;font-size:15px;color:#dff3ff">${t('遗传培育室')}</div>
          <div class="bt-muted" style="font-size:12px;margin:4px 0 8px">
            ${active.length ? (ready.length ? t('{0} 份胚珠已成熟可领取', [ready.length]) : t('{0} 份胚珠正在培育中', [active.length])) : t('两朵花的相遇，会孕育怎样的新品种？')}
          </div>
          <div class="bt-row" style="gap:6px">
            <button type="button" class="bt-btn bt-btn-sm ${ready.length ? 'bt-btn-primary' : ''}" data-ga="nav" data-target="lab">${ready.length ? t('去领取种子') : t('进入实验室')}</button>
            ${BT.core.burst?.available ? `<button type="button" class="bt-btn bt-btn-sm bt-btn-ghost" data-ga="bloom-burst" title="${t('晨露唤醒：全园剩余生长时间推进 20%（最多 60 分钟）')}">🌅 ${t('晨露唤醒')}</button>` : ''}
          </div>
        </div>
      </div>
    </div>`;
  }

  // ---------- Garden Page ----------
  BT.pages.garden = function () {
    setTimeout(ensureStageScale, 0);
    const zone = BT.state.zone || 'main';
    BT.state.zone = zone;
    const worldInfo = sceneWorldInfo(view);
    const tier = worldInfo.tier;
    const weather = BT.core.world?.weather || view.garden?.weather || {};
    const timeOfDay = BT.core.world?.timeOfDay || view.garden?.world?.timeOfDay || {};
    const solar = BT.core.world?.solarTerm;
    const bg = sceneBackgroundUrl(zone, tier, isNight());
    const showGuest = window.BloomStoryGuards?.canShowGuestBanner?.() && view.account?.isGuest;

    const zonePlots = (view.garden?.plots || []).filter((p) => (p.zone || 'main') === zone);
    const readyAll = BT.readyFlowerCount();
    const s = BT.state;

    // Suggested initial tray for brand-new players with zero pots and zero jobs
    const hasAnyPotOrJob = (view.garden?.plots || []).some((p) => p.placedPotKey || p.job);

    const guestHtml = showGuest
      ? `<div class="bt-guest-card">
          <div style="display:flex;align-items:center;gap:14px;flex:1;min-width:240px">
            <img src="./assets/cinematic/cine-vesper.jpg" style="width:52px;height:52px;border-radius:50%;object-fit:cover;border:2px solid var(--bt-gold)" alt="" />
            <div>
              <div style="font-weight:700;color:var(--bt-gold-bright);font-size:14px">${t('成为正式花匠，永久留住这片花园')}</div>
              <div class="bt-muted" style="font-size:12px;margin-top:3px">${t('绑定邮箱立领 +300 金币 · +30 星辰 · 种子×3，永久保存进度，与 App 互通')}</div>
            </div>
          </div>
          <button type="button" class="bt-btn bt-btn-primary" data-ga="open-auth" data-tab="bind">🎁 ${t('领取注册礼')}</button>
        </div>`
      : '';

    return `
      ${guestHtml}
      <div class="bt-garden-layout">
        <div>
          <div class="bt-stage-card" data-guide-id="garden-stage-card">
            <div class="bt-stage ${isNight() ? 'is-night' : ''}" id="bt-stage" data-zone="${esc(zone)}" style="background-image:url('${bg}')">
              <div class="bt-stage-top">
                <div class="bt-zone-tabs">
                  ${SCENE_ZONES.map((z) => `<button type="button" class="bt-zone-tab ${zone === z ? 'active' : ''}" data-ga="switch-zone" data-zone="${z}">
                    <span class="bt-zone-icon">${SCENE_ZONE_ICONS[z] || ''}</span>${BT.t(SCENE_ZONE_TITLES[z])}
                  </button>`).join('')}
                </div>
                <div class="bt-stage-env">
                  <span class="bt-env-pill hide-sm">${t('第{0}阶外观 · {1}', [tier, t(sceneDisplayName(zone, tier))])}</span>
                  <button type="button" class="bt-env-pill gold" data-ga="open-weather-modal" title="${esc(weather.description || '')}">
                    ${timeOfDay.key === 'night' ? '🌙' : '⛅'} ${esc(weather.name || t('天气'))}${solar ? ` · ${esc(solar.name || '')}` : ''}
                  </button>
                </div>
              </div>

              <div id="bt-stage-plots" style="position:absolute;inset:0;pointer-events:none">
                <div style="position:absolute;inset:0;pointer-events:auto">
                  ${zonePlots.slice().sort((a, b) => plotNormalizedPosition(a).ny - plotNormalizedPosition(b).ny).map(renderPlotNode).join('')}
                </div>
              </div>
              <div id="bt-stage-decos" style="position:absolute;inset:0;pointer-events:none">
                <div style="position:absolute;inset:0;pointer-events:auto">${renderDecoNodes(zone)}</div>
              </div>
              ${!s.photoMode ? `<div class="bt-stage-toolrail">
                <button type="button" class="bt-tool-fab" data-ga="bt-batch-water" title="${esc(t('批量照料 · 一键浇水'))}"><span style="font-size:20px">💧</span><span class="bt-fab-mini-label">${t('批量浇水')}</span></button>
                <button type="button" class="bt-tool-fab wc-fab" id="bt-watering-can-btn" data-guide-id="watering-can-btn" title="${esc(t('把水壶拖到花盆上松手即可浇花'))}" style="touch-action:none"><img class="bt-wc-btn-img" src="./assets/ui/watering-can.png" alt="" draggable="false"/><span class="bt-fab-mini-label">${t('浇花')}</span></button>
              </div>` : ''}
              ${!s.photoMode ? `<button type="button" class="bt-bag-stage-btn" data-ga="open-backpack" data-bag-entry="stage" title="${esc(t('我的背包 · 快捷中心'))}" aria-label="${esc(t('背包'))}" data-testid="stage-backpack-btn"><img src="./assets/ui/backpack-bag.png" alt=""/></button>` : ''}
            </div>

            ${s.armedSeed ? `<div class="bt-plant-armed-bar" style="margin-top:12px">
              <span>${BT.avatar(s.armedSeed.flowerKey, { size: 30 })} <span>${t('手上拿着种子：')}<b style="color:var(--bt-gold-bright)">${esc(seedDescriptorLabel(s.armedSeed))}</b> · ${t('点击空盆或草坪即可种下')}</span></span>
              <button type="button" class="bt-btn bt-btn-xs bt-btn-ghost" data-ga="clear-armed-seed">${t('放下种子')}</button>
            </div>` : ''}

            <div class="bt-stage-dock">
              <div class="bt-dock-group">
                <button type="button" class="bt-dock-btn ${s.tray === 'pots' && !s.decorKey ? 'active' : ''}" data-ga="toggle-tray" data-tray="pots" data-guide-id="dock-pots">🪴 ${t('花盆架')}</button>
                <button type="button" class="bt-dock-btn ${s.tray === 'seeds' ? 'active' : ''}" data-ga="toggle-tray" data-tray="seeds" data-guide-id="dock-seeds">🌱 ${t('种子袋')}</button>
                <button type="button" class="bt-dock-btn ${s.tray === 'decor' ? 'active' : ''}" data-ga="toggle-tray" data-tray="decor" data-guide-id="dock-decor">🏮 ${t('装饰')}</button>
              </div>
              <div class="bt-dock-group">
                <button type="button" class="bt-dock-btn burst ${BT.core.burst?.available ? 'ready' : ''}" data-ga="bloom-burst" title="${t('晨露唤醒：全园剩余生长时间推进 20%（最多 60 分钟）')}">🌅 <span class="bt-dock-label-sm-hide">${BT.core.burst?.available ? t('晨露唤醒') : t('晨露已用')}</span></button>
                <button type="button" class="bt-dock-btn" data-ga="water-all">💧 <span class="bt-dock-label-sm-hide">${t('一键浇水')}</span></button>
                <button type="button" class="bt-dock-btn ${readyAll ? 'active' : ''}" data-ga="harvest-all" style="${readyAll ? 'border-color:var(--bt-gold);color:var(--bt-gold-bright)' : ''}">🧺 ${t('收获')}${readyAll ? ` (${readyAll})` : ''}</button>
              </div>
            </div>
            <div class="bt-tray-anchor-layer">${renderTray()}</div>
          </div>
          ${!hasAnyPotOrJob && !s.tray ? `
            <div class="bt-card bt-card-pad" style="margin-top:16px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;background:linear-gradient(90deg,rgba(232,199,120,.14),rgba(12,36,28,.8))">
              <div style="font-size:32px">🌱</div>
              <div style="flex:1;min-width:200px">
                <div style="font-family:var(--bt-serif);font-weight:700;color:var(--bt-gold-bright);font-size:16px">${t('种花第一步：先放一个花盆，再放进一颗种子')}</div>
                <div class="bt-muted" style="font-size:12.5px;margin-top:4px">${t('点下方按钮打开花盆架，把喜欢的花盆摆到草坪上，再挑选一颗种子放进盆里。')}</div>
                <div class="bt-muted" style="font-size:12px;margin-top:6px;color:#9fe0c0">${t('口渴减速50%但不会枯死，品质最低70')}</div>
              </div>
              <div class="bt-row" style="gap:8px">
                <button type="button" class="bt-btn bt-btn-primary" data-ga="toggle-tray" data-tray="pots">${t('① 挑选花盆')}</button>
                <button type="button" class="bt-btn" data-ga="toggle-tray" data-tray="seeds">${t('② 挑选种子')}</button>
              </div>
            </div>` : ''}
        </div>

        <aside class="bt-side-stack">
          ${renderSelectedPlotCard() || renderTodayOverviewCard()}
          ${renderStoryCard()}
          ${renderHomeTasksCard()}
          ${renderHomeLabCard()}
        </aside>
      </div>`;
  };

  // ---------- Modals ----------
  BT.modals.plotCare = (m) => {
    const plot = (view.garden?.plots || []).find((p) => Number(p.index) === Number(m.index));
    if (!plot) return '';
    return BT.modalShell(
      `${plot.job ? esc(BT.flowerTitle(plot.job.flowerKey, plot.job.flowerName)) : plot.placedPotKey ? esc(BT.potName(plot.placedPotKey)) : t('花园空位')}`,
      BT.renderPlotCare(plot, false),
      `<button type="button" class="bt-btn bt-btn-primary" data-ga="close-modal">${t('好的')}</button>`
    );
  };

  BT.modals.seedPicker = (m) => {
    const plot = (view.garden?.plots || []).find((p) => Number(p.index) === Number(m.plotIndex));
    if (!plot) return '';
    // 只展示背包中真实持有且未消耗的种子（同花种同品级合并显示库存数量）
    const groups = {};
    (view.breeding?.seeds || []).forEach((sd) => {
      if (sd.consumedAt || !sd.id) return;
      const gk = `${sd.speciesKey}|${sd.grade || ''}`;
      if (!groups[gk]) groups[gk] = { gk, seedId: sd.id, flowerKey: sd.speciesKey, name: sd.speciesName, grade: sd.grade || '', count: 0 };
      groups[gk].count++;
    });
    const list = Object.values(groups);
    const bodyHtml = list.length
      ? `<div class="bt-muted" style="margin-bottom:12px;font-size:12px">${t('仅显示背包里已有的种子，播种消耗 1 颗所选种子')}</div>
         <div class="bt-seed-grid">${list.map((g) => `
           <div class="bt-seed-chip" data-ga="plant-picked-seed" data-seed-id="${esc(g.seedId)}" data-species="${esc(g.flowerKey)}" data-grade="${esc(g.grade)}" data-index="${plot.index}" role="button" tabindex="0">
             <span class="bt-seed-avatar">${BT.avatar(g.flowerKey, { size: 34, rarity: flowerSpeciesRarity(g.flowerKey) })}</span>
             <span class="bt-seed-info">
               <span class="bt-seed-name">${esc(BT.flowerTitle(g.flowerKey, g.name))}</span>
               <span class="bt-seed-sub">${g.grade ? BT.gradeBadge(g.grade) : ''}<span>${t('库存')} ×${g.count}</span></span>
             </span>
           </div>`).join('')}</div>`
      : `<div class="bt-empty" style="padding:22px 16px">
           <div style="margin-bottom:12px">${t('背包里还没有花种，请先去种子铺购买种子。')}</div>
           <button type="button" class="bt-btn bt-btn-primary" data-ga="nav" data-target="shop">${t('去种子铺')}</button>
         </div>`;
    return BT.modalShell(t('给花盆选择一颗种子'), bodyHtml, `<button type="button" class="bt-btn" data-ga="close-modal">${t('取消')}</button>`);
  };

  BT.modals.harvest = (m) => {
    const h = m.data || {};
    const batch = m.batchCount && m.batchCount > 1;
    const stars = { COMMON: 1, UNCOMMON: 2, RARE: 3, LEGENDARY: 4 }[String(h.grade || 'COMMON').toUpperCase()] || 1;
    const artHtml = `<span style="width:100%;height:100%;display:flex;align-items:center;justify-content:center">${flowerSvg(h.flowerKey, { stage: 'bloom', grade: h.grade, traits: h.traits, rarity: h.grade })}</span>`;
    const body = `<div class="bt-harvest-stage">
      <div class="bt-harvest-rays"></div>
      <div class="bt-harvest-art">${artHtml}</div>
      <div style="position:relative;font-family:var(--bt-serif);font-size:24px;font-weight:700;color:var(--bt-gold-bright)">${esc(BT.flowerTitle(h.flowerKey, h.flowerName))}</div>
      <div class="bt-row" style="justify-content:center;gap:6px;margin-top:8px">
        ${BT.gradeBadge(h.grade)}
        <span class="bt-badge bt-badge-gold">${'★'.repeat(stars)}</span>
        <span class="bt-badge">${t('品质 {0}', [Math.round(Number(h.quality || 0))])}</span>
      </div>
    </div>
    <div class="bt-card bt-card-pad" style="margin-top:16px;background:rgba(232,199,120,.08);padding:14px 18px">
      <div class="bt-between" style="margin-bottom:6px"><span class="bt-muted">${batch ? t('共收获 {0} 朵花', [m.batchCount]) : t('收获奖励')}</span><span class="bt-badge bt-badge-gold">XP +${h.xpGained || 0}</span></div>
      <div style="font-size:18px;font-weight:800;color:var(--bt-gold-bright);margin-bottom:6px">${BT.curSymbol('coins')} +${BT.num(batch ? m.batchCoins : h.coins)} ${t('金币')}</div>
      ${(h.gradeReasons || []).slice(0, 2).map((r) => `<div class="bt-muted" style="font-size:12px">• ${esc(r)}</div>`).join('')}
      ${h.levelUp ? `<div class="bt-badge bt-badge-jade" style="margin-top:8px">🎉 ${t('等级提升！Lv.{0}', [h.level?.level || ''])}</div>` : ''}
    </div>`;
    const foot = `<button type="button" class="bt-btn bt-btn-lg bt-btn-primary" data-ga="harvest-again" data-index="${m.plotIndex || 0}">🌱 ${t('再种一盆')}</button>
      <button type="button" class="bt-btn bt-btn-lg" data-ga="close-modal">${t('收下花朵')}</button>`;
    return BT.modalShell(batch ? t('丰收时刻！') : t('花开收获！'), body, foot);
  };

  BT.modals.unlockPot = (m) => {
    const p = BT.potEntry(m.potKey);
    const item = BT.shopItem(p.key);
    const price = item ? item.price : p.price;
    const cur = item ? item.currency : p.currency;
    const curLabel = cur === 'stardust' ? t('星辰') : t('金币');
    const bal = cur === 'stardust' ? view.wallet?.stardust : view.wallet?.coins;
    const body = `<div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap">
      <div style="width:110px;height:120px;background:radial-gradient(circle,rgba(232,199,120,.2),transparent 70%);display:grid;place-items:center"><img src="${BT.potImg(p.key)}" style="max-height:110px;max-width:100%" alt="" /></div>
      <div style="flex:1;min-width:180px">
        <div style="font-family:var(--bt-serif);font-size:19px;font-weight:700;color:var(--bt-gold-bright)">${esc(BT.potName(p.key))}</div>
        <p class="bt-muted" style="font-size:13px;margin:6px 0 10px">${esc(BT.potDesc(p.key))}</p>
        <div style="font-weight:700;font-size:15px">${cur === 'stardust' ? '✦' : BT.curSymbol('coins')} ${esc(price)} ${curLabel} <span class="bt-muted" style="font-weight:400;font-size:12px">（${t('余额')} ${esc(bal)}）</span></div>
      </div>
    </div>`;
    return BT.modalShell(t('解锁永久花盆样式'), body, `<button type="button" class="bt-btn" data-ga="close-modal">${t('再想想')}</button><button type="button" class="bt-btn bt-btn-primary" data-ga="buy-pot-direct" data-pot-key="${p.key}">${t('立即解锁')}</button>`);
  };

  BT.modals.burstResult = (m) => {
    const body = `<div style="text-align:center;padding:10px 0">
      <div style="font-size:58px;margin-bottom:8px">🌅💧</div>
      <h4 style="font-family:var(--bt-serif);font-size:24px;color:var(--bt-gold-bright);margin:0 0 10px">${t('晨露唤醒，全园加速生长！')}</h4>
      <p class="bt-muted" style="font-size:14px;line-height:1.7">${t('已唤醒 {0} 株生长中的花：剩余生长时间推进 20%（最多 60 分钟）', [m.count])}</p>
      <p class="bt-muted" style="font-size:12px">${t('每天可使用 1 次 · 晨露唤醒不会立即秒熟')}</p>
    </div>`;
    return BT.modalShell(t('每日惊喜 · 晨露唤醒'), body, `<button type="button" class="bt-btn bt-btn-lg bt-btn-primary" data-ga="close-modal">${t('知道了')}</button>`);
  };

  BT.modals.decorInfo = (m) => {
    const d = (view.garden?.decorations || []).find((x) => Number(x.slot) === Number(m.slot) && (x.zone || 'main') === (m.zone || 'main'));
    if (!d) return '';
    return BT.modalShell(d.name || t('花园摆件'), `<div style="text-align:center"><div style="height:150px;margin:0 auto 12px;width:150px">${decorationSvg(d.decorationKey)}</div><p class="bt-muted">${esc(d.name || '')}</p></div>`,
      `<button type="button" class="bt-btn" data-ga="move-decor-mode" data-slot="${d.slot}" data-zone="${esc(d.zone || 'main')}">${t('更换摆件')}</button>
       <button type="button" class="bt-btn bt-btn-primary" data-ga="remove-decor" data-slot="${d.slot}" data-zone="${esc(d.zone || 'main')}">${t('收起摆件')}</button>`);
  };

  // ---------- Garden Actions ----------
  BT.actions['switch-zone'] = (el) => BT.switchZone(el.dataset.zone);
  function scrollTrayIntoView() {
    setTimeout(() => {
      const tray = document.querySelector('.bt-tray');
      if (tray) tray.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  }
  BT.actions['toggle-tray'] = (el) => {
    const tr = el.dataset.tray;
    BT.state.tray = BT.state.tray === tr ? null : tr;
    if (BT.state.tray === 'decor') BT.state.armedSeed = null;
    if (BT.state.tray !== 'decor') BT.state.decorKey = null;
    BT.renderContent();

    if (window.BTGuide) BTGuide.notify('tray:' + BT.state.tray);
  };
  BT.actions['open-tray'] = (el) => {
    BT.state.tray = el.dataset.tray || 'pots';
    if (BT.state.tray !== 'decor') BT.state.decorKey = null;
    BT.renderContent();

  };
  BT.actions['close-tray'] = () => { BT.state.tray = null; BT.state.decorKey = null; BT.renderContent(); };
  BT.actions['select-pot-card'] = (el) => {
    const key = el.dataset.potKey;
    if (!BT.potUnlocked(key)) {
      BT.openModal({ type: 'unlockPot', potKey: key });
      return;
    }
    BT.state.selectedPotKey = BT.potEntry(key).key;
    BT.state.decorKey = null;
    BT.renderContent();
    toast(t('已选中花盆「{0}」，点击草坪空位摆放吧', [BT.potName(key)]));
  };
  BT.actions['buy-pot-direct'] = async (el) => {
    const key = el.dataset.potKey;
    await BT.act(() => apiAdapter.buy(key, 1), t('花盆已永久解锁！去草坪摆盆吧'));
  };
  BT.actions['switch-seed-tab'] = (el) => { BT.state.seedBagTab = el.dataset.tab; BT.renderContent(); };
  BT.actions['pick-seed-chip'] = (el) => {
    const groupKey = el.dataset.groupKey || '';
    // Choose first unconsumed seedId of this group from live view
    const seeds = (view.breeding?.seeds || []).filter((x) => !x.consumedAt);
    const candidate = el.dataset.seedId ? (seeds.find((s) => s.id === el.dataset.seedId) || seeds.find((s) => `${s.speciesKey}|${s.grade || ''}` === groupKey)) : null;
    const cur = BT.state.armedSeed;
    const same = cur && cur.kind === 'bag' && cur.seedId === (candidate ? candidate.id : el.dataset.seedId);
    BT.state.armedSeed = same ? null : { kind: 'bag', seedId: candidate ? candidate.id : el.dataset.seedId, flowerKey: el.dataset.species, grade: el.dataset.grade || null, groupKey };
    BT.state.decorKey = null;
    BT.renderContent();
    if (BT.state.armedSeed && window.BTGuide) BTGuide.notify('seedSelected');
  };
  BT.actions['pick-species-chip'] = (el) => {
    const key = el.dataset.species;
    const cur = BT.state.armedSeed;
    const same = cur && cur.kind === 'species' && cur.flowerKey === key;
    BT.state.armedSeed = same ? null : { kind: 'species', flowerKey: key, grade: null };
    BT.state.decorKey = null;
    BT.renderContent();
    if (BT.state.armedSeed && window.BTGuide) BTGuide.notify('seedSelected');
  };
  BT.actions['clear-armed-seed'] = () => { BT.state.armedSeed = null; BT.renderContent(); };
  BT.actions['clear-plot-selection'] = () => { BT.state.selectedPlotIndex = null; window.selectedPlotIndex = null; BT.renderContent(); };
  BT.actions['open-plot-modal'] = (el) => BT.openModal({ type: 'plotCare', index: Number(el.dataset.index) });
  BT.actions['plant-direct-seed'] = (el) => BT.plantSeedIntoPlot(Number(el.dataset.index), { seedId: el.dataset.seedId, flowerKey: el.dataset.species, grade: el.dataset.grade || null, kind: 'bag' });
  BT.actions['plant-direct-species'] = (el) => BT.plantSeedIntoPlot(Number(el.dataset.index), { flowerKey: el.dataset.species, kind: 'species' });
  BT.actions['plant-picked-seed'] = (el) => BT.plantSeedIntoPlot(Number(el.dataset.index), { seedId: el.dataset.seedId, flowerKey: el.dataset.species, grade: el.dataset.grade || null, kind: 'bag' });
  BT.actions['plant-picked-species'] = (el) => BT.plantSeedIntoPlot(Number(el.dataset.index), { flowerKey: el.dataset.species, kind: 'species' });
  BT.actions['return-pot'] = async (el) => {
    await BT.act(() => BT.api('POST', `/garden/plots/${Number(el.dataset.index)}/return-pot`, {}), t('花盆已收回花架（样式永久保留）'));
  };
  BT.actions['care'] = async (el) => {
    await BT.carePlot(Number(el.dataset.index), el.dataset.kind, el.dataset.itemKey);
    if (BT.modal && BT.modal.type === 'plotCare') BT.renderModals();
  };
  BT.actions['harvest-all'] = () => BT.harvestAll();
  BT.actions['water-all'] = () => BT.waterAll();
  BT.actions['bloom-burst'] = () => BT.bloomBurst();
  BT.actions['harvest-again'] = async (el) => {
    const idx = Number(el.dataset.index || 0);
    BT.closeModal();
    const pot = BT.potEntry(BT.state.selectedPotKey);
    BT.state.tray = 'seeds';
    BT.state.seedBagTab = 'seeds';
    await BT.act(() => BT.api('POST', `/garden/plots/${idx}/place-pot`, { potKey: pot.key }), t('花盆已摆好，挑一颗种子种下吧'), {
      after: async () => { BT.state.selectedPlotIndex = idx; window.selectedPlotIndex = idx; }
    });
  };
  BT.actions['open-weather-modal'] = () => {
    const w = BT.core.world?.weather || {};
    const time = BT.core.world?.timeOfDay || {};
    const ecol = BT.core.world?.ecology || {};
    BT.openModal({
      type: 'simpleHtml',
      title: `${w.name || t('天气')} · ${time.name || ''}`,
      html: `<p class="bt-muted">${esc(w.description || '')}</p>
        <div class="bt-tag-list">${(w.effects || []).map((x) => `<span class="bt-badge bt-badge-jade">${esc(x)}</span>`).join('')}</div>
        <div style="margin-top:16px" class="bt-muted">${t('时段加成')}：${esc(time.description || '')} (${Number(time.growthPct || 0) >= 0 ? '+' : ''}${time.growthPct || 0}%)</div>
        ${solarLine()}
      `,
    });
  };
  function solarLine() {
    const s = BT.core.world?.solarTerm;
    if (!s) return '';
    return `<div style="margin-top:8px" class="bt-muted">${t('节气')}：${esc(s.name || '')} · ${esc(s.description || '')}</div>`;
  }
  BT.modals.simpleHtml = (m) => BT.modalShell(m.title || '', m.html || '', `<button type="button" class="bt-btn bt-btn-primary" data-ga="close-modal">${t('知道了')}</button>`);

  BT.actions['select-decor-card'] = (el) => {
    const key = el.dataset.decorKey;
    if (el.dataset.owned !== '1') {
      BT.state.shopFilter = 'DECORATION';
      BT.go('shop');
      return;
    }
    BT.state.decorKey = BT.state.decorKey === key ? null : key;
    BT.state.armedSeed = null;
    BT.renderContent();
    if (BT.state.decorKey) toast(t('已选中摆件，点击草坪即可放置'));
  };
  BT.actions['move-decor-mode'] = (el) => {
    BT.closeModal();
    BT.state.tray = 'decor';
    BT.renderContent();
  };
  BT.actions['remove-decor'] = async (el) => {
    await BT.act(() => apiAdapter.removeDecoration(Number(el.dataset.slot), el.dataset.zone), t('摆件已收回'));
  };

  // Shop deep-link filter support
  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest && ev.target.closest('[data-shop-filter]');
    if (btn) BT.state.shopFilter = btn.dataset.shopFilter;
  }, true);

  // ---------- Stage click, drag & drop, pointer pot moving ----------
  document.addEventListener('click', (ev) => {
    if (activeTab !== 'garden' && activeTab !== undefined) {
      // Only handle stage interactions when our stage is actually in the DOM
    }
    const stage = document.getElementById('bt-stage');
    if (!stage || !view || !stage.contains(ev.target)) return;
    // Ignore clicks that were part of a drag or happened right after drop
    if (Date.now() < (BT._suppressStageClickUntil || 0)) return;
    if (ev.target.closest('[data-ga]')) return;

    const decoNode = ev.target.closest('.bt-deco-node');
    if (decoNode) {
      ev.stopPropagation();
      BT.openModal({ type: 'decorInfo', slot: Number(decoNode.dataset.decoIdx), zone: decoNode.dataset.decoZone });
      return;
    }

    const plotNode = ev.target.closest('.bt-plot-node');
    const zone = BT.state.zone;

    if (plotNode) {
      const idx = Number(plotNode.dataset.plotIdx);
      const plot = (view.garden?.plots || []).find((p) => Number(p.index) === idx);
      if (!plot) return;
      if (plot.unlocked === false) {
        const req = BT.plotRequiredLevel ? BT.plotRequiredLevel(plot.index) : 1;
        toast(t('该地块尚未开垦，需 Lv{0} 解锁（完成任务、签到与收获可升级）', [req]), true);
        return;
      }
      if (BT.state.decorKey) {
        toast(t('请先把摆件放在草坪空位，或点取消摆件'), true);
        return;
      }
      if (plot.job) {
        const info = jobInfo(plot);
        if (info.dead) { BT.carePlot(idx, 'clear'); return; }
        if (info.ready) { BT.harvestPlot(idx); return; }
        if (job_pest(plot)) { BT.carePlot(idx, 'pest'); return; }
        // Growing flower clicked -> select & open care on mobile, or water quick on desktop? Select + open care modal on small screens
        BT.selectPlotAndMaybeOpen(idx);
        return;
      }
      // No job
      if (!plot.placedPotKey) {
        // Bare lawn slot marker: place pot (or plant seed directly which auto-places pot)
        const pos = plotNormalizedPosition(plot);
        handleLawnAction(pos.nx, pos.ny, zone);
        return;
      }
      if (BT.state.armedSeed) {
        BT.plantSeedIntoPlot(idx, BT.state.armedSeed);
        return;
      }
      BT.state.selectedPlotIndex = idx;
      window.selectedPlotIndex = idx;
      BT.openModal({ type: 'seedPicker', plotIndex: idx });
      return;
    }

    // Clicked bare lawn
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    const leftPct = ((ev.clientX - rect.left) / rect.width) * 100;
    const topPct = ((ev.clientY - rect.top) / rect.height) * 100;
    const norm = lawnNormalizedFromPoint(zone, leftPct, topPct) || lawnNormalizedFromPointClamped(zone, leftPct, topPct);
    handleLawnAction(norm.nx, norm.ny, zone);
  });

  function job_pest(plot) { return !!(plot.job && plot.job.pestType); }

  BT.selectPlotAndMaybeOpen = function (idx) {
    BT.state.selectedPlotIndex = idx;
    window.selectedPlotIndex = idx;
    BT.renderContent();
    if (window.innerWidth <= 860) {
      const plot = (view.garden?.plots || []).find((p) => Number(p.index) === Number(idx));
      if (plot && plot.placedPotKey && !plot.job) {
        BT.openModal({ type: 'seedPicker', plotIndex: idx });
      } else {
        BT.openModal({ type: 'plotCare', index: idx });
      }
    } else if (window.BTGuide) {
      BTGuide.notify('plotSelected');
    }
  };

  async function handleLawnAction(nx, ny, zone) {
    if (BT.state.decorKey) {
      const maxSlots = Number(view.garden?.decorationSlots || 3);
      const zoneDecos = (view.garden?.decorations || []).filter((d) => (d.zone || 'main') === zone);
      let slot = 0;
      for (let i = 0; i < maxSlots; i++) {
        if (!zoneDecos.some((d) => Number(d.slot) === i)) { slot = i; break; }
        if (i === maxSlots - 1 && zoneDecos.length >= maxSlots) slot = i;
      }
      const key = BT.state.decorKey;
      await BT.act(() => apiAdapter.placeDecoration(slot, key, zone, nx, ny), t('摆件已放进花园'));
      return;
    }
    if (BT.state.armedSeed) {
      const seed = BT.state.armedSeed;
      const diamond = isDiamondSeed(seed);
      // Find a free plot in zone; for non-diamond seed, prefer existing empty pot first, else place pot at drop point then plant
      const plots = (view.garden?.plots || []).filter((p) => (p.zone || 'main') === zone);
      const emptyPot = plots.find((p) => !p.job && p.placedPotKey && !(diamond));
      if (emptyPot) {
        await BT.plantSeedIntoPlot(emptyPot.index, seed);
        return;
      }
      const free = plots.filter((p) => !p.job && !p.placedPotKey && p.unlocked);
      if (!free.length) {
        toast(t('草坪上已经没有空位了，先收获或收回空花盆吧'), true);
        return;
      }
      if (diamond) {
        await BT.plantSeedIntoPlot(free[0].index, seed);
        return;
      }
      const pot = BT.potEntry(BT.state.selectedPotKey).key;
      const ok = await BT.act(() => BT.api('POST', `/garden/plots/${free[0].index}/place-pot`, { potKey: pot, posX: nx, posY: ny }), null);
      if (ok) await BT.plantSeedIntoPlot(free[0].index, seed);
      return;
    }
    await BT.placePotAt(nx, ny, BT.state.selectedPotKey);
  }

  // HTML5 Drag & Drop (desktop & precision dragging)
  document.addEventListener('dragstart', (ev) => {
    const potEl = ev.target.closest && ev.target.closest('[data-drag-pot]');
    const seedEl = ev.target.closest && ev.target.closest('[data-drag-seed]');
    if (potEl) {
      BT._dragPotKey = potEl.dataset.dragPot;
      BT._dragSeed = null;
      try {
        ev.dataTransfer.setData('text/plain', 'pot:' + potEl.dataset.dragPot);
        ev.dataTransfer.effectAllowed = 'copy';
      } catch (e) {}
    } else if (seedEl) {
      BT._dragPotKey = null;
      let seed;
      if (seedEl.dataset.seedKind === 'species') seed = { kind: 'species', flowerKey: seedEl.dataset.species, grade: null };
      else seed = { kind: 'bag', seedId: seedEl.dataset.seedId, flowerKey: seedEl.dataset.species, grade: seedEl.dataset.grade || null, groupKey: seedEl.dataset.groupKey };
      BT._dragSeed = seed;
      try {
        ev.dataTransfer.setData('text/plain', 'seed:' + JSON.stringify(seed));
        ev.dataTransfer.effectAllowed = 'copyMove';
      } catch (e) {}
    }
  });

  document.addEventListener('dragend', () => {
    BT._dragSeed = null;
    BT._dragPotKey = null;
    document.querySelectorAll('.bt-drag-over').forEach((n) => n.classList.remove('bt-drag-over'));
  });

  document.addEventListener('dragover', (ev) => {
    if (!BT._dragSeed && !BT._dragPotKey) return;
    const stage = ev.target.closest && ev.target.closest('#bt-stage');
    if (!stage) return;
    ev.preventDefault();
    ev.dataTransfer.dropEffect = BT._dragSeed ? 'copyMove' : 'copy';
    document.querySelectorAll('.bt-plot-node.bt-drag-over').forEach((n) => n.classList.remove('bt-drag-over'));
    const plotNode = ev.target.closest('.bt-plot-node');
    if (plotNode) plotNode.classList.add('bt-drag-over');
  });

  document.addEventListener('drop', async (ev) => {
    const stage = ev.target.closest && ev.target.closest('#bt-stage');
    if (!stage) return;
    ev.preventDefault();
    BT._suppressStageClickUntil = Date.now() + 400;
    document.querySelectorAll('.bt-plot-node.bt-drag-over').forEach((n) => n.classList.remove('bt-drag-over'));
    const rect = stage.getBoundingClientRect();
    const zone = BT.state.zone;
    const norm = lawnNormalizedFromPointClamped(zone, ((ev.clientX - rect.left) / rect.width) * 100, ((ev.clientY - rect.top) / rect.height) * 100);
    const plotNode = ev.target.closest('.bt-plot-node');
    const seed = BT._dragSeed;
    const potKey = BT._dragPotKey;
    BT._dragSeed = null;
    BT._dragPotKey = null;

    if (seed) {
      if (plotNode) {
        await BT.plantSeedIntoPlot(Number(plotNode.dataset.plotIdx), seed);
      } else {
        await handleLawnSeedDrop(norm.nx, norm.ny, seed);
      }
      return;
    }
    if (potKey) {
      if (!BT.potUnlocked(potKey)) {
        BT.openModal({ type: 'unlockPot', potKey });
        return;
      }
      if (plotNode) {
        // Dropping a different pot style onto an empty pot swaps style? Server doesn't support change-pot directly; return then place
        const idx = Number(plotNode.dataset.plotIdx);
        const p = (view.garden?.plots || []).find((x) => Number(x.index) === idx);
        if (p && !p.job && p.placedPotKey) {
          await BT.act(async () => {
            await BT.api('POST', `/garden/plots/${idx}/return-pot`, {});
            await BT.api('POST', `/garden/plots/${idx}/place-pot`, { potKey, posX: norm.nx, posY: norm.ny });
          }, t('已更换花盆样式'));
          BT.state.selectedPotKey = potKey;
          BT.state.selectedPlotIndex = idx;
          renderContent();
          return;
        }
      }
      BT.state.selectedPotKey = potKey;
      await BT.placePotAt(norm.nx, norm.ny, potKey);
    }
  });

  async function handleLawnSeedDrop(nx, ny, seed) {
    const plots = (view.garden?.plots || []).filter((p) => (p.zone || BT.state.zone) === BT.state.zone);
    const diamond = isDiamondSeed(seed);
    const emptyPot = !diamond ? plots.find((p) => !p.job && p.placedPotKey) : null;
    if (emptyPot) { await BT.plantSeedIntoPlot(emptyPot.index, seed); return; }
    const free = plots.find((p) => !p.job && !p.placedPotKey);
    if (!free) { toast(t('草坪花盆位已满，请先收获或收回空盆'), true); return; }
    if (diamond) { await BT.plantSeedIntoPlot(free.index, seed); return; }
    const pot = BT.potEntry(BT.state.selectedPotKey).key;
    const ok = await BT.act(() => BT.api('POST', `/garden/plots/${free.index}/place-pot`, { potKey: pot, posX: nx, posY: ny }), null);
    if (ok) await BT.plantSeedIntoPlot(free.index, seed);
  }

  // Pointer-based repositioning: press & drag immediately (zero hold delay) for pots AND decorations; click still works
  (function setupPotPointerMove() {
    let st = null;
    document.addEventListener('pointerdown', (ev) => {
      if (ev.button !== undefined && ev.button !== 0) return;
      if (ev.target.closest && ev.target.closest('button[data-ga], [data-ga="close-modal"]')) return;
      const targetEl = ev.target;
      const potNode = targetEl.closest && targetEl.closest('.bt-plot-node');
      const decoNode = !potNode && targetEl.closest ? targetEl.closest('.bt-deco-node') : null;
      const node = potNode || decoNode;
      if (!node) return;
      if (potNode) {
        if (potNode.classList.contains('bt-bare-slot')) return;
        const idx = Number(potNode.dataset.plotIdx);
        const plot = (view && view.garden?.plots || []).find((p) => Number(p.index) === idx);
        if (!plot || (!plot.placedPotKey && !plot.job)) return;
        if (targetEl.closest('.bt-plot-badge.ready')) return;
      } else if (decoNode) {
        // 正在选中摆件往草坪放置时，点击草坪用于放置新摆件，不拖旧摆件
        if (BT.state.decorKey) return;
      }
      const stage = document.getElementById('bt-stage');
      if (!stage) return;
      const baseLeft = parseFloat(node.style.left) || 50;
      const baseTop = parseFloat(node.style.top) || 55;
      st = {
        kind: potNode ? 'pot' : 'deco',
        idx: potNode ? Number(potNode.dataset.plotIdx) : null,
        slot: decoNode ? Number(decoNode.dataset.decoIdx) : null,
        decoKey: decoNode ? decoNode.dataset.decoKey : null,
        zone: decoNode ? (decoNode.dataset.decoZone || BT.state.zone) : BT.state.zone,
        node, stage, sx: ev.clientX, sy: ev.clientY, pid: ev.pointerId,
        dragging: false, touch: ev.pointerType === 'touch', moved: false,
        baseLeft, baseTop, lastLeft: baseLeft, lastTop: baseTop,
      };
      node.classList.add('bt-item-pressing');
    }, true);

    function beginDrag() {
      if (!st || st.dragging) return;
      st.dragging = true;
      try { st.node.setPointerCapture(st.pid); } catch (e) {}
      st.node.classList.remove('bt-item-pressing');
      st.node.classList.add(st.kind === 'pot' ? 'bt-plot-dragging' : 'bt-deco-dragging');
      if (st.touch && navigator.vibrate) { try { navigator.vibrate(10); } catch (e) {} }
    }

    document.addEventListener('pointermove', (ev) => {
      if (!st || ev.pointerId !== st.pid) return;
      const dist = Math.hypot(ev.clientX - st.sx, ev.clientY - st.sy);
      if (!st.dragging) {
        // 按住移动超过 5px 立即开始拖动，无任何长按等待
        if (dist < 5) return;
        beginDrag();
      }
      if (st && st.dragging) {
        const rect = st.stage.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const dx = ev.clientX - st.sx;
        const dy = ev.clientY - st.sy;
        const minTop = st.kind === 'deco' ? 28 : 32;
        const leftPct = Math.max(12, Math.min(90, st.baseLeft + (dx / rect.width) * 100));
        const topPct = Math.max(minTop, Math.min(90, st.baseTop + (dy / rect.height) * 100));
        st.node.style.left = `${leftPct}%`;
        st.node.style.top = `${topPct}%`;
        st.lastLeft = leftPct;
        st.lastTop = topPct;
        st.moved = true;
        ev.preventDefault();
      }
    }, true);

    const finish = async (ev, cancelled) => {
      if (!st || ev.pointerId !== st.pid) return;
      const state = st;
      st = null;
      try { state.node.releasePointerCapture(state.pid); } catch (e) {}
      state.node.classList.remove('bt-item-pressing');
      state.node.classList.remove('bt-plot-dragging', 'bt-deco-dragging');
      if (!state.dragging) return;
      BT._suppressStageClickUntil = Date.now() + 450;
      if (cancelled || !state.moved) {
        BT.renderContent();
        return;
      }
      const norm = lawnNormalizedFromPointClamped(state.zone || BT.state.zone, state.lastLeft, state.lastTop);
      const nx = Math.round(norm.nx * 1000) / 1000;
      const ny = Math.round(norm.ny * 1000) / 1000;
      const ok = state.kind === 'pot'
        ? await BT.act(() => apiAdapter.movePlot(state.idx, nx, ny), t('花盆位置已调整'), { skipExtras: true })
        : await BT.act(() => apiAdapter.placeDecoration(state.slot, state.decoKey, state.zone || BT.state.zone, nx, ny), t('摆件位置已调整'), { skipExtras: true });
      if (!ok) BT.renderContent();
    };
    document.addEventListener('pointerup', (ev) => finish(ev, false), true);
    document.addEventListener('pointercancel', (ev) => finish(ev, true), true);
  })();

  // Extra CSS injected for bare slot markers & drag-over halo
  const style = document.createElement('style');
  style.textContent = `
    .bt-plot-node .bt-plant-anchor .flower-figure { position: relative; width: 100% !important; height: 100% !important; } .bt-plot-badge.empty.armed { background: rgba(232,199,120,.95); color:#1c1607; border-color:#fff1b8; box-shadow:0 0 18px rgba(232,199,120,.55); }
    .bt-plot-node .bt-plant-anchor .flower-figure > img, .bt-plot-node .bt-plant-anchor .flower-figure > svg { width: 100% !important; height: 100% !important; object-fit: contain; position: absolute; inset: 0; }
    .bt-node-caption { font-size: 10px; font-weight: 600; color: rgba(238,248,239,.88); background: rgba(6,20,14,.58); padding: 2px 8px; border-radius: 99px; border: 1px solid rgba(255,255,255,.12); pointer-events: none; top: 4px !important; }
    .bt-bare-slot { width: 0; height: 0; }
    .bt-bare-marker { position: absolute; left: 0; bottom: -12px; transform: translateX(-50%); width: 42px; height: 20px; border-radius: 50%; border: 1.5px dashed rgba(247,227,172,.48); background: rgba(8,28,19,.26); display: grid; place-items: center; transition: all .2s ease; }
    .bt-bare-plus { font-size: 13px; font-weight: 700; color: rgba(247,227,172,.78); margin-top: -1px; }
    .bt-bare-label { position: absolute; left: 0; top: 8px; transform: translateX(-50%); white-space: nowrap; font-size: 10px; font-weight: 600; color: rgba(244,235,205,.92); background: rgba(7,24,17,.78); padding: 2px 8px; border-radius: 99px; border: 1px solid rgba(232,199,120,.22); pointer-events: none; }
    .bt-bare-slot:hover .bt-bare-marker { border-color: var(--bt-gold); background: rgba(232,199,120,.22); box-shadow: 0 0 16px rgba(232,199,120,.35); }
    .bt-plot-node.bt-drag-over .bt-pot-back,
    .bt-plot-node.bt-drop-hover .bt-pot-back,
    .bt-plot-node.bt-drop-hover .bt-pot-front {
      filter: brightness(1.16) drop-shadow(0 0 10px rgba(255,220,110,.95)) drop-shadow(0 0 24px rgba(255,196,70,.72)) !important;
    }
    .bt-stage.bt-watering-mode .bt-plot-node.bt-drop-hover .bt-pot-back,
    .bt-stage.bt-watering-mode .bt-plot-node.bt-drop-hover .bt-pot-front {
      filter: brightness(1.18) drop-shadow(0 0 10px rgba(120,236,255,.98)) drop-shadow(0 0 26px rgba(70,205,255,.78)) !important;
    }
    .bt-plot-node.bt-drag-over .bt-bare-marker { border-color: var(--bt-mint); background: rgba(63,191,127,.35); }
    .bt-item-pressing .bt-pot-back, .bt-item-pressing .bt-pot-front, .bt-item-pressing .deco-svg, .bt-item-pressing > svg { filter: brightness(1.08); }
    .bt-deco-node { touch-action: none; cursor: grab; }
    .bt-deco-node.bt-deco-dragging { z-index: 320 !important; cursor: grabbing !important; }
    .bt-deco-node.bt-deco-dragging .deco-svg, .bt-deco-node.bt-deco-dragging > svg { filter: drop-shadow(0 16px 18px rgba(0,0,0,.5)) brightness(1.12); }
  `;
  document.head.appendChild(style);

  // ---------- 屏幕坐标 & 浇水壶几何（与 iOS 一致） ----------
  BT.plotScreenPoint = function (index) {
    const stage = document.getElementById('bt-stage');
    if (!stage) return null;
    const plot = (view.garden?.plots || []).find((p) => Number(p.index) === Number(index) && (p.zone || 'main') === (BT.state.zone || 'main'))
      || (view.garden?.plots || []).find((p) => Number(p.index) === Number(index));
    if (!plot) return null;
    const pos = plotNormalizedPosition(plot);
    const pt = lawnPointPercent(plot.zone || BT.state.zone || 'main', pos.nx, pos.ny);
    const r = stage.getBoundingClientRect();
    const u = Math.max(0.8, Math.min(1.6, r.width / 390));
    return { x: r.left + (pt.left / 100) * r.width, y: r.top + (pt.top / 100) * r.height - 30 * u, baseY: r.top + (pt.top / 100) * r.height };
  };

  BT.lawnScreenPoint = function (nx, ny) {
    const stage = document.getElementById('bt-stage');
    if (!stage) return null;
    const pt = lawnPointPercent(BT.state.zone || 'main', nx, ny);
    const r = stage.getBoundingClientRect();
    return { x: r.left + (pt.left / 100) * r.width, y: r.top + (pt.top / 100) * r.height };
  };


  function spawnWaterBurst(pt, activated) {
    if (!pt) return;
    const el = document.createElement('div');
    el.className = 'bt-wc-burst';
    el.style.left = pt.x + 'px';
    el.style.top = (pt.y - 4) + 'px';
    const glyphs = ['✨', '💧', '✦', '🌱', '✨', '💧', '✦', '💧', '🌱', '✨', '✦', '💧'];
    const sparks = glyphs.map((g, i) => {
      const ang = (i / glyphs.length) * Math.PI * 2 - Math.PI / 2;
      const dist = i % 2 === 0 ? 74 : 52;
      const tx = Math.round(Math.cos(ang) * dist);
      const ty = Math.round(Math.sin(ang) * dist * 0.86);
      return `<i class="bt-wc-spark-p" style="--tx:${tx}px;--ty:${ty}px;--rot:${(i - 5) * 24}deg">${g}</i>`;
    }).join('');
    el.innerHTML = `
      <div class="bt-wc-burst-glow"></div>
      <div class="bt-wc-burst-ring r1"></div>
      <div class="bt-wc-burst-ring r2"></div>
      <div class="bt-wc-burst-ring r3"></div>
      <div class="bt-wc-sparks-burst">${sparks}</div>
      <div class="bt-wc-burst-pill">${activated ? t('✨ 发芽啦！开始生长') : t('✨ 浇水成功！')}</div>`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  }
  BT.spawnWaterBurst = spawnWaterBurst;

  function playWaterSfx() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (typeof audioCtx === 'undefined' || !audioCtx) window.audioCtx = new Ctx();
      const ctx = window.audioCtx || audioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.value = 0.42;
      master.connect(ctx.destination);

      // 1) 柔和水流声（低通滤波噪声 + 轻微起伏）
      const len = Math.floor(ctx.sampleRate * 1.3);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        lp += 0.12 * ((Math.random() * 2 - 1) - lp);
        d[i] = lp * (0.85 + 0.15 * Math.sin(i / ctx.sampleRate * 110));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1150;
      const wGain = ctx.createGain();
      wGain.gain.setValueAtTime(0.0001, now);
      wGain.gain.exponentialRampToValueAtTime(0.9, now + 0.12);
      wGain.gain.setValueAtTime(0.85, now + 1.0);
      wGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.26);
      src.connect(filter).connect(wGain).connect(master);
      src.start(now);
      src.stop(now + 1.32);

      // 2) 水滴叮咚小泡泡声
      for (let k = 0; k < 18; k++) {
        const bt = now + 0.05 + k * 0.055 + Math.random() * 0.02;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const f0 = 720 + Math.random() * 700;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f0, bt);
        osc.frequency.exponentialRampToValueAtTime(f0 * 1.9, bt + 0.045);
        g.gain.setValueAtTime(0.0001, bt);
        g.gain.exponentialRampToValueAtTime(0.18, bt + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, bt + 0.055);
        osc.connect(g).connect(master);
        osc.start(bt);
        osc.stop(bt + 0.06);
      }

      // 3) 浇水完成清脆风铃和弦（1.04s 开始，与视觉成功同步）
      [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((f, i) => {
        const t0 = now + 1.04 + i * 0.06;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.34, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.65);
        osc.connect(g).connect(master);
        osc.start(t0);
        osc.stop(t0 + 0.7);
      });
    } catch (_) {}
  }
  BT.playWaterSfx = playWaterSfx;

  const WC_DESIGN = { W: 667, H: 480, gripX: 632, gripY: 232, nozX: 28, nozY: 120, baseW: 164, baseH: 118, idleAngle: -4, pourAngle: -42 };
  function wcSize() {
    const w = window.innerWidth < 560 ? 146 : 170;
    return { w, h: w * (480 / 667) };
  }
  function wcRotate(x, y, deg) {
    const r = (deg * Math.PI) / 180;
    return { x: x * Math.cos(r) - y * Math.sin(r), y: x * Math.sin(r) + y * Math.cos(r) };
  }
  function wcOffsets(size, pouring) {
    const angle = pouring ? WC_DESIGN.pourAngle : WC_DESIGN.idleAngle;
    const gx = (WC_DESIGN.gripX - WC_DESIGN.W / 2) * (size.w / WC_DESIGN.W);
    const gy = (WC_DESIGN.gripY - WC_DESIGN.H / 2) * (size.h / WC_DESIGN.H);
    const nx = (WC_DESIGN.nozX - WC_DESIGN.W / 2) * (size.w / WC_DESIGN.W);
    const ny = (WC_DESIGN.nozY - WC_DESIGN.H / 2) * (size.h / WC_DESIGN.H);
    const gr = wcRotate(gx, gy, angle);
    const nr = wcRotate(nx, ny, angle);
    const icx = -gr.x, icy = -gr.y;
    const scale = size.w / WC_DESIGN.baseW;
    return { angle, icx, icy, nox: icx + nr.x, noy: icy + nr.y, lx: icx + nr.x - 10 * scale, ly: icy + nr.y + 44 * scale };
  }
  BT.wcOffsets = wcOffsets;
  BT.wcSize = wcSize;

  function easeInOut(t) { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); }

  // 拖动时只拖小水壶（花盆高亮提示），松手后该花盆上方悬浮大水壶自动浇水
  const WTool = {
    active: false, dragging: false, pouring: false, busy: false,
    pointerId: null, sx: 0, sy: 0, x: 0, y: 0, moved: false,
    hoverIdx: null, rafId: 0, root: null, ghostEl: null, hoverNode: null,

    findPlotAt(x, y, maxD = 74) {
      const plots = (view.garden?.plots || []).filter((p) => (p.zone || 'main') === (BT.state.zone || 'main') && p.unlocked !== false && p.job);
      let best = null, bestD = maxD;
      for (const p of plots) {
        const sp = BT.plotScreenPoint(p.index);
        if (!sp) continue;
        const d = Math.hypot(sp.x - x, (sp.y + 4) - y);
        if (d < bestD) { bestD = d; best = p; }
      }
      return best;
    },

    start(ev, btn) {
      if (this.dragging || this.pouring) return;
      ev.preventDefault(); ev.stopPropagation();
      this.active = true; this.dragging = true; this.moved = false;
      this.pointerId = ev.pointerId;
      this.sx = ev.clientX; this.sy = ev.clientY;
      this.x = ev.clientX; this.y = ev.clientY;
      this.hoverIdx = null;
      try { btn.setPointerCapture(ev.pointerId); } catch (_) {}
      btn.classList.add('bt-wc-active');
      const stage = document.getElementById('bt-stage');
      if (stage) stage.classList.add('bt-watering-mode');

      const root = document.createElement('div');
      root.id = 'bt-water-tool-layer';
      root.innerHTML = `
        <div class="bt-wc-drag-ghost"><img src="./assets/ui/watering-can.png" alt="" draggable="false"/></div>`;
      document.body.appendChild(root);
      this.root = root;
      this.ghostEl = root.querySelector('.bt-wc-drag-ghost');
      this.hoverNode = null;
      this.renderDrag();
    },

    renderDrag() {
      if (!this.ghostEl) return;
      this.ghostEl.style.transform = `translate(${(this.x - 52).toFixed(1)}px, ${(this.y - 120).toFixed(1)}px) rotate(-10deg)`;
      const target = this.findPlotAt(this.x, this.y);
      const nextIdx = target ? target.index : null;
      this.hoverIdx = nextIdx;
      if (this.hoverNode) { this.hoverNode.classList.remove('bt-drop-hover'); this.hoverNode = null; }
      if (target) {
        const node = document.querySelector(`.bt-plot-node[data-plot-idx="${target.index}"]`);
        if (node) { node.classList.add('bt-drop-hover'); this.hoverNode = node; }
      }
    },

    move(ev) {
      if (!this.active || !this.dragging || ev.pointerId !== this.pointerId) return;
      this.x = ev.clientX; this.y = ev.clientY;
      if (Math.hypot(this.x - this.sx, this.y - this.sy) > 8) this.moved = true;
      this.renderDrag();
    },

    end(ev, cancelled = false) {
      if (!this.active || !this.dragging) return;
      if (ev && ev.pointerId !== undefined && ev.pointerId !== this.pointerId) return;
      const moved = this.moved, x = this.x, y = this.y;
      this.active = false; this.dragging = false;
      document.querySelectorAll('.wc-fab.bt-wc-active').forEach((b) => b.classList.remove('bt-wc-active'));
      const stage = document.getElementById('bt-stage');
      if (stage) stage.classList.remove('bt-watering-mode');
      if (this.root) { this.root.remove(); this.root = null; }
      if (this.hoverNode) { this.hoverNode.classList.remove('bt-drop-hover'); this.hoverNode = null; }
      document.querySelectorAll('.bt-drop-hover').forEach((n) => n.classList.remove('bt-drop-hover'));
      this.ghostEl = null;

      if (cancelled) return;
      if (!moved) { toast(t('把水壶拖到花盆上松手即可浇花')); return; }
      const target = this.findPlotAt(x, y);
      if (!target) { toast(t('请把水壶拖到种有花的花盆上松手')); return; }
      this.autoWaterPlot(target.index);
    },

    async autoWaterPlot(index) {
      if (this.pouring || this.busy) { toast(t('正在浇水，请稍候')); return; }
      this.pouring = true; this.busy = true;
      const sp = BT.plotScreenPoint(index) || { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      const potX = sp.x, potY = sp.y + 6;
      const wasDormant = (view.garden?.plots || []).find((p) => Number(p.index) === Number(index))?.job?.waterActivated === false;

      playWaterSfx();

      let apiSettled = false, apiOk = false, apiErr = null, activated = !wasDormant;
      const apiPromise = BT.api('POST', `/garden/plots/${index}/water`, {})
        .then((res) => { apiOk = true; activated = wasDormant ? true : (!res || res.activated !== false); })
        .catch((e) => { apiOk = false; apiErr = e; })
        .finally(() => { apiSettled = true; });

      const layer = document.createElement('div');
      layer.id = 'bt-water-auto-layer';
      layer.innerHTML = `
        <div class="bt-wc-auto-glow"></div>
        <div class="bt-wc-progress-ring"></div>
        <svg class="bt-wc-stream-svg" xmlns="http://www.w3.org/2000/svg"></svg>
        <div class="bt-wc-auto-can"><img src="./assets/ui/watering-can.png" alt="" draggable="false"/></div>`;
      document.body.appendChild(layer);
      const canEl = layer.querySelector('.bt-wc-auto-can');
      const glowEl = layer.querySelector('.bt-wc-auto-glow');
      const ringEl = layer.querySelector('.bt-wc-progress-ring');
      const svgEl = layer.querySelector('.bt-wc-stream-svg');

      const cw = window.innerWidth < 560 ? 154 : 168;
      const ch = cw * (480 / 667);
      const ccx = Math.min(potX + 62, window.innerWidth - 80);
      const ccy = Math.max(122, potY - 106);
      canEl.style.width = cw + 'px';
      canEl.style.height = ch + 'px';

      const startAt = performance.now();
      let outroStart = 0;

      await new Promise((resolve) => {
        const tick = (now) => {
          const elapsed = now - startAt;
          let angle, opacity, liftY = 0, streamAlpha = 0, progress = Math.min(1, elapsed / 1060);

          if (!outroStart) {
            if (elapsed < 280) {
              angle = WC_DESIGN.idleAngle + (WC_DESIGN.pourAngle - WC_DESIGN.idleAngle) * easeInOut(elapsed / 280);
            } else {
              angle = WC_DESIGN.pourAngle + Math.sin(elapsed * 0.016) * 1.4;
            }
            opacity = Math.min(1, elapsed / 180);
            const enterScale = 0.62 + 0.38 * easeInOut(elapsed / 200);
            canEl.style.setProperty('--wc-scale', enterScale.toFixed(3));
            streamAlpha = elapsed < 220 ? 0 : Math.min(1, (elapsed - 220) / 120);

            if ((elapsed >= 1060 && apiSettled) || elapsed >= 3600) {
              outroStart = now;
            }
          } else {
            const ot = now - outroStart;
            const p = easeInOut(ot / 280);
            angle = WC_DESIGN.pourAngle + (WC_DESIGN.idleAngle - WC_DESIGN.pourAngle) * p;
            opacity = Math.max(0, 1 - ot / 280);
            liftY = -18 * p;
            canEl.style.setProperty('--wc-scale', (1 - 0.08 * p).toFixed(3));
            streamAlpha = Math.max(0, 1 - ot / 220);
            progress = 1;
            if (ot >= 285) { resolve(); return; }
          }

          canEl.style.opacity = opacity.toFixed(3);
          canEl.style.transform = `translate(${(ccx - cw / 2).toFixed(1)}px, ${(ccy - ch / 2 + liftY).toFixed(1)}px) rotate(${angle.toFixed(2)}deg) scale(${canEl.style.getPropertyValue('--wc-scale') || 1})`;
          glowEl.style.left = ccx + 'px';
          glowEl.style.top = ccy + 'px';
          glowEl.style.opacity = opacity.toFixed(3);

          const nxLocal = (WC_DESIGN.nozX - WC_DESIGN.W / 2) * (cw / WC_DESIGN.W);
          const nyLocal = (WC_DESIGN.nozY - WC_DESIGN.H / 2) * (ch / WC_DESIGN.H);
          const nr = wcRotate(nxLocal, nyLocal, angle);
          const nxp = ccx + nr.x, nyp = ccy + nr.y;

          ringEl.style.left = potX + 'px';
          ringEl.style.top = potY + 'px';
          ringEl.style.opacity = (streamAlpha > 0.05 && progress < 1 ? 1 : 0);
          ringEl.style.background = `conic-gradient(rgba(255,255,255,.96) ${(progress * 360).toFixed(1)}deg, rgba(120,225,255,.2) 0deg)`;

          if (streamAlpha > 0.01) {
            const mx = (nxp + potX) / 2 - 6, my = Math.min(nyp, potY) - 4;
            const paths = [];
            for (let lane = 0; lane < 4; lane++) {
              const off = (lane - 1.5) * 7.5;
              const dash = `${10 + lane} ${5}`;
              const shift = -((now / (1.1 + lane * 0.15)) % 16).toFixed(1);
              paths.push(`<path d="M ${(nxp + (lane - 1.5) * 2).toFixed(1)} ${nyp.toFixed(1)} Q ${(mx + off * 0.5).toFixed(1)} ${my.toFixed(1)} ${(potX + off).toFixed(1)} ${potY.toFixed(1)}" fill="none" stroke="rgba(90,210,255,.45)" stroke-width="9" stroke-linecap="round" opacity="${(streamAlpha * 0.55).toFixed(2)}"/>`);
              paths.push(`<path d="M ${(nxp + (lane - 1.5) * 2).toFixed(1)} ${nyp.toFixed(1)} Q ${(mx + off * 0.5).toFixed(1)} ${my.toFixed(1)} ${(potX + off).toFixed(1)} ${potY.toFixed(1)}" fill="none" stroke="#f0fdff" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="${dash}" stroke-dashoffset="${shift}" opacity="${(streamAlpha * 0.95).toFixed(2)}"/>`);
            }
            for (let d = 0; d < 12; d++) {
              const ph = ((now / 1000) * 2.8 + d * 0.131) % 1;
              const side = d % 2 === 0 ? -1 : 1;
              const dx = potX + side * (8 + (d * 7) % 22) * ph;
              const dy = potY - Math.sin(ph * Math.PI) * (18 + (d % 3) * 7) + ph * 6;
              paths.push(`<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="2.5" fill="#dffaff" opacity="${((1 - ph) * streamAlpha).toFixed(2)}"/>`);
            }
            svgEl.innerHTML = paths.join('') + `<ellipse cx="${potX}" cy="${potY}" rx="30" ry="14" fill="rgba(130,232,255,${(0.22 * streamAlpha).toFixed(2)})"/>`;
          } else {
            svgEl.innerHTML = '';
          }
          this.rafId = requestAnimationFrame((ts) => tick(ts));
        };
        this.rafId = requestAnimationFrame((ts) => tick(ts));
      });

      await apiPromise;
      layer.remove();
      this.pouring = false; this.busy = false;

      if (apiOk) {
        spawnWaterBurst({ x: potX, y: potY }, activated);
        window.BloomGuides?.onGardenAction?.('water', index);
        window.BTGuide?.notify?.('water');
        try { await reload(); BT.renderContent(); } catch (_) {}
      } else {
        toast(apiErr?.message || t('浇水失败，请稍后重试'), true);
      }
    },
  };

  // ---------- 子目录弹出层：从触发按钮中心冒出 ----------
  let _dockRO = null, _obsDock = null;
  let _lastTrayKind = null;
  function syncTrayBurst() {
    const card = document.querySelector('.bt-stage-card');
    const dock = document.querySelector('.bt-stage-dock');
    if (card && dock) card.style.setProperty('--dock-h', dock.offsetHeight + 'px');
    const layer = document.querySelector('.bt-tray-anchor-layer');
    if (!layer) { _lastTrayKind = null; return; }
    const kind = BT.state.tray;
    const trayJustOpened = kind !== _lastTrayKind;
    _lastTrayKind = kind;
    const btnSel = kind === 'seeds' ? '[data-guide-id="dock-seeds"]' : kind === 'decor' ? '[data-guide-id="dock-decor"]' : '[data-guide-id="dock-pots"]';
    let btn = document.querySelector(btnSel);
    if (!btn) btn = document.querySelector('.bt-dock-btn');
    if (!btn) return;
    const br = btn.getBoundingClientRect();
    const bx = br.left + br.width / 2, by = br.top + br.height / 2;
    const trayEl = layer.querySelector('.bt-tray');
    if (trayEl) {
      const tr = trayEl.getBoundingClientRect();
      const originPct = tr.width ? ((bx - tr.left) / tr.width) * 100 : 20;
      trayEl.style.setProperty('--tray-origin-x', Math.max(4, Math.min(96, originPct)).toFixed(1) + '%');
    }
    const items = layer.querySelectorAll('.bt-pot-card, .bt-seed-chip');
    items.forEach((it, i) => {
      if (it.dataset.burstReady === '1') return;
      if (trayJustOpened) {
        const r = it.getBoundingClientRect();
        const dx = bx - (r.left + r.width / 2);
        const dy = by - (r.top + r.height / 2);
        it.style.setProperty('--burst-dx', dx.toFixed(1) + 'px');
        it.style.setProperty('--burst-dy', dy.toFixed(1) + 'px');
        it.style.setProperty('--burst-delay', Math.min(i * 20, 150) + 'ms');
      } else {
        it.style.setProperty('--burst-dx', '0px');
        it.style.setProperty('--burst-dy', '0px');
        it.style.setProperty('--burst-delay', '0ms');
      }
      it.dataset.burstReady = '1';
    });
  }

  function afterGardenRender() {
    syncTrayBurst();
    const dock = document.querySelector('.bt-stage-dock');
    if (dock && typeof ResizeObserver !== 'undefined' && dock !== _obsDock) {
      _obsDock = dock;
      if (_dockRO) _dockRO.disconnect();
      _dockRO = new ResizeObserver(() => syncTrayBurst());
      _dockRO.observe(dock);
    }
  }

  BT.actions['bt-batch-water'] = () => BT.waterAll();
  const _origPagesGarden = BT.pages.garden;
  BT.pages.garden = function () {
    const html = _origPagesGarden.apply(this, arguments);
    setTimeout(afterGardenRender, 0);
    return html;
  };
  if (typeof MutationObserver !== 'undefined') {
    const mo = new MutationObserver(() => {
      if (document.querySelector('.bt-tray-anchor-layer')) {
        syncTrayBurst();
      }
    });
    const startObserve = () => {
      const c = document.getElementById('content');
      if (c) mo.observe(c, { childList: true, subtree: true });
      else setTimeout(startObserve, 500);
    };
    startObserve();
  }

  // 触摸拖动花盆/种子卡片（移动端）
  const TDrag = { active: false, kind: null, potKey: null, seed: null, sx: 0, sy: 0, x: 0, y: 0, ghost: null, pointerId: null, moved: false };
  document.addEventListener('pointerdown', (ev) => {
    const fab = ev.target.closest && ev.target.closest('#bt-watering-can-btn');
    if (fab) { WTool.start(ev, fab); return; }
    if (ev.pointerType !== 'touch' && ev.pointerType !== 'pen') return;
    const potEl = ev.target.closest && ev.target.closest('.bt-tray [data-drag-pot]');
    const seedEl = !potEl && ev.target.closest && ev.target.closest('.bt-tray [data-drag-seed]');
    if (!potEl && !seedEl) return;
    TDrag.active = true; TDrag.moved = false;
    TDrag.pointerId = ev.pointerId;
    TDrag.sx = ev.clientX; TDrag.sy = ev.clientY; TDrag.x = ev.clientX; TDrag.y = ev.clientY;
    if (potEl) {
      TDrag.kind = 'pot';
      TDrag.potKey = potEl.dataset.dragPot;
      TDrag.seed = null;
    } else {
      TDrag.kind = 'seed';
      let seed = null;
      if (seedEl.dataset.seedKind === 'species') seed = { kind: 'species', flowerKey: seedEl.dataset.species, grade: null };
      else seed = { kind: 'bag', seedId: seedEl.dataset.seedId, flowerKey: seedEl.dataset.species, grade: seedEl.dataset.grade || null, groupKey: seedEl.dataset.groupKey };
      TDrag.seed = seed;
      TDrag.potKey = null;
    }
  }, { passive: true });

  function updateTDragHoverGlow(x, y) {
    document.querySelectorAll('.bt-drop-hover').forEach((n) => n.classList.remove('bt-drop-hover'));
    if (!TDrag.active || TDrag.kind !== 'seed') return;
    const zonePlots = (view.garden?.plots || []).filter((p) => (p.zone || 'main') === (BT.state.zone || 'main') && !p.job && p.placedPotKey);
    let hit = null, hd = 64;
    for (const p of zonePlots) {
      const sp = BT.plotScreenPoint(p.index);
      if (!sp) continue;
      const d = Math.hypot(sp.x - x, sp.y - y);
      if (d < hd) { hd = d; hit = p; }
    }
    if (hit) {
      const node = document.querySelector(`.bt-plot-node[data-plot-idx="${hit.index}"]`);
      if (node) node.classList.add('bt-drop-hover');
    }
  }
  document.addEventListener('pointermove', (ev) => {
    if (WTool.active && ev.pointerId === WTool.pointerId) { ev.preventDefault(); WTool.move(ev); return; }
    if (!TDrag.active || ev.pointerId !== TDrag.pointerId) return;
    TDrag.x = ev.clientX; TDrag.y = ev.clientY;
    if (!TDrag.moved && Math.hypot(TDrag.x - TDrag.sx, TDrag.y - TDrag.sy) > 8) {
      TDrag.moved = true;
      const ghost = document.createElement('div');
      ghost.className = 'bt-tray-touch-ghost';
      if (TDrag.kind === 'pot') ghost.innerHTML = `<img src="${BT.potImg(TDrag.potKey)}" style="width:66px;height:76px;object-fit:contain" alt=""/>`;
      else ghost.innerHTML = `<div style="width:58px;height:58px;border-radius:50%;background:rgba(10,40,29,.9);border:2px solid #f2d482;display:flex;align-items:center;justify-content:center">${BT.avatar(TDrag.seed?.flowerKey || 'stardust_pea', 44, 'COMMON')}</div>`;
      document.body.appendChild(ghost);
      TDrag.ghost = ghost;
    }
    if (TDrag.ghost) { TDrag.ghost.style.left = TDrag.x + 'px'; TDrag.ghost.style.top = TDrag.y + 'px'; }
    if (TDrag.moved) updateTDragHoverGlow(TDrag.x, TDrag.y);
  }, { passive: false });

  function finishTouchDrag(ev, cancelled) {
    if (TDrag.active && (ev.pointerId === undefined || ev.pointerId === TDrag.pointerId)) {
      const moved = TDrag.moved, kind = TDrag.kind, potKey = TDrag.potKey, seed = TDrag.seed;
      const x = TDrag.x, y = TDrag.y;
      if (TDrag.ghost) { TDrag.ghost.remove(); TDrag.ghost = null; }
      TDrag.active = false; TDrag.moved = false;
      document.querySelectorAll('.bt-drop-hover').forEach((n) => n.classList.remove('bt-drop-hover'));
      if (moved && !cancelled) {
        const stage = document.getElementById('bt-stage');
        if (stage) {
          const r = stage.getBoundingClientRect();
          if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
            const norm = lawnNormalizedFromPointClamped(BT.state.zone || 'main', ((x - r.left) / r.width) * 100, ((y - r.top) / r.height) * 100);
            if (kind === 'pot') {
              BT.state.selectedPotKey = potKey;
              BT.placePotAt(norm.nx, norm.ny, potKey);
            } else if (seed && seed.flowerKey) {
              const zonePlots = (view.garden?.plots || []).filter((p) => (p.zone || 'main') === (BT.state.zone || 'main') && !p.job && p.placedPotKey);
              let hitPot = null, hd = 56;
              for (const p of zonePlots) {
                const sp = BT.plotScreenPoint(p.index);
                if (!sp) continue;
                const d = Math.hypot(sp.x - x, sp.y - y);
                if (d < hd) { hd = d; hitPot = p; }
              }
              if (hitPot) BT.plantSeedIntoPlot(hitPot.index, seed);
              else handleLawnSeedDrop(norm.nx, norm.ny, seed);
            }
          }
        }
      }
    }
    if (WTool.active && (ev.pointerId === undefined || ev.pointerId === WTool.pointerId)) WTool.end(ev, cancelled);
  }
  document.addEventListener('pointerup', (ev) => finishTouchDrag(ev, false));
  document.addEventListener('pointercancel', (ev) => finishTouchDrag(ev, true));



  window.addEventListener('resize', () => syncTrayBurst());
  window.BTWaterTool = WTool;
})();
