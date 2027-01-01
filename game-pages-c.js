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
    if (r) setTimeout(() => {
      const line = r.dialogue || r.quote || r.message || t('……');
      const reward = r.reward || r.rewards;
      const extras = [];
      if (r.affinity !== undefined && r.affinity !== null) extras.push(`${t('好感')} ${r.affinity} · Lv.${r.level || 1}`);
      if (Number(r.acceleratedJobs) > 0) extras.push(t('花园授粉加速 {0} 秒', [r.acceleratedSeconds || 120]));
      if (r.leveledUp) extras.push(t('好感升级！'));
      BT.openModal({ type: 'simpleHtml', title: t('住民心语'), html: `<div style="text-align:center"><div style="font-size:34px;margin-bottom:2px">${esc((r.name || '花').slice(0, 1))}</div><p style="font-family:var(--bt-serif);font-size:16px;color:var(--bt-gold-bright);line-height:1.7">“${esc(line)}”</p><div class="bt-muted" style="font-size:11.5px;margin-top:6px">${esc(r.name || '')}${extras.length ? ' · ' + esc(extras.join(' · ')) : ''}</div><div style="margin-top:10px">${BT.rewardHtml(reward, false)}</div></div>` });
    }, 60);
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
  function findDiamondStep(recipeId) {
    const d = BT.cache.diamondData;
    if (!d || !recipeId) return null;
    for (const sp of (d.species || [])) {
      for (const st of (sp.steps || [])) {
        if (st && st.recipeId === recipeId) return st;
      }
    }
    return null;
  }
  BT.findDiamondStep = findDiamondStep;

  function diamondStepElementMap(st) {
    const m = {};
    (st.elements || []).forEach((k) => { m[k] = (m[k] || 0) + 1; });
    return m;
  }

  function diamondElementText(st) {
    const names = (st.elementNames && st.elementNames.length) ? st.elementNames : (st.elements || []);
    return names.join('·') || t('无');
  }

  function diamondShortages(step) {
    return BT.labShortages({
      a: step.parentAKey, b: step.parentBKey, specimenA: null, specimenB: null,
      affinity: step.affinityKey || null, items: [], elementsMap: diamondStepElementMap(step),
    });
  }

  /** 放入培育舱前的材料核对：亲本花朵、亲和剂、五行元素、金币、空闲培育舱 */
  function diamondPlaceInfo(step) {
    const fresh = BT._sgFresh || {};
    const b = fresh.b || {};
    const s = fresh.s || {};
    const bloomQty = (key) => (b.blooms || []).filter((x) => x.flowerKey === key).reduce((n, x) => n + Number(x.quantity || 0), 0);
    const itemOwned = (key) => {
      const inB = (b.breedingItems || []).find((i) => i.key === key);
      if (inB) return Number(inB.owned || 0);
      const inE = (b.elements || []).find((e) => e.itemKey === key || e.key === key);
      if (inE) return Number(inE.owned || 0);
      const inS = (s.items || []).find((i) => i.key === key);
      if (inS) return Number(inS.owned || 0);
      return 0;
    };
    const rows = [];
    const parentNeeds = {};
    if (step.parentAKey) parentNeeds[step.parentAKey] = (parentNeeds[step.parentAKey] || 0) + 1;
    if (step.parentBKey) parentNeeds[step.parentBKey] = (parentNeeds[step.parentBKey] || 0) + 1;
    Object.keys(parentNeeds).forEach((key) => {
      const need = parentNeeds[key];
      const owned = bloomQty(key);
      const name = (key === step.parentAKey && step.parentAName) ? step.parentAName
        : ((key === step.parentBKey && step.parentBName) ? step.parentBName : BT.uxFlowerName(key));
      rows.push({
        kind: 'flower', key, name, need, owned, ok: owned >= need,
        label: t('亲本 · {0}', [name]),
        detail: t('需要 {0} 朵 · 拥有 {1} 朵', [need, owned]),
      });
    });
    if (step.affinityKey) {
      const owned = itemOwned(step.affinityKey);
      const name = step.affinityName || BT.itemNameOf(b, s, step.affinityKey);
      rows.push({
        kind: 'item', key: step.affinityKey, name, need: 1, owned, ok: owned >= 1,
        label: t('亲和剂 · {0}', [name]),
        detail: t('需要 1 份 · 拥有 {0} 份', [owned]),
      });
    }
    const elemMap = diamondStepElementMap(step);
    Object.keys(elemMap).sort().forEach((ek) => {
      const need = elemMap[ek];
      const info = (b.elements || []).find((e) => e.key === ek);
      const ikey = (info && info.itemKey) || ('element_' + ek);
      const owned = info ? Number(info.owned || 0) : itemOwned(ikey);
      const name = (info && info.name) ? info.name : BT.itemNameOf(b, s, ikey);
      rows.push({
        kind: 'item', key: ikey, name, need, owned, ok: owned >= need,
        label: t('五行元素 · {0}', [name]),
        detail: t('需要 {0} 个 · 拥有 {1} 个', [need, owned]),
      });
    });
    const cost = Number(b.breedingCostCoins || 20);
    const coins = Number((view.wallet && view.wallet.coins) || 0);
    rows.push({
      kind: 'coins', key: 'coins', name: t('金币'), need: cost, owned: coins, ok: coins >= cost,
      label: t('金币'), detail: t('需要 {0} 金币 · 拥有 {1} 金币', [cost, coins]),
    });
    const slots = (b.breedingSlots && b.breedingSlots.slots) || [];
    const ownedSlots = Number((b.breedingSlots && b.breedingSlots.owned) || 1);
    const recipeAffinity = step.affinityKey || '';
    const recipeElements = (step.elements || []).slice().sort().join(',');
    let incubating = step.inProgress === true;
    const idle = slots.find((sl) => sl.unlocked !== false && !sl.job);
    const jobMatch = slots.some((sl) => {
      const j = sl.job;
      if (!j) return false;
      if (!['INCUBATING', 'SUCCESS', 'READY'].includes(j.status || '')) return false;
      if (j.parentAKey !== step.parentAKey || j.parentBKey !== step.parentBKey) return false;
      const jAff = (j.itemsUsed || []).find((k) => String(k).startsWith('affinity_')) || '';
      const jEl = (j.elementsUsed || []).slice().sort().join(',');
      return jAff === recipeAffinity && jEl === recipeElements;
    });
    if (jobMatch) incubating = true;
    const lockedSlot = slots.filter((sl) => sl.unlocked === false && sl.levelReached !== false).map((sl) => Number(sl.slot)).sort((x, y) => x - y)[0];
    const nextSlot = lockedSlot || Math.min(3, ownedSlots + 1);
    const nextInfo = slots.find((sl) => Number(sl.slot) === Number(nextSlot));
    const nextCost = Number((nextInfo && nextInfo.costStardust) || (nextSlot === 2 ? 60 : 150));
    const levelBlocked = !!(nextInfo && nextInfo.levelReached === false);
    return {
      cost, coins, ownedSlots, incubating,
      idleSlot: idle ? Number(idle.slot) : null,
      nextSlot, nextCost, levelBlocked,
      nextRequiredLevel: (nextInfo && nextInfo.requiredLevel) || 3,
      canBuy: ownedSlots < 3 && !levelBlocked,
      rows,
    };
  }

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
            ${(sp.steps || []).slice(0, 3).map((st, idx) => {
              if (st.discovered) {
                const inProgress = st.inProgress === true;
                return `<div style="padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.035);font-size:11.5px">
                  <div class="bt-between" style="gap:6px;align-items:center">
                    <span style="min-width:0">✅ ${esc(st.parentAName || '?')} × ${esc(st.parentBName || '?')} → <b style="color:var(--bt-gold-bright)">${esc(st.offspringName || '?')}</b></span>
                    <button type="button" class="bt-btn bt-btn-xs ${inProgress ? '' : 'bt-btn-primary'}" data-ga="diamond-place" data-recipe="${esc(st.recipeId || '')}" ${inProgress ? 'disabled' : ''}>${inProgress ? '⏳ ' + t('培育中') : '＋ ' + t('放入培育舱')}</button>
                  </div>
                  <div class="bt-muted" style="margin-top:4px;font-size:10.5px">${st.affinityName ? `✨ ${esc(st.affinityName)} · ` : ''}${t('五行')}：${esc(diamondElementText(st))}</div>
                </div>`;
              }
              const job = st.job;
              if (job) {
                const progress = Number(job.progress || 0);
                const target = Math.max(1, Number(job.targetCount || 1));
                const pct = Math.min(100, Math.round((progress / target) * 100));
                const ready = job.readyToClaim === true || job.conditionMet === true;
                return `<div style="padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.035);font-size:11.5px">
                  <div class="bt-between"><span>🔹 ${esc(st.task?.title || t('探索步骤 {0}', [idx + 1]))}</span><span class="bt-muted" style="font-size:10px">${ready ? t('可领取') : t('任务进行中')}</span></div>
                  ${job.conditionLabel ? `<div style="margin-top:3px;font-size:10.5px;color:var(--bt-gold-bright)">${t('任务要求：{0}', [esc(job.conditionLabel)])}</div>` : ''}
                  ${job.conditionHint ? `<div class="bt-muted" style="margin-top:2px;font-size:10px">${esc(job.conditionHint)}</div>` : ''}
                  <div class="bt-progress gold" style="margin:6px 0 4px"><i style="width:${pct}%"></i></div>
                  <div class="bt-between">
                    <span class="bt-muted" style="font-size:10px">${t('进度 {0}%（{1}/{2}）', [pct, progress, target])}</span>
                    ${ready
                      ? `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="diamond-claim" data-job="${esc(job.id || '')}">${t('领取 · 揭示配方')}</button>`
                      : `<button type="button" class="bt-btn bt-btn-xs" data-ga="diamond-refresh">${t('刷新进度')}</button>`}
                  </div>
                </div>`;
              }
              return `<div style="padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.035);font-size:11.5px">
                <div class="bt-between"><span>🔹 ${esc(st.task?.title || t('探索步骤 {0}', [idx + 1]))}</span></div>
                ${st.task?.conditionLabel ? `<div style="margin-top:3px;font-size:10.5px;color:var(--bt-gold-bright)">${t('任务要求：{0}', [esc(st.task.conditionLabel)])}</div>` : ''}
                ${st.task?.conditionHint ? `<div class="bt-muted" style="margin-top:2px;font-size:10px">${esc(st.task.conditionHint)}</div>` : ''}
                ${st.task?.id ? `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" style="margin-top:6px" data-ga="diamond-start" data-recipe="${esc(st.recipeId)}">${t('开始探索培育')}</button>` : ''}
              </div>`;
            }).join('')}
          </div>
          ${sp.unlocked ? `<div class="bt-muted" style="font-size:11px">✨ ${t('已收录进温室钻石培育谱')}</div>` : `<div class="bt-muted" style="font-size:11px">${t('逐步完成上方任务以揭开它的真容')}</div>`}
        </div>`).join('')}
      </div>`;
  };
  BT.actions['diamond-start'] = (el) => BT.act(() => BT.api('POST', '/diamond/discovery/start', { recipeId: el.dataset.recipe }), t('钻石探索培育已启动！完成后记得回来领取'), { after: () => BT.ensure('diamondData', () => BT.api('GET', '/diamond/codex'), { force: true }) });
  BT.actions['diamond-refresh'] = () => {
    BT.ensure('diamondData', () => BT.api('GET', '/diamond/codex'), { force: true }).then(() => BT.softRender());
  };
  BT.actions['diamond-claim'] = (el) => BT.act(
    () => BT.api('POST', `/diamond/discovery/jobs/${encodeURIComponent(el.dataset.job)}/claim`, {}),
    (res) => {
      const r = (res && res.rewards) || {};
      return t('配方已揭示！奖励：{0} 星辰 · {1} 金币', [r.stardust || 0, r.coins || 0]);
    },
    { after: () => BT.ensure('diamondData', () => BT.api('GET', '/diamond/codex'), { force: true }) }
  );

  // 已揭示配方「放入培育舱」：先拉取最新库存/培育舱，再弹窗确认所有物品是否齐备
  BT.actions['diamond-place'] = async (el) => {
    const recipeId = el.dataset.recipe;
    if (!recipeId || BT.busy) return;
    BT.setBusy(true);
    try {
      const [b, s] = await Promise.all([
        BT.api('GET', '/breeding').catch(() => null),
        BT.api('GET', '/economy/shop').catch(() => null),
      ]);
      if (b) BT._sgFresh = { b, s: s || {}, ts: Date.now() };
      BT.openModal({ type: 'diamondPlace', recipeId });
    } finally {
      BT.setBusy(false);
    }
  };
  BT.modals.diamondPlace = function (m) {
    const step = findDiamondStep(m.recipeId);
    if (!step) {
      return BT.modalShell(t('放入培育舱'), `<div class="bt-empty">${t('配方数据未加载完成，请稍后重试')}</div>`, `<button type="button" class="bt-btn" data-ga="close-modal">${t('关闭')}</button>`);
    }
    const info = diamondPlaceInfo(step);
    BT._diamondPlace = { recipeId: m.recipeId, idleSlot: info.idleSlot, nextSlot: info.nextSlot, nextCost: info.nextCost, canBuy: info.canBuy };
    const rowsHtml = info.rows.map((r) => `<div class="bt-between" style="gap:8px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,${r.ok ? '.035' : '.07'});margin-bottom:6px">
      <div style="min-width:0">
        <div style="font-weight:700;font-size:12px">${r.ok ? '✓' : '✗'} ${esc(r.label)}</div>
        <div class="bt-muted" style="font-size:10.5px;${r.ok ? '' : 'color:var(--bt-coral)'}">${esc(r.detail)}</div>
      </div>
      ${(r.kind === 'flower' || r.kind === 'item') ? `<button type="button" class="bt-btn bt-btn-xs" data-ga="${r.kind === 'flower' ? 'sg-open-flower' : 'sg-open-item'}" data-key="${esc(r.key)}" data-name="${esc(r.name)}">${t('来源')}</button>` : ''}
    </div>`).join('');
    const slotOk = !info.incubating && info.idleSlot != null;
    let slotDetail = '';
    if (info.incubating) slotDetail = t('同一配方培育中不能重复放入');
    else if (info.idleSlot != null) slotDetail = t('确认后直接放入 {0} 号培育舱', [info.idleSlot]);
    else if (info.canBuy) slotDetail = t('可购买培育舱 {0}（{1} 星辰）并放入', [info.nextSlot, info.nextCost]);
    else if (info.levelBlocked) slotDetail = t('达到 Lv{0} 后可扩容该培育舱', [info.nextRequiredLevel]);
    else slotDetail = t('3 个培育舱都在培育中，请先领取已有培育结果');
    const slotLabel = info.incubating ? t('培育舱 · 该配方正在培育中')
      : (info.idleSlot != null ? t('培育舱 {0} 空闲', [info.idleSlot]) : t('培育舱 · 暂无空闲舱位'));
    const slotHtml = `<div class="bt-between" style="gap:8px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,${slotOk ? '.035' : '.07'});margin-bottom:6px">
      <div style="min-width:0">
        <div style="font-weight:700;font-size:12px">${slotOk ? '✓' : '✗'} ${esc(slotLabel)}</div>
        <div class="bt-muted" style="font-size:10.5px;${slotOk ? '' : 'color:var(--bt-coral)'}">${esc(slotDetail)}</div>
      </div>
    </div>`;
    const shortages = diamondShortages(step);
    const coinsRow = info.rows.find((r) => r.kind === 'coins');
    let banner = '';
    let foot = '';
    if (info.incubating) {
      banner = `<div class="sg-banner-hint">⏳ <span>${esc(t('「{0}」正在培育中，不能重复放入。请等待培育完成并领取后再试。', [step.offspringName || '']))}</span></div>`;
      foot = `<button type="button" class="bt-btn" data-ga="close-modal">${t('关闭')}</button>`;
    } else if (shortages.length) {
      banner = `<div class="sg-banner-hint">⚠️ <span>${esc(t('还缺少：{0}。点击「查看获取途径」可直接获取缺失材料。', [shortages.map((x) => x.summary).join('、')]))}</span></div>`;
      foot = `<button type="button" class="bt-btn" data-ga="close-modal">${t('取消')}</button>
        <button type="button" class="bt-btn bt-btn-primary" data-ga="diamond-place-guide" data-recipe="${esc(m.recipeId)}">${t('查看获取途径')}</button>`;
    } else if (coinsRow && !coinsRow.ok) {
      banner = `<div class="sg-banner-hint">⚠️ <span>${esc(t('金币不足：需要 {0} 金币，当前 {1} 金币。可通过完成订单或在花园收获花朵获取金币。', [coinsRow.need, coinsRow.owned]))}</span></div>`;
      foot = `<button type="button" class="bt-btn" data-ga="close-modal">${t('取消')}</button>`;
    } else if (info.idleSlot != null) {
      foot = `<button type="button" class="bt-btn" data-ga="close-modal">${t('取消')}</button>
        <button type="button" class="bt-btn bt-btn-primary" data-ga="diamond-place-confirm" data-recipe="${esc(m.recipeId)}">${t('确认放入培育舱')}</button>`;
    } else if (info.canBuy) {
      banner = `<div class="sg-banner-hint">ℹ️ <span>${esc(t('当前没有空闲培育舱。购买培育舱 {0} 需要 {1} 星辰，确定购买后会自动将「{2}」放入并开始培养。', [info.nextSlot, info.nextCost, step.offspringName || '']))}</span></div>`;
      foot = `<button type="button" class="bt-btn" data-ga="close-modal">${t('取消')}</button>
        <button type="button" class="bt-btn bt-btn-primary" data-ga="diamond-place-buy" data-recipe="${esc(m.recipeId)}">${t('购买培育舱 {0}（{1} 星辰）并放入', [info.nextSlot, info.nextCost])}</button>`;
    } else {
      banner = `<div class="sg-banner-hint">⚠️ <span>${esc(info.levelBlocked ? t('达到 Lv{0} 后可扩容该培育舱', [info.nextRequiredLevel]) : t('培育舱已满，暂时不能使用。3 个培育舱都在培育中，请先领取已有培育结果，或等待培育完成后再放入。'))}</span></div>`;
      foot = `<button type="button" class="bt-btn" data-ga="close-modal">${t('好的')}</button>`;
    }
    const body = `<div style="font-size:11.5px;margin-bottom:8px">${t('配方 {0}', [step.stepIndex || 1])} · ${esc(step.parentAName || '?')} × ${esc(step.parentBName || '?')} → <b style="color:var(--bt-gold-bright)">${esc(step.offspringName || '?')}</b></div>
      <div class="bt-muted" style="font-size:11px;margin-bottom:10px">${t('请确认以下物品是否齐备，确认后会直接放入培育舱开始培育（同配方培育中不可重复放入）。')}</div>
      ${banner}
      ${rowsHtml}
      ${slotHtml}`;
    return BT.modalShell(`${t('放入培育舱')} · ${esc(step.offspringName || '')}`, body, foot);
  };
  BT.actions['diamond-place-guide'] = (el) => {
    const step = findDiamondStep(el.dataset.recipe);
    if (!step) return;
    const shortages = diamondShortages(step);
    if (shortages.length) BT.openShortagesGuide(shortages, step.offspringName || '');
  };
  BT.actions['diamond-place-confirm'] = async (el) => {
    const step = findDiamondStep(el.dataset.recipe);
    const info = BT._diamondPlace;
    if (!step || !info || info.idleSlot == null) return;
    const body = { parentAKey: step.parentAKey, parentBKey: step.parentBKey, slot: info.idleSlot };
    if (step.affinityKey) body.affinityKey = step.affinityKey;
    if ((step.elements || []).length) body.elements = step.elements;
    const ok = await BT.act(
      () => BT.api('POST', '/breeding/cross', body),
      t('已放入培育舱，开始培育「{0}」', [step.offspringName || '']),
      { after: () => BT.ensure('diamondData', () => BT.api('GET', '/diamond/codex'), { force: true }) }
    );
    BT._sgFresh = null;
    BT._diamondPlace = null;
    if (ok) BT.renderAll();
  };
  BT.actions['diamond-place-buy'] = async (el) => {
    const step = findDiamondStep(el.dataset.recipe);
    const info = BT._diamondPlace;
    if (!step || !info) return;
    const slot = info.nextSlot;
    const body = { parentAKey: step.parentAKey, parentBKey: step.parentBKey, slot };
    if (step.affinityKey) body.affinityKey = step.affinityKey;
    if ((step.elements || []).length) body.elements = step.elements;
    const ok = await BT.act(
      async () => {
        await BT.api('POST', '/breeding/slots/purchase', { slot });
        return BT.api('POST', '/breeding/cross', body);
      },
      t('已购买培育舱并放入「{0}」', [step.offspringName || '']),
      { after: () => BT.ensure('diamondData', () => BT.api('GET', '/diamond/codex'), { force: true }) }
    );
    BT._sgFresh = null;
    BT._diamondPlace = null;
    if (ok) BT.renderAll();
  };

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
    DIAMOND_DISCOVERY_REWARD: '钻石花探索奖励', EVENT_REWARD: '活动奖励', EXCHANGE_STARDUST_TO_COINS: '星辰兑换金币', FERTILIZE_BASIC: '施肥照料', PEST_CONTROL: '除虫',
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


// ==========================================================================
// 花种图鉴 · 园丁荣耀殿堂（全页版 + 背包嵌入版共用）
// ==========================================================================
(function () {
  const BT = window.BT;
  const t = BT.t;
  const esc = BT.esc;
  const TIERS = [
    { key: 'COMMON', name: '普通', icon: '🌱', tagline: '自然初绽 · 每一株都是起点', color: '#9fd28c' },
    { key: 'UNCOMMON', name: '高级', icon: '💠', tagline: '翡翠如玉 · 清润华光', color: '#6ef2ae' },
    { key: 'RARE', name: '稀有', icon: '✦', tagline: '星夜流光 · 稀世之选', color: '#8cbcff' },
    { key: 'LEGENDARY', name: '钻石', icon: '👑', tagline: '钻石永恒 · 花屿至高传奇', color: '#ffd872' },
  ];
  const tierOf = (rarity) => (rarity === 'LEGENDARY' || rarity === 'DIAMOND') ? 'LEGENDARY' : (TIERS.some((t) => t.key === rarity) ? rarity : 'COMMON');
  BT._prideTier = BT._prideTier || 'COMMON';

  function ensureCss() {
    if (document.getElementById('bcp-style')) return;
    const s = document.createElement('style');
    s.id = 'bcp-style';
    s.textContent = `
      @keyframes bcpSpin { to { transform: rotate(360deg); } }
      @keyframes bcpFloatGlow { 0%,100%{opacity:.6} 50%{opacity:1} }
      .bcp-shell { position:relative; border-radius:24px; padding:18px 16px 22px; background:radial-gradient(ellipse at 50% 0%, rgba(232,199,120,.12), transparent 52%), linear-gradient(160deg,#092b1d,#041910 68%,#071f16); border:1.5px solid rgba(232,199,120,.36); color:#eef7ee; box-sizing:border-box; }
      .bcp-hero { position:relative; overflow:hidden; border-radius:22px; padding:20px 20px 16px; background:linear-gradient(135deg,#11472f,#07291b 62%,#0a3623); border:1.8px solid rgba(244,214,126,.78); box-shadow:0 12px 34px rgba(0,0,0,.32),0 0 26px rgba(232,199,120,.16), inset 0 1px 0 rgba(255,255,255,.08); }
      .bcp-hero::before { content:''; position:absolute; inset:0; pointer-events:none; background:repeating-conic-gradient(from 0deg at 88% 4%, rgba(255,224,140,.045) 0deg 4deg, transparent 4deg 13deg); animation:bcpFloatGlow 5s ease-in-out infinite; }
      .bcp-hero-top { position:relative; z-index:1; display:flex; align-items:center; gap:12px; }
      .bcp-medal { width:52px; height:52px; border-radius:50%; flex:none; display:grid; place-items:center; font-size:25px; background:radial-gradient(circle at 35% 30%, #45a77b, #123f2a); border:2px solid rgba(246,215,122,.85); box-shadow:0 0 18px rgba(246,215,122,.25); }
      .bcp-name { font-size:19px; font-weight:800; color:#fff2cf; letter-spacing:.3px; }
      .bcp-tags { display:flex; align-items:center; gap:6px; margin-top:5px; flex-wrap:wrap; }
      .bcp-lv { font-size:10.5px; font-weight:800; padding:2px 7px; border-radius:99px; background:rgba(246,211,118,.18); color:#ffe092; }
      .bcp-title-badge { font-size:11px; font-weight:800; padding:2.5px 10px; border-radius:99px; background:linear-gradient(90deg,#f6d377,#c9952c); color:#2b1b03; }
      .bcp-ring-wrap { margin-left:auto; text-align:center; flex:none; position:relative; }
      .bcp-ring-wrap small { display:block; font-size:10px; color:rgba(232,245,232,.75); margin-top:2px; font-weight:600; }
      .bcp-div { height:1px; margin:15px 0 13px; background:linear-gradient(90deg,transparent,rgba(246,215,122,.45),transparent); position:relative; z-index:1; }
      .bcp-big3 { position:relative; z-index:1; display:grid; grid-template-columns:repeat(3,1fr); text-align:center; }
      .bcp-big3 > div { border-right:1px solid rgba(255,255,255,.12); padding:2px 4px; }
      .bcp-big3 > div:last-child { border-right:none; }
      .bcp-big-lab { font-size:11.5px; color:rgba(226,242,228,.72); font-weight:600; }
      .bcp-big-val { margin:4px 0 3px; font-size:27px; white-space:nowrap; font-weight:900; line-height:1.1; background:linear-gradient(180deg,#fff5c6,#f6c552); -webkit-background-clip:text; background-clip:text; color:transparent; font-variant-numeric:tabular-nums; }
      .bcp-big-val small { font-size:12px; font-weight:700; color:#f5d27a; -webkit-text-fill-color:#f5d27a; margin-left:4px; }
      .bcp-big-sub { font-size:10px; color:rgba(220,238,224,.52); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .bcp-six { position:relative; z-index:1; display:grid; grid-template-columns:repeat(3,1fr); gap:9px; margin-top:14px; }
      .bcp-stat { border-radius:13px; padding:9px 11px; background:rgba(255,255,255,.055); border:1px solid rgba(255,255,255,.10); }
      .bcp-stat.gold { background:linear-gradient(135deg,rgba(246,211,118,.20),rgba(246,211,118,.06)); border-color:rgba(246,211,118,.45); }
      .bcp-stat-lab { font-size:10.5px; color:rgba(226,242,228,.68); display:flex; align-items:center; gap:5px; white-space:nowrap; overflow:hidden; }
      .bcp-stat-val { white-space:nowrap; font-size:18px; font-weight:800; margin-top:4px; color:#f5fbf3; font-variant-numeric:tabular-nums; }
      .bcp-stat.gold .bcp-stat-val { color:#ffdc78; }
      .bcp-hero-foot { position:relative; z-index:1; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-top:14px; font-size:11.5px; color:rgba(230,244,232,.78); }
      .bcp-hero-btns { display:flex; gap:8px; flex-wrap:wrap; }
      .bcp-btn-gold { border:1px solid #ffe7a3; border-radius:99px; padding:7px 14px; font-weight:800; font-size:12.5px; cursor:pointer; color:#2a1b03; background:linear-gradient(135deg,#ffe89d,#d2a43e); box-shadow:0 5px 16px rgba(232,199,120,.26); }
      .bcp-btn-ghost { border:1px solid rgba(246,215,122,.35); border-radius:99px; padding:7px 13px; font-weight:700; font-size:12px; cursor:pointer; color:#f7e4aa; background:rgba(246,215,122,.08); }
      .bcp-tabs { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-top:18px; }
      .bcp-tab { border-radius:15px; padding:11px 6px; cursor:pointer; border:1px solid rgba(255,255,255,.12); background:rgba(255,255,255,.045); color:rgba(230,242,232,.78); display:flex; flex-direction:column; align-items:center; gap:4px; transition:transform .16s ease, box-shadow .16s ease; }
      .bcp-tab:hover { transform:translateY(-1px); }
      .bcp-tab .ic { font-size:18px; line-height:1; }
      .bcp-tab .nm { font-size:14px; font-weight:800; }
      .bcp-tab .ct { font-size:10.5px; opacity:.78; font-weight:700; }
      .bcp-tab.tab-COMMON { border-color:rgba(159,210,140,.32); color:#c8eab6; }
      .bcp-tab.tab-UNCOMMON { border-color:rgba(110,242,174,.32); color:#8bf5be; }
      .bcp-tab.tab-RARE { border-color:rgba(140,188,255,.34); color:#a5c8ff; }
      .bcp-tab.tab-LEGENDARY { border-color:rgba(255,216,114,.36); color:#ffe08c; }
      .bcp-tab.tab-COMMON.active { background:linear-gradient(135deg,#c8e8b4,#93c57e); color:#152e16; border-color:#e6f7d6; box-shadow:0 0 18px rgba(159,210,140,.3); }
      .bcp-tab.tab-UNCOMMON.active { background:linear-gradient(135deg,#1d8a60,#0e4d35); color:#e9fff3; border-color:#8ff5bf; box-shadow:0 0 18px rgba(110,242,174,.28); }
      .bcp-tab.tab-RARE.active { background:linear-gradient(135deg,#3454c7,#261d7a); color:#fff; border-color:#8cbcff; box-shadow:0 0 18px rgba(110,150,255,.34); }
      .bcp-tab.tab-LEGENDARY.active { background:linear-gradient(135deg,#8e3cb0,#e09a38); color:#fff8e2; border-color:#ffe7a3; box-shadow:0 0 20px rgba(255,200,110,.36); }
      .bcp-sec { display:flex; align-items:center; justify-content:space-between; gap:10px; margin:18px 2px 11px; }
      .bcp-sec-title { font-size:17px; font-weight:800; color:#fff0c8; display:flex; align-items:center; gap:7px; }
      .bcp-sec-tag { font-size:11.5px; margin-top:3px; color:rgba(214,236,218,.68); }
      .bcp-sec-cnt { font-size:12.5px; font-weight:700; white-space:nowrap; }
      .bcp-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(148px,1fr)); gap:12px; }
      .bcp-card { position:relative; border-radius:18px; padding:10px; cursor:pointer; border:none; text-align:left; transition:transform .18s ease, box-shadow .18s ease; box-sizing:border-box; font-family:inherit; }
      .bcp-card:hover { transform:translateY(-3px); }
      .bcp-art { position:relative; height:116px; border-radius:13px; display:grid; place-items:center; overflow:hidden; }
      .bcp-art.locked > * { filter:saturate(.18) brightness(.85); opacity:.68; }
      .bcp-pill { position:absolute; top:7px; left:7px; font-size:10px; font-weight:800; padding:2px 8px; border-radius:99px; z-index:2; }
      .bcp-st { position:absolute; top:7px; right:7px; font-size:12px; font-weight:800; z-index:2; }
      .bcp-cname { font-size:13.5px; font-weight:800; margin-top:8px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .bcp-csub { font-size:10.5px; margin-top:3px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; opacity:.82; }
      .bcp-cfoot { display:flex; align-items:center; justify-content:space-between; margin-top:7px; font-size:10.5px; }

      /* 普通：森系象牙白清新卡 */
      .bcp-card.c-common { background:linear-gradient(160deg,#fcfcf6,#e6f0e1); border:1.5px solid #a8c89c; box-shadow:0 6px 16px rgba(0,0,0,.2); color:#263f26; }
      .bcp-card.c-common .bcp-art { background:radial-gradient(circle,#fff 20%,#e7f2e2 100%); }
      .bcp-card.c-common .bcp-pill { background:#e2efda; color:#3d6b3d; }
      .bcp-card.c-common .bcp-cname { color:#213e23; }
      .bcp-card.c-common .bcp-csub, .bcp-card.c-common .bcp-cfoot { color:#54704e; }

      /* 高级：翡翠琉璃玉卡 */
      .bcp-card.c-uncommon { background:linear-gradient(155deg,#165f45,#082c1f); border:1.5px solid #57e7a2; box-shadow:0 0 18px rgba(87,231,162,.20),0 6px 16px rgba(0,0,0,.28), inset 0 0 0 1px rgba(246,215,122,.22); color:#e4fff0; }
      .bcp-card.c-uncommon .bcp-art { background:radial-gradient(circle,rgba(98,245,178,.34),rgba(8,40,28,.75) 78%); }
      .bcp-card.c-uncommon .bcp-pill { background:rgba(0,0,0,.3); color:#a8ffcf; border:1px solid rgba(110,242,174,.4); }
      .bcp-card.c-uncommon .bcp-cname { color:#d6ffe7; }
      .bcp-card.c-uncommon .bcp-csub, .bcp-card.c-uncommon .bcp-cfoot { color:#8fe5b9; }

      /* 稀有：星夜蓝紫流光卡 */
      .bcp-card.c-rare { background:linear-gradient(155deg,#1d3584,#13163f 80%); border:1.5px solid #8ab8ff; box-shadow:0 0 22px rgba(95,140,255,.30),0 8px 18px rgba(0,0,0,.32), inset 0 0 22px rgba(120,90,255,.16); color:#eaf1ff; }
      .bcp-card.c-rare .bcp-art { background:radial-gradient(circle at 50% 42%,rgba(96,142,255,.38),rgba(16,20,58,.85) 78%), radial-gradient(circle,rgba(255,255,255,.75) 1px,transparent 1.5px) 8px 12px/22px 22px, radial-gradient(circle,rgba(255,255,255,.55) 1px,transparent 1.5px) 17px 3px/31px 29px; }
      .bcp-card.c-rare .bcp-pill { background:rgba(8,12,40,.55); color:#b8d4ff; border:1px solid rgba(140,188,255,.5); }
      .bcp-card.c-rare .bcp-cname { color:#dbe8ff; }
      .bcp-card.c-rare .bcp-csub, .bcp-card.c-rare .bcp-cfoot { color:#96b8ff; }

      /* 钻石：全息镭射旋转描边 + 黑曜紫金卡 */
      .bcp-card.c-legendary { padding:2.2px; overflow:hidden; background:transparent; box-shadow:0 0 24px rgba(255,176,224,.26),0 8px 22px rgba(0,0,0,.4); }
      .bcp-card.c-legendary::before { content:''; position:absolute; width:180%; height:180%; left:-40%; top:-40%; background:conic-gradient(#ffd86b,#8ef4ff,#ff8cdb,#b794ff,#ffd86b); animation:bcpSpin 5.5s linear infinite; }
      .bcp-diamond-in { position:relative; z-index:1; border-radius:16px; padding:8px; background:linear-gradient(160deg,#2b1647,#120a24 85%); border:1px solid rgba(255,216,114,.35); }
      .bcp-card.c-legendary .bcp-art { background:radial-gradient(circle at 50% 40%,rgba(255,186,228,.28),rgba(122,86,255,.14) 52%,rgba(16,9,32,.9) 82%); }
      .bcp-card.c-legendary .bcp-pill { background:linear-gradient(90deg,rgba(255,216,114,.22),rgba(255,139,220,.22)); color:#ffe39a; border:1px solid rgba(255,216,114,.5); }
      .bcp-card.c-legendary .bcp-cname { background:linear-gradient(90deg,#ffe08a,#ffc2ec,#fff3c4); -webkit-background-clip:text; background-clip:text; color:transparent; }
      .bcp-card.c-legendary .bcp-csub, .bcp-card.c-legendary .bcp-cfoot { color:#e3c6f5; }

      .bcp-poster-modal img { display:block; width:100%; max-width:380px; max-height:62vh; object-fit:contain; margin:0 auto 14px; border-radius:16px; box-shadow:0 12px 34px rgba(0,0,0,.4); }
    `;
    document.head.appendChild(s);
  }

  function playerMeta() {
    const me = BT.cache.me || {};
    const prof = (view && view.profile) || me.profile || me.player || me || {};
    const nick = prof.nickname || prof.name || (view && view.nickname) || '花屿园丁';
    const lv = (prof.levelInfo && prof.levelInfo.level) || prof.level || 1;
    return { nick, lv };
  }

  function getData() {
    const cached = BT.cache.codexPride;
    if (cached && Array.isArray(cached.flowers)) return { d: cached, items: cached.flowers, stats: cached.stats || null, progress: cached.progress || null };
    if (view && view.codex && !Array.isArray(view.codex) && Array.isArray(view.codex.flowers)) {
      return { d: view.codex, items: view.codex.flowers, stats: view.codex.stats || null, progress: view.codex.progress || null };
    }
    const fb = BT.codexList() || [];
    return { d: null, items: fb, stats: null, progress: null };
  }

  function ensureData(embedded) {
    if (!BT.cache.codexPride) {
      BT.ensure('codexPride', () => BT.api('GET', '/codex')).then((d) => {
        if (d && !d.__error) { if (BT.modal) BT.renderModals(); if (typeof BT.renderAll === 'function') BT.renderAll(); }
      });
    }
  }

  function tierList(items, key) {
    return items.filter((f) => tierOf(f.rarity) === key).sort((a, b) => {
      if (!!a.discovered !== !!b.discovered) return a.discovered ? -1 : 1;
      return (a.growSeconds || 0) - (b.growSeconds || 0);
    });
  }

  function honorTitle(stats, progress) {
    if (progress && progress.masterTitle) return progress.masterTitle;
    const disc = (stats && stats.discoveredCount) != null ? stats.discoveredCount : ((progress && progress.discovered) || 0);
    const named = (stats && stats.namedByYou) || 0;
    const breed = (stats && stats.breedCount) || 0;
    const planted = (stats && stats.totalPlanted) || 0;
    if (named >= 1 && disc >= 20) return '传奇冠名宗师';
    if (disc >= 40) return '花谱收藏家';
    if (breed >= 15) return '育种魔法师';
    if (planted >= 100) return '繁花大庄园主';
    if (planted >= 20) return '资深园丁';
    return '初露锋芒的花匠';
  }

  function hoursLabel(stats) {
    const h = (stats && stats.growHoursTotal != null) ? stats.growHoursTotal : (((stats && stats.growSecondsTotal) || 0) / 3600);
    const num = h >= 100 ? Math.round(h).toLocaleString() : h.toFixed(1);
    return t('{0} 小时', [num]);
  }

  function firstDateText(stats) {
    if (stats && stats.firstPlantedAt) {
      const dt = new Date(stats.firstPlantedAt);
      if (!isNaN(dt.getTime())) return '首种于 ' + dt.getFullYear() + '.' + String(dt.getMonth() + 1).padStart(2, '0') + '.' + String(dt.getDate()).padStart(2, '0');
    }
    return (stats && stats.gardenDays > 0) ? '与花屿结缘中' : '等你种下第一粒种子';
  }

  function fmtNum(n) { return Number(n || 0).toLocaleString(); }

  BT.renderPrideCodex = function (opts) {
    ensureCss();
    ensureData(opts && opts.embedded);
    const { items, stats, progress } = getData();
    const tierKey = BT._prideTier || 'COMMON';
    const tier = TIERS.find((t) => t.key === tierKey) || TIERS[0];
    const pm = playerMeta();
    const disc = (stats && stats.discoveredCount) != null ? stats.discoveredCount : ((progress && progress.discovered) || items.filter((f) => f.discovered).length);
    const tot = (stats && stats.speciesTotal) || items.length || 1;
    const percent = (progress && progress.percent != null) ? progress.percent : Math.round(disc * 100 / tot);
    const C = 2 * Math.PI * 20;
    const dash = (C * Math.min(100, percent) / 100).toFixed(1);
    const mastered = (stats && stats.masteredCount) != null ? stats.masteredCount : ((progress && progress.mastered) || 0);

    const ring = `<svg width="52" height="52" viewBox="0 0 52 52">
      <circle cx="26" cy="26" r="20" fill="none" stroke="rgba(255,255,255,.13)" stroke-width="5"/>
      <circle cx="26" cy="26" r="20" fill="none" stroke="#f6d677" stroke-width="5" stroke-linecap="round" stroke-dasharray="${dash} ${C.toFixed(1)}" transform="rotate(-90 26 26)"/>
      <text x="26" y="30" text-anchor="middle" fill="#fff0bd" font-size="11.5" font-weight="800">${percent}%</text>
    </svg>`;

    const big3 = [
      { v: fmtNum(stats ? stats.gardenDays : 0), u: '天', l: '种花历史', sub: firstDateText(stats) },
      { v: fmtNum(stats ? stats.totalPlanted : 0), u: '盆', l: '累计种花', sub: t('实种花种 {0} 种', [stats ? stats.plantedSpecies || 0 : 0]) },
      { v: fmtNum(stats ? stats.harvestedCount : 0), u: '朵', l: '收获花朵', sub: t('全服首发现 {0} 种', [stats ? stats.firstDiscoveries || 0 : 0]) },
    ].map((b) => `<div><div class="bcp-big-lab">${t(b.l)}</div><div class="bcp-big-val">${b.v}<small>${t(b.u)}</small></div><div class="bcp-big-sub">${b.sub}</div></div>`).join('');

    const six = [
      { i: '⏳', l: '种花时长', v: hoursLabel(stats), gold: false },
      { i: '💌', l: '收到花礼(朵)', v: fmtNum(stats ? stats.flowersReceived : 0), gold: false },
      { i: '🎁', l: '送出花礼(朵)', v: fmtNum(stats ? stats.flowersSent : 0), gold: false },
      { i: '🧬', l: '杂交培育(次)', v: fmtNum(stats ? stats.breedCount : 0), gold: false },
      { i: '👑', l: '我的冠名花(种)', v: fmtNum(stats ? stats.namedByYou : 0), gold: !!((stats && stats.namedByYou) || 0) },
      { i: '📜', l: '解锁配方(个)', v: fmtNum(stats ? stats.recipesUnlocked : 0), gold: false },
    ].map((s) => `<div class="bcp-stat ${s.gold ? 'gold' : ''}"><div class="bcp-stat-lab">${s.i} ${t(s.l)}</div><div class="bcp-stat-val">${s.v}</div></div>`).join('');

    const tabs = TIERS.map((tr) => {
      const list = tierList(items, tr.key);
      const lit = list.filter((f) => f.discovered).length;
      return `<button type="button" class="bcp-tab tab-${tr.key} ${tr.key === tierKey ? 'active' : ''}" data-ga="bcp-tier" data-tier="${tr.key}"><span class="ic">${tr.icon}</span><span class="nm">${t(tr.name)}</span><span class="ct">${lit}/${list.length}</span></button>`;
    }).join('');

    const curList = tierList(items, tier.key);
    const curLit = curList.filter((f) => f.discovered).length;
    const cards = curList.map((f) => {
      const discF = !!f.discovered;
      const name = discF ? (f.name || BT.flowerTitle(f.key)) : (f.name || '');
      const isMineName = f.customName && f.firstDiscoverer && f.firstDiscoverer.isYou;
      const grades = [['COMMON', '#a8cc96'], ['UNCOMMON', '#57e7a2'], ['RARE', '#6aa8ff'], ['LEGENDARY', '#ffcf54']].map(([g, col]) => {
        const has = Number((f.gradeCounts || {})[g] || 0) > 0;
        return `<span style="display:inline-block;width:6.5px;height:6.5px;border-radius:50%;background:${has ? col : 'rgba(140,150,140,.26)'};margin-right:3px"></span>`;
      }).join('');
      const srcMap = { PLANT: '亲手播种点亮', SHOP: '种子铺结缘', HARVEST: '丰收结缘', BREED: '杂交培育点亮' };
      const sub = isMineName ? `👑 冠名「${esc(f.customName)}」` : (discF ? t(srcMap[f.firstSource] || '已收入花谱') : t('未点亮 · 去培育解锁'));
      const stIcon = f.mastered ? '<span class="bcp-st" style="color:#ffd257">👑</span>' : discF ? '<span class="bcp-st" style="color:#6ef0a8">✓</span>' : '<span class="bcp-st" style="opacity:.65">🔒</span>';
      const bodyHtml = `<div class="bcp-art ${discF ? '' : 'locked'}">${discF ? BT.avatar(f.key, { size: 88 }) : BT.avatar(f.key, { size: 88 })}<span class="bcp-pill">${t(tier.name)}</span>${stIcon}</div>
        <div class="bcp-cname">${esc(name)}</div>
        <div class="bcp-csub">${sub}</div>
        <div class="bcp-cfoot"><span>${grades}</span><span>⏱ ${esc(BT.longDur(f.growSeconds || 0))}</span></div>`;
      const inner = tier.key === 'LEGENDARY' ? `<div class="bcp-diamond-in">${bodyHtml}</div>` : bodyHtml;
      return `<button type="button" class="bcp-card c-${tier.key.toLowerCase()}" data-ga="bcp-detail" data-key="${esc(f.key)}">${inner}</button>`;
    }).join('');

    return `<div class="bcp-shell">
      <div class="bcp-hero">
        <div class="bcp-hero-top">
          <div class="bcp-medal">👑</div>
          <div>
            <div class="bcp-name">${esc(pm.nick)}</div>
            <div class="bcp-tags"><span class="bcp-lv">Lv.${esc(pm.lv)}</span><span class="bcp-title-badge">${t(honorTitle(stats, progress))}</span></div>
          </div>
          <div class="bcp-ring-wrap">${ring}<small>${disc}/${tot} ${t('图鉴')}</small></div>
        </div>
        <div class="bcp-div"></div>
        <div class="bcp-big3">${big3}</div>
        <div class="bcp-six">${six}</div>
        <div class="bcp-hero-foot">
          <span>🏅 ${t('满品级精通 {0} 种 · 图鉴点亮 {1}/{2}', [mastered, disc, tot])}</span>
          <div class="bcp-hero-btns">
            <button type="button" class="bcp-btn-ghost" data-ga="bcp-copy">📋 ${t('复制炫耀文案')}</button>
            <button type="button" class="bcp-btn-gold" data-ga="bcp-poster">📸 ${t('炫耀海报')}</button>
          </div>
        </div>
      </div>
      <div class="bcp-tabs">${tabs}</div>
      <div class="bcp-sec">
        <div>
          <div class="bcp-sec-title">${tier.icon} ${t(tier.name)}${t('花卡')}</div>
          <div class="bcp-sec-tag" style="color:${tier.color}">${t(tier.tagline)}</div>
        </div>
        <div class="bcp-sec-cnt" style="color:${tier.color}">${t('已点亮 {0} / {1}', [curLit, curList.length])}</div>
      </div>
      ${cards ? `<div class="bcp-grid">${cards}</div>` : `<div style="text-align:center;padding:26px;color:rgba(230,244,232,.6);font-size:13px">${t('这一品级暂未收录花种')}</div>`}
    </div>`;
  };

  BT.pages.codex = function () { return BT.renderPrideCodex({ embedded: false }); };

  BT.actions['bcp-tier'] = (el) => {
    BT._prideTier = el.dataset.tier || 'COMMON';
    if (BT.modal) BT.renderModals();
    else if (typeof BT.renderAll === 'function') BT.renderAll();
  };

  function buildCopyText() {
    const { items, stats, progress } = getData();
    const pm = playerMeta();
    const tierLines = TIERS.map((tr) => {
      const list = tierList(items, tr.key);
      return `${tr.icon} ${tr.name}：${list.filter((f) => f.discovered).length}/${list.length}`;
    }).join('   ');
    const disc = (stats && stats.discoveredCount) != null ? stats.discoveredCount : items.filter((f) => f.discovered).length;
    const tot = (stats && stats.speciesTotal) || items.length;
    return [
      `🌸【花屿园丁荣耀录】${pm.nick}（Lv.${pm.lv}）`,
      `✨ 称号：${honorTitle(stats, progress)}`,
      `🌱 种花历史 ${stats ? stats.gardenDays : 0} 天 · 累计种花 ${stats ? stats.totalPlanted : 0} 盆 · 收获 ${stats ? stats.harvestedCount : 0} 朵`,
      `⏳ 累计种花时长 ${hoursLabel(stats)}`,
      `💌 收到花礼 ${stats ? stats.flowersReceived : 0} 朵 / 🎁 送出花礼 ${stats ? stats.flowersSent : 0} 朵`,
      `🧬 杂交培育 ${stats ? stats.breedCount : 0} 次 · 👑 以我命名的花 ${stats ? stats.namedByYou : 0} 种 · 📜 解锁配方 ${stats ? stats.recipesUnlocked : 0} 个`,
      `📖 花种图鉴点亮 ${disc}/${tot} 种（全服首发现 ${stats ? stats.firstDiscoveries || 0 : 0} 种）`,
      tierLines,
      '🌸 来 Bloomtopia 花屿和我一起种花吧！https://bloomtopia.online',
    ].join('\n');
  }

  function fallbackCopy(txt, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => done(true)).catch(() => done(false));
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = txt; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(true); } catch (_) { done(false); }
    ta.remove();
  }

  BT.actions['bcp-copy'] = () => {
    fallbackCopy(buildCopyText(), (ok) => {
      if (ok && typeof toast === 'function') toast(t('炫耀文案已复制，快去粘贴给好友吧！'));
      else if (typeof toast === 'function') toast(t('复制失败，可点击炫耀海报截图分享'), true);
    });
  };

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawPosterCanvas() {
    const W = 1080, H = 1920;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const { items, stats, progress } = getData();
    const pm = playerMeta();
    const font = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0c3d29'); bg.addColorStop(0.5, '#08291b'); bg.addColorStop(1, '#04160f');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W / 2, 160, 30, W / 2, 160, 900);
    glow.addColorStop(0, 'rgba(255,214,115,.26)'); glow.addColorStop(1, 'rgba(255,214,115,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

    // 金色光束
    ctx.save();
    ctx.translate(W / 2, -40);
    for (let i = 0; i < 18; i++) {
      ctx.save(); ctx.rotate((i / 18) * Math.PI * 2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-38, 1800); ctx.lineTo(38, 1800); ctx.closePath();
      ctx.fillStyle = i % 2 ? 'rgba(255,220,130,.03)' : 'rgba(255,220,130,.055)'; ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 双金边框
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#f4d27a';
    rr(ctx, 32, 32, W - 64, H - 64, 44); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(244,210,122,.5)';
    rr(ctx, 48, 48, W - 96, H - 96, 34); ctx.stroke();

    // 四角金菱形
    [[56, 56], [W - 56, 56], [56, H - 56], [W - 56, H - 56]].forEach(([x, y]) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#f4d27a'; ctx.fillRect(-8, -8, 16, 16); ctx.restore();
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f4d27a'; ctx.font = `700 26px ${font}`;
    ctx.fillText('B L O O M T O P I A   ·   花 屿', W / 2, 142);

    const tg = ctx.createLinearGradient(0, 175, 0, 255);
    tg.addColorStop(0, '#fff6cc'); tg.addColorStop(1, '#f0bc45');
    ctx.fillStyle = tg; ctx.font = `900 80px ${font}`;
    ctx.fillText(t('园丁荣耀录'), W / 2, 250);

    ctx.fillStyle = '#fff6df'; ctx.font = `800 42px ${font}`;
    const nw = ctx.measureText(pm.nick).width;
    ctx.textAlign = 'left';
    ctx.fillText(pm.nick, W / 2 - nw / 2 - 28, 318);
    const lx = W / 2 + nw / 2 - 10;
    ctx.fillStyle = 'rgba(244,210,122,.24)';
    rr(ctx, lx, 290, 88, 40, 20); ctx.fill();
    ctx.strokeStyle = 'rgba(244,210,122,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = `800 25px ${font}`; ctx.fillStyle = '#f8d777';
    ctx.fillText('Lv.' + pm.lv, lx + 44, 318);
    ctx.textAlign = 'center';
    ctx.save();
    ctx.font = `800 28px ${font}`;
    const titleTxt = '「 ' + t(honorTitle(stats, progress)) + ' 」';
    const tw = ctx.measureText(titleTxt).width + 56;
    rr(ctx, (W - tw) / 2, 348, tw, 52, 26);
    const gb = ctx.createLinearGradient((W - tw) / 2, 348, (W + tw) / 2, 400);
    gb.addColorStop(0, '#f8d777'); gb.addColorStop(1, '#d6a239');
    ctx.fillStyle = gb; ctx.fill();
    ctx.fillStyle = '#281802'; ctx.textAlign = 'center';
    ctx.fillText(titleTxt, W / 2, 385);
    ctx.restore();

    // 三大核心数据
    ctx.fillStyle = 'rgba(255,255,255,.045)';
    rr(ctx, 86, 436, W - 172, 236, 30); ctx.fill();
    ctx.strokeStyle = 'rgba(244,210,122,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    const bigs = [
      [fmtNum(stats ? stats.gardenDays : 0) + t(' 天'), t('种花历史'), firstDateText(stats)],
      [fmtNum(stats ? stats.totalPlanted : 0) + t(' 盆'), t('累计种花'), t('点亮花种 {0} 种', [stats ? stats.plantedSpecies || 0 : 0])],
      [fmtNum(stats ? stats.harvestedCount : 0) + t(' 朵'), t('收获花朵'), t('全服首发现 {0} 种', [stats ? stats.firstDiscoveries || 0 : 0])],
    ];
    bigs.forEach(([val, lab, sub], i) => {
      const cx = W / 2 + (i - 1) * ((W - 172) / 3);
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(cx - (W - 172) / 6, 486, 1, 136);
      ctx.fillStyle = '#f8d777'; ctx.font = `900 58px ${font}`; ctx.fillText(val, cx, 560);
      ctx.fillStyle = '#fff4d6'; ctx.font = `700 28px ${font}`; ctx.fillText(lab, cx, 606);
      ctx.fillStyle = 'rgba(230,244,232,.55)'; ctx.font = `500 20px ${font}`; ctx.fillText(sub, cx, 640);
    });

    // 6 宫格数据卡
    const cells = [
      ['⏳ ' + t('种花时长'), hoursLabel(stats)], ['💌 ' + t('收到花礼'), (stats ? stats.flowersReceived : 0) + ' ' + t('朵')],
      ['🎁 ' + t('送出花礼'), (stats ? stats.flowersSent : 0) + ' ' + t('朵')], ['🧬 ' + t('杂交培育'), (stats ? stats.breedCount : 0) + ' ' + t('次')],
      ['👑 ' + t('以我命名'), (stats ? stats.namedByYou : 0) + ' ' + t('种')], ['📜 ' + t('解锁配方'), (stats ? stats.recipesUnlocked : 0) + ' ' + t('个')],
    ];
    cells.forEach(([lab, val], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 86 + col * ((W - 190) / 2 + 18), y = 706 + row * 152;
      const cw = (W - 190) / 2 - 10;
      ctx.fillStyle = i === 4 && (stats && stats.namedByYou > 0) ? 'rgba(244,210,122,.14)' : 'rgba(255,255,255,.06)';
      rr(ctx, x, y, cw, 132, 24); ctx.fill();
      ctx.strokeStyle = i === 4 ? 'rgba(244,210,122,.55)' : 'rgba(255,255,255,.10)'; ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(230,244,232,.72)'; ctx.font = `600 25px ${font}`; ctx.fillText(lab, x + 26, y + 46);
      ctx.fillStyle = i === 4 ? '#ffd86b' : '#f4fbf2'; ctx.font = `800 42px ${font}`; ctx.fillText(val, x + 26, y + 102);
    });

    // 四档图鉴进度条
    ctx.fillStyle = 'rgba(4,20,13,.55)';
    rr(ctx, 86, 1174, W - 172, 478, 30); ctx.fill();
    ctx.strokeStyle = 'rgba(244,210,122,.3)'; ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8dc8a'; ctx.font = `800 32px ${font}`; ctx.fillText(t('花种图鉴 · 四档收藏进度'), 120, 1236);
    TIERS.forEach((tr, i) => {
      const list = tierList(items, tr.key);
      const lit = list.filter((f) => f.discovered).length;
      const y = 1304 + i * 86;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#eef8ee'; ctx.font = `700 27px ${font}`;
      ctx.fillText(`${tr.icon} ${t(tr.name)}`, 122, y + 24);
      const bx = 310, bw = 540;
      ctx.fillStyle = 'rgba(255,255,255,.12)'; rr(ctx, bx, y + 4, bw, 22, 11); ctx.fill();
      const ratio = list.length ? lit / list.length : 0;
      if (ratio > 0) {
        ctx.fillStyle = tr.color; rr(ctx, bx, y + 4, Math.max(22, bw * ratio), 22, 11); ctx.fill();
      }
      ctx.textAlign = 'right'; ctx.fillStyle = tr.color; ctx.font = `800 28px ${font}`;
      ctx.fillText(`${lit}/${list.length}`, W - 124, y + 26);
    });

    // 底部落款
    const df = new Date();
    const ds = `${df.getFullYear()}.${String(df.getMonth() + 1).padStart(2, '0')}.${String(df.getDate()).padStart(2, '0')}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff1c4'; ctx.font = `700 30px ${font}`;
    ctx.fillText(t('来花屿，和我一起种下一片浪漫花海'), W / 2, 1762);
    ctx.fillStyle = 'rgba(235,246,232,.58)'; ctx.font = `500 23px ${font}`;
    ctx.fillText(`${ds} · bloomtopia.online`, W / 2, 1812);
    return cv;
  }

  BT.actions['bcp-poster'] = () => {
    let url = '';
    try { url = drawPosterCanvas().toDataURL('image/png'); } catch (e) { url = ''; }
    if (!url) { if (typeof toast === 'function') toast(t('海报生成失败，请直接截图分享'), true); return; }
    BT.openModal({ type: 'pridePoster', sizeClass: 'md', posterUrl: url });
  };

  BT.actions['bcp-detail'] = (el) => {
    const { items } = getData();
    const f = items.find((x) => x.key === el.dataset.key) || BT.codexList().find((x) => x.key === el.dataset.key);
    if (!f) return;
    const tr = TIERS.find((x) => x.key === tierOf(f.rarity)) || TIERS[0];
    const genes = f.genes || (flowerByKey(f.key) || {}).genes || {};
    const allele = (val) => ({ V: t('紫'), B: t('蓝'), R: t('红'), P: t('粉'), W: t('白'), C: t('水晶'), D: t('重瓣'), S: t('单瓣'), M: t('月光'), H: t('蜜香'), N: t('无香') }[val] || val);
    const fmtAlleles = (arr) => (Array.isArray(arr) ? arr.map(allele).join(' ') : '-');
    const gc = f.gradeCounts || {};
    const gRows = [['COMMON', '普通', '#a8cc96'], ['UNCOMMON', '高级', '#6ef2ae'], ['RARE', '稀有', '#8cbcff'], ['LEGENDARY', '钻石', '#ffd872']].map(([g, nm, col]) =>
      `<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06)"><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${col};margin-right:8px"></i>${t(nm)}</span><b style="color:${(gc[g] || 0) > 0 ? col : 'rgba(255,255,255,.35)'}">${(gc[g] || 0) > 0 ? t('已收集 {0} 株', [gc[g]]) : t('未收集')}</b></div>`
    ).join('');
    const html = `<div style="background:linear-gradient(160deg,#0e3b28,#071e15);border-radius:18px;padding:18px;border:1px solid rgba(244,210,122,.35)">
      <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">
        <div style="width:128px;height:128px;border-radius:20px;background:radial-gradient(circle,rgba(244,210,122,.22),transparent 75%);display:grid;place-items:center;flex:none">${BT.avatar(f.key, { size: 116 })}</div>
        <div style="flex:1;min-width:190px">
          <div style="font-size:12px;font-weight:800;color:${tr.color};margin-bottom:4px">${tr.icon} ${t(tr.name)}</div>
          <div style="font-size:22px;font-weight:900;color:#fff0c8;margin-bottom:8px">${esc(f.name || BT.flowerTitle(f.key))}</div>
          ${f.customName ? `<div style="color:#ffd86b;font-weight:700;font-size:13px;margin-bottom:6px">👑 ${t('冠名')}「${esc(f.customName)}」${f.firstDiscoverer && f.firstDiscoverer.isYou ? ' · ' + t('由你命名') : ''}</div>` : ''}
          ${f.firstDiscoverer && f.firstDiscoverer.isYou ? `<div style="display:inline-block;padding:3px 10px;border-radius:99px;background:rgba(244,210,122,.18);color:#ffdf85;font-size:11.5px;font-weight:700;margin-bottom:8px">🏆 ${t('全服首发现者')}</div>` : ''}
          <div class="bt-muted" style="font-size:12.5px;line-height:1.6">${esc(f.description || (flowerByKey(f.key) || {}).description || '')}</div>
          <div class="bt-muted" style="font-size:12px;margin-top:8px">⏱ ${esc(BT.longDur(f.growSeconds || 0))} · 🪙 ${esc(f.yieldCoins || '0')}</div>
        </div>
      </div>
      <div style="margin-top:14px;background:rgba(0,0,0,.2);border-radius:14px;padding:10px 14px;font-size:12.5px">${gRows}</div>
      <div style="margin-top:12px;font-size:12.5px;color:rgba(226,242,228,.8)">🧬 <b style="color:#f6d77c">${t('基础基因')}</b>：${t('花色')} [${esc(fmtAlleles(genes.color || genes.colorGenes))}] · ${t('花型')} [${esc(fmtAlleles(genes.shape || genes.shapeGenes))}] · ${t('花香')} [${esc(fmtAlleles(genes.scent || genes.scentGenes))}]</div>
    </div>`;
    BT.openModal({ type: 'simpleHtml', title: '🌸 ' + (f.name || t('花种详情')), sizeClass: 'md', html });
  };

  if (window.BT && BT.modals) {
    BT.modals.pridePoster = (m) => {
      const url = m.posterUrl || '';
      const body = `<div class="bcp-poster-modal">
        ${url ? `<img src="${url}" alt="${t('花屿荣耀海报')}" />` : ''}
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button type="button" class="bcp-btn-ghost" data-ga="bcp-copy">📋 ${t('复制炫耀文案')}</button>
          ${url ? `<a class="bcp-btn-gold" style="text-decoration:none;display:inline-flex;align-items:center" href="${url}" download="Bloomtopia-荣耀海报.png">⬇ ${t('保存海报图片')}</a>` : ''}
        </div>
        <p class="bt-muted" style="text-align:center;font-size:12px;margin:12px 0 0">${t('手机端长按图片可保存到相册，或直接使用系统截图分享')}</p>
      </div>`;
      return BT.modalShell('📸 ' + t('我的花屿荣耀海报'), body);
    };
  }
})();
