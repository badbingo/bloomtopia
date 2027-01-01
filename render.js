// 页面渲染
function tr(zh, vars) {
  return window.BloomI18n ? window.BloomI18n.t(zh, vars) : zh;
}

function pageBanner(image, title, subtitle) {
  return `<div class="page-banner" style="background-image:url('./assets/${image}')"><div><h2>${esc(title)}</h2><p>${esc(subtitle)}</p></div></div>`;
}

function rarityClass(rarity) {
  return { COMMON: 'gray', UNCOMMON: 'green', RARE: 'blue', LEGENDARY: 'gold' }[rarity] || 'gray';
}

function renderWallet(wallet) {
  if (!wallet) return `<span class="wallet-chip">${tr('连接中')}…</span>`;
  const items = [
    ['coins', tr('金币'), wallet.coins],
    ['stardust', tr('星辰'), wallet.stardust],
  ];
  return items
    .map(
      ([key, label, value]) =>
        `<span class="wallet-chip"><span class="wallet-dot dot-${key}"></span>${label} ${esc(value)}</span>`,
    )
    .join('');
}

if (typeof window !== 'undefined') {
  if (window.selectedPlotIndex === undefined) window.selectedPlotIndex = null;
  if (window.pendingSpot === undefined) window.pendingSpot = null;
  if (!window.selectedFlowerKey) window.selectedFlowerKey = '';
}

function gardenPlotPosition(index) {
  const local = Number(index) % PLOTS_PER_ZONE;
  const row = Math.floor(local / 2); // 0 底排，2 顶排
  const col = local % 2;
  const top = [67, 55, 43][Math.min(2, row)] ?? 55;
  const left = col === 0 ? 29 : 71;
  return { left, top };
}

function gardenStageForJob(job, now) {
  const started = new Date(job.startedAt).getTime();
  const finishes = new Date(job.finishesAt).getTime();
  const remaining = Math.max(0, finishes - now);
  const total = Math.max(1, finishes - started);
  const percent = Math.min(100, Math.max(0, ((now - started) / total) * 100));
  const ready = remaining <= 0 || job.state === 'READY';
  const stage = ready || percent >= 86 ? 'bloom' : percent >= 42 ? 'bud' : percent >= 12 ? 'sprout' : 'seed';
  return { started, finishes, remaining, percent, ready, stage };
}

function sceneWorldInfo(view) {
  const world = view.garden?.world || {};
  const level = Number(world.playerLevel || view.progression?.level?.level || view.progression?.level || 1) || 1;
  const tierInfo = world.sceneTier || sceneTierForLevel(level);
  const tier = Math.min(5, Math.max(1, Number(tierInfo.tier) || 1));
  return { level, tier, tierInfo };
}

function scenePrevNext(zone) {
  // 左划/左箭头与右划/右箭头目标：
  // 主花园：左划 → 温室花房，右划无效
  // 温室花房：左划 → 池塘小径，右划 → 主花园
  // 池塘小径：右划 → 温室花房，左划无效
  return {
    left: zone === 'main' ? 'greenhouse' : zone === 'greenhouse' ? 'pond' : null,
    right: zone === 'pond' ? 'greenhouse' : zone === 'greenhouse' ? 'main' : null,
  };
}

function renderGarden(view, mode) {
  const flowers = view.garden.flowers || [];
  const plotsData = view.garden.plots || [];
  if (!window.currentZone || !SCENE_ZONES.includes(window.currentZone)) window.currentZone = 'main';
  const zone = window.currentZone;
  const { level, tier, tierInfo } = sceneWorldInfo(view);
  const zoneMeta = SCENE_EFFECTS[zone] || SCENE_EFFECTS.main;
  const { left, right } = scenePrevNext(zone);
  if (!window.selectedFlowerKey && flowers.length) window.selectedFlowerKey = flowers[0].key;
  if (window.selectedPlotIndex !== null) {
    const target = plotsData.find((p) => p.index === window.selectedPlotIndex);
    const targetZone = target ? target.zone || zoneForPlotIndex(target.index) : null;
    if (!target || targetZone !== zone) window.selectedPlotIndex = null;
  }
  const selectedPlot = window.selectedPlotIndex === null ? null : plotsData.find((p) => p.index === window.selectedPlotIndex);
  const now = currentNow();

  const zonePlots = plotsData
    .filter((plot) => (plot.zone || zoneForPlotIndex(plot.index)) === zone)
    .map((plot) => {
      const index = plot.index;
      if (!plot.job) return '';
      const pos = plotNormalizedPosition(plot);
      const point = lawnPointPercent(zone, pos.nx, pos.ny);
      const depth = 0.92 + (1 - pos.ny) * 0.14;
      const selected = window.selectedPlotIndex === index;
      const style = `left:${point.left.toFixed(2)}%;top:${point.top.toFixed(2)}%;--depth:${depth.toFixed(3)}`;
      const job = plot.job;
      const { started, finishes, remaining, percent, ready, stage } = gardenStageForJob(job, now);
      const grade = ready ? (job.grade || job.seedGrade || null) : (job.seedGrade || null);
      const speciesFlower = flowers.find((f) => f.key === job.flowerKey);
      const rarity = (speciesFlower?.rarity || flowerByKey(job.flowerKey).rarity || 'COMMON');
      const isDiamond = flowerIsDiamondSpecies(job.flowerKey, job.traits);
      const potRarity = isDiamond ? 'LEGENDARY' : (flowerSpeciesRarity(job.flowerKey, rarity, job.traits) === 'RARE' ? 'RARE' : rarity);
      return `<button class="garden-plot${selected ? ' selected' : ''}${ready ? ' ready' : ''}" style="${style}" data-action="select-plot" data-plot="${index}" data-pos-x="${pos.nx}" data-pos-y="${pos.ny}" data-job-started="${started}" data-job-finishes="${finishes}" data-flower-key="${esc(job.flowerKey)}" data-flower-grade="${esc(grade || '')}" aria-label="花盆 ${index + 1} ${esc(job.flowerName || flowerName(job.flowerKey))}">
        <span class="plot-ground-shadow"></span>
        <span class="plot-pot"><img src="${potImageForRarity(potRarity)}" alt="" draggable="false"></span>
        <span class="plot-flower-holder">${flowerSvg(job.flowerKey, { stage, progress: percent / 100, grade, traits: job.traits || null, rarity })}</span>
        <span class="plot-badge${ready ? ' ready' : ''}">${ready ? `可收获${grade ? `·${gradeShortStars(grade)}` : ''}` : `生长中 ${formatRemaining(remaining)}`}</span>
      </button>`;
    })
    .filter(Boolean)
    .join('');

  const pending = window.pendingSpot;
  let pendingHtml = '';
  if (pending && pending.zone === zone && window.selectedPlotIndex === pending.index) {
    const p = lawnPointPercent(zone, pending.nx, pending.ny);
    pendingHtml = `<span class="scene-pending" style="left:${p.left.toFixed(2)}%;top:${p.top.toFixed(2)}%"><span class="plot-plus">+</span></span>`;
  }

  const zoneDecorations = (view.garden.decorations || []).filter(
    (item) => (item.zone || 'main') === zone,
  );
  const stageDecos = zoneDecorations
    .map((deco) => {
      const pos = decorationNormalizedPosition(deco);
      const point = lawnPointPercent(zone, pos.nx, pos.ny);
      const depth = 0.92 + (1 - pos.ny) * 0.14;
      return `<span class="scene-deco" style="left:${point.left.toFixed(2)}%;top:${point.top.toFixed(2)}%;--depth:${depth.toFixed(3)}" data-deco-slot="${esc(deco.slot)}" data-deco-key="${esc(deco.decorationKey || '')}" data-zone="${esc(zone)}" title="${esc(deco.name)}"><span class="deco-ground-shadow"></span>${decorationSvg(deco.decorationKey)}<em>${esc(deco.name)}</em></span>`;
    })
    .join('');

  const fertilizerItems = (view.inventory?.items || []).filter(
    (item) => item.itemType === 'FERTILIZER' && Number(item.effectSeconds) > 0 && Number(item.quantity) > 0,
  );
  const fertilizerOptions = fertilizerItems
    .map(
      (item) =>
        `<option value="${esc(item.itemKey)}">${esc(item.name)}（-${esc(item.effectSeconds)}秒 · 剩${esc(item.quantity)}）</option>`,
    )
    .join('');

  const flowerPicker = flowers
    .map((flower) => {
      const active = window.selectedFlowerKey === flower.key;
      return `<button class="flower-option${active ? ' active' : ''}" data-action="choose-flower" data-key="${esc(flower.key)}">
        <span class="flower-option-art">${avatarHtml(flower.key)}</span>
        <span class="flower-option-name">${esc(flower.name)}</span>
        <span class="flower-option-time">${esc(formatDuration(flower.growSeconds))}</span>
      </button>`;
    })
    .join('');

  let panel = '';
  if (selectedPlot) {
    const index = selectedPlot.index;
    if (!selectedPlot.job) {
      const chosen = flowers.find((f) => f.key === window.selectedFlowerKey) || flowers[0];
      const pendingHere = window.pendingSpot && window.pendingSpot.zone === zone && window.pendingSpot.index === index;
      panel = `<div class="garden-panel app-panel garden-sheet" role="dialog" aria-label="选择花种播种">
        <span class="sheet-handle" aria-hidden="true"></span>
        <div class="garden-panel-head">
          <strong>🌱 ${pendingHere ? '在这里种一盆花' : `地块 ${index + 1}`} · 选择花种</strong>
          <button class="panel-close" data-action="select-plot" data-plot="-1" aria-label="关闭">✕</button>
        </div>
        <div class="flower-picker">${flowerPicker}</div>
        <div class="garden-panel-foot">
          <span class="muted tiny">${chosen ? `已选「${esc(chosen.name)}」 · 约 ${esc(formatDuration(chosen.growSeconds))} 开花 · 成熟奖励 金币 ${esc(chosen.yieldCoins)}` : ''}${selectedPlot.placedPotKey ? '' : ' · 自动使用新手花盆'}</span>
          <button class="primary-btn sow-btn" data-action="plant" data-plot="${index}" data-guide="garden-sow">${chosen && chosen.key === 'stardust_pea' && view.account?.isGuest && !(view.garden?.plots || []).some((p) => p.job) ? esc(tr('种下生命种子 · 5 分钟开花')) : esc(tr('播种'))}</button>
        </div>
      </div>`;
    } else {
      const job = selectedPlot.job;
      const { started, finishes, remaining, percent, ready, stage } = gardenStageForJob(job, now);
      const grade = ready ? (job.grade || job.seedGrade || null) : (job.seedGrade || null);
      const fertRow = !ready
        ? `<div class="row garden-care-row" style="margin-top:8px;flex-wrap:wrap;gap:8px">
            <button class="ghost-btn small-btn" data-action="water" data-plot="${index}" data-guide="garden-water">💧 浇水</button>
            <select data-plot-fertilizer="${index}" style="flex:1;min-width:130px">
              <option value="basic_fertilizer">基础施肥（15 金币）</option>${fertilizerOptions}
            </select>
            <button class="ghost-btn small-btn" data-action="fertilize" data-plot="${index}" data-guide="garden-fertilize">🌿 施肥</button>
          </div>`
        : '';
      panel = `<div class="garden-panel app-panel garden-sheet" data-plot="${index}" data-job-started="${started}" data-job-finishes="${finishes}" data-flower-key="${esc(job.flowerKey)}" data-flower-grade="${esc(grade || '')}">
        <span class="sheet-handle" aria-hidden="true"></span>
        <div class="garden-panel-head">
          <strong>🌸 ${esc(SCENE_ZONE_TITLES[zone])} · 地块 ${index + 1}</strong>
          <button class="panel-close" data-action="select-plot" data-plot="-1" aria-label="关闭">✕</button>
        </div>
        <div class="panel-flower-row">
          <span class="panel-flower-holder plot-flower-holder" data-traits="${esc(JSON.stringify(job.traits || null))}">${flowerSvg(job.flowerKey, { stage, progress: percent / 100, grade, traits: job.traits || null })}</span>
          <div class="panel-flower-info">
            <div class="row" style="gap:6px;flex-wrap:wrap"><strong>${esc(job.flowerName || flowerName(job.flowerKey))}</strong>${grade ? gradeBadgeHtml(grade, true) : ''}<span class="plot-badge panel-badge${ready ? ' ready' : ''}">${ready ? '可收获' : '生长中'}</span></div>
            <div class="muted tiny">奖励：金币 ${esc(job.rewardCoins)}${job.seedId ? ' · 来自种子' : ''}${job.seedGrade ? ` · 种子品级 ${esc(gradeName(job.seedGrade))}` : ''}</div>
            <div class="progress" style="margin-top:6px"><div class="progress-fill" style="width:${percent}%"></div></div>
            <div class="row between" style="margin-top:6px">
              <span class="countdown muted tiny">${ready ? '已成熟，可收获' : formatRemaining(remaining)}</span>
              <button class="primary-btn small-btn" data-action="harvest" data-plot="${index}" data-guide="garden-harvest" ${ready ? '' : 'disabled'}>收获</button>
            </div>
          </div>
        </div>
        ${fertRow}
      </div>`;
    }
  }

  const slotCount = Number(view.garden.decorationSlots ?? 3) || 3;
  const decoItems = (view.inventory?.items || []).filter(
    (item) => item.itemType === 'DECORATION' && Number(item.quantity) > 0,
  );
  const decoSlotsHtml = Array.from({ length: slotCount }, (_, slot) => {
    const placed = zoneDecorations.find((item) => Number(item.slot) === slot);
    const decoKey = placed ? placed.decorationKey || placed.key : '';
    return `<div class="card subtle deco-slot">
      <div class="deco-art${placed ? '' : ' empty'}">${decorationSvg(decoKey)}</div>
      <div class="row between">
        <div><span class="muted tiny">${esc(DECORATION_SLOT_LABELS[slot] || `展示位 ${slot + 1}`)}</span><div><strong>${esc(placed ? placed.name : '空展示位')}</strong></div></div>
        ${placed ? `<button class="ghost-btn small-btn" data-action="remove-decoration" data-slot="${slot}" data-zone="${zone}">移除</button>` : '<span class="badge gray">未摆放</span>'}
      </div>
      ${placed?.description ? `<div class="muted tiny" style="margin-top:4px">${esc(placed.description)}</div>` : ''}
    </div>`;
  }).join('');
  const decoOptions = decoItems
    .map(
      (item) =>
        `<option value="${esc(item.itemKey)}">${esc(item.name)}（剩 ${esc(item.quantity)}）</option>`,
    )
    .join('');
  const decoForm = decoItems.length
    ? `<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:10px;align-items:flex-end">
        <label>${esc(SCENE_ZONE_TITLES[zone])} · 摆放位置
          <select id="deco-slot-select">${Array.from({ length: slotCount }, (_, slot) => `<option value="${slot}">${esc(DECORATION_SLOT_LABELS[slot] || `展示位 ${slot + 1}`)}</option>`).join('')}</select>
        </label>
        <label style="flex:1;min-width:180px">选择装饰
          <select id="deco-item-select">${decoOptions}</select>
        </label>
        <button class="primary-btn small-btn" data-action="place-decoration" data-zone="${zone}">摆放装饰</button>
      </div>`
    : '<div class="muted tiny" style="margin-top:8px">还没有装饰库存，可在商店「花园装饰」分类购买。</div>';

  const isNight = sceneIsNight(view);
  const sceneUrl = sceneBackgroundUrl(zone, tier, isNight);
  const isGuest = Boolean(view.account?.isGuest);
  const canShowGuestBanner = !window.BloomStoryGuards || window.BloomStoryGuards.canShowGuestBanner();
  const guestBanner = isGuest && canShowGuestBanner
    ? `<div class="guest-reminder-card" data-guide="guest-reminder">
        <span class="guest-reminder-icon">🌱</span>
        <div class="guest-reminder-text">
          <strong>${esc(tr('你正以游客身份来到花屿'))}</strong>
          <p>${esc(tr('全端 1 倍速生长。注册正式账号立得 300 金币 · 30 星辰 · 3 颗种子，永久保存花园并跨设备同步。'))}</p>
        </div>
        <button class="primary-btn small-btn" data-action="open-bind">${esc(tr('注册领奖励'))}</button>
      </div>`
    : '';

  return `<div class="app-page garden-page">
    ${guestBanner}
    <div class="scene-hero${isNight ? ' is-night' : ''}" style="background-image:url('${sceneUrl}')">
      <div class="scene-hero-top">
        <div class="scene-tabs">
          ${SCENE_ZONES.map((z) => `<button class="scene-tab${z === zone ? ' active' : ''}" data-action="switch-zone" data-zone="${z}"><span>${SCENE_ZONE_ICONS[z]}</span>${esc(SCENE_ZONE_TITLES[z])}</button>`).join('')}
        </div>
      </div>
      <div class="scene-info-row">
        <button class="scene-capsule" data-action="open-scene-detail">
          <span class="scene-capsule-tier">Lv.${tier} · ${esc(tierInfo.name)}${tierInfo.nextLevel ? ` · 下一档 Lv.${tierInfo.nextLevel}` : ' · 已满档'}</span>
          <span class="scene-capsule-name">${esc(sceneDisplayName(zone, tier))}</span>
        </button>
        <button class="scene-round-btn" data-action="open-scene-gallery" aria-label="场景图鉴">🖼</button>
        <button class="scene-round-btn" data-action="open-scene-detail" aria-label="场景详情">ⓘ</button>
      </div>
      <div class="scene-stage" id="scene-stage">
        ${stageDecos}
        ${typeof gardenStorySproutHtml === 'function' ? gardenStorySproutHtml(zone) : ''}
        ${pendingHtml}
        ${zonePlots}
        <button class="scene-arrow left" data-action="switch-zone" data-zone="${left || ''}" ${left ? '' : 'disabled'} aria-label="上一个场景">‹</button>
        <button class="scene-arrow right" data-action="switch-zone" data-zone="${right || ''}" ${right ? '' : 'disabled'} aria-label="下一个场景">›</button>
      </div>
      <div class="scene-hero-foot">
        <span class="scene-hint">${esc(zoneMeta.tagline)}</span>
        <span class="scene-hint swipe-hint">轻点草坪空地播种 · 长按花盆 1 秒拖动 · 左右滑动切换场景</span>
      </div>
    </div>
    <div class="garden-quickbar app-quickbar">
      <button class="quick-chip" data-action="open-scene-detail">✨ 场景效果</button>
      <button class="quick-chip" data-action="open-scene-gallery">🖼 场景图鉴</button>
      <button class="quick-chip" data-action="goto-tab" data-tab="codex">📖 花种图鉴</button>
      <button class="quick-chip" data-action="goto-tab" data-tab="market">💰 花市</button>
    </div>
    ${panel}
    <div id="garden-decor" class="garden-decor-section">
      <div class="section-head" style="margin-top:16px"><div><h3 style="margin:0">${esc(SCENE_ZONE_TITLES[zone])}装饰</h3><p>三个场景各自独立摆放 · 已拥有 ${esc(decoItems.length)} 种装饰 · ${slotCount} 个展示位</p></div></div>
      <div class="grid grid-3">${decoSlotsHtml}</div>
      <div class="card subtle" style="margin-top:10px">${decoForm}</div>
    </div>
  </div>`;
}

