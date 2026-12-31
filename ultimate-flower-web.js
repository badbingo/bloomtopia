/* Bloomtopia 网页正式「归来之花」培育视图（独立于花盆与温室，属主线终极培育线） */
(function () {
  'use strict';
  if (!window.BT) return;
  const BT = window.BT;
  const esc = (s) => BT.esc(s == null ? '' : String(s));
  const t = (zh, en) => (BT.isEn() ? en : zh);

  const U = (window.BTUltimate = {
    state: null,
    loading: false,
    lastLoadAt: 0,
    previewStage: null,
    openLetterDay: null,
  });

  const ART_BASE = './assets/flowers/';
  const stageImg = (idx) => ART_BASE + 'return_stage_' + String(Math.max(0, Math.min(9, idx)) + 1).padStart(2, '0') + '.webp';
  const heroArtFor = (u, overrideIdx) => {
    if (u.status === 'COMPLETED' && overrideIdx == null) return ART_BASE + 'return_flower_hero.webp';
    const idx = overrideIdx != null ? overrideIdx : (u.stageIndex >= 0 ? u.stageIndex : 0);
    return stageImg(idx);
  };

  function fmtRemain(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (d > 0) return t(d + ' 天 ' + h + ' 小时', d + 'd ' + h + 'h');
    if (h > 0) return t(h + ' 小时 ' + m + ' 分', h + 'h ' + m + 'm');
    if (m > 0) return t(m + ' 分 ' + s + ' 秒', m + 'm ' + s + 's');
    return t(s + ' 秒', s + 's');
  }

  function nickname() {
    try {
      if (typeof view !== 'undefined' && view && view.player && view.player.nickname) return view.player.nickname;
    } catch (_) {}
    return t('花匠', 'Gardener');
  }

  async function loadState(force) {
    if (U.loading) return U.state;
    if (!force && U.state && Date.now() - U.lastLoadAt < 4000) return U.state;
    U.loading = true;
    try {
      U.state = await BT.api('GET', '/story/ultimate-flower');
      U.lastLoadAt = Date.now();
    } catch (_) {
      U.state = null;
    } finally {
      U.loading = false;
    }
    return U.state;
  }

  function kickLoad() {
    const tok = (typeof apiAdapter !== 'undefined' && apiAdapter.token) || null;
    if (!tok) { U.state = null; return; }
    // 缓存新鲜或正在拉取时直接跳过，避免 .then -> renderContent -> kickLoad 微任务死循环
    if (U.kickInFlight) return;
    if (U.state && Date.now() - U.lastLoadAt < 8000) return;
    U.kickInFlight = true;
    loadState(false)
      .then(() => {
        if (U.inRender) return;
        try {
          if (BT.renderContent) BT.renderContent();
          else if (typeof render === 'function') render();
        } catch (_) {}
      })
      .finally(() => { U.kickInFlight = false; });
  }

  function bannerHtml(u, compact) {
    if (!u || !u.unlocked || u.status === 'LOCKED') return '';
    const art = heroArtFor(u);
    const stLabel = u.status === 'READY_TO_PLANT' ? t('神种已就绪 · 点击种下开启十日之约', 'Sacred seed ready · Plant to start')
      : u.status === 'GROWING' ? t('第 ' + u.cycleDay + '/10 培育日 · ' + u.stage.name + ' · 距盛放 ' + fmtRemain(u.remainingSeconds), 'Day ' + u.cycleDay + '/10 · ' + u.stage.name + ' · ' + fmtRemain(u.remainingSeconds) + ' left')
      : u.status === 'MATURE' ? t('已盛放！点击收获，迎接他彻底归来', 'Bloomed! Harvest to welcome him back')
      : t('已圆满盛放 · 肉身彻底归来（点击重温）', 'Fully bloomed · Revisit the ending');
    const claimable = (u.days || []).filter((d) => d.claimable).length;
    if (compact) {
      return `<div class="bt-card uf-garden-banner" style="margin-bottom:14px;padding:10px 14px;display:flex;align-items:center;gap:12px;background:linear-gradient(120deg,rgba(46,36,14,.92),rgba(15,46,38,.95));border:1.5px solid rgba(232,199,120,.55);cursor:pointer" data-ga="uf-open">
        <div style="width:48px;height:52px;border-radius:12px;background:rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0"><img src="${art}" alt="" style="width:100%;height:100%;object-fit:contain" /></div>
        <div style="flex:1;min-width:0">
          <div style="font-weight:800;font-size:13.5px;color:var(--bt-gold-bright)">🌈 ${t('终极培育 · 归来之花', 'Ultimate Cultivation · Return Flower')} ${claimable ? `<span class="bt-badge bt-badge-gold" style="margin-left:6px">${t(claimable + ' 份可领', claimable + ' to claim')}</span>` : ''}</div>
          <div class="bt-muted" style="font-size:12px;margin-top:2px">${stLabel}</div>
          <div class="bt-muted" style="font-size:11px;opacity:.8;margin-top:2px">${t('独立培育位（不占花盆、不在温室花房盆栽列表中）', 'Independent slot (does not take a plot or greenhouse pot)')}</div>
        </div>
        <span class="bt-btn bt-btn-sm bt-btn-primary">${t('进入培育 →', 'Cultivate →')}</span>
      </div>`;
    }
    return `<div class="bt-card uf-story-hero" style="margin-bottom:18px;overflow:hidden;border:1.5px solid rgba(232,199,120,.6);background:linear-gradient(135deg,rgba(48,36,12,.96),rgba(14,46,38,.98))">
      <div style="display:grid;grid-template-columns:150px minmax(0,1fr)">
        <div style="background:radial-gradient(circle at 50% 45%,rgba(232,199,120,.22),rgba(0,0,0,.25));display:flex;align-items:center;justify-content:center;padding:12px">
          <img src="${art}" alt="" style="width:100%;max-height:138px;object-fit:contain" />
        </div>
        <div class="bt-card-pad" style="display:flex;flex-direction:column;justify-content:center;gap:6px">
          <div class="bt-row" style="gap:8px;flex-wrap:wrap">
            <span class="bt-badge bt-badge-gold">${t('终极任务 · 十日复活之约', 'Ultimate Quest · Ten-Day Rebirth')}</span>
            ${claimable ? `<span class="bt-badge bt-badge-jade">${t(claimable + ' 天心愿可领', claimable + ' daily rewards ready')}</span>` : ''}
          </div>
          <h3 style="font-family:var(--bt-serif);font-size:22px;margin:2px 0;color:var(--bt-gold-bright)">🌈 ${t('归来之花', 'Return Flower')} ${u.stageIndex >= 0 ? '· ' + esc(u.stage.name) : ''}</h3>
          <p class="bt-muted" style="margin:0;font-size:12.5px">${stLabel}</p>
          <div class="bt-muted" style="font-size:11.5px">${t('独立培育位，不占用花园花盆与温室花房；每日浇水并完成三心愿可领信物与阿屿来信。', 'Has its own independent space (not in plots/greenhouse). Water daily & finish wishes for tokens and Ayu letters.')}</div>
          <div style="margin-top:6px"><button type="button" class="bt-btn bt-btn-primary" data-ga="uf-open">${u.status === 'READY_TO_PLANT' ? t('种下归来神种', 'Plant Return Seed') : t('进入归来之花培育', 'Enter Cultivation')} →</button></div>
        </div>
      </div>
      <style>@media(max-width:680px){.uf-story-hero>div{grid-template-columns:110px minmax(0,1fr)!important}}</style>
    </div>`;
  }

  function letterBodyHtml(letter) {
    const nick = nickname();
    return (letter.body || []).map((p) => `<p style="font-size:14px;line-height:1.9;color:var(--bt-text,#f2ead6);margin:0 0 12px">${esc(String(p).replace(/\{player\}/g, nick))}</p>`).join('');
  }

  BT.modals.ultimateFlower = function (m) {
    m = m || {};
    const u = U.state;
    if (!u) {
      return BT.modalShell(t('🌈 归来之花', '🌈 Return Flower'), `<div class="bt-skeleton" style="height:240px"></div>`, '');
    }

    if (U.openLetterDay) {
      const letter = (u.letters || []).find((l) => l.day === U.openLetterDay);
      if (letter && letter.unlocked) {
        const letterBody = `<div style="max-width:680px;margin:0 auto;padding:22px 24px;border-radius:18px;background:linear-gradient(180deg,rgba(250,242,222,.07),rgba(250,242,222,.03));border:1px solid rgba(232,199,120,.35)">
          <div style="text-align:center;margin-bottom:16px">
            <div style="font-size:12px;color:var(--bt-gold-bright);letter-spacing:2px">${t('第 ' + letter.day + ' 天 · 阿屿的来信', 'Day ' + letter.day + ' · Letter from Ayu')}</div>
            <h3 style="font-family:var(--bt-serif);color:var(--bt-gold-bright);font-size:21px;margin:8px 0 0">${esc(letter.title)}</h3>
          </div>
          ${letterBodyHtml(letter)}
          <div style="text-align:right;color:var(--bt-gold-bright);font-family:var(--bt-serif);font-size:14px;margin-top:6px">—— ${esc(letter.sender || t('阿屿', 'Ayu'))}</div>
        </div>`;
        return BT.modalShell(t('💌 ' + letter.title, '💌 ' + letter.title), letterBody, `<button type="button" class="bt-btn" data-ga="uf-back-modal">← ${t('返回培育', 'Back to cultivation')}</button>`);
      }
    }

    const previewIdx = U.previewStage != null ? U.previewStage : (u.stageIndex >= 0 ? u.stageIndex : 0);
    const art = heroArtFor(u, U.previewStage);
    const shownStage = (u.stages || [])[previewIdx] || u.stage || {};
    const statusBadge = u.status === 'READY_TO_PLANT' ? t('待种下', 'Ready to plant')
      : u.status === 'GROWING' ? t('培育中 · 第 ' + u.cycleDay + '/10 天', 'Growing · Day ' + u.cycleDay + '/10')
      : u.status === 'MATURE' ? t('已满十日 · 可收获', 'Bloomed · Ready to harvest')
      : u.status === 'COMPLETED' ? t('已圆满归来', 'Fully revived')
      : t('未解锁', 'Locked');
    const pct = Math.round((u.progress || 0) * 100);

    let rightHtml = '';
    if (u.status === 'LOCKED') {
      rightHtml = `<div class="bt-card" style="padding:16px;background:rgba(0,0,0,.25)">
        <h4 style="margin:0 0 8px;color:var(--bt-gold-bright)">🔒 ${t('归来之花尚未解锁', 'Return Flower Locked')}</h4>
        <p class="bt-muted" style="margin:0;font-size:13px">${esc(u.unlockHint || '')}</p>
      </div>`;
    } else if (u.status === 'READY_TO_PLANT') {
      rightHtml = `<div style="padding:14px 16px;border-radius:14px;background:rgba(232,199,120,.08);border:1px solid rgba(232,199,120,.3)">
        <h4 style="margin:0 0 6px;color:var(--bt-gold-bright)">🌱 ${t('归来神种已经苏醒', 'The Return Seed Awakens')}</h4>
        <p class="bt-muted" style="margin:0 0 12px;font-size:13px;line-height:1.7">${t('种下后将在独立的终极培育位中培育满 10 天（10×24 小时）。它不占你的花园花盆，也不放在温室花房盆栽队列里，进度在「花园」顶部横幅与本页随时可见。', 'Cultivates for 10 real days (10×24h) in its own independent slot — it never takes a garden plot or greenhouse pot.')}</p>
        <button type="button" class="bt-btn bt-btn-primary" style="font-size:15px;padding:11px 22px" data-ga="uf-plant">🌱 ${t('种下归来神种', 'Plant the Return Seed')}</button>
      </div>`;
    } else {
      const d = u.daily || {};
      const claimableDays = (u.days || []).filter((x) => x.claimable);
      const nextClaim = claimableDays.length ? claimableDays[0] : null;
      rightHtml = `
        ${u.status === 'COMPLETED' ? `<div style="padding:12px 14px;border-radius:14px;background:linear-gradient(90deg,rgba(232,199,120,.28),rgba(80,200,150,.18));border:1px solid rgba(232,199,120,.65);margin-bottom:10px;font-weight:800;color:var(--bt-gold-bright)">🎉 ${t('他，彻底归来了 —— 完全复活完成', 'He has returned — full revival complete')}</div>` : ''}
        ${u.status === 'MATURE' ? `<div style="margin-bottom:10px;padding:14px;border-radius:14px;background:rgba(232,199,120,.15);border:1px solid rgba(232,199,120,.5)">
          <div style="font-weight:800;color:var(--bt-gold-bright);margin-bottom:8px">🌈 ${t('十日之约已满，花冠完全盛放！', 'Ten days fulfilled — full bloom!')}</div>
          <button type="button" class="bt-btn bt-btn-primary" style="font-size:15px;padding:11px 22px" data-ga="uf-harvest">🌈 ${t('收获归来之花 · 迎他归来', 'Harvest Return Flower')}</button>
        </div>` : ''}
        <div style="font-size:12px;color:var(--bt-gold-bright);margin-bottom:4px">${t('十日之约进度', 'Ten-day progress')} · ${pct}% · ${u.status === 'GROWING' ? t('距盛放 ', 'Remaining ') + fmtRemain(u.remainingSeconds) : esc(statusBadge)}</div>
        <div style="height:8px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin-bottom:12px"><div style="height:100%;width:${Math.min(100, pct)}%;background:linear-gradient(90deg,#9ad8a8,#f0cf78);transition:width .3s"></div></div>
        ${u.status === 'GROWING' && d && d.rewards ? `<div style="padding:12px 14px;border-radius:14px;background:rgba(0,0,0,.24);border:1px solid rgba(255,255,255,.1)">
          <div style="font-weight:700;font-size:13px;margin-bottom:8px">🎋 ${t('第 ' + (d.day || u.cycleDay) + ' 培育日 · 每日三心愿', 'Day ' + (d.day || u.cycleDay) + ' · Three Daily Wishes')}</div>
          <div style="display:grid;gap:6px;font-size:12.5px">
            <div>${d.watered ? '✅' : '⬜'} ${t('给归来之花浇水 1 次', 'Water the Return Flower once')}</div>
            <div>${d.harvestCount >= 3 ? '✅' : '⬜'} ${t('收获花朵：' + d.harvestCount + ' / 3', 'Harvest flowers: ' + d.harvestCount + ' / 3')} <button type="button" class="bt-btn bt-btn-xs" style="margin-left:6px;padding:2px 8px;font-size:11px" data-ga="uf-go-garden">${t('去种收', 'Go plant')}</button></div>
            <div>${d.breedingCount >= 1 ? '✅' : '⬜'} ${t('完成杂交培育：' + d.breedingCount + ' / 1', 'Breeding done: ' + d.breedingCount + ' / 1')} <button type="button" class="bt-btn bt-btn-xs" style="margin-left:6px;padding:2px 8px;font-size:11px" data-ga="uf-go-lab">${t('去杂交', 'Go breed')}</button></div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px dashed rgba(255,255,255,.14)">
            <span style="font-size:12px;color:var(--bt-gold-bright)">${t('信物奖励：', 'Rewards: ')}🪙${(d.rewards && d.rewards.coins) || 0} · ✨${(d.rewards && d.rewards.stardust) || 0}${d.claimed ? ' · ' + t('今日已领', 'Claimed today') : ''}</span>
            <div class="bt-row" style="gap:6px">
              ${!d.watered ? `<button type="button" class="bt-btn bt-btn-sm" data-ga="uf-water">💧 ${t('浇水', 'Water')}</button>` : `<button type="button" class="bt-btn bt-btn-sm bt-btn-ghost" disabled>💧 ${t('今日已浇水', 'Watered')}</button>`}
              <button type="button" class="bt-btn bt-btn-sm ${d.claimable || nextClaim ? 'bt-btn-primary' : ''}" data-ga="uf-claim" ${!d.claimable && !nextClaim ? 'disabled' : ''}>🎁 ${d.claimed ? t('已领取', 'Claimed') : (nextClaim && !d.claimable ? t('领第' + nextClaim.day + '天信物', 'Claim Day ' + nextClaim.day) : t('领取今日信物', 'Claim Token'))}</button>
            </div>
          </div>
        </div>` : ''}
      `;
    }

    const stageStrip = `<div style="margin-top:14px">
      <div style="font-size:12px;font-weight:700;margin-bottom:6px;color:var(--bt-gold-bright)">${t('10 个生长阶段立绘预览（已解锁阶段可点击查看）', '10 Growth Stages (click unlocked ones to preview)')}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${Array.from({ length: 10 }, (_, i) => {
          const unlocked = u.unlocked && (u.stageIndex >= i || u.status === 'COMPLETED' || u.status === 'MATURE');
          const active = previewIdx === i;
          return `<button type="button" class="bt-btn bt-btn-xs ${active ? 'bt-btn-primary' : ''}" data-ga="uf-preview" data-idx="${i}" ${!unlocked ? 'disabled' : ''} style="${!unlocked ? 'opacity:.38' : ''}">${unlocked ? '' : '🔒'}${t('第' + (i + 1) + '天', 'D' + (i + 1))}</button>`;
        }).join('')}
      </div>
    </div>`;

    const letters = u.letters || [];
    const lettersHtml = letters.length ? `<div style="margin-top:16px">
      <div style="font-size:12px;font-weight:700;margin-bottom:8px;color:var(--bt-gold-bright)">${t('阿屿的 10 封来信（完成每日心愿领信物解锁；满十日全部解封）', '10 Letters from Ayu')}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px">
        ${letters.map((l) => `<div class="bt-card" style="padding:10px 12px;${l.unlocked ? 'cursor:pointer;border-color:rgba(232,199,120,.4)' : 'opacity:.55'}" ${l.unlocked ? `data-ga="uf-letter" data-day="${l.day}"` : ''}>
          <div style="font-size:11px;color:var(--bt-gold-bright)">${l.unlocked ? '💌' : '🔒'} ${t('第 ' + l.day + ' 天来信', 'Day ' + l.day)}</div>
          <div style="font-weight:700;font-size:12.5px;margin:4px 0 2px">${esc(l.title)}</div>
          <div class="bt-muted" style="font-size:11px;line-height:1.45">${esc(l.preview)}</div>
        </div>`).join('')}
      </div>
    </div>` : '';

    const gmShortcut = (window.BTOwenGM && window.BTOwenGM.isAdmin)
      ? `<button type="button" class="bt-btn bt-btn-sm" data-ga="uf-open-gm">👑 ${t('打开超管测试台（跳时间）', 'Open GM Studio (Time Jump)')}</button>`
      : '';
    const body = `
      <div style="display:grid;grid-template-columns:minmax(0,280px) minmax(0,1fr);gap:20px;align-items:start" class="uf-main-grid">
        <div style="background:radial-gradient(circle at 50% 42%,rgba(232,199,120,.2),rgba(4,22,17,.92));border:1px solid rgba(232,199,120,.35);border-radius:18px;padding:16px;text-align:center">
          <img src="${art}" alt="" style="width:100%;max-height:260px;object-fit:contain" />
          <div style="font-family:var(--bt-serif);font-size:19px;font-weight:800;color:var(--bt-gold-bright);margin-top:8px">${esc(shownStage.name || '')}</div>
          <div style="font-size:12px;color:rgba(242,234,214,.85);margin-top:4px;line-height:1.6">${esc(shownStage.subtitle || '')}</div>
          ${U.previewStage != null ? `<div style="margin-top:8px"><button type="button" class="bt-btn bt-btn-xs" data-ga="uf-preview" data-idx="-1">${t('回到当前培育阶段', 'Back to current stage')}</button></div>` : ''}
        </div>
        <div>
          <div class="bt-row" style="gap:8px;margin-bottom:8px;flex-wrap:wrap">
            <span class="bt-badge bt-badge-gold">${statusBadge}</span>
            <span class="bt-muted" style="font-size:12px">${t('位置：独立终极培育位（非花盆 / 非温室盆栽）', 'Slot: independent ultimate slot (not a plot / greenhouse pot)')}</span>
          </div>
          <p style="font-size:12.5px;line-height:1.7;color:rgba(242,234,214,.9);margin:0 0 10px">${esc(shownStage.description || '')}</p>
          ${rightHtml}
          ${stageStrip}
        </div>
      </div>
      ${lettersHtml}
      <style>@media(max-width:760px){.uf-main-grid{grid-template-columns:1fr!important}}</style>`;
    const foot = `<div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;width:100%">
      <button type="button" class="bt-btn bt-btn-sm" data-ga="uf-refresh">↻ ${t('刷新进度', 'Refresh')}</button>
      <div class="bt-row" style="gap:8px">${gmShortcut}<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="close-modal">${t('关闭', 'Close')}</button></div>
    </div>`;
    return BT.modalShell('🌈 ' + t('归来之花 · 十日之约', 'Return Flower · Ten-Day Pact'), body, foot);
  };

  function refreshModal() {
    if (BT.modal && BT.modal.type === 'ultimateFlower') BT.renderModals();
  }

  async function afterChange() {
    await loadState(true);
    try { if (typeof reload === 'function') await reload(); } catch (_) {}
    try { if (BT.renderContent) BT.renderContent(); } catch (_) {}
    refreshModal();
  }

  async function runUf(fn, okZh, okEn) {
    try {
      await fn();
      await afterChange();
      if (okZh) toast(t(okZh, okEn || okZh));
    } catch (e) {
      toast(BT.friendlyError ? BT.friendlyError(e) : (e.message || String(e)), true);
    }
  }

  BT.actions['uf-open'] = async () => {
    U.previewStage = null;
    U.openLetterDay = null;
    BT.openModal({ type: 'ultimateFlower', sizeClass: 'bt-modal-lg' });
    await loadState(true);
    refreshModal();
  };
  BT.actions['uf-plant'] = () => runUf(() => BT.api('POST', '/story/ultimate-flower/plant', {}), '归来神种已种下！它将在独立的终极培育位生长，不占花盆与温室。', 'Return seed planted in its independent ultimate slot!');
  BT.actions['uf-water'] = () => runUf(() => BT.api('POST', '/story/ultimate-flower/water', {}), '已给归来之花浇水', 'Watered the Return Flower');
  BT.actions['uf-claim'] = () => {
    const d = (U.state && U.state.daily) || null;
    let day = U.state && U.state.cycleDay;
    if (d && !d.claimable) {
      const nc = ((U.state && U.state.days) || []).find((x) => x.claimable);
      if (nc) day = nc.day;
    }
    return runUf(() => BT.api('POST', '/story/ultimate-flower/daily-claim', { day }), '已领取信物与当日来信', 'Daily token & letter claimed');
  };
  BT.actions['uf-harvest'] = () => runUf(() => BT.api('POST', '/story/ultimate-flower/harvest', {}), '花开时，他彻底归来！', 'Full revival achieved!');
  BT.actions['uf-refresh'] = () => runUf(async () => {}, '', '');
  BT.actions['uf-preview'] = (el) => {
    const idx = Number(el.dataset.idx);
    U.previewStage = idx < 0 ? null : idx;
    refreshModal();
  };
  BT.actions['uf-letter'] = (el) => {
    U.openLetterDay = Number(el.dataset.day);
    refreshModal();
  };
  BT.actions['uf-back-modal'] = () => { U.openLetterDay = null; refreshModal(); };
  BT.actions['uf-go-garden'] = () => { BT.go('garden'); };
  BT.actions['uf-go-lab'] = () => { BT.go('lab'); };
  BT.actions['uf-open-gm'] = () => {
    if (window.BTOwenGM) { window.BTOwenGM.ui.tab = 'ultimate'; }
    BT.openModal({ type: 'gmSuperAdmin', sizeClass: 'bt-modal-lg' });
  };

  // 包装故事页与花园页，插入可见入口大卡（仅对已解锁账号展示）
  function wrapRender(fn) {
    return function () {
      U.inRender = true;
      try {
        kickLoad();
        return fn.apply(this, arguments);
      } finally {
        U.inRender = false;
      }
    };
  }

  const origStory = BT.pages.story;
  if (typeof origStory === 'function') {
    BT.pages.story = wrapRender(function () {
      return bannerHtml(U.state, false) + origStory.apply(this, arguments);
    });
  }
  U.loadState = loadState;
  const origGarden = BT.pages.garden;
  if (typeof origGarden === 'function') {
    BT.pages.garden = wrapRender(function () {
      return bannerHtml(U.state, true) + origGarden.apply(this, arguments);
    });
  }
})();
