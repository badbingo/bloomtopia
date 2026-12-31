// Bloomtopia Web — P1 第 1 组：签到福利、等级曲线与解锁矩阵（50级奖励）、图鉴收集里程碑
(function () {
  const BT = window.BT;
  const t = (zh, vars) => BT.t(zh, vars);
  const esc = (v) => BT.esc(v);

  BT.P1 = BT.P1 || {};
  BT.P1.itemName = function (key, itemType) {
    const rawKey = String(key && typeof key === 'object' ? (key.itemKey || key.key || '') : (key || ''));
    const type = itemType || (key && typeof key === 'object' ? key.itemType : '') || '';
    const isCatalogPot = (BT.POTS || []).some((p) => p.key === rawKey || p.shortKey === rawKey.replace(/^pot_/, ''));
    const memorialPots = {
      pot_first_lantern: '纪念花盆·第一盏灯',
      pot_twin_star_clay: '纪念花盆·双子星陶盆',
      pot_hundred_blooms: '纪念花盆·百花园',
      pot_frost_star: '纪念花盆·星霜纪念盆',
      pot_watcher_50: '纪念花盆·繁花守望者之盆',
    };
    if (!isCatalogPot && memorialPots[rawKey]) return t(memorialPots[rawKey]);
    if (type === 'FLOWER_POT' || rawKey.startsWith('pot_')) {
      if (typeof BT.potName === 'function') return BT.potName(rawKey);
    }
    const map = {
      starlight_ticket: '星芒券',
      fertilizer_growth: '速生营养液',
      fertilizer_bloom: '盛放精华',
      pollen_stabilizer: '花粉稳定剂',
      seed_guard: '护种罩',
      starlight_stabilizer: '星尘稳定剂',
      moonlight_nutrient: '月光营养液',
    };
    return map[rawKey] ? t(map[rawKey]) : rawKey;
  };

  BT.P1.bundleParts = function (b) {
    if (!b) return [];
    const parts = [];
    if (Number(b.coins || 0) > 0) parts.push(t('{0} 金币', [Number(b.coins)]));
    if (Number(b.stardust || 0) > 0) parts.push(t('星辰 +{0}', [Number(b.stardust)]));
    (b.items || []).forEach((it) => parts.push(`${BT.P1.itemName(it.itemKey)} ×${it.quantity || 1}`));
    (b.seeds || []).forEach((sd) => {
      const name = BT.flowerTitle ? BT.flowerTitle(sd.flowerKey, null) : null;
      parts.push(`${name && name !== sd.flowerKey ? name : t('精选花种')}${BT.isEn() ? ' ' : ''}${t('种子')} ×${sd.quantity || 1}`);
    });
    (b.collectibles || []).forEach((c) => parts.push(`${c.name ? t(c.name) : t('限定纪念外观')} ×${c.quantity || 1}`));
    return parts.length ? parts : [t('精美成长好礼')];
  };

  BT.P1.bundleText = function (b) {
    return BT.P1.bundleParts(b).join(' · ');
  };

  BT.plotRequiredLevel = function (index) {
    const i = Number(index);
    if (i >= 15 && i <= 17) return 15;
    if (i >= 12 && i <= 14) return 12;
    if (i >= 9 && i <= 11) return 9;
    if (i >= 6 && i <= 8) return 4;
    return 1;
  };

  // ==========================================================================
  // 签到福利页
  // ==========================================================================
  BT.pages.checkin = function () {
    BT.loadModule('checkinP1', () => BT.api('GET', '/checkin'));
    const st = BT.cache.checkinP1;
    if (!st || st.__error) {
      return st && st.__error
        ? `<div class="bt-card bt-card-pad">${esc(st.__error)}</div>`
        : `<div class="bt-skeleton" style="height:240px"></div>`;
    }
    const tab = BT.sub.checkinTab || (st.stage === 'CYCLE' ? 'cycle' : 'newbie');
    const nb = st.newbie || { days: [], completedDays: 0 };
    const cy = st.cycle || { days: [], monthlyStardustTotal: 110, newbieRemaining: 0 };

    const last = BT.sub.checkinLast && BT.sub.checkinLast.granted
      ? `<div class="bt-card bt-card-pad" id="checkin-last-result" style="margin-top:14px;border-color:rgba(212,175,55,.55);background:rgba(212,175,55,.1)">
          <div style="font-weight:800;color:var(--bt-gold-bright);margin-bottom:8px">🎉 ${t('获得：{0}', [BT.sub.checkinLast.rewardTitle || t('签到奖励')])}</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            ${BT.P1.bundleParts(BT.sub.checkinLast.granted).map((p) => `<span class="bt-badge bt-badge-jade">${esc(p)}</span>`).join('')}
          </div>
        </div>`
      : '';

    const renderDay = (d, isCycle) => {
      const target = !st.checkedInToday && d.isTodayTarget;
      return `<div class="bt-card" style="padding:12px;border-radius:14px;${target ? 'border:2px solid var(--bt-gold);background:rgba(212,175,55,.14)' : d.highlight ? 'border-color:rgba(212,175,55,.35)' : ''};opacity:${d.claimed ? '.78' : '1'}">
        <div class="bt-between" style="margin-bottom:6px">
          <span style="font-weight:900;color:${target ? 'var(--bt-gold-bright)' : 'var(--bt-text)'}">${t('第{0}天', [d.day])}</span>
          ${d.claimed ? '<span style="color:#6ee7a0;font-weight:800">✓</span>' : target ? '<span style="font-size:11px;color:var(--bt-gold-bright)">✨ ' + t('今日可领') + '</span>' : ''}
        </div>
        ${!isCycle ? `<div style="font-size:12px;font-weight:700;margin-bottom:4px">${esc(t(d.title || ''))}</div>` : ''}
        <div class="bt-muted" style="font-size:11px;line-height:1.5">${esc(BT.P1.bundleText(d.rewards))}</div>
      </div>`;
    };

    return `
      <div class="bt-banner" style="background-image:url('./assets/ui/banner-event.jpg'), url('./assets/scenes/main_t1.jpg')">
        <div>
          <h1>📅 ${t('每日签到福利')}</h1>
          <p>${t('累计签到永不清零、漏签不清零。前 7 次签到领专属七日新芽礼（含星芒券十连与限定花盆），第 8 次起自动进入 30 日循环花朝礼！')}</p>
        </div>
      </div>
      <div class="bt-card bt-card-pad" style="margin-bottom:18px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px">
        <div>
          <div style="font-size:18px;font-weight:900">${t('累计签到 {0} 天', [st.totalCheckins || 0])}</div>
          <div class="bt-muted" style="font-size:12px;margin-top:4px">${st.checkedInToday ? t('今日已签到，明天再来领好礼吧') : t('今天还没签到，点右侧立即领取今日好礼！')}</div>
        </div>
        <button type="button" class="bt-btn bt-btn-primary bt-btn-lg" data-ga="checkin-do" id="bt-checkin-claim" ${st.checkedInToday || BT.busy ? 'disabled' : ''}>
          ${st.checkedInToday ? '✓ ' + t('今日已签到') : '🎁 ' + t('立即签到领奖')}
        </button>
      </div>
      ${last}
      <div class="bt-seg" style="margin:18px 0 14px">
        <button type="button" class="bt-seg-btn ${tab === 'newbie' ? 'active' : ''}" data-ga="checkin-tab" data-tab="newbie">${t('七日新芽礼 ({0}/7)', [nb.completedDays || 0])}</button>
        <button type="button" class="bt-seg-btn ${tab === 'cycle' ? 'active' : ''}" data-ga="checkin-tab" data-tab="cycle">${t('30日花朝礼 (循环)')}</button>
      </div>
      ${tab === 'newbie'
        ? `<div class="bt-grid bt-grid-4 bt-grid-mobile-2">${nb.days.map((d) => renderDay(d, false)).join('')}</div>`
        : `<div class="bt-card bt-card-pad" style="margin-bottom:12px;font-size:12px" >
            ${(cy.newbieRemaining || 0) > 0
              ? t('再签到 {0} 次毕业七日礼后自动进入循环轨（此处预览第 1 轮奖励）', [cy.newbieRemaining])
              : t('当前循环第 {0} 轮，下一轮签到领取第 {1} 天奖励；每 30 次签到一轮，单轮星辰合计约 {2} 星', [ (cy.currentCycle || 0) + 1, cy.nextCycleDay || 1, cy.monthlyStardustTotal || 110 ])}
          </div>
          <div class="bt-grid bt-grid-5 bt-grid-mobile-2">${cy.days.map((d) => renderDay(d, true)).join('')}</div>`}
      <div class="bt-card bt-card-pad" style="margin-top:18px;font-size:12px;line-height:1.7">
        <b style="color:var(--bt-gold-bright)">${t('免费轨日常福利同步焕新：')}</b>
        ${t('每日活跃宝箱 5 档各送 1 星辰（满箱共 5 星/天），每日免费刷新提升至 2 次，每周活跃满箱赠 5 星辰。星芒券可在星辉温室直接抵扣扭蛋！')}
        <div style="margin-top:10px"><button type="button" class="bt-btn bt-btn-sm" data-ga="nav" data-target="gacha">${t('前往星辉祈愿')}</button></div>
      </div>`;
  };

  BT.actions['checkin-tab'] = (el) => {
    BT.sub.checkinTab = el.dataset.tab;
    BT.renderContent();
  };
  BT.actions['checkin-do'] = async () => {
    BT.sub.checkinLast = null;
    const r = await BT.act(
      () => BT.api('POST', '/checkin'),
      (res) => (res && res.alreadyCheckedIn ? t('今天已经签到过了，明天再来吧') : t('签到成功！奖励已入账')),
      { skipExtras: true }
    );
    if (r && r.granted) {
      BT.sub.checkinLast = r;
      if (window.BloomAnalytics && BloomAnalytics.track) BloomAnalytics.track('checkin_success', { platform: 'web', track: r.rewardTrack });
      BT.cache.checkinP1 = r.status;
      BT.softRender();
    }
  };

  // ==========================================================================
  // 等级与解锁矩阵页（Lv1~50 奖励）
  // ==========================================================================
  BT.pages.levels = function () {
    BT.loadModule('levelsP1', () => BT.api('GET', '/progression/unlocks'));
    const d = BT.cache.levelsP1;
    if (!d || d.__error) {
      return d && d.__error ? `<div class="bt-card bt-card-pad">${esc(d.__error)}</div>` : `<div class="bt-skeleton" style="height:240px"></div>`;
    }
    const li = d.levelInfo || { level: 1, xpInLevel: 0, xpToNext: 80 };
    const denom = Math.max(1, (li.xpInLevel || 0) + (li.xpToNext || 0));
    const pct = li.xpToNext ? Math.min(100, Math.round(((li.xpInLevel || 0) / denom) * 100)) : 100;
    const claimables = d.claimableLevels || [];
    const onlyClaimable = !!BT.sub.levelsOnlyClaimable;
    const rewards = (d.levelRewards || []).filter((r) => !onlyClaimable || r.canClaim);

    return `
      <div class="bt-banner" style="background-image:url('./assets/ui/banner-collection.jpg')">
        <div>
          <h1>🎖️ ${t('等级与解锁矩阵')}</h1>
          <p>${t('新升级曲线平滑到 50 级（满级累计约 16.8 万经验），每一级都有开门内容与升级奖励；满级还有专属纪念花盆与动态金框！')}</p>
        </div>
      </div>

      <div class="bt-card bt-card-pad" style="margin-bottom:16px">
        <div class="bt-between" style="flex-wrap:wrap;gap:12px">
          <div style="display:flex;align-items:center;gap:14px">
            <div style="width:58px;height:58px;border-radius:50%;display:grid;place-items:center;font-size:20px;font-weight:900;background:linear-gradient(135deg,#f3d27a,#b8862d);color:#241806">${li.level || 1}</div>
            <div>
              <div style="font-size:18px;font-weight:900">${t('花匠等级 Lv{0}', [li.level || 1])}</div>
              <div class="bt-muted" style="font-size:12px">${li.xpToNext ? t('本级经验 {0}/{1}，再得 {2} 经验升级', [li.xpInLevel || 0, denom, li.xpToNext]) : t('已满级！每一级荣誉都已属于你')}</div>
              ${d.legacyFullPlots ? `<div style="font-size:11px;color:var(--bt-gold-bright);margin-top:2px">${t('老园丁尊享：已保留全部 18 块地与功能使用权')}</div>` : ''}
            </div>
          </div>
          <button type="button" class="bt-btn bt-btn-primary" data-ga="levels-claim-all" id="bt-levels-claim-all" ${!claimables.length || BT.busy ? 'disabled' : ''}>
            ${claimables.length ? t('一键领取 {0} 份升级奖励', [claimables.length]) : t('暂无可领取等级奖励')}
          </button>
        </div>
        <div class="bt-progress gold" style="height:10px;margin-top:12px"><i style="width:${pct}%"></i></div>
      </div>

      ${(d.nextFeatureUnlocks || []).length ? `<div class="bt-card bt-card-pad" style="margin-bottom:16px">
        <div style="font-weight:800;margin-bottom:8px;color:var(--bt-gold-bright)">🚩 ${t('下一批解锁目标')}</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px">
          ${d.nextFeatureUnlocks.map((f) => `<span class="bt-badge">🔒 Lv${f.minLevel} · ${esc(t(f.name))}</span>`).join('')}
        </div>
      </div>` : ''}

      <div class="bt-grid bt-grid-2" style="margin-bottom:16px">
        <div class="bt-card bt-card-pad">
          <h3 class="bt-card-title">🗺️ ${t('地块分批解锁')}</h3>
          ${(d.plotGroups || []).map((g) => `<div class="bt-between" style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06)">
            <div>
              <div style="font-weight:700;font-size:13px">${esc(t(g.rangeLabel || g.name))}</div>
              <div class="bt-muted" style="font-size:11px">${esc(t(g.name))} · Lv${g.minLevel}</div>
            </div>
            <span style="font-weight:800;font-size:12px;color:${g.unlocked ? '#6ee7a0' : 'var(--bt-gold-bright)'}">${g.unlocked ? t('已开放 ({0}/{1})', [g.unlockedCount ?? 0, g.totalCount ?? 0]) : t('Lv{0} 解锁', [g.minLevel])}</span>
          </div>`).join('')}
        </div>
        <div class="bt-card bt-card-pad">
          <h3 class="bt-card-title">🧪 ${t('培育舱扩容规则')}</h3>
          ${(d.breedingSlots || []).map((s) => `<div class="bt-between" style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06)">
            <span style="font-weight:700">${t('{0} 号培育舱', [s.slot])}</span>
            <span style="font-size:12px;font-weight:700;color:${s.owned ? '#6ee7a0' : 'var(--bt-gold-bright)'}">${s.owned ? t('已拥有') : (s.minLevel <= 1 ? t('初始赠送') : t('Lv{0} + {1} 星辰', [s.minLevel, s.costStardust]))}</span>
          </div>`).join('')}
          <p class="bt-muted" style="font-size:11.5px;line-height:1.6;margin-top:10px">${t('实验室本体 Lv3 开放（新手任务内自动开放引导）；2 号舱 Lv5 可扩容（60 星辰），3 号舱 Lv10 可扩容（150 星辰）。已拥有的培育舱永不收回。')}</p>
        </div>
      </div>

      <div class="bt-card bt-card-pad" style="margin-bottom:16px">
        <h3 class="bt-card-title">🧩 ${t('功能解锁矩阵')}</h3>
        <div class="bt-grid bt-grid-2 bt-grid-mobile-1" style="gap:10px">
          ${(d.features || []).map((f) => `<div style="padding:10px;border-radius:12px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06)">
            <div class="bt-between">
              <span style="font-weight:700;font-size:13px">${f.unlocked ? '✅' : '🔒'} ${esc(t(f.name))}</span>
              <span style="font-size:11.5px;font-weight:800;color:${f.unlocked ? '#6ee7a0' : 'var(--bt-gold-bright)'}">${f.unlocked ? t('Lv{0} · 已解锁', [f.minLevel]) : t('Lv{0} 解锁', [f.minLevel])}</span>
            </div>
            <div class="bt-muted" style="font-size:11px;margin-top:4px">${esc(t(f.description || ''))}</div>
          </div>`).join('')}
        </div>
      </div>

      <div class="bt-between" style="margin-bottom:12px;flex-wrap:wrap">
        <h3 style="margin:0;font-size:16px">🌟 ${t('等级奖励（Lv1–50 满级有礼）')}</h3>
        <button type="button" class="bt-btn bt-btn-sm" data-ga="levels-filter-toggle">${onlyClaimable ? t('显示全部') : t('只看可领')}</button>
      </div>
      <div class="bt-grid bt-grid-2 bt-grid-mobile-1" id="bt-level-reward-list">
        ${rewards.map((r) => `<div class="bt-card" style="padding:12px;border-color:${r.canClaim ? 'rgba(212,175,55,.55)' : 'rgba(255,255,255,.07)'}">
          <div class="bt-between" style="margin-bottom:6px">
            <span class="bt-badge" style="${r.unlocked ? 'border-color:var(--bt-gold);color:var(--bt-gold-bright)' : ''}">Lv${r.level}</span>
            ${r.claimed
              ? `<span style="color:#6ee7a0;font-size:12px;font-weight:700">${t('已领取 ✓')}</span>`
              : r.canClaim
                ? `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="level-reward-claim" data-level="${r.level}">${t('领取')}</button>`
                : `<span class="bt-muted" style="font-size:11px">Lv${r.level} ${t('解锁')}</span>`}
          </div>
          <div style="font-size:12px;font-weight:700;margin-bottom:4px">${t('开放：')}${(r.unlocks || []).map((u) => esc(t(u))).join('、')}</div>
          <div class="bt-muted" style="font-size:11px">${esc(BT.P1.bundleText(r.rewards))}</div>
        </div>`).join('')}
      </div>`;
  };

  BT.actions['levels-filter-toggle'] = () => {
    BT.sub.levelsOnlyClaimable = !BT.sub.levelsOnlyClaimable;
    BT.renderContent();
  };
  BT.actions['level-reward-claim'] = async (el) => {
    const lv = Number(el.dataset.level);
    await BT.act(
      () => BT.api('POST', `/progression/level-rewards/${lv}/claim`),
      (r) => t('领取 Lv{0} 奖励：', [lv]) + BT.P1.bundleText(r.granted),
      { skipExtras: true }
    );
    delete BT.cache.levelsP1;
    BT.renderContent();
  };
  BT.actions['levels-claim-all'] = async () => {
    await BT.act(
      () => BT.api('POST', '/progression/level-rewards/claim-all'),
      (r) => ((r.claimedCount || 0) > 0 ? t('已领取 {0} 份升级奖励，奖励已全部入账！', [r.claimedCount]) : t('当前没有可领取的等级奖励')),
      { skipExtras: true }
    );
    delete BT.cache.levelsP1;
    BT.renderContent();
  };

  // ==========================================================================
  // 图鉴收集里程碑：注入 BT.pages.codex 顶部
  // ==========================================================================
  BT.P1.renderCodexMilestones = function () {
    BT.loadModule('codexMsP1', () => BT.api('GET', '/codex/milestones'));
    const ms = BT.cache.codexMsP1;
    if (!ms || ms.__error || !(ms.milestones || []).length) return '';
    const claimable = ms.claimableCount || 0;
    return `<div class="bt-card bt-card-pad" style="margin-bottom:16px" id="bt-codex-milestones">
      <div class="bt-between" style="margin-bottom:10px;flex-wrap:wrap;gap:8px">
        <div>
          <h3 style="margin:0;font-size:15px">🏅 ${t('花谱收集里程碑')}</h3>
          <div class="bt-muted" style="font-size:11.5px;margin-top:3px">${t('一次性收集荣誉奖励（星辰 + 限定称号/相框/金框），已收集 {0} 种', [ms.discovered || 0])}</div>
        </div>
        ${claimable > 0 ? `<button type="button" class="bt-btn bt-btn-primary bt-btn-sm" data-ga="codex-ms-claim-all" id="bt-codex-ms-claim-all">✨ ${t('一键领取 ({0})', [claimable])}</button>` : ''}
      </div>
      <div class="bt-grid bt-grid-4 bt-grid-mobile-2" style="gap:10px">
        ${ms.milestones.map((m) => {
          const pct = Math.min(100, Math.round(((m.discovered || 0) / Math.max(1, m.requiredTarget || m.target)) * 100));
          return `<div class="bt-card" style="padding:10px;border-color:${m.canClaim ? 'rgba(212,175,55,.6)' : 'rgba(255,255,255,.07)'}">
            <div class="bt-between" style="font-weight:800;font-size:13px;color:var(--bt-gold-bright)">
              <span>${m.target} ${t('种')}</span><span>${m.claimed ? '✓' : ''}</span>
            </div>
            <div style="font-size:12px;font-weight:700;margin:3px 0">${esc(t(m.title))}</div>
            <div class="bt-muted" style="font-size:10.5px;line-height:1.4;min-height:28px">${esc(BT.P1.bundleText(m.rewards))}</div>
            <div class="bt-progress gold" style="height:5px;margin:8px 0"><i style="width:${pct}%"></i></div>
            ${m.claimed
              ? `<div style="font-size:11px;color:#6ee7a0;font-weight:700">${t('已领取 ✓')}</div>`
              : m.canClaim
                ? `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="codex-ms-claim" data-target="${m.target}">${t('领取')}</button>`
                : `<div class="bt-muted" style="font-size:10.5px">${m.discovered || 0}/${m.requiredTarget || m.target}</div>`}
          </div>`;
        }).join('')}
      </div>
    </div>`;
  };

  if (!BT.pages.codex.__p1Wrapped) {
    const origCodex = BT.pages.codex;
    const wrappedCodex = function () {
      const html = origCodex.apply(this, arguments);
      return html.replace('<div class="bt-between" style="margin-bottom:16px;flex-wrap:wrap">', BT.P1.renderCodexMilestones() + '<div class="bt-between" style="margin-bottom:16px;flex-wrap:wrap">');
    };
    wrappedCodex.__p1Wrapped = true;
    BT.pages.codex = wrappedCodex;
  }

  // 任务页「每日花事」顶部加签到横幅
  if (!BT.pages.tasks.__p1Wrapped) {
    const origTasks = BT.pages.tasks;
    const wrappedTasks = function () {
      const html = origTasks.apply(this, arguments);
      if ((BT.sub.tasks || 'daily') !== 'daily') return html;
      BT.loadModule('checkinP1', () => BT.api('GET', '/checkin'));
      const st = BT.cache.checkinP1;
      const checked = st && !st.__error ? st.checkedInToday : false;
      const total = st && !st.__error ? st.totalCheckins || 0 : 0;
      const banner = `<button type="button" class="bt-card bt-card-pad" data-ga="nav" data-target="checkin" id="bt-tasks-checkin-banner" style="width:100%;text-align:left;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;${!checked ? 'border-color:rgba(212,175,55,.5)' : ''}">
        <div>
          <div style="font-weight:800;font-size:14px;color:var(--bt-gold-bright)">📅 ${t('每日签到 · 七日新芽礼与30日花朝礼')}</div>
          <div class="bt-muted" style="font-size:11.5px;margin-top:3px">${checked ? t('今日已签到 · 累计 {0} 天', [total]) : t('今日可签到！领花盆、星芒券与星辰（累计永不清零）')}</div>
        </div>
        <span class="bt-btn bt-btn-sm ${checked ? '' : 'bt-btn-primary'}">${checked ? t('查看奖励轨') : t('去签到')}</span>
      </button>`;
      return html.replace(/(<div class="bt-seg" style="margin-bottom:18px">[\s\S]*?<\/div>)/, `$1${banner}`);
    };
    wrappedTasks.__p1Wrapped = true;
    BT.pages.tasks = wrappedTasks;
  }

  BT.actions['codex-ms-claim'] = async (el) => {
    const target = Number(el.dataset.target);
    await BT.act(
      () => BT.api('POST', `/codex/milestones/${target}/claim`),
      (r) => t('里程碑达成！') + BT.P1.bundleText(r.granted),
      { skipExtras: true }
    );
    delete BT.cache.codexMsP1;
    if (view) view.codex = null;
    BT.renderContent();
  };

  BT.actions['codex-ms-claim-all'] = async () => {
    await BT.act(
      () => BT.api('POST', '/codex/milestones/claim-all'),
      (r) => ((r.claimedCount || 0) > 0 ? t('已领取 {0} 档图鉴里程碑奖励！', [r.claimedCount]) : t('没有可领取的里程碑')),
      { skipExtras: true }
    );
    delete BT.cache.codexMsP1;
    BT.renderContent();
  };
})();
