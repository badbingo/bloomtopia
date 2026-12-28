/* P1 地基第三批（WP10 社交温度 / WP8 种子与花器经济 / WP11 运营底座前端承接）
 * 全部通过包装 BT.pages / BT.modals / BT.actions 挂载，不修改原页面内部状态机。
 */
(function () {
  'use strict';
  const BT = window.BT;
  if (!BT) return;

  const t = (s, v) => BT.t(s, v);
  const esc = (s) => BT.esc(s);
  const say = (msg, isErr) => {
    if (typeof window.toast === 'function') window.toast(msg, !!isErr);
    else if (BT.toast) BT.toast(msg, !!isErr);
  };

  // 页面内本地状态（不进 BT.cache，避免 BT.act 清空时丢失 UI 状态）
  BT._p4 = BT._p4 || {
    busy: false,
    coopConfettiUntil: 0,
    coopNotice: '',
    kindnessNotice: '',
    circleNotice: '',
    giftNotice: '',
  };
  const P = BT._p4;

  const KINDNESS_FETCH = {
    kindnessOv: () => BT.api('GET', '/social/kindness'),
    kindnessAlbum: () => BT.api('GET', '/social/kindness/friend-seed-album'),
    circlePosts: () => BT.api('GET', '/social/circle/posts'),
    coopRewards: () => BT.api('GET', '/social/coop/rewards'),
  };

  function loadKindnessModules(alsoCoop) {
    Object.keys(KINDNESS_FETCH).forEach((k) => {
      if (!alsoCoop && k === 'coopRewards') return;
      BT.loadModule(k, KINDNESS_FETCH[k]);
    });
  }

  async function forceReload(keys, alsoModals) {
    await Promise.all(keys.map((k) => BT.ensure(k, KINDNESS_FETCH[k], { force: true }).catch(() => null)));
    if (typeof renderContent === 'function') {
      try { renderContent(); } catch (e) { BT.renderAll(); }
    } else {
      BT.renderAll();
    }
    if (alsoModals) BT.renderModals();
  }

  function reactionLabel(key) {
    if (key === 'phrase_pretty') return t('太美了');
    if (key === 'phrase_recipe') return t('求配方');
    if (key === 'phrase_healing') return t('好治愈');
    return key;
  }

  const CIRCLE_KEYS = ['❤️', '🌸', '✨', 'phrase_pretty', 'phrase_recipe', 'phrase_healing'];

  // ---------------- WP10 心意值横幅卡片 ----------------
  function kindnessBannerHtml() {
    loadKindnessModules(true);
    const ov = BT.cache.kindnessOv;
    const tp = (ov && ov.todayProgress) || {};
    return `<div class="bt-card bt-card-pad" data-testid="p4-kindness-card" style="margin-bottom:14px;border:1px solid rgba(232,193,104,.35);background:linear-gradient(135deg,rgba(18,48,38,.96),rgba(10,28,24,.96))">
      <div class="bt-between" style="flex-wrap:wrap;gap:12px">
        <div>
          <div style="font-family:var(--bt-serif);font-size:18px;font-weight:800;color:var(--bt-gold-bright)">💗 ${t('心意值与好友互助')}</div>
          <div style="margin-top:4px;font-size:15px">
            <span data-testid="p4-kindness-balance" style="font-size:24px;font-weight:900;color:var(--bt-gold)">${ov ? ov.balance : '…'}</span>
            <span class="bt-muted" style="font-size:12px"> ${t('心意值')}</span>
            ${ov && ov.pendingBalance ? `<span class="bt-muted" style="font-size:12px;margin-left:8px">${t('（{0} 延迟发放中）', [ov.pendingBalance])}</span>` : ''}
          </div>
        </div>
        <div class="bt-row" style="gap:8px;flex-wrap:wrap">
          <button type="button" class="bt-btn bt-btn-primary" data-ga="p4-water-all" data-testid="p4-water-all">💧 ${t('一键互助浇水')}</button>
          <button type="button" class="bt-btn bt-btn-sm" data-ga="p4-open-kindness-shop" data-testid="p4-open-kindness-shop">🎁 ${t('心意值商城')}</button>
          <button type="button" class="bt-btn bt-btn-sm bt-btn-ghost" data-ga="p4-circle-open">🌸 ${t('晒花束')}</button>
        </div>
      </div>
      <div class="bt-muted" style="font-size:12px;margin-top:8px">
        ${t('今日满额：赠花 {0}/{1} · 互助浇水 {2}/{3} · 盖火漆印回信免费 +5 心意值', [
          tp.giftCount || 0, tp.giftFullLimit || 3, tp.waterCount || 0, tp.waterFullLimit || 5,
        ])}
      </div>
      <div style="font-size:11.5px;color:var(--bt-muted);margin-top:4px">${t('好友浇水按每株剩余时间 3% 减时（30~300 秒）；心意值不可充值，只可兑换种子袋、友谊花盆与双人贴纸。')}</div>
      ${P.kindnessNotice ? `<div style="margin-top:8px;color:var(--bt-gold-bright);font-size:13px" data-testid="p4-kindness-notice">${esc(P.kindnessNotice)}</div>` : ''}
    </div>`;
  }

  // ---------------- WP10 心意值商城弹窗 ----------------
  BT.modals.p4KindnessShop = function () {
    loadKindnessModules(false);
    const ov = BT.cache.kindnessOv;
    const album = BT.cache.kindnessAlbum;
    const catHtml = ov && ov.catalog
      ? ov.catalog.map((it) => {
        const owned = Number(it.ownedCount || 0);
        const nonRepeat = it.kind !== 'SEED_BAG' && owned > 0;
        return `<div class="bt-card" style="padding:12px;margin-bottom:10px">
          <div class="bt-between">
            <div style="font-weight:800;color:var(--bt-gold-bright)">${esc(t(it.name))}</div>
            <div style="font-weight:900;color:var(--bt-gold)">${it.cost} ${t('心意值')}</div>
          </div>
          <div class="bt-muted" style="font-size:12px;margin:6px 0 10px;line-height:1.5">${esc(t(it.description || ''))}</div>
          <div class="bt-between">
            <span class="bt-muted" style="font-size:11.5px">${it.kind !== 'SEED_BAG' ? `${t('已拥有')} ${owned}` : t('每次随机开出 2 颗 U/R 种子')}</span>
            ${nonRepeat
              ? `<span class="bt-badge bt-badge-jade">✓ ${t('已永久解锁')}</span>`
              : `<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="p4-redeem" data-item="${esc(it.itemKey)}" data-testid="p4-redeem-${esc(it.itemKey)}">${t('兑换')}</button>`}
          </div>
        </div>`;
      }).join('')
      : `<div class="bt-muted">${t('加载中…')}</div>`;

    const bondHtml = (ov && ov.flowerBonds && ov.flowerBonds.length)
      ? `<div style="margin-top:10px">${ov.flowerBonds.map((b) => `<div class="bt-row" style="gap:8px;margin-bottom:4px;font-size:12.5px">💞 ${esc(b.friendName || '')} <span class="bt-badge">${esc(t(b.name || '花缘羁绊 Lv.1'))}</span></div>`).join('')}</div>`
      : '';

    const entries = (album && album.entries ? album.entries : []).filter((e) => Number(e.distinctSenders || 0) > 0 || e.canSynthesize);
    const albumHtml = `<div style="margin-top:14px;border-top:1px solid rgba(255,255,255,.1);padding-top:10px">
      <div style="font-weight:800;color:var(--bt-gold-bright);margin-bottom:4px">📖 ${t('花缘纪念册 · 友缘种子合成')}</div>
      <div class="bt-muted" style="font-size:12px;margin-bottom:8px">${t('同一花种累计收到满 3 位不同好友赠送，可拼合 1 颗友缘种子（本周已合成 {0}/{1} 颗）', [album ? album.weeklySynthesized : 0, album ? album.weeklyLimit : 2])}</div>
      ${entries.length ? entries.slice(0, 8).map((e) => `<div class="bt-between" style="font-size:12.5px;padding:5px 0">
        <span>${esc(e.flowerName || e.flowerKey)}（${e.distinctSenders || 0}/3）</span>
        <button type="button" class="bt-btn bt-btn-xs" data-ga="p4-synth-seed" data-flower="${esc(e.flowerKey)}" ${e.canSynthesize ? '' : 'disabled'}>${t('合成友缘种子')}</button>
      </div>`).join('') : `<div class="bt-muted" style="font-size:12px">${t('收到不同好友的赠花后，可在这里记录与拼合友缘种子。')}</div>`}
    </div>`;

    const body = `<div class="bt-row" style="justify-content:space-between;align-items:center;margin-bottom:10px">
        <div>${t('当前可用心意值')}：<b style="font-size:22px;color:var(--bt-gold)" data-testid="p4-shop-balance">${ov ? ov.balance : '…'}</b></div>
        <span class="bt-muted" style="font-size:11.5px">${t('不可兑换星辰或金币')}</span>
      </div>
      ${P.kindnessNotice ? `<div style="color:var(--bt-gold-bright);font-size:12.5px;margin-bottom:8px" data-testid="p4-shop-notice">${esc(P.kindnessNotice)}</div>` : ''}
      <div style="max-height:50vh;overflow:auto;padding-right:4px">${catHtml}</div>
      ${bondHtml}
      ${albumHtml}`;
    return BT.modalShell(t('心意值商城'), body, '', { wide: true });
  };

  // ---------------- WP10 花友圈轻 UGC 晒花卡 ----------------
  function circlePostsHtml() {
    const data = BT.cache.circlePosts;
    const posts = (data && data.posts) || [];
    const cards = posts.slice(0, 6).map((p) => {
      const counts = p.reactionCounts || {};
      const mine = p.myReactions || [];
      const stems = (p.stems || []).map((s) => `${t(s.name || s.flowerKey)}×${s.count || 1}`).join(' · ');
      return `<div class="bt-card" style="padding:11px;margin-bottom:10px;background:rgba(12,34,27,.72)">
        <div class="bt-between" style="font-size:11.5px;color:var(--bt-muted)">
          <span>${esc(p.authorName || t('花匠'))} · ${p.kind === 'GARDEN' ? t('花园快照') : t('晒花束')}</span>
          <span>${p.stems && p.stems.length ? esc(stems) : ''}</span>
        </div>
        <div style="font-weight:800;color:var(--bt-gold-bright);margin:5px 0 3px">${esc(p.title || '')}</div>
        ${p.note ? `<div style="font-size:12.5px;color:#e6dcc4;margin-bottom:8px">“${esc(p.note)}”</div>` : ''}
        <div class="bt-row" style="gap:6px;flex-wrap:wrap">
          ${CIRCLE_KEYS.map((key, idx) => {
            const active = mine.includes(key);
            const c = counts[key] || 0;
            return `<button type="button" class="bt-btn bt-btn-xs ${active ? 'bt-btn-primary' : 'bt-btn-ghost'} p4-circle-react"
              data-ga="p4-circle-react" data-post="${esc(p.id)}" data-reaction="${esc(key)}" data-testid="p4-react-${idx}-${esc(p.id)}">${esc(reactionLabel(key))}${c ? ' ' + c : ''}</button>`;
          }).join('')}
          ${p.isMine ? `<button type="button" class="bt-btn bt-btn-xs" style="margin-left:auto" data-ga="p4-circle-share" data-post="${esc(p.id)}" data-testid="p4-share-${esc(p.id)}">📮 ${t('一键分享配方')}</button>` : ''}
        </div>
      </div>`;
    }).join('');

    return `<div class="bt-card bt-card-pad" data-testid="p4-circle-section" style="margin-bottom:14px;border:1px solid rgba(232,193,104,.25)">
      <div class="bt-between" style="flex-wrap:wrap;gap:8px;margin-bottom:10px">
        <div>
          <div style="font-family:var(--bt-serif);font-size:18px;font-weight:800;color:var(--bt-gold-bright)">🌷 ${t('晒花束 · 轻花友圈')}</div>
          <div class="bt-muted" style="font-size:11.5px;margin-top:2px">${t('晒花束或花园快照，用表情与预设短句互相回应；没有复杂评论区。')}</div>
        </div>
        <button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="p4-circle-open" data-testid="p4-circle-open">📷 ${t('晒一晒')}</button>
      </div>
      ${P.circleNotice ? `<div style="font-size:12.5px;color:var(--bt-gold-bright);margin-bottom:8px" data-testid="p4-circle-notice">${esc(P.circleNotice)}</div>` : ''}
      ${cards || `<div class="bt-muted" style="font-size:12.5px;padding:6px 0">${data ? t('还没有花友晒花，点「晒一晒」发第一张吧！') : t('花友晒花加载中…')}</div>`}
    </div>`;
  }

  BT.modals.p4CircleCompose = function () {
    const m = BT.modal;
    const body = `<div style="display:grid;gap:10px">
      <label style="font-size:13px">${t('卡片类型')}
        <select class="bt-input" id="p4-circle-kind" data-testid="p4-circle-kind" style="margin-top:4px;width:100%">
          <option value="BOUQUET" ${m.kind === 'GARDEN' ? '' : 'selected'}>${t('晒花束')}</option>
          <option value="GARDEN" ${m.kind === 'GARDEN' ? 'selected' : ''}>${t('花园快照')}</option>
        </select>
      </label>
      <label style="font-size:13px">${t('标题（30 字内）')}
        <input class="bt-input" id="p4-circle-title" data-testid="p4-circle-title" maxlength="30" value="${esc(m.title || '')}" placeholder="${t('今日花束')}" style="margin-top:4px;width:100%" />
      </label>
      <label style="font-size:13px">${t('主花花种（英文 key，可选默认星尘豌豆）')}
        <input class="bt-input" id="p4-circle-flower" data-testid="p4-circle-flower" value="${esc(m.flowerKey || 'stardust_pea')}" style="margin-top:4px;width:100%" />
      </label>
      <label style="font-size:13px">${t('附言（最多 100 字，纯文字）')}
        <textarea class="bt-input" id="p4-circle-note" data-testid="p4-circle-note" maxlength="100" rows="3" placeholder="${t('清晨刚剪下的花束…')}" style="margin-top:4px;width:100%">${esc(m.note || '')}</textarea>
      </label>
      <div class="bt-muted" style="font-size:11.5px">${t('请勿填写联系方式或链接；点「求配方」的花友可由你一键分享配方。')}</div>
      ${P.circleNotice ? `<div style="color:var(--bt-gold-bright);font-size:12.5px">${esc(P.circleNotice)}</div>` : ''}
      <button type="button" class="bt-btn bt-btn-primary" data-ga="p4-circle-submit" data-testid="p4-circle-submit">${t('发布到花友圈')}</button>
    </div>`;
    return BT.modalShell(t('发布晒花卡'), body, '');
  };

  // ---------------- WP10 合作社周奖励 + 礼花庆祝 ----------------
  function coopRewardsHtml() {
    const st = BT.cache.coopRewards;
    const tiers = (st && st.tiers) || [];
    const showConfetti = P.coopConfettiUntil > Date.now();
    const confettiPieces = showConfetti
      ? Array.from({ length: 28 }).map((_, i) => {
        const left = (i * 37) % 96;
        const delay = ((i % 6) * 0.12).toFixed(2);
        const colors = ['#f5c86b', '#ff8fa3', '#7ad9a6', '#8ec5ff', '#ffe7a8'];
        return `<span class="p4-confetti-piece" style="left:${left}%;background:${colors[i % colors.length]};animation-delay:${delay}s"></span>`;
      }).join('')
      : '';

    return `<div class="bt-card bt-card-pad" data-testid="p4-coop-rewards" style="margin-top:14px;border:1px solid rgba(232,193,104,.4);position:relative;overflow:hidden">
      ${showConfetti ? `<div class="p4-confetti-box" data-testid="p4-coop-confetti">${confettiPieces}</div>` : ''}
      <div class="bt-between" style="flex-wrap:wrap;gap:10px">
        <div>
          <div style="font-weight:900;font-size:16px;color:var(--bt-gold-bright)">🎊 ${t('合作社每周惊喜奖励')}</div>
          <div class="bt-muted" style="font-size:12px;margin-top:3px">${t('周日晚 22 点自动结算发给全体达标成员；也可在此提前领取并绽放礼花庆祝。')}</div>
        </div>
        <button type="button" class="bt-btn bt-btn-primary" data-ga="p4-coop-claim" data-testid="p4-coop-claim">🎁 ${t('领取本周合作社奖励')}</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;margin-top:12px">
        ${tiers.map((tr) => `<div class="bt-card" style="padding:9px;background:rgba(10,28,22,.6)">
          <div style="font-weight:700;font-size:12.5px">${tr.points || 0} 积分 · ${esc(t(tr.name || ''))}</div>
          <div style="font-size:12px;color:var(--bt-gold-bright);margin:4px 0">${esc(t(tr.rewardLabel || ''))}</div>
          <div style="font-size:11.5px">${tr.claimed ? `<span style="color:#7ad9a6">✓ ${t('已发放')}</span>` : tr.unlocked ? `<span style="color:var(--bt-gold)">${t('可领取')}</span>` : `<span class="bt-muted">${t('未达成')}</span>`}</div>
        </div>`).join('')}
      </div>
      ${P.coopNotice ? `<div style="margin-top:10px;color:var(--bt-gold-bright);font-weight:700" data-testid="p4-coop-notice">${esc(P.coopNotice)}</div>` : ''}
    </div>`;
  }

  // ---------------- WP8 花艺未解锁花器：在 bouquet modal 中禁用 ----------------
  const prevBouquetModal = BT.modals.bouquet;
  if (typeof prevBouquetModal === 'function') {
    BT.modals.bouquet = function (m) {
      const html = prevBouquetModal(m);
      const data = BT.cache.floristry || {};
      let out = html;
      (data.vases || []).filter((v) => v.owned === false).forEach((v) => {
        const sel = `data-ga="bouquet-vase" data-key="${v.key}"`;
        const pos = out.indexOf(sel);
        if (pos < 0) return;
        const bStart = out.lastIndexOf('<button', pos);
        const bEnd = out.indexOf('</button>', pos);
        if (bStart < 0 || bEnd < 0) return;
        const oldBtn = out.slice(bStart, bEnd + 9);
        if (oldBtn.indexOf('disabled') >= 0) return;
        const newBtn = oldBtn.replace('<button ', `<button disabled title="${esc(v.unlockHint || t('未解锁'))}" data-unowned="1" data-testid="vase-locked-${esc(v.key)}" `)
          .replace(`>${esc(v.name)}<`, `>🔒 ${esc(v.name)}<`);
        out = out.slice(0, bStart) + newBtn + out.slice(bEnd + 9);
      });
      return out;
    };

    const prevBouquetVaseAct = BT.actions['bouquet-vase'];
    BT.actions['bouquet-vase'] = function (el) {
      const key = el.dataset.key;
      const data = BT.cache.floristry || {};
      const v = (data.vases || []).find((x) => x.key === key);
      if (v && v.owned === false) {
        say(v.unlockHint || t('该花器尚未解锁'), true);
        return;
      }
      return prevBouquetVaseAct && prevBouquetVaseAct(el);
    };
  }

  // ---------------- WP8 商店种子锁态展示与购买拦截 ----------------
  const prevShopPage = BT.pages.shop;
  BT.pages.shop = function () {
    const html = prevShopPage();
    const cat = BT.state.shopFilter || 'SEED';
    const all = (view.shop && view.shop.items) || [];
    let out = html;
    if (cat === 'SEED') {
      all.filter((it) => it.itemType === 'SEED' && it.unlocked === false).forEach((it) => {
        const marker = `data-ga="shop-buy-modal" data-key="${it.key}"`;
        const pos = out.indexOf(marker);
        if (pos < 0) return;
        const bStart = out.lastIndexOf('<button', pos);
        const bEnd = out.indexOf('</button>', pos);
        if (bStart < 0 || bEnd < 0) return;
        const lockBox = `<div style="text-align:right" data-testid="p4-seed-locked-${esc(it.key)}">
          <button type="button" class="bt-btn bt-btn-xs" disabled data-key="${esc(it.key)}">🔒 ${t('未解锁')}</button>
          <div style="font-size:10px;color:var(--bt-muted);margin-top:3px">${esc(it.lockReason || '')}</div>
        </div>`;
        out = out.slice(0, bStart) + lockBox + out.slice(bEnd + 9);
      });
      const note = `<div class="bt-card bt-card-pad" data-testid="p4-seed-shop-note" style="margin-bottom:14px;border:1px solid rgba(232,193,104,.3)">
        <div class="bt-between" style="flex-wrap:wrap;gap:10px">
          <div style="font-size:12.5px">
            <b style="color:var(--bt-gold-bright)">🌱 ${t('种子经济说明')}</b><br/>
            <span class="bt-muted">${t('种子价格按成熟时长分档；购买后需从背包种子播种并继承基因与品级。未上架的钻石传奇花与培育中间花仅能通过杂交获得。')}</span>
          </div>
          <button type="button" class="bt-btn bt-btn-sm" data-ga="p4-open-kindness-shop">💗 ${t('用 80 心意值换友情种子袋')}</button>
        </div>
      </div>`;
      const bannerEnd = out.indexOf('</div>\n      <div class="bt-between"');
      if (bannerEnd > 0) out = out.slice(0, bannerEnd + 6) + '\n      ' + note + out.slice(bannerEnd + 6);
      else out = note + out;
    }
    return out;
  };

  const prevShopBuyModal = BT.actions['shop-buy-modal'];
  BT.actions['shop-buy-modal'] = function (el) {
    const key = el.dataset.key;
    const all = (view.shop && view.shop.items) || [];
    const it = all.find((x) => x.key === key);
    if (it && it.itemType === 'SEED' && it.unlocked === false) {
      say(it.lockReason || t('该种子尚未解锁'), true);
      return;
    }
    if (prevShopBuyModal) return prevShopBuyModal(el);
  };

  // ---------------- WP10 花市赠礼回信卡（盖火漆印 / 回赠一枝） ----------------
  function giftReplyPanelHtml() {
    const gifts = view.flowers && view.flowers.gifts ? view.flowers.gifts : null;
    const rec = (gifts && gifts.received && gifts.received.gifts) || [];
    const rows = rec.slice(0, 10).map((g) => {
      const id = g.id;
      const pending = g.status === 'PENDING';
      const replied = g.replyKind && g.replyKind !== 'RETURNING';
      let actions = '';
      if (pending) {
        actions = `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="p4-gift-claim" data-id="${esc(id)}">${t('收下花朵')}</button>`;
      } else if (replied) {
        actions = `<span style="font-size:12px;color:#7ad9a6">✓ ${g.replyKind === 'WAX_SEAL' ? t('已回火漆印') : t('已回赠')}</span>`;
      } else {
        actions = `<div class="bt-row" style="gap:6px;flex-wrap:wrap">
          <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="p4-gift-reply" data-mode="seal" data-id="${esc(id)}" data-testid="p4-gift-seal-${esc(id)}">${t('盖火漆印回信 +5')}</button>
          <button type="button" class="bt-btn bt-btn-xs" data-ga="p4-gift-reply" data-mode="return" data-id="${esc(id)}" data-testid="p4-gift-return-${esc(id)}">${t('回赠一枝花')}</button>
        </div>`;
      }
      return `<div class="bt-card" style="padding:10px;margin-bottom:8px">
        <div class="bt-between" style="flex-wrap:wrap;gap:8px">
          <div>
            <div style="font-weight:700;font-size:13px;color:var(--bt-gold-bright)">${esc(g.flowerName || g.flowerKey)} · ${g.quantity || 1} ${t('枝')}</div>
            ${g.message ? `<div class="bt-muted" style="font-size:11.5px;margin-top:2px">“${esc(g.message)}”</div>` : ''}
          </div>
          ${actions}
        </div>
        ${!pending && !replied ? `<input class="bt-input" id="p4-gift-msg-${esc(id)}" maxlength="80" placeholder="${t('附上一句回信（可选）')}" style="margin-top:8px;width:100%;font-size:12px;padding:6px 10px" />` : ''}
      </div>`;
    }).join('');

    return `<div class="bt-card bt-card-pad" data-testid="p4-gift-reply-card" style="margin-bottom:14px;border:1px solid rgba(232,193,104,.32)">
      <div style="font-weight:900;font-size:16px;color:var(--bt-gold-bright)">💌 ${t('收花回赠 · 火漆印回信')}</div>
      <div class="bt-muted" style="font-size:12px;margin:4px 0 10px">${t('收下好友的花后，可免费盖火漆印回信（+5 心意值），或从花库回赠一枝花。')}</div>
      ${P.giftNotice ? `<div style="color:var(--bt-gold-bright);font-size:12.5px;margin-bottom:8px" data-testid="p4-gift-notice">${esc(P.giftNotice)}</div>` : ''}
      ${rows || `<div class="bt-muted" style="font-size:12.5px">${t('当前没有收到的鲜花赠礼，去「好友」页送花或收花吧。')}</div>`}
    </div>`;
  }

  // ---------------- 包装既有页面 ----------------
  const prevSocialPage = BT.pages.social;
  BT.pages.social = function () {
    const sub = BT.sub.social || 'friends';
    let html = prevSocialPage();
    const coopExtra = sub === 'coop' ? coopRewardsHtml() : '';
    // 顶部插心意横幅，花友晒花卡插到正文上方（所有社交子页签均可见）
    return kindnessBannerHtml() + circlePostsHtml() + html + coopExtra;
  };

  const prevMarketPage = BT.pages.market;
  BT.pages.market = function () {
    const html = prevMarketPage();
    if ((BT.sub.market || 'inventory') !== 'gifts') return html;
    return giftReplyPanelHtml() + html;
  };

  const prevGardenPage = BT.pages.garden;
  BT.pages.garden = function () {
    const html = prevGardenPage();
    return html + `<div class="bt-card" data-testid="p4-garden-seed-hint" style="margin-top:12px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:12px">
      <span class="bt-muted">🌱 ${t('播种将消耗背包中的 1 颗种子并保留其基因；若提示缺少花种，请先购买种子或领取友情种子袋。')}</span>
      <button type="button" class="bt-btn bt-btn-xs" data-ga="nav" data-target="shop">${t('去种子铺')}</button>
    </div>`;
  };

  // ---------------- 动作处理 ----------------
  BT.actions['p4-water-all'] = async function () {
    if (P.busy) return;
    P.busy = true;
    try {
      const res = await BT.api('POST', '/social/friends/water-all', {});
      P.kindnessNotice = Number(res.wateredCount || 0) > 0
        ? t('已为 {0} 位好友浇水，+{1} 心意值、+{2} 金币', [res.wateredCount || 0, res.kindnessGained || 0, res.coinsGained || 0])
        : t('好友们都在冷却或暂无生长中的花，稍后再来');
      await forceReload(['kindnessOv'], true);
      say(P.kindnessNotice);
    } catch (e) {
      say(e && e.message ? e.message : t('操作失败'), true);
    } finally {
      P.busy = false;
    }
  };

  BT.actions['p4-open-kindness-shop'] = function () {
    loadKindnessModules(false);
    BT.openModal({ type: 'p4KindnessShop' });
    forceReload(['kindnessOv', 'kindnessAlbum'], true);
  };

  BT.actions['p4-redeem'] = async function (el) {
    if (P.busy) return;
    P.busy = true;
    const itemKey = el.dataset.item;
    try {
      await BT.api('POST', '/social/kindness/redeem', {
        itemKey,
        quantity: 1,
        idempotencyKey: 'web-' + itemKey + '-' + (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      });
      P.kindnessNotice = t('兑换成功，已发入你的背包');
      await forceReload(['kindnessOv'], true);
      say(P.kindnessNotice);
    } catch (e) {
      say(e && e.message ? e.message : t('兑换失败'), true);
    } finally {
      P.busy = false;
    }
  };

  BT.actions['p4-synth-seed'] = async function (el) {
    if (P.busy) return;
    P.busy = true;
    try {
      await BT.api('POST', '/social/kindness/synthesize-friend-seed', { flowerKey: el.dataset.flower });
      P.kindnessNotice = t('已拼合 1 颗友缘种子，放入你的种子背包');
      await forceReload(['kindnessOv', 'kindnessAlbum'], true);
      say(P.kindnessNotice);
    } catch (e) {
      say(e && e.message ? e.message : t('合成失败'), true);
    } finally {
      P.busy = false;
    }
  };

  BT.actions['p4-circle-open'] = function () {
    P.circleNotice = '';
    BT.openModal({ type: 'p4CircleCompose', kind: 'BOUQUET', flowerKey: 'stardust_pea' });
  };

  BT.actions['p4-circle-submit'] = async function () {
    if (P.busy) return;
    const kind = document.getElementById('p4-circle-kind')?.value || 'BOUQUET';
    const title = (document.getElementById('p4-circle-title')?.value || '').trim();
    const note = document.getElementById('p4-circle-note')?.value || '';
    const flowerKey = (document.getElementById('p4-circle-flower')?.value || 'stardust_pea').trim();
    const body = { kind, title: title || t('今日花束'), note };
    if (kind === 'BOUQUET' && flowerKey) body.flowerKeys = [flowerKey];
    P.busy = true;
    try {
      await BT.api('POST', '/social/circle/posts', body);
      BT.closeModal();
      P.circleNotice = t('晒花卡已发布到花友圈');
      await forceReload(['circlePosts'], false);
      say(P.circleNotice);
    } catch (e) {
      P.circleNotice = e && e.message ? e.message : t('发布失败');
      say(P.circleNotice, true);
      BT.renderModals();
    } finally {
      P.busy = false;
    }
  };

  BT.actions['p4-circle-react'] = async function (el) {
    const postId = el.dataset.post;
    const reaction = el.dataset.reaction;
    try {
      await BT.api('POST', `/social/circle/posts/${encodeURIComponent(postId)}/react`, { reaction });
      if (reaction === 'phrase_recipe') {
        P.circleNotice = t('已向作者发送求配方私信');
      }
      await forceReload(['circlePosts'], false);
    } catch (e) {
      say(e && e.message ? e.message : t('操作失败'), true);
    }
  };

  BT.actions['p4-circle-share'] = async function (el) {
    if (P.busy) return;
    P.busy = true;
    try {
      const res = await BT.api('POST', `/social/circle/posts/${encodeURIComponent(el.dataset.post)}/share-recipe`, {});
      P.circleNotice = t('已分享给 {0} 位花友，获得 {1} 心意值', [res.sharedCount || 0, res.kindnessGained || 0]);
      await forceReload(['circlePosts', 'kindnessOv'], false);
      say(P.circleNotice);
    } catch (e) {
      say(e && e.message ? e.message : t('分享失败'), true);
    } finally {
      P.busy = false;
    }
  };

  BT.actions['p4-coop-claim'] = async function () {
    if (P.busy) return;
    P.busy = true;
    try {
      const res = await BT.api('POST', '/social/coop/claim', {});
      const n = (res.claimedNow || []).length;
      if (n > 0 || res.confetti) {
        P.coopConfettiUntil = Date.now() + 15000;
        P.coopNotice = t('礼花绽放！本周 {0} 个档位奖励已发进背包', [n]);
        setTimeout(() => {
          if (P.coopConfettiUntil <= Date.now() && typeof renderContent === 'function') {
            try { renderContent(); } catch (e) { BT.renderAll(); }
          }
        }, 15200);
      } else {
        P.coopNotice = t('当前已达成的档位均已领取，其余将在周日晚自动结算发放');
      }
      await forceReload(['coopRewards'], false);
      if (BT.cache.socialCoop) await BT.ensure('socialCoop', () => BT.api('GET', '/social/coop'), { force: true }).catch(() => null);
      if (typeof renderContent === 'function') renderContent();
    } catch (e) {
      say(e && e.message ? e.message : t('领取失败'), true);
    } finally {
      P.busy = false;
    }
  };

  BT.actions['p4-gift-claim'] = async function (el) {
    if (P.busy) return;
    P.busy = true;
    try {
      await BT.api('POST', `/flowers/gifts/${encodeURIComponent(el.dataset.id)}/claim`, {});
      P.giftNotice = t('已收下花朵，现在可以给好友回一份心意了');
      await loadFlowerGifts();
    } catch (e) {
      say(e && e.message ? e.message : t('领取失败'), true);
    } finally {
      P.busy = false;
    }
  };

  BT.actions['p4-gift-reply'] = async function (el) {
    if (P.busy) return;
    P.busy = true;
    const id = el.dataset.id;
    const type = el.dataset.mode;
    const message = document.getElementById('p4-gift-msg-' + id)?.value || '';
    try {
      const res = await BT.api('POST', `/flowers/gifts/${encodeURIComponent(id)}/reply`, { type, message });
      P.giftNotice = type === 'seal'
        ? (res.alreadyReplied ? t('这份花礼已经回过信啦') : t('已盖上火漆印回信，心意值 +{0}', [res.kindnessGained || 0]))
        : (res.alreadyReplied ? t('这份花礼已经回过信啦') : t('已回赠一枝花给好友'));
      await loadFlowerGifts();
      await forceReload(['kindnessOv'], false).catch(() => {});
    } catch (e) {
      say(e && e.message ? e.message : t('回信失败'), true);
    } finally {
      P.busy = false;
    }
  };

  async function loadFlowerGifts() {
    try {
      const [r1, r2] = await Promise.all([
        BT.api('GET', '/flowers/gifts?box=received').catch(() => null),
        BT.api('GET', '/flowers/gifts?box=sent').catch(() => null),
      ]);
      if (view && view.flowers && r1) view.flowers.gifts = { received: r1, sent: r2 || { gifts: [] } };
    } catch (e) { /* 保留旧数据 */ }
    if (typeof renderContent === 'function') renderContent();
    else BT.renderAll();
  }

  // ---------------- WP10 单次浇水显示真实减时与心意值 ----------------
  BT.actions['friend-water'] = async function (el) {
    try {
      const res = await BT.api('POST', `/social/friends/${encodeURIComponent(el.dataset.id)}/water`, {});
      const sec = (res && res.interaction && res.interaction.acceleratedSeconds != null)
        ? res.interaction.acceleratedSeconds
        : (res && res.acceleratedSeconds != null ? res.acceleratedSeconds : 0);
      P.kindnessNotice = t('已浇水，好友花朵平均加速 {0} 秒，+{1} 心意值', [sec, (res && res.kindnessGained) || 0]);
      await forceReload(['kindnessOv'], false);
      if (typeof renderContent === 'function') renderContent();
      say(P.kindnessNotice);
    } catch (e) {
      say(e && e.message ? e.message : t('浇水失败'), true);
    }
  };

  // 轻量样式：礼花粒子动画
  if (!document.getElementById('p4-style')) {
    const st = document.createElement('style');
    st.id = 'p4-style';
    st.textContent = `
      .p4-confetti-box { position:absolute; inset:0; pointer-events:none; z-index:5; }
      .p4-confetti-piece { position:absolute; top:-10px; width:7px; height:11px; border-radius:2px; opacity:.95; animation:p4ConfettiFall 2.4s linear infinite; }
      @keyframes p4ConfettiFall { 0% { transform:translateY(-10px) rotate(0deg); opacity:1; } 100% { transform:translateY(360px) rotate(540deg); opacity:0; } }
    `;
    document.head.appendChild(st);
  }
})();