function renderTutorial(view) {
  const data = view.tutorial || {};
  const status = data.status || 'IN_PROGRESS';
  const progress = data.progress || { total: 0, completed: 0, percent: 0 };
  const steps = data.steps || [];
  const statusLabel = tr(TUTORIAL_STATUS_LABELS[status] || status);
  const statusBadgeClass =
    status === 'COMPLETED' ? 'green' : status === 'SKIPPED' ? 'gray' : 'gold';

  const actionBar =
    status === 'IN_PROGRESS'
      ? `<button class="ghost-btn small-btn" data-action="skip-tutorial">跳过引导</button>`
      : status === 'SKIPPED'
        ? `<button class="primary-btn small-btn" data-action="start-tutorial">恢复引导</button>`
        : '';

  const cards = steps
    .map((step, index) => {
      const target = Number(step.target) || 1;
      const progressValue = Number(step.progress) || 0;
      const percent = Math.min(100, Math.round((progressValue / target) * 100));
      const rewards = step.rewards || {};
      const rewardParts = [];
      if (rewards.xp) rewardParts.push(`${rewards.xp} XP`);
      if (rewards.coins) rewardParts.push(`${rewards.coins} 金币`);
      if (rewards.stardust) rewardParts.push(`${rewards.stardust} 星辰`);
      const cardClass = step.claimed
        ? 'tutorial-step done'
        : step.current
          ? 'tutorial-step current'
          : 'tutorial-step locked';
      const stateBadge = step.claimed
        ? '<span class="badge green">已完成</span>'
        : step.current
          ? '<span class="badge gold">当前步骤</span>'
          : '<span class="badge gray">未解锁</span>';
      let actionButton = '';
      if (step.claimed) {
        actionButton = `<span class="muted tiny">已领取奖励 · ${esc(formatTime(step.claimedAt))}</span>`;
      } else if (step.canComplete) {
        actionButton = `<button class="primary-btn small-btn" data-action="complete-tutorial-step" data-step="${esc(step.key)}">领取奖励</button>`;
      } else if (step.current) {
        actionButton = `<span class="muted tiny">按提示完成操作后即可领奖</span>`;
      } else {
        actionButton = `<span class="muted tiny">完成上一步后解锁</span>`;
      }
      return `<div class="${cardClass}">
        <div class="row between" style="flex-wrap:wrap;gap:6px">
          <div><span class="badge blue">第 ${index + 1} 步</span> <strong>${esc(step.title)}</strong> ${stateBadge}</div>
          <span class="muted tiny">${esc(rewardParts.join(' · '))}</span>
        </div>
        <div class="muted" style="margin:6px 0">${esc(String(step.description || '').replace('获得金币与花瓣', '获得金币与经验'))}</div>
        <div class="muted tiny" style="margin-bottom:6px">提示：${esc(step.hint || '')}</div>
        <div class="progress"><div class="progress-fill" style="width:${percent}%"></div></div>
        <div class="row between" style="margin-top:8px;flex-wrap:wrap;gap:8px">
          <span class="muted tiny">${step.conditionType === 'CONFIRM' ? '确认开始引导' : `进度 ${esc(progressValue)} / ${esc(target)}`}</span>
          <div class="row">${actionButton}</div>
        </div>
      </div>`;
    })
    .join('');

  const banner =
    status === 'COMPLETED'
      ? `<div class="card subtle" style="margin-bottom:14px"><strong>新手引导已完成</strong><div class="muted tiny" style="margin-top:4px">你已经掌握了播种、收获、商店、图鉴、杂交与订单玩法，继续经营你的花园吧！</div></div>`
      : status === 'SKIPPED'
        ? `<div class="card subtle" style="margin-bottom:14px"><strong>已跳过新手引导</strong><div class="muted tiny" style="margin-top:4px">随时可以点击“恢复引导”继续完成步骤并领取奖励。</div></div>`
        : `<div class="card subtle" style="margin-bottom:14px"><strong>当前步骤：${esc(steps.find((step) => step.current)?.title || '全部完成')}</strong><div class="muted tiny" style="margin-top:4px">按顺序完成 7 个引导步骤，每步均可领取经验、金币与星辰奖励。</div></div>`;

  return `<div class="section-head">
      <div><h2>新手引导</h2><p>7 步快速熟悉花园玩法，完成步骤领取奖励</p></div>
      <div class="row">${actionBar}</div>
    </div>
    <div class="card subtle" style="margin-bottom:14px">
      <div class="row between" style="flex-wrap:wrap;gap:8px">
        <div><strong>引导进度 ${esc(progress.completed)} / ${esc(progress.total)}</strong><div class="muted tiny">状态：${esc(statusLabel)} · 完成度 ${esc(progress.percent)}%</div></div>
        <span class="badge ${statusBadgeClass}">${esc(statusLabel)}</span>
      </div>
      <div class="progress" style="margin-top:10px"><div class="progress-fill" style="width:${Number(progress.percent) || 0}%"></div></div>
    </div>
    ${banner}
    <div class="stack" style="gap:10px">${cards}</div>`;
}

function renderCodex(view) {
  if (window.BT && typeof BT.renderPrideCodex === 'function') return BT.renderPrideCodex({ embedded: false });
  const progress = view.codex.progress || { discovered: 0, total: 0, percent: 0 };
  const cards = (view.codex.flowers || [])
    .map((flower) => {
      const phenotype = flower.phenotype || phenotypeOf(flower.genes);
      const discovered = !!flower.discovered;
      const source = flower.firstSource
        ? SOURCE_LABELS[flower.firstSource] || flower.firstSource
        : '';
      const highest = flower.highestGrade || (discovered ? 'COMMON' : null);
      const gradeCounts = flower.gradeCounts || {};
      const gradeChips = GRADE_ORDER.map((g) => {
        const count = Number(gradeCounts[g] || 0);
        if (!count) return '';
        return `<span class="codex-grade-chip grade-${g.toLowerCase()}">${esc(gradeName(g))} ×${esc(count)}</span>`;
      }).join('');
      return `<div class="card codex-card${discovered ? '' : ' locked'}">
        <div class="codex-art${discovered ? '' : ' locked'}">
          ${flowerSvg(flower.key, { discovered, rarity: flower.rarity, grade: highest, animated: discovered })}
          ${discovered ? '' : '<span class="codex-lock">🔒</span>'}
        </div>
        <div class="row between">
          <div class="flower-head"><div><strong>${esc(discovered && flower.customName ? flower.customName : flower.name)}</strong><div class="muted tiny">${esc(flower.key)}${flower.customName && flower.name && flower.customName !== flower.name ? ` · 原名 ${esc(flower.name)}` : ''}</div></div></div>
          <span class="badge ${discovered ? 'green' : 'gray'}">${discovered ? (flower.mastered ? '已精通' : '已收录') : '未解锁'}</span>
        </div>
        ${discovered ? `<div class="codex-grade-row">${gradeStarsHtml(highest)}<span class="muted tiny">最高品级 ${esc(gradeName(highest))}</span></div>${gradeChips ? `<div class="codex-grade-chips">${gradeChips}</div>` : ''}` : ''}
        <div class="row" style="margin-top:8px">
          <span class="badge ${rarityClass(flower.rarity)}">${esc(RARITY_LABELS[flower.rarity] || flower.rarity)}</span>
          <span class="muted tiny">${esc(formatDuration(flower.growSeconds))}</span>
          <span class="muted tiny">金币 ${esc(flower.yieldCoins)}</span>
        </div>
        <p class="muted tiny" style="margin:8px 0 0">${esc(flower.description || '')}</p>
        ${geneTags(flower.genes, phenotype)}
        <div class="muted tiny" style="margin-top:8px">${
          discovered
            ? `解锁来源：${esc(source)} · ${esc(formatTime(flower.discoveredAt))}${flower.firstDiscoverer && !isHiddenAdminPlayer(flower.firstDiscoverer.playerId, null, flower.firstDiscoverer.nickname) ? ` · 全球首发：${esc(flower.firstDiscoverer.isYou ? '你' : flower.firstDiscoverer.nickname)}` : ''}`
            : '解锁方式：播种、收获、杂交或商店购买'
        }</div>
      </div>`;
    })
    .join('');

  return `<div class="app-page">
    ${pageBanner('ui/banner-collection.jpg', '花种图鉴', `已收录 ${progress.discovered} / ${progress.total} 种花（${progress.percent}%） · 每朵花有普通/高级/稀有/顶级四档品级`)}
    <div class="card subtle" style="margin-bottom:14px"><div class="progress"><div class="progress-fill" style="width:${Number(progress.percent) || 0}%"></div></div></div>
    <div class="grade-legend">
      ${GRADE_ORDER.map((g) => `<span class="grade-legend-item">${gradeBadgeHtml(g, true)}<em>${esc(GRADE_META[g].targetShare)}%</em></span>`).join('')}
    </div>
    <div class="grid grid-3">${cards}</div>
  </div>`;
}

function renderAchievements(view) {
  const data = view.achievements || {};
  const stats = data.stats || {};
  const statBoxes = [
    ['播种', stats.plantCount],
    ['收获', stats.harvestCount],
    ['杂交', stats.breedCount],
    ['完成订单', stats.completedOrders],
    ['图鉴收录', stats.discoveredFlowers],
    ['商店购买', stats.shopPurchaseCount],
    ['累计金币', stats.earnedCoins],
  ]
    .map(
      ([label, value]) =>
        `<div class="stat-box"><strong>${esc(value ?? 0)}</strong><span>${esc(label)}</span></div>`,
    )
    .join('');

  const cards = (data.achievements || [])
    .map((item) => {
      const target = Number(item.target) || 1;
      const progress = Number(item.progress) || 0;
      const percent = Math.min(100, Math.round((progress / target) * 100));
      const badge = item.claimed
        ? '<span class="badge green">已领取</span>'
        : item.unlocked
          ? '<span class="badge gold">可领取</span>'
          : '<span class="badge gray">进行中</span>';
      const button =
        item.unlocked && !item.claimed
          ? `<button class="primary-btn small-btn" data-action="claim" data-key="${esc(item.key)}">领取奖励</button>`
          : '';
      return `<div class="card ach-card${item.claimed ? ' claimed' : ''}">
        <div class="row between"><strong>${esc(item.title)}</strong>${badge}</div>
        <div class="muted tiny">${esc(item.description || '')}</div>
        <div class="progress"><div class="progress-fill" style="width:${percent}%"></div></div>
        <div class="ach-progress-row"><span>进度 ${esc(progress)} / ${esc(target)}</span><span>${
          item.claimed ? `领取于 ${esc(formatTime(item.claimedAt))}` : `${percent}%`
        }</span></div>
        <div class="row between">${rewardChips(item.rewards)}${button}</div>
      </div>`;
    })
    .join('');

  const summary = data.summary || { total: 0, unlocked: 0, claimed: 0 };
  return `<div class="section-head"><div><h2>成就</h2><p>已解锁 ${esc(summary.unlocked)} 个 · 已领取 ${esc(summary.claimed)} 个 / 共 ${esc(summary.total)} 个</p></div></div>
    <div class="stats-grid">${statBoxes}</div>
    <div class="grid grid-3">${cards}</div>`;
}

function renderProgression(view) {
  const data = view.progression || {};
  const level = data.level || { level: 1, xpTotal: 0, xpInLevel: 0, xpToNext: 100, percent: 0 };
  const summary = data.summary || { total: 0, claimed: 0, currentQuestKey: null };

  const levelCard = `<div class="card subtle" style="margin-bottom:14px">
    <div class="row between">
      <div><h2 style="margin:0">Lv.${esc(level.level)}</h2><div class="muted tiny">${esc(level.xpToNext
        ? tr('累计经验 {xp} · 当前等级经验 {cur} / {next}', { xp: level.xpTotal, cur: level.xpInLevel, next: level.xpToNext })
        : tr('累计经验 {xp} · 当前等级经验 {cur}（已满级）', { xp: level.xpTotal, cur: level.xpInLevel }))}</div></div>
      <span class="badge gold">${esc(level.percent)}%</span>
    </div>
    <div class="progress" style="margin-top:10px"><div class="progress-fill" style="width:${Number(level.percent) || 0}%"></div></div>
    <div class="muted tiny" style="margin-top:8px">${esc(tr('主线已领取 {claimed} / {total} 个 · 按顺序完成主线任务获得经验与奖励', { claimed: summary.claimed, total: summary.total }))}</div>
  </div>`;

  const cards = (data.quests || [])
    .map((quest) => {
      const target = Number(quest.target) || 1;
      const progress = Number(quest.progress) || 0;
      const percent = Math.min(100, Math.round((progress / target) * 100));
      const badge = quest.claimed
        ? `<span class="badge green">${esc(tr('已领取'))}</span>`
        : !quest.unlocked
          ? `<span class="badge gray">${esc(tr('未解锁'))}</span>`
          : quest.canClaim
            ? `<span class="badge gold">${esc(tr('可领取'))}</span>`
            : `<span class="badge blue">${esc(tr('进行中'))}</span>`;
      const button =
        quest.unlocked && !quest.claimed && quest.canClaim
          ? `<button class="primary-btn small-btn" data-action="claim-quest" data-key="${esc(quest.key)}">${esc(tr('领取奖励'))}</button>`
          : '';
      return `<div class="card ach-card${quest.claimed ? ' claimed' : ''}${quest.unlocked ? '' : ' locked'}">
        <div class="row between"><strong>${esc(tr('第 {chapter} 章 · {title}', { chapter: quest.chapter, title: quest.title }))}</strong>${badge}</div>
        <div class="muted tiny">${esc(quest.description || '')}</div>
        <div class="progress"><div class="progress-fill" style="width:${percent}%"></div></div>
        <div class="ach-progress-row"><span>${esc(tr('进度 {progress} / {target}', { progress, target }))}</span><span>${
          quest.claimed ? esc(tr('领取于 {time}', { time: formatTime(quest.claimedAt) })) : `${percent}%`
        }</span></div>
        <div class="row between">${rewardChips(quest.rewards)}${button}</div>
      </div>`;
    })
    .join('');

  return `<div class="section-head"><div><h2>${esc(tr('主线任务'))}</h2><p>${esc(tr('等级由累计经验决定，主线任务按章节顺序解锁'))}</p></div></div>
    ${levelCard}
    <div class="grid grid-3">${cards}</div>`;
}

