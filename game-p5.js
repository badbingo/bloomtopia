/* P2 WP12 增长第一包（11.2 A 站外花信 H5 花束明信片 + Deep Link 免输码路径 + 11.1 七日花园搭子任务）
 * 包装 BT.pages / BT.modals / BT.actions，不改原页面内部状态机。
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

  BT._p5 = BT._p5 || {
    letters: {},
    myLetters: null,
    inviteInfo: null,
    busy: false,
    letterBusy: false,
    notice: '',
    detailNotice: '',
    compose: { picked: {}, message: '', verseKey: '', sealTheme: 'forest', created: null, notice: '' },
    h5: { code: null, letter: null, notice: '', busy: false, loading: false, error: '' },
  };
  const P = BT._p5;

  const SEAL_COLORS = {
    forest: '#23714d',
    crimson: '#b83b4b',
    moon: '#6c86b0',
    amber: '#c58a2b',
    aurora: '#3d6bb3',
  };

  const FALLBACK_VERSES = [
    { key: 'bloom_morning', label: '晨光剪枝', text: '今天花园里的花开得正好，剪下最盛的一枝寄给你。' },
    { key: 'quiet_thought', label: '晚风分香', text: '晚风吹过花架的时候，忽然很想把这份清香分你一半。' },
    { key: 'cross_mountains', label: '山海春信', text: '愿这束花替我穿过山海，落在你窗台上的一小片春光里。' },
    { key: 'little_luck', label: '签收好运', text: '把今日份的好运气包进花瓣里，记得签收这份小小的快乐。' },
  ];
  const FALLBACK_SEALS = [
    { key: 'forest', label: '墨绿金线火漆' },
    { key: 'crimson', label: '绯红玫瑰火漆' },
    { key: 'moon', label: '月白银叶火漆' },
    { key: 'amber', label: '琥珀暖阳火漆' },
    { key: 'aurora', label: '极光星蓝火漆' },
  ];

  function sealColor(theme) { return SEAL_COLORS[theme] || SEAL_COLORS.forest; }

  function refreshGameUi(renderModalToo) {
    if (typeof renderContent === 'function') {
      try { renderContent(); } catch (e) { BT.renderAll(); }
    } else {
      BT.renderAll();
    }
    if (renderModalToo) BT.renderModals();
  }

  function rerenderH5() {
    if (!P.h5.code) return;
    const ov = document.getElementById('p5-letter-h5-overlay');
    if (ov) ov.innerHTML = h5PageHtml();
  }

  function flowerItemArt(item) {
    let svg = '';
    try {
      svg = typeof window.flowerSvg === 'function' || typeof flowerSvg === 'function'
        ? (window.flowerSvg ? window.flowerSvg : flowerSvg)(item.flowerKey, { grade: item.grade, rarity: item.rarity, size: 110 })
        : '';
    } catch (e) { svg = ''; }
    if (svg) return `<div style="width:96px;height:96px;margin:0 auto">${svg}</div>`;
    return `<div style="width:84px;height:84px;margin:0 auto;border-radius:50%;background:radial-gradient(circle,rgba(240,210,140,.28),transparent 70%);display:flex;align-items:center;justify-content:center;font-size:34px">🌸</div>`;
  }

  /** 共用花信明信片卡片：H5 站外页与游戏内详情弹窗共用 */
  function letterCardHtml(letter, opts) {
    opts = opts || {};
    if (!letter) return `<div class="card">${esc(t('花信加载中…'))}</div>`;
    const items = Array.isArray(letter.items) ? letter.items : [];
    const noticeText = opts.notice || '';
    const isH5 = !!opts.h5;
    const statusLabel = letter.status === 'CLAIMED'
      ? t('已由 {0} 收下', [letter.claimer && letter.claimer.nickname ? letter.claimer.nickname : t('花友')])
      : (letter.status === 'EXPIRED' ? t('花信已过期') : t('等待有缘人签收'));

    const bouquetHtml = items.map((it) => `
      <div style="flex:1 1 130px;min-width:120px;max-width:180px;text-align:center;padding:12px 8px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(230,198,120,.2)">
        ${flowerItemArt(it)}
        <div style="margin-top:6px;font-weight:800;font-size:13px;color:#f5ecd7">${esc(t(it.flowerName || it.flowerKey))}</div>
        <div style="margin-top:4px;display:flex;gap:4px;justify-content:center;flex-wrap:wrap">
          ${BT.rarityBadge ? BT.rarityBadge(it.rarity) : ''}
          <span style="font-size:11px;color:#cbb98a">×${Number(it.quantity || 1)}</span>
        </div>
      </div>`).join('');

    let actionHtml = '';
    if (letter.canClaim && !letter.isMine) {
      actionHtml += `<button type="button" class="bt-btn bt-btn-primary" style="padding:13px 26px;font-weight:900;font-size:15px;border-radius:999px" data-ga="p5-letter-claim" data-code="${esc(letter.code)}" data-testid="${isH5 ? 'p5-h5-claim' : 'p5-letter-claim'}">${isH5 ? t('收下这束花') : t('收下这束花')}</button>`;
    }
    if (letter.claimedByMe) {
      if (letter.sealReplied) {
        actionHtml += `<span style="color:#9be0b8;font-weight:800" data-testid="p5-letter-replied">✓ ${esc(t('已盖火漆印回信'))}</span>`;
      } else {
        actionHtml += `<button type="button" class="bt-btn bt-btn-primary" data-ga="p5-letter-seal" data-code="${esc(letter.code)}" data-testid="${isH5 ? 'p5-h5-seal' : 'p5-letter-seal'}">💌 ${esc(t('盖火漆印回信'))}</button>`;
      }
      if (letter.isPlanted) {
        actionHtml += `<button type="button" class="bt-btn" style="background:rgba(46,160,100,.25);border:1px solid rgba(140,230,180,.5);color:#dffbe9" data-ga="p5-letter-go-garden" data-testid="p5-letter-go-garden">🌱 ${esc(t('去我的花园看这朵花'))}</button>`;
      } else {
        actionHtml += `<button type="button" class="bt-btn bt-btn-primary" data-ga="p5-letter-plant" data-code="${esc(letter.code)}" data-testid="${isH5 ? 'p5-h5-plant' : 'p5-letter-plant'}">🌱 ${esc(t('把花种进我的花园'))}</button>`;
      }
    }
    if (letter.isMine && !letter.claimedByMe) {
      actionHtml += `<div style="font-size:12px;color:#e8d7a8">${esc(t('这是你寄出的花信，把链接发给朋友吧'))}</div>`;
    }
    if (!actionHtml) {
      actionHtml += `<div style="font-size:12px;color:#cbb98a">${esc(statusLabel)}</div>`;
    }

    return `
      <div style="position:relative;max-width:680px;margin:0 auto;padding:24px 20px 20px;border-radius:22px;background:linear-gradient(165deg,#0e3327 0%,#092219 70%);border:2px solid rgba(228,196,116,.55);box-shadow:0 20px 50px rgba(0,0,0,.4)" data-testid="p5-letter-card">
        <div style="position:absolute;top:-20px;right:24px;width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.32),transparent 40%),${sealColor(letter.sealTheme)};border:3px solid rgba(255,255,255,.18);box-shadow:0 6px 18px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;color:#fff3d6" title="${esc(t(letter.sealLabel || ''))}">花</div>
        <div style="font-size:12px;letter-spacing:2px;color:#c9b27c;font-weight:700">BLOOMTOPIA · ${esc(t('花信明信片'))}</div>
        <h2 style="margin:8px 0 10px;color:#fff4dc;font-size:${isH5 ? '26px' : '21px'}" data-testid="p5-letter-sender">${esc(t('来自 {0} 的花信', [letter.sender && letter.sender.nickname ? letter.sender.nickname : t('一位花友')]))}</h2>
        <blockquote style="margin:0 0 16px;padding:12px 16px;border-left:3px solid ${sealColor(letter.sealTheme)};background:rgba(0,0,0,.2);border-radius:0 12px 12px 0;color:#f7eed8;font-size:16px;line-height:1.65;font-style:italic" data-testid="p5-letter-message-view">「${esc(t(letter.message || ''))}」</blockquote>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-bottom:16px">${bouquetHtml}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#bfb089;margin-bottom:14px;flex-wrap:wrap;gap:6px">
          <span>${esc(t(letter.sealLabel || ''))} · ${esc(t('共 {0} 枝', [letter.totalQuantity || 0]))}</span>
          <span>${esc(statusLabel)}</span>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;align-items:center">${actionHtml}</div>
        ${noticeText ? `<div style="margin-top:14px;text-align:center;color:#a9f0c6;font-weight:700;font-size:13px" data-testid="p5-letter-notice">${esc(t(noticeText))}</div>` : (isH5 ? `<div style="margin-top:14px;text-align:center;min-height:18px;color:#a9f0c6;font-weight:700;font-size:13px" data-testid="p5-letter-notice"></div>` : '')}
      </div>`;
  }

  function h5PageHtml() {
    const h = P.h5;
    let inner = '';
    if (h.loading && !h.letter) {
      inner = `<div style="text-align:center;padding:80px 20px;color:#e8d7a8"><div style="font-size:40px;margin-bottom:12px">💌</div><div>${esc(t('正在拆开你的花信…'))}</div></div>`;
    } else if (h.error && !h.letter) {
      inner = `<div style="max-width:520px;margin:40px auto;text-align:center;color:#f7d5d5;background:rgba(180,40,50,.16);padding:24px;border-radius:16px">${esc(t(h.error))}<div style="margin-top:18px"><button type="button" class="bt-btn" data-ga="p5-close-letter-h5">${esc(t('进入 Bloomtopia 花园'))}</button></div></div>`;
    } else if (h.letter) {
      const album = P.myLetters && P.myLetters.album ? Number(P.myLetters.album.unlockedSpeciesCount || 0) : null;
      inner = `
        ${letterCardHtml(h.letter, { h5: true, notice: h.notice })}
        <div style="max-width:680px;margin:16px auto 0;padding:18px 20px;border-radius:18px;background:rgba(8,32,24,.85);border:1px solid rgba(228,196,116,.3);text-align:center">
          <div style="color:#f5ecd7;font-size:14px;font-weight:800;margin-bottom:6px">🌿 ${esc(t('没有 App 也能在网页种下这束花'))}</div>
          <div style="color:#c9bfa4;font-size:12px;line-height:1.7;margin-bottom:12px">
            ${esc(t('收下花束即可在网页里扦插进自己的花园，赠花人的署名卡会一直留在花盆旁；好友还会自动与你结成 7 日花园搭子。'))}
            ${album !== null ? `<strong style="color:#9be0b8;display:block;margin-top:6px" data-testid="p5-h5-album-count">${esc(t('花缘花图已点亮 {0} 种', [album]))}</strong>` : ''}
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">
            ${h.letter.code ? `<a href="bloomtopia://letter/${encodeURIComponent(h.letter.code)}" class="bt-btn" style="text-decoration:none;background:rgba(255,255,255,.08);color:#f5ecd7" data-testid="p5-h5-open-app">📱 ${esc(t('在 Bloomtopia App 打开'))}</a>` : ''}
            <button type="button" class="bt-btn" style="background:rgba(255,255,255,.08);color:#f5ecd7" data-ga="p5-close-letter-h5" data-testid="p5-h5-enter-garden">${esc(t('逛逛我的网页花园'))}</button>
          </div>
        </div>`;
    }
    return `
      <div style="min-height:100%;padding:28px 14px 40px;background:radial-gradient(circle at 50% 0%,rgba(46,120,82,.42),transparent 55%),linear-gradient(180deg,#071e17,#04140f);box-sizing:border-box">
        ${inner}
      </div>`;
  }

  async function loadH5Letter(code, quiet) {
    const h = P.h5;
    h.code = code;
    if (!quiet) { h.loading = true; rerenderH5(); }
    try {
      const pub = await BT.api('GET', '/letters/public/' + encodeURIComponent(code));
      let view = pub.letter;
      try {
        if (window.apiAdapter && apiAdapter.token) {
          const mine = await BT.api('GET', '/letters/' + encodeURIComponent(code));
          if (mine && mine.letter) view = mine.letter;
        }
      } catch (e) { /* 公开视图兜底 */ }
      h.letter = view;
      h.error = '';
      if (view && window.apiAdapter && apiAdapter.token) {
        try {
          P.myLetters = await BT.api('GET', '/letters/mine');
        } catch (e) { /* 忽略 */ }
      }
    } catch (e) {
      h.error = (e && e.message) ? e.message : t('花信加载失败，请检查链接');
    } finally {
      h.loading = false;
      rerenderH5();
    }
  }

  function mountH5Overlay(code) {
    P.h5.code = code;
    let ov = document.getElementById('p5-letter-h5-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'p5-letter-h5-overlay';
      ov.style.cssText = 'position:fixed;inset:0;overflow-y:auto;z-index:100000;-webkit-overflow-scrolling:touch;';
      document.body.appendChild(ov);
    }
    ov.innerHTML = h5PageHtml();
    loadH5Letter(code);
  }

  function getLetterParam() {
    try {
      const qs = new URLSearchParams(location.search);
      if (qs.get('letter')) return String(qs.get('letter')).trim().toUpperCase();
      const hash = String(location.hash || '');
      const m = hash.match(/(?:^|[#&])letter=([^&]+)/);
      if (m) return decodeURIComponent(m[1]).trim().toUpperCase();
    } catch (e) { /* ignore */ }
    return null;
  }

  async function refreshLetterEverywhere(code) {
    if (window.apiAdapter && apiAdapter.token) {
      try {
        const d = await BT.api('GET', '/letters/' + encodeURIComponent(code));
        if (d.letter) P.letters[code] = d.letter;
      } catch (e) { /* ignore */ }
      try { P.myLetters = await BT.api('GET', '/letters/mine'); } catch (e) { /* ignore */ }
    }
    try {
      const pub = await BT.api('GET', '/letters/public/' + encodeURIComponent(code));
      if (pub.letter && !P.letters[code]) P.letters[code] = pub.letter;
      if (P.h5.code === code && pub.letter) {
        if (P.letters[code]) P.h5.letter = P.letters[code];
      }
    } catch (e) { /* ignore */ }
    rerenderH5();
  }

  async function ensureWebLogin() {
    if (window.apiAdapter && apiAdapter.token) return true;
    if (window.apiAdapter && typeof apiAdapter.login === 'function') {
      await apiAdapter.login();
      if (typeof BT.loadCoreExtras === 'function') await BT.loadCoreExtras(true);
      return true;
    }
    return false;
  }

  // ---- 共享操作 ----
  async function doClaim(code) {
    if (P.letterBusy) return;
    P.letterBusy = true;
    try {
      await ensureWebLogin();
      const res = await BT.api('POST', '/letters/' + encodeURIComponent(code) + '/claim', {});
      const n = res.album && res.album.unlockedSpeciesCount ? Number(res.album.unlockedSpeciesCount) : 0;
      const msg = res.alreadyClaimed
        ? t('你已经收下过这束花啦')
        : t('已收下这束花并点亮 {0} 种花缘花图！你们已自动成为花友', [n]);
      P.notice = msg;
      P.detailNotice = msg;
      P.h5.notice = msg;
      await refreshLetterEverywhere(code);
      refreshGameUi(true);
      say(msg);
    } catch (e) {
      const msg = e && e.message ? e.message : t('领取失败');
      P.h5.notice = msg;
      P.detailNotice = msg;
      rerenderH5();
      BT.renderModals();
      say(msg, true);
    } finally {
      P.letterBusy = false;
    }
  }

  async function doSealReply(code) {
    if (P.letterBusy) return;
    P.letterBusy = true;
    try {
      const res = await BT.api('POST', '/letters/' + encodeURIComponent(code) + '/seal-reply', {});
      const msg = res.notice || (res.alreadyReplied ? t('这封花信已回过火了') : t('已盖上火漆印回信'));
      P.detailNotice = msg;
      P.h5.notice = msg;
      await refreshLetterEverywhere(code);
      refreshGameUi(true);
      say(msg);
    } catch (e) {
      const msg = e && e.message ? e.message : t('回信失败');
      P.detailNotice = msg;
      P.h5.notice = msg;
      rerenderH5();
      BT.renderModals();
      say(msg, true);
    } finally {
      P.letterBusy = false;
    }
  }

  async function doPlant(code) {
    if (P.letterBusy) return;
    P.letterBusy = true;
    try {
      await ensureWebLogin();
      const res = await BT.api('POST', '/letters/' + encodeURIComponent(code) + '/plant', {});
      let msg = t('已把花信主花连同赠花人署名卡种进你的花园！');
      if (res.partnerBound) msg += t('你们已自动结成 7 日花园搭子。');
      P.detailNotice = msg;
      P.h5.notice = msg;
      await refreshLetterEverywhere(code);
      try { await BT.loadCoreExtras(true); } catch (e) { /* ignore */ }
      refreshGameUi(true);
      say(msg);
    } catch (e) {
      const msg = e && e.message ? e.message : t('种植失败');
      P.detailNotice = msg;
      P.h5.notice = msg;
      rerenderH5();
      BT.renderModals();
      say(msg, true);
    } finally {
      P.letterBusy = false;
    }
  }

  // ---- 我的花信与邀请搭子数据加载 ----
  function loadP5Modules() {
    BT.loadModule('p5MyLetters', () => BT.api('GET', '/letters/mine').then((d) => { P.myLetters = d; return d; }));
    BT.loadModule('p5InviteInfo', () => BT.api('GET', '/social/invite').then((d) => { P.inviteInfo = d; return d; }));
  }

  function companionCardHtml() {
    const inv = P.inviteInfo;
    const ct = inv && inv.companionTasks;
    if (!ct || !ct.bound) {
      return `<div style="font-size:11px;color:var(--bt-muted,#a7b7a6)" data-testid="p5-companion-unbound">${esc(t('绑定结伴邀请码后，两人即可开启 7 日「花园搭子」小任务'))}</div>`;
    }
    const tasks = (ct.tasks || []).map((task) => {
      const pct = Math.min(100, Math.round((Number(task.current || 0) / Math.max(1, Number(task.target || 1))) * 100));
      return `
        <div style="padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.04);margin-top:6px">
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700">
            <span>${esc(t(task.title || ''))}</span>
            <span>${task.current || 0}/${task.target || 1}</span>
          </div>
          <div style="height:5px;background:rgba(255,255,255,.08);border-radius:999px;margin:5px 0;overflow:hidden"><div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#e6c874,#7be0a6)"></div></div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11px;color:var(--bt-muted,#b7c6b5)">
            <span>${esc(t(task.rewardLabel || ''))}</span>
            ${task.claimed ? `<span style="color:#9be0b8;font-weight:700">✓ ${esc(t('已领取'))}</span>` : (task.claimable ? `<button type="button" class="bt-btn bt-btn-primary bt-btn-xs" data-ga="p5-companion-claim" data-key="${esc(task.key)}" data-testid="p5-companion-claim-${esc(task.key)}">${esc(t('领取'))}</button>` : '')}
          </div>
        </div>`;
    }).join('');
    return `<div data-testid="p5-companion-tasks">${tasks}</div>`;
  }

  function myLettersStripHtml() {
    const mine = P.myLetters;
    const sent = (mine && mine.sent) || [];
    const received = (mine && mine.received) || [];
    const recent = received.concat(sent).slice(0, 5);
    const albumCount = mine && mine.album ? Number(mine.album.unlockedSpeciesCount || 0) : 0;
    return `
      <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;font-size:11.5px;flex-wrap:wrap;gap:8px">
        <span data-testid="p5-web-album-count" style="color:#9be0b8;font-weight:700">🌸 ${esc(t('花缘花图已点亮 {0} 种（独立花图）', [albumCount]))}</span>
        ${mine && mine.dailyRemaining !== undefined ? `<span style="color:var(--bt-muted,#b7c6b5)">${esc(t('今日还可寄 {0} 封', [mine.dailyRemaining]))}</span>` : ''}
      </div>
      ${recent.length ? `<div style="margin-top:8px;display:grid;gap:5px">${recent.map((l) => `
        <button type="button" class="bt-btn bt-btn-xs" style="display:flex;justify-content:space-between;text-align:left;background:rgba(255,255,255,.04)" data-ga="p5-open-letter-detail" data-code="${esc(l.code)}">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:75%">「${esc(t(l.message || '').slice(0, 16))}」 · ${esc(l.sender && l.sender.nickname || '')}</span>
          <span style="color:#e6c874">${l.status === 'SENT' ? esc(t('待收下')) : (l.sealReplied ? esc(t('已回信')) : esc(t('查看')))} ›</span>
        </button>`).join('')}</div>` : ''}`;
  }

  function letterEntryCardHtml(testIdPrefix) {
    return `
      <div class="card" style="border:1px solid rgba(228,196,116,.35);background:linear-gradient(135deg,rgba(14,51,39,.92),rgba(9,34,25,.92))" data-testid="${testIdPrefix}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
          <div>
            <div style="font-weight:900;font-size:15px;color:#f5ecd7">💌 ${esc(t('站外花信 · 把花寄给朋友'))}</div>
            <div style="font-size:12px;color:var(--bt-muted,#c7c2ae);margin-top:4px;max-width:560px;line-height:1.6">${esc(t('选 1~9 枝花写上火漆祝福生成网页明信片，朋友不用下载就能收花、回信盖章；若把花种进花园，你的署名卡也会一起留下并自动结伴。'))}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="bt-btn bt-btn-primary" data-ga="p5-open-letter-compose" data-testid="${testIdPrefix}-compose">${esc(t('选花寄 H5 花信'))}</button>
            ${P.inviteInfo && P.inviteInfo.cleanInviteLink ? `<button type="button" class="bt-btn bt-btn-xs" data-ga="p5-copy-text" data-text="${esc(P.inviteInfo.cleanInviteLink)}" title="${esc(P.inviteInfo.cleanInviteLink)}" data-testid="${testIdPrefix}-copy-clean-invite">${esc(t('复制免输码邀请链接'))}</button>` : ''}
          </div>
        </div>
        ${myLettersStripHtml()}
      </div>`;
  }

  // ---- 包装页面挂载入口 ----
  const origMarket = BT.pages.market;
  if (typeof origMarket === 'function') {
    BT.pages.market = function (view) {
      const html = origMarket(view);
      if (BT.sub.market !== 'gifts') return html;
      loadP5Modules();
      return letterEntryCardHtml('p5-flower-letter-market-card') + html;
    };
  }

  const origSocial = BT.pages.social;
  if (typeof origSocial === 'function') {
    BT.pages.social = function (view) {
      const html = origSocial(view);
      loadP5Modules();
      const wpCard = `<div class="card" style="margin-bottom:12px" data-testid="p5-wp12-social-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <strong style="color:#f5ecd7">🌷 ${esc(t('花信与 7 日花园搭子'))}</strong>
          <button type="button" class="bt-btn bt-btn-primary bt-btn-xs" data-ga="p5-open-letter-compose" data-testid="p5-social-compose-letter">${esc(t('寄 H5 花信'))}</button>
        </div>
        ${companionCardHtml()}
      </div>`;
      return wpCard + html;
    };
  }

  // ---- 寄花信弹窗 ----
  BT.modals.p5LetterCompose = function () {
    const c = P.compose;
    BT.ensure('p5FlowerInv', () => BT.api('GET', '/flowers/inventory'));
    BT.ensure('p5LetterRules', () => BT.api('GET', '/letters/rules'));
    const inv = BT.cache.p5FlowerInv;
    const rules = BT.cache.p5LetterRules;
    const verses = (rules && rules.verses && rules.verses.length) ? rules.verses : FALLBACK_VERSES;
    const seals = (rules && rules.seals && rules.seals.length) ? rules.seals : FALLBACK_SEALS;

    let body = '';
    if (c.created) {
      body = `
        <div style="text-align:center;padding:8px 0" data-testid="p5-compose-created">
          <div style="font-size:36px;margin-bottom:6px">💌</div>
          <div style="font-weight:900;font-size:17px;color:var(--bt-gold,#e6c874)">${esc(t('花信已封装完成！'))}</div>
          <p style="font-size:12px;color:var(--bt-muted);margin:8px 0 12px">${esc(t('把这串链接发给朋友，对方点开网页就能收下这束花：'))}</p>
          <div style="padding:12px;border-radius:10px;background:rgba(0,0,0,.25);word-break:break-all;font-family:monospace;font-size:13px;color:#9be0b8" data-testid="p5-letter-created-link">${esc(c.created.link)}</div>
          <div style="display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap">
            <button type="button" class="bt-btn bt-btn-primary" data-ga="p5-copy-text" data-text="${esc(c.created.link)}" data-testid="p5-copy-letter">${esc(t('复制花信链接'))}</button>
            <a href="/?letter=${encodeURIComponent(c.created.code)}" target="_blank" rel="noopener" class="bt-btn" style="text-decoration:none" data-testid="p5-preview-letter-h5">${esc(t('预览 H5 页 ↗'))}</a>
            <button type="button" class="bt-btn" data-ga="p5-letter-reset-compose" data-testid="p5-write-another">${esc(t('再写一封'))}</button>
          </div>
          ${c.notice ? `<div style="margin-top:10px;font-size:12px;color:#9be0b8" data-testid="p5-compose-notice">${esc(t(c.notice))}</div>` : ''}
        </div>`;
    } else {
      const stocks = (inv && inv.items) ? inv.items.filter((x) => Number(x.quantity || 0) > 0) : [];
      let totalPicked = 0;
      Object.keys(c.picked).forEach((k) => { totalPicked += c.picked[k]; });
      const rows = stocks.slice(0, 24).map((it, idx) => {
        const pk = `${it.flowerKey}|${it.grade || 'COMMON'}`;
        const qty = c.picked[pk] || 0;
        return `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:10px;background:${qty > 0 ? 'rgba(230,200,120,.12)' : 'rgba(255,255,255,.04)'}">
          <div><strong style="font-size:12px">${esc(t(it.flowerName || it.flowerKey))}</strong> <span style="font-size:11px;color:var(--bt-muted)">${esc(t('库存 {0}', [it.quantity]))}</span></div>
          <div style="display:flex;align-items:center;gap:8px">
            <button type="button" class="bt-btn bt-btn-xs" data-ga="p5-letter-dec" data-pk="${esc(pk)}" data-testid="p5-dec-${esc(it.flowerKey)}">−</button>
            <span style="min-width:16px;text-align:center;font-weight:800">${qty}</span>
            <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="p5-letter-inc" data-pk="${esc(pk)}" data-max="${Number(it.quantity || 0)}" data-testid="p5-letter-inc-${esc(it.flowerKey)}">+</button>
          </div>
        </div>`;
      }).join('');

      body = `
        <div style="font-size:12px;color:var(--bt-muted);margin-bottom:8px">${esc(t('从花库选 1~9 枝真实花材（寄出后扣除对应花材），配一句诗意祝福与火漆封：'))}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <strong style="font-size:13px">${esc(t('1. 挑选花材'))}</strong>
          <strong style="color:#e6c874;font-size:13px" data-testid="p5-letter-selected">${esc(t('已选 {0} / 9 枝', [totalPicked]))}</strong>
        </div>
        <div style="max-height:220px;overflow-y:auto;display:grid;gap:5px;margin-bottom:12px">
          ${rows || `<div style="font-size:12px;color:var(--bt-muted);padding:12px;text-align:center">${inv ? esc(t('花库里暂时没有鲜花，先去花园收获一茬吧')) : esc(t('正在读取花库…'))}</div>`}
        </div>
        <div style="font-weight:800;font-size:13px;margin-bottom:6px">${esc(t('2. 诗意祝福模板（点击填入）'))}</div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px">
          ${verses.slice(0, 8).map((v, idx) => `<button type="button" class="bt-btn bt-btn-xs ${c.verseKey === v.key ? 'bt-btn-primary' : ''}" data-ga="p5-letter-verse" data-key="${esc(v.key)}" data-text="${esc(t(v.text || ''))}" data-testid="p5-verse-${idx}">${esc(t(v.label || v.key))}</button>`).join('')}
        </div>
        <textarea id="p5-letter-msg-input" data-testid="p5-letter-message" rows="2" maxlength="100" placeholder="${esc(t('写下你的祝福（100 字内）'))}" style="width:100%;box-sizing:border-box;border-radius:10px;padding:9px;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.15);color:inherit">${esc(c.message)}</textarea>
        <div style="font-weight:800;font-size:13px;margin:10px 0 6px">${esc(t('3. 信封火漆'))}</div>
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-bottom:12px">
          ${seals.slice(0, 5).map((s) => `<button type="button" class="bt-btn bt-btn-xs ${c.sealTheme === s.key ? 'bt-btn-primary' : ''}" data-ga="p5-letter-seal-theme" data-key="${esc(s.key)}" data-testid="p5-seal-${esc(s.key)}">${esc(t(s.label || s.key))}</button>`).join('')}
        </div>
        ${c.notice ? `<div style="margin-bottom:10px;font-size:12px;color:#ffb4b4" data-testid="p5-compose-notice">${esc(t(c.notice))}</div>` : ''}
        <button type="button" class="bt-btn bt-btn-primary" style="width:100%;padding:11px;font-weight:900" data-ga="p5-letter-send" data-testid="p5-letter-send" ${c.busy || totalPicked < 1 || totalPicked > 9 ? 'disabled' : ''}>${esc(c.busy ? t('正在封装…') : t('寄出这封花信'))}</button>`;
    }
    return BT.modalShell(t('花信 · 花束明信片'), body);
  };

  BT.modals.p5LetterDetail = function (m) {
    const code = m.code;
    const letter = P.letters[code];
    if (!letter) {
      BT.ensure('p5LetterDetail:' + code, () => BT.api('GET', '/letters/' + encodeURIComponent(code)).then((d) => { if (d.letter) P.letters[code] = d.letter; return d; })).then(() => BT.renderModals());
    }
    const body = (letter ? letterCardHtml(letter, { notice: P.detailNotice }) : `<div style="padding:24px;text-align:center">${esc(t('正在拆开这封花信…'))}</div>`) +
      `<div style="margin-top:10px;text-align:center"><a href="/?letter=${encodeURIComponent(code)}" target="_blank" rel="noopener" style="font-size:12px;color:var(--bt-gold,#e6c874)">${esc(t('在新窗口查看站外 H5 页 ↗'))}</a></div>`;
    return BT.modalShell(t('花信明信片'), body);
  };

  // ---- Actions（不经过 BT.act，避免清空缓存与关闭弹窗）----
  BT.actions['p5-open-letter-compose'] = function () {
    P.compose = { picked: {}, message: FALLBACK_VERSES[0].text, verseKey: FALLBACK_VERSES[0].key, sealTheme: 'forest', created: null, notice: '' };
    BT.ensure('p5FlowerInv', () => BT.api('GET', '/flowers/inventory'), { force: true });
    BT.ensure('p5LetterRules', () => BT.api('GET', '/letters/rules'), { force: true }).then(() => BT.renderModals());
    BT.openModal({ type: 'p5LetterCompose' });
  };

  BT.actions['p5-open-letter-detail'] = function (el) {
    P.detailNotice = '';
    BT.openModal({ type: 'p5LetterDetail', code: el.dataset.code });
  };

  BT.actions['p5-letter-inc'] = function (el) {
    const pk = el.dataset.pk;
    const max = Number(el.dataset.max || 9);
    const cur = P.compose.picked[pk] || 0;
    let total = Object.values(P.compose.picked).reduce((a, b) => a + b, 0);
    if (cur < max && total < 9) P.compose.picked[pk] = cur + 1;
    total = Object.values(P.compose.picked).reduce((a, b) => a + b, 0);
    if (total >= 9) P.compose.notice = t('一封花信最多 9 枝花，已经很饱满啦');
    BT.renderModals();
  };

  BT.actions['p5-letter-dec'] = function (el) {
    const pk = el.dataset.pk;
    const cur = P.compose.picked[pk] || 0;
    if (cur <= 1) delete P.compose.picked[pk];
    else P.compose.picked[pk] = cur - 1;
    BT.renderModals();
  };

  BT.actions['p5-letter-verse'] = function (el) {
    P.compose.verseKey = el.dataset.key;
    const input = document.getElementById('p5-letter-msg-input');
    P.compose.message = el.dataset.text || (input ? input.value : '');
    BT.renderModals();
  };

  BT.actions['p5-letter-seal-theme'] = function (el) {
    const input = document.getElementById('p5-letter-msg-input');
    if (input) P.compose.message = input.value;
    P.compose.sealTheme = el.dataset.key;
    BT.renderModals();
  };

  document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'p5-letter-msg-input') {
      P.compose.message = e.target.value;
    }
  });

  BT.actions['p5-letter-send'] = async function () {
    if (P.compose.busy) return;
    const input = document.getElementById('p5-letter-msg-input');
    if (input) P.compose.message = input.value;
    const items = Object.entries(P.compose.picked).filter(([, q]) => q > 0).map(([pk, q]) => {
      const [flowerKey, grade] = pk.split('|');
      return { flowerKey, grade, quantity: q };
    });
    P.compose.busy = true;
    P.compose.notice = '';
    BT.renderModals();
    try {
      const res = await BT.api('POST', '/letters', {
        items,
        message: P.compose.message,
        verseKey: P.compose.verseKey,
        sealTheme: P.compose.sealTheme,
      });
      P.compose.created = res.letter;
      BT.ensure('p5MyLetters', () => BT.api('GET', '/letters/mine'), { force: true });
      BT.ensure('p5FlowerInv', () => BT.api('GET', '/flowers/inventory'), { force: true });
    } catch (e) {
      P.compose.notice = e && e.message ? e.message : t('寄出失败，请检查花材库存');
      say(P.compose.notice, true);
    } finally {
      P.compose.busy = false;
      BT.renderModals();
      if (!P.compose.created) refreshGameUi(true);
    }
  };

  BT.actions['p5-letter-reset-compose'] = function () {
    P.compose = { picked: {}, message: FALLBACK_VERSES[0].text, verseKey: FALLBACK_VERSES[0].key, sealTheme: 'forest', created: null, notice: '' };
    BT.ensure('p5FlowerInv', () => BT.api('GET', '/flowers/inventory'), { force: true });
    BT.renderModals();
  };

  BT.actions['p5-copy-text'] = async function (el) {
    const text = el.dataset.text || '';
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
      else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      say(t('链接已复制，快去发给朋友吧'));
      if (P.compose.created) { P.compose.notice = t('链接已复制，快去发给朋友吧'); BT.renderModals(); }
    } catch (e) {
      say(t('复制失败，请手动选中链接复制'), true);
    }
  };

  BT.actions['p5-letter-claim'] = (el) => doClaim(el.dataset.code);
  BT.actions['p5-letter-seal'] = (el) => doSealReply(el.dataset.code);
  BT.actions['p5-letter-plant'] = (el) => doPlant(el.dataset.code);

  BT.actions['p5-letter-go-garden'] = function () {
    const ov = document.getElementById('p5-letter-h5-overlay');
    if (ov) ov.remove();
    P.h5.code = null;
    BT.closeModal();
    BT.go('garden');
  };

  BT.actions['p5-close-letter-h5'] = function () {
    const ov = document.getElementById('p5-letter-h5-overlay');
    if (ov) ov.remove();
    P.h5.code = null;
  };

  BT.actions['p5-companion-claim'] = async function (el) {
    if (P.busy) return;
    P.busy = true;
    try {
      const key = el.dataset.key;
      const res = await BT.api('POST', '/social/invite/companion/claim', { taskKey: key });
      say(res.alreadyClaimed ? t('这份搭子礼已领过啦') : t('搭子任务奖励已发放到账户！'));
      P.inviteInfo = await BT.api('GET', '/social/invite');
      BT.cache.p5InviteInfo = P.inviteInfo;
      refreshGameUi(false);
    } catch (e) {
      say(e && e.message ? e.message : t('领取失败'), true);
    } finally {
      P.busy = false;
    }
  };

  // 站外 H5 链接进入：页面直接展示花信明信片（不受是否已自动游客登录影响）
  const letterParam = getLetterParam();
  if (letterParam) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => mountH5Overlay(letterParam));
    } else {
      mountH5Overlay(letterParam);
    }
  }
})();
