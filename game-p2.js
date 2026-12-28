// Bloomtopia Web — P1 第 2 组：星辉温室三轨扭蛋（25星/星芒券/现金说明）+ 星芒印记兑换与外观里程碑 + 礼包/月卡专区 + 28天40档花艺季票 + 批量照料/临时培育队列
(function () {
  const BT = window.BT;
  const t = (zh, vars) => BT.t(zh, vars);
  const esc = (v) => BT.esc(v);

  BT.P2 = BT.P2 || { lastDraw: null, drawReqIds: {} };

  function rarityBadge(rarity) {
    switch (String(rarity || '').toUpperCase()) {
      case 'LEGENDARY': return `<span class="bt-badge bt-badge-gold">${t('传说')}</span>`;
      case 'RARE': return `<span class="bt-badge bt-badge-blue">${t('稀有')}</span>`;
      default: return `<span class="bt-badge">${t('普通')}</span>`;
    }
  }

  function kindEmoji(kind) {
    switch (kind) {
      case 'SPIRIT': return '✨';
      case 'DECOR': return '🏡';
      case 'VASE': return '🏺';
      case 'FRAME': return '🖼️';
      case 'AVATAR_FRAME': return '🔘';
      case 'CARD_BG': return '🌌';
      case 'STICKER': return '🏷️';
      case 'TITLE': return '👑';
      case 'PLAQUE': return '🎖️';
      case 'STAMP': return '📮';
      case 'HAT': return '🎩';
      case 'BADGE': return '🏅';
      case 'FLOWER_POT': return '🪴';
      default: return '🎁';
    }
  }

  function fmtPct(rate) {
    const pct = (Number(rate || 0) * 100);
    const rounded = Math.round(pct * 10000) / 10000;
    return rounded + '%';
  }

  function itemKeyLabel(key) {
    const extra = {
      pot_blossom_crown: '花冠秘语盆',
      pot_starlit_concerto: '星辉协奏曲',
    };
    if (extra[key]) return t(extra[key]);
    return BT.P1 && BT.P1.itemName ? BT.P1.itemName(key) : key;
  }

  // ==========================================================================
  // 1. 星辉温室（三轨祈愿 + 印记兑换 + 外观里程碑 + 32 件池概率公示）
  // ==========================================================================
  BT.pages.gacha = function () {
    BT.loadModule('gachaData', () => BT.api('GET', '/store/gacha'));
    const d = BT.cache.gachaData;
    if (!d) return `<div class="bt-skeleton" style="height:260px;margin-top:24px"></div>`;
    if (d.__error) return `<div class="bt-card bt-card-pad">${esc(d.__error)}</div>`;

    const pool = d.pool || [];
    const st = d.state || {};
    const col = d.collection || { ownedDistinct: 0, poolSize: pool.length, claimableCount: 0, tiers: [] };
    const stardustBal = Number(view.wallet?.stardust || 0);
    const sSingle = d.stardustSingle || 25;
    const sTen = d.stardustTen || 225;
    const tSingle = d.ticketSingle || 1;
    const tTen = d.ticketTen || 10;
    const tBal = Number(d.ticketBalance || 0);
    const marks = Number(d.marks || 0);

    const lastDrawHtml = (BT.P2.lastDraw && BT.P2.lastDraw.results && BT.P2.lastDraw.results.length)
      ? `<div class="bt-card bt-card-pad" id="gacha-p2-last-draw" style="margin-bottom:18px;border-color:rgba(212,175,55,.55);background:rgba(212,175,55,.09)">
          <div class="bt-between" style="margin-bottom:10px;flex-wrap:wrap;gap:8px">
            <div style="font-weight:800;color:var(--bt-gold-bright)">🎉 ${t('本次祈愿结果')} · ${t('星芒印记 +{0}（共 {1} 枚）', [BT.P2.lastDraw.marksGranted || BT.P2.lastDraw.results.length, marks])}</div>
            <button type="button" class="bt-btn bt-btn-xs" data-ga="p2-gacha-clear-results">${t('收起')}</button>
          </div>
          <div class="bt-grid bt-grid-3" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">
            ${BT.P2.lastDraw.results.map((r) => `<div class="bt-card" style="padding:10px;text-align:center">
              <div style="font-size:32px">${kindEmoji(r.kind)}</div>
              <div style="font-weight:700;font-size:12.5px;color:var(--bt-gold-bright);margin:4px 0">${esc(r.name || '')}</div>
              <div class="bt-muted" style="font-size:11px">${t(r.isNew ? '新获得' : '重复返还 +{0} 星', [r.stardust || 0])} · ${t(r.rarity === 'LEGENDARY' ? '传说' : r.rarity === 'RARE' ? '稀有' : '普通')}</div>
            </div>`).join('')}
          </div>
        </div>`
      : '';

    const drawBtn = (currency, count, cost, label, enabled) => `
      <button type="button" class="bt-btn ${count === 10 ? 'bt-btn-primary' : ''}" style="flex:1;min-width:130px" data-ga="p2-gacha-draw" data-currency="${currency}" data-count="${count}" ${!enabled || BT.busy ? 'disabled' : ''} data-id="gacha-${currency}-${count}">
        ${label} <span style="font-size:12px;opacity:.85">（${cost}）</span>
      </button>`;

    return `
      <div class="bt-banner" style="background-image:url('./assets/cinematic/cine-s4-altar.jpg')">
        <div>
          <h1>🔮 ${t('星辉温室')}</h1>
          <p>${t('32 款限定外观祈愿：25 星辰单抽 / 225 星辰十连，星芒券 1 张抵 1 抽（10 张免费十连），每抽赠 1 枚星芒印记。')}</p>
          <div class="bt-row" style="gap:8px;flex-wrap:wrap;margin-top:8px">
            <span class="bt-badge bt-badge-gold">✦ ${t('星辰')} ${esc(stardustBal)}</span>
            <span class="bt-badge bt-badge-blue">🎟️ ${t('星芒券')} ${tBal}</span>
            <span class="bt-badge bt-badge-jade">🌟 ${t('星芒印记')} ${marks}</span>
          </div>
        </div>
      </div>

      <div class="bt-card bt-card-pad" style="margin-bottom:18px">
        <div class="bt-between" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">
          <div style="font-weight:800;font-size:16px;color:var(--bt-gold-bright)">🍀 ${t('祈愿抽取')} <span class="bt-muted" style="font-size:12px;font-weight:400">${t('累计已抽 {0} 次 · 三轨共享保底与印记', [st.totalDraws || 0])}</span></div>
          <div class="bt-row" style="gap:8px;flex-wrap:wrap">
            <span class="bt-badge">${t('传说保底')}：${st.legendaryRemaining ?? 60} ${t('抽内')}</span>
            <span class="bt-badge bt-badge-blue">${t('稀有保底')}：${st.rareRemaining ?? 10} ${t('抽内')}</span>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px">
          <div class="bt-card" style="padding:12px;background:rgba(255,255,255,.03)">
            <div class="bt-muted" style="font-size:12px;margin-bottom:8px">✦ ${t('星辰祈愿（日常签到与月卡可得星辰免费抽）')}</div>
            <div class="bt-row" style="gap:8px;flex-wrap:wrap">
              ${drawBtn('stardust', 1, sSingle + ' ' + t('星'), t('单抽'), stardustBal >= sSingle)}
              ${drawBtn('stardust', 10, sTen + ' ' + t('星'), t('十连'), stardustBal >= sTen)}
            </div>
          </div>
          <div class="bt-card" style="padding:12px;background:rgba(255,255,255,.03)">
            <div class="bt-muted" style="font-size:12px;margin-bottom:8px">🎟️ ${t('星芒券抵扣（签到 D2/D7、月卡等赠送，10 张券免费十连）')} · ${t('当前持有')} ${tBal} ${t('张')}</div>
            <div class="bt-row" style="gap:8px;flex-wrap:wrap">
              ${drawBtn('ticket', 1, t('需 {0} 张', [tSingle]), t('券单抽'), tBal >= tSingle)}
              ${drawBtn('ticket', 10, t('需 {0} 张', [tTen]), t('券十连（免费十连）'), tBal >= tTen)}
            </div>
          </div>
          <div class="bt-card" style="padding:10px 12px;font-size:12px;color:var(--bt-text-soft);background:rgba(232,199,120,.06)">
            💳 ${t('现金直购祈愿（¥6 单抽 / ¥54 十连）请在 iOS App「星辉温室」内购完成；Web 端可使用签到/月卡赠送的星芒券免费抽取，保底与印记与 App 实时互通。')}
          </div>
        </div>
      </div>

      ${lastDrawHtml}

      <div class="bt-card bt-card-pad" style="margin-bottom:18px" id="gacha-collection-card">
        <div class="bt-between" style="margin-bottom:12px;flex-wrap:wrap;gap:8px">
          <div>
            <div style="font-weight:800;font-size:16px;color:var(--bt-gold-bright)">🏆 ${t('外观收集里程碑')}</div>
            <div class="bt-muted" style="font-size:12px;margin-top:2px">${t('池内外观已收集 {0}/{1} 件', [col.ownedDistinct || 0, col.poolSize || pool.length])}</div>
          </div>
          ${(col.claimableCount || 0) > 0 ? `<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" id="gacha-ms-claim-all" data-ga="p2-gacha-ms-claim" data-target="">${t('一键领取 ({0})', [col.claimableCount])}</button>` : ''}
        </div>
        <div class="bt-grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">
          ${(col.tiers || []).map((tier) => {
            const rw = tier.rewards || {};
            const names = [];
            if (Number(rw.stardust || 0) > 0) names.push(t('星辰 +{0}', [rw.stardust]));
            (rw.collectibles || []).forEach((c) => names.push(c.name ? t(c.name) : ''));
            return `<div class="bt-card" style="padding:12px">
              <div class="bt-between" style="margin-bottom:6px">
                <b style="font-size:13.5px;color:var(--bt-gold-bright)">${esc(t(tier.label || t('集齐 {0} 件', [tier.requiredCount])))}</b>
                ${tier.claimed ? `<span class="bt-badge">${t('已领取')}</span>` : tier.canClaim ? `<span class="bt-badge bt-badge-jade">${t('可领取')}</span>` : `<span class="bt-badge">${col.ownedDistinct || 0}/${tier.requiredCount || tier.target}</span>`}
              </div>
              <div class="bt-muted" style="font-size:12px;line-height:1.5;margin-bottom:10px;min-height:36px">${esc(names.filter(Boolean).join(' + '))}</div>
              ${!tier.claimed ? `<button type="button" class="bt-btn bt-btn-xs ${tier.canClaim ? 'bt-btn-primary' : ''}" data-ga="p2-gacha-ms-claim" data-target="${tier.target}" ${!tier.canClaim || BT.busy ? 'disabled' : ''}>${tier.canClaim ? t('领取奖励') : t('未达成')}</button>` : ''}
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="bt-card bt-card-pad" style="margin-bottom:16px;font-size:12px;line-height:1.7">
        <div style="font-weight:800;color:var(--bt-gold-bright);font-size:14px;margin-bottom:6px">📜 ${t('概率公示与星芒印记规则')}</div>
        <div>${t('档位概率：传说 1.5%（共 4 款，单款约 0.375%）· 稀有 8.5%（共 8 款，单款约 1.0625%）· 普通 90%（共 20 款，单款 4.5%）。十连必出稀有及以上，60 抽内必出传说。')}</div>
        <div>${t('重复外观自动返还星辰：传说 80 星 / 稀有 20 星 / 普通 5 星。')}</div>
        <div>${esc(t(d.exchangeRules || '每抽 1 次赠 1 枚星芒印记：150 枚定向换指定传说、40 枚换稀有、10 枚换普通（兑换不消耗星辰）。'))}</div>
        <div class="bt-muted">${t('本卡池不含任何核心花种与数值加成；核心配方永不强制拉新。')}</div>
      </div>

      <div class="bt-between" style="margin-bottom:10px">
        <div style="font-weight:800;font-size:16px;color:var(--bt-gold-bright)">🎁 ${t('奖池一览与星芒印记定向兑换（{0} 款）', [pool.length])}</div>
        <span class="bt-badge bt-badge-jade">🌟 ${t('星芒印记')}：${marks}</span>
      </div>
      <div class="bt-grid bt-grid-3">
        ${pool.map((p) => {
          const cost = Number(p.exchangeCost || 0);
          return `<div class="bt-card bt-card-pad">
            <div class="bt-between" style="margin-bottom:8px">
              ${rarityBadge(p.rarity)}
              <span class="bt-muted" style="font-size:11px">${t('单件概率')} ${fmtPct(p.rate)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
              <div style="width:52px;height:56px;display:grid;place-items:center;flex-shrink:0">
                ${(p.kind === 'FLOWER_POT' || p.kind === 'POT') ? `<img src="${BT.potImg(p.key)}" style="max-width:100%;max-height:56px" alt="" />` : `<span style="font-size:36px">${kindEmoji(p.kind)}</span>`}
              </div>
              <div style="min-width:0">
                <div style="font-weight:700;font-size:13.5px;color:var(--bt-gold-bright)">${esc(t(p.name || ''))}</div>
                <div class="bt-muted" style="font-size:11px;line-height:1.4;margin-top:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(t(p.description || ''))}</div>
                ${Number(p.owned) > 0 ? `<div class="bt-muted" style="font-size:11px;margin-top:2px">${t('已拥有')} ×${p.owned}</div>` : ''}
              </div>
            </div>
            <button type="button" class="bt-btn bt-btn-sm ${marks >= cost ? 'bt-btn-primary' : ''} bt-btn-block" data-ga="gacha-exchange" data-key="${esc(p.key)}" data-cost="${cost}" ${!cost || marks < cost || BT.busy ? 'disabled' : ''}>
              🌟 ${cost} ${t('印记兑换')}
            </button>
          </div>`;
        }).join('')}
      </div>`;
  };

  BT.actions['p2-gacha-draw'] = async (el) => {
    const currency = el.dataset.currency === 'ticket' ? 'ticket' : 'stardust';
    const count = Number(el.dataset.count || 1);
    const cacheKey = `${currency}:${count}`;
    // 同一档位在网络异常未确认前重试沿用同一 requestId，由服务端幂等防重复扣费
    const requestId = BT.P2.drawReqIds[cacheKey] || (window.crypto && crypto.randomUUID ? crypto.randomUUID() : `req-${Date.now()}-${Math.floor(Math.random() * 1e9)}`);
    BT.P2.drawReqIds[cacheKey] = requestId;
    const r = await BT.act(
      () => BT.api('POST', '/store/gacha/draw', { count, currency, requestId }),
      null,
      { skipExtras: true }
    );
    if (r && r.results) {
      delete BT.P2.drawReqIds[cacheKey];
      BT.P2.lastDraw = r;
      if (window.BloomAnalytics && BloomAnalytics.track) {
        BloomAnalytics.track('gacha_draw', { platform: 'web', currency, count, pity: r.state?.pityCount || 0 });
      }
    }
  };

  BT.actions['p2-gacha-clear-results'] = () => {
    BT.P2.lastDraw = null;
    BT.renderContent();
  };

  BT.actions['p2-gacha-ms-claim'] = async (el) => {
    const target = Number(el.dataset.target || 0);
    const body = target > 0 ? { target } : {};
    const r = await BT.act(() => BT.api('POST', '/store/gacha/milestones/claim', body), t('外观里程碑奖励已领取！'), { skipExtras: true });
    if (r) BT.P2.lastMilestoneClaim = r;
  };

  // 覆盖原 gacha-exchange：增加星芒印记消耗确认弹窗，防止误点
  BT.modals.p2Exchange = (m) => {
    const d = BT.cache.gachaData || {};
    const it = (d.pool || []).find((x) => x.key === m.key);
    const cost = Number(it?.exchangeCost || m.cost || 0);
    const marks = Number(d.marks || 0);
    const name = it ? (it.name || m.key) : m.key;
    return BT.modalShell(
      t('星芒印记定向兑换'),
      `<div style="text-align:center;margin-bottom:12px"><div style="font-size:40px">✨</div>
        <div style="font-size:16px;font-weight:800;color:var(--bt-gold-bright)">${esc(name)}</div>
        <p class="bt-muted" style="font-size:12.5px;margin-top:8px">${t('将消耗 {0} 枚星芒印记（当前拥有 {1} 枚），不消耗星辰。兑换后直接发放外观并计入收集里程碑。', [cost, marks])}</p>
      </div>`,
      `<button type="button" class="bt-btn" data-ga="close-modal">${t('取消')}</button>
       <button type="button" class="bt-btn bt-btn-primary" data-ga="p2-gacha-exchange-confirm" data-key="${esc(m.key)}" ${marks < cost ? 'disabled' : ''}>${t('确认兑换')}</button>`
    );
  };

  BT.actions['gacha-exchange'] = (el) => {
    BT.openModal({ type: 'p2Exchange', key: el.dataset.key, cost: Number(el.dataset.cost || 0) });
  };

  BT.actions['p2-gacha-exchange-confirm'] = async (el) => {
    const key = el.dataset.key;
    BT.closeModal();
    await BT.act(() => BT.api('POST', `/store/gacha/exchange/${encodeURIComponent(key)}`, {}), t('兑换成功！星芒印记已扣除，外观已发放'), { skipExtras: true });
  };

  // ==========================================================================
  // 2. 花艺季票（28 天、40 档 × 250 分、每日 400 分上限、双轨领奖）
  // ==========================================================================
  BT.pages.pass = function () {
    BT.loadModule('passData', () => BT.api('GET', '/store/pass'));
    const p = BT.cache.passData;
    if (!p) return `<div class="bt-skeleton" style="height:260px;margin-top:24px"></div>`;
    if (p.__error) return `<div class="bt-card bt-card-pad">${esc(p.__error)}</div>`;

    const isDeluxe = p.passTier === 'deluxe';
    const hasPaid = !!p.hasPaid;
    const tierPill = isDeluxe ? t('典藏版已解锁') : hasPaid ? t('进阶版已解锁') : t('免费轨');
    const perTier = p.pointsPerTier || 250;
    const dailyCap = p.dailyCap || 400;
    const maxTier = p.totalTiers || 40;

    return `
      <div class="bt-banner" style="background-image:url('./assets/ui/banner-event.jpg')">
        <div>
          <div class="bt-badge bt-badge-gold" style="margin-bottom:8px">${esc(p.seasonKey || 'SEASON')} · ${t('28 天赛季')}</div>
          <h1>🎫 ${t('花艺季票')}</h1>
          <p>${t('第 {0} 天 / 共 28 天 · 剩余 {1} 天', [p.dayInSeason || 1, p.daysLeft || 0])}</p>
          <div class="bt-row" style="gap:8px;flex-wrap:wrap;margin-top:10px">
            <span class="bt-badge ${hasPaid ? 'bt-badge-gold' : ''}">${tierPill}</span>
            <span class="bt-badge bt-badge-blue">${t('当前等级')} Lv.${p.currentTier || 0}/${maxTier}</span>
            <span class="bt-badge">✦ ${t('积分')} ${p.points || 0}${(p.bonusPoints || 0) > 0 ? `（${t('含典藏直升')} +${p.bonusPoints}）` : ''}</span>
            <span class="bt-badge bt-badge-jade">${t('今日积分')} ${p.todayPoints || 0}/${dailyCap}</span>
          </div>
        </div>
      </div>

      <div class="bt-card bt-card-pad" style="margin-bottom:16px">
        <div style="font-weight:800;font-size:15px;color:var(--bt-gold-bright);margin-bottom:8px">✦ ${t('积分与档位规则')}</div>
        <div class="bt-muted" style="font-size:12.5px;line-height:1.7">
          ${t('每 {0} 积分升 1 级，共 {1} 档（满级需 10,000 分）。每日行为积分上限 {2} 分，满勤 25 天即可满级（28 天赛季可缺勤 3 天）。收获、订单、培育与新图鉴均可得分。', [perTier, maxTier, dailyCap])}
        </div>
        <div class="bt-grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:12px">
          <div class="bt-card" style="padding:12px">
            <div class="bt-between"><b style="color:var(--bt-gold-bright)">${t('进阶版')}</b><b>¥30</b></div>
            <div class="bt-muted" style="font-size:12px;margin:6px 0;line-height:1.55">${t('解锁 40 档进阶轨：共 320 星 + 4,000 金币 + 2 款限定花盆 + 限定相框与花器/贴纸套装 + 星芒券×10')}</div>
            ${!hasPaid ? `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="p2-iap-guide" data-sku="com.bloomtopia.app.season_pass" data-name="${t('花艺季票 · 进阶版')}">${t('前往 App 购买')}</button>` : `<span class="bt-badge bt-badge-jade">✓ ${isDeluxe ? t('已包含在典藏版内') : t('已解锁')}</span>`}
          </div>
          <div class="bt-card" style="padding:12px;border-color:rgba(232,199,120,.4)">
            <div class="bt-between"><b style="color:var(--bt-gold-bright)">${t('典藏版')}</b><b>¥48</b></div>
            <div class="bt-muted" style="font-size:12px;margin:6px 0;line-height:1.55">${t('含进阶版全部内容，另立即直升 5 级（+1,250 分）并赠赛季专属动态铭牌。已购进阶版可补 ¥18 差价升级。')}</div>
            ${!isDeluxe
              ? `<button type="button" class="bt-btn bt-btn-xs ${hasPaid ? 'bt-btn-primary' : ''}" data-ga="p2-iap-guide" data-sku="${hasPaid ? 'com.bloomtopia.app.season_pass_upgrade' : 'com.bloomtopia.app.season_pass_deluxe'}" data-name="${hasPaid ? t('季票补差价升级（¥18）') : t('花艺季票 · 典藏版')}">${hasPaid ? t('补 ¥18 升级（去 App）') : t('前往 App 购买')}</button>`
              : `<span class="bt-badge bt-badge-gold">✓ ${t('典藏版已生效')}</span>`}
          </div>
        </div>
      </div>

      <div style="font-weight:800;font-size:16px;color:var(--bt-gold-bright);margin-bottom:10px">🎁 ${t('40 档双轨奖励（已达成 {0} 档）', [p.currentTier || 0])}</div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${(p.tiers || []).map((tr) => {
          const current = tr.tier === (p.currentTier || 0);
          return `<div class="bt-card" style="padding:12px 14px;${current ? 'border-color:var(--bt-gold);background:rgba(212,175,55,.07)' : ''}">
            <div class="bt-row" style="justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
              <div style="display:flex;align-items:center;gap:10px;min-width:140px">
                <span class="bt-badge ${tr.unlocked ? 'bt-badge-gold' : ''}" style="font-size:13px;padding:5px 10px">Lv.${tr.tier}</span>
                <span class="bt-muted" style="font-size:12px">${tr.pointsRequired} pts</span>
              </div>
              <div style="flex:1;min-width:220px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px">
                <div class="bt-card" style="padding:8px 10px;background:rgba(110,231,160,.05)">
                  <div class="bt-between" style="margin-bottom:4px"><span style="font-size:11.5px;color:#6ee7a0;font-weight:700">${t('免费轨')}</span>
                    ${tr.freeClaimed ? `<span class="bt-badge" style="font-size:10px">${t('已领取')}</span>` : `<button type="button" class="bt-btn bt-btn-xs ${tr.canClaimFree ? 'bt-btn-primary' : ''}" data-ga="p2-pass-claim" data-tier="${tr.tier}" data-track="FREE" ${!tr.canClaimFree || BT.busy ? 'disabled' : ''}>${tr.canClaimFree ? t('领取') : t('未达成')}</button>`}
                  </div>
                  <div style="font-size:12px;line-height:1.45">${esc(passRewardTextV2(tr.free))}</div>
                </div>
                <div class="bt-card" style="padding:8px 10px;background:rgba(232,199,120,.06)">
                  <div class="bt-between" style="margin-bottom:4px"><span style="font-size:11.5px;color:var(--bt-gold-bright);font-weight:700">${t('进阶轨')}${isDeluxe ? ` · ${t('典藏')}` : ''}</span>
                    ${tr.paidClaimed ? `<span class="bt-badge" style="font-size:10px">${t('已领取')}</span>` : `<button type="button" class="bt-btn bt-btn-xs ${tr.canClaimPaid ? 'bt-btn-primary' : ''}" data-ga="p2-pass-claim" data-tier="${tr.tier}" data-track="PAID" ${!tr.canClaimPaid || BT.busy ? 'disabled' : ''}>${tr.canClaimPaid ? t('领取') : hasPaid ? t('未达成') : '🔒'}</button>`}
                  </div>
                  <div style="font-size:12px;line-height:1.45">${esc(passRewardTextV2(tr.paid))}</div>
                </div>
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>`;
  };

  function passRewardTextV2(r) {
    if (!r) return '-';
    const parts = [];
    const coins = Number(r.coins || 0) + Number(r.petals || 0) * 20;
    if (coins > 0) parts.push(`${BT.num ? BT.num(coins) : coins} ${t('金币')}`);
    if (Number(r.stardust || 0) > 0) parts.push(`${r.stardust} ${t('星辰')}`);
    (r.items || []).forEach((it) => {
      const q = Number(it.quantity || 1);
      parts.push(`${itemKeyLabel(it.itemKey)}${q > 1 ? ' ×' + q : ''}`);
    });
    (r.collectibles || []).forEach((c) => parts.push(c.name ? t(c.name) : ''));
    if (r.itemKey && !parts.some((x) => x.includes(itemKeyLabel(r.itemKey)))) parts.push(itemKeyLabel(r.itemKey));
    return parts.length ? parts.join(' + ') : '-';
  }

  BT.actions['p2-pass-claim'] = async (el) => {
    const tier = Number(el.dataset.tier || 0);
    const track = el.dataset.track === 'PAID' ? 'PAID' : 'FREE';
    await BT.act(
      () => BT.api('POST', '/store/pass/claim', { tier, track }),
      t('第 {0} 档{1}奖励已领取！', [tier, track === 'PAID' ? t('进阶轨') : t('免费轨')]),
      { skipExtras: true }
    );
  };

  // ==========================================================================
  // 3. 商城礼包专区（月卡 ¥18 / 典藏 ¥30 / 补差 ¥12、首充 ¥6、星尘包、季票入口与月卡补领）
  // ==========================================================================
  function renderGiftPackSection() {
    BT.loadModule('packsP2Data', () => BT.api('GET', '/store/packs'));
    const p = BT.cache.packsP2Data;
    if (!p) return '';
    const m = p.monthly || {};
    const packs = (p.packs || []).filter((pk) => !pk.isUpgradePack && pk.kind !== 'starter_pack' && pk.kind !== 'no_ads');
    const iconFor = (kind) => {
      switch (kind) {
        case 'first_charge': return '🎉';
        case 'monthly_dew': return '🌙';
        case 'gardening_assistant': return '👑';
        case 'season_pass': return '🎫';
        case 'season_pass_deluxe': return '🏆';
        case 'stardust_pack': return '✦';
        default: return '🎁';
      }
    };
    const monthlyBar = m.hasMonthly
      ? `<div class="bt-card" style="padding:12px 14px;margin-bottom:12px;border-color:rgba(212,175,55,.4);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div>
            <b style="color:var(--bt-gold-bright);font-size:13.5px">${m.hasDeluxe ? '👑 ' + t('园丁典藏月卡生效中') : '🌙 ' + t('星光月卡生效中')}</b>
            <div class="bt-muted" style="font-size:12px;margin-top:4px">
              ${m.hasDeluxe ? t('特权：+1 额外培育队列 · 一键批量照料 · 每日免费刷新 +1（每日星与普通月卡共享不重复）') : t('每日可领 {0} 星辰（漏登可在 {1} 天内补领）· 每日免费刷新 +1', [m.dailyStardust || 15, m.graceDays || 3])}
              ${(m.claimableCount || 0) > 0 ? ` · <span style="color:var(--bt-gold-bright)">${t('当前可领 {0} 天（共 +{1} 星）', [m.claimableCount, m.claimableStardust || 0])}</span>` : ` · <span style="color:#6ee7a0">${t('今日星礼已领')}</span>`}
            </div>
          </div>
          ${(m.claimableCount || 0) > 0 ? `<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" id="p2-monthly-claim" data-ga="p2-monthly-claim">${t('领取月卡星礼 +{0} 星', [m.claimableStardust || 0])}</button>` : ''}
        </div>`
      : `<div class="bt-card bt-muted" style="padding:10px 14px;margin-bottom:12px;font-size:12.5px">${t('🌙 星光月卡 ¥18（每日 15 星，3 日补领）/ 园丁典藏月卡 ¥30（额外培育队列 + 一键照料 + 园丁帽）：开通后每日在此一键领取星礼。')}</div>`;

    const upgHtml = [];
    if (p.monthlyUpgradeOffer && p.monthlyUpgradeOffer.eligible) {
      upgHtml.push(`<div class="bt-card" style="padding:10px 14px;margin-bottom:10px;border-color:rgba(232,199,120,.45);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <div style="font-size:12.5px">${t('💡 已持有星光月卡：补 ¥12 差价即可升级园丁典藏月卡（解锁额外培育队列、批量照料与园丁帽）')}</div>
        <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="p2-iap-guide" data-sku="${esc(p.monthlyUpgradeOffer.productId || 'com.bloomtopia.app.monthly_dew_upgrade')}" data-name="${t('月卡补差价升级（¥12）')}">${t('了解升级')} ¥12</button>
      </div>`);
    }

    return `<div id="shop-gift-packs" style="margin-bottom:22px">
      <div class="bt-between" style="margin-bottom:10px;flex-wrap:wrap;gap:8px">
        <h3 style="margin:0;font-size:17px;color:var(--bt-gold-bright)">🎁 ${t('花园礼遇礼包')}</h3>
        <span class="bt-muted" style="font-size:11.5px">${t('账号全平台互通 · 现金礼包在 iOS App 内购后 Web 同步享有全部权益')}</span>
      </div>
      ${monthlyBar}
      ${upgHtml.join('')}
      <div class="bt-grid" style="grid-template-columns:repeat(auto-fill,minmax(245px,1fr));gap:12px">
        ${packs.map((pk) => {
          const desc = pk.description ? t(pk.description) : '';
          const perks = (pk.perks || []).slice(0, 3);
          return `<div class="bt-card bt-card-pad" style="display:flex;flex-direction:column">
            <div class="bt-between" style="margin-bottom:6px;gap:6px">
              <b style="font-size:14px;color:var(--bt-gold-bright)">${iconFor(pk.kind)} ${esc(pk.name || '')}</b>
              <span class="bt-badge bt-badge-gold" style="font-size:12px">${esc(pk.price || '')}</span>
            </div>
            ${pk.tag ? `<div style="font-size:11px;color:#6ee7a0;margin-bottom:4px">${esc(pk.tag)}${pk.firstPurchaseAvailable ? ' · ' + t('首购双倍') : ''}</div>` : ''}
            <div class="bt-muted" style="font-size:11.5px;line-height:1.5;flex:1;margin-bottom:8px">${esc(desc)}</div>
            ${perks.length ? `<div style="font-size:11px;color:var(--bt-gold);margin-bottom:10px;line-height:1.5">✦ ${perks.map((x) => esc(t(x))).join('<br>✦ ')}</div>` : ''}
            <div class="bt-between" style="gap:6px">
              ${pk.owned ? `<span class="bt-badge bt-badge-jade" style="font-size:11px">✓ ${pk.entitlementKey ? t('已开通') : t('已购买')}</span>` : `<span class="bt-muted" style="font-size:10.5px">${esc(pk.kind === 'monthly_dew' || pk.kind === 'gardening_assistant' ? t('月卡可续费') : '')}</span>`}
              <button type="button" class="bt-btn bt-btn-xs ${pk.kind === 'monthly_dew' || pk.kind === 'gardening_assistant' ? 'bt-btn-primary' : ''}" data-ga="p2-iap-guide" data-sku="${esc(pk.productId || '')}" data-name="${esc(pk.name || '')}">
                ${pk.owned && (pk.kind === 'monthly_dew' || pk.kind === 'gardening_assistant') ? t('去 App 续费') : t('去 App 购买')}
              </button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }

  const _origShopPage = BT.pages.shop;
  BT.pages.shop = function () {
    const html = _origShopPage.apply(this, arguments);
    const sec = renderGiftPackSection();
    const segIdx = html.indexOf('<div class="bt-seg"');
    if (segIdx >= 0) return html.slice(0, segIdx) + sec + html.slice(segIdx);
    return sec + html;
  };

  BT.modals.p2IapGuide = (m) => {
    const name = m.name || t('商城礼包');
    const body = `<div style="text-align:center;margin-bottom:14px">
      <div style="font-size:46px;margin-bottom:8px">🍎</div>
      <div style="font-size:16px;font-weight:800;color:var(--bt-gold-bright)">${esc(name)}</div>
      <p class="bt-muted" style="font-size:13px;line-height:1.7;margin-top:10px">${t('Bloomtopia 账号进度全平台实时同步。为保证 Apple 支付票据安全验签，现金礼包与月卡请前往 iOS App 使用同一账号购买：')}</p>
      <div class="bt-card" style="padding:12px;margin:12px 0;text-align:left;font-size:12.5px;line-height:1.8">
        <b>iOS App</b> → ${t('底部「商店」或「更多 → 花艺季票」')} → ${t('选择礼包点击购买')}<br/>
        <span class="bt-muted">SKU: <code>${esc(m.sku || '')}</code></span>
      </div>
      <p class="bt-muted" style="font-size:12px">${t('提示：星辉温室外观可直接用游戏内星辰（25/225 星）或签到与月卡赠送的星芒券抽取，无需现金也能集齐！')}</p>
    </div>`;
    return BT.modalShell(
      t('内购指南'),
      body,
      `<button type="button" class="bt-btn" data-ga="close-modal">${t('知道了')}</button>
       <button type="button" class="bt-btn bt-btn-primary" data-ga="p2-guide-go-gacha">${t('去免费扭蛋看看')}</button>`
    );
  };

  BT.actions['p2-iap-guide'] = (el) => {
    BT.openModal({ type: 'p2IapGuide', sku: el.dataset.sku || '', name: el.dataset.name || '' });
  };

  BT.actions['p2-guide-go-gacha'] = () => {
    BT.closeModal();
    BT.go('gacha');
  };

  BT.actions['p2-monthly-claim'] = async () => {
    const r = await BT.act(() => BT.api('POST', '/store/daily-reward', {}), null, { skipExtras: true });
    if (r) {
      const summary = (BT.P1 && BT.P1.bundleParts(r.rewards || r).join(' · ')) || '';
      const extraNote = (r.catchupDays || 0) > 0 ? `<p class="bt-muted" style="font-size:12px;margin-top:8px">${t('含补领 {0} 天漏登星礼（最多补领最近 3 天）', [r.catchupDays])}</p>` : '';
      BT.openModal({
        type: 'simpleHtml',
        title: t('月卡星礼已到账'),
        html: `<div style="text-align:center"><div style="font-size:44px;margin-bottom:10px">🌙</div><p style="color:var(--bt-gold-bright);font-size:17px;font-weight:800">+${r.rewards?.stardust || 15} ${t('星辰')}</p><div>${summary}</div>${extraNote}</div>`,
      });
    }
  };

  // 增强原签到/月卡礼遇按钮文案与结果展示（保留原入口）
  BT.actions['daily-reward'] = BT.actions['p2-monthly-claim'];

  // ==========================================================================
  // 4. 花园批量照料（典藏月卡）& 培育临时队列提示
  // ==========================================================================
  const _origGardenPage = BT.pages.garden;
  BT.pages.garden = function () {
    const html = _origGardenPage.apply(this, arguments);
    const anchor = 'data-ga="water-all"';
    const i = html.indexOf(anchor);
    if (i < 0) return html;
    const endBtn = html.indexOf('</button>', i);
    if (endBtn < 0) return html;
    const insertAt = endBtn + '</button>'.length;
    const btn = `<button type="button" class="bt-dock-btn" data-ga="p2-care-all-fert" id="garden-batch-fert-btn" title="${t('典藏月卡特权：一键为所有未满养分的花田施肥（普通营养液预算上限 1,000 金币）；星光月卡可在 App 补 ¥12 升级')}">🌿 <span class="bt-dock-label-sm-hide">${t('批量施肥')}</span></button>`;
    return html.slice(0, insertAt) + btn + html.slice(insertAt);
  };

  BT.actions['p2-care-all-fert'] = async () => {
    const r = await BT.act(
      () => BT.api('POST', '/garden/plots/care-all', { mode: 'fertilize', itemKey: 'basic_fertilizer', maxCoins: 1000 }),
      (res) => (res && Number(res.done || 0) > 0
        ? t('批量施肥完成：已为 {0} 块花田施肥（约耗 {1} 金币）{2}', [res.done, res.estimatedCoinsSpent || 0, res.budgetStopped ? t('，已达单次预算上限') : ''])
        : t('所有生长中的花田养分都很充足，无需施肥')),
      { skipExtras: false }
    );
    if (r) BT.loadCoreExtras(true).catch(() => {});
  };

  const _origLabPage = BT.pages.lab;
  BT.pages.lab = function () {
    const html = _origLabPage.apply(this, arguments);
    const slots = (view.breeding && view.breeding.breedingSlots && view.breeding.breedingSlots.slots) || [];
    const temp = slots.filter((sl) => sl.temporary);
    if (!temp.length) return html;
    const note = `<div class="bt-card" id="lab-deluxe-queue-note" style="margin-bottom:12px;padding:12px 16px;border-color:rgba(212,175,55,.5);background:rgba(212,175,55,.1);font-size:13px;color:var(--bt-gold-bright)">
      ✨ ${t('典藏月卡临时培育队列已生效：舱位 {0} 可直接放入亲本杂交（月卡有效期间免费加赠，不占用永久舱位购买；订单与亲本选择同样生效）', [temp.map((sl) => sl.slot).join('、')])}
    </div>`;
    return note + html;
  };
})();