function renderSocial(view) {
  const data = view.social || {};
  const profile = data.profile || { nickname: '', friendCode: '-', level: 1, xpTotal: 0 };
  const friends = data.friends || [];
  const incoming = data.incomingRequests || [];
  const outgoing = data.outgoingRequests || [];

  const requestHtml = (item, incomingFlag) => `<div class="card subtle" style="padding:12px">
    <div class="row between">
      <div><strong>${esc(item.nickname)}</strong> <span class="badge blue">Lv.${esc(item.level)}</span><div class="muted tiny">好友码 ${esc(item.friendCode)} · ${esc(formatTime(item.createdAt))}</div></div>
      ${incomingFlag ? `<div class="row"><button class="primary-btn small-btn" data-action="accept-friend" data-request="${esc(item.id)}">同意</button><button class="ghost-btn small-btn" data-action="reject-friend" data-request="${esc(item.id)}">拒绝</button></div>` : '<span class="badge gold">等待对方同意</span>'}
    </div>
  </div>`;

  const incomingHtml = incoming.length
    ? `<div class="stack" style="gap:8px">${incoming.map((item) => requestHtml(item, true)).join('')}</div>`
    : '<div class="empty-state">暂无收到的好友请求</div>';
  const outgoingHtml = outgoing.length
    ? `<div class="stack" style="gap:8px">${outgoing.map((item) => requestHtml(item, false)).join('')}</div>`
    : '';

  const friendCards = friends.length
    ? friends.map((friend) => {
        const plots = (friend.garden?.plots || [])
          .map((plot) => {
            const job = plot.job;
            const label = job ? flowerName(job.flowerKey) : '空地';
            const cls = job ? (job.state === 'READY' ? ' ready' : ' growing') : '';
            return `<div class="friend-plot${cls}" title="${esc(label)}${job && job.remainingSeconds ? ` · 剩余 ${esc(formatRemaining(job.remainingSeconds * 1000))}` : ''}">${esc(label)}</div>`;
          })
          .join('');
        const waterLabel = friend.canWater ? '浇水' : '已浇水';
        const likeLabel = friend.canLike ? `点赞 (${esc(friend.likeCount || 0)})` : `已点赞 (${esc(friend.likeCount || 0)})`;
        const friendDecorations = (friend.garden?.decorations || [])
          .map((deco) => `<span class="badge green">${esc(deco.name)}</span>`)
          .join(' ');
        const loadedMessages = socialMessages[friend.playerId];
        const messageRows = (loadedMessages?.messages || [])
          .map(
            (msg) => `<div class="notif-card" style="margin-top:6px">
              <div class="row between"><strong>${esc(msg.authorNickname)}</strong><span class="muted tiny">${esc(formatTime(msg.createdAt))}</span></div>
              <div style="margin-top:4px">${esc(msg.content)}</div>
              ${msg.canDelete ? `<button class="ghost-btn small-btn" style="margin-top:6px" data-action="delete-message" data-message="${esc(msg.id)}" data-friend="${esc(friend.playerId)}">删除</button>` : ''}
            </div>`,
          )
          .join('');
        const messagesHtml = loadedMessages
          ? `<div class="card subtle" style="margin-top:10px;padding:10px">
              <div class="muted tiny">留言板（${esc((loadedMessages.messages || []).length)} 条）</div>
              ${messageRows || '<div class="muted tiny" style="margin-top:6px">还没有留言，来写第一条吧。</div>'}
            </div>`
          : '';
        return `<div class="card">
          <div class="row between">
            <div><strong>${esc(friend.nickname)}</strong> <span class="badge blue">Lv.${esc(friend.level)}</span></div>
            <span class="badge gray">${esc(friend.friendCode)}</span>
          </div>
          <div class="muted tiny" style="margin-top:4px">花园：生长中 ${esc(friend.garden?.growingCount ?? 0)} · 可收获 ${esc(friend.garden?.readyCount ?? 0)} · 获赞 ${esc(friend.likeCount ?? 0)}</div>
          ${friendDecorations ? `<div class="muted tiny" style="margin-top:6px">装饰：${friendDecorations}</div>` : ''}
          <div class="friend-plots">${plots}</div>
          <div class="row between" style="margin-top:10px">
            <div class="row">
              <button class="primary-btn small-btn" data-action="water-friend" data-friend="${esc(friend.playerId)}" ${friend.canWater ? '' : 'disabled'}>${waterLabel}</button>
              <button class="ghost-btn small-btn" data-action="like-friend" data-friend="${esc(friend.playerId)}" ${friend.canLike ? '' : 'disabled'}>${likeLabel}</button>
              <button class="ghost-btn small-btn" data-action="view-messages" data-friend="${esc(friend.playerId)}">查看留言</button>
            </div>
            <button class="ghost-btn small-btn" data-action="remove-friend" data-friend="${esc(friend.playerId)}" data-name="${esc(friend.nickname)}">删除</button>
          </div>
          <div class="row" style="margin-top:8px;flex-wrap:wrap;gap:8px">
            <input type="text" maxlength="200" placeholder="给 ${esc(friend.nickname)} 的花园留言..." style="flex:1;min-width:160px" data-message-input="${esc(friend.playerId)}" />
            <button class="primary-btn small-btn" data-action="send-message" data-friend="${esc(friend.playerId)}">发送留言</button>
          </div>
          ${messagesHtml}
          ${friend.canWater ? '' : `<div class="muted tiny" style="margin-top:6px">下次浇水：${esc(formatTime(friend.nextWaterAt))}</div>`}
          ${friend.canLike ? '' : `<div class="muted tiny" style="margin-top:2px">下次点赞：${esc(formatTime(friend.nextLikeAt))}</div>`}
        </div>`;
      }).join('')
    : '<div class="empty-state">还没有好友，输入好友码添加第一位花匠吧。</div>';

  const myMessages = (data.myMessages?.messages || [])
    .map(
      (msg) => `<div class="notif-card" style="margin-top:6px">
        <div class="row between"><strong>${esc(msg.authorNickname)}</strong><span class="muted tiny">${esc(formatTime(msg.createdAt))}</span></div>
        <div style="margin-top:4px">${esc(msg.content)}</div>
        <button class="ghost-btn small-btn" style="margin-top:6px" data-action="delete-message" data-message="${esc(msg.id)}">删除</button>
      </div>`,
    )
    .join('');
  const visitorRows = (data.visitors?.visitors || [])
    .map(
      (visitor) => `<div class="row between" style="padding:4px 0">
        <div><strong>${esc(visitor.nickname)}</strong> <span class="muted tiny">${esc(visitor.friendCode)}</span></div>
        <div class="muted tiny">访问 ${esc(visitor.visits)} 次 · 最近 ${esc(formatTime(visitor.lastVisitedAt))}</div>
      </div>`,
    )
    .join('');
  const interactionRows = (data.visitors?.recentInteractions || [])
    .map(
      (item) => `<div class="row between" style="padding:4px 0">
        <div><strong>${esc(item.nickname)}</strong> <span class="badge ${item.type === 'WATER' ? 'blue' : 'gold'}">${item.type === 'WATER' ? '浇水' : '点赞'}</span></div>
        <span class="muted tiny">${esc(formatTime(item.createdAt))}</span>
      </div>`,
    )
    .join('');

  return `<div class="section-head"><div><h2>好友</h2><p>添加好友、访问对方花园、每天浇水加速花朵成长与点赞，还能留言和查看访客记录</p></div></div>
    <div class="card subtle" style="margin-bottom:14px">
      <div class="row between">
        <div><strong>${esc(profile.nickname || '我')}</strong> <span class="badge blue">Lv.${esc(profile.level || 1)}</span><div class="muted tiny">我的好友码：<strong>${esc(profile.friendCode)}</strong></div></div>
        <span class="badge green">共 ${esc(friends.length)} 位好友</span>
      </div>
      <div class="row" style="margin-top:12px">
        <input id="friend-code-input" type="text" placeholder="输入好友码，例如 BLM5VX34" maxlength="32" style="flex:1" />
        <button class="primary-btn small-btn" data-action="send-friend-request">添加好友</button>
      </div>
    </div>
    ${incoming.length ? `<div class="card" style="margin-bottom:14px"><h4 style="margin-bottom:10px">收到的好友请求</h4>${incomingHtml}</div>` : ''}
    ${outgoing.length ? `<div class="card" style="margin-bottom:14px"><h4 style="margin-bottom:10px">发出的好友请求</h4>${outgoingHtml}</div>` : ''}
    <div class="grid grid-2" style="margin-bottom:14px">
      <div class="card">
        <div class="row between"><strong>我的花园留言板</strong><span class="badge gray">${esc((data.myMessages?.messages || []).length)} 条</span></div>
        <div style="margin-top:6px">${myMessages || '<div class="muted tiny">还没有收到留言，邀请好友来你的花园看看吧。</div>'}</div>
      </div>
      <div class="card">
        <div class="row between"><strong>访客记录</strong><span class="badge gray">${esc((data.visitors?.visitors || []).length)} 位</span></div>
        <div style="margin-top:6px">${visitorRows || '<div class="muted tiny">还没有好友访问过你的花园。</div>'}</div>
        <div class="muted tiny" style="margin-top:8px"><strong>最近互动</strong></div>
        <div style="margin-top:2px">${interactionRows || '<div class="muted tiny">暂无浇水或点赞记录。</div>'}</div>
      </div>
    </div>
    <div class="grid grid-2">${friendCards}</div>`;
}

function renderLeaderboard(view) {
  const data = view.leaderboard || {};
  const type = data.type || 'level';
  const scope = data.scope || 'global';
  const meta = LEADERBOARD_TYPES[type] || LEADERBOARD_TYPES.level;
  const typeButtons = Object.entries(LEADERBOARD_TYPES)
    .map(
      ([key, info]) =>
        `<button class="mode-btn${key === type ? ' active' : ''}" data-action="lb-type" data-type="${key}">${esc(info.label)}</button>`,
    )
    .join('');
  const rows = (data.entries || [])
    .filter((entry) => !isHiddenAdminPlayer(entry && entry.playerId, null, entry && entry.nickname))
    .map(
      (entry) => `<div class="lb-row${entry.isMe ? ' me' : ''}">
        <span class="lb-rank${entry.rank <= 3 ? ' top' : ''}">${esc(entry.rank)}</span>
        <div class="lb-player"><strong>${esc(entry.nickname)}</strong> <span class="badge blue">Lv.${esc(entry.level)}</span>${entry.isMe ? ' <span class="badge green">我</span>' : ''}</div>
        <span class="lb-value">${esc(entry.value)} <span class="muted tiny">${esc(meta.unit)}</span></span>
      </div>`,
    )
    .join('');
  const me = data.me;
  return `<div class="section-head"><div><h2>排行榜</h2><p>等级、图鉴、订单与收获榜单 · 全服或好友范围</p></div></div>
    <div class="card subtle" style="margin-bottom:14px">
      <div class="row between" style="flex-wrap:wrap;gap:8px">
        <div class="mode-switch">${typeButtons}</div>
        <div class="mode-switch">
          <button class="mode-btn${scope === 'global' ? ' active' : ''}" data-action="lb-scope" data-scope="global">全服</button>
          <button class="mode-btn${scope === 'friends' ? ' active' : ''}" data-action="lb-scope" data-scope="friends">好友</button>
        </div>
      </div>
      ${me ? `<div class="muted tiny" style="margin-top:10px">我的排名：第 ${esc(me.rank)} 名 / 共 ${esc(data.total ?? 0)} 人 · ${esc(meta.label)} ${esc(me.value)} ${esc(meta.unit)}</div>` : ''}
    </div>
    <div class="card stack" style="gap:8px">${rows || '<div class="empty-state">暂无榜单数据</div>'}</div>`;
}

function renderEvents(view) {
  const data = view.events || {};
  const events = data.events || [];
  const kindLabels = { SEASON: '赛季', EVENT: '限时活动' };
  const statusLabels = { ACTIVE: '进行中', UPCOMING: '即将开始', ENDED: '已结束' };

  const cards = events
    .map((event) => {
      const kindLabel = kindLabels[event.kind] || event.kind;
      const statusLabel = statusLabels[event.status] || event.status;
      const statusClass =
        event.status === 'ACTIVE' ? 'green' : event.status === 'UPCOMING' ? 'gold' : 'gray';
      const milestones = (event.milestones || [])
        .map((milestone) => {
          const target = Number(milestone.target) || 1;
          const progress = Number(milestone.progress) || 0;
          const percent = Math.min(100, Math.round((progress / target) * 100));
          const badge = milestone.claimed
            ? '<span class="badge green">已领取</span>'
            : milestone.canClaim
              ? '<span class="badge gold">可领取</span>'
              : milestone.completed
                ? '<span class="badge blue">已达成</span>'
                : '<span class="badge gray">未达成</span>';
          const button = milestone.canClaim
            ? `<button class="primary-btn small-btn" data-action="claim-event" data-event="${esc(event.key)}" data-milestone="${esc(milestone.key)}">领取奖励</button>`
            : '';
          return `<div class="event-milestone${milestone.claimed ? ' claimed' : ''}">
            <div class="row between"><strong>${esc(milestone.title)}</strong>${badge}</div>
            <div class="muted tiny">${esc(milestone.description || '')}</div>
            <div class="progress"><div class="progress-fill" style="width:${percent}%"></div></div>
            <div class="row between"><span class="muted tiny">进度 ${esc(progress)} / ${esc(target)}</span><span class="muted tiny">${milestone.claimed ? `领取于 ${esc(formatTime(milestone.claimedAt))}` : `${percent}%`}</span></div>
            <div class="row between" style="margin-top:6px">${rewardChips(milestone.rewards)}${button}</div>
          </div>`;
        })
        .join('');

      return `<div class="card" style="margin-bottom:14px">
        <div class="row between" style="flex-wrap:wrap;gap:8px">
          <div><span class="badge ${event.kind === 'SEASON' ? 'gold' : 'blue'}">${esc(kindLabel)}</span> <strong style="font-size:18px">${esc(event.title)}</strong></div>
          <span class="badge ${statusClass}">${esc(statusLabel)}</span>
        </div>
        <p class="muted tiny" style="margin:8px 0 4px">${esc(event.description || '')}</p>
        <div class="muted tiny">活动时间：${esc(formatTime(event.startsAt))} ~ ${esc(formatTime(event.endsAt))}</div>
        <div class="card subtle" style="margin:12px 0;padding:12px">
          <div class="row between">
            <div><strong>${event.kind === 'SEASON' ? '赛季积分' : '活动积分'} ${esc(event.points)}</strong><div class="muted tiny">播种 ${esc(event.stats?.plantCount ?? 0)} · 收获 ${esc(event.stats?.harvestCount ?? 0)} · 杂交 ${esc(event.stats?.breedCount ?? 0)} · 订单 ${esc(event.stats?.completedOrders ?? 0)} · 图鉴 ${esc(event.stats?.discoveredFlowers ?? 0)} · 购买 ${esc(event.stats?.shopPurchaseCount ?? 0)}</div></div>
            <span class="badge green">已领取 ${esc(event.summary?.claimed ?? 0)} / ${esc(event.summary?.total ?? 0)}</span>
          </div>
        </div>
        <div class="event-milestones">${milestones}</div>
      </div>`;
    })
    .join('');

  return `${pageBanner('ui/banner-event.jpg', '活动与赛季', '参与玩法积累积分，达成里程碑领取奖励 · 播种 +2 / 收获 +5 / 杂交 +10 / 订单 +20 / 图鉴 +5 / 购买 +2')}
    ${cards || '<div class="empty-state">当前没有进行中的活动</div>'}`;
}

function renderNotifications(view) {
  const data = view.notifications || {};
  const devices = view.pushTokens?.devices || [];
  const notifications = data.notifications || [];
  const unreadCount = Number(data.unreadCount || 0);

  const cards = notifications.length
    ? notifications
        .map((item) => {
          const typeLabel = NOTIFICATION_TYPE_LABELS[item.type] || item.type;
          const unread = !item.read;
          return `<div class="notif-card${unread ? ' unread' : ''}">
            <div class="row between" style="flex-wrap:wrap;gap:6px">
              <div><span class="badge ${unread ? 'gold' : 'gray'}">${esc(typeLabel)}</span> <strong>${esc(item.title)}</strong>${unread ? ' <span class="badge green">未读</span>' : ''}</div>
              <span class="muted tiny">${esc(formatTime(item.createdAt))}</span>
            </div>
            <div class="muted" style="margin:6px 0">${esc(item.body)}</div>
            <div class="row">
              ${unread ? `<button class="primary-btn small-btn" data-action="mark-notification-read" data-notification="${esc(item.id)}">标为已读</button>` : ''}
              <button class="ghost-btn small-btn" data-action="delete-notification" data-notification="${esc(item.id)}">删除</button>
            </div>
          </div>`;
        })
        .join('')
    : '<div class="empty-state">暂无通知</div>';

  const deviceRows = devices.length
    ? devices
        .map(
          (device) => `<div class="row between notif-device">
            <div><span class="badge blue">${esc(device.platform)}</span> <span class="muted tiny">${esc(device.tokenPreview)}</span><div class="muted tiny">更新于 ${esc(formatTime(device.updatedAt || device.createdAt))}</div></div>
            <button class="ghost-btn small-btn" data-action="remove-push" data-device="${esc(device.id)}">移除</button>
          </div>`,
        )
        .join('')
    : '<div class="empty-state">尚未注册推送设备</div>';

  return `<div class="section-head"><div><h2>通知中心</h2><p>站内通知与推送设备管理 · 好友请求、花园互动与新玩家欢迎通知</p></div></div>
    <div class="card subtle" style="margin-bottom:14px">
      <div class="row between" style="flex-wrap:wrap;gap:8px">
        <div><strong>未读通知 ${unreadCount} 条</strong><div class="muted tiny">共 ${esc(data.total ?? notifications.length)} 条通知</div></div>
        <button class="ghost-btn small-btn" data-action="mark-all-read" ${unreadCount > 0 ? '' : 'disabled'}>全部标为已读</button>
      </div>
    </div>
    <div class="stack" style="gap:10px;margin-bottom:16px">${cards}</div>
    <div class="card">
      <div class="row between" style="flex-wrap:wrap;gap:8px">
        <div><h4 style="margin:0">推送设备</h4><div class="muted tiny">注册设备令牌用于 APNs / FCM / Web Push 推送</div></div>
        <div class="row">
          <select id="push-platform">
            <option value="WEB">WEB</option>
            <option value="IOS">IOS</option>
            <option value="ANDROID">ANDROID</option>
          </select>
          <button class="primary-btn small-btn" data-action="register-push">注册推送设备</button>
        </div>
      </div>
      <div class="stack" style="gap:8px;margin-top:12px">${deviceRows}</div>
    </div>`;
}

