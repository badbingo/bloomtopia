// 页面渲染
function pageBanner(image, title, subtitle) {
  return `<div class="page-banner" style="background-image:url('./assets/${image}')"><div><h2>${esc(title)}</h2><p>${esc(subtitle)}</p></div></div>`;
}

function rarityClass(rarity) {
  return { COMMON: 'gray', UNCOMMON: 'green', RARE: 'blue', LEGENDARY: 'gold' }[rarity] || 'gray';
}

function renderWallet(wallet) {
  if (!wallet) return '<span class="wallet-chip">未连接</span>';
  const items = [
    ['coins', '金币', wallet.coins],
    ['petals', '花瓣', wallet.petals],
    ['dew', '露水', wallet.dew],
    ['stardust', '星尘', wallet.stardust],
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
  if (!window.selectedFlowerKey) window.selectedFlowerKey = '';
}

function gardenPlotPosition(index) {
  const row = Math.floor(index / 2); // 0 底排，2 顶排
  const col = index % 2;
  const top = [65.5, 54, 42.5][Math.min(2, row)] ?? 54;
  const left = col === 0 ? 30 : 70;
  return { left, top };
}

function renderGarden(view, mode) {
  const flowers = view.garden.flowers || [];
  const plotsData = view.garden.plots || [];
  if (!window.selectedFlowerKey && flowers.length) window.selectedFlowerKey = flowers[0].key;
  if (window.selectedPlotIndex !== null && !plotsData.some((p) => p.index === window.selectedPlotIndex)) {
    window.selectedPlotIndex = null;
  }
  const selectedPlot = window.selectedPlotIndex === null ? null : plotsData.find((p) => p.index === window.selectedPlotIndex);
  const now = currentNow();

  const scenePlots = plotsData
    .map((plot) => {
      const index = plot.index;
      const pos = gardenPlotPosition(index);
      const selected = window.selectedPlotIndex === index;
      const style = `left:${pos.left}%;top:${pos.top}%`;
      if (!plot.job) {
        return `<button class="garden-plot empty${selected ? ' selected' : ''}" style="${style}" data-action="select-plot" data-plot="${index}" aria-label="地块 ${index + 1} 空地">
          <img class="garden-bed" src="./assets/garden-bed.png" alt="" draggable="false">
          <span class="plot-plus">+</span>
          <span class="plot-badge">空地 · 点击播种</span>
        </button>`;
      }
      const job = plot.job;
      const started = new Date(job.startedAt).getTime();
      const finishes = new Date(job.finishesAt).getTime();
      const remaining = Math.max(0, finishes - now);
      const total = Math.max(1, finishes - started);
      const percent = Math.min(100, Math.max(0, ((now - started) / total) * 100));
      const ready = remaining <= 0;
      const stage = ready || percent >= 86 ? 'bloom' : percent >= 42 ? 'bud' : percent >= 12 ? 'sprout' : 'seed';
      const rarity = flowerVisualFor(job.flowerKey).rarity;
      return `<button class="garden-plot${selected ? ' selected' : ''}${ready ? ' ready' : ''}" style="${style}" data-action="select-plot" data-plot="${index}" data-job-started="${started}" data-job-finishes="${finishes}" data-flower-key="${esc(job.flowerKey)}" data-flower-rarity="${esc(rarity)}" aria-label="地块 ${index + 1} ${esc(job.flowerName || flowerName(job.flowerKey))}">
        <img class="garden-bed" src="./assets/garden-bed.png" alt="" draggable="false">
        <span class="plot-flower-holder">${flowerSvg(job.flowerKey, { stage, progress: percent / 100, rarity })}</span>
        <span class="plot-badge${ready ? ' ready' : ''}">${ready ? '可收获' : `生长中 ${formatRemaining(remaining)}`}</span>
      </button>`;
    })
    .join('');

  const fertilizerItems = (view.inventory?.items || []).filter(
    (item) => item.itemType === 'FERTILIZER' && Number(item.quantity) > 0,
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
      panel = `<div class="garden-panel">
        <div class="garden-panel-head">
          <strong>🌱 地块 ${index + 1} · 选择花种</strong>
          <button class="panel-close" data-action="select-plot" data-plot="-1" aria-label="关闭">✕</button>
        </div>
        <div class="flower-picker">${flowerPicker}</div>
        <div class="garden-panel-foot">
          <span class="muted tiny">${chosen ? `成熟奖励：金币 ${esc(chosen.yieldCoins)} · 花瓣 ${esc(chosen.yieldPetals)}` : ''}</span>
          <button class="primary-btn" data-action="plant" data-plot="${index}">播种</button>
        </div>
      </div>`;
    } else {
      const job = selectedPlot.job;
      const started = new Date(job.startedAt).getTime();
      const finishes = new Date(job.finishesAt).getTime();
      const remaining = Math.max(0, finishes - now);
      const total = Math.max(1, finishes - started);
      const percent = Math.min(100, Math.max(0, ((now - started) / total) * 100));
      const ready = remaining <= 0;
      const stage = ready || percent >= 86 ? 'bloom' : percent >= 42 ? 'bud' : percent >= 12 ? 'sprout' : 'seed';
      const rarity = flowerVisualFor(job.flowerKey).rarity;
      const fertRow = !ready && fertilizerItems.length
        ? `<div class="row" style="margin-top:8px">
            <select data-plot-fertilizer="${index}" style="flex:1">${fertilizerOptions}</select>
            <button class="ghost-btn small-btn" data-action="fertilize" data-plot="${index}">施肥</button>
          </div>`
        : '';
      panel = `<div class="garden-panel" data-job-started="${started}" data-job-finishes="${finishes}" data-flower-key="${esc(job.flowerKey)}" data-flower-rarity="${esc(rarity)}">
        <div class="garden-panel-head">
          <strong>🌸 地块 ${index + 1}</strong>
          <button class="panel-close" data-action="select-plot" data-plot="-1" aria-label="关闭">✕</button>
        </div>
        <div class="panel-flower-row">
          <span class="panel-flower-holder plot-flower-holder">${flowerSvg(job.flowerKey, { stage, progress: percent / 100, rarity })}</span>
          <div class="panel-flower-info">
            <div class="row" style="gap:6px;flex-wrap:wrap"><strong>${esc(job.flowerName || flowerName(job.flowerKey))}</strong><span class="plot-badge panel-badge${ready ? ' ready' : ''}">${ready ? '可收获' : '生长中'}</span></div>
            <div class="muted tiny">奖励：金币 ${esc(job.rewardCoins)} / 花瓣 ${esc(job.rewardPetals)}${job.seedId ? ' · 来自种子' : ''}</div>
            <div class="progress" style="margin-top:6px"><div class="progress-fill" style="width:${percent}%"></div></div>
            <div class="row between" style="margin-top:6px">
              <span class="countdown muted tiny">${ready ? '已成熟，可收获' : formatRemaining(remaining)}</span>
              <button class="primary-btn small-btn" data-action="harvest" data-plot="${index}" ${ready ? '' : 'disabled'}>收获</button>
            </div>
          </div>
        </div>
        ${fertRow}
      </div>`;
    }
  }

  const decorations = view.garden.decorations || [];
  const slotCount = Number(view.garden.decorationSlots ?? 3) || 3;
  const decoItems = (view.inventory?.items || []).filter(
    (item) => item.itemType === 'DECORATION' && Number(item.quantity) > 0,
  );
  const decoSlotsHtml = Array.from({ length: slotCount }, (_, slot) => {
    const placed = decorations.find((item) => Number(item.slot) === slot);
    const decoKey = placed ? placed.decorationKey || placed.key : '';
    return `<div class="card subtle deco-slot">
      <div class="deco-art${placed ? '' : ' empty'}">${decorationSvg(decoKey)}</div>
      <div class="row between">
        <div><span class="muted tiny">${esc(DECORATION_SLOT_LABELS[slot] || `展示位 ${slot + 1}`)}</span><div><strong>${esc(placed ? placed.name : '空展示位')}</strong></div></div>
        ${placed ? `<button class="ghost-btn small-btn" data-action="remove-decoration" data-slot="${slot}">移除</button>` : '<span class="badge gray">未摆放</span>'}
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
        <label>摆放位置
          <select id="deco-slot-select">${Array.from({ length: slotCount }, (_, slot) => `<option value="${slot}">${esc(DECORATION_SLOT_LABELS[slot] || `展示位 ${slot + 1}`)}</option>`).join('')}</select>
        </label>
        <label style="flex:1;min-width:180px">选择装饰
          <select id="deco-item-select">${decoOptions}</select>
        </label>
        <button class="primary-btn small-btn" data-action="place-decoration">摆放装饰</button>
      </div>`
    : '<div class="muted tiny" style="margin-top:8px">还没有装饰库存，可在商店「花园装饰」分类购买。</div>';

  const note =
    mode === 'demo'
      ? '<div class="note">演示模式：所有数据保存在当前浏览器；为方便体验，生长时间已缩短为 3–10 秒。</div>'
      : '<div class="note">API 模式：正在连接后端接口；页面只发送请求，不包含任何服务端源码。</div>';

  return `<div class="section-head"><div><h2>我的花园</h2><p>点击花床播种，等待花朵盛开后收获</p></div></div>
    ${note}
    <div class="garden-stage">
      <div class="garden-scene" style="background-image:url('./assets/garden-island.jpg')">${scenePlots}</div>
      <div class="garden-quickbar">
        <span class="garden-hint">点击花圃播种 · 点击成熟花朵收获</span>
        <div class="garden-quick-actions">
          <button class="scene-btn" data-action="goto-tab" data-tab="codex">🌿 花种图鉴</button>
          <a class="scene-btn" href="#garden-decor">✨ 花园装饰</a>
        </div>
      </div>
      ${panel}
    </div>
    <div id="garden-decor" class="garden-decor-section">
      <div class="section-head" style="margin-top:20px"><div><h3 style="margin:0">花园装饰</h3><p>已拥有 ${esc(decoItems.length)} 种装饰，可在 ${slotCount} 个展示位自由摆放</p></div></div>
      <div class="grid grid-3">${decoSlotsHtml}</div>
      <div class="card subtle" style="margin-top:10px">${decoForm}</div>
    </div>`;
}

function renderTutorial(view) {
  const data = view.tutorial || {};
  const status = data.status || 'IN_PROGRESS';
  const progress = data.progress || { total: 0, completed: 0, percent: 0 };
  const steps = data.steps || [];
  const statusLabel = TUTORIAL_STATUS_LABELS[status] || status;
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
      if (rewards.petals) rewardParts.push(`${rewards.petals} 花瓣`);
      if (rewards.stardust) rewardParts.push(`${rewards.stardust} 星尘`);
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
        <div class="muted" style="margin:6px 0">${esc(step.description || '')}</div>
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
        : `<div class="card subtle" style="margin-bottom:14px"><strong>当前步骤：${esc(steps.find((step) => step.current)?.title || '全部完成')}</strong><div class="muted tiny" style="margin-top:4px">按顺序完成 7 个引导步骤，每步均可领取经验、金币、花瓣与星尘奖励。</div></div>`;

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
  const progress = view.codex.progress || { discovered: 0, total: 0, percent: 0 };
  const cards = (view.codex.flowers || [])
    .map((flower) => {
      const phenotype = flower.phenotype || phenotypeOf(flower.genes);
      const discovered = !!flower.discovered;
      const source = flower.firstSource
        ? SOURCE_LABELS[flower.firstSource] || flower.firstSource
        : '';
      return `<div class="card codex-card${discovered ? '' : ' locked'}">
        <div class="codex-art${discovered ? '' : ' locked'}">
          ${flowerSvg(flower.key, { discovered, rarity: flower.rarity, animated: discovered })}
          ${discovered ? '' : '<span class="codex-lock">🔒</span>'}
        </div>
        <div class="row between">
          <div class="flower-head"><div><strong>${esc(discovered && flower.customName ? flower.customName : flower.name)}</strong><div class="muted tiny">${esc(flower.key)}${flower.customName && flower.name && flower.customName !== flower.name ? ` · 原名 ${esc(flower.name)}` : ''}</div></div></div>
          <span class="badge ${discovered ? 'green' : 'gray'}">${discovered ? '已收录' : '未解锁'}</span>
        </div>
        <div class="row" style="margin-top:8px">
          <span class="badge ${rarityClass(flower.rarity)}">${esc(RARITY_LABELS[flower.rarity] || flower.rarity)}</span>
          <span class="muted tiny">${esc(formatDuration(flower.growSeconds))}</span>
          <span class="muted tiny">金币 ${esc(flower.yieldCoins)} · 花瓣 ${esc(flower.yieldPetals)}</span>
        </div>
        <p class="muted tiny" style="margin:8px 0 0">${esc(flower.description || '')}</p>
        ${geneTags(flower.genes, phenotype)}
        <div class="muted tiny" style="margin-top:8px">${
          discovered
            ? `解锁来源：${esc(source)} · ${esc(formatTime(flower.discoveredAt))}${flower.firstDiscoverer ? ` · 全球首发：${esc(flower.firstDiscoverer.isYou ? '你' : flower.firstDiscoverer.nickname)}` : ''}`
            : '解锁方式：播种、收获、杂交或商店购买'
        }</div>
      </div>`;
    })
    .join('');

  return `${pageBanner('banner-collection.jpg', '花种图鉴', `已收录 ${progress.discovered} / ${progress.total} 种花（${progress.percent}%）`)}
    <div class="card subtle" style="margin-bottom:14px"><div class="progress"><div class="progress-fill" style="width:${Number(progress.percent) || 0}%"></div></div></div>
    <div class="grid grid-3">${cards}</div>`;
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
      <div><h2 style="margin:0">Lv.${esc(level.level)}</h2><div class="muted tiny">累计经验 ${esc(level.xpTotal)} · 当前等级经验 ${esc(level.xpInLevel)}${level.xpToNext ? ` / ${esc(level.xpToNext)}` : '（已满级）'}</div></div>
      <span class="badge gold">${esc(level.percent)}%</span>
    </div>
    <div class="progress" style="margin-top:10px"><div class="progress-fill" style="width:${Number(level.percent) || 0}%"></div></div>
    <div class="muted tiny" style="margin-top:8px">主线已领取 ${esc(summary.claimed)} / ${esc(summary.total)} 个 · 按顺序完成主线任务获得经验与奖励</div>
  </div>`;

  const cards = (data.quests || [])
    .map((quest) => {
      const target = Number(quest.target) || 1;
      const progress = Number(quest.progress) || 0;
      const percent = Math.min(100, Math.round((progress / target) * 100));
      const badge = quest.claimed
        ? '<span class="badge green">已领取</span>'
        : !quest.unlocked
          ? '<span class="badge gray">未解锁</span>'
          : quest.canClaim
            ? '<span class="badge gold">可领取</span>'
            : '<span class="badge blue">进行中</span>';
      const button =
        quest.unlocked && !quest.claimed && quest.canClaim
          ? `<button class="primary-btn small-btn" data-action="claim-quest" data-key="${esc(quest.key)}">领取奖励</button>`
          : '';
      return `<div class="card ach-card${quest.claimed ? ' claimed' : ''}${quest.unlocked ? '' : ' locked'}">
        <div class="row between"><strong>第 ${esc(quest.chapter)} 章 · ${esc(quest.title)}</strong>${badge}</div>
        <div class="muted tiny">${esc(quest.description || '')}</div>
        <div class="progress"><div class="progress-fill" style="width:${percent}%"></div></div>
        <div class="ach-progress-row"><span>进度 ${esc(progress)} / ${esc(target)}</span><span>${
          quest.claimed ? `领取于 ${esc(formatTime(quest.claimedAt))}` : `${percent}%`
        }</span></div>
        <div class="row between">${rewardChips(quest.rewards)}${button}</div>
      </div>`;
    })
    .join('');

  return `<div class="section-head"><div><h2>主线任务</h2><p>等级由累计经验决定，主线任务按章节顺序解锁</p></div></div>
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
      <div class="muted tiny" style="margin-top:6px">演示模式可用好友码 MIRA2026 体验添加好友。</div>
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

  return `${pageBanner('banner-event.jpg', '活动与赛季', '参与玩法积累积分，达成里程碑领取奖励 · 播种 +2 / 收获 +5 / 杂交 +10 / 订单 +20 / 图鉴 +5 / 购买 +2')}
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
  const groups = ['BLOOM', 'SEED', 'FERTILIZER', 'DECORATION']
    .map((type) => ({
      type,
      items: items.filter((item) => item.itemType === type),
    }))
    .filter((group) => group.items.length > 0);

  const renderItem = (item) => {
    const price = Number(item.price);
    const currencyLabel = CURRENCY_LABELS[item.currency] || item.currency;
    const affordable =
      item.affordable !== undefined
        ? item.affordable
        : (Number(wallet[item.currency]) || 0) >= price;
    const typeLabel = SHOP_ITEM_TYPE_LABELS[item.itemType] || item.itemType;
    const icon = item.itemType === 'DECORATION'
      ? `<span class="flower-avatar shop-icon">${decorationSvg(item.key)}</span>`
      : item.flowerKey
        ? `<span class="flower-avatar shop-icon">${flowerSvg(item.flowerKey)}</span>`
        : `<span class="badge blue">${esc(typeLabel)}</span>`;
    const extra = [];
    if (item.itemType === 'FERTILIZER') {
      extra.push(`缩短 ${item.effectSeconds} 秒生长`);
    }
    if (item.owned > 0) {
      extra.push(`已拥有 ${item.owned}`);
    }
    return `<div class="card">
      <div class="flower-head">${icon}<div><strong>${esc(item.name)}</strong> <span class="badge gray">${esc(typeLabel)}</span><div class="muted tiny">${esc(item.description || '')}</div></div></div>
      <div class="row between" style="margin-top:12px">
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

  return `${pageBanner('banner-shop.jpg', '商店', '用金币与露水购买花朵、种子、肥料和花园装饰')}
    ${sections}`;
}

function renderBreeding(view) {
  const breeding = view.breeding || {};
  const blooms = breeding.blooms || [];
  const seeds = breeding.seeds || [];
  const recipes = breeding.recipes || [];

  const bloomHtml = blooms.length
    ? `<div class="row">${blooms
        .map(
          (item) =>
            `<div class="flower-pill">${avatarHtml(item.flowerKey)}<div><strong>${esc(item.flowerName)}</strong><div class="muted tiny">库存 ${esc(item.quantity)}</div></div></div>`,
        )
        .join('')}</div>`
    : '<div class="empty-state">暂无花朵库存，先去花园收获或在商店购买。</div>';

  const options = blooms
    .map(
      (item) =>
        `<option value="${esc(item.flowerKey)}">${esc(item.flowerName)}（库存 ${esc(item.quantity)}）</option>`,
    )
    .join('');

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

  const seedHtml = seeds.length
    ? `<div class="grid grid-2">${seeds
        .map((seed) => {
          const phenotype = seed.phenotype || phenotypeOf(seed.genes);
          return `<div class="card subtle">
            <div class="row between">
              <div class="flower-head">${avatarHtml(seed.speciesKey)}<div><strong>${esc(seed.speciesName)}</strong><div class="muted tiny">亲本：${esc(flowerName(seed.parentAKey))} × ${esc(flowerName(seed.parentBKey))}</div></div></div>
              <span class="badge blue">种子</span>
            </div>
            ${geneTags(seed.genes, phenotype)}
            <div class="row between" style="margin-top:10px">
              <span class="muted tiny">获得于 ${esc(formatTime(seed.createdAt))}</span>
              <button class="primary-btn small-btn" data-action="plant-seed" data-seed="${esc(seed.id)}">播种到空地</button>
            </div>
          </div>`;
        })
        .join('')}</div>`
    : '<div class="empty-state">还没有种子，先选两个亲本杂交吧。</div>';

  return `${pageBanner('banner-breeding.jpg', '遗传与杂交', `消耗亲本花朵各 1 朵 + ${breeding.breedingCostCoins ?? 10} 金币，子代随机继承双亲等位基因`)}
    <div class="card" style="margin-bottom:14px"><h4 style="margin-bottom:10px">花朵库存</h4>${bloomHtml}</div>
    <div class="split" style="margin-bottom:14px">
      <div class="card form-card">
        <h4>选择亲本杂交</h4>
        <label class="muted tiny">亲本 A<select id="cross-a">${options}</select></label>
        <label class="muted tiny">亲本 B<select id="cross-b">${options}</select></label>
        <div class="row between">
          <span class="muted tiny">同种自交需要 2 朵库存</span>
          <button class="primary-btn small-btn" data-action="cross" ${blooms.length ? '' : 'disabled'}>开始杂交</button>
        </div>
      </div>
      <div class="card stack">
        <h4>已知杂交配方</h4>
        <div class="stack" style="gap:8px">${recipeHtml || '<div class="muted tiny">暂无配方</div>'}</div>
        <div class="muted tiny">不同物种杂交需要命中配方；同物种自交可保持物种并重组基因。</div>
      </div>
    </div>
    <div class="section-head"><div><h2 style="font-size:17px">我的种子</h2><p>种子只能播种一次，播种后会长出对应花种</p></div></div>
    ${seedHtml}`;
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
                `<div class="row between"><span>${esc(req.flowerName)} ×${esc(req.quantity)}</span><span class="badge ${req.ready ? 'green' : 'gray'}">${esc(req.owned)} / ${esc(req.quantity)}${req.ready ? ' 已集齐' : ''}</span></div>`,
            )
            .join('');
          return `<div class="card stack">
            <div class="row between">
              <div><strong>${esc(order.title)}</strong><div class="muted tiny">${esc(order.description || '')}</div></div>
              <span class="badge ${expired ? 'red' : 'green'}">${expired ? '已过期' : '进行中'}</span>
            </div>
            <div class="stack" style="gap:6px">${reqs}</div>
            <div class="row between">${rewardChips(order.rewards)}<button class="primary-btn small-btn" data-action="complete-order" data-order="${esc(order.id)}" ${order.canComplete && !expired ? '' : 'disabled'}>交付订单</button></div>
            <div class="muted tiny">过期时间：${esc(formatTime(order.expiresAt))}</div>
          </div>`;
        })
        .join('')}</div>`
    : '<div class="empty-state">暂无进行中的订单。</div>';

  const historyRows = history.length
    ? history
        .slice(0, 15)
        .map(
          (order) => `<tr>
            <td>${esc(order.title || order.templateKey)}</td>
            <td><span class="badge ${order.status === 'COMPLETED' ? 'green' : 'gray'}">${esc(STATUS_LABELS[order.status] || order.status)}</span></td>
            <td>${esc(formatTime(order.completedAt || order.createdAt))}</td>
            <td>${esc(order.rewards?.coins ?? '-')} 金币 / ${esc(order.rewards?.petals ?? '-')} 花瓣</td>
          </tr>`,
        )
        .join('')
    : '<tr><td colspan="4" class="muted">暂无历史订单</td></tr>';

  return `<div class="section-head"><div><h2>花艺订单</h2><p>订单板自动维护 3 个进行中订单，集齐花朵后交付领取金币、花瓣与星尘</p></div></div>
    ${activeHtml}
    <div class="section-head" style="margin-top:22px"><div><h2 style="font-size:17px">历史订单</h2><p>已完成与已过期的订单</p></div></div>
    <div class="table-wrap"><table>
      <thead><tr><th>订单</th><th>状态</th><th>时间</th><th>奖励</th></tr></thead>
      <tbody>${historyRows}</tbody>
    </table></div>`;
}

function renderAdmin(ctx) {
  const { mode, data, detail, error, query } = ctx;
  if (mode !== 'api') {
    return `<div class="section-head"><div><h2>运营后台</h2><p>数据统计、玩家管理与公告广播</p></div></div>
      <div class="card subtle"><strong>运营后台需要 API 模式</strong><div class="muted tiny" style="margin-top:6px">请先切换到 API 模式并连接后端，然后输入运营令牌（服务端环境变量 ADMIN_TOKEN）加载运营数据。</div></div>`;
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
    ['花瓣流通', circulation.petals ?? 0],
    ['露水流通', circulation.dew ?? 0],
    ['星尘流通', circulation.stardust ?? 0],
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
            <div class="muted tiny" style="margin-top:6px">金币 ${esc(player.wallet?.coins ?? 0)} · 花瓣 ${esc(player.wallet?.petals ?? 0)} · 露水 ${esc(player.wallet?.dew ?? 0)} · 星尘 ${esc(player.wallet?.stardust ?? 0)}</div>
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
      <div class="muted" style="margin-top:8px">金币 ${esc(p.wallet?.coins ?? 0)} · 花瓣 ${esc(p.wallet?.petals ?? 0)} · 露水 ${esc(p.wallet?.dew ?? 0)} · 星尘 ${esc(p.wallet?.stardust ?? 0)}</div>
      <div class="muted tiny" style="margin-top:4px">种植 ${esc(p.stats?.plants ?? 0)} · 收获 ${esc(p.stats?.harvests ?? 0)} · 订单 ${esc(p.stats?.ordersCompleted ?? 0)} · 杂交 ${esc(p.stats?.breeds ?? 0)} · 图鉴 ${esc(p.stats?.discoveries ?? 0)} · 好友 ${esc(p.stats?.friends ?? 0)} · 未读通知 ${esc(p.stats?.unreadNotifications ?? 0)} · 引导 ${esc(p.tutorial?.status || '-')} (${esc(p.tutorial?.claimedSteps ?? 0)} 步)</div>
      <div class="card subtle" style="margin-top:12px">
        <strong>调整货币</strong>
        <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px">
          <select id="admin-grant-currency">
            <option value="coins">金币</option>
            <option value="petals">花瓣</option>
            <option value="dew">露水</option>
            <option value="stardust">星尘</option>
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
        <div class="muted tiny">钱包余额：金币 ${esc(wallet.coins)} · 花瓣 ${esc(wallet.petals)} · 露水 ${esc(wallet.dew)} · 星尘 ${esc(wallet.stardust)}</div>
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
