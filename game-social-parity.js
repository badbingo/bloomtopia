/* Bloomtopia Web 好友申请补全 + 功能等级锁提示与错误文案友好化（须最后加载，接管最终生效的 BT.pages.social 与 BT.friendlyError） */
(function () {
  'use strict';
  if (window.__BT_SOCIAL_PARITY_LOADED) return;
  window.__BT_SOCIAL_PARITY_LOADED = true;

  const BT = window.BT;
  if (!BT) return;
  const esc = (s) => BT.esc(s == null ? '' : String(s));
  const isEn = () => {
    try {
      if (typeof BT.isEn === 'function') return !!BT.isEn();
      if (window.BloomI18n && BloomI18n.isEn) return !!BloomI18n.isEn();
    } catch (_) {}
    return false;
  };
  const L = (zh, en) => (isEn() ? en : zh);
  const say = (msg, isErr) => {
    try {
      if (typeof window.toast === 'function') window.toast(msg, !!isErr);
      else if (typeof BT.toast === 'function') BT.toast(msg, !!isErr);
    } catch (_) {}
  };

  // ==========================================================================
  // 1. 功能等级锁 + 好友错误文案友好化（包装最终生效的 BT.friendlyError，幂等）
  // ==========================================================================
  const FEATURE_NAMES = {
    garden_main: ['主区花园', 'Main Garden'],
    shop_basic: ['基础商店', 'Basic Shop'],
    codex: ['花种图鉴', 'Flower Codex'],
    friends_basic: ['好友基础互助', 'Friend Basics'],
    lab: ['培育实验室', 'Breeding Lab'],
    orders: ['基础订单板', 'Order Board'],
    research: ['研究台（线索研究）', 'Research Bench'],
    floristry: ['花艺插花与主题委托', 'Floristry & Theme Commissions'],
    social_gift: ['花信赠礼与送花礼', 'Flower Gifting & Garden Notes'],
    market_sell: ['花市寄售上架', 'Flower Market Listing'],
    market_buy: ['花市购买', 'Flower Market Purchase'],
    coop: ['合作社（温室协会）', 'Co-op Greenhouse'],
    auction: ['顶级拍卖行', 'Grand Auction House'],
    breeding_slot: ['培育舱扩容', 'Breeding Slot Expansion'],
  };

  // 别名（中文原名或 x-lang=en 时服务端译文）反查 featureKey；按键长度降序匹配防止短词抢先命中
  const FEATURE_ALIAS_PAIRS = [
    ['花信赠礼与花园留言', 'social_gift'], ['flower gifts & garden notes', 'social_gift'],
    ['培育实验室（1 号舱）', 'lab'], ['breeding lab (slot 1)', 'lab'],
    ['合作社（温室协会）', 'coop'], ['co-op greenhouse', 'coop'], ['coop greenhouse', 'coop'],
    ['花艺插花与主题委托', 'floristry'], ['floristry & theme commissions', 'floristry'],
    ['花市寄售上架', 'market_sell'], ['flower market listing', 'market_sell'],
    ['花市购买', 'market_buy'], ['flower market purchase', 'market_buy'],
    ['研究台（线索研究）', 'research'], ['research bench', 'research'],
    ['顶级拍卖行', 'auction'], ['grand auction house', 'auction'],
    ['基础订单板', 'orders'], ['order board', 'orders'], ['flower orders', 'orders'], ['basic orders', 'orders'],
    ['鲜花订单', 'orders'], ['花艺订单', 'orders'],
    ['花信赠礼', 'social_gift'], ['送花礼', 'social_gift'], ['flower gifts', 'social_gift'], ['flower gifting', 'social_gift'],
    ['培育实验室', 'lab'], ['breeding lab', 'lab'],
    ['研究台', 'research'], ['合作社', 'coop'], ['co-op', 'coop'], ['温室协会', 'coop'],
    ['拍卖行', 'auction'], ['花市寄售', 'market_sell'],
  ];
  FEATURE_ALIAS_PAIRS.sort((a, b) => b[0].length - a[0].length);

  const FRIEND_ERRORS = {
    FRIEND_SELF: ['不能添加自己为好友哦～把好友码分享给朋友，让 TA 来添加你吧', "You can't add yourself as a friend. Share your friend code so others can add you!"],
    ALREADY_FRIENDS: ['你们已经是花友啦，可以直接去 TA 的花园浇水、点赞或送花', "You're already friends! Visit their garden to water, like, or send a gift."],
    FRIEND_REQUEST_EXISTS: ['你们之间已有一条待处理的好友申请，请等待对方同意，无需重复发送', "There's already a pending friend request between you. Please wait for them to respond."],
    FRIEND_REQUEST_FORBIDDEN: ['无法处理这条申请：只能由收到申请的一方同意或拒绝（不能处理自己发出的申请）', "You can't respond to this request: only the recipient can accept or reject it (not the sender)."],
    INVALID_FRIEND_CODE: ['好友码无效或不存在，请核对对方好友码后重试（好友码不区分大小写）', "That friend code is invalid or doesn't exist. Check it and try again (friend codes are case-insensitive)."],
    PLAYER_NOT_FOUND: ['找不到这位花匠，好友码或玩家 ID 可能有误，请确认后再试', 'Gardener not found. The friend code or player ID may be wrong — please check and try again.'],
    FRIEND_REQUEST_NOT_FOUND: ['这条好友申请不存在或已失效，刷新好友页看看吧', "This friend request doesn't exist or has expired. Refresh the friends page and try again."],
    FRIEND_REQUEST_ALREADY_HANDLED: ['这条好友申请已经处理过了，无需重复操作', 'This friend request has already been handled. No need to do it again.'],
    FRIEND_NOT_FOUND: ['好友不存在或已被删除，刷新好友列表看看吧', 'Friend not found or already removed. Refresh your friends list to check.'],
    NOT_FRIENDS: ['你们还不是好友，需要先成为好友后才能这样互动哦', "You're not friends yet — add each other as friends first to do that."],
    CANNOT_VISIT_SELF: ['这是你自己的花园，无需拜访自己哦', 'This is your own garden — no need to visit yourself!'],
    INVALID_FRIEND: ['请选择要赠送的好友', 'Please choose a friend to send to.'],
  };
  const PRODUCED_ZH = new Set();
  const PRODUCED_EN = new Set();
  function rememberOut(text, en) {
    if (!text || typeof text !== 'string') return text;
    const set = en ? PRODUCED_EN : PRODUCED_ZH;
    if (set.size > 600) set.clear();
    set.add(text);
    return text;
  }

  function resolveFeatureKey(text) {
    const low = String(text || '').toLowerCase();
    if (!low) return null;
    for (const pair of FEATURE_ALIAS_PAIRS) {
      if (low.includes(pair[0].toLowerCase())) return pair[1];
    }
    return null;
  }

  function wrapFriendlyError() {
    const prev = BT.friendlyError;
    if (typeof prev !== 'function' || prev.__spWrapped) return;

    const wrapped = function (input, codeHint, statusHint) {
      const en = isEn();
      try {
        const isObj = input && typeof input === 'object';
        const msg = isObj ? String(input.message == null ? '' : input.message) : String(input == null ? '' : input);
        const rawMsg = (isObj && input.rawMessage != null) ? String(input.rawMessage) : '';
        const msgTrim = msg.trim();
        const rawTrim = rawMsg.trim();

        // 幂等：本函数生成过的成品文案原样透传（避免 toast 二次包装改写）
        if (en && (PRODUCED_EN.has(msgTrim) || PRODUCED_EN.has(rawTrim))) return msgTrim || rawTrim;
        if (!en && (PRODUCED_ZH.has(msgTrim) || PRODUCED_ZH.has(rawTrim))) return msgTrim || rawTrim;
        if (msgTrim.startsWith('🔒') && msgTrim.includes('Lv') && (en ? !/[\u4e00-\u9fff]/.test(msgTrim) : true)) return msgTrim;

        let code = (isObj && input.code) ? String(input.code) : String(codeHint || '');
        const combined = (rawMsg ? rawMsg + ' ' : '') + msg;
        const tokens = combined.match(/\b[A-Z][A-Z0-9_]{2,}\b/g) || [];
        if (!code) {
          const hitFriend = tokens.find((tk) => FRIEND_ERRORS[tk]);
          if (hitFriend) code = hitFriend;
        }

        // 好友类错误码优先映射为清晰双语文案
        const friendCode = Object.prototype.hasOwnProperty.call(FRIEND_ERRORS, code) ? code : tokens.find((tk) => Object.prototype.hasOwnProperty.call(FRIEND_ERRORS, tk));
        if (friendCode) return rememberOut(en ? FRIEND_ERRORS[friendCode][1] : FRIEND_ERRORS[friendCode][0], en);

        if (/好友码/.test(combined) && /(不存在|错误|无效|找不到|不正确|未找到)/.test(combined)) {
          return rememberOut(en ? FRIEND_ERRORS.INVALID_FRIEND_CODE[1] : FRIEND_ERRORS.INVALID_FRIEND_CODE[0], en);
        }
        if (combined.includes('超级管理员测试账号不参与交友')) {
          return rememberOut(en ? 'This test account cannot participate in friend interactions' : '该测试账号不参与好友互动', en);
        }

        // 等级锁解析：支持对象字段、中文「LvX 解锁YYY（当前 LvZ）」与英文「Unlocks at LvX: YYY (Current LvZ)」
        const upperTokens = tokens.includes('FEATURE_LEVEL_LOCKED');
        const isFeatureLockCode = code === 'FEATURE_LEVEL_LOCKED' || upperTokens;
        let min = isObj && Number(input.minLevel) > 0 ? Number(input.minLevel) : 0;
        let cur = isObj && Number(input.currentLevel) >= 0 && input.currentLevel !== '' ? Number(input.currentLevel) : null;
        let featureKey = (isObj && input.featureKey && FEATURE_NAMES[input.featureKey]) ? input.featureKey : null;

        const mZh = combined.match(/Lv\s*(\d+)\s*解锁\s*(.+?)(?:\s*(?:（当前\s*Lv\s*(\d+)）|\(Current Lv\s*(\d+)\))|$)/);
        const mEn = combined.match(/Unlocks at Lv\s*(\d+)\s*[:：]?\s*(.+?)\s*\(Current Lv\s*(\d+)\)/i) || combined.match(/Unlocks at Lv\s*(\d+)\s*[:：]?\s*([^(\n]+)/i);
        if (mZh) {
          if (!min) min = Number(mZh[1]);
          if (cur == null && mZh[3]) cur = Number(mZh[3]);
          if (mZh[4]) cur = Number(mZh[4]);
          if (!featureKey) featureKey = resolveFeatureKey(mZh[2]);
        }
        if (mEn) {
          if (!min) min = Number(mEn[1]);
          if (cur == null && mEn[3]) cur = Number(mEn[3]);
          if (!featureKey) featureKey = resolveFeatureKey(mEn[2]);
        }
        if (!featureKey) featureKey = resolveFeatureKey(combined);

        const chapterMatch = combined.match(/(?:玩家等级达到\s*Lv\s*(\d+)\s*才能开启本章|Reach Lv\s*(\d+)\s*to start this chapter)/i);
        if (chapterMatch) {
          const cm = Number(chapterMatch[1] || chapterMatch[2]);
          return rememberOut(
            en ? `🔒 This chapter opens at Lv${cm}. Finish main quests or harvest flowers to reach Lv${cm} first!` : `🔒 本章需要达到 Lv${cm} 才能开启，先完成主线任务或收获花朵升到 Lv${cm} 吧`,
            en,
          );
        }

        if (isFeatureLockCode || mZh || mEn) {
          // 培育舱扩容类「达到 LvX 后可扩容」单独给出精准说明
          const mSlot = combined.match(/达到\s*Lv\s*(\d+)\s*后可扩容\s*(\d+)\s*号培育舱(?:（当前\s*Lv\s*(\d+)）)?/) ||
            combined.match(/Reach Lv\s*(\d+)\s*to expand breeding slot\s*(\d+)\s*\(Current Lv\s*(\d+)\)/i);
          if (mSlot) {
            const sm = Number(mSlot[1]);
            const slotNo = mSlot[2];
            const sc = mSlot[3] ? Number(mSlot[3]) : cur;
            return rememberOut(
              en ? `🔒 Breeding slot ${slotNo} expands at Lv${sm}${sc != null ? ` (you are Lv${sc})` : ''}. Level up to expand!` : `🔒 扩容 ${slotNo} 号培育舱需要达到 Lv${sm}${sc != null ? `（当前 Lv${sc}）` : ''}，先去升级吧`,
              en,
            );
          }

          const pair = (featureKey && FEATURE_NAMES[featureKey])
            ? FEATURE_NAMES[featureKey]
            : (mZh && mZh[2]
              ? [String(mZh[2]).trim(), (BT.t && BT.t(String(mZh[2]).trim())) || String(mZh[2]).trim()]
              : (mEn && mEn[2]
                ? [String(mEn[2]).trim(), String(mEn[2]).trim()]
                : ['该功能', 'This feature']));
          let nameZh = pair[0];
          let nameEn = pair[1];
          // 若英文模式回退到未翻译的中文名，使用英文原名或通用名避免英文提示夹生中文
          if (/[\u4e00-\u9fff]/.test(nameEn)) {
            nameEn = (mEn && mEn[2] && !/[\u4e00-\u9fff]/.test(mEn[2])) ? String(mEn[2]).trim() : 'This feature';
          }
          if (!en && /[\u4e00-\u9fff]/.test(nameZh) === false && mZh && mZh[2]) nameZh = String(mZh[2]).trim();

          if (min > 0) {
            const zhOut = `🔒 ${nameZh}在 Lv${min} 解锁${cur != null ? `（当前 Lv${cur}）` : ''}，先去种花、收获或完成主线任务升级吧～`;
            const enOut = `🔒 ${nameEn} unlocks at Lv${min}${cur != null ? ` (you are Lv${cur})` : ''}. Grow and harvest flowers or complete main quests to level up first!`;
            rememberOut(zhOut, false);
            rememberOut(enOut, true);
            return en ? enOut : zhOut;
          }
          const genericZh = `🔒 ${nameZh}尚未达到解锁等级，可在「等级与解锁」查看所需等级，升级后再来试试吧`;
          const genericEn = `🔒 ${nameEn} is still level-locked. Check "Levels & Unlocks" for the required level and level up first!`;
          rememberOut(genericZh, false);
          rememberOut(genericEn, true);
          return en ? genericEn : genericZh;
        }

        // 培育舱 / 等级未达到等无具体 Lv 数字但带锁语义的提示也做温和化（保留原实现里已有准确映射）
        const fallback = prev.apply(this, arguments);
        if (en && typeof fallback === 'string' && /[\u4e00-\u9fff]/.test(fallback)) {
          // 若仍是未翻译中文（如部分中文业务提示），对常见好友/等级词给出英文兜底
          if (FRIEND_ERRORS[rawTrim]) return rememberOut(FRIEND_ERRORS[rawTrim][1], true);
          if (/等级|解锁/.test(fallback) && fallback !== msg) return fallback;
        }
        return fallback;
      } catch (_) {
        return prev.apply(this, arguments);
      }
    };
    wrapped.__spWrapped = true;
    wrapped.__spPrev = prev;
    BT.friendlyError = wrapped;
  }
  wrapFriendlyError();

  // ==========================================================================
  // 2. 好友申请增强（发现花友、发出的申请、自动大写、防连点、已申请态）
  // ==========================================================================
  const S = {
    requestedIds: new Set(),
    requestedCodes: new Set(),
    pendingIds: new Set(),
    codeBusy: false,
    outgoing: [],
    outgoingLoaded: false,
    lastFriendsSyncAt: 0,
    friendsSyncInFlight: null,
    discover: { items: null, mode: 'recommend', myCity: null, loading: false, error: '', query: '', loadedAt: 0, promise: null },
  };

  function getView() {
    try { if (typeof view !== 'undefined' && view) return view; } catch (_) {}
    return window.view || null;
  }

  function getSoc() {
    const v = getView();
    return (v && v.social) || {};
  }

  function currentOutgoingList() {
    const soc = getSoc();
    let list = null;
    if (Array.isArray(soc.outgoingRequests)) list = soc.outgoingRequests;
    else if (Array.isArray(soc.outgoing)) list = soc.outgoing;
    else if (S.outgoingLoaded) list = S.outgoing;
    list = list || [];
    S.outgoing = list;
    S.outgoingLoaded = true;
    return list;
  }

  function currentOutgoingIds() {
    const set = new Set();
    currentOutgoingList().forEach((r) => { if (r && r.playerId) set.add(String(r.playerId)); });
    return set;
  }

  function currentFriendIds() {
    const set = new Set();
    const friends = Array.isArray(getSoc().friends) ? getSoc().friends : [];
    friends.forEach((f) => { if (f && f.playerId) set.add(String(f.playerId)); });
    return set;
  }

  function reasonLabel(reason) {
    if (reason === 'same_city') return L('同城', 'Same city');
    if (reason === 'active') return L('最近活跃', 'Active recently');
    if (reason === 'new') return L('新花匠', 'New gardener');
    return '';
  }

  function discoverActionHtml(n, friendIds, outgoingIds) {
    const pid = String(n.playerId || '');
    if (!pid) return '';
    if (friendIds.has(pid) || n.relation === 'friend') {
      return `<span style="flex-shrink:0;font-size:11.5px;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.08);color:rgba(240,234,220,.78)">${L('已是花友', 'Already friends')}</span>`;
    }
    if (S.pendingIds.has(pid)) {
      return `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" disabled data-player-id="${esc(pid)}">${L('发送中…', 'Sending…')}</button>`;
    }
    if (S.requestedIds.has(pid) || outgoingIds.has(pid) || n.relation === 'requested') {
      return `<button type="button" class="bt-btn bt-btn-xs" disabled data-player-id="${esc(pid)}" data-sp-requested="1">✓ ${L('已申请', 'Requested')}</button>`;
    }
    if (n.relation === 'incoming') {
      return `<span style="flex-shrink:0;font-size:11.5px;padding:5px 10px;border-radius:999px;background:rgba(232,199,120,.14);color:var(--bt-gold-bright)">${L('待你同意', 'Pending for you')}</span>`;
    }
    return `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="friend-add-id" data-player-id="${esc(pid)}">➕ ${L('加好友', 'Add Friend')}</button>`;
  }

  function discoverItemsHtml() {
    const items = S.discover.items;
    if (!Array.isArray(items)) {
      if (S.discover.error) {
        return `<div class="bt-empty" style="padding:20px 12px;font-size:12.5px">${esc(S.discover.error)}</div>`;
      }
      return `<div class="bt-muted" style="padding:20px 6px;font-size:12.5px">✨ ${L('正在为你寻找花友…', 'Finding gardeners for you…')}</div>`;
    }
    if (!items.length) {
      return `<div class="bt-empty" style="padding:22px 12px;font-size:12.5px">${esc(S.discover.query ? L('没有找到匹配的花匠，换个昵称、好友码或城市试试', 'No gardeners matched. Try another nickname, friend code, or city.') : L('暂时还没有可推荐的花友，也可以把好友码分享给朋友', 'No recommended gardeners right now. You can also share your friend code with friends.'))}</div>`;
    }
    const friendIds = currentFriendIds();
    const outgoingIds = currentOutgoingIds();
    const cards = items.map((n) => {
      if (!n || !n.playerId) return '';
      const pid = String(n.playerId);
      const name = n.nickname || L('花匠', 'Gardener');
      const avatarInner = n.avatarUrl && /^(https?:\/\/|\/|\.\/)/.test(String(n.avatarUrl))
        ? `<img src="${esc(n.avatarUrl)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%" />`
        : esc(String(name).slice(0, 1));
      const metaParts = [];
      if (n.city) metaParts.push(String(n.city));
      const rl = reasonLabel(n.reason);
      if (rl) metaParts.push(rl);
      const sig = n.signature ? String(n.signature).slice(0, 64) : '';
      return `<div class="bt-card" style="padding:12px;background:rgba(255,255,255,.03);display:flex;gap:10px;align-items:flex-start;justify-content:space-between">
        <div style="display:flex;gap:10px;min-width:0;flex:1">
          <span class="bt-avatar-circle" style="width:40px;height:40px;font-size:17px;flex-shrink:0;overflow:hidden;display:inline-flex;align-items:center;justify-content:center">${avatarInner}</span>
          <div style="min-width:0;flex:1">
            <div style="font-weight:700;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(name)} <span class="bt-badge" style="margin-left:3px">Lv.${Number(n.level) || 1}</span></div>
            ${metaParts.length ? `<div style="font-size:11px;color:var(--bt-gold-bright);margin-top:3px">${esc(metaParts.join(' · '))}</div>` : ''}
            ${sig ? `<div class="bt-muted" style="font-size:11px;margin-top:3px;line-height:1.4">“${esc(sig)}”</div>` : ''}
          </div>
        </div>
        <div style="flex-shrink:0;padding-top:2px">${discoverActionHtml(n, friendIds, outgoingIds)}</div>
      </div>`;
    }).join('');
    return `<div class="bt-grid bt-grid-2">${cards}</div>`;
  }

  function discoverSectionHtml() {
    const isSearch = S.discover.mode === 'search' && S.discover.query;
    return `<div class="bt-card bt-card-pad" id="bt-friend-discover" style="border-color:rgba(232,199,120,.3)">
      <div class="bt-between" style="gap:8px;flex-wrap:wrap">
        <h3 class="bt-card-title" style="font-size:16px;margin:0">🧭 ${L('发现花友 / 推荐好友', 'Discover Friends / Recommended')}</h3>
        <div class="bt-row" style="gap:8px;align-items:center">
          <span class="bt-muted" id="bt-friend-discover-status" style="font-size:11.5px">${S.discover.loading ? L('更新中…', 'Updating…') : ''}</span>
          <button type="button" class="bt-btn bt-btn-xs" data-ga="friend-discover-refresh" ${S.discover.loading ? 'disabled' : ''}>↻ ${L('刷新', 'Refresh')}</button>
        </div>
      </div>
      <div class="bt-row" style="gap:8px;flex-wrap:nowrap;margin:10px 0 8px">
        <input class="bt-input" id="bt-friend-discover-q" value="${esc(S.discover.query || '')}" placeholder="${esc(L('搜索昵称、好友码或同城花匠…', 'Search nickname, friend code or city…'))}" maxlength="30" style="font-size:12.5px" />
        <button type="button" class="bt-btn bt-btn-sm" data-ga="friend-discover-search" style="flex-shrink:0">${L('搜索', 'Search')}</button>
      </div>
      <div class="bt-muted" id="bt-friend-discover-sub" style="font-size:11.5px;margin-bottom:12px">${isSearch ? esc(L('搜索结果（最多显示 10 位）', 'Search results (up to 10 gardeners)')) : esc(L('官方花匠与活跃花友优先推荐（最多 10 位）；好友申请发出后需对方同意才会成为花友', 'Official gardeners and active players recommended first (up to 10); friend requests need their approval'))}</div>
      <div id="bt-friend-discover-body">${discoverItemsHtml()}</div>
    </div>`;
  }

  function outgoingSectionHtml(list) {
    if (!Array.isArray(list) || !list.length) return '';
    const rows = list.map((r) => {
      const name = (r && (r.nickname || r.name)) || L('花匠', 'Gardener');
      const code = (r && r.friendCode) ? r.friendCode : (r && r.playerId ? String(r.playerId).slice(0, 8) : '—');
      return `<div class="bt-between" style="gap:10px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.03);flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:10px;min-width:0">
          <span class="bt-avatar-circle" style="width:34px;height:34px;font-size:14px;flex-shrink:0">${esc(String(name).slice(0, 1))}</span>
          <div style="min-width:0">
            <div style="font-weight:700;font-size:13px">${esc(name)} <span class="bt-badge" style="font-size:10.5px">Lv.${Number(r.level) || 1}</span></div>
            <div class="bt-muted" style="font-size:11.5px;margin-top:2px">${L('好友码', 'Friend code')} <b style="letter-spacing:1px">${esc(String(code).toUpperCase())}</b></div>
          </div>
        </div>
        <span style="font-size:11.5px;padding:5px 12px;border-radius:999px;background:rgba(160,168,180,.14);color:rgba(218,224,232,.78);border:1px solid rgba(180,188,200,.2)">⏳ ${L('等待对方同意', 'Waiting for response')}</span>
      </div>`;
    }).join('');
    return `<div class="bt-card bt-card-pad" id="bt-friend-outgoing" style="border-color:rgba(255,255,255,.1)">
      <div class="bt-between" style="margin-bottom:10px">
        <h3 class="bt-card-title" style="font-size:15.5px;margin:0">📤 ${L('发出的申请', 'Sent Requests')} <span class="bt-badge">${list.length}</span></h3>
        <span class="bt-muted" style="font-size:11.5px">${L('对方通过后自动成为花友', 'Becomes friends once accepted')}</span>
      </div>
      <div style="display:grid;gap:8px">${rows}</div>
    </div>`;
  }

  function applyFriendsView(fresh) {
    if (!fresh || typeof fresh !== 'object') return;
    try { const v = getView(); if (v) v.social = fresh; } catch (_) {}
    try { if (window.view) window.view.social = fresh; } catch (_) {}
    const out = fresh.outgoingRequests || fresh.outgoing;
    if (Array.isArray(out)) {
      S.outgoing = out;
      S.outgoingLoaded = true;
    }
  }

  function updateDiscoverDom() {
    const body = document.getElementById('bt-friend-discover-body');
    if (body) body.innerHTML = discoverItemsHtml();
    const status = document.getElementById('bt-friend-discover-status');
    if (status) status.textContent = S.discover.loading ? L('更新中…', 'Updating…') : '';
    const sub = document.getElementById('bt-friend-discover-sub');
    if (sub) {
      sub.textContent = S.discover.mode === 'search' && S.discover.query
        ? L('搜索结果（最多显示 10 位）', 'Search results (up to 10 gardeners)')
        : L('官方花匠与活跃花友优先推荐（最多 10 位）；好友申请发出后需对方同意才会成为花友', 'Official gardeners and active players recommended first (up to 10); friend requests need their approval');
    }
    const refreshBtn = document.querySelector('[data-ga="friend-discover-refresh"]');
    if (refreshBtn) refreshBtn.disabled = !!S.discover.loading;
  }

  function updateOutgoingDom() {
    const wrap = document.getElementById('bt-friend-outgoing-wrap');
    if (wrap) wrap.innerHTML = outgoingSectionHtml(currentOutgoingList());
  }

  // 官方模拟花友（中文 5 个 + 英文 5 个），按固定好友码精确拉取，保证冷启动优先排在最前
  const AI_BOT_CODES_ZH = ['BLMSIM01', 'BLMSIM02', 'BLMSIM03', 'BLMSIM04', 'BLMSIM05'];
  const AI_BOT_CODES_EN = ['BLMSIM11', 'BLMSIM12', 'BLMSIM13', 'BLMSIM14', 'BLMSIM15'];
  const officialBotsCache = { ts: 0, byCode: {} };
  let officialBotsPromise = null;

  function loadOfficialBots(force) {
    const now = Date.now();
    if (officialBotsPromise) return officialBotsPromise;
    if (!force && now - officialBotsCache.ts < 300000 && Object.keys(officialBotsCache.byCode).length) {
      return Promise.resolve(orderOfficialBots(officialBotsCache.byCode));
    }
    const isEnUi = !!(window.BloomI18n && typeof BloomI18n.isEn === 'function' && BloomI18n.isEn());
    const codes = isEnUi ? AI_BOT_CODES_EN : AI_BOT_CODES_ZH;
    officialBotsPromise = Promise.all(codes.map((code) =>
      BT.api('GET', '/social/discover?q=' + encodeURIComponent(code))
        .then((res) => {
          officialBotsCache.byCode[code] = (res && Array.isArray(res.results) && res.results[0]) ? res.results[0] : null;
        })
        .catch(() => { /* 保留旧缓存 */ })
    )).then(() => {
      officialBotsCache.ts = Date.now();
      return orderOfficialBots(officialBotsCache.byCode);
    }).finally(() => { officialBotsPromise = null; });
    return officialBotsPromise;
  }

  function orderOfficialBots(map) {
    const isEnUi = !!(window.BloomI18n && typeof BloomI18n.isEn === 'function' && BloomI18n.isEn());
    const ordered = isEnUi ? AI_BOT_CODES_EN : AI_BOT_CODES_ZH;
    return ordered.map((c) => map[c]).filter(Boolean);
  }

  function fetchDiscover(force, queryOverride) {
    if (S.discover.promise) return S.discover.promise;
    if (!force && Array.isArray(S.discover.items) && Date.now() - S.discover.loadedAt < 60000 && queryOverride === undefined) {
      return Promise.resolve(S.discover.items);
    }
    const q = String(queryOverride !== undefined ? queryOverride : (S.discover.query || '')).trim().slice(0, 30);
    S.discover.loading = true;
    S.discover.error = '';
    updateDiscoverDom();

    const req = BT.api('GET', '/social/discover' + (q ? '?q=' + encodeURIComponent(q) : ''));
    const allReq = q
      ? req.then((data) => ({ data, bots: [] }))
      : Promise.all([req, loadOfficialBots(force).catch(() => [])]).then(([data, bots]) => ({ data, bots }));

    S.discover.promise = allReq
      .then(({ data, bots }) => {
        const raw = Array.isArray(data && data.results) ? data.results : [];
        S.discover.mode = (data && data.mode) || (q ? 'search' : 'recommend');
        S.discover.myCity = (data && data.myCity) || null;
        S.discover.query = q;
        if (q) {
          S.discover.items = raw.filter((r) => r && r.playerId && !(typeof isHiddenAdminPlayer === 'function' && isHiddenAdminPlayer(r.playerId, null, r.nickname))).slice(0, 10);
        } else {
          const friendIds = currentFriendIds();
          const hiddenAdmin = (x) => !!(typeof isHiddenAdminPlayer === 'function' && isHiddenAdminPlayer(x.playerId, null, x.nickname));
          const botItems = bots.filter((b) => b && b.playerId && b.relation !== 'friend' && b.relation !== 'requested' && !friendIds.has(String(b.playerId)) && !hiddenAdmin(b)).slice(0, 5);
          const allBotIds = new Set();
          Object.keys(officialBotsCache.byCode).forEach((code) => {
            const b = officialBotsCache.byCode[code];
            if (b && b.playerId) allBotIds.add(String(b.playerId));
          });
          botItems.forEach((b) => allBotIds.add(String(b.playerId)));
          const seen = new Set(botItems.map((b) => String(b.playerId)));
          const rest = raw.filter((r) => r && r.playerId && !seen.has(String(r.playerId)) && !allBotIds.has(String(r.playerId)) && r.relation !== 'friend' && !friendIds.has(String(r.playerId)) && !hiddenAdmin(r));
          S.discover.items = botItems.concat(rest).slice(0, 10);
        }
        S.discover.loadedAt = Date.now();
        S.discover.error = '';
        return S.discover.items;
      })
      .catch((err) => {
        S.discover.error = (err && err.message) ? err.message : L('暂时无法加载推荐花友，点右上角刷新重试', 'Could not load recommendations. Tap Refresh to try again.');
        return S.discover.items;
      })
      .finally(() => {
        S.discover.loading = false;
        S.discover.promise = null;
        try { updateDiscoverDom(); } catch (_) {}
      });
    return S.discover.promise;
  }

  function fetchFriendsFresh() {
    return BT.api('GET', '/social/friends').then((fresh) => {
      applyFriendsView(fresh);
      S.lastFriendsSyncAt = Date.now();
      return fresh;
    }).catch(() => null);
  }

  function kickSocialData() {
    if (!document.getElementById('bt-friend-discover')) return;
    if (!Array.isArray(S.discover.items)) fetchDiscover(false);
    if (!S.friendsSyncInFlight && Date.now() - S.lastFriendsSyncAt > 20000) {
      S.lastFriendsSyncAt = Date.now();
      S.friendsSyncInFlight = fetchFriendsFresh().then(() => {
        S.friendsSyncInFlight = null;
        try {
          // 仅原位刷新好友增强槽位，绝不打断输入或重绘整页
          updateOutgoingDom();
          updateDiscoverDom();
        } catch (_) {}
      });
    }
  }

  async function refreshSocialAfterSend() {
    const jobs = [fetchFriendsFresh()];
    if (Array.isArray(S.discover.items)) jobs.push(fetchDiscover(true).catch(() => null));
    await Promise.all(jobs);
    try {
      if (document.getElementById('bt-friend-parity-extras') && BT.renderContent) BT.renderContent();
      if (BT.renderNav) BT.renderNav();
    } catch (_) {}
  }

  function setCodeBtnBusy(busy) {
    const btn = document.querySelector('[data-ga="friend-add"]');
    if (!btn) return;
    if (busy) {
      if (!btn.dataset.spLabel) btn.dataset.spLabel = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = L('发送中…', 'Sending…');
    } else {
      btn.disabled = false;
      btn.innerHTML = btn.dataset.spLabel || L('发送申请', 'Send Request');
    }
  }

  function restorePidButtons(pid) {
    const buttons = document.querySelectorAll('button[data-ga="friend-add-id"]');
    const requested = S.requestedIds.has(pid) || currentOutgoingIds().has(pid);
    buttons.forEach((b) => {
      if (b.dataset.playerId !== pid) return;
      b.disabled = requested;
      b.innerHTML = requested ? ('✓ ' + esc(L('已申请', 'Requested'))) : ('➕ ' + esc(L('加好友', 'Add Friend')));
    });
  }

  async function sendByPlayerId(playerId) {
    const pid = String(playerId || '').trim();
    if (!pid || S.pendingIds.has(pid)) return false;
    if (S.requestedIds.has(pid)) {
      say(L('已向对方发送过好友申请，请等待对方同意', 'You already sent a request to them. Please wait for their response.'), false);
      return false;
    }
    S.pendingIds.add(pid);
    const btns = Array.from(document.querySelectorAll('button[data-ga="friend-add-id"]')).filter((b) => b.dataset.playerId === pid);
    btns.forEach((b) => {
      if (!b.dataset.spLabel) b.dataset.spLabel = b.innerHTML;
      b.disabled = true;
      b.textContent = L('发送中…', 'Sending…');
    });

    let ok = false;
    try {
      const res = await BT.api('POST', '/social/friends/requests', { playerId: pid });
      const reqInfo = res && res.request;
      if (reqInfo && reqInfo.accepted) {
        say(L('已成为好友！', 'You are now friends!'), false);
      } else {
        S.requestedIds.add(pid);
        say(L('好友申请已发送，等待对方同意', 'Friend request sent. Waiting for them to accept.'), false);
      }
      ok = true;
    } catch (err) {
      const msg = (err && (err.message || err.rawMessage)) || (BT.friendlyError ? BT.friendlyError(err) : String(err || ''));
      say(msg || L('发送失败，请稍后重试', 'Failed to send. Please try again later.'), true);
    }

    S.pendingIds.delete(pid);
    try { await refreshSocialAfterSend(); } catch (_) {}
    btns.forEach((b) => {
      if (!b.isConnected) return;
      if (S.requestedIds.has(pid)) {
        b.disabled = true;
        b.innerHTML = '✓ ' + esc(L('已申请', 'Requested'));
      } else {
        b.disabled = false;
        b.innerHTML = b.dataset.spLabel || ('➕ ' + esc(L('加好友', 'Add Friend')));
      }
    });
    restorePidButtons(pid);
    return ok;
  }

  async function sendByCode() {
    if (S.codeBusy) return false;
    const input = document.getElementById('bt-add-friend-code');
    const code = String((input && input.value) || '').trim().toUpperCase();
    if (input && input.value !== code) input.value = code;
    if (!code) {
      say(L('请输入对方好友码', 'Please enter a friend code.'), true);
      return false;
    }
    S.codeBusy = true;
    setCodeBtnBusy(true);

    let ok = false;
    try {
      const res = await BT.api('POST', '/social/friends/requests', { friendCode: code });
      const reqInfo = res && res.request;
      S.requestedCodes.add(code);
      if (reqInfo && reqInfo.playerId) {
        if (reqInfo.accepted) {
          say(L('已成为好友！', 'You are now friends!'), false);
        } else {
          S.requestedIds.add(String(reqInfo.playerId));
          say(L('好友申请已发送，等待对方同意', 'Friend request sent. Waiting for them to accept.'), false);
        }
      } else {
        say(L('好友申请已发送，等待对方同意', 'Friend request sent. Waiting for them to accept.'), false);
      }
      if (input) input.value = '';
      ok = true;
    } catch (err) {
      const msg = (err && (err.message || err.rawMessage)) || (BT.friendlyError ? BT.friendlyError(err) : String(err || ''));
      say(msg || L('发送失败，请检查好友码后重试', 'Failed to send. Check the friend code and try again.'), true);
    }

    if (ok) {
      try { await refreshSocialAfterSend(); } catch (_) {}
    } else {
      // 失败时保留输入框中已输入的好友码，只原位刷新申请列表与推荐关系
      try {
        await Promise.all([fetchFriendsFresh(), Array.isArray(S.discover.items) ? fetchDiscover(true).catch(() => null) : Promise.resolve()]);
        updateOutgoingDom();
        updateDiscoverDom();
      } catch (_) {}
    }
    S.codeBusy = false;
    setCodeBtnBusy(false);
    return ok;
  }

  // 捕获阶段统一拦截，防止 game-core 的 data-ga 冒泡分发与本委托重复请求
  document.addEventListener('click', (ev) => {
    const target = ev.target;
    if (!target || !target.closest) return;
    try {
      const addIdBtn = target.closest('[data-ga="friend-add-id"], [data-action="friend-add-id"]');
      if (addIdBtn) {
        ev.preventDefault();
        ev.stopPropagation();
        if (addIdBtn.disabled) return;
        sendByPlayerId(addIdBtn.dataset.playerId || addIdBtn.dataset.id);
        return;
      }
      const codeBtn = target.closest('[data-ga="friend-add"]');
      if (codeBtn) {
        ev.preventDefault();
        ev.stopPropagation();
        if (codeBtn.disabled || S.codeBusy) return;
        sendByCode();
      }
    } catch (_) {}
  }, true);

  document.addEventListener('input', (ev) => {
    const el = ev.target;
    if (!el || !el.id) return;
    try {
      if (el.id === 'bt-add-friend-code') {
        const up = String(el.value || '').toUpperCase();
        if (el.value !== up) {
          const start = el.selectionStart;
          const end = el.selectionEnd;
          el.value = up;
          try { if (start != null) el.setSelectionRange(start, end); } catch (_) {}
        }
      } else if (el.id === 'bt-friend-discover-q') {
        S.discover.query = String(el.value || '');
      }
    } catch (_) {}
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Enter' || !ev.target) return;
    try {
      if (ev.target.id === 'bt-add-friend-code') {
        ev.preventDefault();
        if (!S.codeBusy) sendByCode();
      } else if (ev.target.id === 'bt-friend-discover-q') {
        ev.preventDefault();
        S.discover.query = String(ev.target.value || '');
        fetchDiscover(true, S.discover.query);
      }
    } catch (_) {}
  });

  function enhanceFriendCodeInputDom() {
    const input = document.getElementById('bt-add-friend-code');
    if (!input) return;
    input.setAttribute('autocapitalize', 'characters');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('autocomplete', 'off');
    input.style.textTransform = 'uppercase';
    input.placeholder = L('输入对方好友码（自动大写），如 BLMCTKGS', 'Enter friend code (auto-uppercase), e.g. BLMCTKGS');
    if (input.parentElement && input.parentElement.parentElement && !input.parentElement.parentElement.querySelector('[data-sp-case-hint]')) {
      const hint = document.createElement('div');
      hint.className = 'bt-muted';
      hint.setAttribute('data-sp-case-hint', '1');
      hint.style.cssText = 'font-size:11px;margin-top:4px;color:rgba(240,207,120,.88)';
      hint.textContent = '💡 ' + L('好友码不区分大小写，输入会自动转为大写；发出的申请需对方同意', 'Friend codes are case-insensitive and auto-capitalized. Requests need the other player\'s approval.');
      input.parentElement.insertAdjacentElement('afterend', hint);
    }
  }

  BT.actions['friend-add-id'] = (el) => sendByPlayerId(el && el.dataset && (el.dataset.playerId || el.dataset.id));
  BT.actions['friend-add'] = () => sendByCode();
  BT.actions['friend-discover-refresh'] = async (el) => {
    if (el) el.disabled = true;
    try { await fetchDiscover(true, S.discover.query || ''); } finally { if (el && el.isConnected) el.disabled = false; }
  };
  BT.actions['friend-discover-search'] = async () => {
    const q = (document.getElementById('bt-friend-discover-q') || {}).value || '';
    S.discover.query = String(q);
    await fetchDiscover(true, S.discover.query);
  };

  // 包装最终生效的 BT.pages.social（兼容 p3/p4/p5/ux 等前置包装）
  const origSocial = BT.pages.social;
  if (typeof origSocial === 'function' && !origSocial.__spSocialWrapped) {
    const wrappedSocial = function () {
      const html = origSocial.apply(this, arguments);
      try {
        const sub = (BT.sub && BT.sub.social) || 'friends';
        if (sub !== 'friends') return html;
        Promise.resolve().then(() => {
          try {
            enhanceFriendCodeInputDom();
            kickSocialData();
          } catch (_) {}
        });
        return String(html || '') +
          `<div id="bt-friend-parity-extras" style="display:flex;flex-direction:column;gap:18px;margin-top:18px">` +
            `<div id="bt-friend-outgoing-wrap">${outgoingSectionHtml(currentOutgoingList())}</div>` +
            discoverSectionHtml() +
          `</div>`;
      } catch (_) {
        return html;
      }
    };
    wrappedSocial.__spSocialWrapped = true;
    BT.pages.social = wrappedSocial;
  }

  // 暴露只读调试/测试句柄（不污染全局交互）
  window.BTSocialParity = {
    state: S,
    friendlyError: (x, c, s) => BT.friendlyError(x, c, s),
    sendByCode,
    sendByPlayerId,
    fetchDiscover,
    L,
  };
})();