function renderShop(view) {
  const items = view.shop?.items || [];
  const wallet = view.wallet || {};
  const filter = window.shopTypeFilter || 'ALL';
  const search = String(window.shopSearch || '').trim().toLowerCase();
  const filteredItems = items.filter((item) => {
    if (filter !== 'ALL' && item.itemType !== filter) return false;
    if (!search) return true;
    const haystack = `${item.name || ''} ${item.description || ''} ${SHOP_ITEM_TYPE_LABELS[item.itemType] || ''}`.toLowerCase();
    return haystack.includes(search);
  });
  const groups = ['BLOOM', 'SEED', 'FERTILIZER', 'DECORATION']
    .map((type) => ({
      type,
      items: filteredItems.filter((item) => item.itemType === type),
    }))
    .filter((group) => group.items.length > 0);
  const guideItemKey = window.BloomGuides?.getShopGuideItemKey
    ? window.BloomGuides.getShopGuideItemKey(filteredItems)
    : null;
  const chipDefs = [
    ['ALL', '全部'],
    ['BLOOM', '花朵'],
    ['SEED', '种子'],
    ['FERTILIZER', '肥料'],
    ['DECORATION', '装饰'],
  ];
  const filterBar = `<div class="shop-filter-bar" data-guide="shop-filter">
    <div class="shop-search-row">
      <input id="shop-search" type="search" placeholder="搜索商品名称或效果..." value="${esc(window.shopSearch || '')}" />
      <button class="primary-btn small-btn" data-action="shop-search">搜索</button>
    </div>
    <div class="shop-filter-chips">
      ${chipDefs
        .map(
          ([key, label]) =>
            `<button class="shop-chip${filter === key ? ' active' : ''}" data-action="shop-filter" data-type="${key}">${label}</button>`,
        )
        .join('')}
    </div>
  </div>`;

  const renderItem = (item) => {
    const price = Number(item.price);
    const currencyLabel = CURRENCY_LABELS[item.currency] || item.currency;
    const affordable =
      item.affordable !== undefined
        ? item.affordable
        : (Number(wallet[item.currency]) || 0) >= price;
    const typeLabel = SHOP_ITEM_TYPE_LABELS[item.itemType] || item.itemType;
    const isBreedingItem = item.breedingItem || (item.itemType === 'FERTILIZER' && !item.effectSeconds);
    const icon = item.itemType === 'DECORATION'
      ? `<span class="flower-avatar shop-icon">${decorationSvg(item.key)}</span>`
      : item.flowerKey
        ? `<span class="flower-avatar shop-icon">${flowerSvg(item.flowerKey)}</span>`
        : `<span class="badge blue">${esc(typeLabel)}</span>`;
    const extra = [];
    if (item.itemType === 'FERTILIZER' && item.effectSeconds) {
      extra.push(`缩短 ${item.effectSeconds} 秒生长`);
    }
    if (isBreedingItem) {
      extra.push('杂交实验室使用');
    }
    if (item.owned > 0) {
      extra.push(`已拥有 ${item.owned}`);
    }
    const isGuideItem = guideItemKey && item.key === guideItemKey;
    return `<div class="card shop-card" id="shop-card-${esc(item.key)}"${isGuideItem ? ' data-guide="shop-item"' : ''}>
      <div class="flower-head">${icon}<div><strong>${esc(item.name)}</strong> <span class="badge gray">${esc(isBreedingItem ? '杂交道具' : typeLabel)}</span><div class="muted tiny">${esc(item.description || '')}</div></div></div>
      <div class="row between" style="margin-top:12px;flex-wrap:wrap;gap:8px">
        <div><span class="badge gold">${esc(price)} ${esc(currencyLabel)}</span>${affordable ? '' : ' <span class="badge red">余额不足</span>'}${extra.length ? ` <span class="muted tiny">${esc(extra.join(' · '))}</span>` : ''}</div>
        <div class="row">
          <input type="number" min="1" max="99" value="1" style="width:72px" data-buy-qty="${esc(item.key)}" />
          <button class="primary-btn small-btn" data-action="buy" data-item="${esc(item.key)}">购买</button>
        </div>
      </div>
    </div>`;
  };

  const sections = groups
    .map(
      (group) => `<div class="section-head" style="margin-top:18px"><div><h3 style="margin:0">${esc(SHOP_ITEM_TYPE_LABELS[group.type] || group.type)}</h3></div></div>
        <div class="grid grid-2">${group.items.map(renderItem).join('')}</div>`,
    )
    .join('');

  return `<div class="app-page">
    ${pageBanner('ui/banner-shop.jpg', '商店', '用金币与星辰购买花朵、种子、肥料、杂交道具和花园装饰')}
    ${filterBar}
    ${groups.length ? sections : '<div class="empty-state" style="margin-top:16px">没有找到相关商品，换个关键词或分类试试。</div>'}
  </div>`;
}

function renderBreeding(view) {
  const breeding = view.breeding || {};
  const blooms = breeding.blooms || [];
  const seeds = breeding.seeds || [];
  const recipes = breeding.recipes || [];
  const jobs = breeding.jobs || [];
  const specimens = breeding.specimens || [];
  const allBreedingItems = breeding.breedingItems || breeding.items || [];
  const items = allBreedingItems.filter((item) => Number(item.owned ?? item.quantity ?? 0) > 0);
  const readyJobs = jobs.filter(
    (job) => job.status === 'READY' || job.status === 'SUCCESS' || currentNow() >= new Date(job.finishesAt).getTime(),
  );
  const readyBannerHtml = readyJobs.length
    ? `<div class="lab-ready-banner" data-guide="lab-ready-banner">
        <span>🎉 有 ${readyJobs.length} 个培育完成，待领取种子</span>
        <button class="primary-btn small-btn" data-action="focus-ready-job">去领取</button>
      </div>`
    : '';

  const bloomHtml = blooms.length
    ? `<div class="row" style="flex-wrap:wrap;gap:8px">${blooms
        .map((item) => {
          const grades = item.grades || {};
          const gradeChips = GRADE_ORDER.filter((g) => Number(grades[g] || 0) > 0)
            .map((g) => `<span class="codex-grade-chip grade-${g.toLowerCase()}">${esc(gradeName(g))} ×${esc(grades[g])}</span>`)
            .join('');
          return `<div class="flower-pill">${avatarHtml(item.flowerKey)}<div><strong>${esc(item.flowerName)}</strong><div class="muted tiny">总库存 ${esc(item.quantity)}</div>${gradeChips ? `<div class="codex-grade-chips">${gradeChips}</div>` : ''}</div></div>`;
        })
        .join('')}</div>`
    : '<div class="empty-state">暂无花朵库存，先去花园收获或在商店购买。</div>';

  const options = blooms
    .map(
      (item) =>
        `<option value="${esc(item.flowerKey)}">${esc(item.flowerName)}（库存 ${esc(item.quantity)}）</option>`,
    )
    .join('');

  const specimenOptions = specimens.length
    ? `<option value="">不使用标本</option>${specimens
        .map((specimen) => `<option value="${esc(specimen.id)}" data-species="${esc(specimen.speciesKey)}">${esc(specimen.speciesName)} · ${esc(specimen.gradeName || gradeName(specimen.grade))}</option>`)
        .join('')}`
    : '';

  const recipeHtml = recipes
    .map(
      (recipe) =>
        `<div class="recipe-row">
          <span class="recipe-flower">${flowerSvg(recipe.parentAKey)}</span><span class="recipe-name">${esc(recipe.parentAName)}</span>
          <span class="muted">×</span>
          <span class="recipe-flower">${flowerSvg(recipe.parentBKey)}</span><span class="recipe-name">${esc(recipe.parentBName)}</span>
          <span class="muted">→</span>
          <span class="recipe-flower">${flowerSvg(recipe.offspringKey)}</span><span class="recipe-name strong">${esc(recipe.offspringName)}</span>
        </div>`,
    )
    .join('');

  const isDemoMode = typeof mode !== 'undefined' && mode === 'demo';
  const boosterItem = allBreedingItems.find((entry) => entry.key === 'breeding_booster');
  const boosterQty = Number(boosterItem?.owned ?? boosterItem?.quantity ?? 0);
  const speedupLabel = isDemoMode
    ? '加速 (5 金币)'
    : boosterQty > 0
      ? `加速（速生花露 ${boosterQty}）`
      : '加速（需速生花露）';
  const speedupDisabledByItem = !isDemoMode && boosterQty <= 0;
  const jobCards = jobs.length
    ? jobs
        .map((job) => {
          const finishes = new Date(job.finishesAt).getTime();
          const started = new Date(job.startedAt).getTime();
          const ready = job.status === 'READY' || job.status === 'SUCCESS' || currentNow() >= finishes;
          const targetKey = job.offspringSpeciesKey || job.offspringKey;
          const targetName = job.offspringSpeciesName || (targetKey ? flowerName(targetKey) : '') || (job.lockedTarget ? '未知花种' : '新花种');
          return `<div class="card lab-job${ready ? ' ready' : ''}" id="lab-job-${esc(job.id)}" data-job-started="${started}" data-job-finishes="${finishes}" data-job-id="${esc(job.id)}"${ready ? ' data-ready-job="1"' : ''}>
            <div class="row between" style="flex-wrap:wrap;gap:8px">
              <div><strong>${esc(job.parentAName)} × ${esc(job.parentBName)}${job.parentCKey ? ` × ${esc(job.parentCName || job.parentCKey)}` : ''}</strong>
                <div class="muted tiny">目标：${esc(targetName)} · 成功率 ${esc(job.successRate ?? 80)}% · 突变率 ${esc(job.mutationRate ?? 10)}%${job.parentCKey ? ' · 三亲杂交' : ''}</div>
                ${(job.itemsUsed || []).length ? `<div class="muted tiny">使用道具：${esc((job.itemsUsed || []).map((k) => (SHOP_ITEMS.find((i) => i.key === k)?.name || k)).join('、'))}</div>` : ''}
              </div>
              <span class="badge ${ready ? 'gold' : 'blue'}">${ready ? '可领取' : '培育中'}</span>
            </div>
            <div class="progress" style="margin-top:8px"><div class="progress-fill" style="width:${ready ? 100 : Math.min(99, Math.max(0, ((currentNow() - started) / Math.max(1, finishes - started)) * 100))}%"></div></div>
            <div class="row between" style="margin-top:8px;flex-wrap:wrap;gap:8px">
              <span class="countdown muted tiny">${ready ? '胚珠已成熟，可以领取' : formatRemaining(Math.max(0, finishes - currentNow()))}</span>
              <div class="row">
                <button class="ghost-btn small-btn" data-action="speedup-breeding-job" data-job="${esc(job.id)}" data-needs-item="${speedupDisabledByItem ? '1' : '0'}" ${ready || speedupDisabledByItem ? 'disabled' : ''}>${speedupLabel}</button>
                <button class="primary-btn small-btn" data-action="claim-breeding-job" data-job="${esc(job.id)}" ${ready ? '' : 'disabled'}>领取种子</button>
              </div>
            </div>
          </div>`;
        })
        .join('')
    : '<div class="empty-state">暂无培育中的胚珠，选好亲本后开始杂交吧。</div>';

  const seedHtml = seeds.length
    ? `<div class="grid grid-2" data-guide="lab-seeds">${seeds
        .map((seed) => {
          const fallbackFlower = flowerByKey(seed.speciesKey);
          const seedGenes = seed.genes || fallbackFlower.genes || null;
          const phenotype = seed.phenotype || phenotypeOf(seedGenes);
          const grade = seed.grade || 'COMMON';
          const parentALabel = seed.parentAName || flowerName(seed.parentAKey || seed.speciesKey);
          const parentBLabel = seed.parentBName || flowerName(seed.parentBKey || seed.speciesKey);
          return `<div class="card">
            <div class="row between">
              <div class="flower-head">${avatarHtml(seed.speciesKey)}<div><strong>${esc(seed.speciesName || flowerName(seed.speciesKey))}</strong><div class="muted tiny">${esc(parentALabel)} × ${esc(parentBLabel)}${seed.parentCKey ? ` × ${esc(seed.parentCName || seed.parentCKey)}` : ''} · 第 ${esc(seed.generation || 1)} 代</div></div></div>
              <div class="row" style="gap:6px;flex-wrap:wrap">${gradeBadgeHtml(grade)}<span class="badge ${seed.source === 'BREEDING' ? 'gold' : 'blue'}">${esc(SOURCE_LABELS[seed.source] || seed.source)}</span></div>
            </div>
            ${geneTags(seedGenes, phenotype)}
            <div class="row between" style="margin-top:10px">
              <span class="muted tiny">获得于 ${esc(formatTime(seed.createdAt))}</span>
              <button class="primary-btn small-btn" data-action="plant-seed" data-seed="${esc(seed.id)}">播种到空地</button>
            </div>
          </div>`;
        })
        .join('')}</div>`
    : '<div class="empty-state">还没有种子，先选亲本杂交吧。</div>';

  const itemChecks = items.length
    ? `<div class="lab-items">${items
        .map(
          (item) => `<label class="lab-item-check"><input type="checkbox" data-cross-item="${esc(item.key)}" /> <span><strong>${esc(item.name)}</strong> <em class="muted tiny">×${esc(item.owned ?? item.quantity ?? 0)}</em><br><span class="muted tiny">${esc(item.description || '')}</span></span></label>`,
        )
        .join('')}</div>`
    : '<div class="muted tiny">还没有杂交道具，可在商店购买花粉稳定剂、基因催化剂、星辉稳定剂或月华营养液。</div>';

  return `<div class="app-page lab-page">
    ${pageBanner('ui/genetics-lab-bg.jpg', '遗传实验室', `二亲杂交 ${breeding.breedingCostCoins ?? 20} 金币 · 三亲杂交 ${breeding.breedingCostThreeCoins ?? 35} 金币 · 连续失败 ${breeding.consecutiveFailures ?? 0} 次，下次成功率 +${breeding.pityBonus ?? 0}%`)}
    ${readyBannerHtml}
    <div class="card" style="margin-bottom:14px"><h4 style="margin-bottom:10px">花朵库存</h4>${bloomHtml}</div>
    <div class="card lab-cross-card" style="margin-bottom:14px">
      <div class="row between" style="align-items:center;margin-bottom:8px">
        <h4 style="margin:0">选择亲本</h4>
        <button class="ghost-btn small-btn lab-help-btn" data-action="open-lab-help">？玩法说明</button>
      </div>
      <div class="lab-parent-grid" data-guide="lab-parents">
        <label class="muted tiny">亲本 A<select id="cross-a">${options}</select></label>
        <label class="muted tiny">亲本 B<select id="cross-b">${options}</select></label>
        <label class="muted tiny">亲本 C（可选，三亲杂交）<select id="cross-c"><option value="">不启用</option>${options}</select></label>
      </div>
      ${specimens.length ? `<div class="lab-parent-grid" style="margin-top:8px">
        <label class="muted tiny">A 标本<select id="cross-a-specimen">${specimenOptions}</select></label>
        <label class="muted tiny">B 标本<select id="cross-b-specimen">${specimenOptions}</select></label>
        <label class="muted tiny">C 标本<select id="cross-c-specimen">${specimenOptions}</select></label>
      </div>` : ''}
      <div data-guide="lab-items">
        <div class="muted tiny" style="margin-top:10px">选择杂交道具（可选）</div>
        ${itemChecks}
      </div>
      <div class="row between" style="margin-top:12px;flex-wrap:wrap;gap:8px">
        <span class="muted tiny">同种自交需要 2 朵库存；三亲杂交更容易出现稀有与顶级品级。</span>
        <button class="primary-btn small-btn" data-action="cross" data-guide="lab-cross" ${blooms.length ? '' : 'disabled'}>开始杂交培育</button>
      </div>
    </div>
    <div class="section-head"><div><h2 style="font-size:17px">培育中的胚珠</h2><p>培育完成后领取种子，可能成功也可能失败</p></div></div>
    <div class="stack" style="gap:10px;margin-bottom:14px" data-guide="lab-jobs">${jobCards}</div>
    <div class="split" style="margin-bottom:14px">
      <div class="card stack">
        <h4>已知杂交配方</h4>
        <div class="stack" style="gap:8px">${recipeHtml || '<div class="muted tiny">暂无配方</div>'}</div>
        <div class="muted tiny">不同物种杂交需要命中配方；同物种自交可保持物种并重组基因。</div>
      </div>
      <div class="card stack">
        <h4>品级与保底</h4>
        <div class="muted tiny">普通 60% / 高级 20% / 稀有 15% / 顶级 5% 为基础权重；杂交、三亲、基因突变与星辉稳定剂/月华营养液会提升稀有与顶级权重。</div>
        <div class="muted tiny">连续失败 ${esc(breeding.consecutiveFailures ?? 0)} 次，下次成功率加成 +${esc(breeding.pityBonus ?? 0)}%。</div>
        <div class="muted tiny">三亲杂交 + 基因突变 + 品质≥95 + 月华营养液 + 节气/夜间 + 共生/微气候 + 稀有血统，是顶级品级的完整条件。</div>
      </div>
    </div>
    <div class="section-head"><div><h2 style="font-size:17px">我的种子</h2><p>种子只能播种一次，播种后会长出对应花种，品级随种子继承</p></div></div>
    ${seedHtml}
  </div>`;
}

