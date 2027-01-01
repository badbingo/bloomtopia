/* P2 WP13 成就感与 UGC 大版本
 * - 周榜替代累计榜曝光（默认周榜 + 好友圈优先，新增本周育种新星 breed 榜，累计总榜退居二级）
 * - 五维大师之路（勋章+称号、主修徽章钉名片）+ 花忆生涯手账（挑 3 件钉高光橱窗）
 * - 每周花艺大赛与名园评选（5 平行赛道、投票回礼小花、一键复刻署名配方、荣誉殿堂、举报复核）
 * - 首发现金墨证书（2~12 字正式命名、全服 No.1 印章）与 6 款杂志级分享卡（1080×1440 / 1080×1920 Canvas PNG）
 * - 双生花合种契约（发起/接受/浇水/催开、刻两人昵称铭牌与契约书 H5 链接）
 * 全部通过包装 BT.pages / BT.modals / BT.actions 挂载，不改原页面内部状态机。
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

  BT._p6 = BT._p6 || {
    lb: { type: 'harvest', period: 'week', scope: 'friends' },
    tab: 'master',
    notice: '',
    noticeOk: true,
    busy: false,
    master: null,
    certs: [],
    contest: null,
    contestCat: 'BOUQUET',
    contestTrack: 'MOONLIGHT',
    workIdx: 0,
    twins: [],
    friends: null,
    twinFriendCode: '',
    poster: { kind: 'share', data: null, gallery: null, galleryIdx: 0, tall: false },
    h5Contest: { code: null, detail: null, loading: false, error: '', notice: '', voted: false, thanksMsg: '', busy: false, praise: '' },
    h5Twin: { code: null, data: null, loading: false, error: '' },
  };
  const P = BT._p6;

  const TRACKS = [
    { key: 'CLASSIC', name: '古典赛道' },
    { key: 'MOONLIGHT', name: '月色赛道' },
    { key: 'FOREST', name: '森系赛道' },
    { key: 'FANTASY', name: '奇幻赛道' },
    { key: 'MINIMAL', name: '极简赛道' },
  ];

  function apiBase() {
    return (typeof window.resolveBloomApiBase === 'function' ? window.resolveBloomApiBase() : 'https://bloom-api.bloomtopia.online/v1').replace(/\/+$/, '');
  }

  /** 纯 fetch 免登录公开请求：不带 Authorization，不触发自动登录 */
  async function publicFetch(method, path, body) {
    const res = await fetch(apiBase() + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'omit',
    });
    let json = null;
    try { json = await res.json(); } catch (e) { json = null; }
    if (!res.ok) {
      const m = json && json.message ? (Array.isArray(json.message) ? json.message.join('；') : json.message) : ('HTTP ' + res.status);
      throw new Error(m);
    }
    return json;
  }

  function deviceKey() {
    const k = 'bt_wp13_voter_device';
    try {
      let v = localStorage.getItem(k);
      if (!v) {
        v = 'web' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-5);
        localStorage.setItem(k, v);
      }
      return v;
    } catch (e) { return 'webfallback'; }
  }

  function refreshGameUi(renderModalToo) {
    if (typeof renderContent === 'function') {
      try { renderContent(); } catch (e) { BT.renderAll(); }
    } else {
      BT.renderAll();
    }
    if (renderModalToo) BT.renderModals();
  }

  function setNotice(msg, ok, modalToo) {
    P.notice = msg || '';
    P.noticeOk = ok !== false;
    if (modalToo !== false) BT.renderModals();
  }

  function flowerArtHtml(key, size) {
    let svg = '';
    try {
      if (typeof window.flowerSvg === 'function') svg = window.flowerSvg(key || 'moonbell', { size: size || 120 });
    } catch (e) { svg = ''; }
    if (svg) return `<div style="display:flex;align-items:center;justify-content:center;min-height:${size || 110}px">${svg}</div>`;
    return `<div style="font-size:44px;text-align:center;padding:18px 0">🌸</div>`;
  }

  function bouquetRowHtml(keys) {
    const arr = (keys && keys.length ? keys : ['moonbell']).slice(0, 5);
    return `<div style="display:flex;align-items:flex-end;justify-content:center;gap:0;min-height:110px">${arr.map((k, i) =>
      `<div style="width:70px;margin:0 -6px;transform:translateY(${i % 2 ? '8px' : '0'}) rotate(${((i % 3) - 1) * 8}deg)">${flowerArtHtml(k, 78)}</div>`
    ).join('')}</div>`;
  }

  // ==========================================================================
  // Canvas 2D 矢量金墨海报生成器（零外部图片，不污染 canvas，可直接 toDataURL 导出 PNG）
  // ==========================================================================
  const PALETTE_HEX = ['#9b59d0', '#e69a2e', '#3b9fc9', '#d44d7b', '#c84a3e', '#d8a41c', '#3ea898', '#6c7ee8', '#6ca53b'];
  function colorForKey(key) {
    const s = String(key || 'moonbell');
    let sum = 0;
    for (let i = 0; i < s.length; i++) sum += s.charCodeAt(i);
    return PALETTE_HEX[sum % PALETTE_HEX.length];
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxWidth) {
    const str = String(text || '');
    if (!str) return [];
    const lines = [];
    let cur = '';
    for (const ch of str) {
      const next = cur + ch;
      if (ctx.measureText(next).width > maxWidth && cur) {
        lines.push(cur);
        cur = ch;
      } else {
        cur = next;
      }
      if (lines.length >= 5) break;
    }
    if (cur && lines.length < 6) lines.push(cur);
    return lines;
  }

  function drawFlowerHead(ctx, cx, cy, radius, color, petals) {
    const n = petals || 8;
    ctx.save();
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((Math.PI * 2 * i) / n);
      const grad = ctx.createRadialGradient(0, -radius * 0.6, radius * 0.05, 0, -radius * 0.6, radius * 0.62);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, color);
      grad.addColorStop(1, color);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, -radius * 0.62, radius * 0.34, radius * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#f4c542';
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a0b';
    ctx.lineWidth = Math.max(1.5, radius * 0.03);
    ctx.stroke();
    ctx.restore();
  }

  function drawBouquetCanvas(ctx, cx, cy, scale, keys) {
    const arr = (keys && keys.length ? keys : ['moonbell', 'stardust_pea', 'rose_dawn']).slice(0, 5);
    ctx.save();
    // 花茎
    ctx.strokeStyle = '#4f8c52';
    ctx.lineWidth = 8 * scale;
    ctx.lineCap = 'round';
    for (let i = 0; i < arr.length; i++) {
      const dx = (i - (arr.length - 1) / 2) * 62 * scale;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 120 * scale);
      ctx.quadraticCurveTo(cx + dx * 0.4, cy + 30 * scale, cx + dx, cy - (i % 2 ? 28 : 48) * scale);
      ctx.stroke();
      // 绿叶
      ctx.fillStyle = '#5da462';
      ctx.beginPath();
      ctx.ellipse(cx + dx * 0.35 - 22 * scale, cy + 42 * scale, 22 * scale, 10 * scale, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // 花头
    arr.forEach((k, i) => {
      const dx = (i - (arr.length - 1) / 2) * 62 * scale;
      drawFlowerHead(ctx, cx + dx, cy - (i % 2 ? 28 : 48) * scale, 46 * scale, colorForKey(k), 7);
    });
    // 奶油包纸（圆锥折面）
    ctx.fillStyle = '#efe5cc';
    ctx.beginPath();
    ctx.moveTo(cx - 118 * scale, cy + 22 * scale);
    ctx.lineTo(cx + 118 * scale, cy + 22 * scale);
    ctx.lineTo(cx, cy + 185 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#dfd0ad';
    ctx.beginPath();
    ctx.moveTo(cx - 40 * scale, cy + 22 * scale);
    ctx.lineTo(cx + 118 * scale, cy + 22 * scale);
    ctx.lineTo(cx, cy + 185 * scale);
    ctx.closePath();
    ctx.fill();
    // 金丝带蝴蝶结
    ctx.strokeStyle = '#d8aa3e';
    ctx.lineWidth = 6 * scale;
    ctx.beginPath();
    ctx.moveTo(cx - 46 * scale, cy + 70 * scale);
    ctx.lineTo(cx + 46 * scale, cy + 64 * scale);
    ctx.stroke();
    ctx.fillStyle = '#e6bd52';
    ctx.beginPath();
    ctx.ellipse(cx - 22 * scale, cy + 64 * scale, 20 * scale, 12 * scale, -0.4, 0, Math.PI * 2);
    ctx.ellipse(cx + 22 * scale, cy + 62 * scale, 20 * scale, 12 * scale, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSeal(ctx, text, x, y, radius, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.16);
    ctx.fillStyle = color || '#a6262c';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f8e8d8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fbf0e2';
    ctx.font = `800 ${Math.round(radius * 0.32)}px "PingFang SC", "Noto Sans CJK SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines = String(text || '全服No.1').split('\n');
    lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * (radius * 0.38)));
    ctx.restore();
  }

  function drawPoster(canvas, spec, w, h) {
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const S = w / 1080;
    ctx.save();
    // 墨绿背景渐变
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#071f18');
    bg.addColorStop(0.55, '#0d3125');
    bg.addColorStop(1, '#081d16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 细星尘纹理
    ctx.fillStyle = 'rgba(232, 199, 120, 0.16)';
    for (let i = 0; i < 90; i++) {
      const px = ((i * 193) % 997) / 997 * w;
      const py = ((i * 337) % 991) / 991 * h;
      ctx.beginPath();
      ctx.arc(px, py, ((i % 3) + 1) * 1.2 * S, 0, Math.PI * 2);
      ctx.fill();
    }

    // 双层金线边框
    ctx.strokeStyle = '#d8b356';
    ctx.lineWidth = 3 * S;
    drawRoundRect(ctx, 34 * S, 34 * S, w - 68 * S, h - 68 * S, 26 * S);
    ctx.stroke();
    ctx.lineWidth = 1.4 * S;
    ctx.strokeStyle = 'rgba(216, 179, 86, 0.6)';
    drawRoundRect(ctx, 50 * S, 50 * S, w - 100 * S, h - 100 * S, 20 * S);
    ctx.stroke();

    const accent = spec.accent || '#e6c778';
    const cream = '#f7f0dc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    // 顶部品牌眉题
    ctx.fillStyle = accent;
    ctx.font = `700 ${Math.round(24 * S)}px Georgia, "Songti SC", serif`;
    ctx.fillText(spec.eyebrow || 'BLOOMTOPIA · 花屿手札', w / 2, 112 * S);

    // 主标题
    ctx.fillStyle = cream;
    ctx.font = `800 ${Math.round(58 * S)}px "Songti SC", "STSong", Georgia, serif`;
    const titleLines = wrapLines(ctx, spec.title || '花屿', w - 180 * S);
    let y = 205 * S;
    titleLines.forEach((l) => { ctx.fillText(l, w / 2, y); y += 72 * S; });

    if (spec.subtitle) {
      ctx.fillStyle = accent;
      ctx.font = `italic 400 ${Math.round(28 * S)}px Georgia, "Songti SC", serif`;
      y = Math.max(y + 4 * S, 300 * S);
      ctx.fillText(String(spec.subtitle).slice(0, 64), w / 2, y);
    }

    // 花束插画位置（高比例 1920 往下移）
    const bouquetY = h * (h > w * 1.6 ? 0.44 : 0.46);
    drawBouquetCanvas(ctx, w / 2, bouquetY, S * 1.18, spec.flowerKeys || [spec.flowerKey || 'moonbell']);

    let ty = bouquetY + 255 * S;
    if (spec.quote) {
      ctx.fillStyle = cream;
      ctx.font = `600 ${Math.round(36 * S)}px "Songti SC", Georgia, serif`;
      wrapLines(ctx, '「' + spec.quote + '」', w - 200 * S).slice(0, 3).forEach((l) => {
        ctx.fillText(l, w / 2, ty);
        ty += 52 * S;
      });
      ty += 8 * S;
    }

    (spec.lines || []).forEach((l) => {
      ctx.fillStyle = 'rgba(247, 240, 220, 0.9)';
      ctx.font = `400 ${Math.round(28 * S)}px "PingFang SC", sans-serif`;
      ctx.fillText(String(l).slice(0, 48), w / 2, ty);
      ty += 44 * S;
    });

    if (spec.namesLine) {
      ty += 18 * S;
      ctx.fillStyle = '#f7d6db';
      ctx.font = `800 ${Math.round(42 * S)}px "Songti SC", Georgia, serif`;
      ctx.fillText(String(spec.namesLine).slice(0, 30), w / 2, ty);
      ty += 56 * S;
    }

    if (spec.discovererLine) {
      ty += 12 * S;
      ctx.fillStyle = cream;
      ctx.font = `700 ${Math.round(32 * S)}px "PingFang SC", sans-serif`;
      ctx.fillText(String(spec.discovererLine).slice(0, 42), w / 2, ty);
      ty += 46 * S;
    }
    if (spec.dateLine) {
      ctx.fillStyle = 'rgba(247, 240, 220, 0.78)';
      ctx.font = `400 ${Math.round(25 * S)}px Georgia, "PingFang SC", sans-serif`;
      ctx.fillText(String(spec.dateLine).slice(0, 50), w / 2, ty);
    }

    drawSeal(ctx, spec.sealText || '花屿\n之印', w - 150 * S, h - 205 * S, 68 * S, spec.sealColor || '#a6262c');

    // 底部链接栏
    ctx.fillStyle = 'rgba(232, 199, 120, 0.85)';
    ctx.font = `500 ${Math.round(22 * S)}px sans-serif`;
    ctx.fillText('bloomtopia.online · 把这一份花开寄给你', w / 2, h - 90 * S);
    ctx.restore();
  }

  // ==========================================================================
  // 排行榜：周榜 + 好友圈默认，累计总榜二级，新增 breed 育种新星榜
  // ==========================================================================
  const origLeaderboardPage = BT.pages.leaderboard;
  BT.pages.leaderboard = function () {
    const type = P.lb.type || 'harvest';
    const period = P.lb.period || 'week';
    const scope = P.lb.scope || 'friends';
    const key = `lb6_${period}_${scope}_${type}`;
    BT.loadModule(key, () => BT.api('GET', `/leaderboard?type=${type}&period=${period}&scope=${scope}&limit=50`));
    const data = BT.cache[key];
    const entries = ((data && data.entries) || []).filter((e) => !isHiddenAdminPlayer(e && e.playerId, null, e && e.nickname)).map((e, i) => Object.assign({}, e, { rank: i + 1 }));
    const meta = {
      harvest: ['收花榜', '次'], breed: ['育种新星榜', '分'], codex: ['图鉴榜', '种'], orders: ['订单榜', '单'], level: ['成长榜', 'XP'],
    };
    return `<div class="bt-page-head">
        <div><h1 class="bt-page-title">🏆 ${t('花屿排行榜')}</h1><p class="bt-page-desc">${t('默认展示好友圈与本周榜，每周一 0 点刷新；累计总榜放在二级切换。')}</p></div>
      </div>
      ${wp13EntryBannerHtml()}
      <div class="bt-row" style="gap:12px;flex-wrap:wrap;margin:16px 0 10px;align-items:center" data-testid="p6-lb-controls">
        <div class="bt-seg">
          <button type="button" class="bt-seg-btn ${period === 'week' ? 'active' : ''}" data-ga="p6-lb-period" data-period="week" data-testid="p6-lb-period-week">${t('本周榜')}</button>
          <button type="button" class="bt-seg-btn ${period === 'all' ? 'active' : ''}" data-ga="p6-lb-period" data-period="all" data-testid="p6-lb-period-all">${t('累计总榜')}</button>
        </div>
        <div class="bt-seg">
          <button type="button" class="bt-seg-btn ${scope === 'friends' ? 'active' : ''}" data-ga="p6-lb-scope" data-scope="friends" data-testid="p6-lb-scope-friends">${t('好友圈')}</button>
          <button type="button" class="bt-seg-btn ${scope === 'global' ? 'active' : ''}" data-ga="p6-lb-scope" data-scope="global" data-testid="p6-lb-scope-global">${t('全服')}</button>
        </div>
      </div>
      <div class="bt-seg" style="margin-bottom:16px;flex-wrap:wrap">
        ${Object.keys(meta).map((k) => `<button type="button" class="bt-seg-btn ${type === k ? 'active' : ''}" data-ga="p6-lb-type" data-type="${k}" data-testid="p6-lb-type-${k}">${t(k === 'breed' && period === 'week' ? '本周育种新星' : meta[k][0])}</button>`).join('')}
      </div>
      <div class="bt-card" data-testid="p6-lb-card" data-period="${esc(period)}" data-scope="${esc(scope)}" data-type="${esc(type)}">
        ${data && !data.__error ? (entries.length ? entries.map((e) => `<div class="bt-between" style="padding:13px 20px;border-bottom:1px solid rgba(255,255,255,.06);background:${e.isMe ? 'rgba(232,199,120,.12)' : 'transparent'}">
          <div style="display:flex;align-items:center;gap:14px">
            <span style="width:30px;text-align:center;font-weight:800;font-size:${e.rank <= 3 ? 20 : 14}px;color:${e.rank === 1 ? '#f7e3ac' : e.rank === 2 ? '#e3e8ef' : e.rank === 3 ? '#e5a97a' : 'var(--bt-muted)'}">${e.rank <= 3 ? ['🥇', '🥈', '🥉'][e.rank - 1] : e.rank}</span>
            <span style="font-weight:${e.isMe ? 800 : 600}">${esc(e.nickname)} ${e.isMe ? `<span class="bt-badge bt-badge-gold">${t('我')}</span>` : ''}</span>
          </div>
          <span class="bt-gold-text" style="font-weight:700">${BT.num(e.value)} ${t(meta[type][1])}</span>
        </div>`).join('') : `<div class="bt-card-pad" style="text-align:center" class="bt-muted">${scope === 'friends' ? t('好友圈本周暂无排行数据，邀请好友一起种花或切换全服榜看看') : t('本周暂无排行记录')}</div>`) : `<div class="bt-card-pad"><div class="bt-skeleton" style="height:200px"></div></div>`}
      </div>
      <div style="margin-top:10px;font-size:12px;color:var(--bt-muted)">${esc((data && data.periodLabel) || (period === 'week' ? t('本周新增数据排名，每周一 0 点重置') : t('历史累计数据排名')))}</div>`;
  };
  // 保留原始引用避免未使用告警
  void origLeaderboardPage;

  BT.actions['p6-lb-period'] = (el) => { P.lb.period = el.dataset.period || 'week'; BT.renderContent(); };
  BT.actions['p6-lb-scope'] = (el) => { P.lb.scope = el.dataset.scope || 'friends'; BT.renderContent(); };
  BT.actions['p6-lb-type'] = (el) => { P.lb.type = el.dataset.type || 'harvest'; BT.renderContent(); };

  function wp13EntryBannerHtml() {
    return `<div class="bt-card bt-card-pad" data-testid="p6-wp13-banner" style="border:1px solid rgba(230,199,120,.42);background:linear-gradient(135deg,rgba(12,46,34,.96),rgba(24,40,34,.94));margin-bottom:14px">
      <div class="bt-between" style="flex-wrap:wrap;gap:12px">
        <div>
          <div style="font-family:var(--bt-serif);font-size:18px;font-weight:900;color:var(--bt-gold-bright,#e6c778)">🎖️ ${t('大师之路 · 周赛评选 · 首发现证书 · 双生花')}</div>
          <div class="bt-muted" style="font-size:12px;margin-top:4px">${t('五维荣誉勋章与花忆手账、每周花艺名园周赛、全服首发现金墨证书与 6 款杂志海报')}</div>
        </div>
        <button type="button" class="bt-btn bt-btn-primary" data-ga="p6-open-hub" data-tab="master" data-testid="p6-open-hub">${t('进入大师与周赛大厅')}</button>
      </div>
    </div>`;
  }

  // 在 More 页底部也挂一张便捷入口卡片
  const origMorePage = BT.pages.more;
  if (typeof origMorePage === 'function') {
    BT.pages.more = function () {
      return origMorePage() + `<div style="margin-top:14px">${wp13EntryBannerHtml()}</div>`;
    };
  }

  // ==========================================================================
  // WP13 总览弹窗（4 Tab）
  // ==========================================================================
  BT.actions['p6-open-hub'] = function (el) {
    P.tab = el.dataset.tab || 'master';
    P.notice = '';
    BT.openModal({ type: 'p6Hub', tab: P.tab, sizeClass: 'bt-modal-lg' });
    loadTabData(P.tab);
  };

  BT.actions['p6-hub-tab'] = function (el) {
    P.tab = el.dataset.tab || 'master';
    P.notice = '';
    BT.renderModals();
    loadTabData(P.tab);
  };

  function loadTabData(tab) {
    if (tab === 'master') {
      BT.api('GET', '/mastery/overview').then((d) => { P.master = d; BT.renderModals(); }).catch((e) => setNotice(e.message || '加载失败', false));
    } else if (tab === 'contest') {
      BT.api('GET', '/contest/current').then((d) => { P.contest = d; BT.renderModals(); }).catch((e) => setNotice(e.message || '加载失败', false));
    } else if (tab === 'cert') {
      BT.api('GET', '/mastery/certificates').then((d) => { P.certs = (d && d.certificates) || []; BT.renderModals(); }).catch((e) => setNotice(e.message || '加载失败', false));
    } else if (tab === 'twin') {
      Promise.all([
        BT.api('GET', '/twin/contracts').catch(() => ({ contracts: [] })),
        BT.api('GET', '/social/circle').catch(() => ({ friends: [] })),
      ]).then(([tw, ci]) => {
        P.twins = (tw && tw.contracts) || [];
        P.friends = (ci && ci.friends) || [];
        BT.renderModals();
      }).catch(() => { P.twins = P.twins || []; });
    }
  }

  function reloadTab() {
    loadTabData(P.tab);
  }

  function noticeHtml() {
    if (!P.notice) return '';
    return `<div data-testid="p6-hub-notice" style="margin:0 0 12px;padding:10px 14px;border-radius:10px;font-size:13px;font-weight:600;background:${P.noticeOk ? 'rgba(70,170,110,.16)' : 'rgba(220,90,90,.18)'};color:${P.noticeOk ? '#9be7bd' : '#ffb8b8'};border:1px solid ${P.noticeOk ? 'rgba(120,220,160,.35)' : 'rgba(255,140,140,.35)'}">${esc(P.notice)}</div>`;
  }

  BT.modals.p6Hub = function () {
    const tabs = [['master', '五维大师与手账'], ['contest', '周赛与名园评选'], ['cert', '首发现金墨证书'], ['twin', '双生花契约']];
    let content = '';
    if (P.tab === 'master') content = masterTabHtml();
    else if (P.tab === 'contest') content = contestTabHtml();
    else if (P.tab === 'cert') content = certTabHtml();
    else content = twinTabHtml();

    const body = `<div class="bt-seg" style="margin-bottom:14px;flex-wrap:wrap">
        ${tabs.map(([k, label]) => `<button type="button" class="bt-seg-btn ${P.tab === k ? 'active' : ''}" data-ga="p6-hub-tab" data-tab="${k}" data-testid="p6-tab-${k}">${t(label)}</button>`).join('')}
      </div>
      ${noticeHtml()}
      <div data-testid="p6-hub">${content}</div>`;
    return BT.modalShell('🎖️ 大师之路 · 周赛 · 证书 · 双生花', body);
  };

  // ---------------- Tab 1 五维大师与手账 ----------------
  const DIM_CHIPS = [['GARDENER', '种植'], ['BREEDER', '育种'], ['FLORIST', '花艺'], ['DESIGNER', '造景'], ['BOND', '花缘']];
  function masterTabHtml() {
    if (!P.master) return `<div class="bt-skeleton" style="height:260px"></div>`;
    const mb = P.master.mainBadge || {};
    const journal = P.master.journal || {};
    const pinned = journal.pinnedKeys || [];
    return `
      <div class="bt-card bt-card-pad" style="margin-bottom:14px;background:rgba(232,199,120,.07)">
        <div class="bt-between" style="flex-wrap:wrap;gap:10px">
          <div><div class="bt-muted" style="font-size:12px">${t('我钉在名片上的主修徽章（好友串门可见）')}</div>
            <div data-testid="p6-main-badge" style="font-size:22px;font-weight:900;color:var(--bt-gold-bright)">${esc(mb.label || '种植大师 见习')}</div></div>
          <button type="button" class="bt-btn bt-btn-primary" data-ga="p6-open-share-studio" data-testid="p6-open-share-studio">🖼️ ${t('打开 6 款分享卡海报工坊')}</button>
        </div>
        <div class="bt-row" style="gap:6px;flex-wrap:wrap;margin-top:10px">
          ${DIM_CHIPS.map(([k, label]) => `<button type="button" class="bt-btn bt-btn-sm ${(mb.dimension || '') === k ? 'bt-btn-primary' : ''}" data-ga="p6-set-badge" data-dim="${k}" data-testid="p6-badge-${k}">${t(label)}</button>`).join('')}
        </div>
      </div>
      <div class="bt-grid bt-grid-2" style="gap:10px;margin-bottom:16px">
        ${(P.master.dimensions || []).map((dim) => {
          const claimable = (dim.levels || []).find((lv) => lv.canClaim);
          return `<div class="bt-card bt-card-pad">
            <div class="bt-between" style="align-items:flex-start;gap:8px">
              <div>
                <div data-testid="p6-dim-${esc(dim.key)}" style="font-weight:800;font-size:15px;color:var(--bt-gold-bright)">${esc(dim.badgeLabel || dim.name || '')}</div>
                <div class="bt-muted" style="font-size:11px;margin-top:2px">${esc(dim.subtitle || '')}</div>
              </div>
              ${claimable ? `<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="p6-claim-mastery" data-dim="${esc(dim.key)}" data-level="${claimable.level}" data-testid="p6-claim-${esc(dim.key)}">${t('领勋章')} Lv.${claimable.level}</button>` : `<span class="bt-badge bt-badge-gold">Lv.${dim.level || 0}</span>`}
            </div>
            ${dim.nextLevel ? `<div style="margin-top:8px;font-size:12px">${t('下一阶')}：${esc(dim.nextLevel.conditionText || '')}</div>
              <div class="bt-muted" style="font-size:11px;margin-top:3px">${esc(dim.nextLevel.currentText || '')}</div>` : `<div style="margin-top:8px;font-size:12px;color:var(--bt-gold)">🏆 已达殿堂宗师</div>`}
          </div>`;
        }).join('')}
      </div>
      <h4 style="margin:8px 0 10px;color:var(--bt-gold-bright)">📖 ${t('花忆生涯手账')} <span class="bt-muted" style="font-weight:400;font-size:12px">（已钉 ${pinned.length}/3 件在名片橱窗）</span></h4>
      ${(journal.entries || []).map((en) => {
        const isPin = pinned.indexOf(en.key) >= 0;
        return `<div class="bt-card bt-card-pad" style="margin-bottom:8px;padding:12px 14px">
          <div class="bt-between" style="gap:10px;align-items:flex-start">
            <div>
              <div style="font-weight:700;font-size:14px">${esc(en.icon || '🌱')} ${esc(en.title || '')}</div>
              <div class="bt-muted" style="font-size:12px;margin-top:3px">${esc(en.body || '')}</div>
              <div style="font-size:11px;color:var(--bt-gold);margin-top:4px">${esc(en.meta || '')}</div>
            </div>
            <button type="button" class="bt-btn bt-btn-sm ${isPin ? 'bt-btn-primary' : ''}" data-ga="p6-pin-journal" data-key="${esc(en.key)}" data-pinned="${isPin ? 1 : 0}" data-testid="p6-pin-${esc(en.key)}">${isPin ? t('取消橱窗') : t('钉上橱窗')}</button>
          </div>
        </div>`;
      }).join('')}`;
  }

  BT.actions['p6-set-badge'] = async function (el) {
    if (P.busy) return;
    P.busy = true;
    try {
      await BT.api('PUT', '/mastery/badge', { dimension: el.dataset.dim });
      P.master = await BT.api('GET', '/mastery/overview');
      setNotice(t('主修徽章已更换，好友串门名片将展示这枚徽章'), true);
    } catch (e) { setNotice(e.message || '切换失败', false); }
    P.busy = false;
  };

  BT.actions['p6-claim-mastery'] = async function (el) {
    if (P.busy) return;
    P.busy = true;
    try {
      const res = await BT.api('POST', '/mastery/claim', { dimension: el.dataset.dim, level: Number(el.dataset.level || 1) });
      P.master = await BT.api('GET', '/mastery/overview');
      setNotice(res.alreadyClaimed ? t('这枚勋章已经领过啦') : `${t('已领取荣誉勋章：')}${res.reward || ''}（含星辰与限定收藏品）`, true);
      if (typeof BT.refreshCore === 'function') BT.refreshCore();
    } catch (e) { setNotice(e.message || '领取失败', false); }
    P.busy = false;
  };

  BT.actions['p6-pin-journal'] = async function (el) {
    if (P.busy) return;
    const journal = (P.master && P.master.journal) || { pinnedKeys: [] };
    const cur = (journal.pinnedKeys || []).slice();
    const key = el.dataset.key;
    if (el.dataset.pinned === '1') {
      const i = cur.indexOf(key);
      if (i >= 0) cur.splice(i, 1);
    } else {
      if (cur.length >= 3) { setNotice(t('主页橱窗最多钉 3 件生涯高光，先取消一件吧'), false); return; }
      cur.push(key);
    }
    P.busy = true;
    try {
      await BT.api('PUT', '/mastery/journal/pinned', { entryKeys: cur });
      P.master = await BT.api('GET', '/mastery/overview');
      setNotice(t('手账橱窗已更新（') + cur.length + '/3）', true);
    } catch (e) { setNotice(e.message || '更新失败', false); }
    P.busy = false;
  };

  // ---------------- Tab 2 周赛与名园评选 ----------------
  function contestTabHtml() {
    const c = P.contest;
    if (!c) return `<div class="bt-skeleton" style="height:260px"></div>`;
    const week = c.week || {};
    const theme = week.theme || {};
    const cat = P.contestCat;
    const works = c.myWorks || [];
    const entries = (c.entries || []).filter((e) => (e.category || 'BOUQUET') === cat);
    const pending = c.pendingRewards || [];
    const hall = c.hallOfFame || [];
    const curWork = works.length ? works[Math.min(P.workIdx, works.length - 1)] : null;

    return `
      <div class="bt-card bt-card-pad" style="margin-bottom:12px;background:rgba(232,199,120,.07)">
        <div style="font-size:17px;font-weight:900;color:var(--bt-gold-bright)">${t('本周主题')} · ${esc(theme.title || '')} <span class="bt-muted" style="font-size:12px;font-weight:400">（${esc(week.label || '')}）</span></div>
        <div class="bt-muted" style="font-size:12px;margin-top:4px">「${esc(theme.poem || '')}」</div>
        <div style="font-size:12px;margin-top:6px;color:${week.open ? '#9be7bd' : '#ffb8b8'}">${week.open ? t('投稿与投票进行中 · 周日 21:00 截止结算，名次按比例发奖不赢家通吃') : t('本周投票已截止，结算后奖励可在下表领取')}</div>
      </div>

      <div class="bt-seg" style="margin-bottom:12px">
        <button type="button" class="bt-seg-btn ${cat === 'BOUQUET' ? 'active' : ''}" data-ga="p6-contest-cat" data-cat="BOUQUET" data-testid="p6-contest-cat-BOUQUET">${t('花艺之星（花束赛道）')}</button>
        <button type="button" class="bt-seg-btn ${cat === 'GARDEN' ? 'active' : ''}" data-ga="p6-contest-cat" data-cat="GARDEN" data-testid="p6-contest-cat-GARDEN">${t('名园评选（花园造景）')}</button>
      </div>

      <div class="bt-card bt-card-pad" style="margin-bottom:14px">
        ${cat === 'BOUQUET' ? `
          <div class="bt-muted" style="font-size:12px;margin-bottom:6px">${t('选择平行风格赛道（各赛道独立排名发奖）')}</div>
          <div class="bt-row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px">
            ${TRACKS.map((tr) => `<button type="button" class="bt-btn bt-btn-sm ${P.contestTrack === tr.key ? 'bt-btn-primary' : ''}" data-ga="p6-pick-track" data-track="${tr.key}" data-testid="p6-track-${tr.key}">${t(tr.name)}</button>`).join('')}
          </div>
          ${curWork ? `<div style="font-size:13px;margin-bottom:8px">${t('投稿作品：')}<b>${esc(curWork.title || '')}</b> <span class="bt-muted">（${esc(curWork.recipeText || '')}）</span></div>
            ${works.length > 1 ? `<button type="button" class="bt-btn bt-btn-sm" data-ga="p6-cycle-work" style="margin-bottom:10px">${t('换一件作品')}</button>` : ''}`
            : `<div class="bt-muted" style="font-size:12px;margin-bottom:8px">${t('暂无插花作品，去花艺坊插花作品库完成作品后即可投稿')}</div>`}
          <button type="button" class="bt-btn bt-btn-primary" style="width:100%" data-ga="p6-submit-entry" data-testid="p6-submit-bouquet" ${week.open ? '' : 'disabled'}>${t('投稿署名花束参赛')}</button>
        ` : `
          <div class="bt-muted" style="font-size:12px;margin-bottom:10px">${t('自动截取当前花园正在生长的花景、花盆搭配与生态评分快照参赛')}</div>
          <button type="button" class="bt-btn bt-btn-primary" style="width:100%" data-ga="p6-submit-entry" data-testid="p6-submit-garden" ${week.open ? '' : 'disabled'}>${t('拍下我的花园一角参赛')}</button>
        `}
      </div>

      ${pending.map((pr) => `<div class="bt-card bt-card-pad bt-between" style="margin-bottom:10px;gap:10px;flex-wrap:wrap">
        <div><div style="font-weight:800;font-size:13px;color:var(--bt-gold-bright)">🎁 ${esc(pr.weekKey)} ${t('周赛荣誉奖励待领')}</div>
          <div class="bt-muted" style="font-size:11px">${(pr.labels || []).map((l) => esc(l)).join(' · ')}</div></div>
        <button type="button" class="bt-btn bt-btn-primary bt-btn-sm" data-ga="p6-claim-contest-rewards" data-week="${esc(pr.weekKey)}" data-testid="p6-claim-rewards">${t('领取奖励')}</button>
      </div>`).join('')}

      <h4 style="margin:12px 0 10px;color:var(--bt-gold-bright)">${t('参赛作品（投票、领回礼小花、一键复刻）')}</h4>
      ${entries.length ? entries.map((e) => entryCardHtml(e)).join('') : `<div class="bt-muted" style="font-size:13px;padding:16px 0">${t('该类别本周暂无参赛作品，快来投下第一份！')}</div>`}

      ${hall.length ? `<h4 style="margin:18px 0 10px;color:var(--bt-gold-bright)">🏛️ ${t('荣誉殿堂 · 历届冠军配方可一键复刻')}</h4>` +
        hall.map((h) => `<div class="bt-card bt-card-pad" style="margin-bottom:8px" data-testid="p6-hof-${esc(h.code)}">
          <div class="bt-between" style="flex-wrap:wrap;gap:8px">
            <div>
              <div class="bt-muted" style="font-size:11px">${esc(h.weekKey)} · ${esc(h.trackName || '')} ${t('冠军')}</div>
              <div style="font-weight:800;font-size:14px">${esc(h.title || '')}</div>
              <div class="bt-muted" style="font-size:12px">${esc(h.authorName || '')} ${t('签名')} · ${esc(h.recipeText || '')}</div>
            </div>
            ${!(h.isMine) ? `<button type="button" class="bt-btn bt-btn-sm" data-ga="p6-contest-remix" data-id="${esc(h.id)}" data-testid="p6-hof-remix-${esc(h.code)}">${t('复刻冠军配方')}</button>` : `<span class="bt-badge bt-badge-gold">${t('我的冠军作')}</span>`}
          </div>
        </div>`).join('') : ''}`;
  }

  function entryCardHtml(e) {
    const code = e.code || '';
    return `<div class="bt-card" style="margin-bottom:10px;padding:14px" data-testid="p6-entry-${esc(code)}">
      <div class="bt-between" style="flex-wrap:wrap;gap:8px;margin-bottom:6px">
        <div>
          <span class="bt-badge bt-badge-jade">${esc(e.trackName || '')} · #${e.rankInTrack || 0}</span>
          ${e.isChampion ? `<span class="bt-badge bt-badge-gold">🏆 ${t('殿堂冠军')}</span>` : ''}
          <b data-testid="p6-entry-title-${esc(code)}" style="font-size:15px;margin-left:6px">${esc(e.title || '')}</b>
        </div>
        <span data-testid="p6-entry-votes-${esc(code)}" style="font-weight:800;color:var(--bt-gold-bright);font-size:14px">${t('票数')} ${e.votesCount || 0} · ${t('复刻')} ${e.remixCount || 0}</span>
      </div>
      ${bouquetRowHtml(e.flowerKeys)}
      <div class="bt-muted" style="font-size:12px;margin-top:6px">${t('作者')}：${esc(e.authorName || '')} · ${esc(e.recipeText || '')}</div>
      ${e.note ? `<div style="font-size:12px;font-style:italic;color:var(--bt-gold);margin-top:4px">“${esc(e.note)}”</div>` : ''}
      <div class="bt-row" style="gap:6px;flex-wrap:wrap;margin-top:10px">
        ${e.isMine ? `<span class="bt-badge">${t('我的参赛作品')}</span>` : `<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="p6-contest-vote" data-id="${esc(e.id)}" data-code="${esc(code)}" data-testid="p6-vote-${esc(code)}">${t('投 1 票')}</button>`}
        <button type="button" class="bt-btn bt-btn-sm" data-ga="p6-contest-thanks" data-id="${esc(e.id)}" data-testid="p6-thanks-${esc(code)}">${t('领投票小花')}</button>
        ${!e.isMine ? `<button type="button" class="bt-btn bt-btn-sm" data-ga="p6-contest-remix" data-id="${esc(e.id)}" data-testid="p6-remix-${esc(code)}">${t('一键复刻配方')}</button>` : ''}
        <button type="button" class="bt-btn bt-btn-sm" data-ga="p6-open-vote-poster" data-code="${esc(code)}" data-testid="p6-poster-${esc(code)}">${t('拉票海报')}</button>
        <button type="button" class="bt-btn bt-btn-sm" style="opacity:.75" data-ga="p6-report-entry" data-target="${esc(code)}" data-testid="p6-report-${esc(code)}">${t('举报')}</button>
      </div>
    </div>`;
  }

  async function refreshContest(keepNotice) {
    P.contest = await BT.api('GET', '/contest/current');
    BT.renderModals();
    if (!keepNotice) refreshGameUi(false);
  }

  BT.actions['p6-contest-cat'] = (el) => { P.contestCat = el.dataset.cat || 'BOUQUET'; BT.renderModals(); };
  BT.actions['p6-pick-track'] = (el) => { P.contestTrack = el.dataset.track || 'MOONLIGHT'; BT.renderModals(); };
  BT.actions['p6-cycle-work'] = () => { const n = ((P.contest && P.contest.myWorks) || []).length; P.workIdx = n ? (P.workIdx + 1) % n : 0; BT.renderModals(); };

  BT.actions['p6-submit-entry'] = async function () {
    if (P.busy) return;
    P.busy = true;
    try {
      let body;
      if (P.contestCat === 'BOUQUET') {
        const works = (P.contest && P.contest.myWorks) || [];
        if (!works.length) throw new Error(t('暂无插花作品可投稿'));
        const w = works[Math.min(P.workIdx, works.length - 1)];
        body = { category: 'BOUQUET', track: P.contestTrack, workId: w.id, title: w.title || t('署名花束') };
      } else {
        body = { category: 'GARDEN', track: P.contestTrack, title: t('我的花园一角') };
      }
      const res = await BT.api('POST', '/contest/entries', body);
      await refreshContest(true);
      setNotice(`${t('投稿成功！拉票链接：')}${(res && res.link) || ''}`, true);
    } catch (e) { setNotice(e.message || '投稿失败', false); }
    P.busy = false;
  };

  BT.actions['p6-contest-vote'] = async function (el) {
    if (P.busy) return;
    P.busy = true;
    try {
      const res = await BT.api('POST', `/contest/entries/${encodeURIComponent(el.dataset.id)}/vote`, {});
      await refreshContest(true);
      setNotice(res.message || (res.alreadyVoted ? t('今天已投过票啦') : t('投票成功！')), true);
    } catch (e) { setNotice(e.message || '投票失败', false); }
    P.busy = false;
  };

  BT.actions['p6-contest-thanks'] = async function (el) {
    if (P.busy) return;
    P.busy = true;
    try {
      const res = await BT.api('POST', '/contest/vote-thanks/claim', { entryId: el.dataset.id });
      setNotice(res.message || (res.alreadyClaimed ? t('已经领过啦') : t('已放入花库')), true);
    } catch (e) { setNotice(e.message || '领取失败', false); }
    P.busy = false;
  };

  BT.actions['p6-contest-remix'] = async function (el) {
    if (P.busy) return;
    P.busy = true;
    try {
      const res = await BT.api('POST', `/contest/entries/${encodeURIComponent(el.dataset.id)}/remix`, {});
      await refreshContest(true);
      setNotice(res.message || t('复刻完成，作品已收入花艺坊作品库'), true);
    } catch (e) { setNotice(e.message || '复刻失败', false); }
    P.busy = false;
  };

  BT.actions['p6-claim-contest-rewards'] = async function (el) {
    if (P.busy) return;
    P.busy = true;
    try {
      const res = await BT.api('POST', '/contest/rewards/claim', { weekKey: el.dataset.week });
      await refreshContest(true);
      setNotice(res.alreadyClaimed ? t('本周奖励已经领过啦') : t('周赛奖励已到账！限定奖杯与花器可在收藏品查看'), true);
    } catch (e) { setNotice(e.message || '领取失败', false); }
    P.busy = false;
  };

  BT.actions['p6-report-entry'] = async function (el) {
    if (P.busy) return;
    P.busy = true;
    try {
      const res = await BT.api('POST', '/mastery/reports', { targetType: 'CONTEST_ENTRY', targetId: el.dataset.target, reason: '网页端用户举报' });
      await refreshContest(true);
      setNotice(res.message || t('举报已收到，累计 3 个不同用户举报将先行隐藏复核'), true);
    } catch (e) { setNotice(e.message || '举报失败', false); }
    P.busy = false;
  };

  // 拉票海报弹窗（展示 H5 链接 + Canvas 拉票海报）
  BT.actions['p6-open-vote-poster'] = function (el) {
    const code = el.dataset.code;
    P.poster = { kind: 'contestLink', linkCode: code, tall: false };
    BT.openModal({ type: 'p6VotePoster', code, sizeClass: 'bt-modal-lg' });
    publicFetch('GET', '/contest/public/' + encodeURIComponent(code)).then((d) => {
      P.poster.data = d;
      BT.renderModals();
      drawActivePosterLater();
    }).catch((e) => say(e.message || '加载拉票卡失败', true));
  };

  BT.modals.p6VotePoster = function (m) {
    const code = m.code;
    const d = P.poster.data;
    const link = (d && d.entry && d.entry.link) || `${location.origin}/?contest=${encodeURIComponent(code)}`;
    const body = `<div style="font-size:13px;margin-bottom:10px">${t('把这束花的拉票海报发给朋友：站外朋友点开即可免登录投票并留赞叹。')}</div>
      ${P.poster.data ? `
        <div style="margin-bottom:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <button type="button" class="bt-btn bt-btn-sm ${!P.poster.tall ? 'bt-btn-primary' : ''}" data-ga="p6-poster-size" data-size="1440" data-testid="p6-poster-size-1440">1080×1440</button>
          <button type="button" class="bt-btn bt-btn-sm ${P.poster.tall ? 'bt-btn-primary' : ''}" data-ga="p6-poster-size" data-size="1920" data-testid="p6-poster-size-1920">1080×1920</button>
          <a id="p6-poster-download" class="bt-btn bt-btn-primary bt-btn-sm" download="bloomtopia-contest-${esc(code)}.png" data-testid="p6-poster-download">${t('下载高清 PNG')}</a>
          <a class="bt-btn bt-btn-sm" href="${esc(link)}" target="_blank" rel="noopener">${t('打开 H5 拉票页 ↗')}</a>
        </div>
        <canvas id="p6-poster-canvas" data-testid="p6-poster-canvas" style="width:100%;max-width:380px;display:block;margin:0 auto;border-radius:12px"></canvas>
        <div data-testid="p6-poster-status" style="font-size:12px;color:var(--bt-muted);margin-top:8px;text-align:center">${t('正在绘制海报…')}</div>
        <div style="margin-top:8px;text-align:center;font-size:12px;color:var(--bt-gold);word-break:break-all" data-testid="p6-poster-link">${esc(link)}</div>
      ` : `<div class="bt-skeleton" style="height:240px"></div>`}`;
    if (d) setTimeout(drawActivePosterLater, 0);
    return BT.modalShell(t('拉票海报'), body);
  };

  // ---------------- Tab 3 首发现证书 ----------------
  function certCardHtml(c) {
    const latin = (c.poster && c.poster.latinLine) || c.latinName || '';
    return `<div style="border-radius:14px;background:linear-gradient(155deg,#071f18,#0e3528);border:2px solid rgba(216,179,86,.85);padding:18px 16px;text-align:center;color:#f7f0dc">
      <div style="font-size:11px;letter-spacing:1.5px;color:#e6c778;font-weight:700">BLOOMTOPIA · ${t('金墨首发现证书')}</div>
      <div style="font-size:11px;font-style:italic;opacity:.85;margin-top:4px">${esc(latin)}</div>
      <div style="margin:8px 0">${flowerArtHtml(c.flowerKey, 110)}</div>
      <div style="font-size:22px;font-weight:900;font-family:var(--bt-serif)">${esc(c.displayName || c.flowerName || '')}</div>
      <div style="font-size:12px;color:#e6c778;margin-top:4px">${esc(c.dateText || '')} · 全服 No.1</div>
      <div style="display:inline-block;margin-top:10px;background:#a6262c;color:#fff;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:800;transform:rotate(-6deg)">全服 No.1</div>
    </div>`;
  }

  function certTabHtml() {
    const list = P.certs || [];
    return `<div class="bt-muted" style="font-size:12px;margin-bottom:12px">${t('全服首个培育出隐藏配方或发现花种一次性得 20 星辰 + 限定头像框「命名者」+ 2~12 字正式命名权（敏感词审核）。')} <b style="color:var(--bt-gold-bright)" data-testid="p6-cert-count">${t('共')} ${list.length} ${t('张')}</b></div>
      ${list.length ? list.map((c, idx) => `<div class="bt-card" style="margin-bottom:12px;padding:14px">
        ${certCardHtml(c)}
        <div class="bt-between" style="margin-top:10px;font-size:11px;color:var(--bt-muted);flex-wrap:wrap;gap:6px">
          <span data-testid="p6-cert-serial-${idx}">${esc(c.serialNo || '')}</span>
          <span data-testid="p6-cert-current-${idx}">${t('当前名')}：${esc(c.displayName || '')}</span>
        </div>
        <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
          <input id="p6-cert-input-${idx}" class="bt-input" style="flex:1;min-width:150px" maxlength="24" placeholder="${t('2~12 字正式花名')}" data-testid="p6-cert-input-${idx}" value="" />
          <button type="button" class="bt-btn bt-btn-primary bt-btn-sm" data-ga="p6-name-cert" data-id="${esc(c.id || '')}" data-idx="${idx}" data-testid="p6-cert-name-btn-${idx}">${t('命名盖章')}</button>
          <button type="button" class="bt-btn bt-btn-sm" data-ga="p6-open-cert-poster" data-idx="${idx}" data-testid="p6-cert-poster-btn-${idx}">${t('高清证书海报')}</button>
        </div>
      </div>`).join('') : `<div class="bt-muted" style="padding:24px;text-align:center">${t('还没有全服首发现证书。去探索隐藏配方，种出别人没见过的花吧！')}</div>`}`;
  }

  BT.actions['p6-name-cert'] = async function (el) {
    if (P.busy) return;
    const inp = document.getElementById('p6-cert-input-' + el.dataset.idx);
    const name = (inp && inp.value || '').trim();
    P.busy = true;
    try {
      const res = await BT.api('POST', `/mastery/certificates/${encodeURIComponent(el.dataset.id)}/name`, { customName: name });
      P.certs = await BT.api('GET', '/mastery/certificates').then((d) => (d && d.certificates) || []);
      setNotice(`${t('命名盖章成功！正式品种名为「')}${(res.certificate && res.certificate.displayName) || name}」`, true);
    } catch (e) { setNotice(e.message || '命名失败', false); }
    P.busy = false;
  };

  BT.actions['p6-open-cert-poster'] = function (el) {
    const c = P.certs[Number(el.dataset.idx || 0)];
    if (!c) return;
    P.poster = { kind: 'cert', data: c, tall: false };
    BT.openModal({ type: 'p6PosterStudio', sizeClass: 'bt-modal-lg' });
    setTimeout(drawActivePosterLater, 20);
  };

  // ---------------- 6 款分享卡海报工坊 ----------------
  BT.actions['p6-open-share-studio'] = function () {
    P.poster = { kind: 'share', gallery: null, galleryIdx: 0, tall: false };
    BT.openModal({ type: 'p6PosterStudio', sizeClass: 'bt-modal-lg' });
    BT.api('GET', '/mastery/share-cards').then((d) => {
      P.poster.gallery = (d && d.cards) || [];
      BT.renderModals();
      setTimeout(drawActivePosterLater, 20);
    }).catch((e) => say(e.message || '加载分享卡失败', true));
  };

  BT.modals.p6PosterStudio = function () {
    const st = P.poster;
    let picker = '';
    if (st.kind === 'share') {
      const g = st.gallery || [];
      picker = `<div class="bt-row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px">
        ${g.map((c, i) => `<button type="button" class="bt-btn bt-btn-sm ${st.galleryIdx === i ? 'bt-btn-primary' : ''}" data-ga="p6-poster-pick" data-idx="${i}" data-testid="p6-share-pick-${i}">${esc((c.title || '').slice(0, 8) || ('模板' + (i + 1)))}</button>`).join('')}
      </div>`;
    }
    return BT.modalShell(t('杂志级金墨海报工坊（高清 PNG 导出）'), `
      ${picker}
      <div class="bt-row" style="gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap">
        <button type="button" class="bt-btn bt-btn-sm ${!st.tall ? 'bt-btn-primary' : ''}" data-ga="p6-poster-size" data-size="1440" data-testid="p6-poster-size-1440">1080×1440</button>
        <button type="button" class="bt-btn bt-btn-sm ${st.tall ? 'bt-btn-primary' : ''}" data-ga="p6-poster-size" data-size="1920" data-testid="p6-poster-size-1920">1080×1920</button>
        <a id="p6-poster-download" class="bt-btn bt-btn-primary bt-btn-sm" download="bloomtopia-poster.png" data-testid="p6-poster-download">${t('下载高清 PNG')}</a>
      </div>
      <canvas id="p6-poster-canvas" data-testid="p6-poster-canvas" style="width:100%;max-width:380px;display:block;margin:0 auto;border-radius:12px;border:1px solid rgba(230,199,120,.4)"></canvas>
      <div data-testid="p6-poster-status" style="font-size:12px;color:var(--bt-muted);margin-top:8px;text-align:center">${t('正在绘制高清海报…')}</div>
    `);
  };

  BT.actions['p6-poster-pick'] = function (el) {
    P.poster.galleryIdx = Number(el.dataset.idx || 0);
    BT.renderModals();
    setTimeout(drawActivePosterLater, 20);
  };

  BT.actions['p6-poster-size'] = function (el) {
    P.poster.tall = el.dataset.size === '1920';
    BT.renderModals();
    setTimeout(drawActivePosterLater, 20);
  };

  function specForPoster() {
    const st = P.poster;
    if (st.kind === 'cert' && st.data) {
      const c = st.data;
      return {
        eyebrow: 'BLOOMTOPIA · 金墨首发现证书',
        title: c.displayName || c.flowerName || '首发现品种',
        subtitle: (c.poster && c.poster.latinLine) || c.latinName || '',
        flowerKey: c.flowerKey || 'moonbell',
        flowerKeys: [c.flowerKey || 'moonbell'],
        discovererLine: (c.poster && c.poster.discovererLine) || ('命名者 ' + (c.playerName || '')),
        dateLine: (c.poster && c.poster.dateLine) || ('发现日期 ' + (c.dateText || '')),
        sealText: '全服\nNo.1',
        lines: ['编号 ' + (c.serialNo || '')],
      };
    }
    if (st.kind === 'contestLink' && st.data && st.data.entry) {
      const e = st.data.entry;
      return {
        eyebrow: 'BLOOMTOPIA · 每周花艺大赛拉票令',
        title: e.title || '参赛作品',
        subtitle: (st.data.weekTheme && st.data.weekTheme.title) || '花艺之星',
        flowerKeys: e.flowerKeys || ['moonbell'],
        quote: e.note || '愿你也喜欢这一束月光',
        namesLine: '',
        discovererLine: (e.authorName || '') + ' 的署名作品',
        dateLine: '当前票数 ' + (e.votesCount || 0) + ' · 打开链接免登录投票',
        sealText: '为TA\n投票',
      };
    }
    if (st.kind === 'twin' && st.data) {
      const c = st.data.contract || st.data;
      return {
        eyebrow: 'BLOOMTOPIA · 双生花契约书',
        title: '「' + (c.title || '并肩看雪') + '」',
        subtitle: 'TWIN BLOOM VOW · 双生花合种纪念',
        flowerKeys: [c.flowerKey || 'moonbell'],
        namesLine: c.nameplateText || ((c.inviterName || '') + ' & ' + (c.partnerName || '')),
        quote: c.vowLine || '每天来浇一次水，把想念养成一株双生花',
        lines: ['共同照料 ' + (c.careDays || 0) + '/' + (c.requiredDays || 5) + ' 天'],
        sealText: '双生\n之约',
        sealColor: '#a82838',
      };
    }
    const g = st.gallery || [];
    const item = g[st.galleryIdx] || {};
    return {
      eyebrow: 'BLOOMTOPIA · 花屿分享卡',
      title: item.title || '花屿手札',
      subtitle: item.subtitle || item.latinLine || '',
      flowerKeys: item.flowerKeys || [item.flowerKey || 'moonbell'],
      quote: item.quote || item.bouquetTitle || item.vowLine || '',
      namesLine: item.namesLine || '',
      lines: (item.lines || []).concat(item.discovererLine ? [item.discovererLine] : []),
      discovererLine: item.signLine || item.dateLine || '',
      dateLine: '',
      sealText: (item.sealText || '花屿').replace(/\n/g, '').slice(0, 4),
    };
  }

  function drawActivePosterLater() {
    const canvas = document.getElementById('p6-poster-canvas');
    if (!canvas) return;
    const tall = !!P.poster.tall;
    const w = 1080, h = tall ? 1920 : 1440;
    drawPoster(canvas, specForPoster(), w, h);
    canvas.style.aspectRatio = `${w} / ${h}`;
    canvas.style.maxWidth = tall ? '310px' : '380px';
    try {
      const url = canvas.toDataURL('image/png');
      const link = document.getElementById('p6-poster-download');
      if (link) link.href = url;
      const status = canvas.parentElement && canvas.parentElement.querySelector('[data-testid="p6-poster-status"]');
      if (status) status.textContent = `已生成 ${w}×${h} 高清墨绿金线 PNG（约 ${Math.round(url.length * 0.75 / 1024)} KB），点击「下载高清 PNG」保存`;
    } catch (e) { /* ignore */ }
  }

  // ---------------- Tab 4 双生花契约 ----------------
  function twinTabHtml() {
    const friends = P.friends || [];
    const list = P.twins || [];
    return `<div class="bt-card bt-card-pad" style="margin-bottom:14px">
        <div style="font-weight:800;font-size:16px;color:var(--bt-gold-bright)">🌸 ${t('发起双生花合种契约')}</div>
        <div class="bt-muted" style="font-size:12px;margin:6px 0 10px">${t('好友接受后每天各浇一次水，累计 5 个共同照料日即可共同催开：双方花园各得一株刻两人昵称铭牌的双生花、永久纪念牌与契约书链接')}</div>
        ${friends.length ? `<div class="bt-row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">
          ${friends.map((f) => `<button type="button" class="bt-btn bt-btn-sm ${P.twinFriendCode === (f.friendCode || '') ? 'bt-btn-primary' : ''}" data-ga="p6-pick-twin-friend" data-code="${esc(f.friendCode || '')}" data-testid="p6-twin-friend-${esc(f.friendCode || '')}">${esc(f.nickname || f.friendCode || '')}</button>`).join('')}
        </div>` : ''}
        <input id="p6-twin-fcode" class="bt-input" style="margin-bottom:8px" placeholder="${t('好友邀请码（或直接点上方好友）')}" data-testid="p6-twin-fcode" value="${esc(P.twinFriendCode || '')}" />
        <input id="p6-twin-title" class="bt-input" style="margin-bottom:10px" maxlength="12" placeholder="${t('纪念名字（默认：并肩看雪）')}" data-testid="p6-twin-title" value="并肩看雪" />
        <button type="button" class="bt-btn bt-btn-primary" style="width:100%" data-ga="p6-create-twin" data-testid="p6-twin-create">${t('发出双生花合种邀请')}</button>
      </div>

      ${list.length ? list.map((c) => {
        const code = c.code || '';
        return `<div class="bt-card bt-card-pad" style="margin-bottom:10px" data-testid="p6-twin-card-${esc(code)}">
          <div class="bt-between" style="flex-wrap:wrap;gap:8px">
            <div style="font-weight:800;font-size:15px">「${esc(c.title || '并肩看雪')}」 · ${esc(c.flowerName || '')}</div>
            <span class="bt-badge bt-badge-gold" data-testid="p6-twin-status-${esc(code)}">${esc(c.statusLabel || c.status || '')}</span>
          </div>
          <div style="font-size:13px;margin-top:6px" data-testid="p6-twin-care-${esc(code)}">${t('共同照料')} ${c.careDays || 0}/${c.requiredDays || 5} ${t('天')} · ${t('我今日')}${c.myWateredToday ? t('已浇') : t('未浇')} · ${t('对方')}${c.partnerWateredToday ? t('已浇') : t('未浇')}</div>
          ${c.nameplateText ? `<div style="font-size:12px;color:#f5b8c8;margin-top:4px">${t('花茎铭牌')}：${esc(c.nameplateText)}</div>` : ''}
          <div class="bt-row" style="gap:8px;flex-wrap:wrap;margin-top:10px">
            ${c.status === 'PENDING' && !c.isInviter ? `<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="p6-twin-action" data-act="accept" data-code="${esc(code)}" data-testid="p6-twin-accept-${esc(code)}">${t('接受契约')}</button>` : ''}
            ${c.status === 'ACTIVE' ? `<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="p6-twin-action" data-act="water" data-code="${esc(code)}" data-testid="p6-twin-water-${esc(code)}">${t('浇水照料')}</button>` : ''}
            ${c.canBloom ? `<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="p6-twin-action" data-act="bloom" data-code="${esc(code)}" data-testid="p6-twin-bloom-${esc(code)}">${t('共同催开双生花')}</button>` : ''}
            <button type="button" class="bt-btn bt-btn-sm" data-ga="p6-twin-poster" data-code="${esc(code)}" data-testid="p6-twin-poster-${esc(code)}">${t('契约书海报')}</button>
          </div>
        </div>`;
      }).join('') : `<div class="bt-muted" style="padding:14px 0">${t('还没有双生花契约，向好友发出第一份邀请吧！')}</div>`}`;
  }

  BT.actions['p6-pick-twin-friend'] = function (el) {
    P.twinFriendCode = el.dataset.code || '';
    BT.renderModals();
  };

  BT.actions['p6-create-twin'] = async function () {
    if (P.busy) return;
    const fc = ((document.getElementById('p6-twin-fcode') || {}).value || P.twinFriendCode || '').trim();
    const title = ((document.getElementById('p6-twin-title') || {}).value || '并肩看雪').trim() || '并肩看雪';
    P.twinFriendCode = fc;
    P.busy = true;
    try {
      const res = await BT.api('POST', '/twin/contracts', { friendCode: fc, title });
      const d = await BT.api('GET', '/twin/contracts');
      P.twins = d.contracts || [];
      setNotice(res.message || t('契约已发出'), true);
    } catch (e) { setNotice(e.message || '发起失败', false); }
    P.busy = false;
  };

  BT.actions['p6-twin-action'] = async function (el) {
    if (P.busy) return;
    P.busy = true;
    try {
      const res = await BT.api('POST', `/twin/contracts/${encodeURIComponent(el.dataset.code)}/${el.dataset.act}`, {});
      const d = await BT.api('GET', '/twin/contracts');
      P.twins = d.contracts || [];
      setNotice(res.message || t('操作成功'), true);
    } catch (e) { setNotice(e.message || '操作失败', false); }
    P.busy = false;
  };

  BT.actions['p6-twin-poster'] = function (el) {
    const found = (P.twins || []).find((x) => x.code === el.dataset.code);
    P.poster = { kind: 'twin', data: { contract: found || { code: el.dataset.code } }, tall: true, linkOverride: found && found.link };
    BT.openModal({ type: 'p6TwinPosterView', code: el.dataset.code, sizeClass: 'bt-modal-lg' });
    publicFetch('GET', '/twin/public/' + encodeURIComponent(el.dataset.code)).then((pub) => {
      P.poster.data = pub;
      P.poster.linkOverride = pub.ctaLink || pub.link || (found && found.link);
      BT.renderModals();
      setTimeout(drawActivePosterLater, 20);
    }).catch(() => {});
  };

  BT.modals.p6TwinPosterView = function (m) {
    const code = m.code;
    const d = P.poster.data && (P.poster.data.contract || P.poster.data);
    const link = P.poster.linkOverride || `${location.origin}/?twin=${encodeURIComponent(code)}`;
    return BT.modalShell(t('双生花契约书海报'), `
      <canvas id="p6-poster-canvas" data-testid="p6-poster-canvas" style="width:100%;max-width:310px;display:block;margin:0 auto;border-radius:12px;border:1px solid rgba(245,184,200,.5)"></canvas>
      <div data-testid="p6-poster-status" style="font-size:12px;color:var(--bt-muted);margin-top:8px;text-align:center">${t('正在绘制契约书海报…')}</div>
      <div class="bt-row" style="gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap">
        <button type="button" class="bt-btn bt-btn-sm ${P.poster.tall ? 'bt-btn-primary' : ''}" data-ga="p6-poster-size-twin" data-size="1920" data-testid="p6-poster-size-1920">1080×1920</button>
        <button type="button" class="bt-btn bt-btn-sm ${!P.poster.tall ? 'bt-btn-primary' : ''}" data-ga="p6-poster-size-twin" data-size="1440" data-testid="p6-poster-size-1440">1080×1440</button>
        <a id="p6-poster-download" class="bt-btn bt-btn-primary bt-btn-sm" download="bloomtopia-twin-${esc(code)}.png" data-testid="p6-poster-download">${t('下载 PNG')}</a>
        <a class="bt-btn bt-btn-sm" href="${esc(link)}" target="_blank" rel="noopener">${t('公开契约链接 ↗')}</a>
      </div>
      <div style="margin-top:8px;font-size:12px;color:var(--bt-gold);text-align:center;word-break:break-all" data-testid="p6-twin-link">${esc(link)}</div>
      ${d ? `<div style="text-align:center;margin-top:6px;font-size:13px" data-testid="p6-twin-poster-names">${esc(d.nameplateText || (d.inviterName || '') + ' & ' + (d.partnerName || ''))}</div>` : ''}
    `);
  };

  BT.actions['p6-poster-size-twin'] = function (el) {
    P.poster.tall = el.dataset.size === '1920';
    BT.renderModals();
    setTimeout(drawActivePosterLater, 20);
  };

  // 确保打开 twin 弹窗时已发起绘制
  const origTwinPosterModal = BT.modals.p6TwinPosterView;
  BT.modals.p6TwinPosterView = function (m) {
    const html = origTwinPosterModal(m);
    setTimeout(drawActivePosterLater, 20);
    return html;
  };

  // ==========================================================================
  // 站外公开 H5 拉票投票页（?contest=CODE / /contest/CODE）
  // ==========================================================================
  function getQueryParam(name) {
    try { return new URLSearchParams(window.location.search).get(name); } catch (e) { return null; }
  }

  function contestH5Html() {
    const H = P.h5Contest;
    if (H.loading && !H.detail) {
      return `<div class="p6-h5-card" style="text-align:center;padding:48px 20px"><div style="font-size:40px">💐</div><p>${t('正在打开这束花...')}</p></div>`;
    }
    if (H.error) {
      return `<div class="p6-h5-card" style="text-align:center;padding:40px 20px"><div style="font-size:40px">🥀</div><p style="font-size:16px">${esc(H.error)}</p><button type="button" class="bt-btn" data-ga="p6-h5-close">${t('返回花园')}</button></div>`;
    }
    const d = H.detail;
    if (!d || !d.entry) return '';
    const e = d.entry;
    const th = d.weekTheme || {};
    return `<div class="p6-h5-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <span style="font-size:12px;color:#e6c778;font-weight:700">${esc(e.trackName || t('花艺大赛'))} · ${esc(th.title || '')}</span>
        <button type="button" class="bt-btn bt-btn-xs" data-ga="p6-h5-close" data-testid="p6-h5-close" style="padding:4px 10px">${t('去种花')}</button>
      </div>
      <h1 data-testid="p6-h5-title" style="font-family:var(--bt-serif);font-size:26px;font-weight:900;color:#f7f0dc;margin:4px 0 6px">${esc(e.title || '')}</h1>
      <div style="font-size:13px;color:rgba(247,240,220,.78)">${t('作者')}：<b>${esc(e.authorName || '')}</b> · ${esc(e.categoryName || t('花艺之星'))} ${t('赛道 #')}${e.rankInTrack || 0}</div>
      <div style="margin:16px 0;padding:12px 6px;border-radius:16px;background:radial-gradient(circle,rgba(230,199,120,.14),transparent 75%)">
        ${bouquetRowHtml(e.flowerKeys)}
      </div>
      <div style="font-size:12px;color:rgba(247,240,220,.8);text-align:center">${esc(e.recipeText || '')}</div>
      ${e.note ? `<div style="font-size:14px;font-style:italic;text-align:center;color:#e6c778;margin:12px 0">“${esc(e.note)}”</div>` : ''}
      <div data-testid="p6-h5-votes" style="text-align:center;font-size:20px;font-weight:900;color:#e6c778;margin:10px 0">${t('已收到')} ${e.votesCount || 0} ${t('票')} · ${t('已被复刻')} ${e.remixCount || 0}</div>

      ${H.notice ? `<div data-testid="p6-h5-notice" style="margin:10px 0;padding:10px 12px;border-radius:10px;background:rgba(110,200,150,.16);border:1px solid rgba(140,220,170,.35);font-size:13px;color:#a8f0c8">${esc(H.notice)}</div>` : ''}
      ${H.thanksMsg ? `<div data-testid="p6-h5-thanks-msg" style="margin:10px 0;padding:10px 12px;border-radius:10px;background:rgba(230,199,120,.16);font-size:13px;color:#f7d98c">${esc(H.thanksMsg)}</div>` : ''}

      ${!H.voted ? `
        <label style="display:block;font-size:12px;color:rgba(247,240,220,.75);margin:10px 0 5px">${t('给作者留一句赞叹（选填，40 字内）')}</label>
        <input id="p6-h5-praise-input" class="bt-input" maxlength="40" placeholder="${t('例如：这束月色配色太温柔了！')}" data-testid="p6-h5-praise-input" value="${esc(H.praise || '')}" />
        <button type="button" class="bt-btn bt-btn-primary" style="width:100%;padding:13px;font-size:16px;font-weight:900;margin-top:12px" data-ga="p6-h5-vote" data-testid="p6-h5-vote-btn" ${H.busy || !d.open ? 'disabled' : ''}>${d.open ? t('❤️ 为这束花投票（免登录）') : t('本周投票已结束')}</button>
      ` : `
        <button type="button" class="bt-btn bt-btn-primary" style="width:100%;padding:12px;font-size:15px;font-weight:900;margin-top:12px" data-ga="p6-h5-thanks" data-testid="p6-h5-thanks-btn">${t('🌸 给TA回赠一朵小花（进花园领取）')}</button>
      `}

      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
        <button type="button" class="bt-btn" style="flex:1;font-size:13px" data-ga="p6-h5-remix" data-testid="p6-h5-remix-btn">${t('一键复刻这束花（消耗花材）')}</button>
        <a class="bt-btn" style="flex:1;font-size:13px;text-align:center;text-decoration:none" href="${esc(e.link || ('/?contest=' + encodeURIComponent(H.code)))}" target="_blank" rel="noopener">${t('复制/打开拉票链接 ↗')}</a>
      </div>
      ${(d.praises || []).length ? `<div style="margin-top:16px"><div style="font-size:12px;color:#e6c778;font-weight:700;margin-bottom:6px">💬 ${t('花友赞叹')}</div>${d.praises.slice(0, 8).map((p) => `<div style="font-size:12px;padding:7px 10px;background:rgba(255,255,255,.05);border-radius:8px;margin-bottom:5px;color:#f7f0dc">「${esc(p.text || '')}」</div>`).join('')}</div>` : ''}
      <div style="font-size:11px;color:rgba(247,240,220,.55);margin-top:14px;text-align:center">${esc(d.rules || '')}</div>
    </div>`;
  }

  function mountContestOverlay(code) {
    if (!code) return;
    code = String(code).trim().toUpperCase();
    P.h5Contest = { code, detail: null, loading: true, error: '', notice: '', voted: false, thanksMsg: '', busy: false, praise: '' };
    let ov = document.getElementById('p6-contest-h5-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'p6-contest-h5-overlay';
      ov.className = 'p6-h5-overlay';
      document.body.appendChild(ov);
    }
    ov.setAttribute('data-testid', 'p6-contest-h5');
    rerenderContestH5();
    publicFetch('GET', '/contest/public/' + encodeURIComponent(code)).then((d) => {
      P.h5Contest.detail = d;
      P.h5Contest.loading = false;
      rerenderContestH5();
    }).catch((e) => {
      P.h5Contest.error = e.message || t('拉票卡加载失败');
      P.h5Contest.loading = false;
      rerenderContestH5();
    });
  }

  function rerenderContestH5() {
    const ov = document.getElementById('p6-contest-h5-overlay');
    if (!ov) return;
    ov.innerHTML = `<div class="p6-h5-inner">${contestH5Html()}</div>`;
  }

  BT.actions['p6-h5-close'] = function () {
    const ov = document.getElementById('p6-contest-h5-overlay');
    if (ov) ov.remove();
    const tov = document.getElementById('p6-twin-h5-overlay');
    if (tov) tov.remove();
    P.h5Contest.code = null;
    P.h5Twin.code = null;
    try { history.replaceState(null, '', '/'); } catch (e) { /* ignore */ }
  };

  BT.actions['p6-h5-vote'] = async function () {
    const H = P.h5Contest;
    if (H.busy || !H.code) return;
    const inp = document.getElementById('p6-h5-praise-input');
    const praise = ((inp && inp.value) || H.praise || '').trim();
    H.busy = true;
    try {
      const res = await publicFetch('POST', `/contest/public/${encodeURIComponent(H.code)}/vote`, { praise: praise || undefined, deviceKey: deviceKey() });
      H.voted = true;
      H.notice = res.message || t('投票成功！感谢你送出的喜欢');
      const fresh = await publicFetch('GET', `/contest/public/${encodeURIComponent(H.code)}`);
      H.detail = fresh;
    } catch (e) {
      H.notice = e.message || t('投票失败');
      H.voted = /投过票/.test(String(e.message || ''));
    }
    H.busy = false;
    rerenderContestH5();
  };

  BT.actions['p6-h5-thanks'] = async function () {
    const H = P.h5Contest;
    if (H.busy || !H.code) return;
    H.busy = true;
    try {
      // 若当前浏览器已登录花园（含游客号），先同步一张玩家投票凭证（幂等），再领投票回礼花
      try { await BT.api('POST', `/contest/entries/${encodeURIComponent(H.code)}/vote`, {}); } catch (e) { /* 非登录态忽略 */ }
      const res = await BT.api('POST', '/contest/vote-thanks/claim', { entryId: (H.detail && H.detail.entry && H.detail.entry.id) || H.code });
      H.thanksMsg = '🌸 ' + (res.message || t('小花已领进花库'));
    } catch (e) {
      H.thanksMsg = e.message || t('请先进入花园登录后再领取这朵小花');
    }
    H.busy = false;
    rerenderContestH5();
  };

  BT.actions['p6-h5-remix'] = async function () {
    const H = P.h5Contest;
    if (H.busy || !H.code) return;
    H.busy = true;
    try {
      const eid = (H.detail && H.detail.entry && H.detail.entry.id) || H.code;
      const res = await BT.api('POST', `/contest/entries/${encodeURIComponent(eid)}/remix`, {});
      H.notice = '🌿 ' + (res.message || t('复刻成功！作品已放进你的花艺坊作品库'));
      const fresh = await publicFetch('GET', `/contest/public/${encodeURIComponent(H.code)}`);
      H.detail = fresh;
    } catch (e) {
      H.notice = e.message || t('复刻需进入花园并准备配方花材');
    }
    H.busy = false;
    rerenderContestH5();
  };

  // 在投票弹窗里挂链接打开/分享提示：hub 内点「拉票海报」上方按钮即可新窗口打开 H5

  // ==========================================================================
  // 公开双生契约 H5 页（?twin=CODE / /twin/CODE）
  // ==========================================================================
  function mountTwinOverlay(code) {
    if (!code) return;
    code = String(code).trim().toUpperCase();
    P.h5Twin = { code, data: null, loading: true, error: '' };
    let ov = document.getElementById('p6-twin-h5-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'p6-twin-h5-overlay';
      ov.className = 'p6-h5-overlay';
      document.body.appendChild(ov);
    }
    ov.setAttribute('data-testid', 'p6-twin-h5');
    renderTwinH5();
    publicFetch('GET', '/twin/public/' + encodeURIComponent(code)).then((d) => {
      P.h5Twin.data = d;
      P.h5Twin.loading = false;
      renderTwinH5();
    }).catch((e) => {
      P.h5Twin.error = e.message || t('契约加载失败');
      P.h5Twin.loading = false;
      renderTwinH5();
    });
  }

  function renderTwinH5() {
    const ov = document.getElementById('p6-twin-h5-overlay');
    if (!ov) return;
    const T = P.h5Twin;
    let inner;
    if (T.loading) inner = `<div class="p6-h5-card" style="text-align:center;padding:40px"><div style="font-size:40px">🌸</div><p>${t('正在展开双生契约书...')}</p></div>`;
    else if (T.error) inner = `<div class="p6-h5-card" style="text-align:center;padding:40px"><p>${esc(T.error)}</p><button type="button" class="bt-btn" data-ga="p6-h5-close">${t('返回花园')}</button></div>`;
    else {
      const c = (T.data && T.data.contract) || {};
      inner = `<div class="p6-h5-card" style="border:2px solid rgba(245,184,200,.7)">
        <div style="font-size:12px;color:#f5b8c8;letter-spacing:2px;text-align:center">BLOOMTOPIA · ${t('双生花契约书')}</div>
        <h1 data-testid="p6-twin-h5-title" style="font-family:var(--bt-serif);font-size:26px;text-align:center;color:#f7f0dc;margin:10px 0">「${esc(c.title || '并肩看雪')}」</h1>
        <div style="margin:10px 0">${bouquetRowHtml([c.flowerKey || 'moonbell', c.flowerKey || 'moonbell'])}</div>
        <div data-testid="p6-twin-h5-names" style="text-align:center;font-size:20px;font-weight:900;color:#f8d4dc;margin:12px 0">${esc(c.nameplateText || ((c.inviterName || '') + ' & ' + (c.partnerName || '')))}</div>
        <div style="text-align:center;font-size:13px;color:rgba(247,240,220,.85)">${t('花种')}：${esc(c.flowerName || '')} · ${t('状态')}：${esc(c.statusLabel || c.status || '')} · ${t('共同照料')} ${c.careDays || 0}/${c.requiredDays || 5} ${t('天')}</div>
        <div style="text-align:center;font-size:13px;color:#e6c778;margin:14px 0;font-style:italic">${esc(c.vowLine || t('每天来浇一次水，把想念养成一株双生花'))}</div>
        <button type="button" class="bt-btn bt-btn-primary" style="width:100%;padding:12px;font-weight:800;margin-top:10px" data-ga="p6-h5-close">${t('进入花园种一株双生花')}</button>
      </div>`;
    }
    ov.innerHTML = `<div class="p6-h5-inner">${inner}</div>`;
  }

  // ==========================================================================
  // 样式与启动挂载
  // ==========================================================================
  function injectStyle() {
    if (document.getElementById('p6-wp13-style')) return;
    const st = document.createElement('style');
    st.id = 'p6-wp13-style';
    st.textContent = `
      .p6-h5-overlay { position: fixed; inset: 0; z-index: 9999; overflow-y: auto; background: radial-gradient(circle at 50% 15%, #154433 0%, #081f17 60%, #05150f 100%); padding: 20px 14px 48px; box-sizing: border-box; }
      .p6-h5-inner { max-width: 560px; margin: 0 auto; }
      .p6-h5-card { background: linear-gradient(160deg, rgba(15,52,39,.96), rgba(8,28,21,.97)); border: 1px solid rgba(230,199,120,.45); border-radius: 22px; padding: 22px 20px; color: #f7f0dc; box-shadow: 0 24px 60px rgba(0,0,0,.45); }
    `;
    document.head.appendChild(st);
  }

  function bootMount() {
    injectStyle();
    // 支持 /contest/CODE 与 /twin/CODE 直接路径（若用户未经过 404.html 直接进入）
    const pathMatchC = (location.pathname || '').match(/\/contest\/([^/?#]+)/i);
    const pathMatchT = (location.pathname || '').match(/\/twin\/([^/?#]+)/i);
    const cParam = getQueryParam('contest') || (pathMatchC ? decodeURIComponent(pathMatchC[1]) : null);
    const tParam = getQueryParam('twin') || (pathMatchT ? decodeURIComponent(pathMatchT[1]) : null);
    if (cParam) {
      setTimeout(() => mountContestOverlay(cParam), 80);
    }
    if (tParam) {
      setTimeout(() => mountTwinOverlay(tParam), 80);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootMount);
  else bootMount();
})();
