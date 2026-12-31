// Bloomtopia Web — Owen 专属超级管理员测试台（服务端白名单强校验，其他玩家不可见也不可调用）
(function () {
  'use strict';
  if (!window.BT) return;
  const BT = window.BT;
  const esc = (s) => BT.esc(s);
  const isEn = () => BT.isEn();
  const t = (zh, en) => (isEn() ? en : zh);

  const GM = (window.BTOwenGM = {
    isAdmin: false,
    eligible: false,
    loading: false,
    lastToken: null,
    data: null,
    ui: {
      tab: 'seeds',
      qty: 1,
      search: '',
      rarity: 'all',
      speedSec: 0,
      plotIndex: '',
      showEnding: false,
    },
  });

  BT.modals = BT.modals || {};

  async function checkAccess(force) {
    if (typeof apiAdapter === 'undefined') return;
    const tok = apiAdapter.token || null;
    if (tok !== GM.lastToken) {
      GM.lastToken = tok;
      GM.isAdmin = false;
      GM.eligible = false;
      GM.data = null;
      removeFab();
      if (BT.modal && BT.modal.type === 'gmSuperAdmin') BT.closeModal();
    }
    if (!tok || (GM.isAdmin && !force)) { renderFab(); return; }
    try {
      const res = await BT.api('GET', '/gm/super-admin/status');
      GM.eligible = true;
      GM.isAdmin = !!(res && res.isSuperAdmin);
    } catch (e) {
      GM.eligible = false;
      GM.isAdmin = false;
    }
    renderFab();
    injectBagBanner();
    if (!GM.isAdmin && BT.modal && BT.modal.type === 'gmSuperAdmin') BT.closeModal();
  }

  async function loadBootstrap() {
    if (!GM.isAdmin) return null;
    GM.loading = true;
    try {
      GM.data = await BT.api('GET', '/gm/super-admin/bootstrap');
    } catch (e) {
      toast(BT.friendlyError(e), true);
    } finally {
      GM.loading = false;
    }
    return GM.data;
  }

  function removeFab() {
    const el = document.getElementById('gm-super-admin-fab');
    if (el) el.remove();
  }

  function renderFab() {
    removeFab();
    if (!GM.isAdmin) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'gm-super-admin-fab';
    btn.setAttribute('data-ga', 'gm-open');
    btn.style.cssText = 'position:fixed;left:14px;bottom:92px;z-index:55;display:inline-flex;align-items:center;gap:6px;padding:9px 14px;border-radius:999px;border:1.5px solid rgba(255,215,120,.85);background:linear-gradient(135deg,#3b2b10,#6e4f16);color:#ffe8ad;font-weight:800;font-size:12.5px;box-shadow:0 8px 24px rgba(0,0,0,.38),0 0 16px rgba(255,196,60,.28);cursor:pointer;';
    btn.innerHTML = '👑 ' + t('超管测试台', 'GM Studio');
    document.body.appendChild(btn);
  }

  function injectBagBanner() {
    document.querySelectorAll('.gm-bag-banner').forEach((el) => el.remove());
    if (!GM.isAdmin) return;
    const bag = document.querySelector('[data-guide-id="seed-bag"]');
    if (!bag || bag.querySelector('.gm-bag-banner')) return;
    const u = GM.data && GM.data.ultimate;
    const stText = !u || u.status === 'READY_TO_PLANT' ? t('待种下', 'Not planted')
      : u.status === 'GROWING' ? t('第 ' + u.cycleDay + '/10 天', 'Day ' + u.cycleDay + '/10')
      : u.status === 'MATURE' ? t('可收获', 'Ready to harvest')
      : t('已圆满', 'Completed');
    const banner = document.createElement('div');
    banner.className = 'gm-bag-banner';
    banner.style.cssText = 'margin:0 0 12px;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,210,110,.45);background:linear-gradient(135deg,rgba(61,44,14,.92),rgba(24,52,40,.92));display:flex;flex-wrap:wrap;align-items:center;gap:8px;';
    banner.innerHTML =
      `<span style="font-weight:800;color:#ffe6a3;font-size:13px;margin-right:auto">👑 ${t('花匠Owen 超管专区（仅你可见）', 'Owen GM Tools (only visible to you)')}</span>` +
      `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="gm-grant-all-bag">🌟 ${t('一键发全部种子到背包', 'Grant All Seeds to Bag')}</button>` +
      `<button type="button" class="bt-btn bt-btn-xs" data-ga="gm-open" data-tab="ultimate">🌈 ${t('归来之花', 'Return Flower')} · ${stText}</button>` +
      `<button type="button" class="bt-btn bt-btn-xs" data-ga="gm-open" data-tab="accelerate">⚡ ${t('加速生长', 'Speed Up Growth')}</button>`;
    bag.insertBefore(banner, bag.firstChild);
  }

  const origRenderContent = BT.renderContent;
  BT.renderContent = function () {
    origRenderContent.apply(this, arguments);
    try { injectBagBanner(); } catch (e) { /* ignore */ }
  };

  function speedLabel(sec) {
    sec = Number(sec);
    if (sec === 0) return t('立即成熟（0 秒）', 'Instant mature (0s)');
    if (sec < 60) return t(sec + ' 秒', sec + 's');
    if (sec < 3600) return t((sec / 60) + ' 分钟', (sec / 60) + 'm');
    if (sec < 86400) return t((sec / 3600) + ' 小时', (sec / 3600) + 'h');
    return t((sec / 86400) + ' 天', (sec / 86400) + 'd');
  }

  function fmtRemain(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (d > 0) return d + 'd ' + h + 'h ' + m + 'm';
    if (h > 0) return h + 'h ' + m + 'm ' + s + 's';
    if (m > 0) return m + 'm ' + s + 's';
    return s + 's';
  }

  function flowerName(key, fallback) {
    const f = GM.data && (GM.data.flowers || []).find((x) => x.key === key);
    const zh = (f && f.name) || fallback || key;
    return BT.t(zh) || zh;
  }

  function stageImg(idx) {
    const n = Math.min(10, Math.max(1, Number(idx) || 1));
    return './assets/flowers/return_stage_' + String(n).padStart(2, '0') + '.webp';
  }

  function seedListHtml() {
    const d = GM.data;
    if (!d) return '';
    const q = GM.ui.search.trim().toLowerCase();
    const r = GM.ui.rarity;
    const list = (d.flowers || []).filter((f) => {
      if (r !== 'all' && f.rarity !== r) return false;
      if (q && !(String(f.name).toLowerCase().includes(q) || f.key.toLowerCase().includes(q) || String(BT.t(f.name) || '').toLowerCase().includes(q))) return false;
      return true;
    });
    return `<div class="bt-seed-grid" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;max-height:380px;overflow-y:auto;padding-right:4px">` +
      list.map((f) => {
        const cnt = Number((d.bagCounts || {})[f.key] || 0);
        return `<div style="border:1px solid rgba(255,220,140,.2);border-radius:12px;padding:10px;background:rgba(255,255,255,.035);display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;align-items:center;gap:8px">
            ${BT.avatar(f.key, { size: 38, rarity: f.rarity })}
            <div style="min-width:0;flex:1">
              <div style="font-weight:700;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(flowerName(f.key, f.name))}</div>
              <div class="bt-muted" style="font-size:10.5px">${esc(f.rarity)} · ${t('包内', 'Bag')} <b style="color:var(--bt-gold-bright)">${cnt}</b></div>
            </div>
          </div>
          <div style="display:flex;gap:6px">
            <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" style="flex:1" data-ga="gm-grant-one" data-key="${esc(f.key)}">+${t('发种', 'Give')}</button>
            <button type="button" class="bt-btn bt-btn-xs" style="flex:1" data-ga="gm-plant-hint" data-key="${esc(f.key)}">${t('去种下', 'Plant')}</button>
          </div>
        </div>`;
      }).join('') + `</div>`;
  }

  function seedsTab(d) {
    const u = d.ultimate || {};
    const stBadge = u.status === 'GROWING' ? t('生长中 · 第 ' + u.cycleDay + '/10 培育日', 'Growing · Day ' + u.cycleDay + '/10')
      : u.status === 'MATURE' ? t('已盛放 · 待收获', 'Bloomed · Ready to harvest')
      : u.status === 'COMPLETED' ? t('已圆满盛放', 'Completed') : t('尚未种下', 'Not planted yet');
    return `
      <div style="border:1px solid rgba(255,205,95,.5);border-radius:16px;padding:14px;background:linear-gradient(135deg,rgba(50,36,12,.85),rgba(16,42,34,.85));margin-bottom:14px">
        <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
          <img src="${u.status === 'COMPLETED' ? './assets/flowers/return_flower_hero.webp' : stageImg(u.stageIndex >= 0 ? u.stageIndex + 1 : 1)}" alt="" style="width:72px;height:88px;object-fit:contain;flex-shrink:0" />
          <div style="flex:1;min-width:200px">
            <div style="font-size:15px;font-weight:800;color:var(--bt-gold-bright)">🌈 ${t('终极种子 · 归来之花（阿屿复活专用）', 'Ultimate Seed · Return Flower (A Yu Revival)')}</div>
            <div class="bt-muted" style="font-size:11.5px;margin-top:4px">${stBadge} · ${t('独立圣土培育，不占普通花盆；超管可免第 11 章直接测试', 'Independent sacred altar · GM can test without Chapter 11')}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="gm-ult" data-act="${u.plantedAt ? 'jumpDay' : 'plant'}" data-day="1">${u.plantedAt ? t('种回第 1 天', 'Back to Day 1') : t('种下归来神种', 'Plant Seed')}</button>
            <button type="button" class="bt-btn bt-btn-xs" data-ga="gm-open" data-tab="ultimate">${t('进入培育测试 →', 'Open Cultivation Lab →')}</button>
          </div>
        </div>
      </div>

      <div class="bt-row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <span style="font-size:12px;font-weight:700">${t('每次发放数量：', 'Qty per click:')}</span>
        ${[1, 5, 10].map((q) => `<button type="button" class="bt-btn bt-btn-xs ${GM.ui.qty === q ? 'bt-btn-primary' : ''}" data-ga="gm-set-qty" data-qty="${q}">${q}</button>`).join('')}
        <button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="gm-grant-all">🌟 ${t('一键发全图鉴种子（共 ' + (d.flowerCount || (d.flowers || []).length) + ' 种）', 'Grant ALL Seeds (' + (d.flowerCount || (d.flowers || []).length) + ' species)')}</button>
        <button type="button" class="bt-btn bt-btn-xs" data-ga="gm-refresh">${t('刷新背包', 'Refresh Bag')}</button>
      </div>
      <div class="bt-row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <input type="text" class="bt-input" data-gm-input="search" value="${esc(GM.ui.search)}" placeholder="${t('搜索花种名称或 key…', 'Search flower name or key…')}" style="flex:1;min-width:180px;padding:8px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.25);color:#fff" />
        ${['all', 'COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY'].map((r) => `<button type="button" class="bt-btn bt-btn-xs ${GM.ui.rarity === r ? 'bt-btn-primary' : ''}" data-ga="gm-rarity" data-rarity="${r}">${r === 'all' ? t('全部', 'All') : r}</button>`).join('')}
      </div>
      <div id="gm-seed-grid">${seedListHtml()}</div>`;
  }

  function accelerateTab(d) {
    const presets = [0, 5, 30, 60, 600, 3600, 86400];
    const plots = (d.plots || []).filter((p) => p.unlocked || p.placedPotKey);
    const opts = `<option value="">${t('请选择花盆编号…', 'Select plot index…')}</option>` +
      plots.map((p) => {
        const job = (d.growingJobs || []).find((j) => j.plotIndex === p.index);
        const label = t('花盆 #' + p.index + ' (' + p.zone + ')', 'Plot #' + p.index + ' (' + p.zone + ')') +
          (job ? ' — ' + flowerName(job.flowerKey) + ' ' + fmtRemain(job.remainingSeconds) : ' — ' + t('空闲', 'Empty'));
        return `<option value="${p.index}" ${String(GM.ui.plotIndex) === String(p.index) ? 'selected' : ''}>${esc(label)}</option>`;
      }).join('');
    return `
      <div class="bt-card" style="padding:14px;border-radius:14px;margin-bottom:12px">
        <div style="font-weight:800;font-size:14px;margin-bottom:8px">⚡ ${t('第一步：选择加速后「剩余多久成熟」', 'Step 1: Choose target remaining time to maturity')}</div>
        <div class="bt-row" style="gap:8px;flex-wrap:wrap">
          ${presets.map((s) => `<button type="button" class="bt-btn bt-btn-sm ${GM.ui.speedSec === s ? 'bt-btn-primary' : ''}" data-ga="gm-speed" data-sec="${s}">${speedLabel(s)}</button>`).join('')}
        </div>
        <div class="bt-muted" style="font-size:11.5px;margin-top:10px;line-height:1.6">
          ${t('超管加速会直接把剩余时间改为你选择的值，并自动解除「未浇水休眠」状态；选择「立即成熟」后回到花园点击花盆收获即可。其他玩家的作物绝不受影响。', 'GM acceleration sets remaining time directly and clears water-dormant state. Choose Instant mature then tap Harvest in garden. Other players are never affected.')}
        </div>
      </div>
      <div class="bt-row" style="gap:10px;flex-wrap:wrap;margin-bottom:14px">
        <button type="button" class="bt-btn bt-btn-primary" data-ga="gm-accel" data-scope="all">🚀 ${t('加速全部生长中的花（') + (d.growingJobs || []).length + ' ' + t('盆）到', 'Accelerate ALL growing (' + (d.growingJobs || []).length + ') to ')} ${speedLabel(GM.ui.speedSec)}</button>
      </div>
      <div class="bt-row" style="gap:8px;flex-wrap:wrap;margin-bottom:14px">
        <select id="gm-plot-select" class="bt-input" style="padding:7px 10px;border-radius:10px;background:rgba(0,0,0,.3);color:#fff;border:1px solid rgba(255,255,255,.18)">${opts}</select>
        <button type="button" class="bt-btn bt-btn-sm" data-ga="gm-accel" data-scope="plot">🎯 ${t('仅加速所选花盆到 ', 'Accelerate selected plot to ')}${speedLabel(GM.ui.speedSec)}</button>
      </div>
      <div style="font-weight:700;font-size:13px;margin-bottom:8px">${t('当前生长中的花盆明细', 'Currently growing plots')} (${(d.growingJobs || []).length})</div>
      ${(d.growingJobs || []).length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;max-height:280px;overflow-y:auto">` +
        d.growingJobs.map((j) => `<div style="display:flex;align-items:center;gap:8px;padding:9px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)">
          ${BT.avatar(j.flowerKey, { size: 34 })}
          <div style="flex:1;min-width:0">
            <div style="font-size:12px;font-weight:700">${t('#' + j.plotIndex + ' ', '#' + j.plotIndex + ' ')}${esc(flowerName(j.flowerKey))}</div>
            <div class="bt-muted" style="font-size:11px">${fmtRemain(j.remainingSeconds)} · ${j.waterActivated ? t('生长中', 'Growing') : t('未浇水休眠', 'Dormant')}</div>
          </div>
          <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="gm-accel-plot-direct" data-index="${j.plotIndex}">${t('加速', 'Speed')}</button>
        </div>`).join('') + `</div>` : `<div class="bt-muted" style="font-size:12px;padding:10px">${t('当前没有正在生长的花盆。可先到「种子背包」发种子并去种下，再回来加速。', 'No growing pots right now. Grant seeds in the Seeds tab, plant them, then accelerate here.')}</div>`}`;
  }

  function ultimateTab(d) {
    const u = d.ultimate || {};
    const stName = u.stage && u.stage.name ? BT.t(u.stage.name) : (u.stage && u.stage.name) || t('归来之花', 'Return Flower');
    const idx = u.stageIndex >= 0 ? u.stageIndex : 0;
    const artSrc = u.status === 'COMPLETED' ? './assets/flowers/return_flower_hero.webp' : stageImg(idx + 1);
    const claimableDays = (u.days || []).filter((x) => x.claimable);
    return `
      ${GM.ui.showEnding && u.status === 'COMPLETED' ? `<div style="margin-bottom:12px;padding:14px;border-radius:14px;border:1.5px solid rgba(255,214,110,.8);background:linear-gradient(135deg,rgba(92,62,14,.9),rgba(26,66,48,.92));text-align:center">
          <div style="font-size:20px;font-weight:900;color:#ffe7a8">🎉 ${t('他，彻底归来了 —— 完全复活测试成功！', 'He Is Back Whole — Full Revival Test Succeeded!')}</div>
          <div class="bt-muted" style="font-size:12px;margin-top:6px">${t('终极大礼（8888 金币、888 星辰、限定花冠秘语盆与稀有花种）已按真实发奖接口入账并记幂等账本；同一条培育记录重复收获不会重复发奖，点「重置培育记录」可开启全新一轮测试发奖。', 'Grand rewards were granted via the real idempotent reward ledger. Re-harvesting the same cultivation never double-grants; use Reset to test a fresh run.')}</div>
        </div>` : ''}
      <div style="display:grid;grid-template-columns:minmax(200px,290px) 1fr;gap:16px;align-items:center">
        <div style="border-radius:16px;padding:12px;background:radial-gradient(circle at 50% 75%,rgba(255,200,80,.28),rgba(12,36,30,.96) 68%);border:1px solid rgba(255,210,110,.4);display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:280px">
          <img src="${artSrc}" alt="" style="max-width:100%;height:215px;object-fit:contain" />
          <div style="margin-top:8px;font-weight:800;color:#ffe6a3;font-size:15px;text-align:center">${esc(stName)}</div>
          <div class="bt-muted" style="font-size:11px;text-align:center">${esc(u.status)} · ${u.plantedAt ? t('第 ' + u.cycleDay + '/10 培育日', 'Day ' + u.cycleDay + '/10') : t('未种下', 'Not planted')}</div>
        </div>
        <div>
          <div style="font-size:13px;line-height:1.65;color:var(--bt-cream,#eee);margin-bottom:10px">
            ${t('归来之花对普通玩家严格为 10×24 小时真实培育。此面板仅 Owen 可用：点击第 1–10 天按钮可直接跳到对应培育日预览该阶段立绘（底层仍严格保持 864,000 秒周期不变），或一键把剩余时间缩短用于测试加速与收获。', 'Return Flower is strictly 10×24h for normal players. Only Owen can use this panel to preview days 1–10 while keeping the 864,000s cycle invariant, or set remaining time to test maturation and harvest.')}
          </div>
          <div style="font-size:12px;font-weight:700;margin-bottom:6px">${t('直接跳转到第 N 培育日（立绘预览）：', 'Jump directly to Cultivation Day (art preview):')}</div>
          <div class="bt-row" style="gap:6px;flex-wrap:wrap;margin-bottom:12px">
            ${Array.from({ length: 10 }, (_, i) => i + 1).map((n) => `<button type="button" class="bt-btn bt-btn-xs ${u.cycleDay === n && u.status === 'GROWING' ? 'bt-btn-primary' : ''}" data-ga="gm-ult" data-act="jumpDay" data-day="${n}">${t('第' + n + '天', 'Day ' + n)}</button>`).join('')}
          </div>
          <div style="font-size:12px;font-weight:700;margin-bottom:6px">${t('培育动作与加速：', 'Cultivation & Acceleration Actions:')}</div>
          <div class="bt-row" style="gap:7px;flex-wrap:wrap">
            <button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="gm-ult" data-act="plant">🌱 ${t('种下神种', 'Plant')}</button>
            <button type="button" class="bt-btn bt-btn-sm" data-ga="uf-open">🌷 ${t('在游戏培育页查看', 'View in Game')}</button>
            <button type="button" class="bt-btn bt-btn-sm" data-ga="gm-ult" data-act="water">💧 ${t('浇水', 'Water')}</button>
            <button type="button" class="bt-btn bt-btn-sm" data-ga="gm-ult" data-act="setRemaining" data-sec="3600">⏳ ${t('剩余 1 小时', 'Remain 1h')}</button>
            <button type="button" class="bt-btn bt-btn-sm" data-ga="gm-ult" data-act="setRemaining" data-sec="60">⏳ ${t('剩余 60 秒', 'Remain 60s')}</button>
            <button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="gm-ult" data-act="setRemaining" data-sec="0">⚡ ${t('立即盛放(0秒)', 'Mature Now (0s)')}</button>
            <button type="button" class="bt-btn bt-btn-sm bt-btn-jade" data-ga="gm-ult" data-act="harvest" ${u.status !== 'MATURE' ? 'disabled' : ''}>🌈 ${t('收获归来之花', 'Harvest Return Flower')}</button>
            ${claimableDays.length ? `<button type="button" class="bt-btn bt-btn-sm" data-ga="gm-ult-claim" data-day="${claimableDays[0].day}">🎁 ${t('领第' + claimableDays[0].day + '天信物', 'Claim Day ' + claimableDays[0].day)}</button>` : ''}
            <button type="button" class="bt-btn bt-btn-sm bt-btn-ghost" data-ga="gm-ult-reset">↺ ${t('重置培育记录', 'Reset Cultivation')}</button>
          </div>
          <div class="bt-muted" style="font-size:11px;margin-top:10px">
            ${t('提示：若当前已是成熟状态，点击「收获归来之花」即可触发真实发奖并验证完全复活。收获后仍可点第 1–10 天跳回任意阶段继续测试立绘与心愿。', 'Tip: When status is MATURE, click Harvest to run real rewards. After harvesting you can still jump to days 1–10 to inspect art and wishes.')}
          </div>
        </div>
      </div>`;
  }

  BT.modals.gmSuperAdmin = function (m) {
    if (!GM.ui.tab) GM.ui.tab = m.tab || 'seeds';
    const d = GM.data;
    const tabBtns = [
      ['seeds', t('🌱 全部种子入背包', '🌱 Seeds to Bag')],
      ['accelerate', t('⚡ 加速植物生长', '⚡ Accelerate Growth')],
      ['ultimate', t('🌈 归来之花培育', '🌈 Return Flower')],
    ].map(([k, label]) => `<button type="button" class="bt-btn bt-btn-sm ${GM.ui.tab === k ? 'bt-btn-primary' : ''}" data-ga="gm-tab" data-tab="${k}">${label}</button>`).join('');

    let body = `<div style="font-size:11.5px;color:#ffe6a3;background:rgba(255,200,80,.08);border:1px solid rgba(255,200,80,.28);padding:8px 12px;border-radius:10px;margin-bottom:12px">
      🔒 ${t('专属身份已验证：花匠Owen（好友码 ' + esc(GM.data?.player?.friendCode || 'BLMRYZ97') + '）。服务端对每个超管请求均做白名单强校验，其他玩家不可见、不可调用。', 'Identity verified: Gardener Owen. Server enforces whitelist on every GM endpoint.')}
    </div>
    <div class="bt-row" style="gap:8px;flex-wrap:wrap;margin-bottom:14px">${tabBtns}<span style="flex:1"></span><button type="button" class="bt-btn bt-btn-xs" data-ga="gm-refresh">🔄 ${t('刷新', 'Refresh')}</button></div>`;

    if (GM.loading && !d) {
      body += `<div class="bt-muted" style="padding:40px;text-align:center">${t('正在加载超管测试数据…', 'Loading GM test bench…')}</div>`;
    } else if (!d) {
      body += `<div class="bt-muted" style="padding:30px;text-align:center">${t('暂无数据，点击刷新重试', 'No data — click Refresh')}</div>`;
    } else {
      body += GM.ui.tab === 'accelerate' ? accelerateTab(d) : GM.ui.tab === 'ultimate' ? ultimateTab(d) : seedsTab(d);
    }
    return BT.modalShell('👑 ' + t('花匠Owen · 超级管理员测试台', 'Gardener Owen · Super Admin Studio'), body, '');
  };

  async function runGm(fn, successZh, successEn) {
    if (GM.loading) return;
    GM.loading = true;
    try {
      await fn();
      await reload();
      await loadBootstrap();
      GM.loading = false;
      if (typeof render === 'function') render();
      BT.renderModals();
      if (successZh) toast(t(successZh, successEn || successZh));
    } catch (e) {
      GM.loading = false;
      toast(BT.friendlyError(e), true);
      BT.renderModals();
    }
  }

  BT.actions['gm-open'] = (el) => {
    if (!GM.isAdmin) return;
    const tab = el.dataset.tab || GM.ui.tab || 'seeds';
    GM.ui.tab = tab;
    GM.ui.showEnding = false;
    BT.openModal({ type: 'gmSuperAdmin', tab, sizeClass: 'bt-modal-lg' });
    if (!GM.data) {
      GM.loading = true;
      BT.renderModals();
      loadBootstrap().then(() => { GM.loading = false; BT.renderModals(); });
    } else {
      loadBootstrap().then(() => BT.renderModals());
    }
  };

  BT.actions['gm-tab'] = (el) => {
    GM.ui.tab = el.dataset.tab || 'seeds';
    GM.ui.showEnding = false;
    BT.renderModals();
  };

  BT.actions['gm-refresh'] = () => runGm(() => Promise.resolve(), '', '');

  BT.actions['gm-set-qty'] = (el) => {
    GM.ui.qty = Math.max(1, Number(el.dataset.qty) || 1);
    BT.renderModals();
  };

  BT.actions['gm-rarity'] = (el) => {
    GM.ui.rarity = el.dataset.rarity || 'all';
    BT.renderModals();
  };

  BT.actions['gm-grant-one'] = (el) => {
    const key = el.dataset.key;
    runGm(
      () => BT.api('POST', '/gm/super-admin/seeds', { flowerKey: key, quantity: GM.ui.qty }),
      '已发放 ' + GM.ui.qty + ' 颗种子到背包，可随时去种下',
      'Granted ' + GM.ui.qty + ' seed(s) to your bag',
    );
  };

  async function grantAllHandler() {
    await runGm(
      () => BT.api('POST', '/gm/super-admin/seeds', { all: true, quantity: GM.ui.qty }),
      '已把全图鉴所有花种按每种 ' + GM.ui.qty + ' 颗发放进背包（不含需独立培育的归来之花，后者可一键种下）',
      'Granted all flower species (x' + GM.ui.qty + ') to your bag',
    );
  }
  BT.actions['gm-grant-all'] = grantAllHandler;
  BT.actions['gm-grant-all-bag'] = async () => {
    if (!GM.data) await loadBootstrap();
    await grantAllHandler();
  };

  BT.actions['gm-plant-hint'] = async (el) => {
    const key = el.dataset.key;
    if (!(GM.data && GM.data.bagCounts && GM.data.bagCounts[key] > 0)) {
      await runGm(() => BT.api('POST', '/gm/super-admin/seeds', { flowerKey: key, quantity: 1 }), '', '');
    }
    BT.closeModal();
    BT.go('garden');
    BT.state.tray = 'seeds';
    BT.state.seedBagTab = 'seeds';
    const owned = (window.view && window.view.breeding && window.view.breeding.seeds || []).filter((s) => !s.consumedAt && s.speciesKey === key);
    if (owned.length) {
      BT.state.armedSeed = { kind: 'bag', seedId: owned[0].id, flowerKey: key, grade: owned[0].grade || null };
    }
    if (typeof render === 'function') render();
    BT.renderContent();
    toast(t('已为你备好并选中该花种：点击花园里的空花盆（或空盆位）即可播种', 'Seed selected — tap an empty pot/plot in your garden to plant'));
  };

  BT.actions['gm-speed'] = (el) => {
    GM.ui.speedSec = Math.max(0, Number(el.dataset.sec) || 0);
    BT.renderModals();
  };

  async function acceleratePlot(scope, plotIndex) {
    await runGm(
      () => BT.api('POST', '/gm/super-admin/accelerate', { scope, plotIndex, targetRemainingSeconds: GM.ui.speedSec }),
      GM.ui.speedSec === 0 ? '加速完成！目标花朵已立即成熟，回花园点击收获即可' : '加速完成！目标作物已调整为 ' + speedLabel(GM.ui.speedSec) + ' 后成熟',
      GM.ui.speedSec === 0 ? 'Accelerated! Ready to harvest in garden.' : 'Accelerated to remaining ' + speedLabel(GM.ui.speedSec),
    );
  }

  BT.actions['gm-accel'] = async (el) => {
    const scope = el.dataset.scope || 'all';
    if (scope === 'plot') {
      const val = document.getElementById('gm-plot-select')?.value ?? GM.ui.plotIndex;
      if (val === '' || val === undefined || val === null) {
        toast(t('请先在下拉框里选择要加速的花盆编号', 'Please select a plot index first'), true);
        return;
      }
      GM.ui.plotIndex = val;
      await acceleratePlot('plot', Number(val));
      return;
    }
    await acceleratePlot('all');
  };

  BT.actions['gm-accel-plot-direct'] = (el) => acceleratePlot('plot', Number(el.dataset.index));

  BT.actions['gm-ult'] = async (el) => {
    const act = el.dataset.act;
    const body = { action: act };
    if (el.dataset.day !== undefined) body.day = Number(el.dataset.day);
    if (el.dataset.sec !== undefined) body.targetRemainingSeconds = Number(el.dataset.sec);
    if (act === 'harvest') GM.ui.showEnding = true;
    else if (act !== 'dailyClaim') GM.ui.showEnding = false;
    await runGm(
      () => BT.api('POST', '/gm/super-admin/ultimate', body),
      act === 'harvest' ? '归来之花收获成功！完全复活结局达成' : act === 'jumpDay' ? '已跳转到第 ' + body.day + ' 培育日预览立绘' : '',
      act === 'harvest' ? 'Return Flower harvested! Full revival achieved.' : '',
    );
    if (act === 'plant' && window.BTUltimate) {
      window.BTUltimate.previewStage = null;
      window.BTUltimate.openLetterDay = null;
      BT.openModal({ type: 'ultimateFlower', sizeClass: 'bt-modal-lg' });
      await window.BTUltimate.loadState(true);
      BT.renderModals();
    }
  };

  BT.actions['gm-ult-claim'] = (el) => runGm(
    () => BT.api('POST', '/gm/super-admin/ultimate', { action: 'dailyClaim', day: Number(el.dataset.day) }),
    '当日信物已发放，阿屿来信已解锁',
    'Daily keepsake granted and letter unlocked',
  );

  BT.actions['gm-ult-reset'] = () => {
    if (!window.confirm(t('确定清空你当前的归来之花培育记录，从第 1 天重新测试吗？（不影响普通花园与其他玩家）', 'Reset your Return Flower cultivation back to Day 1? (Does not affect your normal garden or other players)'))) return;
    GM.ui.showEnding = false;
    runGm(() => BT.api('POST', '/gm/super-admin/ultimate', { action: 'reset' }), '已重置归来之花培育记录，可重新种下测试', 'Cultivation reset');
  };

  document.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el && el.dataset && el.dataset.gmInput === 'search') {
      GM.ui.search = el.value;
      const box = document.getElementById('gm-seed-grid');
      if (box) box.innerHTML = seedListHtml();
    }
  });

  // 定时探测登录态与 Owen 白名单；非 Owen 账号 403 后永不显示入口
  setInterval(() => {
    const tok = (typeof apiAdapter !== 'undefined' && apiAdapter.token) || null;
    if (!tok) {
      if (GM.isAdmin) { GM.isAdmin = false; GM.eligible = false; GM.lastToken = null; removeFab(); }
      return;
    }
    if (tok !== GM.lastToken) checkAccess(false);
    else if (GM.eligible) checkAccess(true);
  }, 2500);

  if (typeof apiAdapter !== 'undefined' && apiAdapter.token) {
    setTimeout(() => checkAccess(false), 1200);
  }
})();