function renderOrders(view) {
  const active = view.orders.activeOrders || [];
  const history = view.orders.history || [];

  const activeHtml = active.length
    ? `<div class="grid grid-2">${active
        .map((order) => {
          const expired =
            order.status === 'EXPIRED' ||
            (order.expiresAt && new Date(order.expiresAt).getTime() <= currentNow());
          const reqs = (order.requirements || [])
            .map(
              (req) =>
                `<div class="row between"><span>${esc(req.flowerName)} ×${esc(req.quantity)}</span><span class="badge ${req.ready ? 'green' : 'gray'}">${esc(req.owned)} / ${esc(req.quantity)}${req.ready ? ` ${tr('已集齐')}` : ''}</span></div>`,
            )
            .join('');
          return `<div class="card stack">
            <div class="row between">
              <div><strong>${esc(order.title)}</strong><div class="muted tiny">${esc(order.description || '')}</div></div>
              <span class="badge ${expired ? 'red' : 'green'}">${expired ? tr('已过期') : tr('进行中')}</span>
            </div>
            <div class="stack" style="gap:6px">${reqs}</div>
            <div class="row between">${rewardChips(order.rewards)}<div class="row" style="gap:6px">${order.status === 'ACTIVE' || !order.status ? `<button class="ghost-btn small-btn" data-action="abandon-order" data-order="${esc(order.id)}" ${expired ? 'disabled' : ''}>${tr('放弃')}</button>` : ''}<button class="primary-btn small-btn" data-action="complete-order" data-order="${esc(order.id)}" ${order.canComplete && !expired ? '' : 'disabled'}>${tr('交付订单')}</button></div></div>
            <div class="muted tiny">${tr('过期时间：')}${esc(formatTime(order.expiresAt))}</div>
          </div>`;
        })
        .join('')}</div>`
    : `<div class="empty-state">${tr('暂无进行中的订单。')}</div>`;

  const historyRows = history.length
    ? history
        .slice(0, 15)
        .map(
          (order) => `<tr>
            <td>${esc(order.title || order.templateKey)}</td>
            <td><span class="badge ${order.status === 'COMPLETED' ? 'green' : 'gray'}">${esc(tr(STATUS_LABELS[order.status] || order.status))}</span></td>
            <td>${esc(formatTime(order.completedAt || order.createdAt))}</td>
            <td>${esc(order.rewards?.coins ?? '-')} ${tr('金币')}${order.rewards?.stardust ? ` / ${esc(order.rewards.stardust)} ${tr('星辰')}` : ''}</td>
          </tr>`,
        )
        .join('')
    : `<tr><td colspan="4" class="muted">${tr('暂无历史订单')}</td></tr>`;

  return `<div class="section-head"><div><h2>${tr('花艺订单')}</h2><p>${tr('订单板自动维护 3 个进行中订单，集齐花朵后交付领取金币与星辰')}</p></div></div>
    ${activeHtml}
    <div class="section-head" style="margin-top:22px"><div><h2 style="font-size:17px">${tr('历史订单')}</h2><p>${tr('已完成与已过期的订单')}</p></div></div>
    <div class="table-wrap"><table>
      <thead><tr><th>${tr('订单')}</th><th>${tr('状态')}</th><th>${tr('时间')}</th><th>${tr('奖励')}</th></tr></thead>
      <tbody>${historyRows}</tbody>
    </table></div>`;
}

function renderAdmin(ctx) {
  const { mode, data, detail, error, query } = ctx;
  if (mode !== 'api') {
    return `<div class="section-head"><div><h2>运营后台</h2><p>数据统计、玩家管理与公告广播</p></div></div>
      <div class="card subtle"><strong>运营后台需要连接正式后台</strong><div class="muted tiny" style="margin-top:6px">请确认已连接 Bloomtopia 正式后台，然后输入运营令牌（服务端环境变量 ADMIN_TOKEN）加载运营数据。</div></div>`;
  }

  const savedToken = localStorage.getItem('bloomtopia-admin-token') || '';
  const loginCard = `<div class="card subtle" style="margin-bottom:14px">
    <div class="row" style="flex-wrap:wrap;gap:8px;align-items:flex-end">
      <label style="flex:1;min-width:220px">运营令牌
        <input id="admin-token" type="password" value="${esc(savedToken)}" placeholder="x-admin-token" autocomplete="off" />
      </label>
      <button class="primary-btn small-btn" data-action="admin-load">加载运营数据</button>
    </div>
    <div class="muted tiny" style="margin-top:6px">运营令牌仅保存在当前浏览器本地，用于调用 /v1/admin 接口。</div>
    ${error ? `<div class="api-status" style="margin-top:8px">${esc(error)}</div>` : ''}
  </div>`;

  if (!data) {
    return `<div class="section-head"><div><h2>运营后台</h2><p>数据统计、玩家管理与公告广播</p></div></div>
      ${loginCard}
      <div class="empty-state">填写运营令牌后点击“加载运营数据”查看统计与玩家管理</div>`;
  }

  const overview = data.overview || {};
  const playersInfo = overview.players || {};
  const gameplay = overview.gameplay || {};
  const economy = overview.economy || {};
  const circulation = economy.circulation || {};
  const daily = data.daily || {};
  const series = daily.series || [];
  const playersData = data.players || {};
  const playerList = playersData.players || [];

  const kpis = [
    ['玩家总数', playersInfo.total ?? 0],
    ['今日新增', playersInfo.newToday ?? 0],
    ['近 7 日新增', playersInfo.new7d ?? 0],
    ['近 7 日活跃', playersInfo.active7d ?? 0],
    ['累计收获', gameplay.harvests ?? 0],
    ['完成订单', gameplay.ordersCompleted ?? 0],
    ['杂交次数', gameplay.breedings ?? 0],
    ['好友关系', gameplay.friendships ?? 0],
    ['未读通知', economy.unreadNotifications ?? 0],
    ['进行中活动', economy.activeEvents ?? 0],
    ['金币流通', circulation.coins ?? 0],
    ['星辰流通', circulation.stardust ?? 0],
  ]
    .map(
      ([label, value]) =>
        `<div class="admin-kpi"><div class="muted tiny">${esc(label)}</div><strong>${esc(value)}</strong></div>`,
    )
    .join('');

  const dailyRows = series
    .slice()
    .reverse()
    .map(
      (row) => `<tr>
        <td>${esc(row.date)}</td>
        <td>${esc(row.newPlayers)}</td>
        <td>${esc(row.harvests)}</td>
        <td>${esc(row.completedOrders)}</td>
        <td>${esc(row.breedings)}</td>
        <td>${esc(row.shopPurchases)}</td>
        <td>${esc(row.coinsEarned)}</td>
        <td>${esc(row.coinsSpent)}</td>
      </tr>`,
    )
    .join('');

  const playerCards = playerList.length
    ? playerList
        .map(
          (player) => `<div class="notif-card">
            <div class="row between" style="flex-wrap:wrap;gap:8px">
              <div><strong>${esc(player.nickname)}</strong> <span class="muted tiny">${esc(player.friendCode)}</span> <span class="badge blue">Lv.${esc(player.level?.level ?? 1)}</span></div>
              <button class="ghost-btn small-btn" data-action="admin-view-player" data-player="${esc(player.id)}">查看详情</button>
            </div>
            <div class="muted tiny" style="margin-top:6px">金币 ${esc(player.wallet?.coins ?? 0)} · 星辰 ${esc(player.wallet?.stardust ?? 0)}</div>
            <div class="muted tiny">种植 ${esc(player.counts?.plants ?? 0)} · 订单 ${esc(player.counts?.orders ?? 0)} · 杂交 ${esc(player.counts?.breeds ?? 0)} · 图鉴 ${esc(player.counts?.discoveries ?? 0)}</div>
          </div>`,
        )
        .join('')
    : '<div class="empty-state">没有匹配的玩家</div>';

  let detailHtml = '';
  if (detail?.player) {
    const p = detail.player;
    const recentLedger = (p.recentLedger || [])
      .map(
        (entry) => `<tr>
          <td>${esc(REASON_LABELS[entry.reason] || entry.reason)}</td>
          <td>${esc(entry.currency)}</td>
          <td>${Number(entry.delta) > 0 ? '+' : ''}${esc(entry.delta)}</td>
          <td>${esc(entry.refId || '-')}</td>
          <td>${esc(formatTime(entry.createdAt))}</td>
        </tr>`,
      )
      .join('');
    const recentNotifs = (p.recentNotifications || [])
      .map(
        (item) =>
          `<div class="muted tiny" style="margin-top:4px">${esc(formatTime(item.createdAt))} · ${esc(NOTIFICATION_TYPE_LABELS[item.type] || item.type)} · ${esc(item.title)}</div>`,
      )
      .join('');
    detailHtml = `<div class="card" style="margin-top:14px">
      <div class="row between" style="flex-wrap:wrap;gap:8px">
        <div><h3 style="margin:0">${esc(p.nickname)}</h3><div class="muted tiny">${esc(p.id)} · ${esc(p.friendCode)}</div></div>
        <span class="badge gold">Lv.${esc(p.level?.level ?? 1)} · XP ${esc(p.xp)}</span>
      </div>
      <div class="muted" style="margin-top:8px">金币 ${esc(p.wallet?.coins ?? 0)} · 星辰 ${esc(p.wallet?.stardust ?? 0)}</div>
      <div class="muted tiny" style="margin-top:4px">种植 ${esc(p.stats?.plants ?? 0)} · 收获 ${esc(p.stats?.harvests ?? 0)} · 订单 ${esc(p.stats?.ordersCompleted ?? 0)} · 杂交 ${esc(p.stats?.breeds ?? 0)} · 图鉴 ${esc(p.stats?.discoveries ?? 0)} · 好友 ${esc(p.stats?.friends ?? 0)} · 未读通知 ${esc(p.stats?.unreadNotifications ?? 0)} · 引导 ${esc(p.tutorial?.status || '-')} (${esc(p.tutorial?.claimedSteps ?? 0)} 步)</div>
      <div class="card subtle" style="margin-top:12px">
        <strong>调整货币</strong>
        <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px">
          <select id="admin-grant-currency">
            <option value="coins">金币</option>
            <option value="stardust">星辰</option>
          </select>
          <input id="admin-grant-delta" type="number" value="10" style="width:100px" />
          <input id="admin-grant-note" type="text" placeholder="备注（可选）" style="flex:1;min-width:140px" />
          <button class="primary-btn small-btn" data-action="admin-grant" data-player="${esc(p.id)}">确认调整</button>
        </div>
      </div>
      <div style="margin-top:12px"><strong>最近账本</strong>
        <table class="admin-table" style="margin-top:6px"><thead><tr><th>原因</th><th>货币</th><th>变动</th><th>备注</th><th>时间</th></tr></thead><tbody>${recentLedger || '<tr><td colspan="5" class="muted">暂无记录</td></tr>'}</tbody></table>
      </div>
      <div style="margin-top:10px"><strong>最近通知</strong>${recentNotifs || '<div class="muted tiny">暂无通知</div>'}</div>
    </div>`;
  }

  return `<div class="section-head"><div><h2>运营后台</h2><p>数据统计、玩家管理与公告广播</p></div></div>
    ${loginCard}
    <div class="admin-kpi-grid">${kpis}</div>
    <div class="card" style="margin-top:14px">
      <div class="row between" style="flex-wrap:wrap;gap:8px">
        <div><strong>每日数据</strong><div class="muted tiny">最近 ${esc(daily.days ?? 7)} 天 · ${esc(daily.startDate || '')} ~ ${esc(daily.endDate || '')}</div></div>
      </div>
      <table class="admin-table" style="margin-top:8px">
        <thead><tr><th>日期</th><th>新增</th><th>收获</th><th>订单</th><th>杂交</th><th>商店</th><th>金币收入</th><th>金币支出</th></tr></thead>
        <tbody>${dailyRows || '<tr><td colspan="8" class="muted">暂无数据</td></tr>'}</tbody>
      </table>
    </div>
    <div class="card" style="margin-top:14px">
      <div class="row" style="flex-wrap:wrap;gap:8px;align-items:flex-end">
        <label style="flex:1;min-width:200px">玩家搜索（昵称 / 好友码 / ID）
          <input id="admin-query" type="text" value="${esc(query || '')}" placeholder="输入关键词" />
        </label>
        <button class="primary-btn small-btn" data-action="admin-search">搜索</button>
      </div>
      <div class="muted tiny" style="margin-top:6px">共 ${esc(playersData.total ?? playerList.length)} 位玩家</div>
      <div class="stack" style="gap:8px;margin-top:10px">${playerCards}</div>
      ${detailHtml}
    </div>
    <div class="card" style="margin-top:14px">
      <strong>发送全服系统公告</strong>
      <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px;align-items:flex-end">
        <label style="flex:1;min-width:160px">标题
          <input id="admin-broadcast-title" type="text" maxlength="80" placeholder="公告标题" />
        </label>
        <label style="flex:2;min-width:220px">内容
          <input id="admin-broadcast-body" type="text" maxlength="500" placeholder="公告内容" />
        </label>
        <button class="primary-btn small-btn" data-action="admin-broadcast">发送公告</button>
      </div>
    </div>
    <div class="card" style="margin-top:14px">
      <strong>推送通道投递记录</strong>
      <div class="muted tiny" style="margin-top:4px">最近 20 条推送投递（需配置 PUSH_WEBHOOK_URL 且玩家已注册推送设备）</div>
      <table class="admin-table" style="margin-top:8px">
        <thead><tr><th>时间</th><th>玩家</th><th>通道</th><th>状态</th><th>设备数</th><th>错误</th></tr></thead>
        <tbody>${
          (data.pushDeliveries?.deliveries || [])
            .map(
              (delivery) => `<tr>
                <td>${esc(formatTime(delivery.createdAt))}</td>
                <td>${esc(delivery.nickname)} <span class="muted tiny">${esc(delivery.friendCode)}</span></td>
                <td>${esc(delivery.provider)}</td>
                <td><span class="badge ${delivery.status === 'SENT' ? 'green' : delivery.status === 'FAILED' ? 'red' : 'gold'}">${esc(delivery.status)}</span></td>
                <td>${esc(delivery.tokenCount)}</td>
                <td>${esc(delivery.error || '-')}</td>
              </tr>`,
            )
            .join('') || '<tr><td colspan="6" class="muted">暂无推送投递记录</td></tr>'
        }</tbody>
      </table>
    </div>`;
}

function renderLedger(view) {
  const summary = view.ledger.summary || {};
  const wallet = view.wallet || {};

  const byCurrency = (summary.byCurrency || [])
    .map(
      (row) =>
        `<div class="row between"><span>${esc(CURRENCY_LABELS[row.currency] || row.currency)}</span><strong>${esc(row.totalDelta)}</strong></div>`,
    )
    .join('');

  const summaryRows = (summary.summary || [])
    .map(
      (row) => `<tr>
        <td>${esc(CURRENCY_LABELS[row.currency] || row.currency)}</td>
        <td>${esc(REASON_LABELS[row.reason] || row.reason)}</td>
        <td class="${Number(row.totalDelta) >= 0 ? 'delta-pos' : 'delta-neg'}">${Number(row.totalDelta) >= 0 ? '+' : ''}${esc(row.totalDelta)}</td>
        <td>${esc(row.count)}</td>
      </tr>`,
    )
    .join('');

  const entries = (view.ledger.entries || [])
    .map(
      (entry) => `<tr>
        <td>${esc(formatTime(entry.createdAt))}</td>
        <td>${esc(CURRENCY_LABELS[entry.currency] || entry.currency)}</td>
        <td class="${Number(entry.delta) >= 0 ? 'delta-pos' : 'delta-neg'}">${Number(entry.delta) >= 0 ? '+' : ''}${esc(entry.delta)}</td>
        <td>${esc(REASON_LABELS[entry.reason] || entry.reason)}</td>
        <td class="muted">${esc(entry.refType || '-')}${entry.refId ? ' · ' + esc(String(entry.refId).slice(0, 12)) : ''}</td>
      </tr>`,
    )
    .join('');

  return `<div class="section-head"><div><h2>账本</h2><p>所有钱包变动都会写入流水；账本累计与钱包余额保持一致</p></div></div>
    <div class="split" style="margin-bottom:14px">
      <div class="card stack">
        <h4>按币种核对</h4>
        <div class="stack" style="gap:8px">${byCurrency || '<span class="muted tiny">暂无流水</span>'}</div>
        <div class="muted tiny">钱包余额：金币 ${esc(wallet.coins)} · 星辰 ${esc(wallet.stardust)}</div>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>币种</th><th>原因</th><th>累计</th><th>笔数</th></tr></thead>
        <tbody>${summaryRows || '<tr><td colspan="4" class="muted">暂无汇总</td></tr>'}</tbody>
      </table></div>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>时间</th><th>币种</th><th>变动</th><th>原因</th><th>关联</th></tr></thead>
      <tbody>${entries || '<tr><td colspan="5" class="muted">暂无流水</td></tr>'}</tbody>
    </table></div>`;
}

