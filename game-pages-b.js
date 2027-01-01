// Bloomtopia Web — Social, Market, Orders & Floristry (Pages B)
(function () {
  const BT = window.BT;
  const t = BT.t;
  const esc = BT.esc;

  // ==========================================================================
  // 1. SOCIAL — Friends, Visit, Feed, Coop, Seed Gifts, Weekly Goals
  // ==========================================================================
  BT.pages.social = function () {
    const sub = BT.sub.social || 'friends';
    if (sub === 'feed') BT.loadModule('socialFeed', () => BT.api('GET', '/social/feed?limit=30'));
    if (sub === 'coop') BT.loadModule('socialCoop', () => BT.api('GET', '/social/coop'));
    if (sub === 'gifts') BT.loadModule('seedGifts', () => BT.api('GET', '/social/seed-gifts/inbox'));
    if (sub === 'weekly') BT.loadModule('circle', () => BT.api('GET', '/social/circle'));

    const soc = view.social || {};
    const profile = soc.profile || {};
    const friends = soc.friends || [];
    const incoming = soc.incomingRequests || [];
    const outgoing = soc.outgoingRequests || [];
    const unreadMsgs = (view.notifications?.notifications || []).filter((n) => !n.read && (n.type === 'FRIEND_REQUEST' || n.type === 'GARDEN_MESSAGE' || n.type === 'GARDEN_WATERED')).length;

    const tabs = [['friends', '好友与拜访'], ['feed', '花友花讯'], ['coop', '花友合作社'], ['gifts', '种子赠礼'], ['weekly', '每周共同目标']];

    let body = '';
    if (sub === 'friends') body = renderFriendsTab(profile, friends, incoming, outgoing);
    else if (sub === 'feed') body = renderFeedTab(BT.cache.socialFeed);
    else if (sub === 'coop') body = renderCoopTab(BT.cache.socialCoop);
    else if (sub === 'gifts') body = renderSeedGiftsTab(BT.cache.seedGifts);
    else body = renderWeeklyGoals(BT.cache.circle);

    return `
      <div class="bt-banner" style="background-image:url('./assets/scenes/pond_t2.jpg')">
        <div>
          <h1>🌿 ${t('好友与邻里')}</h1>
          <p>${t('拜访好友的花园、浇水点赞、互赠花礼与种子，在异乡花屿也能找到温暖的陪伴。')}</p>
        </div>
      </div>
      <div class="bt-seg" style="margin-bottom:18px">
        ${tabs.map(([k, l]) => `<button type="button" class="bt-seg-btn ${sub === k ? 'active' : ''}" data-ga="social-sub" data-sub="${k}">${t(l)}${k === 'friends' && incoming.length ? ` <span class="bt-badge bt-badge-danger">${incoming.length}</span>` : ''}</button>`).join('')}
      </div>
      ${body}`;
  };

  function renderFriendsTab(profile, friends, incoming, outgoing) {
    return `<div style="display:flex;flex-direction:column;gap:18px">
      <div class="bt-grid bt-grid-2">
        <div class="bt-card bt-card-pad">
          <h3 class="bt-card-title" style="font-size:16px;margin-bottom:10px">🔖 ${t('我的花匠名片')}</h3>
          <div class="bt-row" style="justify-content:space-between">
            <div>
              <div style="font-size:14px;font-weight:700">${esc(profile.nickname || view.account?.nickname)}</div>
              <div class="bt-muted" style="font-size:12px">Lv.${profile.level || 1} · ${t('好友码')} <b class="bt-gold-text" style="font-size:16px;letter-spacing:2px">${esc(profile.friendCode || view.account?.friendCode || '—')}</b></div>
            </div>
            <button type="button" class="bt-btn bt-btn-sm" data-ga="copy-friend-code" data-code="${esc(profile.friendCode || view.account?.friendCode || '')}">📋 ${t('复制好友码')}</button>
          </div>
        </div>
        <div class="bt-card bt-card-pad">
          <h3 class="bt-card-title" style="font-size:16px;margin-bottom:10px">➕ ${t('添加好友')}</h3>
          <div class="bt-row" style="flex-wrap:nowrap">
            <input class="bt-input" id="bt-add-friend-code" placeholder="${t('输入对方好友码，如 BLMCTKGS')}" maxlength="16" />
            <button type="button" class="bt-btn bt-btn-primary" data-ga="friend-add" style="flex-shrink:0">${t('发送申请')}</button>
          </div>
          <div class="bt-muted" style="font-size:11.5px;margin-top:6px">${t('把自己的好友码分享给朋友，对方也能在 App 或网页添加你')}</div>
        </div>
      </div>

      ${incoming.length ? `<div class="bt-card bt-card-pad" style="border-color:var(--bt-gold)">
        <h3 class="bt-card-title" style="font-size:15px;margin-bottom:10px">💌 ${t('收到的好友申请')} (${incoming.length})</h3>
        <div class="bt-grid bt-grid-3 bt-grid-mobile-2">
          ${incoming.map((r) => `<div class="bt-card" style="padding:12px">
            <div style="font-weight:700;margin-bottom:8px">${esc(r.nickname)} <span class="bt-muted">Lv.${r.level || 1}</span></div>
            <div class="bt-row" style="gap:6px">
              <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="friend-accept" data-id="${esc(r.id)}">${t('同意')}</button>
              <button type="button" class="bt-btn bt-btn-xs" data-ga="friend-reject" data-id="${esc(r.id)}">${t('拒绝')}</button>
            </div>
          </div>`).join('')}
        </div>
      </div>` : ''}

      <div class="bt-card">
        <div class="bt-card-head"><h3 class="bt-card-title">🌷 ${t('我的好友')} (${friends.length})</h3><span class="bt-muted" style="font-size:12px">${outgoing.length ? `${t('已发出申请')} ${outgoing.length}` : ''}</span></div>
        <div class="bt-card-pad">
          ${friends.length ? `<div class="bt-grid bt-grid-2">${friends.map((f) => {
            const blooms = (f.garden?.flowers || f.garden?.plots || []).length;
            return `<div class="bt-card" style="padding:15px;background:rgba(255,255,255,.03)">
              <div class="bt-between" style="align-items:flex-start">
                <div style="display:flex;gap:10px;align-items:center">
                  <span class="bt-avatar-circle" style="width:42px;height:42px;font-size:18px">${esc((f.nickname || '花').slice(0, 1))}</span>
                  <div>
                    <div style="font-weight:700;font-size:14.5px">${esc(f.nickname)} <span class="bt-badge">Lv.${f.level || 1}</span></div>
                    <div class="bt-muted" style="font-size:11.5px">${t('花园被赞 {0} 次', [f.likeCount || 0])}${f.signature ? ' · ' + esc(f.signature) : ''}</div>
                  </div>
                </div>
              </div>
              <div class="bt-row" style="margin-top:12px;gap:6px">
                <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="friend-visit" data-id="${esc(f.playerId)}" data-name="${esc(f.nickname)}">🏡 ${t('拜访花园')}</button>
                <button type="button" class="bt-btn bt-btn-xs" data-ga="friend-water" data-id="${esc(f.playerId)}" ${f.canWater === false ? 'disabled' : ''}>💧 ${f.canWater === false ? t('已浇水') : t('浇水')}</button>
                <button type="button" class="bt-btn bt-btn-xs" data-ga="friend-like" data-id="${esc(f.playerId)}" ${f.canLike === false ? 'disabled' : ''}>❤️ ${f.canLike === false ? t('已赞') : t('点赞')}</button>
                <button type="button" class="bt-btn bt-btn-xs bt-btn-ghost" data-ga="friend-remove" data-id="${esc(f.playerId)}">${t('删除')}</button>
              </div>
            </div>`;
          }).join('')}</div>` : `<div class="bt-empty">${t('还没有好友。添加一位花匠，去他的花园串门浇水吧！')}</div>`}
        </div>
      </div>
    </div>`;
  }

  function renderFeedTab(data) {
    if (!data) return `<div class="bt-skeleton" style="height:200px"></div>`;
    if (data.__error) return `<div class="bt-empty">${esc(data.__error)}</div>`;
    const items = data.items || data.feed || [];
    const typeText = { DISCOVER: '发现新品种', HARVEST: '收获花朵', LEGENDARY: '顶级收获', LEVEL: '等级提升', ORDER: '完成订单', BREED: '杂交成果' };
    return `<div class="bt-grid bt-grid-2">${items.length ? items.map((it) => {
      const actor = it.actor || {};
      const txt = it.text || it.message || it.title || `${actor.nickname || '花匠'} ${it.flowerName ? '与「' + it.flowerName + '」' : ''} ${typeText[it.type] || ''}`;
      return `<div class="bt-card bt-card-pad">
        <div class="bt-between">
          <div style="display:flex;gap:10px;align-items:center">
            <span class="bt-avatar-circle">${it.flowerKey ? BT.avatar(it.flowerKey, { size: 32 }) : '🌸'}</span>
            <div>
              <div style="font-weight:700;font-size:13.5px">${esc(actor.nickname || it.nickname || '花匠')}</div>
              <div class="bt-muted" style="font-size:11px">${esc(it.createdAt ? new Date(it.createdAt).toLocaleString(BT.isEn() ? 'en-US' : 'zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '')} · ${esc(it.type || '')}</div>
            </div>
          </div>
          <button type="button" class="bt-btn bt-btn-xs ${it.liked ? 'bt-btn-primary' : ''}" data-ga="feed-like" data-key="${esc(it.feedKey || it.id || '')}">❤️ ${it.likeCount || 0}</button>
        </div>
        <p style="margin:10px 0 0;font-size:13px;color:var(--bt-text-dim)">${esc(typeof txt === 'string' ? txt : JSON.stringify(it))}</p>
      </div>`;
    }).join('') : `<div class="bt-empty" style="grid-column:1/-1">${t('花讯频道还很安静，添加好友后这里会热闹起来')}</div>`}</div>`;
  }

  function renderCoopTab(data) {
    if (!data) return `<div class="bt-skeleton" style="height:160px"></div>`;
    if (data.__error) return `<div class="bt-empty">${esc(data.__error)}</div>`;
    const coop = data.coop;
    if (!coop) {
      return `<div class="bt-grid bt-grid-2">
        <div class="bt-card bt-card-pad" style="text-align:center">
          <div style="font-size:38px;margin-bottom:10px">🏡</div>
          <h3 style="margin:0 0 8px;color:var(--bt-gold-bright)">${t('创建花友合作社')}</h3>
          <input class="bt-input" id="bt-coop-name" placeholder="${t('合作社名称')}" maxlength="20" style="margin-bottom:10px" />
          <button type="button" class="bt-btn bt-btn-primary" data-ga="coop-create">${t('创建')}</button>
        </div>
        <div class="bt-card bt-card-pad" style="text-align:center">
          <div style="font-size:38px;margin-bottom:10px">🤝</div>
          <h3 style="margin:0 0 8px;color:var(--bt-gold-bright)">${t('加入已有合作社')}</h3>
          <input class="bt-input" id="bt-coop-code" placeholder="${t('输入合作社邀请码')}" maxlength="20" style="margin-bottom:10px" />
          <button type="button" class="bt-btn bt-btn-primary" data-ga="coop-join">${t('加入')}</button>
        </div>
      </div>`;
    }
    const goal = data.weeklyGoal || {};
    const members = coop.members || [];
    const stocks = (view.flowers?.inventory?.items || []);
    return `<div class="bt-card bt-card-pad">
      <div class="bt-between">
        <div>
          <h3 style="font-family:var(--bt-serif);font-size:20px;margin:0;color:var(--bt-gold-bright)">${esc(coop.name)}</h3>
          <div class="bt-muted" style="font-size:12px;margin-top:4px">${t('邀请码')}：<b>${esc(coop.code || '')}</b> · ${t('成员')} ${members.length}/${data.maxMembers || 20}</div>
        </div>
        <button type="button" class="bt-btn bt-btn-sm bt-btn-ghost" data-ga="coop-leave">${t('退出合作社')}</button>
      </div>
      ${goal.target ? `<div style="margin:14px 0;padding:13px;border-radius:14px;background:rgba(232,199,120,.08)">
        <div class="bt-between" style="font-size:13px;margin-bottom:6px"><span>🎯 ${t('本周共同目标')}：${esc(goal.title || '')}</span><b>${goal.progress || 0}/${goal.target}</b></div>
        <div class="bt-progress gold"><i style="width:${Math.min(100, ((goal.progress || 0) / goal.target) * 100)}%"></i></div>
      </div>` : ''}
      <div class="bt-card-title" style="font-size:14px;margin-bottom:8px">${t('贡献花朵加速周目标')}</div>
      ${stocks.length ? `<div class="bt-row">${stocks.slice(0, 12).map((s) => `<button type="button" class="bt-btn bt-btn-xs" data-ga="coop-contribute" data-flower="${esc(s.flowerKey)}">${esc(s.flowerName)} ×1</button>`).join('')}</div>` : `<div class="bt-muted" style="font-size:12px">${t('收获花朵后即可为合作社贡献')}</div>`}
      ${members.length ? `<div style="margin-top:16px" class="bt-grid bt-grid-3">${members.slice(0, 18).map((m) => `<div style="padding:10px;border-radius:12px;background:rgba(255,255,255,.04);font-size:12.5px">🌿 ${esc(m.nickname || m.name || m)}</div>`).join('')}</div>` : ''}
    </div>`;
  }

  function renderSeedGiftsTab(data) {
    const inbox = (data && (data.items || data.gifts || data.inbox || data.direct || [])) || [];
    const seeds = (view.breeding?.seeds || []).filter((s) => !s.consumedAt);
    return `<div class="bt-grid bt-grid-2">
      <div class="bt-card bt-card-pad">
        <h3 class="bt-card-title" style="font-size:16px;margin-bottom:10px">🎁 ${t('生成种子礼物码')}</h3>
        <p class="bt-muted" style="font-size:12px;margin-bottom:10px">${t('把一颗专属种子打包成礼物码，发给朋友即可领取')}</p>
        ${seeds.length ? `<div class="bt-row" style="flex-wrap:nowrap">
          <select class="bt-select" id="bt-seed-gift-select">${seeds.map((s) => `<option value="${esc(s.id)}">${esc(BT.flowerTitle(s.speciesKey, s.speciesName))}${s.grade ? ' · ' + BT.gradeName(s.grade) : ''}</option>`).join('')}</select>
          <button type="button" class="bt-btn bt-btn-primary" data-ga="seed-gift-code" style="flex-shrink:0">${t('生成礼物码')}</button>
        </div>` : `<div class="bt-empty">${t('暂无未使用的专属种子')}</div>`}
      </div>
      <div class="bt-card bt-card-pad">
        <h3 class="bt-card-title" style="font-size:16px;margin-bottom:10px">📮 ${t('领取礼物码')}</h3>
        <div class="bt-row" style="flex-wrap:nowrap">
          <input class="bt-input" id="bt-claim-gift-code" placeholder="${t('输入朋友发给你的礼物码')}" />
          <button type="button" class="bt-btn bt-btn-primary" data-ga="seed-gift-claim-code" style="flex-shrink:0">${t('领取')}</button>
        </div>
      </div>
      <div class="bt-card" style="grid-column:1/-1">
        <div class="bt-card-head"><h3 class="bt-card-title">📥 ${t('收到的种子礼物')}</h3></div>
        <div class="bt-card-pad">
          ${Array.isArray(inbox) && inbox.length ? inbox.map((g) => `<div class="bt-between" style="padding:10px;border-bottom:1px solid rgba(255,255,255,.06)">
            <span>${esc(g.flowerName || g.speciesName || g.title || g.senderName || '种子礼物')}</span>
            <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="seed-gift-claim-direct" data-id="${esc(g.id || '')}">${t('领取')}</button>
          </div>`).join('') : `<div class="bt-empty">${t('暂时没有待领取的种子礼物')}</div>`}
        </div>
      </div>
    </div>`;
  }

  function renderWeeklyGoals(data) {
    const goals = data?.weeklyGoals?.goals || [];
    return `<div class="bt-grid bt-grid-3">
      ${goals.map((g) => `<div class="bt-card bt-card-pad">
        <div style="font-weight:700;font-size:15px;color:var(--bt-gold-bright)">🤝 ${esc(g.title)}</div>
        <p class="bt-muted" style="font-size:12px;margin:6px 0 10px">${esc(g.description || '')}</p>
        <div class="bt-progress gold" style="margin-bottom:6px"><i style="width:${Math.min(100, ((g.progress || 0) / Math.max(1, g.target || 1)) * 100)}%"></i></div>
        <div class="bt-between" style="margin-bottom:10px"><span class="bt-muted" style="font-size:11px">${g.progress || 0}/${g.target}</span>${BT.rewardHtml(g.rewards, true)}</div>
        <button type="button" class="bt-btn bt-btn-xs bt-btn-primary bt-btn-block" data-ga="weekly-goal-claim" data-key="${esc(g.key)}" ${!g.canClaim ? 'disabled' : ''}>${g.claimed ? t('已领取') : t('领取奖励')}</button>
      </div>`).join('')}
      <div class="bt-card bt-card-pad" style="grid-column:1/-1">
        <h4 style="margin:0 0 10px;color:var(--bt-gold-bright)">${t('邀请新花匠')}</h4>
        <p class="bt-muted" style="font-size:12px">${t('分享你的专属邀请链接给新朋友，双方都能获得额外奖励。')}</p>
        <div class="bt-row">
          <button type="button" class="bt-btn bt-btn-sm" data-ga="copy-invite">🔗 ${t('复制邀请链接')}</button>
          <input class="bt-input" id="bt-bind-invite-code" placeholder="${t('填写邀请人的邀请码')}" style="max-width:230px" />
          <button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="bind-invite">${t('绑定邀请码')}</button>
        </div>
      </div>
    </div>`;
  }

  // Visit friend garden modal
  BT.modals.visitFriend = (m) => {
    const data = m.data;
    const msgData = m.messages;
    if (!data) return BT.modalShell(t('拜访花园'), `<div class="bt-skeleton" style="height:240px"></div>`, `<button type="button" class="bt-btn" data-ga="close-modal">${t('关闭')}</button>`);
    const friend = data.friend || data;
    const g = friend.garden || {};
    const plots = g.plots || [];
    const bg = sceneBackgroundUrl('main', 1, false);
    const miniNodes = plots.filter((p) => p.placedPotKey || p.job).slice(0, 12).map((p) => {
      const pos = plotNormalizedPosition(p);
      const pt = lawnPointPercent('main', pos.nx, pos.ny);
      const pk = p.placedPotKey ? BT.potEntry(p.placedPotKey) : null;
      return `<div style="position:absolute;left:${pt.left}%;top:${pt.top}%;transform:translate(-50%,-100%);width:84px;display:flex;flex-direction:column;align-items:center;pointer-events:none">
        ${p.job ? `<div style="width:76px;height:80px;margin-bottom:-24px;z-index:2">${flowerSvg(p.job.flowerKey, { stage: p.job.state === 'READY' ? 'bloom' : 'bud', animated: true })}</div>` : ''}
        ${pk ? `<img src="${BT.potImg(pk.key)}" style="width:68px;position:relative;z-index:3" alt="" />` : ''}
      </div>`;
    }).join('');
    const messages = (msgData && msgData.messages) || [];
    const body = `
      <div style="position:relative;height:280px;border-radius:18px;overflow:hidden;background-image:url('${bg}');background-size:cover;background-position:center;margin-bottom:14px;border:1px solid rgba(232,199,120,.25)">
        ${miniNodes || `<div style="display:grid;place-items:center;height:100%" class="bt-muted">${t('Ta 的花园正在安静等待花开')}</div>`}
      </div>
      <div class="bt-row" style="gap:8px;margin-bottom:16px">
        <button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="friend-water" data-id="${esc(friend.playerId || m.playerId)}" ${friend.canWater === false ? 'disabled' : ''}>💧 ${friend.canWater === false ? t('今日已浇水') : t('帮忙浇水')}</button>
        <button type="button" class="bt-btn bt-btn-sm" data-ga="friend-like" data-id="${esc(friend.playerId || m.playerId)}" ${friend.canLike === false ? 'disabled' : ''}>❤️ ${friend.canLike === false ? t('已点赞') : t('点个赞')}</button>
      </div>
      <div style="font-weight:700;font-size:13.5px;margin-bottom:8px;color:var(--bt-gold-bright)">💬 ${t('花园留言板')}</div>
      <div style="max-height:170px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;margin-bottom:10px">
        ${messages.length ? messages.map((msg) => `<div style="padding:9px 12px;border-radius:12px;background:rgba(255,255,255,.04);font-size:12.5px">
          <b class="bt-gold-text">${esc(msg.authorNickname || '花匠')}</b>：<span>${esc(msg.content || '')}</span>
        </div>`).join('') : `<div class="bt-muted" style="font-size:12px">${t('还没有留言，写下第一句问候吧')}</div>`}
      </div>
      <div class="bt-row" style="flex-wrap:nowrap">
        <input class="bt-input" id="bt-visit-msg" placeholder="${t('写下你的拜访留言…')}" maxlength="120" />
        <button type="button" class="bt-btn bt-btn-primary" data-ga="visit-send-msg" data-id="${esc(friend.playerId || m.playerId)}" style="flex-shrink:0">${t('发送')}</button>
      </div>`;
    return BT.modalShell(`${esc(friend.nickname || m.name || '')} · ${t('的花园')}`, body, `<button type="button" class="bt-btn" data-ga="close-modal">${t('离开花园')}</button>`);
  };

  async function openVisit(playerId, name) {
    BT.openModal({ type: 'visitFriend', playerId, name, data: null, messages: null });
    const [data, messages] = await Promise.all([
      BT.api('GET', `/social/friends/${encodeURIComponent(playerId)}/garden`).catch(() => null),
      apiAdapter.getGardenMessages(playerId).catch(() => null),
    ]);
    if (BT.modal && BT.modal.type === 'visitFriend' && BT.modal.playerId === playerId) {
      BT.modal.data = data || { friend: { nickname: name, playerId } };
      BT.modal.messages = messages;
      BT.renderModals();
    }
    BT.loadCoreExtras(true).then(() => BT.renderHUD());
  }

  // Social actions
  BT.actions['social-sub'] = (el) => { BT.sub.social = el.dataset.sub; BT.renderContent(); };
  BT.actions['copy-friend-code'] = async (el) => {
    const code = el.dataset.code;
    try { await navigator.clipboard.writeText(code); toast(t('好友码 {0} 已复制', [code])); } catch (e) { toast(t('你的好友码：{0}', [code])); }
  };
  BT.actions['friend-add'] = async () => {
    const code = document.getElementById('bt-add-friend-code')?.value.trim();
    if (!code) { toast(t('请输入好友码'), true); return; }
    await BT.act(() => apiAdapter.sendFriendRequest(code), t('好友申请已发送'));
  };
  BT.actions['friend-accept'] = (el) => BT.act(() => apiAdapter.acceptFriendRequest(el.dataset.id), t('已成为好友！'));
  BT.actions['friend-reject'] = (el) => BT.act(() => apiAdapter.rejectFriendRequest(el.dataset.id), t('已拒绝该申请'));
  BT.actions['friend-remove'] = (el) => BT.act(() => apiAdapter.removeFriend(el.dataset.id), t('已解除好友关系'));
  BT.actions['friend-water'] = async (el) => {
    await BT.act(() => apiAdapter.waterFriend(el.dataset.id), t('已帮好友浇水 💧'), { keepModal: true });
    if (BT.modal?.type === 'visitFriend') openVisit(BT.modal.playerId, BT.modal.name);
  };
  BT.actions['friend-like'] = async (el) => {
    await BT.act(() => apiAdapter.likeFriend(el.dataset.id), t('已为好友花园点赞 ❤️'), { keepModal: true });
    if (BT.modal?.type === 'visitFriend') openVisit(BT.modal.playerId, BT.modal.name);
  };
  BT.actions['friend-visit'] = (el) => openVisit(el.dataset.id, el.dataset.name);
  BT.actions['visit-send-msg'] = async (el) => {
    const input = document.getElementById('bt-visit-msg');
    const content = (input?.value || '').trim();
    if (!content) return;
    const pid = el.dataset.id;
    await BT.act(() => apiAdapter.sendGardenMessage(pid, content), t('留言已送达'), { keepModal: true });
    openVisit(pid, BT.modal?.name);
  };
  BT.actions['feed-like'] = (el) => BT.act(() => BT.api('POST', '/social/feed/like', { feedKey: el.dataset.key }), null, { after: () => BT.ensure('socialFeed', () => BT.api('GET', '/social/feed?limit=30'), { force: true }) }).then(() => BT.renderAll());
  BT.actions['coop-create'] = () => BT.act(() => BT.api('POST', '/social/coop', { name: document.getElementById('bt-coop-name')?.value.trim() }), t('合作社已创建'), { after: () => BT.ensure('socialCoop', () => BT.api('GET', '/social/coop'), { force: true }) }).then(() => BT.renderAll());
  BT.actions['coop-join'] = () => BT.act(() => BT.api('POST', '/social/coop/join', { code: document.getElementById('bt-coop-code')?.value.trim() }), t('已加入合作社'), { after: () => BT.ensure('socialCoop', () => BT.api('GET', '/social/coop'), { force: true }) }).then(() => BT.renderAll());
  BT.actions['coop-leave'] = () => BT.act(() => BT.api('POST', '/social/coop/leave', {}), t('已退出合作社'), { after: () => BT.ensure('socialCoop', () => BT.api('GET', '/social/coop'), { force: true }) }).then(() => BT.renderAll());
  BT.actions['coop-contribute'] = (el) => BT.act(() => BT.api('POST', '/social/coop/contribute', { flowerKeys: [el.dataset.flower] }), t('贡献成功，谢谢你的慷慨！'), { after: () => BT.ensure('socialCoop', () => BT.api('GET', '/social/coop'), { force: true }) }).then(() => BT.renderAll());
  BT.actions['seed-gift-code'] = async () => {
    const seedId = document.getElementById('bt-seed-gift-select')?.value;
    if (!seedId) return;
    const res = await BT.act(() => BT.api('POST', '/social/seed-gifts', { seedId }), null);
    if (res) BT.openModal({ type: 'simpleHtml', title: t('种子礼物码已生成'), html: `<div style="text-align:center;padding:12px 0"><p class="bt-muted">${t('把下面这段代码发给朋友，TA 在「好友 → 种子赠礼」输入即可领取：')}</p><div style="font-size:28px;font-weight:800;letter-spacing:3px;color:var(--bt-gold-bright);margin:14px 0">${esc(res.code || '')}</div><button type="button" class="bt-btn bt-btn-sm" data-ga="copy-text" data-text="${esc(res.code || '')}">📋 ${t('复制代码')}</button></div>` });
  };
  BT.actions['seed-gift-claim-code'] = () => BT.act(() => BT.api('POST', `/social/seed-gifts/${encodeURIComponent(document.getElementById('bt-claim-gift-code')?.value.trim() || '')}/claim`, {}), t('种子礼物领取成功！'));
  BT.actions['seed-gift-claim-direct'] = (el) => BT.act(() => BT.api('POST', `/social/seed-gifts/direct/${encodeURIComponent(el.dataset.id)}/claim`, {}), t('礼物已领取'), { after: () => BT.ensure('seedGifts', () => BT.api('GET', '/social/seed-gifts/inbox'), { force: true }) }).then(() => BT.renderAll());
  BT.actions['copy-text'] = async (el) => { try { await navigator.clipboard.writeText(el.dataset.text); toast(t('已复制')); } catch (e) { toast(el.dataset.text); } };
  BT.actions['weekly-goal-claim'] = (el) => BT.act(() => BT.api('POST', `/social/weekly-goals/${encodeURIComponent(el.dataset.key)}/claim`, {}), t('每周目标奖励已领取'), { after: () => BT.ensure('circle', () => BT.api('GET', '/social/circle'), { force: true }) }).then(() => BT.renderAll());
  BT.actions['copy-invite'] = async () => {
    const code = view.social?.profile?.friendCode || '';
    const url = `https://bloomtopia.online/?invite=${code}`;
    try { await navigator.clipboard.writeText(url); toast(t('邀请链接已复制')); } catch (e) { toast(url); }
  };
  BT.actions['bind-invite'] = () => BT.act(() => BT.api('POST', '/social/invite/bind', { code: document.getElementById('bt-bind-invite-code')?.value.trim() }), t('邀请码绑定成功'));

  // ==========================================================================
  // 2. LEADERBOARD
  // ==========================================================================
  BT.pages.leaderboard = function () {
    const type = BT.sub.lbType || 'level';
    BT.loadModule(`lb_${type}`, () => BT.api('GET', `/leaderboard?type=${type}&scope=global`));
    const data = BT.cache[`lb_${type}`];
    const entries = (data && data.entries) || [];
    const meta = { level: ['等级榜', 'XP'], codex: ['图鉴榜', '种'], orders: ['订单榜', '单'], harvest: ['收获榜', '次'] };
    return `<div class="bt-page-head">
        <div><h1 class="bt-page-title">🏆 ${t('花匠排行榜')}</h1><p class="bt-page-desc">${t('与全服花匠一较高下，看看谁的花园最繁盛。')}</p></div>
      </div>
      <div class="bt-seg" style="margin-bottom:18px">
        ${Object.keys(meta).map((k) => `<button type="button" class="bt-seg-btn ${type === k ? 'active' : ''}" data-ga="lb-type" data-type="${k}">${t(meta[k][0])}</button>`).join('')}
      </div>
      <div class="bt-card">
        ${data ? entries.map((e) => `<div class="bt-between" style="padding:13px 20px;border-bottom:1px solid rgba(255,255,255,.06);background:${e.isMe ? 'rgba(232,199,120,.12)' : 'transparent'}">
          <div style="display:flex;align-items:center;gap:14px">
            <span style="width:30px;text-align:center;font-weight:800;font-size:${e.rank <= 3 ? 20 : 14}px;color:${e.rank === 1 ? '#f7e3ac' : e.rank === 2 ? '#e3e8ef' : e.rank === 3 ? '#e5a97a' : 'var(--bt-muted)'}">${e.rank <= 3 ? ['🥇', '🥈', '🥉'][e.rank - 1] : e.rank}</span>
            <span style="font-weight:${e.isMe ? 800 : 600}">${esc(e.nickname)} ${e.isMe ? `<span class="bt-badge bt-badge-gold">${t('我')}</span>` : ''}</span>
          </div>
          <span class="bt-gold-text" style="font-weight:700">${BT.num(e.value)} ${t(meta[type][1])}</span>
        </div>`).join('') : `<div class="bt-card-pad"><div class="bt-skeleton" style="height:200px"></div></div>`}
      </div>`;
  };
  BT.actions['lb-type'] = (el) => { BT.sub.lbType = el.dataset.type; BT.renderContent(); };

  // ==========================================================================
  // 3. FLOWER MARKET (Inventory sell/decompose, Listings, Auctions, Gifts)
  // ==========================================================================
  BT.pages.market = function () {
    const sub = BT.sub.market || 'inventory';
    const inv = view.flowers?.inventory?.items || [];
    const market = view.flowers?.market || {};
    const tabs = [['inventory', '我的花库'], ['listings', '集市挂牌'], ['auctions', '传说拍卖行'], ['gifts', '鲜花赠礼']];
    let content = '';
    if (sub === 'inventory') content = renderMarketInventory(inv, view.flowers?.inventory?.summary);
    else if (sub === 'listings') content = renderListings(market);
    else if (sub === 'auctions') content = renderAuctions(market);
    else content = renderFlowerGifts(view.flowers?.gifts);

    return `
      <div class="bt-banner" style="background-image:url('./assets/scenes/main_t2.jpg')">
        <div><h1>🌹 ${t('鲜花集市')}</h1><p>${t('把精心培育的花朵卖给花店、分解为星辰，或与其他花匠自由交易。')}</p></div>
      </div>
      <div class="bt-seg" style="margin-bottom:18px">
        ${tabs.map(([k, l]) => `<button type="button" class="bt-seg-btn ${sub === k ? 'active' : ''}" data-ga="market-sub" data-sub="${k}">${t(l)}</button>`).join('')}
      </div>
      ${content}`;
  };

  function renderMarketInventory(items, summary) {
    return `<div class="bt-card">
      <div class="bt-card-head">
        <div><h3 class="bt-card-title">🧺 ${t('分级花库')}</h3><div class="bt-card-sub">${t('共 {0} 朵花 · 参考总价约 {1} 金币', [summary?.totalBlooms || 0, summary?.totalValue || 0])}</div></div>
        ${items.length ? `<button type="button" class="bt-btn bt-btn-sm" data-ga="flower-sell-batch">${t('一键出售普通花')}</button>` : ''}
      </div>
      <div class="bt-card-pad">
        ${items.length ? `<div class="bt-grid bt-grid-3 bt-grid-mobile-2">${items.map((it) => `<div class="bt-card" style="padding:14px;background:rgba(255,255,255,.03)">
          <div style="display:flex;gap:10px;align-items:center">
            ${BT.avatar(it.flowerKey, { size: 52, grade: it.grade })}
            <div>
              <div style="font-weight:700;font-size:13.5px;color:var(--bt-gold-bright)">${esc(BT.flowerTitle(it.flowerKey, it.flowerName))}</div>
              <div class="bt-row" style="gap:5px;margin-top:3px">${BT.gradeBadge(it.grade)}<span class="bt-badge">×${it.quantity}</span></div>
            </div>
          </div>
          <div class="bt-muted" style="font-size:11.5px;margin:10px 0">单价 ${BT.curSymbol('coins')}${it.unitPrice} · ${t('总价值')} ${BT.curSymbol('coins')}${it.totalValue}</div>
          <div class="bt-row" style="gap:5px">
            <button type="button" class="bt-btn bt-btn-xs" data-ga="flower-sell" data-key="${it.flowerKey}" data-grade="${it.grade}" data-max="${it.quantity}" ${!it.canSell ? 'disabled' : ''}>${t('出售')}</button>
            ${it.canDecompose ? `<button type="button" class="bt-btn bt-btn-xs" data-ga="flower-decompose" data-key="${it.flowerKey}" data-grade="${it.grade}">✦ ${t('分解')}</button>` : ''}
            ${it.canMarket ? `<button type="button" class="bt-btn bt-btn-xs bt-btn-ghost" data-ga="listing-modal" data-key="${it.flowerKey}" data-grade="${it.grade}" data-max="${it.quantity}">${t('挂牌')}</button>` : ''}
            ${it.canAuction ? `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="auction-modal" data-key="${it.flowerKey}">${t('拍卖')}</button>` : ''}
          </div>
        </div>`).join('')}</div>` : `<div class="bt-empty">${t('花库里还没有分级花朵。去花园收获成熟的花，就能在这里出售或交易啦！')}</div>`}
      </div>
    </div>`;
  }

  function renderListings(mk) {
    const all = [...(mk.listings || []), ...(mk.myListings || [])];
    const uniq = []; const seen = new Set();
    all.forEach((l) => { if (!seen.has(l.id)) { seen.add(l.id); uniq.push(l); } });
    return `<div class="bt-card bt-card-pad">
      <div class="bt-muted" style="margin-bottom:12px;font-size:12px">${t('高级（绿）与稀有（蓝）品级的花朵可以在集市挂牌交易，手续费 5%。')}</div>
      ${uniq.length ? `<div class="bt-grid bt-grid-3 bt-grid-mobile-2">${uniq.map((l) => `<div class="bt-card" style="padding:14px">
        <div class="bt-row" style="gap:8px;margin-bottom:8px">${BT.avatar(l.flowerKey, { size: 40, grade: l.grade })}<div><b>${esc(BT.flowerTitle(l.flowerKey, l.flowerName))}</b><div class="bt-muted" style="font-size:11px">${l.sellerName || ''} · ${l.quantity} ${t('朵')}</div></div></div>
        <div class="bt-between"><span class="bt-gold-text" style="font-weight:700">${BT.curSymbol('coins')} ${l.askPrice || l.unitPrice || l.totalPrice}</span>
        ${l.isMine || l.mine ? `<button type="button" class="bt-btn bt-btn-xs" data-ga="listing-cancel" data-id="${esc(l.id)}">${t('下架')}</button>` : `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="listing-buy" data-id="${esc(l.id)}">${t('购买')}</button>`}</div>
      </div>`).join('')}</div>` : `<div class="bt-empty">${t('当前集市暂无挂牌商品')}</div>`}
    </div>`;
  }

  function renderAuctions(mk) {
    const all = [...(mk.auctions || []), ...(mk.myAuctions || [])];
    const uniq = []; const seen = new Set();
    all.forEach((a) => { if (!seen.has(a.id)) { seen.add(a.id); uniq.push(a); } });
    return `<div class="bt-card bt-card-pad">
      <div class="bt-muted" style="margin-bottom:12px;font-size:12px">${t('顶级（金）品级花卉专属拍卖场，价高者得。')}</div>
      ${uniq.length ? `<div class="bt-grid bt-grid-3 bt-grid-mobile-2">${uniq.map((a) => `<div class="bt-card" style="padding:15px">
        <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px">${BT.avatar(a.flowerKey, { size: 48, grade: 'LEGENDARY' })}<div><b>${esc(BT.flowerTitle(a.flowerKey, a.flowerName))}</b><div class="bt-muted" style="font-size:11px">${t('卖家：')}${esc(a.sellerName || '')}</div></div></div>
        <div class="bt-muted" style="font-size:12px">${t('当前出价')}</div>
        <div class="bt-gold-text" style="font-size:20px;font-weight:800;margin-bottom:6px">${BT.curSymbol('coins')} ${a.currentPrice || a.minNextBid || a.startPrice}</div>
        <div class="bt-muted" style="font-size:11px;margin-bottom:10px">${t('下次最低出价')}：${a.minNextBid} · <span data-bt-finish="${new Date(a.endsAt).getTime()}" data-bt-self="1"><span data-bt-count>${BT.dur(new Date(a.endsAt).getTime() - BT.now())}</span></span></div>
        <div class="bt-row" style="gap:6px">
          <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="auction-bid-modal" data-id="${esc(a.id)}" data-min="${a.minNextBid}">${t('出价竞拍')}</button>
          ${a.mine || a.isMine ? `<button type="button" class="bt-btn bt-btn-xs" data-ga="auction-cancel" data-id="${esc(a.id)}">${t('撤拍')}</button>` : ''}
        </div>
      </div>`).join('')}</div>` : `<div class="bt-empty">${t('暂无进行中的拍卖会 —— 培育出顶级（金色）花朵后可在此发起拍卖')}</div>`}
    </div>`;
  }

  function renderFlowerGifts(gifts) {
    const rec = gifts?.received?.gifts || [];
    const sent = gifts?.sent?.gifts || [];
    const inv = view.flowers?.inventory?.items || [];
    return `<div style="display:flex;flex-direction:column;gap:18px">
      <div class="bt-card bt-card-pad">
        <h3 class="bt-card-title" style="font-size:16px;margin-bottom:10px">💐 ${t('给朋友寄一束花礼')}</h3>
        ${inv.length && (view.social?.friends || []).length ? `<div class="bt-row">
          <select class="bt-select" id="bt-gift-flower" style="max-width:260px">${inv.map((it, i) => `<option value="${i}">${esc(it.flowerName)} · ${it.gradeName} (×${it.quantity})</option>`).join('')}</select>
          <select class="bt-select" id="bt-gift-friend" style="max-width:200px">${(view.social?.friends || []).map((f) => `<option value="${esc(f.playerId)}">${esc(f.nickname)}</option>`).join('')}</select>
          <input class="bt-input" id="bt-gift-msg" placeholder="${t('附上一句祝福（可选）')}" style="max-width:220px" />
          <button type="button" class="bt-btn bt-btn-primary" data-ga="flower-gift-send">${t('寄出花礼')}</button>
        </div>` : `<div class="bt-muted" style="font-size:12.5px">${t('寄出花礼需要花库中有花朵，并且至少拥有一位好友。')}</div>`}
      </div>
      <div class="bt-grid bt-grid-2">
        <div class="bt-card"><div class="bt-card-head"><h3 class="bt-card-title">📥 ${t('收到的花礼')}</h3></div><div class="bt-card-pad">
          ${rec.length ? rec.map((g) => `<div class="bt-between" style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06)">
            <div><b>${esc(g.flowerName)}</b> ×${g.quantity} <span class="bt-muted">来自 ${esc(g.senderName)}</span>${g.message ? `<div class="bt-muted" style="font-size:11px">“${esc(g.message)}”</div>` : ''}</div>
            ${g.status === 'PENDING' || !g.claimedAt && g.status !== 'CLAIMED' ? `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="flower-gift-claim" data-id="${esc(g.id)}">${t('领取')}</button>` : `<span class="bt-badge">${t('已领取')}</span>`}
          </div>`).join('') : `<div class="bt-muted" style="font-size:12px">${t('暂无收到的花礼')}</div>`}
        </div></div>
        <div class="bt-card"><div class="bt-card-head"><h3 class="bt-card-title">📤 ${t('寄出的花礼')}</h3></div><div class="bt-card-pad">
          ${sent.length ? sent.map((g) => `<div style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:12.5px">${esc(g.flowerName)} ×${g.quantity} → <b>${esc(g.recipientName)}</b> <span class="bt-badge" style="margin-left:6px">${esc(g.status || '')}</span></div>`).join('') : `<div class="bt-muted" style="font-size:12px">${t('还没有寄出过花礼')}</div>`}
        </div></div>
      </div>
    </div>`;
  }

  BT.modals.listingForm = (m) => {
    const body = `<label class="bt-label">${t('挂牌单价（金币）')}</label><input class="bt-input" id="bt-list-price" type="number" value="${m.unitPrice * 2 || 100}" min="1" />
      <div class="bt-muted" style="font-size:12px;margin-top:8px">${t('数量')}：1 · ${t('最多')} ${m.max} · 挂牌商品 72 小时内有效</div>`;
    return BT.modalShell(t('发布集市挂牌'), body, `<button type="button" class="bt-btn" data-ga="close-modal">${t('取消')}</button><button type="button" class="bt-btn bt-btn-primary" data-ga="listing-create" data-key="${esc(m.flowerKey)}" data-grade="${m.grade}">${t('确认上架')}</button>`);
  };
  BT.modals.auctionForm = (m) => {
    const body = `<label class="bt-label">${t('起拍价（金币）')}</label><input class="bt-input" id="bt-auction-price" type="number" value="7200" min="1" />
      <label class="bt-label" style="margin-top:12px">${t('拍卖时长（小时）')}</label><input class="bt-input" id="bt-auction-hours" type="number" value="24" min="1" max="72" />`;
    return BT.modalShell(t('发起顶级花拍卖'), body, `<button type="button" class="bt-btn" data-ga="close-modal">${t('取消')}</button><button type="button" class="bt-btn bt-btn-primary" data-ga="auction-create" data-key="${esc(m.flowerKey)}">${t('开始拍卖')}</button>`);
  };
  BT.modals.bidForm = (m) => {
    const body = `<label class="bt-label">${t('你的出价（最低 {0}）', [m.min])}</label><input class="bt-input" id="bt-bid-amount" type="number" value="${m.min}" min="${m.min}" />`;
    return BT.modalShell(t('出价竞拍'), body, `<button type="button" class="bt-btn" data-ga="close-modal">${t('取消')}</button><button type="button" class="bt-btn bt-btn-primary" data-ga="auction-bid" data-id="${esc(m.auctionId)}">${t('确认出价')}</button>`);
  };

  BT.actions['market-sub'] = (el) => { BT.sub.market = el.dataset.sub; BT.renderContent(); };
  BT.actions['flower-sell'] = (el) => BT.act(() => apiAdapter.sellFlower(el.dataset.key, el.dataset.grade, 1), t('出售成功，金币已入账'));
  BT.actions['flower-sell-batch'] = async () => {
    const items = (view.flowers?.inventory?.items || []).filter((i) => i.grade === 'COMMON' && i.canSell).map((i) => ({ flowerKey: i.flowerKey, grade: i.grade, quantity: i.quantity }));
    if (!items.length) { toast(t('没有可批量出售的普通花'), true); return; }
    await BT.act(() => apiAdapter.sellBatch(items), t('批量出售完成'));
  };
  BT.actions['flower-decompose'] = (el) => BT.act(() => apiAdapter.decomposeFlower(el.dataset.key, el.dataset.grade, 1), t('分解成功，获得星辰 ✦'));
  BT.actions['listing-modal'] = (el) => BT.openModal({ type: 'listingForm', flowerKey: el.dataset.key, grade: el.dataset.grade, max: Number(el.dataset.max || 1), unitPrice: Number(((view.flowers?.inventory?.items || []).find((i) => i.flowerKey === el.dataset.key && i.grade === el.dataset.grade) || {}).unitPrice || 50) });
  BT.actions['listing-create'] = () => BT.act(() => apiAdapter.createListing({ flowerKey: BT.modal.flowerKey, grade: BT.modal.grade, quantity: 1, askPrice: Number(document.getElementById('bt-list-price')?.value || 0) }), t('已成功挂牌到集市'));
  BT.actions['listing-buy'] = (el) => BT.act(() => apiAdapter.buyListing(el.dataset.id), t('购买成功，鲜花已放入花库'));
  BT.actions['listing-cancel'] = (el) => BT.act(() => apiAdapter.cancelListing(el.dataset.id), t('已下架挂牌商品'));
  BT.actions['auction-modal'] = (el) => BT.openModal({ type: 'auctionForm', flowerKey: el.dataset.key });
  BT.actions['auction-create'] = () => BT.act(() => apiAdapter.createAuction({ flowerKey: BT.modal.flowerKey, grade: 'LEGENDARY', startPrice: Number(document.getElementById('bt-auction-price')?.value || 0), durationHours: Number(document.getElementById('bt-auction-hours')?.value || 24), title: flowerName(BT.modal.flowerKey) }), t('拍卖会已开始！'));
  BT.actions['auction-bid-modal'] = (el) => BT.openModal({ type: 'bidForm', auctionId: el.dataset.id, min: Number(el.dataset.min || 1) });
  BT.actions['auction-bid'] = () => BT.act(() => apiAdapter.bidAuction(BT.modal.auctionId, Number(document.getElementById('bt-bid-amount')?.value || 0)), t('出价成功！'));
  BT.actions['auction-cancel'] = (el) => BT.act(() => apiAdapter.cancelAuction(el.dataset.id), t('拍卖已撤回'));
  BT.actions['flower-gift-send'] = () => {
    const inv = view.flowers?.inventory?.items || [];
    const it = inv[Number(document.getElementById('bt-gift-flower')?.value || 0)];
    if (!it) return;
    return BT.act(() => apiAdapter.sendGift({ recipientId: document.getElementById('bt-gift-friend')?.value, flowerKey: it.flowerKey, grade: it.grade, quantity: 1, message: document.getElementById('bt-gift-msg')?.value.trim() }), t('花礼已寄出 💐'));
  };
  BT.actions['flower-gift-claim'] = (el) => BT.act(() => apiAdapter.claimGift(el.dataset.id), t('花礼已收下！'));

  // ==========================================================================
  // 4. SIMPLE FLOWER ORDERS (鲜花订单)
  // ==========================================================================
  let pendingAbandonOrderId = null;

  function applyOrdersPayload(data) {
    if (!data || typeof data !== 'object') return;
    if (!view.orders) view.orders = { activeOrders: [], history: [] };
    if (Array.isArray(data)) {
      view.orders.activeOrders = data;
      return;
    }
    if (Array.isArray(data.activeOrders)) view.orders.activeOrders = data.activeOrders;
    if (data.dailyCompleted !== undefined) view.orders.dailyCompleted = data.dailyCompleted;
    if (data.dailyLimit !== undefined) view.orders.dailyLimit = data.dailyLimit;
  }

  BT.pages.orders = function () {
    const active = view.orders?.activeOrders || [];
    const history = view.orders?.history || [];
    const dailyCompleted = view.orders?.dailyCompleted;
    const dailyLimit = Number(view.orders?.dailyLimit || 20);
    const dailyBadge = (dailyCompleted !== undefined && dailyCompleted !== null)
      ? `<span class="bt-badge bt-badge-gold" style="margin-left:8px;vertical-align:middle">${t('今日订单')} ${Number(dailyCompleted)}/${dailyLimit}</span>`
      : '';
    return `
      <div class="bt-page-head">
        <div><h1 class="bt-page-title">📦 ${t('鲜花订单')}${dailyBadge}</h1><p class="bt-page-desc">${t('收集订单所需的花朵并交付，获得丰厚金币与星辰奖励（与 App 订单板同步）。')}</p></div>
        <button type="button" class="bt-btn bt-btn-primary" data-ga="nav" data-target="floristry">💐 ${t('花艺创作订单 ›')}</button>
      </div>
      <div class="bt-grid bt-grid-3" style="margin-bottom:22px">
        ${active.map((o) => `<div class="bt-card bt-card-pad" style="display:flex;flex-direction:column">
          <div class="bt-between" style="margin-bottom:6px">
            <span class="bt-badge ${o.kind === 'SEASONAL' ? 'bt-badge-gold' : 'bt-badge-jade'}">${o.kind === 'SEASONAL' ? t('季节限定') : t('日常订单')}</span>
            <span class="bt-muted" style="font-size:11px" data-bt-finish="${new Date(o.expiresAt).getTime()}" data-bt-self="1"><span data-bt-count>${BT.dur(new Date(o.expiresAt).getTime() - BT.now())}</span></span>
          </div>
          <h3 style="font-family:var(--bt-serif);font-size:18px;margin:4px 0;color:var(--bt-gold-bright)">${esc(o.title)}</h3>
          <p class="bt-muted" style="font-size:12px;margin:0 0 12px">${esc(o.description || '')}</p>
          <div style="display:flex;flex-direction:column;gap:8px;flex:1;margin-bottom:14px">
            ${(o.requirements || []).map((r) => `<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:11px;background:${r.ready ? 'rgba(63,191,127,.12)' : 'rgba(255,255,255,.035)'}">
              ${BT.avatar(r.flowerKey, { size: 34 })}
              <span style="font-size:12.5px;flex:1">${esc(BT.flowerTitle(r.flowerKey, r.flowerName))}</span>
              <b style="font-size:12.5px;color:${r.ready ? 'var(--bt-mint)' : 'var(--bt-text-dim)'}">${r.owned}/${r.quantity}</b>
            </div>`).join('')}
          </div>
          <div class="bt-between">
            ${BT.rewardHtml(o.rewards, true)}
            <div class="bt-row" style="gap:6px">
              ${(o.status === 'ACTIVE' || !o.status) ? `<button type="button" class="bt-btn bt-btn-sm bt-btn-ghost" data-ga="order-abandon" data-id="${esc(o.id)}" title="${t('放弃当前订单并立即换一张新订单')}">${t('放弃')}</button>` : ''}
              <button type="button" class="bt-btn bt-btn-sm ${o.canComplete ? 'bt-btn-primary' : ''}" data-ga="order-complete" data-id="${esc(o.id)}" ${!o.canComplete ? 'disabled' : ''}>${t('交付订单')}</button>
            </div>
          </div>
        </div>`).join('')}
      </div>
      <div class="bt-card">
        <div class="bt-card-head"><h3 class="bt-card-title">🕘 ${t('历史订单')}</h3><span class="bt-badge">${history.length}</span></div>
        <div class="bt-card-pad">
          ${history.length ? history.slice(0, 20).map((o) => `<div class="bt-between" style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:12.5px"><span>${esc(o.title || t('订单'))}</span><span class="bt-badge ${o.status === 'COMPLETED' ? 'bt-badge-jade' : ''}">${t(STATUS_LABELS[o.status] || o.status || '')}</span></div>`).join('') : `<div class="bt-muted" style="font-size:12px">${t('暂无历史订单')}</div>`}
        </div>
      </div>`;
  };
  BT.actions['order-complete'] = async (el) => {
    const orderId = el.dataset.id;
    await BT.act(() => apiAdapter.completeOrder(orderId), t('订单交付成功，奖励已入账！'), {
      after: async () => {
        try { window.BloomAnalytics?.trackEvent('order_complete', { orderId }); } catch (e) {}
      },
    });
  };
  BT.actions['order-abandon'] = (el) => {
    const id = el.dataset.id;
    if (!id) return;
    pendingAbandonOrderId = id;
    BT.openModal({
      type: 'confirm',
      text: t('确定放弃这张订单吗？放弃后会立即为你更换一张新订单。'),
      onOk: 'order-abandon-confirm',
    });
  };
  BT.actions['order-abandon-confirm'] = async (el) => {
    const id = pendingAbandonOrderId || (el && el.dataset && el.dataset.id);
    if (!id || BT.busy) return;
    if (el) el.disabled = true;
    const ok = await BT.act(async () => {
      const res = await apiAdapter.abandonOrder(id);
      applyOrdersPayload(res);
      return res;
    }, t('已放弃订单，已为你更换一张新订单'), {
      keepModal: true,
      after: async () => {
        try { window.BloomAnalytics?.trackEvent('order_abandon', { orderId: id }); } catch (e) {}
      },
    });
    pendingAbandonOrderId = null;
    if (el) el.disabled = false;
    if (ok) {
      BT.closeModal();
      BT.renderAll();
    } else {
      BT.renderContent();
    }
  };

  // ==========================================================================
  // 5. FLORISTRY STUDIO (插花创作)
  // ==========================================================================
  BT.pages.floristry = function () {
    BT.loadModule('floristryData', () => BT.api('GET', '/floristry'));
    const data = BT.cache.floristryData;
    if (!data || data.__error) {
      return `<div class="bt-empty" style="margin-top:40px">${data?.__error ? esc(data.__error) : t('正在布置花艺工坊…')}</div>`;
    }
    const orders = (data.orders || []).filter((o) => o.status === 'ACTIVE');
    const works = data.works || [];
    return `
      <div class="bt-banner" style="background-image:url('./assets/cinematic/cine-s3-heart.jpg')">
        <div>
          <div class="bt-badge bt-badge-rose" style="margin-bottom:8px">💐 ${t('花语与色彩的艺术')}</div>
          <h1>${t('花艺工坊')}</h1>
          <p>${t('挑选当季鲜花、搭配花瓶与配饰，为客人创作满载心意的花束。搭配越契合主题花语，星级评分与奖励越高！')}</p>
        </div>
      </div>
      <div class="bt-muted" style="font-size:12px;margin:-10px 0 14px">${t('完成次数说明：周主题每周最多完成 2 次，日常花艺每天最多完成 8 次；达到上限后需等下周或明天再来。')}</div>
      <h3 class="bt-card-title" style="margin-bottom:12px">🌸 ${t('进行中的花艺委托')} (${orders.length})</h3>
      <div class="bt-grid bt-grid-2" style="margin-bottom:26px">
        ${orders.map((o) => `<div class="bt-card bt-card-pad">
          <div class="bt-between" style="margin-bottom:6px">
            <span class="bt-badge ${o.kind === 'WEEKLY' ? 'bt-badge-gold' : 'bt-badge-rose'}">${o.kind === 'WEEKLY' ? t('每周主题') : t('花艺订单')}</span>
            ${o.expiresAt ? `<span class="bt-muted" style="font-size:11px">${t('剩余')} ${BT.longDur((new Date(o.expiresAt).getTime() - BT.now()) / 1000)}</span>` : ''}
          </div>
          <h3 style="font-family:var(--bt-serif);font-size:20px;margin:4px 0 8px;color:var(--bt-gold-bright)">${esc(o.title)}</h3>
          <p class="bt-muted" style="font-size:13px;margin:0 0 10px">${esc(o.brief || '')}</p>
          <div class="bt-tag-list" style="margin-bottom:10px">${(o.styleTags || []).map((tag) => `<span class="bt-badge bt-badge-blue"># ${esc(tag)}</span>`).join('')}</div>
          ${(o.requiredFlowerKeys || []).length ? `<div class="bt-muted" style="font-size:12px;margin-bottom:12px">${t('指定花材：')}${o.requiredFlowerKeys.map((k) => esc(BT.flowerTitle(k))).join('、')}</div>` : ''}
          <div class="bt-between">
            ${BT.rewardHtml(o.rewards, true)}
            <button type="button" class="bt-btn bt-btn-primary" data-ga="bouquet-open" data-id="${esc(o.id)}">💐 ${t('创作花束')}</button>
          </div>
        </div>`).join('')}
      </div>
      <div class="bt-card">
        <div class="bt-card-head"><h3 class="bt-card-title">🏺 ${t('我的花艺作品')}</h3><span class="bt-badge">${works.length}</span></div>
        <div class="bt-card-pad">
          ${works.length ? `<div class="bt-grid bt-grid-4 bt-grid-mobile-2">${works.slice(0, 12).map((w) => `<div class="bt-card" style="padding:13px;text-align:center;background:rgba(255,255,255,.03)">
            <div class="bt-row" style="justify-content:center;gap:2px">${(w.flowerKeys || []).slice(0, 4).map((f) => `<span style="width:34px;height:34px;display:inline-flex">${flowerSvg(f.flowerKey || f, { stage: 'bloom', animated: false })}</span>`).join('')}</div>
            <div style="font-size:12.5px;font-weight:700;margin-top:8px">${esc(w.title || t('花束作品'))}</div>
            <div class="bt-gold-text" style="font-size:13px;margin-top:3px">${'★'.repeat(w.stars || 0)} <span class="bt-muted" style="font-size:11px">${w.score} ${t('分')}</span></div>
          </div>`).join('')}</div>` : `<div class="bt-empty">${t('还没有创作过花艺作品，点开上方订单设计你的第一束花吧！')}</div>`}
        </div>
      </div>`;
  };

  BT.modals.bouquet = (m) => {
    const data = BT.cache.floristryData || {};
    const order = (data.orders || []).find((o) => o.id === m.orderId);
    if (!order) return '';
    if (!m.vaseKey) m.vaseKey = (data.vases?.[0]?.key || 'glass');
    if (!m.accessoryKey) m.accessoryKey = (data.accessories?.[0]?.key || 'none');
    m.flowers = m.flowers || [];
    const stockMap = {};
    (data.stock || []).forEach((s) => { stockMap[s.flowerKey] = { ...s, left: s.quantity - m.flowers.filter((k) => k === s.flowerKey).length }; });
    const reqKeys = order.requiredFlowerKeys || [];

    const bouquetFlowersHtml = m.flowers.map((key, i) => {
      const n = m.flowers.length;
      const spread = Math.min(150, 40 + n * 16);
      const offset = n === 1 ? 0 : ((i / (n - 1)) - 0.5) * 2 * spread * 0.42;
      const angle = n === 1 ? 0 : ((i / (n - 1)) - 0.5) * 48;
      return `<div class="bt-bouquet-flower" style="left:calc(50% + ${offset.toFixed(1)}px);bottom:${122 + (i % 2) * 16}px">
        ${flowerSvg(key, { stage: 'bloom', animated: false })}
      </div>`;
    }).join('');

    const body = `<div class="bt-bouquet-grid" id="bt-bouquet-body">
      <div>
        <div class="bt-bouquet-canvas" id="bt-bouquet-canvas" style="margin-bottom:10px">
          ${bouquetFlowersHtml}
          <div class="bt-bouquet-vase"></div>
          ${m.flowers.length === 0 ? `<div style="position:absolute;top:18px;left:0;right:0;text-align:center;color:var(--bt-muted);font-size:12px">${t('从右侧点击花材加入花束')}</div>` : ''}
          <div id="bt-bouquet-score" style="position:absolute;top:12px;right:12px;background:rgba(6,20,14,.78);border:1px solid rgba(232,199,120,.35);border-radius:12px;padding:6px 11px;font-size:12px;color:var(--bt-gold-bright)">
            ${m.preview ? `★ ${m.preview.stars || 0} · ${m.preview.score || 0} ${t('分')}` : `${m.flowers.length} ${t('枝花')}`}
          </div>
        </div>
        ${m.preview ? `<div class="bt-muted" style="font-size:11.5px;margin-bottom:8px">${(m.preview.stockWarnings || []).map(esc).join(' / ') || (m.preview.requiredFulfilled ? t('✓ 指定花材已全部满足') : t('提示：尚未放入全部指定花材'))}</div>` : ''}
        <div class="bt-tag-list">
          ${m.flowers.map((k, idx) => `<button type="button" class="bt-badge bt-badge-rose" style="cursor:pointer" data-ga="bouquet-remove" data-idx="${idx}" title="${t('点击移除')}">${esc(BT.flowerTitle(k))} ✕</button>`).join('')}
        </div>
      </div>
      <div>
        <div class="bt-card" style="padding:11px 13px;margin-bottom:12px;background:rgba(232,199,120,.07)">
          <div style="font-weight:700;font-size:13px;color:var(--bt-gold-bright)">${esc(order.title)}</div>
          <div class="bt-muted" style="font-size:12px;margin-top:3px">${esc(order.brief || '')}</div>
          <div class="bt-tag-list" style="margin-top:6px">${(order.styleTags || []).map((tag) => `<span class="bt-badge">${esc(tag)}</span>`).join('')}</div>
          ${reqKeys.length ? `<div class="bt-row" style="margin-top:8px;gap:5px">${reqKeys.map((rk) => `<span class="bt-badge ${m.flowers.includes(rk) ? 'bt-badge-jade' : 'bt-badge-gold'}">${m.flowers.includes(rk) ? '✓' : '○'} ${esc(BT.flowerTitle(rk))}</span>`).join('')}</div>` : ''}
        </div>

        <div class="bt-label">${t('可用花材库存（点击加入花束）')}</div>
        ${Object.keys(stockMap).length ? `<div class="bt-seed-grid" style="max-height:175px;margin-bottom:12px">
          ${Object.values(stockMap).map((s) => `<div class="bt-seed-chip ${s.left <= 0 ? 'disabled' : ''}" style="${s.left <= 0 ? 'opacity:.4' : ''}" data-ga="bouquet-add" data-key="${esc(s.flowerKey)}" role="button" tabindex="0">
            <span class="bt-seed-avatar">${BT.avatar(s.flowerKey, { size: 32 })}</span>
            <span class="bt-seed-info"><span class="bt-seed-name">${esc(s.flowerName)}</span><span class="bt-seed-sub">${t('余')} ${s.left}</span></span>
          </div>`).join('')}
        </div>` : `<div class="bt-empty" style="padding:14px;font-size:12px;margin-bottom:12px">${t('花材库存不足：需要先去花园收获对应的花朵。若急需指定花材，也可参考提示调整搭配。')}</div>`}

        <div class="bt-label">${t('花瓶')}</div>
        <div class="bt-row" style="gap:5px;margin-bottom:10px">${(data.vases || []).map((v) => `<button type="button" class="bt-pill-select ${m.vaseKey === v.key ? 'active' : ''}" data-ga="bouquet-vase" data-key="${esc(v.key)}">${esc(v.name)}</button>`).join('')}</div>

        <div class="bt-label">${t('配饰')}</div>
        <div class="bt-row" style="gap:5px">${(data.accessories || []).map((a) => `<button type="button" class="bt-pill-select ${m.accessoryKey === a.key ? 'active' : ''}" data-ga="bouquet-acc" data-key="${esc(a.key)}">${esc(a.name)}</button>`).join('')}</div>
      </div>
    </div>`;
    return BT.modalShell(`💐 ${order.title}`, body, `<button type="button" class="bt-btn" data-ga="close-modal">${t('关闭')}</button><button type="button" class="bt-btn bt-btn-primary bt-btn-lg" data-ga="bouquet-create" ${m.flowers.length ? '' : 'disabled'}>✨ ${t('完成作品并交付')}</button>`);
  };

  async function refreshBouquetPreview() {
    const m = BT.modal;
    if (!m || m.type !== 'bouquet') return;
    try {
      const p = await BT.api('POST', `/floristry/orders/${encodeURIComponent(m.orderId)}/preview`, { flowerKeys: m.flowers, vaseKey: m.vaseKey, accessoryKey: m.accessoryKey });
      if (BT.modal !== m) return;
      m.preview = p;
      const el = document.getElementById('bt-bouquet-score');
      if (el) el.textContent = `★ ${p.stars || 0} · ${p.score || 0} ${t('分')}`;
      BT.renderModals();
    } catch (e) { /* preview non-blocking */ }
  }

  BT.actions['bouquet-open'] = async (el) => {
    BT.openModal({ type: 'bouquet', orderId: el.dataset.id, flowers: [], preview: null, sizeClass: 'bt-modal-lg' });
    await BT.ensure('floristryData', () => BT.api('GET', '/floristry'), { force: true });
    BT.renderModals();
  };
  BT.actions['bouquet-add'] = (el) => {
    const m = BT.modal; if (!m) return;
    if (m.flowers.length >= 11) { toast(t('一束花最多搭配 11 枝花材'), true); return; }
    const key = el.dataset.key;
    const stockItem = (BT.cache.floristryData?.stock || []).find((s) => s.flowerKey === key);
    const used = m.flowers.filter((k) => k === key).length;
    if (stockItem && used >= stockItem.quantity) { toast(t('该花材库存不足，先去花园收获吧'), true); return; }
    m.flowers.push(key);
    BT.renderModals();
    refreshBouquetPreview();
  };
  BT.actions['bouquet-remove'] = (el) => {
    const m = BT.modal; if (!m) return;
    m.flowers.splice(Number(el.dataset.idx), 1);
    BT.renderModals();
    refreshBouquetPreview();
  };
  BT.actions['bouquet-vase'] = (el) => { if (BT.modal) { BT.modal.vaseKey = el.dataset.key; BT.renderModals(); refreshBouquetPreview(); } };
  BT.actions['bouquet-acc'] = (el) => { if (BT.modal) { BT.modal.accessoryKey = el.dataset.key; BT.renderModals(); refreshBouquetPreview(); } };
  BT.actions['bouquet-create'] = async () => {
    const m = BT.modal; if (!m) return;
    const orderId = m.orderId;
    const body = { flowerKeys: m.flowers, vaseKey: m.vaseKey, accessoryKey: m.accessoryKey };
    const res = await BT.act(() => BT.api('POST', `/floristry/orders/${encodeURIComponent(orderId)}/create`, body), null);
    if (res) {
      BT.openModal({ type: 'simpleHtml', title: t('花艺作品完成！'), autoDismissMs: 2600, html: `<div style="text-align:center;padding:8px 0">
        <div style="font-size:44px;margin-bottom:6px;color:var(--bt-gold)">${'★'.repeat(res.work?.stars || 3)}</div>
        <div style="font-family:var(--bt-serif);font-size:22px;font-weight:700;color:var(--bt-gold-bright)">${esc(res.work?.title || '')}</div>
        <p class="bt-muted" style="margin-top:8px">${t('综合评分')} <b class="bt-gold-text">${res.work?.score || ''}</b> · ${t('花艺评分决定了订单奖励倍率！')}</p>
      </div>` });
    }
  };
})();
