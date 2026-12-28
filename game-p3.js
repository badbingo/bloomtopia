// Bloomtopia Web — P1 第 3 组：结伴园丁双向邀请（阶梯+里程碑+月上限+任选箱）+ 免输码链接落地 + 花信收花分享卡片
(function () {
  const BT = window.BT;
  const t = (zh, vars) => BT.t(zh, vars);
  const esc = (v) => BT.esc(v);

  BT.P3 = BT.P3 || {
    letterDraft: null,
    letterDataUrl: '',
  };

  const PENDING_KEY = 'bloom_pending_invite';
  const DAILY_SETTLE_KEY = 'bloom_invite_settle_day';

  // 8 款预置诗意花语模板（方案 P29 11.2：一键填入降低写字负担）
  const FLOWER_VERSES = [
    '今天花园里的花开得正好，剪下最盛的一枝寄给你。',
    '愿这束花的香气，替我去到你的窗前道一声早安。',
    '山海不远，花香为信。愿我们常常见面，常常欢喜。',
    '把春天折进信封里，连同一整个花园的心意一起送你。',
    '忙碌的日子里，也请记得留一分钟给一朵花的盛开。',
    '与你并肩看过的晚霞，都不如这朵花映在你眼里好看。',
    '花开有信，岁岁常安。谢谢你一直都在我的花园里。',
    '愿你如花般自在，向阳而生，日日有小欢喜。',
  ];

  const WAX_THEMES = [
    { key: 'forest', label: '墨绿金线', bg1: '#123527', bg2: '#1f4d38', petal: '#f5d486', petal2: '#e89ab4', center: '#fff4cf' },
    { key: 'rose', label: '胭脂火漆', bg1: '#2e1722', bg2: '#542539', petal: '#ffb3c7', petal2: '#f47a9c', center: '#ffe9a8' },
    { key: 'aurora', label: '极光星夜', bg1: '#111d38', bg2: '#1f365e', petal: '#a9e4ff', petal2: '#c8b5ff', center: '#fff3b0' },
  ];

  function defaultFlowerChoices() {
    const list = (typeof FLOWERS !== 'undefined' && Array.isArray(FLOWERS)) ? FLOWERS : [];
    return list.slice(0, 48).map((f) => ({
      key: f.key,
      name: f.name,
      rarity: f.rarity || 'COMMON',
    }));
  }

  function rarityZh(r) {
    switch (String(r || '').toUpperCase()) {
      case 'LEGENDARY': return t('传说');
      case 'EPIC': return t('史诗');
      case 'RARE': return t('稀有');
      case 'UNCOMMON': return t('优良');
      default: return t('普通');
    }
  }

  function isDemoSession() {
    try { return typeof isDemo === 'function' && isDemo(); } catch (e) { return false; }
  }

  function hasToken() {
    try { return typeof apiAdapter !== 'undefined' && !!apiAdapter.token; } catch (e) { return false; }
  }

  // ==========================================================================
  // 1. 「结伴邀请」子 Tab（挂在社交页面内，原社交功能完全保留）
  // ==========================================================================
  const origSocialPage = BT.pages.social;
  BT.pages.social = function () {
    if (BT.sub.social !== 'invite') {
      const html = origSocialPage ? origSocialPage() : '';
      // 在 tab 栏尾部追加「结伴邀请」入口（非 invite 时不额外加载 invite 接口）
      return String(html || '').replace(
        /(<div class="bt-seg"[^>]*>)([\s\S]*?)(<\/div>)/,
        (all, open, inner, close) => {
          if (inner.includes('data-sub="invite"')) return all;
          return `${open}${inner}<button type="button" class="bt-seg-btn" data-ga="social-sub" data-sub="invite">🤝 ${t('结伴邀请')}</button>${close}`;
        },
      );
    }
    return renderInvitePage();
  };

  function socialTabsHtml(activeSub) {
    const tabs = [
      ['friends', '好友与拜访'], ['feed', '花友花讯'], ['coop', '花友合作社'],
      ['gifts', '种子赠礼'], ['weekly', '每周共同目标'], ['invite', '结伴邀请'],
    ];
    return `<div class="bt-seg" style="margin-bottom:18px;flex-wrap:wrap">
      ${tabs.map(([k, l]) => `<button type="button" class="bt-seg-btn ${activeSub === k ? 'active' : ''}" data-ga="social-sub" data-sub="${k}">${k === 'invite' ? '🤝 ' : ''}${t(l)}</button>`).join('')}
    </div>`;
  }

  function renderInvitePage() {
    BT.loadModule('inviteLadderP3', () => BT.api('GET', '/social/invite'));
    const d = BT.cache.inviteLadderP3;
    const banner = `<div class="bt-banner" style="background-image:url('./assets/scenes/pond_t2.jpg')">
      <div>
        <h1>🤝 ${t('结伴园丁 · 双向有礼')}</h1>
        <p>${t('把一座会开花的花园分享给朋友。好友种出首花、结伴成长，你们彼此都能收获星辰、花盆与专属相框；主线与核心配方永不强制拉新。')}</p>
      </div>
    </div>`;
    return banner + socialTabsHtml('invite') + renderInviteBody(d);
  }

  function renderInviteBody(d) {
    if (!d) return `<div class="bt-skeleton" style="height:320px"></div>`;
    if (d.__error) {
      return `<div class="bt-card bt-card-pad">
        <p class="bt-muted">${esc(t(d.__error || ''))}</p>
        <button type="button" class="bt-btn bt-btn-primary" data-ga="p3-invite-refresh" style="margin-top:10px">${t('重试')}</button>
      </div>`;
    }

    const cap = d.monthlyCap || { cap: 500, used: 0, remaining: 500 };
    const capPct = Math.min(100, Math.round((Number(cap.used || 0) / Math.max(1, cap.cap || 500)) * 100));
    const link = d.inviteLink || `https://bloomtopia.online/?invite=${d.friendCode || ''}`;

    // 1. 邀请名片
    const hero = `<div class="bt-card bt-card-pad" id="p3-invite-hero" style="margin-bottom:18px;border-color:rgba(232,199,120,.45);background:linear-gradient(135deg, rgba(24,62,46,.96), rgba(14,34,25,.98))">
      <div class="bt-grid bt-grid-2" style="align-items:center;gap:20px">
        <div>
          <div class="bt-muted" style="font-size:12px;margin-bottom:6px">${t('我的专属好友码')}</div>
          <div style="font-size:34px;font-weight:800;letter-spacing:4px;color:var(--bt-gold-bright);font-family:var(--bt-serif)">${esc(d.friendCode || '')}</div>
          <div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(0,0,0,.25);font-size:13px;word-break:break-all;color:#dcebe0">${esc(link)}</div>
          <div class="bt-row" style="margin-top:12px;flex-wrap:wrap;gap:8px">
            <button type="button" class="bt-btn bt-btn-primary" data-ga="p3-copy-invite-link" data-link="${esc(link)}" id="p3-copy-invite-btn">🔗 ${t('复制邀请链接')}</button>
            <button type="button" class="bt-btn" data-ga="p3-open-flower-letter" data-mode="invite">✉️ ${t('制作邀请花信卡')}</button>
            <button type="button" class="bt-btn" data-ga="p3-invite-refresh" id="p3-invite-refresh-btn">🔄 ${t('刷新结伴进度')}</button>
          </div>
        </div>
        <div class="bt-card bt-card-pad" style="background:rgba(255,255,255,.04)">
          <div class="bt-between" style="margin-bottom:6px">
            <span style="font-size:13px;font-weight:700">✨ ${t('本月邀请星辰额度')}</span>
            <span class="bt-badge bt-badge-gold">${cap.used || 0} / ${cap.cap || 500}</span>
          </div>
          <div class="bt-progress gold" style="margin-bottom:8px"><i style="width:${capPct}%"></i></div>
          <p class="bt-muted" style="font-size:12px;margin:0;line-height:1.65">${t('单个邀请人每月最多从邀请获得 {0} 星辰，本月还可得 {1} 星。称号、花盆、相框、纪念铭牌等非通用货币奖励不受星上限影响。', [cap.cap || 500, cap.remaining || 0])}</p>
          <div class="bt-row" style="margin-top:10px;gap:8px;flex-wrap:wrap">
            <span class="bt-badge">${t('已邀请 {0} 人', [d.invitedCount || 0])}</span>
            <span class="bt-badge bt-badge-jade">${t('首花激活 {0} 人', [d.qualifiedCount || 0])}</span>
            <span class="bt-badge">${t('达成次留 {0} 人', [d.qualifiedAtCount || 0])}</span>
          </div>
        </div>
      </div>
    </div>`;

    // 2. 稀有外观任选箱
    const box = d.box || { owned: 0, options: [] };
    const boxHtml = box.owned > 0
      ? `<div class="bt-card bt-card-pad" id="p3-rare-box-card" style="margin-bottom:18px;border-color:rgba(232,199,120,.6);background:rgba(232,199,120,.1)">
          <div class="bt-between" style="flex-wrap:wrap;gap:10px">
            <div>
              <div style="font-size:16px;font-weight:800;color:var(--bt-gold-bright)">🎁 ${t('稀有外观任选箱')} × ${box.owned}</div>
              <p class="bt-muted" style="font-size:12px;margin:4px 0 0">${t('从 6 款限定外观中任选 1 款直接入库（非通用货币奖励）。')}</p>
            </div>
            <button type="button" class="bt-btn bt-btn-primary" data-ga="p3-open-box-modal">✨ ${t('立即任选外观')}</button>
          </div>
        </div>`
      : '';

    // 3. 累计里程碑 3 / 5 / 10
    const milestonesHtml = `<h3 class="bt-card-title" style="margin:0 0 12px">🏆 ${t('结伴里程碑（达成自动发放）')}</h3>
      <div class="bt-grid bt-grid-3" style="margin-bottom:22px" id="p3-milestones">
        ${(d.milestones || []).map((m) => {
          const pct = Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100));
          return `<div class="bt-card bt-card-pad" style="${m.claimed ? 'border-color:rgba(110,214,150,.55);background:rgba(110,214,150,.07)' : ''}">
            <div class="bt-between" style="margin-bottom:8px">
              <span style="font-weight:800;color:var(--bt-gold-bright)">${t('{0} 人', [m.target])}</span>
              ${m.claimed ? `<span class="bt-badge bt-badge-jade">✓ ${t('已发放')}</span>` : `<span class="bt-badge">${m.progress} / ${m.target}</span>`}
            </div>
            <p style="font-size:12.5px;margin:0 0 10px;line-height:1.6;color:#e8f1ea">${esc(t(m.rewardLabel || ''))}</p>
            <div class="bt-progress gold"><i style="width:${pct}%"></i></div>
          </div>`;
        }).join('')}
      </div>`;

    // 4. 双向阶梯 S1–S5
    const myPartner = d.myPartnerProgress || null;
    const stagesHtml = `<h3 class="bt-card-title" style="margin:0 0 6px">🌱 ${t('双向阶段礼：按好友真实留存解锁')}</h3>
      <p class="bt-muted" style="font-size:12px;margin:0 0 12px">${t('好友行为防刷：S1 首花才激活；S3 需跨自然日、间隔 ≥20 小时且实际收花；S4 按自然日累计真实活跃；S5 第 7 次签到仍活跃才触发最大礼。')}</p>
      <div class="bt-grid bt-grid-3" style="margin-bottom:22px" id="p3-stages">
        ${(d.stages || []).map((s, idx) => {
          let myLine = '';
          if (myPartner && Array.isArray(myPartner.stages)) {
            const ms = myPartner.stages.find((x) => x.key === s.key);
            if (ms) {
              myLine = `<div style="margin-top:10px;padding-top:8px;border-top:1px dashed rgba(255,255,255,.1);font-size:12px;color:${ms.completed ? '#8fe0ac' : 'var(--bt-muted)'}">
                ${ms.completed ? '✓ ' + t('我已完成此阶段（新人礼已领）') : `${t('我的进度')}：${ms.current || 0}/${ms.target || 1}`}
              </div>`;
            }
          }
          return `<div class="bt-card bt-card-pad" data-stage-key="${esc(s.key)}">
            <div class="bt-between" style="margin-bottom:8px">
              <span class="bt-badge bt-badge-gold">${esc(s.key || '')} · ${esc(t(s.title || ''))}</span>
              <span class="bt-muted" style="font-size:11px">${t('已达 {0} 人', [s.achievedCount || 0])}</span>
            </div>
            <div style="font-size:12.5px;color:#e6f0e8;line-height:1.55;margin-bottom:10px;min-height:38px">${esc(t(s.conditionLabel || ''))}</div>
            <div style="font-size:12px;margin-bottom:6px"><span class="bt-muted">${t('邀请人得')}：</span><b style="color:var(--bt-gold-bright)">${esc(t(s.inviterRewardLabel || ''))}</b></div>
            <div style="font-size:12px"><span class="bt-muted">${t('新人得')}：</span><span style="color:#9fe3bd;font-weight:600">${esc(t(s.inviteeRewardLabel || ''))}</span></div>
            ${myLine}
          </div>`;
        }).join('')}
      </div>`;

    // 5. 绑定邀请码 / 我的结伴与相框
    let bindOrPartnerHtml = '';
    if (!d.boundInviter) {
      bindOrPartnerHtml = `<div class="bt-card bt-card-pad" style="margin-bottom:20px" id="p3-bind-card">
        <div class="bt-between" style="flex-wrap:wrap;gap:12px">
          <div>
            <div style="font-weight:700;font-size:14px;color:var(--bt-gold-bright)">${t('收到朋友的邀请码？')}</div>
            <p class="bt-muted" style="font-size:12px;margin:4px 0 0">${t('新注册且尚未收获花朵的账号可绑定。种出首花即得新手同行礼：200 金币 + 20 星辰 + 2 颗随机 U 花种。')}</p>
          </div>
          <div class="bt-row" style="gap:8px">
            <input class="bt-input" id="p3-invite-code-input" placeholder="${t('输入邀请码（如 BLM…）')}" style="max-width:210px;text-transform:uppercase" />
            <button type="button" class="bt-btn bt-btn-primary" data-ga="p3-bind-code" id="p3-bind-code-btn">${t('绑定')}</button>
          </div>
        </div>
      </div>`;
    } else {
      const fd = d.frameDedication;
      bindOrPartnerHtml = `<div class="bt-card bt-card-pad" style="margin-bottom:20px">
        <div class="bt-between" style="flex-wrap:wrap;gap:10px">
          <div>
            <div style="font-weight:700;font-size:14px">💞 ${t('我的引路花匠')}：<b class="bt-gold-text">${esc(d.boundInviter.nickname)}</b>（${esc(d.boundInviter.friendCode)}）</div>
            <p class="bt-muted" style="font-size:12px;margin:4px 0 0">${t('绑码时间：{0} · 累计活跃 {1} 个自然日 · 已收花 {2} 株', [String(d.boundInviter.boundAt || '').slice(0, 10), myPartner ? myPartner.activeDays : 0, myPartner ? myPartner.harvestCount : 0])}</p>
          </div>
          <button type="button" class="bt-btn bt-btn-sm" data-ga="p3-invite-refresh">${t('同步我的结伴奖励')}</button>
        </div>
        ${fd ? `<div class="bt-card bt-card-pad" id="p3-promise-frame" style="margin-top:12px;border-color:rgba(232,199,120,.65);background:radial-gradient(circle at 50% 20%, rgba(232,199,120,.18), rgba(12,28,20,.9))">
          <div style="text-align:center;font-family:var(--bt-serif)">
            <div style="font-size:12px;letter-spacing:3px;color:var(--bt-gold)">🖼️ ${t('双人纪念相框')}</div>
            <div style="font-size:22px;font-weight:800;color:var(--bt-gold-bright);margin:8px 0">${esc(t(fd.frameName || ''))}</div>
            <div class="bt-muted" style="font-size:12px">${t('相识于 {0} · 花期常在，情谊长存', [fd.metDate])}</div>
          </div>
        </div>` : ''}
      </div>`;
    }

    // 6. 结伴好友明细列表
    const refs = Array.isArray(d.referrals) ? d.referrals : [];
    const refsHtml = refs.length
      ? `<div class="bt-card" id="p3-referral-list">
          <div class="bt-card-head"><h3 class="bt-card-title">🧑‍🤝‍🧑 ${t('我的结伴花友（最近 {0} 位）', [refs.length])}</h3></div>
          <div class="bt-card-pad" style="display:flex;flex-direction:column;gap:10px">
            ${refs.map((r) => `<div class="bt-between" style="padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.03);flex-wrap:wrap;gap:10px">
              <div>
                <div style="font-weight:700;font-size:13.5px">${esc(r.nickname)} ${r.activated ? `<span class="bt-badge bt-badge-jade" style="font-size:10px">${t('已首花激活')}</span>` : ''} ${r.qualifiedAt ? `<span class="bt-badge bt-badge-gold" style="font-size:10px">${t('次留有效')}</span>` : ''}</div>
                <div class="bt-muted" style="font-size:11px;margin-top:4px">${t('Lv.{0} · 收花 {1} 株 · 活跃 {2} 天 · 签到 {3} 次', [r.progress?.level || 1, r.progress?.harvestCount || 0, r.progress?.activeDays || 0, r.progress?.checkins || 0])}</div>
              </div>
              <div class="bt-row" style="gap:5px;flex-wrap:nowrap">
                ${['S1', 'S2', 'S3', 'S4', 'S5'].map((k) => `<span title="${k}" style="width:30px;height:30px;border-radius:50%;display:inline-grid;place-items:center;font-size:10px;font-weight:700;border:1px solid ${(r.completedStages || []).includes(k) ? 'rgba(143,224,172,.7)' : 'rgba(255,255,255,.15)'};background:${(r.completedStages || []).includes(k) ? 'rgba(70,160,105,.28)' : 'rgba(255,255,255,.03)'};color:${(r.completedStages || []).includes(k) ? '#a8f0c2' : 'rgba(255,255,255,.4)'}">${k}</span>`).join('')}
              </div>
            </div>`).join('')}
          </div>
        </div>`
      : '';

    return hero + boxHtml + milestonesHtml + stagesHtml + bindOrPartnerHtml + refsHtml;
  }

  // ==========================================================================
  // 2. 稀有外观任选箱 & 绑定/刷新动作
  // ==========================================================================
  BT.actions['p3-copy-invite-link'] = async (el) => {
    const link = el.dataset.link || '';
    const msg = t('送你一座会开花的小花园🌸 来 Bloomtopia 和我结伴种花吧！{0}', [link]);
    try {
      await navigator.clipboard.writeText(msg);
      toast(t('邀请文案与链接已复制，去粘贴给朋友吧！'));
    } catch (e) {
      toast(link);
    }
  };

  BT.actions['p3-invite-refresh'] = async () => {
    const btn = document.getElementById('p3-invite-refresh-btn');
    if (btn) btn.disabled = true;
    try {
      const res = await BT.api('POST', '/social/invite/settle', {});
      delete BT.cache.inviteLadderP3;
      BT.renderContent();
      const got = (res && res.granted) || [];
      if (got.length > 0) toast(t('新达成结伴奖励：{0}，已发放至账户！', [got.map((g) => g.title).join('、')]));
      else toast(t('结伴进度已同步'));
    } catch (e) {
      toast(BT.friendlyError(e && e.message), true);
    }
  };

  BT.actions['p3-bind-code'] = async () => {
    const code = (document.getElementById('p3-invite-code-input')?.value || '').trim().toUpperCase();
    if (!code) { toast(t('请输入邀请码'), true); return; }
    try {
      const res = await BT.api('POST', '/social/invite/bind', { code });
      toast(res?.alreadyBound ? t('你已经绑定过这位花匠啦') : t('绑定成功！种出第一朵花后解锁 200 金币 + 20 星 + 2 颗 U 花种'));
      delete BT.cache.inviteLadderP3;
      BT.renderAll();
    } catch (e) {
      toast(BT.friendlyError(e && e.message), true);
    }
  };

  BT.actions['p3-open-box-modal'] = () => {
    BT.openModal({ type: 'p3RareBox', sizeClass: 'bt-modal-lg' });
  };

  BT.modals.p3RareBox = (m) => {
    const box = (BT.cache.inviteLadderP3 && BT.cache.inviteLadderP3.box) || { options: [], owned: 0 };
    const opts = Array.isArray(box.options) ? box.options : [];
    const body = `<p class="bt-muted" style="font-size:13px;margin-bottom:14px">${t('当前拥有任选箱 {0} 个。请选择你最心仪的一款外观，确认后立即收入收藏（仅消耗 1 个箱子）。', [box.owned])}</p>
      <div class="bt-grid bt-grid-3">
        ${opts.map((o) => `<div class="bt-card bt-card-pad" style="text-align:center">
          <div style="font-size:36px;margin-bottom:8px">${kindIconEmoji(o.kind)}</div>
          <div style="font-weight:700;font-size:14px;color:var(--bt-gold-bright);margin-bottom:4px">${esc(t(o.name || ''))}</div>
          <div class="bt-muted" style="font-size:11.5px;margin-bottom:12px">${esc(t(o.hint || ''))}</div>
          <button type="button" class="bt-btn bt-btn-sm bt-btn-primary bt-btn-block" data-ga="p3-box-choose" data-item-key="${esc(o.itemKey)}">${t('选这一款')}</button>
        </div>`).join('')}
      </div>`;
    return BT.modalShell(`🎁 ${t('稀有外观任选箱')}`, body, `<button type="button" class="bt-btn" data-ga="close-modal">${t('稍后再选')}</button>`);
  };

  function kindIconEmoji(kind) {
    switch (kind) {
      case 'AVATAR_FRAME': return '🔘';
      case 'CARD_BG': return '🌌';
      case 'HAT': return '🎩';
      case 'STICKER': return '🏷️';
      case 'TITLE': return '👑';
      case 'PLAQUE': return '🎖️';
      default: return '✨';
    }
  }

  BT.actions['p3-box-choose'] = async (el) => {
    const itemKey = el.dataset.itemKey;
    try {
      const res = await BT.api('POST', '/social/invite/box/open', { itemKey });
      BT.closeModal();
      toast(t('任选成功！已获得「{0}」', [res?.opened?.name || '稀有外观']));
      delete BT.cache.inviteLadderP3;
      BT.renderAll();
    } catch (e) {
      toast(BT.friendlyError(e && e.message), true);
    }
  };

  // ==========================================================================
  // 3. 免输码邀请链接落地承接 + 登录后自动结伴结算
  // ==========================================================================
  function extractInviteCodeFromUrl() {
    try {
      const u = new URL(window.location.href);
      let code = u.searchParams.get('invite') || u.searchParams.get('ref') || '';
      if (!code && u.hash) {
        const m = u.hash.match(/[?&]invite=([A-Za-z0-9]{4,16})/);
        if (m) code = m[1];
      }
      if (!code) {
        const pm = u.pathname.match(/\/invite\/([A-Za-z0-9]{4,16})\/?$/);
        if (pm) code = pm[1];
      }
      return String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
    } catch (e) {
      return '';
    }
  }

  function cleanInviteUrlParams() {
    try {
      const u = new URL(window.location.href);
      let changed = false;
      if (u.searchParams.has('invite')) { u.searchParams.delete('invite'); changed = true; }
      if (u.searchParams.has('ref')) { u.searchParams.delete('ref'); changed = true; }
      if (changed) window.history.replaceState({}, '', u.pathname + u.search + u.hash);
    } catch (e) { /* ignore */ }
  }

  function savePendingInvite(code) {
    if (!code || code.length < 4) return;
    try {
      sessionStorage.setItem(PENDING_KEY, JSON.stringify({ code, ts: Date.now() }));
    } catch (e) {}
  }

  function getPendingInvite() {
    try {
      const raw = sessionStorage.getItem(PENDING_KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (!obj || !obj.code || Date.now() - Number(obj.ts || 0) > 7 * 86400e3) return null;
      return obj;
    } catch (e) { return null; }
  }

  function clearPendingInvite() {
    try { sessionStorage.removeItem(PENDING_KEY); } catch (e) {}
  }

  // 启动即捕获 URL 邀请码（即便未登录，先存 sessionStorage，登录完成后自动绑）
  const initialUrlCode = extractInviteCodeFromUrl();
  if (initialUrlCode) {
    savePendingInvite(initialUrlCode);
    cleanInviteUrlParams();
  }

  let bindInFlight = false;
  let bindAttempts = 0;
  async function tryAutoBindTick() {
    const pending = getPendingInvite();
    if (!pending) return;
    if (!hasToken() || isDemoSession() || bindInFlight) return;
    if (bindAttempts >= 30) return;
    bindAttempts += 1;
    bindInFlight = true;
    try {
      const res = await BT.api('POST', '/social/invite/bind', { code: pending.code });
      clearPendingInvite();
      cleanInviteUrlParams();
      if (!res?.alreadyBound) {
        toast(t('🤝 已绑定引路花匠 {0}！种出首花即领 200 金币 + 20 星 + 2 颗 U 花种', [res?.inviter?.nickname || '好友']));
      }
      if (window.view) {
        BT.loadCoreExtras && BT.loadCoreExtras(true).then(() => BT.renderAll()).catch(() => {});
      }
      delete BT.cache.inviteLadderP3;
    } catch (e) {
      const msg = String((e && e.message) || '');
      // 明确业务拒绝：不再反复重试
      if (msg.includes('INVITE_ALREADY_BOUND') || msg.includes('INVITE_NOT_ELIGIBLE') || msg.includes('INVALID_INVITE_CODE')) {
        clearPendingInvite();
        cleanInviteUrlParams();
        if (msg.includes('INVITE_NOT_ELIGIBLE')) {
          toast(t('你的花园已经很茂盛啦，新手结伴码仅限 14 天内未收获的新花匠绑定，感谢来玩朋友的花园 💐'));
        } else {
          toast(BT.friendlyError(msg), true);
        }
      }
    } finally {
      bindInFlight = false;
    }
  }

  function shanghaiTodayKey() {
    const now = new Date(Date.now() + 8 * 3600e3);
    return now.toISOString().slice(0, 10);
  }

  async function dailyAutoSettleTick() {
    if (!hasToken() || isDemoSession()) return;
    const today = shanghaiTodayKey();
    try {
      if (sessionStorage.getItem(DAILY_SETTLE_KEY) === today) return;
      sessionStorage.setItem(DAILY_SETTLE_KEY, today);
    } catch (e) {}
    try {
      const res = await BT.api('POST', '/social/invite/settle', {});
      const got = res?.granted || [];
      if (got.length > 0) {
        toast(t('🤝 结伴进度有新达成：{0}，奖励已到账！', [got.map((g) => g.title).join('、')]));
        delete BT.cache.inviteLadderP3;
      }
    } catch (e) { /* 静默跳过，不打扰日常游玩 */ }
  }

  let p3TickCount = 0;
  setInterval(() => {
    p3TickCount += 1;
    if (getPendingInvite()) tryAutoBindTick();
    if (p3TickCount === 6 || p3TickCount % 200 === 0) dailyAutoSettleTick();
  }, 3000);

  // ==========================================================================
  // 4. 花信收花分享卡片（收花弹窗入口 + 纯 Canvas 1080×1440 墨绿金线明信片）
  // ==========================================================================
  const origHarvestModal = BT.modals.harvest;
  if (typeof origHarvestModal === 'function') {
    BT.modals.harvest = function (m) {
      const html = origHarvestModal(m);
      const h = m?.data || {};
      const title = BT.flowerTitle ? BT.flowerTitle(h.flowerKey, h.flowerName) : (h.flowerName || h.flowerKey || '');
      const btn = `<button type="button" class="bt-btn bt-btn-lg" data-ga="p3-harvest-letter" data-key="${esc(h.flowerKey || '')}" data-name="${esc(title)}" data-grade="${esc(h.grade || 'COMMON')}">✉️ ${t('花信分享卡')}</button>`;
      // 插在「再种一盆」按钮之前，绝不打断原收花流程
      const idx = html.indexOf('<button type="button" class="bt-btn bt-btn-lg bt-btn-primary" data-ga="harvest-again"');
      if (idx >= 0) return html.slice(0, idx) + btn + html.slice(idx);
      return html.replace('</div>', `${btn}</div>`);
    };
  }

  BT.actions['p3-harvest-letter'] = (el) => {
    const fk = el.dataset.key || 'stardust_pea';
    const known = defaultFlowerChoices().find((f) => f.key === fk);
    BT.P3.letterDraft = {
      mode: 'harvest',
      flowerKey: fk,
      flowerName: el.dataset.name || known?.name || fk,
      grade: el.dataset.grade || 'COMMON',
      verse: FLOWER_VERSES[0],
      verseIdx: 0,
      theme: 'forest',
    };
    BT.P3.letterDataUrl = '';
    BT.openModal({ type: 'p3FlowerLetter', sizeClass: 'bt-modal-lg' });
    scheduleDrawLetter();
  };

  BT.actions['p3-open-flower-letter'] = (el) => {
    const mode = el.dataset.mode || 'invite';
    const list = defaultFlowerChoices();
    const pick = list.find((f) => f.rarity === 'RARE') || list[0] || { key: 'stardust_pea', name: t('星尘豌豆'), rarity: 'COMMON' };
    BT.P3.letterDraft = {
      mode,
      flowerKey: pick.key,
      flowerName: pick.name,
      grade: pick.rarity || 'COMMON',
      verse: mode === 'invite' ? t('送你一座会开花的小花园！打开我的邀请链接，我们结伴种出第一朵花吧。') : FLOWER_VERSES[0],
      verseIdx: 0,
      theme: 'forest',
    };
    BT.P3.letterDataUrl = '';
    BT.openModal({ type: 'p3FlowerLetter', sizeClass: 'bt-modal-lg' });
    scheduleDrawLetter();
  };

  BT.actions['p3-letter-verse-pick'] = (el) => {
    const d = BT.P3.letterDraft || {};
    const idx = Number(el.dataset.idx || 0);
    d.verseIdx = idx;
    d.verse = FLOWER_VERSES[idx] || FLOWER_VERSES[0];
    BT.P3.letterDraft = d;
    BT.renderModals();
    scheduleDrawLetter();
  };

  BT.actions['p3-letter-theme-pick'] = (el) => {
    const d = BT.P3.letterDraft || {};
    d.theme = el.dataset.theme || 'forest';
    BT.P3.letterDraft = d;
    BT.renderModals();
    scheduleDrawLetter();
  };

  BT.actions['p3-letter-flower-change'] = (el) => {
    const d = BT.P3.letterDraft || {};
    const key = el.value || el.dataset.key || d.flowerKey;
    const f = defaultFlowerChoices().find((x) => x.key === key);
    d.flowerKey = key;
    d.flowerName = el.dataset.name || f?.name || key;
    d.grade = f?.rarity || d.grade;
    BT.P3.letterDraft = d;
    scheduleDrawLetter();
  };

  BT.actions['p3-letter-verse-input'] = (el) => {
    if (!BT.P3.letterDraft) return;
    BT.P3.letterDraft.verse = String(el.value || '').slice(0, 80);
    scheduleDrawLetter();
  };

  BT.actions['p3-letter-download'] = async () => {
    const url = BT.P3.letterDataUrl;
    if (!url) { toast(t('卡片正在绘制，请稍候一秒再点下载'), true); return; }
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = `Bloomtopia花信_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast(t('高清花信卡已保存（1080×1440），可直接分享到微信/微博/小红书！'));
    } catch (e) {
      toast(t('下载失败，请长按图片保存'), true);
    }
  };

  BT.actions['p3-letter-copy-share'] = async () => {
    const d = BT.P3.letterDraft || {};
    const fc = (BT.cache.inviteLadderP3?.friendCode) || '';
    let link = fc ? `https://bloomtopia.online/?invite=${fc}` : 'https://bloomtopia.online/';
    if (!fc) {
      try {
        const inv = await BT.api('GET', '/social/invite');
        if (inv?.inviteLink) link = inv.inviteLink;
      } catch (e) {}
    }
    const text = `💌 ${d.flowerName || ''}｜${d.verse || ''}\n—— 来自 Bloomtopia 的花信\n🌸 来我的花园一起种花（好友码 ${fc || '欢迎来玩'}）：${link}`;
    try {
      await navigator.clipboard.writeText(text);
      toast(t('分享文案与邀请链接已复制！'));
    } catch (e) {
      toast(text);
    }
  };

  BT.modals.p3FlowerLetter = (m) => {
    const d = BT.P3.letterDraft || {};
    const list = defaultFlowerChoices();
    const isInvite = d.mode === 'invite';
    const body = `<div style="display:grid;grid-template-columns:minmax(240px,1.05fr) minmax(240px,1fr);gap:20px;align-items:start" class="p3-letter-layout">
      <div style="text-align:center">
        <div id="p3-letter-preview" style="border-radius:18px;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,.45);border:1px solid rgba(232,199,120,.4);background:#123527;aspect-ratio:3/4;display:flex;align-items:center;justify-content:center">
          <img id="p3-letter-img" alt="${t('花信分享卡预览')}" style="width:100%;height:100%;object-fit:contain;display:block;${BT.P3.letterDataUrl ? '' : 'display:none;'}" />
          <div id="p3-letter-loading" class="bt-muted" style="font-size:12px;${BT.P3.letterDataUrl ? 'display:none;' : ''}">${t('正在装裱你的花信卡片…')}</div>
        </div>
        <div class="bt-muted" style="font-size:11px;margin-top:8px">1080 × 1440 PNG · ${t('自带你的专属好友码与邀请链接印章')}</div>
      </div>
      <div>
        ${isInvite ? `<div style="margin-bottom:12px">
          <label class="bt-muted" style="font-size:12px;display:block;margin-bottom:5px">${t('选一枝你想送出的花')}</label>
          <select class="bt-select p3-letter-flower-select" id="p3-letter-flower-select" style="width:100%">
            ${list.map((f) => `<option value="${esc(f.key)}" data-name="${esc(f.name)}" ${f.key === d.flowerKey ? 'selected' : ''}>${esc(f.name)} · ${rarityZh(f.rarity)}</option>`).join('')}
          </select>
        </div>` : `<div style="margin-bottom:12px;padding:10px 12px;border-radius:10px;background:rgba(232,199,120,.1);font-weight:700;color:var(--bt-gold-bright)">🌸 ${esc(d.flowerName || '')} <span style="font-size:12px;font-weight:400">· ${rarityZh(d.grade)}</span></div>`}
        <label class="bt-muted" style="font-size:12px;display:block;margin-bottom:5px">${t('一句祝福（8 款诗意花语一键填，也可自由改写）')}</label>
        <div class="bt-row" style="flex-wrap:wrap;gap:6px;margin-bottom:8px">
          ${FLOWER_VERSES.map((_, i) => `<button type="button" class="bt-btn bt-btn-xs ${d.verseIdx === i ? 'bt-btn-primary' : ''}" data-ga="p3-letter-verse-pick" data-idx="${i}">${t('花语 {0}', [i + 1])}</button>`).join('')}
        </div>
        <textarea class="bt-input" id="p3-letter-verse-text" rows="3" maxlength="80" style="width:100%;resize:vertical;margin-bottom:12px">${esc(d.verse || '')}</textarea>
        <label class="bt-muted" style="font-size:12px;display:block;margin-bottom:5px">${t('信封与火漆配色')}</label>
        <div class="bt-row" style="gap:8px;flex-wrap:wrap;margin-bottom:14px">
          ${WAX_THEMES.map((th) => `<button type="button" class="bt-btn bt-btn-xs ${d.theme === th.key ? 'bt-btn-primary' : ''}" data-ga="p3-letter-theme-pick" data-theme="${th.key}">${t(th.label)}</button>`).join('')}
        </div>
        <p class="bt-muted" style="font-size:12px;line-height:1.65">${t('分享的「美」与「心意」，而不是广告。朋友点开你的链接即可自动带上邀请码，种出首花你们双方各得结伴礼。')}</p>
      </div>
    </div>`;
    const foot = `<button type="button" class="bt-btn" data-ga="p3-letter-copy-share">📋 ${t('复制分享文案')}</button>
      <button type="button" class="bt-btn bt-btn-primary" data-ga="p3-letter-download" id="p3-letter-download-btn">⬇️ ${t('保存高清花信卡')}</button>`;
    return BT.modalShell(isInvite ? `✉️ ${t('花信 · 结伴邀请卡')}` : `💐 ${t('花信 · 收花纪念明信片')}`, body, foot);
  };

  // 小屏单列适配样式（注入一次）
  const styleTag = document.createElement('style');
  styleTag.textContent = '@media (max-width: 720px) { .p3-letter-layout { grid-template-columns: 1fr !important; } }';
  document.head.appendChild(styleTag);

  function scheduleDrawLetter() {
    const draftSnapshot = { ...(BT.P3.letterDraft || {}) };
    setTimeout(() => {
      // 若用户在这期间又改了参数，仅在最后画一次最新 draft
      drawLetterCard({ ...(BT.P3.letterDraft || {}) });
    }, 90);
    void draftSnapshot;
  }

  function wrapTextLines(ctx, text, maxWidth) {
    const s = String(text || '').trim();
    const lines = [];
    let cur = '';
    for (const ch of s) {
      if (ch === '\n') { lines.push(cur); cur = ''; continue; }
      const test = cur + ch;
      if (ctx.measureText(test).width > maxWidth && cur) {
        lines.push(cur);
        cur = ch;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines.slice(0, 4);
  }

  function drawBouquet(ctx, cx, cy, theme) {
    // 手绘唯美花束（纯 Canvas 贝塞尔路径，零跨域污染，任何环境稳定渲染）
    const stems = [-0.48, -0.22, 0.05, 0.3, 0.54];
    ctx.save();
    ctx.translate(cx, cy);
    // 光晕
    const glow = ctx.createRadialGradient(0, -60, 30, 0, -60, 340);
    glow.addColorStop(0, 'rgba(232,199,120,0.22)');
    glow.addColorStop(1, 'rgba(232,199,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -60, 340, 0, Math.PI * 2);
    ctx.fill();

    // 叶片与花茎
    stems.forEach((off, idx) => {
      const topX = off * 300;
      const topY = -170 + (idx % 2) * 46 + Math.abs(off) * 80;
      ctx.strokeStyle = 'rgba(126, 198, 146, 0.85)';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(off * 70, 210);
      ctx.quadraticCurveTo(topX * 0.35, 30, topX, topY);
      ctx.stroke();
      // 叶子
      const lx = (topX + off * 70) / 2;
      const ly = 70 + idx * 8;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(off > 0 ? -0.6 : 0.6);
      ctx.fillStyle = 'rgba(98, 176, 128, 0.75)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(48, -38, 92, 0);
      ctx.quadraticCurveTo(48, 34, 0, 0);
      ctx.fill();
      ctx.restore();
    });

    // 五朵花（中心大花 + 四朵环绕）
    const blooms = [
      { x: 0, y: -150, r: 120 },
      { x: -150, y: -95, r: 94 },
      { x: 152, y: -88, r: 94 },
      { x: -78, y: -10, r: 86 },
      { x: 88, y: -6, r: 86 },
    ];
    for (const b of blooms) {
      for (let p = 0; p < 6; p += 1) {
        const ang = (p / 6) * Math.PI * 2 + 0.3;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(ang);
        const pg = ctx.createLinearGradient(0, 0, 0, -b.r);
        pg.addColorStop(0, theme.petal2);
        pg.addColorStop(1, theme.petal);
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(b.r * 0.52, -b.r * 0.18, b.r * 0.48, -b.r * 0.92, 0, -b.r);
        ctx.bezierCurveTo(-b.r * 0.48, -b.r * 0.92, -b.r * 0.52, -b.r * 0.18, 0, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = theme.center;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 0.23, 0, Math.PI * 2);
      ctx.fill();
    }

    // 丝带蝴蝶结
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.bezierCurveTo(-90, 100, -105, 190, 0, 158);
    ctx.bezierCurveTo(105, 100, 90, 190, 0, 158);
    ctx.fill();
    ctx.fillRect(-14, 144, 28, 28);
    ctx.restore();
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function drawLetterCard(d) {
    const W = 1080;
    const H = 1440;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const theme = WAX_THEMES.find((x) => x.key === d.theme) || WAX_THEMES[0];

    // 背景渐变
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, theme.bg1);
    bg.addColorStop(1, theme.bg2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 双线金框
    ctx.strokeStyle = 'rgba(232,199,120,0.85)';
    ctx.lineWidth = 3;
    roundRectPath(ctx, 38, 38, W - 76, H - 76, 32);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(232,199,120,0.32)';
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, 56, 56, W - 112, H - 112, 24);
    ctx.stroke();

    // 顶部铭牌
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e8c778';
    ctx.font = '600 26px Georgia, "Songti SC", serif';
    ctx.fillText('B L O O M T O P I A   ·   花 信', W / 2, 134);

    ctx.strokeStyle = 'rgba(232,199,120,0.35)';
    ctx.beginPath();
    ctx.moveTo(200, 162);
    ctx.lineTo(W - 200, 162);
    ctx.stroke();

    // 花束插画
    drawBouquet(ctx, W / 2, 560, theme);

    // 花名与稀有度
    ctx.fillStyle = '#fff1d0';
    ctx.font = '700 58px "Songti SC", "STSong", Georgia, serif';
    ctx.fillText(String(d.flowerName || '星辰花束'), W / 2, 956);

    ctx.fillStyle = 'rgba(232,199,120,0.92)';
    ctx.font = '500 25px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`—  ${rarityZh(d.grade)}  ·  来自花园的心意  —`, W / 2, 1004);

    // 祝福文案换行
    ctx.fillStyle = '#eef6ee';
    ctx.font = '500 36px "Songti SC", "PingFang SC", serif';
    const lines = wrapTextLines(ctx, d.verse || '', W - 260);
    lines.forEach((line, i) => {
      ctx.fillText(line, W / 2, 1094 + i * 56);
    });

    // 落款
    const nick = String(view?.account?.nickname || view?.social?.profile?.nickname || '你的花友').slice(0, 14);
    ctx.fillStyle = 'rgba(220,235,224,0.88)';
    ctx.font = 'italic 29px Georgia, "Songti SC", serif';
    ctx.fillText(`—— 你的花友 ${nick}`, W / 2, 1296);

    // 印章水印与短链（保持低调高级，只占底部一角）
    let code = BT.cache.inviteLadderP3?.friendCode || view?.social?.profile?.friendCode || view?.account?.friendCode || '';
    const linkText = code ? `好友码 ${code}  ·  bloomtopia.online/?invite=${code}` : 'bloomtopia.online  ·  一起来种花';
    ctx.fillStyle = '#e8c778';
    ctx.font = '600 24px "PingFang SC", monospace, sans-serif';
    ctx.fillText(linkText, W / 2, 1364);

    const url = canvas.toDataURL('image/png');
    BT.P3.letterDataUrl = url;
    const img = document.getElementById('p3-letter-img');
    const loading = document.getElementById('p3-letter-loading');
    if (img) { img.src = url; img.style.display = 'block'; }
    if (loading) loading.style.display = 'none';
    // 若打开模态时还没有邀请码，后台补取一次以绘制专属链接印章
    if (!code) {
      try {
        const inv = await BT.api('GET', '/social/invite');
        if (inv?.friendCode && BT.modal?.type === 'p3FlowerLetter') {
          BT.cache.inviteLadderP3 = BT.cache.inviteLadderP3 || inv;
          drawLetterCard(BT.P3.letterDraft || d);
        }
      } catch (e) {}
    }
  }

  // 页面从后台切回前台时补一次手动刷新（后端已做幂等与节流保护）
  document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'p3-letter-verse-text') {
      BT.actions['p3-letter-verse-input'](e.target);
    }
  });
  document.addEventListener('change', (e) => {
    if (e.target && e.target.id === 'p3-letter-flower-select') {
      const sel = e.target;
      const opt = sel.options[sel.selectedIndex];
      BT.actions['p3-letter-flower-change']({ value: sel.value, dataset: { name: opt ? opt.getAttribute('data-name') : '' } });
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (getPendingInvite()) tryAutoBindTick();
    }
  });
})();