// ================= 花市与赠礼 =================

function trendMark(trend) {
  if (trend === 'up') return '<span class="trend-up">▲</span>';
  if (trend === 'down') return '<span class="trend-down">▼</span>';
  return '<span class="trend-flat">▬</span>';
}

function renderFlowerMarket(view) {
  const flowersData = view.flowers || {};
  const inventory = flowersData.inventory || { items: [], summary: {}, marketIndex: [] };
  const market = flowersData.market || { listings: [], myListings: [], auctions: [], myAuctions: [], recentSales: [] };
  const giftsData = flowersData.gifts || {};
  const announcements = flowersData.announcements || [];
  const items = inventory.items || [];
  const summary = inventory.summary || {};
  if (!window.marketTab) window.marketTab = 'inventory';
  if (!window.gradeFilter) window.gradeFilter = 'ALL';
  if (!window.giftBox) window.giftBox = 'received';
  const tab = window.marketTab;
  const gradeFilter = window.gradeFilter;
  const giftBox = window.giftBox;

  const tabs = [
    ['inventory', '🌸 花库'],
    ['market', '🏪 花市'],
    ['auction', '🔨 拍卖'],
    ['gift', '🎁 赠礼'],
  ];

  const announceHtml = announcements.length
    ? `<div class="announce-ticker">
        <span class="announce-tag">全服公告</span>
        <div class="announce-items">${announcements
          .slice(0, 3)
          .map((a) => `<div class="announce-item">${esc(a.message)}<span class="muted tiny"> · ${esc(formatTime(a.createdAt))}</span></div>`)
          .join('')}</div>
      </div>`
    : '';

  let body = '';

  if (tab === 'inventory') {
    const filtered = gradeFilter === 'ALL' ? items : items.filter((item) => item.grade === gradeFilter);
    const summaryHtml = `<div class="inv-summary">
      <div><span class="muted tiny">花库总数</span><strong>${esc(summary.totalBlooms ?? 0)}</strong></div>
      ${GRADE_ORDER.map((g) => `<div class="inv-grade grade-${g.toLowerCase()}"><span class="muted tiny">${esc(gradeName(g))}</span><strong>${esc(summary.byGrade?.[g] ?? 0)}</strong></div>`).join('')}
      <div><span class="muted tiny">估值</span><strong>${esc(summary.totalValue ?? 0)}</strong></div>
      <div><span class="muted tiny">保底计数</span><strong>${esc(summary.pityCount ?? 0)}</strong></div>
    </div>`;
    const filters = ['ALL', ...GRADE_ORDER]
      .map((g) => `<button class="filter-chip${gradeFilter === g ? ' active' : ''}" data-action="filter-grade" data-grade="${g}">${g === 'ALL' ? '全部' : esc(gradeName(g))}</button>`)
      .join('');
    const itemCards = filtered.length
      ? filtered
          .map((item) => `<div class="card bloom-card">
            <div class="bloom-card-head">
              <span class="bloom-art">${flowerSvg(item.flowerKey, { grade: item.grade })}</span>
              <div class="bloom-meta">
                <strong>${esc(item.flowerName)}</strong>
                <div class="row" style="gap:6px;flex-wrap:wrap">${gradeBadgeHtml(item.grade)}${gradeStarsHtml(item.grade)}<span class="muted tiny">×${esc(item.quantity)}</span></div>
                <div class="muted tiny">${item.grade === 'LEGENDARY' ? '顶级珍藏 · 不可直接出售，可拍卖 / 收藏 / 赠送' : `单价 ${esc(item.unitPrice)} 金币 · 行情 ×${esc(item.marketMultiplier)} ${trendMark(item.trend)}`}</div>
                <div class="muted tiny">${item.grade === 'LEGENDARY' ? '建议通过拍卖或赠礼流转' : `总价值 ${esc(item.totalValue)} 金币${item.canDecompose ? ` · 分解可得 ${esc(item.decomposeStardust)} 星辰/朵` : ''}`}</div>
              </div>
            </div>
            <div class="bloom-actions">
              <button class="primary-btn small-btn" data-action="open-bloom-action" data-key="${esc(item.flowerKey)}" data-grade="${esc(item.grade)}" data-qty="${esc(item.quantity)}" data-price="${esc(item.unitPrice)}">管理 / 出售 / 赠送</button>
            </div>
          </div>`)
          .join('')
      : `<div class="empty-state">${gradeFilter === 'ALL' ? '花库还是空的，去花园播种或杂交培育吧。' : `暂无${esc(gradeName(gradeFilter))}品级花朵。`}</div>`;
    body = `${summaryHtml}
      <div class="filter-row">${filters}</div>
      <div class="stack" style="gap:10px">${itemCards}</div>
      <div class="card subtle" style="margin-top:12px">
        <strong style="font-size:14px">品级与用途</strong>
        <div class="grade-legend" style="margin-top:8px">
          ${GRADE_ORDER.map((g) => `<span class="grade-legend-item">${gradeBadgeHtml(g, true)}<em>${esc(GRADE_META[g].targetShare)}%</em></span>`).join('')}
        </div>
        <div class="muted tiny" style="margin-top:8px">普通/高级/稀有可在花店出售或分解为星辰；高级与稀有可挂花市；顶级不可直接出售，只能拍卖、收藏或赠送。赠送与领取每日有次数上限。</div>
      </div>`;
  } else if (tab === 'market') {
    const listings = market.listings || [];
    const myListings = market.myListings || [];
    const listingCard = (l, mine) => `<div class="card market-listing">
      <div class="bloom-card-head">
        <span class="bloom-art small">${flowerSvg(l.flowerKey, { grade: l.grade })}</span>
        <div class="bloom-meta">
          <strong>${esc(l.flowerName)}</strong>
          <div class="row" style="gap:6px;flex-wrap:wrap">${gradeBadgeHtml(l.grade)}<span class="muted tiny">×${esc(l.quantity)} · 品质 ${esc(l.quality ?? '-')}</span></div>
          <div class="muted tiny">${mine ? '我的挂单' : `卖家 ${esc(l.sellerName)}`} · 单价 ${esc(l.askPrice)} · 总价 ${esc(l.totalPrice)} 金币</div>
          <div class="muted tiny">剩余 ${esc(formatRemaining((l.remainingSeconds || 0) * 1000))}</div>
        </div>
        ${mine
          ? `<button class="ghost-btn small-btn" data-action="cancel-listing" data-id="${esc(l.id)}">下架</button>`
          : `<button class="primary-btn small-btn" data-action="buy-listing" data-id="${esc(l.id)}">购买</button>`}
      </div>
    </div>`;
    const sales = (market.recentSales || [])
      .slice(0, 10)
      .map(
        (s) => `<div class="row between" style="padding:4px 0;gap:8px">
          <div><strong>${esc(s.flowerName || flowerName(s.flowerKey))}</strong> ${gradeBadgeHtml(s.grade || 'COMMON', true)} <span class="muted tiny">×${esc(s.quantity)}</span></div>
          <span class="muted tiny">${esc(s.totalCoins ?? s.unitPrice * s.quantity)} 金币 · ${esc(s.sellerName || '')} → ${esc(s.buyerName || '')}</span>
        </div>`,
      )
      .join('');
    body = `<div class="market-note muted tiny">花市挂单 72 小时有效，成交收取 ${Math.round((market.taxRate ?? 0.05) * 100)}% 手续费；只有高级与稀有品级可挂单。</div>
      <div class="section-head" style="margin-top:14px"><div><h3 style="margin:0">在售挂单</h3><p>${listings.length} 个挂单</p></div></div>
      <div class="stack" style="gap:10px">${listings.length ? listings.map((l) => listingCard(l, false)).join('') : '<div class="empty-state">花市暂时没有挂单</div>'}</div>
      ${myListings.length ? `<div class="section-head" style="margin-top:16px"><div><h3 style="margin:0">我的挂单</h3><p>${myListings.length} 个</p></div></div><div class="stack" style="gap:10px">${myListings.map((l) => listingCard(l, true)).join('')}</div>` : ''}
      <div class="section-head" style="margin-top:16px"><div><h3 style="margin:0">最近成交</h3></div></div>
      <div class="card">${sales || '<div class="muted tiny">暂无成交记录</div>'}</div>`;
  } else if (tab === 'auction') {
    const auctions = market.auctions || [];
    const legendaryItems = items.filter((item) => item.grade === 'LEGENDARY');
    const auctionCard = (a) => `<div class="card auction-card">
      <div class="bloom-card-head">
        <span class="bloom-art small">${flowerSvg(a.flowerKey, { grade: 'LEGENDARY' })}</span>
        <div class="bloom-meta">
          <strong>${esc(a.title || `${a.flowerName}·拍卖`)}</strong>
          <div class="row" style="gap:6px;flex-wrap:wrap">${gradeBadgeHtml('LEGENDARY')}<span class="muted tiny">${esc(a.flowerName)} · 品质 ${esc(a.quality ?? 100)}</span></div>
          <div class="muted tiny">当前价 ${esc(a.currentPrice)} 金币 · 出价 ${esc(a.bidCount ?? 0)} 次 · 最低加价 ${esc(a.minNextBid)}</div>
          <div class="muted tiny">${a.isMine ? '我的拍卖' : `卖家 ${esc(a.sellerName)}`} · 剩余 ${esc(formatRemaining((a.remainingSeconds || 0) * 1000))}</div>
          ${a.isLeading ? '<span class="badge green">我暂时领先</span>' : ''}
        </div>
      </div>
      <div class="row" style="margin-top:10px;flex-wrap:wrap;gap:8px">
        ${a.isMine
          ? `<button class="ghost-btn small-btn" data-action="cancel-auction" data-id="${esc(a.id)}">取消拍卖</button>`
          : `<input type="number" min="${esc(a.minNextBid)}" value="${esc(a.minNextBid)}" style="width:120px" data-bid-input="${esc(a.id)}" />
             <button class="primary-btn small-btn" data-action="bid-auction" data-id="${esc(a.id)}">出价</button>`}
      </div>
    </div>`;
    const createForm = legendaryItems.length
      ? `<div class="card lab-cross-card">
          <h4>发起顶级花拍卖</h4>
          <div class="lab-parent-grid">
            <label class="muted tiny">选择顶级花
              <select id="auction-flower">${legendaryItems.map((item) => `<option value="${esc(item.flowerKey)}">${esc(item.flowerName)}（×${esc(item.quantity)}）</option>`).join('')}</select>
            </label>
            <label class="muted tiny">起拍价（最低 ${esc(market.legendaryAuctionFloor ?? 2000)}）<input id="auction-start" type="number" min="${esc(market.legendaryAuctionFloor ?? 2000)}" value="${esc(market.legendaryAuctionFloor ?? 2000)}" /></label>
            <label class="muted tiny">持续小时<input id="auction-hours" type="number" min="1" max="72" value="24" /></label>
          </div>
          <label class="muted tiny" style="display:block;margin-top:8px">拍卖标题<input id="auction-title" type="text" maxlength="40" placeholder="例如：日冕牡丹·首绽" /></label>
          <div class="row" style="margin-top:10px;justify-content:flex-end"><button class="primary-btn small-btn" data-action="create-auction">发起拍卖</button></div>
        </div>`
      : '<div class="card subtle"><div class="muted tiny">只有顶级品级可以发起拍卖。通过三亲杂交、基因突变与月华营养液培育出顶级花后，可在这里拍卖。</div></div>';
    body = `<div class="market-note muted tiny">顶级花不可直接出售，仅可拍卖 / 收藏 / 赠送。起拍价不得低于 ${esc(market.legendaryAuctionFloor ?? 2000)} 金币。</div>
      <div class="section-head" style="margin-top:14px"><div><h3 style="margin:0">进行中的拍卖</h3><p>${auctions.length} 场</p></div></div>
      <div class="stack" style="gap:10px">${auctions.length ? auctions.map(auctionCard).join('') : '<div class="empty-state">暂时没有进行中的拍卖</div>'}</div>
      <div style="margin-top:14px">${createForm}</div>`;
  } else {
    const box = giftsData[giftBox] || { gifts: [], quota: {} };
    const gifts = box.gifts || [];
    const quota = box.quota || {};
    const friends = view.social?.friends || [];
    const friendOptions = friends.map((f) => `<option value="${esc(f.playerId)}">${esc(f.nickname)}</option>`).join('');
    const flowerOptions = items
      .map((item) => `<option value="${esc(item.flowerKey)}|${esc(item.grade)}">${esc(item.flowerName)} · ${esc(gradeName(item.grade))}（×${esc(item.quantity)}）</option>`)
      .join('');
    const giftCard = (g) => `<div class="card gift-card">
      <div class="bloom-card-head">
        <span class="bloom-art small">${flowerSvg(g.flowerKey, { grade: g.grade || 'COMMON' })}</span>
        <div class="bloom-meta">
          <strong>${esc(g.flowerName || flowerName(g.flowerKey))} ×${esc(g.quantity)}</strong>
          <div class="row" style="gap:6px;flex-wrap:wrap">${gradeBadgeHtml(g.grade || 'COMMON')}<span class="badge ${g.status === 'CLAIMED' ? 'green' : 'gold'}">${g.status === 'CLAIMED' ? '已领取' : '待领取'}</span></div>
          <div class="muted tiny">${g.direction === 'received' ? `来自 ${esc(g.senderName)}` : `送给 ${esc(g.recipientName)}`} · ${esc(formatTime(g.createdAt))}</div>
          ${g.cardTitle ? `<div class="gift-card-title">「${esc(g.cardTitle)}」</div>` : ''}
          ${g.message ? `<div class="muted tiny">“${esc(g.message)}”</div>` : ''}
          ${g.flowerLanguage ? `<div class="muted tiny">花语：${esc(g.flowerLanguage)}${g.vaseKey ? ` · 花器：${esc(g.vaseKey)}` : ''}${g.accessoryKey ? ` · 装饰：${esc(g.accessoryKey)}` : ''}</div>` : ''}
        </div>
        ${g.direction === 'received' && g.status !== 'CLAIMED'
          ? `<button class="primary-btn small-btn" data-action="claim-gift" data-id="${esc(g.id)}">领取</button>`
          : ''}
      </div>
    </div>`;
    const sendForm = friends.length && items.length
      ? `<div class="card lab-cross-card">
          <h4>赠送好友花朵</h4>
          <div class="lab-parent-grid">
            <label class="muted tiny">好友<select id="gift-friend">${friendOptions}</select></label>
            <label class="muted tiny">花朵<select id="gift-flower">${flowerOptions}</select></label>
            <label class="muted tiny">数量（最多 ${esc(quota.maxQuantity ?? 9)}）<input id="gift-qty" type="number" min="1" max="${esc(quota.maxQuantity ?? 9)}" value="1" /></label>
          </div>
          <div class="lab-parent-grid" style="margin-top:8px">
            <label class="muted tiny">贺卡标题<input id="gift-card" type="text" maxlength="30" placeholder="例如：月光之约" /></label>
            <label class="muted tiny">花器<select id="gift-vase"><option value="">无</option><option value="玻璃花器">玻璃花器</option><option value="陶土花器">陶土花器</option><option value="藤编花篮">藤编花篮</option></select></label>
            <label class="muted tiny">装饰<select id="gift-accessory"><option value="">无</option><option value="月光缎带">月光缎带</option><option value="蕾丝边">蕾丝边</option><option value="星辉吊坠">星辉吊坠</option></select></label>
          </div>
          <label class="muted tiny" style="display:block;margin-top:8px">祝福语<input id="gift-message" type="text" maxlength="120" placeholder="写一句想对好友说的话..." /></label>
          <div class="row between" style="margin-top:10px;flex-wrap:wrap;gap:8px">
            <span class="muted tiny">今日已送 ${esc(quota.sentToday ?? 0)} / ${esc(quota.sendLimit ?? 6)} 份 · 同一好友每日 ${esc(quota.sameFriendDailyLimit ?? 2)} 份</span>
            <button class="primary-btn small-btn" data-action="send-gift">赠送</button>
          </div>
        </div>`
      : `<div class="card subtle"><div class="muted tiny">${friends.length ? '花库为空，收获花朵后才能赠送。' : '还没有好友，先到好友页添加好友后才能赠礼。'}</div></div>`;
    body = `<div class="gift-box-switch">
        <button class="mode-btn${giftBox === 'received' ? ' active' : ''}" data-action="set-gift-box" data-box="received">收到的礼物</button>
        <button class="mode-btn${giftBox === 'sent' ? ' active' : ''}" data-action="set-gift-box" data-box="sent">送出的礼物</button>
      </div>
      <div class="muted tiny" style="margin:8px 0 10px">今日送出 ${esc(quota.sentToday ?? 0)} / ${esc(quota.sendLimit ?? 6)} · 今日收到 ${esc(quota.receivedToday ?? 0)} / ${esc(quota.receiveLimit ?? 12)}</div>
      <div class="stack" style="gap:10px;margin-bottom:14px">${gifts.length ? gifts.map(giftCard).join('') : `<div class="empty-state">${giftBox === 'received' ? '还没有收到礼物' : '还没有送出礼物'}</div>`}</div>
      ${sendForm}`;
  }

  return `<div class="app-page market-page">
    <div class="section-head"><div><h2>花市与赠礼</h2><p>分级花库 · 花店收购 · 分解星辰 · 花市挂单 · 顶级拍卖 · 好友赠花</p></div></div>
    ${announceHtml}
    <div class="market-tabs">${tabs.map(([key, label]) => `<button class="market-tab${tab === key ? ' active' : ''}" data-action="market-tab" data-tab="${key}">${label}</button>`).join('')}</div>
    ${body}
  </div>`;
}

