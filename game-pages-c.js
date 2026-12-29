// Bloomtopia Web — World, Story, Letters, Gacha, Pass, Diamond, Codex, More & Settings (Pages C)
(function () {
  const BT = window.BT;
  const t = BT.t;
  const esc = BT.esc;

  // ==========================================================================
  // MORE HUB
  // ==========================================================================
  BT.pages.more = function () {
    const cards = [
      { id: 'backpack', icon: '🎒', title: '背包中心', sub: '物品宫格 · 快捷功能 · 双图鉴与写真' },
      { id: 'floristry', icon: '💐', title: '花艺工坊', sub: '搭配花束 · 花艺评分订单', bg: "url('./assets/cinematic/cine-s3-heart.jpg')" },
      { id: 'market', icon: '🌹', title: '鲜花集市', sub: '出售分解 · 挂牌交易 · 拍卖' },
      { id: 'story', icon: '📖', title: '花园物语', sub: '晚星与阿屿 · 主线记忆剧情', bg: "url('./assets/cinematic/cine-s5-lantern.jpg')" },
      { id: 'letters', icon: '✉️', title: '晚星的信笺', sub: '来自远方的手写书信', bg: "url('./assets/cinematic/cine-s4-altar.jpg')" },
      { id: 'world', icon: '🌍', title: '花屿世界', sub: '天气节气 · 生态共生 · 住民互动' },
      { id: 'codex', icon: '🌺', title: '花种图鉴', sub: '收集记录与品种详情', bg: "url('./assets/ui/banner-collection.jpg')" },
      { id: 'diamond', icon: '💎', title: '钻石花图鉴', sub: '30 种珍稀钻石花探索任务' },
      { id: 'gacha', icon: '🔮', title: '星辉祈愿', sub: '祈愿温室 · 星尘兑换限定好礼' },
      { id: 'pass', icon: '🎫', title: '季节通行证', sub: '赛季等级免费奖励' },
      { id: 'orders', icon: '📦', title: '鲜花订单', sub: '集齐花材交付赚金币' },
      { id: 'leaderboard', icon: '🏆', title: '排行榜', sub: '等级 / 图鉴 / 订单 / 收获榜' },
      { id: 'events', icon: '🎉', title: '活动与赛季', sub: '限时活动里程碑奖励' },
      { id: 'notifications', icon: '🔔', title: '消息通知', sub: '好友互动与系统信件' },
      { id: 'ledger', icon: '📒', title: '经济账本', sub: '每一笔金币与星辰去向' },
      { id: 'checkin', icon: '📅', title: '每日签到福利', sub: '七日新芽礼 · 30日循环礼 · 星芒券与花盆' },
      { id: 'levels', icon: '🎖️', title: '等级与解锁', sub: '50 级成长奖励 · 解锁矩阵' },
      { id: 'settings', icon: '⚙️', title: '设置与账号', sub: '昵称 · 账号绑定登录 · 礼物码' },
    ];
    return `
      <div class="bt-banner" style="background-image:url('./assets/ui/top-bar-art.png'), url('./assets/scenes/main_t2.jpg')">
        <div><h1>✨ ${t('花屿万象')}</h1><p>${t('与 App 完整同步的所有玩法与功能：花艺、剧情、集市、祈愿、图鉴与账号设置，一应俱全。')}</p></div>
      </div>
      <div class="bt-menu-grid">
        ${cards.map((c) => `<button type="button" class="bt-menu-card" data-ga="nav" data-target="${c.id}" style="${c.bg ? `background-image:${c.bg}` : ''}">
          <div>
            <span class="bt-menu-icon">${c.icon}</span>
            <div class="bt-menu-title">${t(c.title)}</div>
            <div class="bt-menu-sub">${t(c.sub)}</div>
          </div>
        </button>`).join('')}
      </div>`;
  };

  // ==========================================================================
  // WORLD — weather, ecology, companions, residents
  // ==========================================================================
  BT.pages.world = function () {
    BT.loadModule('worldFull', () => BT.api('GET', '/world'));
    const w = BT.cache.worldFull || BT.core.world;
    if (!w) return `<div class="bt-skeleton" style="height:260px;margin-top:30px"></div>`;
    const weather = w.weather || {};
    const time = w.timeOfDay || {};
    const solar = w.solarTerm || {};
    const eco = w.ecology || {};
    const residents = w.residents || [];
    const companions = w.companions || [];
    return `
      <div class="bt-banner" style="background-image:url('./assets/scenes/pond_t2.jpg')">
        <div><h1>🌍 ${t('花屿世界')}</h1><p>${t('花屿的每一次风起雨落，都与你种下的每一朵花息息相关。')}</p></div>
      </div>
      <div class="bt-grid bt-grid-3" style="margin-bottom:20px">
        <div class="bt-card bt-card-pad">
          <div class="bt-badge bt-badge-jade">⛅ ${t('当前天气')}</div>
          <h3 style="font-family:var(--bt-serif);font-size:22px;margin:10px 0 6px;color:var(--bt-gold-bright)">${esc(weather.name || '')}</h3>
          <p class="bt-muted" style="font-size:12.5px;margin:0 0 10px">${esc(weather.description || '')}</p>
          <div class="bt-tag-list">${(weather.effects || []).map((e) => `<span class="bt-badge">${esc(e)}</span>`).join('')}</div>
        </div>
        <div class="bt-card bt-card-pad">
          <div class="bt-badge bt-badge-gold">🌙 ${t('时段与节气')}</div>
          <div style="margin:12px 0;font-size:15px;font-weight:700">${esc(time.name || '')} · ${esc(solar.name || '')}</div>
          <p class="bt-muted" style="font-size:12.5px;margin:0">${esc(time.description || '')} (${t('生长')} ${Number(time.growthPct || 0) >= 0 ? '+' : ''}${time.growthPct || 0}%)</p>
          <p class="bt-muted" style="font-size:12.5px;margin-top:8px">${esc(solar.description || '')}</p>
        </div>
        <div class="bt-card bt-card-pad">
          <div class="bt-badge bt-badge-blue">🦋 ${t('生态与采集')}</div>
          <p class="bt-muted" style="font-size:12.5px;margin:12px 0">${esc(eco.description || t('花粉浓度与蜜蜂活跃度影响花朵授粉质量'))}</p>
          <div class="bt-row" style="font-size:12.5px"><span>🍯 ${t('花粉活性')}：<b>${esc(eco.pollenActivity || eco.beeActivity || '')}</b></span></div>
        </div>
      </div>

      <h3 class="bt-card-title" style="margin-bottom:12px">🏡 ${t('花屿住民 · 羁绊互动')}</h3>
      <div class="bt-grid bt-grid-3" style="margin-bottom:24px">
        ${residents.map((r) => `<div class="bt-card bt-card-pad" style="display:flex;flex-direction:column">
          <div class="bt-row" style="justify-content:space-between">
            <div style="display:flex;align-items:center;gap:10px">
              <span class="bt-avatar-circle" style="width:42px;height:42px;font-size:18px">${esc((r.name || '花').slice(0, 1))}</span>
              <div><div style="font-weight:700;color:var(--bt-gold-bright)">${esc(r.name)}</div><div class="bt-muted" style="font-size:11px">${esc(r.role || '')}</div></div>
            </div>
            ${r.unlocked ? `<span class="bt-badge bt-badge-jade">Lv.${r.level || 1} · ${r.affinity || 0}</span>` : `<span class="bt-badge">🔒</span>`}
          </div>
          <p class="bt-muted" style="font-size:12.5px;line-height:1.6;flex:1;margin:12px 0">${esc(r.bio || r.quote || '')}</p>
          ${r.canInteract ? `<button type="button" class="bt-btn bt-btn-primary bt-btn-sm bt-btn-block" data-ga="resident-interact" data-key="${esc(r.key)}">💬 ${t('聊聊天（今日可互动）')}</button>` : `<div class="bt-muted" style="text-align:center;font-size:11.5px">${r.unlocked ? t('今日已互动，明天再来吧') : t('解锁条件：') + (r.unlockDiscoveries || t('继续探索花园发现更多花种'))}</div>`}
        </div>`).join('')}
      </div>

      ${companions.length ? `<div class="bt-card"><div class="bt-card-head"><h3 class="bt-card-title">🐾 ${t('花园小伙伴')}</h3></div><div class="bt-card-pad bt-grid bt-grid-4 bt-grid-mobile-2">
        ${companions.map((c) => `<div style="padding:13px;border-radius:14px;background:rgba(255,255,255,.04);text-align:center"><div style="font-size:28px">🦌</div><div style="font-weight:700;font-size:13px">${esc(c.name || '')}</div><div class="bt-muted" style="font-size:11px">${esc(c.statusText || c.description || '')}</div></div>`).join('')}
      </div></div>` : ''}`;
  };
  BT.actions['resident-interact'] = (el) => BT.act(async () => {
    const r = await BT.api('POST', `/world/residents/${encodeURIComponent(el.dataset.key)}/interact`, {});
    if (r) setTimeout(() => BT.openModal({ type: 'simpleHtml', title: t('住民心语'), html: `<div style="text-align:center"><p style="font-family:var(--bt-serif);font-size:16px;color:var(--bt-gold-bright)">“${esc(r.dialogue || r.quote || r.message || '')}”</p><div style="margin-top:10px">${BT.rewardHtml(r.rewards, false)}</div></div>` }), 60);
    return r;
  }, null, { after: () => BT.ensure('worldFull', () => BT.api('GET', '/world'), { force: true }) });

  // ==========================================================================
  // STORY & LETTERS
  // ==========================================================================
  const CHAPTER_ART = ['cine-s1-seed.jpg', 'cine-s2-frost.jpg', 'cine-s3-heart.jpg', 'cine-s4-altar.jpg', 'cine-s5-lantern.jpg', 'cine-s6-reunion.jpg', 'cine-s3-heart.jpg', 'cine-s6-reunion.jpg'];

  BT.pages.story = function () {
    BT.loadModule('storyFull', () => BT.api('GET', '/story'));
    const s = BT.cache.storyFull || BT.core.story;
    if (!s) return `<div class="bt-skeleton" style="height:260px"></div>`;
    const chapters = s.chapters || [];
    return `
      <div class="bt-banner" style="background-image:url('./assets/cinematic/cine-s6-reunion.jpg')">
        <div><h1>📖 ${t('花园物语')}</h1><p>${t('每一朵花都是一段记忆。与晚星和阿屿一起，把花屿失落的春天找回来。')}</p></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:16px">
        ${chapters.map((c, i) => `<div class="bt-card" style="display:grid;grid-template-columns:230px minmax(0,1fr);overflow:hidden">
          <div style="background-image:url('./assets/cinematic/${CHAPTER_ART[i % CHAPTER_ART.length]}');background-size:cover;background-position:center;min-height:160px;position:relative">
            <span class="bt-badge ${c.completed ? 'bt-badge-jade' : c.unlocked ? 'bt-badge-gold' : ''}" style="position:absolute;top:10px;left:10px">${c.completed ? t('已重温') : c.unlocked ? t('已解锁') : '🔒 ' + t('未解锁')}</span>
          </div>
          <div class="bt-card-pad" style="display:flex;flex-direction:column;justify-content:space-between">
            <div>
              <div class="bt-muted" style="font-size:11.5px;letter-spacing:1px">${t('第 {0} 章', [c.order || i + 1])} · ${esc(c.subtitle || '')}</div>
              <h3 style="font-family:var(--bt-serif);font-size:22px;margin:6px 0 8px;color:var(--bt-gold-bright)">${esc(c.title)}</h3>
              <p class="bt-muted" style="font-size:12.5px;margin:0">${c.unlocked ? t('{0} 段对白 · 阅读完整章节获取剧情奖励', [(c.dialogue || []).length]) : t('继续培育花朵、提升等级即可解锁本章故事。')}</p>
            </div>
            <div style="margin-top:14px">
              <button type="button" class="bt-btn ${c.unlocked ? 'bt-btn-primary' : ''}" data-ga="story-open" data-key="${esc(c.key)}" ${!c.unlocked ? 'disabled' : ''}>${c.completed ? t('重温故事') : t('进入章节')}</button>
            </div>
          </div>
        </div>`).join('')}
      </div>
      <style>@media(max-width:680px){.bt-card[style*="grid-template-columns:230px"]{grid-template-columns:1fr!important}}</style>`;
  };

  BT.modals.storyChapter = (m) => {
    const data = BT.cache.storyFull || BT.core.story || {};
    const chapters = data.chapters || [];
    const ch = chapters.find((c) => c.key === m.chapterKey);
    if (!ch) return '';
    const lines = ch.dialogue || [];
    const idx = Math.min(m.idx || 0, Math.max(0, lines.length - 1));
    const line = lines[idx] || { text: '', speaker: '' };
    const bgArt = CHAPTER_ART[(Number(ch.order || 1) - 1) % CHAPTER_ART.length];
    const spk = String(line.speaker || '');
    const portrait = spk.includes('晚星') || /vesper/i.test(spk) ? 'cine-vesper.jpg' : spk.includes('阿屿') || /yu|aya/i.test(spk) ? 'cine-yu.jpg' : null;
    const isLast = idx >= lines.length - 1;

    const body = `<div class="bt-vn-stage" style="background-image:linear-gradient(180deg,rgba(5,16,11,.25),rgba(5,16,11,.7)),url('./assets/cinematic/${bgArt}')">
      ${portrait ? `<div style="position:absolute;top:22px;left:24px;width:130px;height:130px;border-radius:22px;overflow:hidden;border:2px solid rgba(232,199,120,.65);box-shadow:0 14px 34px rgba(0,0,0,.5)"><img src="./assets/cinematic/${portrait}" style="width:100%;height:100%;object-fit:cover" alt="" /></div>` : ''}
      <div style="position:absolute;top:20px;right:22px" class="bt-row">
        <span class="bt-badge bt-badge-gold">${t('第 {0} 章', [ch.order])} · ${esc(ch.title)}</span>
      </div>
      <div class="bt-vn-dialog" data-ga="story-next">
        <div class="bt-vn-speaker">${esc(line.speaker || t('花屿物语'))}</div>
        <p class="bt-vn-text">${esc(line.text)}</p>
        <div class="bt-vn-controls">
          <span>${idx + 1} / ${Math.max(1, lines.length)}</span>
          <span class="bt-gold-text">${isLast ? (ch.completed ? t('点击重读完毕') : t('点击完成本章')) + ' ›' : t('点击继续') + ' ›'}</span>
        </div>
      </div>
    </div>`;
    return `<div class="bt-modal-head"><h3 class="bt-modal-title">${esc(ch.title)}</h3><button type="button" class="bt-modal-close" data-ga="close-modal">✕</button></div><div style="overflow:auto">${body}</div>`;
  };

  BT.pages.letters = function () {
    BT.loadModule('lettersFull', () => BT.api('GET', '/story/letters'));
    const data = BT.cache.lettersFull || BT.core.letters;
    if (!data) return `<div class="bt-skeleton" style="height:220px"></div>`;
    const letters = data.letters || [];
    return `
      <div class="bt-banner" style="background-image:url('./assets/cinematic/cine-s4-altar.jpg')">
        <div><h1>✉️ ${t('晚星的信笺')}</h1><p>${t('随着花园的记忆逐渐复苏，远方寄来的信件一封一封抵达你的邮箱。')}</p></div>
      </div>
      <div class="bt-grid bt-grid-3">
        ${letters.map((l) => `<div class="bt-card bt-card-pad" style="opacity:${l.unlocked ? 1 : 0.6}">
          <div class="bt-between" style="margin-bottom:8px">
            <span class="bt-badge ${l.unlocked && !l.read ? 'bt-badge-gold' : ''}">${l.unlocked ? (l.read ? t('已读信件') : t('新信件 ✉️')) : '🔒 ' + t('未解锁')}</span>
            <span class="bt-muted" style="font-size:11px">${esc(l.sender || '')}</span>
          </div>
          <h3 style="font-family:var(--bt-serif);font-size:18px;color:var(--bt-gold-bright);margin:0 0 8px">${esc(l.title)}</h3>
          <p class="bt-muted" style="font-size:12.5px;min-height:40px;margin:0 0 14px">${l.unlocked ? esc(l.preview || '') : t('继续培育花朵以解锁这封信。')}</p>
          <button type="button" class="bt-btn ${l.unlocked ? 'bt-btn-primary' : ''} bt-btn-sm" data-ga="letter-open" data-key="${esc(l.key)}" ${!l.unlocked ? 'disabled' : ''}>${t('拆开信件')}</button>
        </div>`).join('')}
      </div>`;
  };

  BT.modals.letter = (m) => {
    const data = BT.cache.lettersFull || BT.core.letters || {};
    const l = (data.letters || []).find((x) => x.key === m.key);
    if (!l) return '';
    return BT.modalShell(`✉️ ${esc(l.title)}`, `<div class="bt-paper">
      <div style="text-align:right;font-size:13px;opacity:.75;margin-bottom:16px">${esc(l.senderRole ? l.senderRole + ' · ' : '')}${esc(l.sender || '')}</div>
      ${(l.body || []).map((p) => `<p>${esc(p)}</p>`).join('')}
      <div style="text-align:center;margin-top:22px;font-size:22px">❀</div>
    </div>`, `<button type="button" class="bt-btn bt-btn-primary" data-ga="close-modal">${t('收好这封信')}</button>`);
  };

  BT.actions['story-open'] = (el) => BT.openModal({ type: 'storyChapter', chapterKey: el.dataset.key, idx: 0 });
  BT.actions['story-next'] = async () => {
    const m = BT.modal; if (!m || m.type !== 'storyChapter') return;
    const data = BT.cache.storyFull || BT.core.story || {};
    const ch = (data.chapters || []).find((c) => c.key === m.chapterKey);
    if (!ch) return;
    const lines = ch.dialogue || [];
    if ((m.idx || 0) < lines.length - 1) {
      m.idx = (m.idx || 0) + 1;
      BT.renderModals();
      return;
    }
    if (ch.completed) { BT.closeModal(); return; }
    const res = await BT.act(() => BT.api('POST', `/story/chapters/${encodeURIComponent(ch.key)}/complete`, {}), null, { keepModal: true });
    if (res) {
      await BT.ensure('storyFull', () => BT.api('GET', '/story'), { force: true });
      BT.cache.storyFull = BT.cache.storyFull;
      BT.core.story = BT.cache.storyFull;
      BT.openModal({ type: 'simpleHtml', title: t('记忆已唤醒！'), html: `<div style="text-align:center"><div style="font-size:48px;margin-bottom:10px">🌟</div><p class="bt-gold-text" style="font-size:16px">${esc(ch.title)}</p><div style="margin-top:12px;display:flex;justify-content:center">${BT.rewardHtml(res.rewards || ch.rewards, false)}</div></div>` });
      BT.renderAll();
    }
  };
  BT.actions['letter-open'] = async (el) => {
    const key = el.dataset.key;
    const res = await BT.api('POST', `/story/letters/${encodeURIComponent(key)}/read`, {}).catch(() => null);
    if (res) {
      const fresh = await BT.ensure('lettersFull', () => BT.api('GET', '/story/letters'), { force: true });
      BT.core.letters = fresh;
      BT.openModal({ type: 'letter', key });
      BT.renderAll();
    } else {
      BT.openModal({ type: 'letter', key });
    }
  };

  // ==========================================================================
  // GACHA (星辉祈愿) & PASS (季节通行证)
  // ==========================================================================
  BT.pages.gacha = function () {
    BT.loadModule('gachaData', () => BT.api('GET', '/store/gacha'));
    const d = BT.cache.gachaData;
    if (!d) return `<div class="bt-skeleton" style="height:260px;margin-top:24px"></div>`;
    const pool = d.pool || [];
    return `
      <div class="bt-banner" style="background-image:url('./assets/cinematic/cine-s4-altar.jpg')">
        <div><h1>🔮 ${t('星辉祈愿')}</h1><p>${t('用星辰 ✦ 直接兑换限定花盆、道具与珍稀好礼。当前拥有星辰：')} <b class="bt-gold-text">✦ ${esc(view.wallet?.stardust || 0)}</b></p></div>
      </div>
      <div class="bt-grid bt-grid-3">
        ${pool.map((p) => {
          const rarityMap = { COMMON: ['普通', ''], UNCOMMON: ['高级', 'bt-badge-jade'], RARE: ['稀有', 'bt-badge-blue'], EPIC: ['史诗', 'bt-badge-rose'], LEGENDARY: ['传说', 'bt-badge-gold'] };
          const rm = rarityMap[String(p.rarity || 'COMMON').toUpperCase()] || rarityMap.COMMON;
          return `<div class="bt-card bt-card-pad">
            <div class="bt-between" style="margin-bottom:10px">
              <span class="bt-badge ${rm[1]}">${t(rm[0])}</span>
              <span class="bt-muted" style="font-size:11px">${t('概率')} ${esc(p.rate)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
              <div style="width:72px;height:76px;display:grid;place-items:center;flex-shrink:0">
                ${p.kind === 'FLOWER_POT' ? `<img src="${BT.potImg(p.key)}" style="max-width:100%;max-height:76px" alt="" />` : `<span style="font-size:42px">${p.kind === 'SEED' ? '🌱' : p.kind === 'FERTILIZER' ? '🧪' : '🎁'}</span>`}
              </div>
              <div>
                <div style="font-weight:700;font-size:14px;color:var(--bt-gold-bright)">${p.kind === 'FLOWER_POT' ? esc(BT.potName(p.key)) : esc(p.name)}</div>
                <div class="bt-muted" style="font-size:11.5px;margin-top:3px">${esc(p.description || '')}</div>
                ${Number(p.owned) > 0 ? `<div class="bt-muted" style="font-size:11px;margin-top:3px">${t('已拥有')} ×${p.owned}</div>` : ''}
              </div>
            </div>
            <button type="button" class="bt-btn bt-btn-sm bt-btn-primary bt-btn-block" data-ga="gacha-exchange" data-key="${esc(p.key)}" ${!p.exchangeCost || Number(view.wallet?.stardust || 0) < Number(p.exchangeCost) ? 'disabled' : ''}>✦ ${esc(p.exchangeCost || '—')} ${t('直接兑换')}</button>
          </div>`;
        }).join('')}
      </div>`;
  };
  BT.actions['gacha-exchange'] = (el) => BT.act(() => BT.api('POST', `/store/gacha/exchange/${encodeURIComponent(el.dataset.key)}`, {}), t('兑换成功，物品已发放到仓库'), { after: () => BT.ensure('gachaData', () => BT.api('GET', '/store/gacha'), { force: true }) });

  BT.pages.pass = function () {
    BT.loadModule('passData', () => BT.api('GET', '/store/pass'));
    const p = BT.cache.passData;
    if (!p) return `<div class="bt-skeleton" style="height:260px;margin-top:24px"></div>`;
    return `
      <div class="bt-banner" style="background-image:url('./assets/ui/banner-event.jpg')">
        <div>
          <div class="bt-badge bt-badge-gold" style="margin-bottom:8px">${esc(p.seasonKey || 'SEASON')}</div>
          <h1>🎫 ${t('季节通行证')}</h1>
          <p>${t('完成日常任务累积通行证经验，免费领取各阶奖励。剩余天数：')} <b>${p.daysLeft ?? '—'}</b></p>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        ${(p.tiers || []).map((tr) => `<div class="bt-card" style="padding:14px 18px;border-color:${tr.tier === p.currentTier ? 'var(--bt-gold)' : 'rgba(232,199,120,.16)'}">
          <div class="bt-row" style="justify-content:space-between;flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:14px">
              <span class="bt-badge ${tr.unlocked ? 'bt-badge-gold' : ''}" style="font-size:14px;padding:6px 12px">Lv.${tr.tier}</span>
              <div>
                <div style="font-weight:700;font-size:13px;margin-bottom:4px">${t('免费轨道')} · ${tr.pointsRequired} pts</div>
                <div class="bt-row" style="gap:6px;font-size:12px;color:var(--bt-gold-bright)">${formatPassReward(tr.free)}</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:14px">
              <div class="bt-row" style="font-size:12px;gap:6px">${tr.paid ? `<span class="bt-badge ${tr.paidClaimed ? '' : 'bt-badge-blue'}">${t('进阶')}: ${formatPassReward(tr.paid)}</span>` : ''}</div>
              ${tr.canClaimFree ? `<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="pass-claim" data-tier="${tr.tier}">${t('领取')}</button>` : `<span class="bt-badge">${tr.freeClaimed ? t('已领取') : tr.unlocked ? t('可领取') : t('未达成')}</span>`}
            </div>
          </div>
        </div>`).join('')}
      </div>`;
  };
  function formatPassReward(r) {
    if (!r) return '';
    if (typeof r === 'string') return esc(r);
    return BT.rewardHtml(r, true);
  }
  BT.actions['pass-claim'] = (el) => BT.act(() => BT.api('POST', '/store/pass/claim', { tier: Number(el.dataset.tier), track: 'FREE' }), t('通行证奖励已领取'), { after: () => BT.ensure('passData', () => BT.api('GET', '/store/pass'), { force: true }) });

  // ==========================================================================
  // DIAMOND CODEX (钻石花图鉴)
  // ==========================================================================
  BT.pages.diamond = function () {
    BT.loadModule('diamondData', () => BT.api('GET', '/diamond/codex'));
    const d = BT.cache.diamondData;
    if (!d) return `<div class="bt-skeleton" style="height:260px;margin-top:24px"></div>`;
    const species = d.species || [];
    return `
      <div class="bt-banner" style="background-image:url('./assets/cinematic/cine-s1-seed.jpg')">
        <div>
          <div class="bt-badge bt-badge-gold" style="margin-bottom:8px">💎 ${t('最高培育之巅')}</div>
          <h1>${t('钻石花图鉴')}</h1>
          <p>${t('已揭示 {0}/{1} 种钻石花。完成每一步基因探索任务，即可解锁下一道遗传线索。', [d.revealedCount || 0, d.totalRecipes || 30])}</p>
        </div>
      </div>
      <div class="bt-grid bt-grid-3 bt-grid-mobile-2">
        ${species.slice(0, 30).map((sp) => `<div class="bt-card bt-card-pad" style="border-color:${sp.unlocked ? 'rgba(232,199,120,.55)' : 'rgba(232,199,120,.18)'}">
          <div class="bt-between" style="margin-bottom:8px">
            <span class="bt-badge ${sp.unlocked ? 'bt-badge-gold' : ''}">${sp.unlocked ? t('💎 已揭示') : 'No.' + String(sp.order).padStart(2, '0')}</span>
            <span class="bt-muted" style="font-size:11px">${BT.longDur(sp.growSeconds)}</span>
          </div>
          <h3 style="font-family:var(--bt-serif);font-size:18px;margin:0 0 10px;color:var(--bt-gold-bright)">${sp.unlocked ? esc(sp.name) : t('神秘钻石花 #{0}', [sp.order])}</h3>
          <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px">
            ${(sp.steps || []).slice(0, 3).map((st, idx) => `<div style="padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.035);font-size:11.5px">
              <div class="bt-between"><span>${st.discovered ? '✅' : '🔹'} ${esc(st.task?.title || t('探索步骤 {0}', [idx + 1]))}</span></div>
              ${st.task?.description ? `<div class="bt-muted" style="margin-top:3px;font-size:10.5px">${esc(st.task.description)}</div>` : ''}
              ${st.task?.id && !st.discovered ? `<button type="button" class="bt-btn bt-btn-xs ${st.locked ? '' : 'bt-btn-primary'}" style="margin-top:6px" data-ga="diamond-start" data-recipe="${esc(st.recipeId)}">${t('开始探索培育')}</button>` : ''}
            </div>`).join('')}
          </div>
          ${sp.unlocked ? `<div class="bt-muted" style="font-size:11px">✨ ${t('已收录进温室钻石培育谱')}</div>` : `<div class="bt-muted" style="font-size:11px">${t('逐步完成上方任务以揭开它的真容')}</div>`}
        </div>`).join('')}
      </div>`;
  };
  BT.actions['diamond-start'] = (el) => BT.act(() => BT.api('POST', '/diamond/discovery/start', { recipeId: el.dataset.recipe }), t('钻石探索培育已启动！完成后记得回来领取'), { after: () => BT.ensure('diamondData', () => BT.api('GET', '/diamond/codex'), { force: true }) });

  // ==========================================================================
  // CODEX (花种图鉴)
  // ==========================================================================
  BT.pages.codex = function () {
    const flowers = BT.codexList();
    const q = (BT.sub.codexQ || '').toLowerCase();
    const filter = BT.sub.codexRarity || 'ALL';
    const filtered = flowers.filter((f) => {
      if (filter !== 'ALL' && f.rarity !== filter) return false;
      if (q && !String(f.name || '').toLowerCase().includes(q)) return false;
      return true;
    });
    const summary = (view.codex && !Array.isArray(view.codex) && view.codex.summary) || { discovered: flowers.filter((f) => f.discovered).length, total: flowers.length };
    return `
      <div class="bt-banner" style="background-image:url('./assets/ui/banner-collection.jpg')">
        <div><h1>🌺 ${t('花种图鉴')}</h1><p>${t('已发现 {0}/{1} 种花。每一株花朵都记录了它的花语、基因与培育条件。', [summary.discovered || flowers.filter((f) => f.discovered).length, summary.total || flowers.length])}</p></div>
      </div>
      <div class="bt-between" style="margin-bottom:16px;flex-wrap:wrap">
        <div class="bt-seg">
          ${[['ALL', '全部'], ['COMMON', '普通'], ['UNCOMMON', '高级'], ['RARE', '稀有'], ['LEGENDARY', '传说/钻石']].map(([k, l]) => `<button type="button" class="bt-seg-btn ${filter === k ? 'active' : ''}" data-ga="codex-rarity" data-rarity="${k}">${t(l)}</button>`).join('')}
        </div>
        <input class="bt-input" style="max-width:220px" placeholder="${t('搜索花名…')}" value="${esc(BT.sub.codexQ || '')}" id="bt-codex-q" />
      </div>
      <div class="bt-grid bt-grid-4 bt-grid-mobile-2" id="bt-codex-grid">
        ${filtered.map((f) => `<button type="button" class="bt-card" data-ga="codex-detail" data-key="${esc(f.key)}" style="padding:15px;text-align:center;cursor:pointer;transition:transform .16s ease;${f.discovered ? '' : 'opacity:.55'}">
          <div style="height:88px;display:grid;place-items:center;margin-bottom:8px">${f.discovered ? BT.avatar(f.key, { size: 88 }) : `<span style="font-size:38px;filter:grayscale(1)">❔</span>`}</div>
          <div style="font-weight:700;font-size:13.5px;color:var(--bt-gold-bright)">${f.discovered ? esc(BT.flowerTitle(f.key, f.name)) : t('尚未发现')}</div>
          <div class="bt-row" style="justify-content:center;gap:4px;margin-top:6px">${BT.rarityBadge(f.rarity)}<span class="bt-muted" style="font-size:10.5px">${BT.longDur(f.growSeconds)}</span></div>
        </button>`).join('')}
      </div>`;
  };
  BT.actions['codex-rarity'] = (el) => { BT.sub.codexRarity = el.dataset.rarity; BT.renderContent(); };
  document.addEventListener('input', (ev) => {
    if (ev.target && ev.target.id === 'bt-codex-q') {
      BT.sub.codexQ = ev.target.value;
      const q = ev.target.value.toLowerCase();
      document.querySelectorAll('#bt-codex-grid .bt-card').forEach((c) => {
        c.style.display = !q || c.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    }
  });
  BT.actions['codex-detail'] = (el) => {
    const f = BT.codexList().find((x) => x.key === el.dataset.key);
    if (!f) return;
    const base = flowerByKey(f.key);
    const genes = f.genes || base.genes || {};
    const alleleLabel = (s, val) => ({ V: t('紫'), B: t('蓝'), R: t('红'), P: t('粉'), W: t('白'), C: t('水晶'), D: t('重瓣'), S: t('单瓣'), M: t('月光'), H: t('蜜香'), N: t('无香') }[val] || val);
    BT.openModal({
      type: 'simpleHtml',
      title: `${f.name || BT.flowerTitle(f.key)}`,
      sizeClass: 'lg',
      html: `<div style="display:flex;gap:20px;align-items:center;flex-wrap:wrap;margin-bottom:16px">
          <div style="width:130px;height:130px;display:grid;place-items:center;background:radial-gradient(circle,rgba(232,199,120,.2),transparent 70%);border-radius:20px">${f.discovered ? BT.avatar(f.key, { size: 126 }) : '❔'}</div>
          <div style="flex:1;min-width:200px">
            <div class="bt-row" style="gap:6px;margin-bottom:8px">${BT.rarityBadge(f.rarity)}<span class="bt-badge">⏱ ${BT.longDur(f.growSeconds)}</span></div>
            <p class="bt-muted" style="font-size:13px;margin:0">${esc(f.description || base.description || '')}</p>
          </div>
        </div>
        ${genes.color ? `<div class="bt-card" style="padding:12px 15px;background:rgba(255,255,255,.03);margin-bottom:12px">
          <div style="font-weight:700;font-size:12.5px;margin-bottom:6px;color:var(--bt-gold-bright)">🧬 ${t('基础基因型')}</div>
          <div class="bt-muted" style="font-size:12.5px">${t('花色')}：[${(genes.color || []).join(' ')}] · ${t('花型')}：[${(genes.shape || []).join(' ')}] · ${t('花香')}：[${(genes.scent || []).join(' ')}]</div>
        </div>` : ''}
        ${f.grades ? `<div class="bt-row" style="gap:6px;margin-bottom:14px">${['COMMON', 'UNCOMMON', 'RARE', 'LEGENDARY'].map((g) => `<span class="bt-badge ${(f.grades[g] || f.grades.includes?.(g)) ? 'bt-badge-gold' : ''}">${BT.gradeName(g)}</span>`).join('')}</div>` : ''}
        <div class="bt-row" style="gap:8px">
          <button type="button" class="bt-btn bt-btn-primary" data-ga="codex-go-plant" data-key="${esc(f.key)}" ${!f.discovered || f.rarity === 'LEGENDARY' ? 'disabled' : ''}>🌱 ${t('去花园种下它')}</button>
        </div>`,
    });
  };
  BT.actions['codex-go-plant'] = (el) => {
    BT.state.armedSeed = { kind: 'species', flowerKey: el.dataset.key, grade: null };
    BT.state.tray = 'seeds';
    BT.state.seedBagTab = 'species';
    BT.go('garden');
  };

  // ==========================================================================
  // EVENTS, NOTIFICATIONS, LEDGER, WEEKLY, SETTINGS
  // ==========================================================================
  BT.pages.events = function () {
    const events = view.events?.events || [];
    const now = new Date();
    return `
      <div class="bt-banner" style="background-image:url('./assets/ui/banner-event.jpg')">
        <div><h1>🎉 ${t('活动与赛季')}</h1><p>${t('参与限时花屿庆典与赛季挑战，收集活动积分兑换里程碑好礼。')}</p></div>
      </div>
      <div class="bt-grid bt-grid-2">
        ${events.map((ev) => {
          const statusText = ev.status || (new Date(ev.endsAt) > now ? 'ACTIVE' : 'ENDED');
          const label = statusText === 'ACTIVE' ? t('进行中') : statusText === 'UPCOMING' ? t('即将开始') : t('已结束');
          return `<div class="bt-card bt-card-pad">
            <div class="bt-between" style="margin-bottom:8px">
              <span class="bt-badge ${statusText === 'ACTIVE' ? 'bt-badge-jade' : ''}">${label}</span>
              ${ev.endsAt ? `<span class="bt-muted" style="font-size:11px">${t('截止')} ${new Date(ev.endsAt).toLocaleDateString(BT.isEn() ? 'en-US' : 'zh-CN')}</span>` : ''}
            </div>
            <h3 style="font-family:var(--bt-serif);font-size:20px;color:var(--bt-gold-bright);margin:0 0 6px">${esc(ev.name)}</h3>
            <p class="bt-muted" style="font-size:12.5px;margin:0 0 12px">${esc(ev.description || '')}</p>
            ${(ev.milestones || []).length ? `<div class="bt-grid" style="gap:8px">${ev.milestones.map((m) => `<div class="bt-between" style="padding:9px 11px;border-radius:11px;background:rgba(255,255,255,.035)">
              <div style="font-size:12px"><b>${esc(m.title)}</b> <span class="bt-muted">${t('需积分')} ${m.points || m.threshold || ''}</span></div>
              <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="event-claim" data-event="${esc(ev.key)}" data-ms="${esc(m.key)}" ${!m.canClaim ? 'disabled' : ''}>${m.claimed ? t('已领取') : t('领取')}</button>
            </div>`).join('')}</div>` : ''}
          </div>`;
        }).join('')}
      </div>`;
  };
  BT.actions['event-claim'] = (el) => BT.act(() => apiAdapter.claimEventMilestone(el.dataset.event, el.dataset.ms), t('活动奖励已领取'));

  BT.pages.notifications = function () {
    const list = view.notifications?.notifications || view.notifications?.items || [];
    return `<div class="bt-page-head">
        <div><h1 class="bt-page-title">🔔 ${t('消息通知')}</h1><p class="bt-page-desc">${t('未读消息 {0} 条', [view.notifications?.unreadCount || 0])}</p></div>
        <button type="button" class="bt-btn" data-ga="notif-read-all">${t('全部标为已读')}</button>
      </div>
      <div class="bt-card">
        ${list.length ? list.map((n) => `<div class="bt-between" style="padding:14px 20px;border-bottom:1px solid rgba(255,255,255,.06);background:${n.read ? 'transparent' : 'rgba(232,199,120,.05)'}" data-ga="notif-read" data-id="${esc(n.id)}" role="button" tabindex="0">
          <div style="display:flex;gap:12px;align-items:center;flex:1">
            <span style="font-size:20px">${n.read ? '📭' : '📬'}</span>
            <div><div style="font-weight:700;font-size:13.5px">${esc(n.title)}</div><div class="bt-muted" style="font-size:12px;margin-top:2px">${esc(n.body || n.content || '')}</div></div>
          </div>
          <button type="button" class="bt-btn bt-btn-xs bt-btn-ghost" data-ga="notif-delete" data-id="${esc(n.id)}" title="${t('删除')}">✕</button>
        </div>`).join('') : `<div class="bt-empty">${t('暂无消息通知')}</div>`}
      </div>`;
  };
  BT.actions['notif-read'] = async (el, ev) => {
    if (ev.target.closest('[data-ga="notif-delete"]')) return;
    await apiAdapter.markNotificationRead(el.dataset.id).catch(() => {});
    await reload().catch(() => {});
    BT.renderAll();
  };
  BT.actions['notif-delete'] = async (el) => {
    await apiAdapter.deleteNotification(el.dataset.id).catch(() => {});
    await reload().catch(() => {});
    BT.renderAll();
  };
  BT.actions['notif-read-all'] = () => BT.act(() => apiAdapter.markAllNotificationsRead(), t('已全部标为已读'));

  const REASON_LABELS = {
    ACHIEVEMENT_REWARD: '成就奖励', ADMIN_GRANT: '运营补发', AUCTION_BID: '拍卖出价', AUCTION_REFUND: '拍卖退回',
    AUCTION_SETTLE: '拍卖结算', BREEDING_COST: '杂交消耗', BREEDING_SLOT_PURCHASE: '解锁培育舱位', CODEX_DISCOVERY: '图鉴解锁奖励',
    DIAMOND_DISCOVERY_REWARD: '钻石花探索奖励', EVENT_REWARD: '活动奖励', EXCHANGE_STARDUST_TO_COINS: '星辰兑换金币', FERTILIZE_BASIC: '施肥照料',
    FLORISTRY_REWARD: '花艺订单奖励', FLOWER_DECOMPOSE: '花朵分解', FLOWER_SELL: '花朵出售', GACHA_DUPLICATE: '祈愿重复返还',
    GACHA_EXCHANGE: '星辉祈愿兑换', GIFT_CODE: '礼包码兑换', HARVEST: '花朵收获', MARKET_BUY: '集市购买',
    MARKET_SELL: '集市出售', ORDER_REWARD: '订单奖励', QUEST_REWARD: '任务奖励', RECIPE_FIRST_DISCOVERY: '首次发现配方',
    REGISTER_REWARD: '注册好礼', RESEARCH_SPEEDUP: '研究加速', RESIDENT_AFFINITY: '住民好感奖励', SHOP_PURCHASE: '商店购买',
    STORY_PROLOGUE_BLOOM_REWARD: '序章开花奖励', STORY_REWARD: '剧情章节奖励', TUTORIAL_REWARD: '新手修行奖励', WEEKLY_ACTIVITY_CHEST: '每周活跃宝箱',
    WELCOME_GRANT: '新手启动赠礼',
  };
  const CURRENCY_LABELS = {
    coins: '金币', stardust: '星辰', petals: '花瓣', dew: '露水',
    COINS: '金币', STARDUST: '星辰', PETALS: '花瓣', DEW: '露水',
  };
  BT.pages.ledger = function () {
    BT.loadModule('ledgerPageData', () => BT.api('GET', '/economy/ledger?limit=60'));
    const raw = BT.cache.ledgerPageData;
    const arr = (raw && raw.entries) || view.ledger?.entries || [];
    return `<div class="bt-page-head"><div><h1 class="bt-page-title">📒 ${t('经济账本')}</h1><p class="bt-page-desc">${t('记录金币、星辰、花瓣与露水的每一次变动。')}</p></div></div>
      <div class="bt-card">
        ${arr.length ? arr.slice(0, 60).map((e) => {
          const delta = Number(e.delta !== undefined ? e.delta : (e.amount || 0));
          const reason = e.reason || e.type || '';
          const labelKey = REASON_LABELS[reason];
          const curLabel = CURRENCY_LABELS[e.currency] || e.currency || '';
          return `<div class="bt-between" style="padding:12px 20px;border-bottom:1px solid rgba(255,255,255,.05);font-size:12.5px">
            <div><b>${labelKey ? esc(t(labelKey)) : esc(reason)}</b><div class="bt-muted" style="font-size:11px">${e.createdAt ? new Date(e.createdAt).toLocaleString() : ''}</div></div>
            <span style="font-weight:800;color:${delta >= 0 ? 'var(--bt-mint)' : '#ffb3b3'}">${delta >= 0 ? '+' : ''}${esc(e.delta)} ${curLabel ? esc(t(curLabel)) : ''}</span>
          </div>`;
        }).join('') : `<div class="bt-empty">${t('暂无账本记录')}</div>`}
      </div>`;
  };

  BT.pages.settings = function () {
    const acc = view.account || {};
    const nick = acc.nickname || '';
    return `
      <div class="bt-page-head"><div><h1 class="bt-page-title">⚙️ ${t('设置与账号')}</h1><p class="bt-page-desc">${t('管理你的花匠档案、账号安全与网页偏好。')}</p></div></div>
      <div class="bt-grid bt-grid-2">
        <div class="bt-card bt-card-pad">
          <h3 class="bt-card-title" style="font-size:16px;margin-bottom:12px">👤 ${t('花匠档案')}</h3>
          <div class="bt-muted" style="font-size:13px;margin-bottom:8px">${t('当前身份')}：<b style="color:var(--bt-text)">${acc.isGuest ? t('游客花匠（数据保存在本设备）') : t('正式注册花匠 · 已同步云端')}</b></div>
          <div class="bt-muted" style="font-size:13px;margin-bottom:14px">${t('好友码')}：<b class="bt-gold-text">${esc(acc.friendCode || '')}</b></div>
          <label class="bt-label">${t('修改昵称（2-12 个字符）')}</label>
          <div class="bt-row" style="flex-wrap:nowrap">
            <input class="bt-input" id="bt-nick-input" maxlength="12" value="${esc(nick)}" />
            <button type="button" class="bt-btn bt-btn-primary" data-ga="save-nickname" style="flex-shrink:0">${t('保存')}</button>
          </div>
          ${acc.isGuest ? `<button type="button" class="bt-btn bt-btn-primary bt-btn-block" style="margin-top:14px" data-ga="open-auth" data-tab="bind">🎁 ${t('绑定邮箱升级为正式账号（领好礼）')}</button>` : ''}
        </div>

        <div class="bt-card bt-card-pad">
          <h3 class="bt-card-title" style="font-size:16px;margin-bottom:12px">🔐 ${t('账号安全与切换')}</h3>
          <div class="bt-row" style="margin-bottom:12px">
            <button type="button" class="bt-btn" data-ga="open-auth" data-tab="login">🔑 ${t('登录其他账号')}</button>
            ${!acc.isGuest ? `<button type="button" class="bt-btn bt-btn-ghost" data-ga="account-logout">${t('退出当前账号')}</button>` : ''}
          </div>
          <div class="bt-label">${t('界面语言')} / Language</div>
          <div class="bt-seg" style="margin-bottom:14px">
            <button type="button" class="bt-seg-btn ${!BT.isEn() ? 'active' : ''}" data-ga="set-lang" data-lang="zh">中文</button>
            <button type="button" class="bt-seg-btn ${BT.isEn() ? 'active' : ''}" data-ga="set-lang" data-lang="en">English</button>
          </div>
          <div class="bt-label">${t('兑换码（礼物码）')}</div>
          <div class="bt-row" style="flex-wrap:nowrap">
            <input class="bt-input" id="bt-gift-code-input" placeholder="${t('输入礼包兑换码')}" />
            <button type="button" class="bt-btn" data-ga="redeem-code" style="flex-shrink:0">${t('兑换')}</button>
          </div>
        </div>

        <div class="bt-card bt-card-pad" style="grid-column:1/-1">
          <h3 class="bt-card-title" style="font-size:16px;margin-bottom:10px">✨ ${t('帮助与导览')}</h3>
          <div class="bt-row">
            <button type="button" class="bt-btn bt-btn-primary" data-ga="start-guide">✨ ${t('开启网页新手互动引导')}</button>
            <button type="button" class="bt-btn" data-ga="refresh-data">↻ ${t('立即从服务器同步最新进度')}</button>
          </div>
          <div class="bt-muted" style="font-size:12px;line-height:1.8;margin-top:12px">
            <p style="margin:0 0 6px">${t('养护规则：花永不因缺水、缺肥或虫患枯死（健康最低 40、品质最低 70）。水分低于 15 会进入「口渴小憩」减速 50%，浇水 +30 水分后恢复全速（基础蒸发约 5/小时，温室约 4、池塘约 3）。')}</p>
            <p style="margin:0">${t('除虫 1 次清除并防虫 24 小时；速生营养液减少剩余生长时间 15%、盛放精华减少 30%。每日「晨露唤醒」推进全园剩余生长时间 20%（最多 60 分钟），全端统一 1 倍生长速度。新手前 3 次培育加速至 5 分钟内完成。')}</p>
          </div>
        </div>
      </div>`;
  };
  BT.actions['save-nickname'] = () => {
    const nickname = document.getElementById('bt-nick-input')?.value.trim() || '';
    if (nickname.length < 2 || nickname.length > 12) { toast(t('昵称需为 2-12 个字符'), true); return; }
    return BT.act(() => BT.api('PATCH', '/players/me', { nickname }), t('昵称已更新'));
  };
  BT.actions['set-lang'] = (el) => {
    const lang = el.dataset.lang;
    if ((window.BloomI18n.getLang()) !== lang) BloomI18n.setLang(lang);
  };
  BT.actions['redeem-code'] = () => BT.act(() => BT.api('POST', '/gift-codes/redeem', { code: document.getElementById('bt-gift-code-input')?.value.trim() }), t('礼包兑换成功！'));
  BT.actions['refresh-data'] = async () => {
    await reload();
    BT.cache = {};
    await BT.loadCoreExtras(true);
    BT.renderAll();
    toast(t('花园进度已与服务器同步'));
  };
  BT.actions['account-logout'] = async () => {
    BT.openModal({ type: 'confirm', text: t('确定退出当前账号吗？退出后会进入新的游客花园，你的正式账号进度会完整保留在云端。'), onOk: 'do-account-logout' });
  };
  BT.actions['do-account-logout'] = async () => {
    BT.closeModal();
    BT.setBusy(true);
    try { await apiAdapter.logoutAccount(); } catch (e) {}
    BT.setBusy(false);
    BT.closeModal();
    await reload();
    BT.cache = {};
    BT.renderAll();
    toast(t('已退出登录，欢迎下次再来花屿'));
  };

  BT.modals.confirm = (m) => BT.modalShell(t('确认操作'), `<p style="margin:6px 0;font-size:14.5px;line-height:1.7">${esc(m.text || '')}</p>`, `<button type="button" class="bt-btn" data-ga="close-modal">${t('取消')}</button><button type="button" class="bt-btn bt-btn-primary" data-ga="${esc(m.onOk || 'close-modal')}">${t('确认')}</button>`);

  // ==========================================================================
  // AUTH MODAL — Bind / Register / Login / Reset (Email code + gift rewards)
  // ==========================================================================
  BT.modals.auth = (m) => {
    const tab = m.tab || 'bind';
    const isGuest = view?.account?.isGuest;
    const tabs = [
      isGuest ? ['bind', '绑定 / 注册'] : ['register', '注册新账号'],
      ['login', '登录'],
      ...(isGuest ? [['account', '游客信息']] : [['account', '我的账号']]),
      ['reset', '找回密码'],
    ];
    if (tab === 'register') tabs[0] = ['register', '注册新账号'];

    let inner = '';
    if (tab === 'account') {
      const acc = view.account || {};
      inner = `<div style="text-align:center;margin-bottom:16px">
          <img src="./assets/cinematic/cine-vesper.jpg" style="width:74px;height:74px;border-radius:50%;object-fit:cover;border:2px solid var(--bt-gold)" alt="" />
          <h4 style="font-family:var(--bt-serif);font-size:20px;margin:10px 0 4px;color:var(--bt-gold-bright)">${esc(acc.nickname || t('花匠'))}</h4>
          <p class="bt-muted" style="font-size:12px">${acc.isGuest ? t('当前为游客身份。绑定邮箱可永久保存进度并领取新手礼。') : t('正式花匠账号 · 已与 App 云端同步')} ${acc.email ? '· ' + esc(acc.email) : ''}</p>
        </div>
        <div class="bt-row" style="justify-content:center">
          ${acc.isGuest ? `<button type="button" class="bt-btn bt-btn-primary" data-ga="auth-tab" data-tab="bind">🎁 ${t('绑定邮箱领好礼')}</button>` : ''}
          <button type="button" class="bt-btn" data-ga="nav-settings-auth">${t('前往设置中心')}</button>
          ${!acc.isGuest ? `<button type="button" class="bt-btn bt-btn-ghost" data-ga="account-logout">${t('退出登录')}</button>` : ''}
        </div>`;
    } else {
      const showUser = tab === 'register' || tab === 'bind';
      const showEmail = tab !== 'login';
      const purpose = tab === 'reset' ? 'RESET' : tab === 'bind' ? 'BIND' : 'REGISTER';
      inner = `${tab === 'bind' ? `<div class="bt-card" style="padding:12px 14px;margin-bottom:14px;background:rgba(232,199,120,.12);border-color:rgba(232,199,120,.35)">
          <div style="font-weight:700;font-size:13px;color:var(--bt-gold-bright)">🎁 ${t('绑定保留当前花园全部进度，并立即赠送：')}</div>
          <div class="bt-row" style="font-size:12px;margin-top:6px;gap:8px;color:var(--bt-text)"><span>${BT.curSymbol('coins')} +300 金币</span><span>✦ +30 星辰</span><span>🌱 ${t('种子 ×3')}</span></div>
        </div>` : ''}
        <div style="display:flex;flex-direction:column;gap:12px">
          <div><label class="bt-label">${t('用户名')}${!showUser ? ' / ' + t('邮箱') : ''}</label>
            <input class="bt-input" id="bt-auth-account" placeholder="${showUser ? t('3-20 位字母、数字或下划线') : t('输入用户名或邮箱')}" autocomplete="username" /></div>
          ${showEmail ? `<div><label class="bt-label">${t('邮箱地址')}</label>
            <input class="bt-input" id="bt-auth-email" type="email" placeholder="you@example.com" autocomplete="email" /></div>
          <div><label class="bt-label">${t('邮箱验证码')}</label>
            <div class="bt-row" style="flex-wrap:nowrap">
              <input class="bt-input" id="bt-auth-code" inputmode="numeric" maxlength="6" placeholder="${t('6 位数字验证码')}" />
              <button type="button" class="bt-btn" data-ga="auth-send-code" data-purpose="${purpose}" id="bt-auth-code-btn" style="flex-shrink:0">${t('发送验证码')}</button>
            </div></div>` : ''}
          <div><label class="bt-label">${tab === 'reset' ? t('新密码') : t('密码')}</label>
            <input class="bt-input" id="bt-auth-password" type="password" placeholder="${t('8-64 位密码')}" autocomplete="new-password" /></div>
        </div>
        <div id="bt-auth-msg" style="margin-top:12px;font-size:12.5px"></div>
        <button type="button" class="bt-btn bt-btn-primary bt-btn-lg bt-btn-block" style="margin-top:16px" data-ga="auth-submit" data-tab="${tab}">
          ${{ login: t('登录并同步花园'), register: t('注册正式账号'), bind: t('绑定并领取好礼'), reset: t('重置密码') }[tab] || t('提交')}
        </button>`;
    }
    const body = `<div class="bt-seg" style="margin-bottom:16px;width:100%;justify-content:space-between">
      ${tabs.map(([k, l]) => `<button type="button" class="bt-seg-btn ${tab === k ? 'active' : ''}" style="flex:1;padding:7px 8px;font-size:12px" data-ga="auth-tab" data-tab="${k}">${t(l)}</button>`).join('')}
    </div>${inner}`;
    return BT.modalShell(tab === 'bind' ? t('成为正式花匠') : tab === 'login' ? t('欢迎回到花屿') : tab === 'reset' ? t('重置密码') : t('账号中心'), body, '');
  };

  BT.actions['open-auth'] = (el) => BT.openAuth(el.dataset.tab || 'bind');
  BT.actions['auth-tab'] = (el) => { if (BT.modal?.type === 'auth') { BT.modal.tab = el.dataset.tab; BT.renderModals(); } };
  BT.actions['nav-settings-auth'] = () => BT.go('settings');
  BT.actions['auth-send-code'] = async (el) => {
    const email = document.getElementById('bt-auth-email')?.value.trim() || '';
    const msgEl = document.getElementById('bt-auth-msg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (msgEl) msgEl.innerHTML = `<span style="color:#ffb3b3">${t('请输入正确的邮箱地址')}</span>`;
      return;
    }
    el.disabled = true;
    el.textContent = t('发送中…');
    try {
      const res = await apiAdapter.sendEmailCode(email, el.dataset.purpose || 'REGISTER');
      const mins = Math.max(1, Math.round(Number(res?.expiresIn || 600) / 60));
      let txt = t('验证码已发送至 {0}，{1} 分钟内有效', [email, mins]);
      if (res?.devCode) txt += t('（开发环境验证码：{0}）', [res.devCode]);
      if (msgEl) msgEl.innerHTML = `<span style="color:var(--bt-mint)">${esc(txt)}</span>`;
      let remain = Math.max(30, Number(res?.resendAfter || 60));
      const timer = setInterval(() => {
        const btn = document.getElementById('bt-auth-code-btn');
        if (!btn) { clearInterval(timer); return; }
        remain--;
        if (remain <= 0) { clearInterval(timer); btn.disabled = false; btn.textContent = t('重新发送'); }
        else btn.textContent = `${remain}s`;
      }, 1000);
    } catch (err) {
      el.disabled = false;
      el.textContent = t('发送验证码');
      if (msgEl) msgEl.innerHTML = `<span style="color:#ffb3b3">${esc(BT.friendlyError(err.message))}</span>`;
    }
  };
  BT.actions['auth-submit'] = async (el) => {
    const tab = el.dataset.tab;
    const val = (id) => (document.getElementById(id)?.value || '').trim();
    const msg = document.getElementById('bt-auth-msg');
    const setErr = (text, ok) => { if (msg) msg.innerHTML = `<span style="color:${ok ? 'var(--bt-mint)' : '#ffb3b3'}">${esc(text)}</span>`; };
    const password = document.getElementById('bt-auth-password')?.value || '';
    const account = val('bt-auth-account'), email = val('bt-auth-email'), code = val('bt-auth-code'), username = val('bt-auth-account');
    if (tab === 'login') {
      if (!account || !password) { setErr(t('请输入用户名/邮箱和密码')); return; }
    } else {
      if ((tab === 'register' || tab === 'bind') && !/^[A-Za-z0-9_]{3,20}$/.test(username)) { setErr(t('用户名需为 3-20 位字母、数字或下划线')); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr(t('请输入正确的邮箱地址')); return; }
      if (!/^\d{6}$/.test(code)) { setErr(t('请输入 6 位邮箱验证码')); return; }
      if (password.length < 8 || password.length > 64) { setErr(t('密码长度需为 8-64 位')); return; }
    }
    el.disabled = true;
    el.textContent = t('处理中…');
    BT.setBusy(true);
    try {
      if (tab === 'login') {
        await apiAdapter.loginAccount(account, password);
      } else if (tab === 'register') {
        await apiAdapter.register({ username, email, password, code });
      } else if (tab === 'bind') {
        await apiAdapter.bindAccount({ username, email, password, code });
      } else if (tab === 'reset') {
        await apiAdapter.resetPassword(email, code, password);
      }
      await reload();
      BT.cache = {};
      await BT.loadCoreExtras(true);
      if (tab === 'reset') {
        BT.openModal({ type: 'auth', tab: 'login' });
        BT.renderAll();
        toast(t('密码已重置，请使用新密码登录'));
      } else {
        BT.closeModal();
        BT.renderAll();
        try { window.BloomGuides?.onAccountBound?.(); } catch (e) {}
        playChimeSafeLocal();
        toast(tab === 'bind' || tab === 'register' ? t('🎉 绑定成功！新手好礼已发放到你的花园') : t('登录成功，欢迎回到花屿！'));
      }
    } catch (err) {
      setErr(BT.friendlyError(err.message));
    } finally {
      el.disabled = false;
      BT.setBusy(false);
    }
  };
  function playChimeSafeLocal() { try { if (typeof playChime === 'function') playChime('levelUp'); } catch (e) {} }
})();