// ================= 更多 =================

function accountInfo(view) {
  const acc = view?.account || null;
  const profile = view?.social?.profile || {};
  const isDemo = typeof mode !== 'undefined' && mode === 'demo';
  const kind = isDemo ? 'DEMO' : acc?.kind || 'GUEST';
  const isGuest = isDemo || kind === 'GUEST';
  return {
    isDemo,
    isGuest,
    kind,
    username: acc?.username || null,
    email: acc?.email || null,
    nickname: profile.nickname || acc?.nickname || acc?.username || '游客花匠',
    friendCode: profile.friendCode || acc?.friendCode || '',
    playerId: profile.playerId || acc?.playerId || '',
    level: profile.level || 1,
  };
}

function renderTaskCenter(view) {
  const quests = view.progression?.quests || [];
  const claimableQuests = quests.filter((q) => q.unlocked && !q.claimed && q.canClaim).length;
  const activeOrders = view.orders?.activeOrders || [];
  const orderReady = activeOrders.filter((o) => o.canComplete).length;
  const tutorial = view.tutorial || {};
  const achSummary = view.achievements?.summary || {};
  const codexProgress = view.codex?.progress || {};
  const shortcuts = [
    ['codex', '📖', tr('花种图鉴'), tr('{n} / {t} 种', { n: codexProgress.discovered ?? 0, t: codexProgress.total ?? 0 })],
    ['tutorial', '🧭', tr('新手引导'), tr(TUTORIAL_STATUS_LABELS[tutorial.status] || '进行中')],
    ['achievements', '🎖', tr('成就'), tr('{n} 已解锁', { n: achSummary.unlocked ?? 0 })],
    ['events', '🎉', tr('活动与赛季'), tr('积分里程碑')],
  ];
  return `<div class="app-page task-page">
    ${pageBanner('ui/collection-banner.jpg', tr('任务中心'), tr('主线任务可领取 {n} 个 · 订单可交付 {m} 个 · 花种图鉴 {d} / {t} 种', { n: claimableQuests, m: orderReady, d: codexProgress.discovered ?? 0, t: codexProgress.total ?? 0 }))}
    <div class="task-shortcuts">${shortcuts
      .map(
        ([tab, icon, title, desc]) => `<button class="task-shortcut" data-action="goto-tab" data-tab="${tab}">
          <span class="task-shortcut-icon">${icon}</span>
          <span><strong>${esc(title)}</strong><em>${esc(desc)}</em></span>
        </button>`,
      )
      .join('')}</div>
    ${renderOrders(view)}
    ${renderProgression(view)}
  </div>`;
}

function renderMore(view) {
  const profile = view.social?.profile || {};
  const account = accountInfo(view);
  const unread = Number(view.notifications?.unreadCount || 0);
  const links = [
    ['tasks', '✅', '任务中心', '花艺订单、主线任务与成长目标'],
    ['codex', '📖', '花种图鉴', '查看已收录花种与五星/钻石图鉴'],
    ['market', '💰', '花市与赠礼', '出售、分解、挂单、拍卖与好友赠花'],
    ['orders', '📦', '花艺订单', '交付花朵换取金币与星辰'],
    ['leaderboard', '🏆', '排行榜', '等级、图鉴、订单与收获榜单'],
    ['events', '🎉', '活动与赛季', '积分里程碑与赛季奖励'],
    ['notifications', '🔔', `通知中心${unread ? ` (${unread})` : ''}`, '好友请求、花园互动与公告'],
    ['tutorial', '🧭', tr('新手引导'), tr('7 步快速熟悉花园玩法')],
    ['achievements', '🎖', '成就', '完成成就领取奖励'],
    ['progression', '🗺', '主线任务', '推进主线获取经验与奖励'],
    ['ledger', '📒', '账本', '查看所有钱包流水'],
  ];
  const linkRows = links
    .map(
      ([tab, icon, title, desc]) => `<button class="more-link" data-action="goto-tab" data-tab="${tab}">
        <span class="more-link-icon">${icon}</span>
        <span class="more-link-text"><strong>${esc(title)}</strong><em>${esc(desc)}</em></span>
        <span class="more-link-arrow">›</span>
      </button>`,
    )
    .join('');
  const accountBadge = account.isGuest
    ? '<span class="badge gold">游客账号</span>'
    : '<span class="badge green">正式账号</span>';
  const accountDetail = account.isGuest
    ? '游客进度仅保存在本设备，绑定账号后可跨设备登录并保留花园进度'
    : `${account.username ? `@${esc(account.username)}` : '已登录'}${account.email ? ` · ${esc(account.email)}` : ''}`;
  return `<div class="app-page more-page">
    <div class="card more-profile account-hero-card">
      <div class="account-hero-main">
        <div class="account-avatar lg">${account.isGuest ? '🌱' : '🌸'}</div>
        <div style="flex:1;min-width:0">
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
            <strong style="font-size:16px">${esc(account.nickname)}</strong>
            <span class="badge blue">Lv.${esc(account.level)}</span>
            ${accountBadge}
          </div>
          <div class="muted tiny" style="margin-top:4px">${accountDetail}</div>
          <div class="muted tiny" style="margin-top:2px">好友码 ${esc(account.friendCode || profile.friendCode || '-')} · ${esc(profile.title || '花园新手')}</div>
        </div>
      </div>
      <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:12px">
        <button class="primary-btn small-btn" data-action="open-auth">${account.isGuest ? '登录 / 注册 / 绑定' : '账号中心'}</button>
        <button class="ghost-btn small-btn" data-action="goto-tab" data-tab="social">我的好友</button>
      </div>
    </div>
    <div class="card more-list">${linkRows}</div>
  </div>`;
}

// ================= 弹层：账号 / 场景详情 / 场景图鉴 / 收获揭示 / 花库操作 =================

function authResendLabel(modal) {
  const remain = modal?.resendUntil ? Math.ceil((modal.resendUntil - Date.now()) / 1000) : 0;
  return remain > 0 ? `${remain}s 后重发` : '发送验证码';
}

function renderAuthModal(view) {
  const modal = window.authModal;
  if (!modal) return '';
  const acc = accountInfo(view);
  const tab = modal.tab || 'account';
  const resendRemain = modal.resendUntil ? Math.ceil((modal.resendUntil - Date.now()) / 1000) : 0;
  const titles = {
    account: ['账号中心', '管理登录状态与账号绑定'],
    login: ['登录账号', '使用用户名或邮箱登录，跨设备同步花园进度'],
    register: ['注册全新账号', '验证邮箱后创建全新花园（含 3 颗新手种子）'],
    bind: ['注册正式账号 · 保留当前进度', '绑定后立即领取注册礼，并可在其他设备登录'],
    reset: ['重置密码', '通过邮箱验证码设置新密码'],
  };
  const icons = { account: '👤', login: '🔑', register: '✨', bind: '🔗', reset: '📮' };
  const [title, subtitle] = titles[tab] || titles.account;
  const messageHtml = modal.error
    ? `<div class="auth-message error" id="auth-message">${esc(modal.error)}</div>`
    : modal.info
      ? `<div class="auth-message success" id="auth-message">${esc(modal.info)}</div>`
      : '<div class="auth-message" id="auth-message"></div>';
  const tabsBar = tab === 'account'
    ? ''
    : `<div class="auth-tabs">
        <button class="auth-tab${tab === 'login' ? ' active' : ''}" data-action="auth-tab" data-tab="login">登录</button>
        <button class="auth-tab${tab === 'register' ? ' active' : ''}" data-action="auth-tab" data-tab="register">注册</button>
        <button class="auth-tab${tab === 'bind' ? ' active' : ''}" data-action="auth-tab" data-tab="bind">注册/绑定</button>
      </div>`;
  const codeRow = (purpose) => `<div class="auth-code-row">
      <input id="auth-code" class="auth-input" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="6 位邮箱验证码" />
      <button type="button" class="ghost-btn small-btn auth-code-btn" id="auth-send-code-btn" data-action="auth-send-code" data-purpose="${purpose}"${resendRemain > 0 ? ' disabled' : ''}>${resendRemain > 0 ? `${resendRemain}s 后重发` : '发送验证码'}</button>
    </div>`;

  let body = '';
  if (tab === 'account') {
    const statusRows = acc.isGuest
      ? `<div class="auth-info-row"><span>账号类型</span><strong>游客账号（仅本设备）</strong></div>
         <div class="auth-info-row"><span>好友码</span><strong>${esc(acc.friendCode || '-')}</strong></div>`
      : `<div class="auth-info-row"><span>账号类型</span><strong>正式账号</strong></div>
         <div class="auth-info-row"><span>用户名</span><strong>${esc(acc.username || '-')}</strong></div>
         <div class="auth-info-row"><span>邮箱</span><strong>${esc(acc.email || '-')}</strong></div>
         <div class="auth-info-row"><span>好友码</span><strong>${esc(acc.friendCode || '-')}</strong></div>`;
    const actions = acc.isGuest
      ? `<div class="auth-reward-pack">
           <div class="auth-reward-head">🎁 正式玩家注册礼</div>
           <div class="auth-reward-chips">
             <span>🪙 金币 +300</span><span>✨ 星辰 +30</span><span>🌱 种子 ×3</span>
           </div>
           <div class="auth-reward-note">全端统一 1 倍速生长；注册可永久保存花园进度并跨设备登录。</div>
         </div>
         <button class="primary-btn auth-submit-btn" data-action="auth-tab" data-tab="bind">注册正式账号 · 领取注册礼</button>
         <div class="auth-split-actions">
           <button class="ghost-btn small-btn" data-action="auth-tab" data-tab="login">登录已有账号</button>
           <button class="ghost-btn small-btn" data-action="auth-tab" data-tab="register">注册全新账号</button>
         </div>`
      : `<div class="auth-tip">当前已登录正式账号，花园进度会自动同步到后台。</div>
         <button class="primary-btn auth-submit-btn" data-action="close-modal">继续游戏</button>
         <div class="auth-split-actions">
           <button class="ghost-btn small-btn" data-action="auth-tab" data-tab="login">切换账号</button>
           <button class="ghost-btn small-btn danger-btn" data-action="auth-logout">退出登录</button>
         </div>`;
    body = `<div class="auth-account-card">
        <div class="account-avatar lg">${acc.isGuest ? '🌱' : '🌸'}</div>
        <div style="flex:1;min-width:0">
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
            <strong style="font-size:16px">${esc(acc.nickname)}</strong>
            <span class="badge ${acc.isGuest ? 'gold' : 'green'}">${acc.isGuest ? '游客账号' : '正式账号'}</span>
          </div>
          <div class="auth-info-list">${statusRows}</div>
        </div>
      </div>
      ${actions}`;
  } else if (tab === 'login') {
    body = `<form class="auth-form" onsubmit="return false">
        <label class="auth-field"><span>用户名或邮箱</span>
          <input id="auth-account" class="auth-input" type="text" autocomplete="username" placeholder="输入用户名或邮箱" value="${esc(modal.prefillAccount || '')}" />
        </label>
        <label class="auth-field"><span>密码</span>
          <input id="auth-password" class="auth-input" type="password" autocomplete="current-password" placeholder="输入登录密码" />
        </label>
        <div class="auth-form-row"><button type="button" class="auth-link" data-action="auth-tab" data-tab="reset">忘记密码？</button></div>
        ${messageHtml}
        <button type="button" class="primary-btn auth-submit-btn" data-action="auth-submit">登录</button>
        <div class="auth-foot">还没有正式账号？<button type="button" class="auth-link" data-action="auth-tab" data-tab="register">立即注册</button>${acc.isGuest ? '，或<button type="button" class="auth-link" data-action="auth-tab" data-tab="bind">绑定当前游客</button>' : ''}</div>
      </form>`;
  } else if (tab === 'register') {
    body = `<form class="auth-form" onsubmit="return false">
        <label class="auth-field"><span>用户名</span>
          <input id="auth-username" class="auth-input" type="text" autocomplete="username" maxlength="20" placeholder="3-20 位字母、数字或下划线" />
        </label>
        <label class="auth-field"><span>邮箱</span>
          <input id="auth-email" class="auth-input" type="email" autocomplete="email" placeholder="用于接收验证码和找回密码" />
        </label>
        <div class="auth-field"><span>邮箱验证码</span>${codeRow('REGISTER')}</div>
        <label class="auth-field"><span>设置密码</span>
          <input id="auth-password" class="auth-input" type="password" autocomplete="new-password" placeholder="8-64 位密码" />
        </label>
        ${messageHtml}
        <button type="button" class="primary-btn auth-submit-btn" data-action="auth-submit">注册并登录</button>
        <div class="auth-foot">已有账号？<button type="button" class="auth-link" data-action="auth-tab" data-tab="login">去登录</button></div>
        ${acc.isGuest ? '<div class="auth-tip small">注册全新账号会获得 3 颗新手种子并开启新花园；想保留当前游客的神秘种子和进度，请使用「注册/绑定」。</div>' : ''}
      </form>`;
  } else if (tab === 'bind') {
    body = !acc.isGuest
      ? `<div class="auth-tip">当前已是正式账号，无需重复绑定。</div><button class="primary-btn auth-submit-btn" data-action="close-modal">返回花园</button>`
      : `<form class="auth-form" onsubmit="return false">
        <div class="auth-reward-pack">
          <div class="auth-reward-head">🎁 注册正式账号即得</div>
          <div class="auth-reward-chips">
            <span>🪙 金币 +300</span><span>✨ 星辰 +30</span><span>🌱 种子 ×3（星尘豌豆 / 月铃花 / 金阳蕾丝）</span>
          </div>
          <div class="auth-reward-note">保留当前游客花园的全部进度，正式成为注册玩家，可跨设备登录同步。</div>
        </div>
        <label class="auth-field"><span>用户名</span>
          <input id="auth-username" class="auth-input" type="text" autocomplete="username" maxlength="20" placeholder="3-20 位字母、数字或下划线" />
        </label>
        <label class="auth-field"><span>邮箱</span>
          <input id="auth-email" class="auth-input" type="email" autocomplete="email" placeholder="用于接收验证码和登录" />
        </label>
        <div class="auth-field"><span>邮箱验证码</span>${codeRow('BIND')}</div>
        <label class="auth-field"><span>设置密码</span>
          <input id="auth-password" class="auth-input" type="password" autocomplete="new-password" placeholder="8-64 位密码" />
        </label>
        ${messageHtml}
        <button type="button" class="primary-btn auth-submit-btn" data-action="auth-submit">绑定并领取正式玩家礼包</button>
      </form>`;
  } else if (tab === 'reset') {
    body = `<form class="auth-form" onsubmit="return false">
        <label class="auth-field"><span>注册邮箱</span>
          <input id="auth-email" class="auth-input" type="email" autocomplete="email" placeholder="输入注册时使用的邮箱" />
        </label>
        <div class="auth-field"><span>邮箱验证码</span>${codeRow('RESET')}</div>
        <label class="auth-field"><span>新密码</span>
          <input id="auth-password" class="auth-input" type="password" autocomplete="new-password" placeholder="8-64 位新密码" />
        </label>
        ${messageHtml}
        <button type="button" class="primary-btn auth-submit-btn" data-action="auth-submit">重置密码</button>
        <div class="auth-foot"><button type="button" class="auth-link" data-action="auth-tab" data-tab="login">‹ 返回登录</button></div>
      </form>`;
  }

  return `<div class="modal app-modal auth-modal" data-modal="auth">
    <div class="modal-card auth-modal-card">
      <div class="auth-head">
        <div class="auth-head-icon">${icons[tab] || '👤'}</div>
        <div style="flex:1;min-width:0">
          <h3 class="auth-title">${title}</h3>
          <p class="auth-subtitle">${subtitle}</p>
        </div>
        <button class="panel-close" data-action="close-modal" aria-label="关闭">✕</button>
      </div>
      ${tabsBar}
      <div class="auth-body">${body}</div>
    </div>
  </div>`;
}

function renderModals(view) {
  let html = '';
  const zone = window.currentZone || 'main';
  const { level, tier, tierInfo } = sceneWorldInfo(view);

  if (window.authModal) {
    html += renderAuthModal(view);
  }

  if (window.rewardReveal) {
    const reward = window.rewardReveal;
    const seedChips = (reward.seeds || [])
      .map((seed) => `<span class="reward-chip seed"><i>🌱</i>${esc(seed.name || seed.key)} ×${esc(seed.count ?? 1)}</span>`)
      .join('');
    html += `<div class="modal app-modal reward-modal" data-modal="reward">
      <div class="modal-card reward-card">
        <div class="reward-glow" aria-hidden="true"></div>
        <div class="guide-eyebrow">正式玩家注册礼</div>
        <div class="reward-seal">🌸</div>
        <h2 style="margin:2px 0 6px">欢迎成为正式花匠！</h2>
        <p class="reward-sub">注册礼已送到你的仓库，花园进度永久保存并支持跨设备同步。</p>
        <div class="reward-chips">
          <span class="reward-chip coin"><i>🪙</i>金币 +${esc(reward.coins ?? 0)}</span>
          <span class="reward-chip star"><i>✨</i>星辰 +${esc(reward.stardust ?? 0)}</span>
          ${seedChips || '<span class="reward-chip seed"><i>🌱</i>种子 ×3</span>'}
        </div>
        <button class="primary-btn reward-btn" data-action="close-reward">收下礼物，继续种花</button>
      </div>
    </div>`;
  }

  if (window.shopConfirmItem) {
    const confirm = window.shopConfirmItem;
    const item = (view.shop?.items || []).find((entry) => entry.key === confirm.key);
    if (item) {
      const price = Number(item.price);
      const currencyLabel = CURRENCY_LABELS[item.currency] || item.currency;
      const qty = Math.max(1, Number(confirm.quantity) || 1);
      html += `<div class="modal app-modal" data-modal="shop-confirm">
        <div class="modal-card" style="width:min(380px, calc(100vw - 32px));padding:18px">
          <div class="row between"><h3 style="margin:0">确认购买</h3><button class="panel-close" data-action="close-modal" aria-label="关闭">✕</button></div>
          <div class="flower-head" style="margin:12px 0 8px">
            ${item.flowerKey ? `<span class="flower-avatar shop-icon">${flowerSvg(item.flowerKey)}</span>` : item.itemType === 'DECORATION' ? `<span class="flower-avatar shop-icon">${decorationSvg(item.key)}</span>` : `<span class="badge blue">${esc(SHOP_ITEM_TYPE_LABELS[item.itemType] || item.itemType)}</span>`}
            <div><strong>${esc(item.name)}</strong><div class="muted tiny">${esc(item.description || '')}</div></div>
          </div>
          <div class="muted tiny" style="line-height:1.7">单价：${esc(price)} ${esc(currencyLabel)} · 数量：${qty}<br>合计：<strong style="color:#ffe3a3">${esc(price * qty)} ${esc(currencyLabel)}</strong></div>
          <div class="row" style="margin-top:14px;justify-content:flex-end;gap:8px">
            <button class="ghost-btn small-btn" data-action="close-modal">取消</button>
            <button class="primary-btn small-btn" data-action="confirm-buy">确认购买</button>
          </div>
        </div>
      </div>`;
    }
  }

  if (window.labClaimResult) {
    const res = window.labClaimResult;
    const resultType = res.result || (res.seed ? 'SUCCESS' : 'FAIL');
    const seed = res.seed || res.seedData || null;
    const speciesKey = seed?.speciesKey || seed?.flowerKey || res.offspringKey || 'stardust_pea';
    const grade = seed?.grade || res.grade || 'COMMON';
    const success = resultType === 'SUCCESS' && seed;
    html += `<div class="modal app-modal" data-modal="lab-claim-result">
      <div class="modal-card lab-claim-card">
        <div class="guide-eyebrow">${success ? '培育成功' : '培育结果'}</div>
        <div class="lab-claim-art">${flowerSvg(speciesKey, { stage: success ? 'bloom' : 'sprout', grade })}</div>
        <h2 style="margin:4px 0 6px">${success ? '新种子已入库！' : '这次杂交没有成功'}</h2>
        ${success
          ? `<div class="muted tiny" style="margin-bottom:6px">获得「${esc(flowerName(speciesKey))}」种子 ${gradeBadgeHtml(grade)}</div><div class="muted tiny">已放入「我的种子」，可以前往花园播种。</div>`
          : `<div class="muted tiny">${esc(res.message || '下次成功率会更高，继续加油！')}</div>`}
        <div class="row" style="margin-top:14px;justify-content:center;gap:8px;flex-wrap:wrap">
          ${success ? '<button class="ghost-btn small-btn" data-action="lab-view-seeds">查看我的种子</button>' : ''}
          <button class="primary-btn small-btn" data-action="close-modal">${success ? '继续培育' : '知道了'}</button>
        </div>
      </div>
    </div>`;
  }

  if (window.labHelpOpen) {
    html += `<div class="modal app-modal" data-modal="lab-help">
      <div class="modal-card" style="width:min(680px, calc(100vw - 24px));max-height:82vh;overflow:auto;padding:18px">
        <div class="row between"><h3 style="margin:0">🧬 遗传实验室 · 玩法说明</h3><button class="panel-close" data-action="close-modal" aria-label="关闭">✕</button></div>
        <div class="muted tiny" style="margin:4px 0 12px">选亲本 → 选道具 → 开始培育 → 到点领取种子；第一次进入实验室会自动弹出高亮引导。</div>
        <div class="lab-help-grid">
          <div class="lab-help-card"><h4>① 基础操作</h4><ul>
            <li>在「花朵库存」查看可用花朵。</li>
            <li>选择亲本 A / B（可选 C 三亲杂交），同种自交需要 2 朵库存。</li>
            <li>点击「开始培育」消耗金币，到点在「培育中的胚珠」领取。</li>
          </ul></div>
          <div class="lab-help-card"><h4>② 亲本与道具</h4><ul>
            <li>母本决定株型与主色，父本影响副色与瓣形。</li>
            <li>花粉稳定剂、基因催化剂、星辉稳定剂、月华营养液可提升成功率或稀有品级权重。</li>
            <li>没有道具也可以培育；道具可在商店「杂交道具」分类购买。</li>
          </ul></div>
          <div class="lab-help-card"><h4>③ 品级与保底</h4><ul>
            <li>品级：普通 / 高级 / 稀有 / 顶级。</li>
            <li>三亲杂交、基因突变、星辉稳定剂与月华营养液会提高稀有与顶级概率。</li>
            <li>连续失败会累积保底，下次成功率逐步提升。</li>
          </ul></div>
          <div class="lab-help-card"><h4>④ 常见问题</h4><ul>
            <li>培育完成会有待领取横幅与红点提醒。</li>
            <li>领取成功会弹出庆祝提示，种子进入「我的种子」。</li>
            <li>加速培育消耗道具「速生花露」，可在商店购买。</li>
          </ul></div>
        </div>
        <div class="row" style="margin-top:14px;justify-content:flex-end;gap:8px;flex-wrap:wrap">
          <button class="ghost-btn small-btn" data-action="replay-lab-guide">重播新手引导</button>
          <button class="primary-btn small-btn" data-action="close-modal">知道了</button>
        </div>
      </div>
    </div>`;
  }

  if (window.sceneDetailOpen) {
    const meta = SCENE_EFFECTS[zone] || SCENE_EFFECTS.main;
    const nextText = tierInfo.nextLevel
      ? `升至 Lv.${tierInfo.nextLevel} 解锁「${tierInfo.nextName}」场景外观`
      : '已解锁最高档传奇场景外观';
    html += `<div class="modal app-modal" data-modal="scene-detail">
      <div class="modal-card scene-detail-card" style="background-image:linear-gradient(180deg, rgba(8,22,16,0.3), rgba(8,22,16,0.95)), url('${sceneBackgroundUrl(zone, tier)}')">
        <div class="row between"><h3 style="margin:0">${meta.icon} ${esc(sceneDisplayName(zone, tier))}</h3><button class="panel-close" data-action="close-modal" aria-label="关闭">✕</button></div>
        <div class="muted tiny" style="margin-top:4px">${esc(SCENE_ZONE_TITLES[zone])} · Lv.${tier} ${esc(tierInfo.name)} · 当前等级 Lv.${level}</div>
        <p style="margin:10px 0 6px">${esc(meta.tagline)}</p>
        <ul class="scene-effect-list">${(meta.effects || []).map((e) => `<li>${esc(e)}</li>`).join('')}</ul>
        <div class="muted tiny">${esc(nextText)}</div>
        <div class="row" style="margin-top:12px;justify-content:flex-end;gap:8px">
          <button class="ghost-btn small-btn" data-action="open-scene-gallery">查看场景图鉴</button>
          <button class="primary-btn small-btn" data-action="close-modal">知道了</button>
        </div>
      </div>
    </div>`;
  }

  if (window.sceneGalleryOpen) {
    const cards = SCENE_ZONES.map((z) => {
      const meta = SCENE_EFFECTS[z] || SCENE_EFFECTS.main;
      const tiers = SCENE_TIERS.map((def) => {
        const unlocked = def.tier <= tier;
        return `<div class="gallery-tier${unlocked ? '' : ' locked'}" style="background-image:url('${sceneBackgroundUrl(z, def.tier)}')">
          <span class="gallery-tier-badge">Lv.${def.tier} · ${esc(def.name)}</span>
          <span class="gallery-tier-name">${esc(sceneDisplayName(z, def.tier))}</span>
          ${unlocked ? '' : `<span class="gallery-lock">Lv.${def.minLevel} 解锁</span>`}
        </div>`;
      }).join('');
      return `<div class="gallery-zone">
        <div class="row between" style="flex-wrap:wrap;gap:6px"><strong>${meta.icon} ${esc(SCENE_ZONE_TITLES[z])}</strong><span class="muted tiny">${esc(meta.tagline)}</span></div>
        <div class="gallery-tier-grid">${tiers}</div>
      </div>`;
    }).join('');
    html += `<div class="modal app-modal" data-modal="scene-gallery">
      <div class="modal-card wide gallery-card">
        <div class="row between"><h3 style="margin:0">🖼 场景图鉴</h3><button class="panel-close" data-action="close-modal" aria-label="关闭">✕</button></div>
        <div class="muted tiny" style="margin:4px 0 12px">等级越高场景越豪华：Lv.1 初芽 / Lv.10 繁盛 / Lv.20 华彩 / Lv.32 璀璨 / Lv.45 传奇 · 当前 Lv.${level} ${esc(tierInfo.name)}</div>
        ${cards}
      </div>
    </div>`;
  }

  if (window.harvestReveal) {
    const r = window.harvestReveal;
    html += `<div class="modal app-modal" data-modal="harvest-reveal">
      <div class="modal-card reveal-card grade-${String(r.grade).toLowerCase()}">
        <div class="muted tiny">收获揭示</div>
        <div class="reveal-art">${flowerSvg(r.flowerKey, { grade: r.grade, traits: r.traits || null, animated: true })}</div>
        <h2 style="margin:6px 0 4px">${esc(r.flowerName || flowerName(r.flowerKey))}</h2>
        <div class="reveal-grade">${gradeBadgeHtml(r.grade)}${gradeStarsHtml(r.grade)}</div>
        <div class="muted tiny" style="margin-top:4px">品质 ${esc(r.quality ?? '-')} · 金币 +${esc(r.rewardCoins ?? 0)}</div>
        ${(r.reasons || []).length ? `<ul class="reveal-reasons">${r.reasons.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${view.account?.isGuest
          ? `<div class="reveal-cta">
              <div class="reveal-cta-text">🎁 注册正式账号，立得 300 金币 + 30 星辰 + 3 颗种子</div>
              <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap">
                <button class="ghost-btn small-btn" data-action="close-modal">先看看我的花</button>
                <button class="primary-btn small-btn" data-action="open-bind">注册领奖励</button>
              </div>
            </div>`
          : `<button class="primary-btn" data-action="close-modal" style="margin-top:10px">收下</button>`}
      </div>
    </div>`;
  }

  if (window.bloomActionItem) {
    const a = window.bloomActionItem;
    const grade = parseGrade(a.grade);
    const friends = view.social?.friends || [];
    const friendOptions = friends.map((f) => `<option value="${esc(f.playerId)}">${esc(f.nickname)}</option>`).join('');
    const actionTabs = [];
    if (grade !== 'LEGENDARY') actionTabs.push('sell', 'decompose');
    if (grade === 'UNCOMMON' || grade === 'RARE') actionTabs.push('list');
    if (grade === 'LEGENDARY') actionTabs.push('auction');
    actionTabs.push('gift');
    const active = window.bloomActionTab && actionTabs.includes(window.bloomActionTab)
      ? window.bloomActionTab
      : actionTabs[0];
    const tabLabels = { sell: '花店出售', decompose: '分解星辰', list: '挂花市', auction: '拍卖', gift: '赠送好友' };
    let form = '';
    if (active === 'sell') {
      form = `<div class="bloom-form">
        <label>出售数量（最多 ${esc(a.quantity)}）<input id="sell-qty" type="number" min="1" max="${esc(a.quantity)}" value="1" /></label>
        <div class="muted tiny">花店收购单价 ${esc(a.unitPrice ?? 0)} 金币（按品级、品种与当日行情浮动）</div>
        <button class="primary-btn small-btn" data-action="sell-flower" data-key="${esc(a.flowerKey)}" data-grade="${esc(grade)}">确认出售</button>
      </div>`;
    } else if (active === 'decompose') {
      form = `<div class="bloom-form">
        <label>分解数量（最多 ${esc(a.quantity)}）<input id="decompose-qty" type="number" min="1" max="${esc(a.quantity)}" value="1" /></label>
        <div class="muted tiny">每朵可分解为 ${esc(GRADE_META[grade].decomposeStardust)} 星辰，星辰可在商店兑换月华营养液与护种罩。</div>
        <button class="primary-btn small-btn" data-action="decompose-flower" data-key="${esc(a.flowerKey)}" data-grade="${esc(grade)}">确认分解</button>
      </div>`;
    } else if (active === 'list') {
      form = `<div class="bloom-form">
        <label>挂单数量（最多 ${esc(a.quantity)}）<input id="list-qty" type="number" min="1" max="${esc(a.quantity)}" value="1" /></label>
        <label>单价（金币）<input id="list-price" type="number" min="1" value="${esc(Math.max(1, Math.round(Number(a.unitPrice || 1) * 1.3)))}" /></label>
        <div class="muted tiny">挂单 72 小时有效，成交收取 5% 手续费；下架会退回花朵。</div>
        <button class="primary-btn small-btn" data-action="create-listing" data-key="${esc(a.flowerKey)}" data-grade="${esc(grade)}">确认挂单</button>
      </div>`;
    } else if (active === 'auction') {
      form = `<div class="bloom-form">
        <label>起拍价（最低 2000 金币）<input id="auction-start" type="number" min="2000" value="2000" /></label>
        <label>持续小时<input id="auction-hours" type="number" min="1" max="72" value="24" /></label>
        <label>拍卖标题<input id="auction-title" type="text" maxlength="40" placeholder="例如：日冕牡丹·首绽" /></label>
        <div class="muted tiny">顶级花仅可拍卖 / 收藏 / 赠送，不可直接出售或分解。</div>
        <button class="primary-btn small-btn" data-action="create-auction" data-key="${esc(a.flowerKey)}">确认发起拍卖</button>
      </div>`;
    } else {
      form = friends.length
        ? `<div class="bloom-form">
          <label>好友<select id="gift-friend">${friendOptions}</select></label>
          <label>数量（最多 ${esc(a.quantity)}）<input id="gift-qty" type="number" min="1" max="${esc(a.quantity)}" value="1" /></label>
          <label>贺卡标题<input id="gift-card" type="text" maxlength="30" placeholder="例如：月光之约" /></label>
          <label>花器<select id="gift-vase"><option value="">无</option><option value="玻璃花器">玻璃花器</option><option value="陶土花器">陶土花器</option><option value="藤编花篮">藤编花篮</option></select></label>
          <label>装饰<select id="gift-accessory"><option value="">无</option><option value="月光缎带">月光缎带</option><option value="蕾丝边">蕾丝边</option><option value="星辉吊坠">星辉吊坠</option></select></label>
          <label>祝福语<input id="gift-message" type="text" maxlength="120" placeholder="写一句想对好友说的话..." /></label>
          <button class="primary-btn small-btn" data-action="send-gift" data-key="${esc(a.flowerKey)}" data-grade="${esc(grade)}">确认赠送</button>
        </div>`
        : '<div class="muted tiny">还没有好友，先到好友页添加好友后才能赠礼。</div>';
    }
    html += `<div class="modal app-modal" data-modal="bloom-action">
      <div class="modal-card bloom-action-card">
        <div class="row between"><h3 style="margin:0">花库操作</h3><button class="panel-close" data-action="close-modal" aria-label="关闭">✕</button></div>
        <div class="bloom-card-head" style="margin-top:8px">
          <span class="bloom-art">${flowerSvg(a.flowerKey, { grade })}</span>
          <div class="bloom-meta">
            <strong>${esc(flowerName(a.flowerKey))} ×${esc(a.quantity)}</strong>
            <div class="row" style="gap:6px;flex-wrap:wrap">${gradeBadgeHtml(grade)}${gradeStarsHtml(grade)}</div>
            <div class="muted tiny">${grade === 'LEGENDARY' ? '顶级花仅可拍卖 / 收藏 / 赠送' : `花店单价 ${esc(a.unitPrice ?? 0)} 金币`}</div>
          </div>
        </div>
        <div class="bloom-action-tabs">${actionTabs.map((t) => `<button class="filter-chip${active === t ? ' active' : ''}" data-action="bloom-action-tab" data-tab="${t}">${tabLabels[t]}</button>`).join('')}</div>
        ${form}
      </div>
    </div>`;
  }

  return html;
}
