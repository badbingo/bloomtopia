/* P2 WP14 主线扩产、居民剧场与召回推送（Web 端）
 * - 主线第 7~12 章多维门槛（前置章节、图鉴、等级、培育次数、代表居民好感）与剧情点亮领限定奖励
 * - 每日 3 位邻居来访串门与一键收下心意、15 段好感记忆小剧场（信物 / 头像框 / 星誓信物 + 记忆信件）
 * - 每日 3 题花语猜谜：答错趣味科普、答对 2 题领花语礼（全对额外花肥）
 * - 28 天赛季四段节奏（新品种爆料 / 育种冲刺 / 花艺设计 / 名园博览会）与赛季限定花种盆器购买
 * - 离线召回回归礼：分档奖励、时光护露、未寄出的信、自选旧花盆与 7 日重逢签到（支持 ?openReturnGift=1 与 /return 深链）
 * 仅通过包装 BT.pages / BT.modals / BT.actions 挂载，不改原有页面状态机。
 */
(function () {
  'use strict';
  const BT = window.BT;
  if (!BT) return;

  const t = (s) => (BT.t ? BT.t(s) : s);
  const esc = (s) => BT.esc(s == null ? '' : String(s));
  const num = (n) => (BT.num ? BT.num(Number(n || 0)) : String(n || 0));

  BT._p7 = BT._p7 || {
    tab: 'story',
    notice: '',
    noticeOk: true,
    busy: false,
    story: null,
    loadingStory: false,
    storyDetailKey: '',
    storyResult: '',
    world: null,
    theaters: null,
    loadingTheater: false,
    theaterDetailKey: '',
    theaterResult: '',
    riddle: null,
    loadingRiddle: false,
    riddleFeedback: '',
    riddleClaimMsg: '',
    season: null,
    loadingSeason: false,
    seasonBuyMsg: '',
    ret: null,
    loadingRet: false,
    retPotKey: 'pot_clay_basic',
    retMsg: '',
  };
  const P = BT._p7;

  function setNotice(msg, ok = true) {
    P.notice = String(msg || '');
    P.noticeOk = !!ok;
    P.busy = false;
    BT.renderModals();
    if (typeof BT.renderContent === 'function') BT.renderContent();
  }

  function rewardBriefText(r) {
    if (!r) return '';
    const parts = [];
    if (r.coins != null && Number(r.coins) > 0) parts.push(`${num(r.coins)} 金币`);
    if (r.stardust != null && Number(r.stardust) > 0) parts.push(`${num(r.stardust)} 星辰`);
    (r.seeds || []).forEach((s) => parts.push(`种子 ×${s.quantity || 1}`));
    (r.items || []).forEach((it) => parts.push(`${it.label || it.itemKey} ×${it.quantity || 1}`));
    (r.collectibles || []).forEach((c) => parts.push(c.name || c.itemKey || '纪念信物'));
    return parts.join(' · ');
  }

  function lineHtml(l) {
    if (typeof l === 'string') return `<p style="margin:6px 0;line-height:1.65">${esc(l)}</p>`;
    const sp = (l && (l.speaker || l.name || l.role)) || '旁白';
    const tx = (l && (l.text || l.content || l.line)) || '';
    return `<div style="margin:7px 0;line-height:1.68"><span style="color:#e6c778;font-weight:800;margin-right:8px">${esc(sp)}</span><span style="color:#f7f0dc">${esc(tx)}</span></div>`;
  }

  function noticeBarHtml() {
    const bg = P.noticeOk ? 'rgba(76,175,120,.16)' : 'rgba(210,90,80,.18)';
    const bd = P.noticeOk ? 'rgba(130,225,170,.38)' : 'rgba(235,140,130,.45)';
    const fg = P.noticeOk ? '#b9f3d2' : '#ffd0c8';
    return `<div data-testid="p7-notice" style="min-height:20px;margin-bottom:12px;padding:9px 12px;border-radius:10px;font-size:13px;background:${bg};border:1px solid ${bd};color:${fg}">${esc(P.notice || t('第二卷手札已就绪：主线新章、邻居小剧场、每日 3 题与赛季花讯都在这里。'))}</div>`;
  }

  function skeletonHtml() {
    return `<div class="bt-card-pad" style="text-align:center;color:var(--bt-muted)">${t('正在翻开手札这一页…')}</div>`;
  }

  function openHub(tab) {
    if (tab) P.tab = tab;
    P.notice = '';
    BT.openModal({ type: 'p7Hub', sizeClass: 'bt-modal-lg' });
    loadForTab(P.tab);
  }
  BT.openP7Hub = openHub;

  function loadForTab(tab) {
    if (tab === 'story') loadStory();
    else if (tab === 'theater') loadTheater();
    else if (tab === 'riddle') loadRiddle();
    else if (tab === 'season') loadSeason();
  }

  async function loadStory() {
    if (P.loadingStory) return;
    P.loadingStory = true;
    BT.renderModals();
    try {
      P.story = await BT.api('GET', '/story');
    } catch (e) {
      setNotice(e.message || '主线加载失败', false);
    } finally {
      P.loadingStory = false;
      BT.renderModals();
    }
  }

  async function loadTheater() {
    if (P.loadingTheater) return;
    P.loadingTheater = true;
    BT.renderModals();
    try {
      const [w, th] = await Promise.all([
        BT.api('GET', '/world'),
        BT.api('GET', '/world/theaters'),
      ]);
      P.world = w;
      P.theaters = th;
    } catch (e) {
      setNotice(e.message || '剧场加载失败', false);
    } finally {
      P.loadingTheater = false;
      BT.renderModals();
    }
  }

  async function loadRiddle() {
    if (P.loadingRiddle) return;
    P.loadingRiddle = true;
    BT.renderModals();
    try {
      P.riddle = await BT.api('GET', '/minigame/riddle/today');
    } catch (e) {
      P.riddleFeedback = '猜谜加载失败：' + (e.message || '');
      setNotice(P.riddleFeedback, false);
    } finally {
      P.loadingRiddle = false;
      BT.renderModals();
    }
  }

  async function loadSeason() {
    if (P.loadingSeason) return;
    P.loadingSeason = true;
    BT.renderModals();
    try {
      P.season = await BT.api('GET', '/seasonal/cadence');
    } catch (e) {
      P.seasonBuyMsg = '赛季花讯加载失败：' + (e.message || '');
      setNotice(P.seasonBuyMsg, false);
    } finally {
      P.loadingSeason = false;
      BT.renderModals();
    }
  }

  async function loadReturn() {
    if (P.loadingRet) return;
    P.loadingRet = true;
    BT.renderModals();
    try {
      P.ret = await BT.api('GET', '/return/gift');
      const choices = (P.ret.preview && P.ret.preview.potChoices) || [];
      if (choices.length && !choices.some((p) => p.key === P.retPotKey)) P.retPotKey = choices[0].key;
    } catch (e) {
      P.retMsg = e.message || '回归礼状态加载失败';
      setNotice(P.retMsg, false);
    } finally {
      P.loadingRet = false;
      BT.renderModals();
    }
  }

  function openReturnModal() {
    BT.openModal({ type: 'p7ReturnGift', sizeClass: 'bt-modal-lg' });
    loadReturn();
  }

  // ==========================================================================
  // Tab 1：主线第 7~12 章
  // ==========================================================================
  function storyTabHtml() {
    if (!P.story) return P.loadingStory ? skeletonHtml() : `<div class="bt-card-pad" style="text-align:center"><button type="button" class="bt-btn" data-ga="p7-reload-tab">重新加载主线</button></div>`;
    const chs = (P.story.chapters || []).filter((c) => Number(c.order || 0) >= 7).sort((a, b) => a.order - b.order);
    const doneCount = chs.filter((c) => c.completed).length;
    return `<div data-testid="p7-story-list">
      <div class="bt-muted" style="font-size:12px;margin-bottom:10px">第二卷围绕图鉴 25~40 种、等级、培育次数与居民好感展开，每章点亮可得限定花种与记忆书信（已点亮 ${doneCount}/${chs.length}）。</div>
      ${chs.map((c) => {
        const req = c.gateRequirements || {};
        const prog = c.gateProgress || {};
        const checks = c.unlockChecks || {};
        const badge = c.completed ? `<span class="bt-badge bt-badge-gold">已点亮</span>` : (c.unlocked ? `<span class="bt-badge" style="color:#9ef0be;border-color:rgba(130,230,160,.4)">可点亮</span>` : `<span class="bt-badge">未解锁</span>`);
        const gateItem = (ok, label) => `<span style="font-size:11.5px;color:${ok ? '#a5efc4' : 'rgba(247,240,220,.72)'}">${ok ? '✓' : '○'} ${esc(label)}</span>`;
        return `<div class="bt-card" data-testid="p7-story-card-${c.order}" style="margin-bottom:12px;padding:14px 16px;border:1px solid ${c.unlocked ? 'rgba(230,199,120,.42)' : 'rgba(255,255,255,.1)'}">
          <div class="bt-between" style="gap:10px;align-items:flex-start">
            <div>
              <div style="font-size:16px;font-weight:800;color:#f7f0dc">${esc(c.title)}</div>
              <div class="bt-muted" style="font-size:12px;margin-top:4px;line-height:1.55">${esc(c.subtitle || '')}</div>
            </div>
            ${badge}
          </div>
          <div data-testid="p7-story-gate-${c.order}" style="display:flex;flex-wrap:wrap;gap:8px 14px;margin:10px 0;padding:8px 10px;border-radius:8px;background:rgba(0,0,0,.18)">
            ${gateItem(!!checks.previousDone, '前章点亮')}
            ${gateItem(!!checks.discoveriesDone, `图鉴 ${prog.discoveries || 0}/${req.discoveries || 0}`)}
            ${gateItem(!!checks.levelDone, `等级 ${prog.level || 0}/${req.level || 0}`)}
            ${gateItem(!!checks.breedingDone, `培育 ${prog.breedingJobs || 0}/${req.breedingJobs || 0}`)}
            ${gateItem(!!checks.affinityDone, `好感 ${prog.residentLevel || 0}/${req.residentLevel || 0}`)}
          </div>
          <div style="font-size:12px;color:#e6c778;margin-bottom:10px">点亮礼：${esc(rewardBriefText(c.rewards) || '剧情记忆')}</div>
          <button type="button" class="bt-btn ${c.unlocked && !c.completed ? 'bt-btn-primary' : ''}" data-ga="p7-open-story" data-key="${esc(c.key)}" data-testid="p7-story-open-${c.order}">${c.completed ? t('重温第') + c.order + t('章剧情') : c.unlocked ? t('阅读并点亮本章') : t('查看章节与解锁条件')}</button>
        </div>`;
      }).join('')}
    </div>`;
  }

  BT.modals.p7StoryDetail = function (m) {
    const chapters = (P.story && P.story.chapters) || [];
    const c = chapters.find((x) => x.key === m.key);
    if (!c) return BT.modalShell('章节未找到', '<p>章节数据未加载</p>', `<button type="button" class="bt-btn" data-ga="p7-back-hub">返回手札</button>`);
    const lines = Array.isArray(c.dialogue) ? c.dialogue : [];
    const body = `
      <div style="margin-bottom:12px;color:#e6c778;font-size:13px">第 ${c.order} 章 · ${c.unlocked ? '已解锁' : '未解锁'} ${c.completed ? '· 已点亮' : ''}</div>
      ${P.storyResult ? `<div data-testid="p7-story-result" style="margin-bottom:12px;padding:10px 12px;border-radius:10px;background:rgba(76,175,120,.2);color:#b9f3d2;font-size:13px">${esc(P.storyResult)}</div>` : ''}
      <div data-testid="p7-story-dialogue" style="padding:14px 16px;border-radius:14px;background:rgba(0,0,0,.22);border:1px solid rgba(230,199,120,.2)">
        ${lines.length ? lines.map(lineHtml).join('') : `<p style="color:rgba(247,240,220,.75);margin:0">满足上方全部门槛后即可阅读本章完整剧情并点亮花园灯盏。</p>`}
      </div>`;
    const foot = `<button type="button" class="bt-btn" data-ga="p7-back-hub">返回手札列表</button>
      <button type="button" class="bt-btn bt-btn-primary" data-ga="p7-complete-story" data-key="${esc(c.key)}" data-testid="p7-story-complete" ${!c.unlocked || c.completed || P.busy ? 'disabled' : ''}>${c.completed ? t('本章已点亮') : t('点亮本章并领取章节礼')}</button>`;
    return BT.modalShell(esc(c.title), body, foot);
  };

  // ==========================================================================
  // Tab 2：居民来访与 15 段记忆小剧场
  // ==========================================================================
  function theaterTabHtml() {
    if (!P.world || !P.theaters) return P.loadingTheater ? skeletonHtml() : `<div class="bt-card-pad" style="text-align:center"><button type="button" class="bt-btn" data-ga="p7-reload-tab">重新加载居民与剧场</button></div>`;
    const vis = (P.world && P.world.visiting) || {};
    const vres = vis.residents || [];
    const theaters = P.theaters.theaters || [];
    return `<div>
      <div class="bt-card" style="padding:14px 16px;margin-bottom:14px">
        <div class="bt-between" style="flex-wrap:wrap;gap:8px">
          <div style="font-size:15px;font-weight:800;color:#f7f0dc">🌿 ${t('今日来访邻居')}</div>
          <div data-testid="p7-visiting-summary" style="font-size:12px;color:#e6c778">今日 ${vres.length} 位来访 · ${vres.filter((r) => r.visitedToday).length} 位已串门 · 好感礼物 +${vis.visitAffinityGain || 30} 心意</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:10px">
          ${vres.map((r) => `<div style="padding:11px 12px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)">
            <div class="bt-between"><b style="color:#f7f0dc">${esc(r.name)}</b>${r.visitedToday ? `<span style="font-size:11px;color:#9ef0be">已串门</span>` : ''}</div>
            <div class="bt-muted" style="font-size:12px;margin:6px 0 8px;line-height:1.5">${esc(r.visitedToday ? r.thanks : r.request)}</div>
            <button type="button" class="bt-btn bt-btn-sm" data-ga="p7-visit" data-key="${esc(r.residentKey)}" data-testid="p7-visit-${esc(r.residentKey)}" ${r.visitedToday || P.busy ? 'disabled' : ''}>${r.visitedToday ? t('今日已聊过天') : t('去串门聊聊天')}</button>
          </div>`).join('')}
        </div>
        <div style="margin-top:12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <button type="button" class="bt-btn bt-btn-primary" data-ga="p7-claim-bless" data-testid="p7-claim-bless" ${vis.blessClaimed || P.busy ? 'disabled' : ''}>${vis.blessClaimed ? t('✓ 今日邻居心意已收下') : t('一键收下全部邻居心意（生长加速）')}</button>
          <span class="bt-muted" style="font-size:12px">奖励：培育/生长加速 ${Math.round((vis.blessAcceleratedSeconds || 300) / 60)} 分钟与居民好感</span>
        </div>
      </div>

      <div class="bt-card" style="padding:14px 16px">
        <div class="bt-between" style="flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div style="font-size:15px;font-weight:800;color:#f7f0dc">🏮 ${t('好感记忆小剧场')}</div>
          <div class="bt-muted" style="font-size:12px">已解锁 ${P.theaters.unlockedCount || 0} / ${P.theaters.total || theaters.length} · 已完成 ${P.theaters.completedCount || 0}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(255px,1fr));gap:10px">
          ${theaters.map((th) => `<div data-testid="p7-theater-card-${esc(th.key)}" style="padding:12px;border-radius:12px;background:rgba(0,0,0,.2);border:1px solid ${th.unlocked ? 'rgba(230,199,120,.38)' : 'rgba(255,255,255,.08)'}">
            <div class="bt-between" style="font-size:12px;color:#e6c778"><span>${esc(th.residentName)} · 好感 Lv.${th.requiredLevel}</span><span>${th.completed ? '✓ 已完成' : th.unlocked ? '可观看' : '未解锁'}</span></div>
            <div style="font-size:14px;font-weight:800;margin:6px 0 4px;color:#f7f0dc">${esc(th.title)}</div>
            <div style="font-size:11.5px;color:rgba(247,240,220,.7);margin-bottom:8px">${esc((th.rewardPreview || []).join(' · '))}</div>
            <button type="button" class="bt-btn bt-btn-sm ${th.unlocked && !th.completed ? 'bt-btn-primary' : ''}" data-ga="p7-open-theater" data-key="${esc(th.key)}" data-testid="p7-theater-open-${esc(th.key)}">${th.unlocked ? t('进入剧场') : t('查看解锁条件')}</button>
          </div>`).join('')}
        </div>
      </div>
    </div>`;
  }

  function letterPaperHtml(letter) {
    if (!letter) return '';
    const paras = Array.isArray(letter.body) ? letter.body : [String(letter.body || '')];
    return `<div data-testid="p7-memory-letter" style="margin-top:14px;padding:16px 18px;border-radius:14px;background:linear-gradient(165deg,rgba(245,236,215,.96),rgba(232,220,194,.94));color:#2d2419;box-shadow:0 10px 28px rgba(0,0,0,.3)">
      <div style="font-size:11px;letter-spacing:1.5px;font-weight:800;color:#8a6a2e">记忆信件 · 来自${esc(letter.sender || '花屿')}</div>
      <div style="font-size:17px;font-weight:900;margin:6px 0 10px;font-family:var(--bt-serif)">${esc(letter.title || '写给你的信')}</div>
      ${paras.map((p) => `<p style="margin:6px 0;line-height:1.75;font-size:13.5px" data-p7-letter-body="1">${esc(p)}</p>`).join('')}
    </div>`;
  }

  BT.modals.p7TheaterDetail = function (m) {
    const theaters = (P.theaters && P.theaters.theaters) || [];
    const th = theaters.find((x) => x.key === m.key);
    if (!th) return BT.modalShell('小剧场', '<p>剧场数据未找到</p>', `<button type="button" class="bt-btn" data-ga="p7-back-hub">返回手札</button>`);
    const scenes = Array.isArray(th.scenes) ? th.scenes : [];
    const body = `
      <div style="margin-bottom:12px;color:#e6c778;font-size:13px">${esc(th.residentName)} 好感 Lv.${th.requiredLevel} ${th.unlocked ? '· 已解锁' : '· 未解锁'} ${th.completed ? '· 已领取信物' : ''}</div>
      ${P.theaterResult ? `<div data-testid="p7-theater-result" style="margin-bottom:12px;padding:10px 12px;border-radius:10px;background:rgba(76,175,120,.2);color:#b9f3d2;font-size:13px">${esc(P.theaterResult)}</div>` : ''}
      <div data-testid="p7-theater-scenes">
        ${scenes.length ? scenes.map((sc) => `<div style="margin-bottom:14px;padding:13px 14px;border-radius:12px;background:rgba(0,0,0,.24);border:1px solid rgba(230,199,120,.2)">
          <div style="font-weight:800;color:#e6c778;margin-bottom:6px;font-size:14px">${esc(sc.title || '')}</div>
          ${(sc.lines || []).map(lineHtml).join('')}
        </div>`).join('') : `<div style="padding:16px;border-radius:12px;background:rgba(0,0,0,.2);color:rgba(247,240,220,.82);font-size:14px">🔒 ${esc(th.lockedHint || ('与' + th.residentName + '的好感达到 ' + th.requiredLevel + ' 级即可解锁这段记忆。'))}</div>`}
      </div>
      ${th.memoryLetter ? letterPaperHtml(th.memoryLetter) : ''}
      <div style="margin-top:12px;font-size:12.5px;color:#e6c778">剧场信物：${esc((th.rewardPreview || []).join(' · '))}</div>`;
    const foot = `<button type="button" class="bt-btn" data-ga="p7-back-hub">返回剧场列表</button>
      <button type="button" class="bt-btn bt-btn-primary" data-ga="p7-claim-theater" data-key="${esc(th.key)}" data-testid="p7-theater-claim" ${!th.canComplete || P.busy ? 'disabled' : ''}>${th.completed ? t('信物已收入囊中') : t('点亮小剧场并领取信物')}</button>`;
    return BT.modalShell(`🏮 ${esc(th.title)}`, body, foot);
  };

  // ==========================================================================
  // Tab 3：每日 3 题花语猜谜
  // ==========================================================================
  function riddleTabHtml() {
    const d = P.riddle;
    if (!d) return P.loadingRiddle ? skeletonHtml() : `<div class="bt-card-pad" style="text-align:center"><button type="button" class="bt-btn" data-ga="p7-reload-tab">重新加载猜谜</button></div>`;
    const qs = d.questions || [];
    const total = Math.max(1, Number(d.totalCount || qs.length || 3));
    const remaining = Math.max(0, total - Number(d.answeredCount || 0));
    const fbText = P.riddleFeedback || '每日 3 题，答对 2 题领 50 金币 + 15 XP；全对加送花肥小袋';
    return `<div data-testid="p7-riddle-panel">
      <div data-testid="p7-riddle-progress" style="font-size:17px;font-weight:900;color:#f7f0dc;margin-bottom:8px">今日已答 ${d.answeredCount || 0}/${d.totalCount || qs.length || 3} · 答对 ${d.correctCount || 0} 题</div>
      ${d.answered
        ? `<div data-testid="p7-riddle-done-banner" style="display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;background:rgba(76,175,120,.16);border:1px solid rgba(130,225,170,.5);color:#b9f3d2;font-weight:800;font-size:13.5px;margin-bottom:10px">✅ ${t('今日 3 题已完成，明天再来')}<span style="margin-left:auto;font-size:12px;font-weight:700;opacity:.85">${BT.t('答对 {0}/{1} 题', [d.correctCount || 0, total])}</span></div>`
        : `<div data-testid="p7-riddle-pending-banner" style="display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;background:rgba(232,199,120,.14);border:1px solid rgba(232,199,120,.55);color:#ffe9b0;font-weight:800;font-size:13px;margin-bottom:10px">❗ ${BT.t('待完成 · 今日还可作答 {0} 题，答对 2 题领花语礼', [remaining])}</div>`}
      <div data-testid="p7-riddle-feedback" style="font-size:13px;color:#e6c778;background:rgba(230,199,120,.1);border:1px solid rgba(230,199,120,.25);padding:9px 12px;border-radius:10px;margin-bottom:12px;line-height:1.55">${esc(fbText)}</div>
      ${qs.map((q, qi) => {
        const r = q.result || {};
        return `<div class="bt-card" style="padding:13px 15px;margin-bottom:12px" data-testid="p7-riddle-card-${qi}">
          <div style="font-weight:800;font-size:14px;color:#f7f0dc;margin-bottom:10px;line-height:1.55">${qi + 1}. ${esc(q.question || '')}</div>
          ${q.answered && q.result ? `<div style="padding:10px 12px;border-radius:10px;font-size:13px;line-height:1.6;background:${r.correct ? 'rgba(76,175,120,.16)' : 'rgba(210,140,60,.16)'};color:${r.correct ? '#b9f3d2' : '#ffe0b5'}">
            <b>${r.correct ? t('答对啦！') : t('答错了 · 趣味科普')}</b><br/>${esc(r.explanation || '')}
          </div>` : `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px">
            ${(q.options || []).map((opt, oi) => `<button type="button" class="bt-btn" style="text-align:left;justify-content:flex-start;padding:10px 12px;height:auto;line-height:1.45" data-ga="p7-answer-riddle" data-key="${esc(q.key)}" data-index="${oi}" data-testid="p7-riddle-opt-${esc(q.key)}-${oi}" ${P.busy ? 'disabled' : ''}>${String.fromCharCode(65 + oi)}. ${esc(opt)}</button>`).join('')}
          </div>`}
        </div>`;
      }).join('')}
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        <button type="button" class="bt-btn bt-btn-primary" data-ga="p7-claim-riddle" data-testid="p7-riddle-claim" ${d.canClaimReward && !P.busy ? '' : 'disabled'}>${d.rewardClaimed ? t('今日花语礼已领取') : t('领取今日花语礼（需答对 2 题）')}</button>
        <span data-testid="p7-riddle-claim-state" style="font-size:12.5px;color:#b9f3d2">${d.rewardClaimed ? t('今日花语礼已收入口袋') : t('未领取')}</span>
      </div>
    </div>`;
  }

  // ==========================================================================
  // Tab 4：赛季花讯与限定花种盆器
  // ==========================================================================
  function seasonTabHtml() {
    const s = P.season;
    if (!s) return P.loadingSeason ? skeletonHtml() : `<div class="bt-card-pad" style="text-align:center"><button type="button" class="bt-btn" data-ga="p7-reload-tab">重新加载赛季花讯</button></div>`;
    const cur = s.theme || {};
    return `<div>
      <div data-testid="p7-season-summary" style="font-size:16px;font-weight:900;color:#f7f0dc;margin-bottom:4px">赛季 ${esc(s.seasonKey)} · 第 ${s.dayInSeason}/${s.durationDays || 28} 天 · 第 ${s.weekIndex} 周「${esc(cur.title || '')}」</div>
      <div class="bt-muted" style="font-size:12.5px;margin-bottom:12px">${esc(cur.subtitle || '')}${s.buff && s.buff.label ? ` · 加成：${esc(s.buff.label)}` : ''}</div>
      ${P.seasonBuyMsg ? `<div data-testid="p7-season-buy-notice" style="margin-bottom:12px;padding:10px 12px;border-radius:10px;background:rgba(76,175,120,.18);border:1px solid rgba(130,225,170,.35);color:#b9f3d2;font-size:13px">${esc(P.seasonBuyMsg)}</div>` : `<div data-testid="p7-season-buy-notice" style="display:none"></div>`}

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:14px">
        ${(s.allWeekThemes || []).map((w) => `<div style="padding:11px 12px;border-radius:12px;background:${w.isCurrent ? 'rgba(230,199,120,.14)' : 'rgba(255,255,255,.04)'};border:1px solid ${w.isCurrent ? 'rgba(230,199,120,.5)' : 'rgba(255,255,255,.09)'}">
          <div style="font-size:12px;color:#e6c778;font-weight:800">W${w.weekIndex} ${w.isCurrent ? '· 本周' : ''}</div>
          <div style="font-weight:800;font-size:14px;margin:4px 0;color:#f7f0dc">${esc(w.title)}</div>
          <div class="bt-muted" style="font-size:11.5px;line-height:1.5">${esc(w.rewardTip || w.subtitle || '')}</div>
        </div>`).join('')}
      </div>

      <div style="font-size:14px;font-weight:800;color:#e6c778;margin:10px 0 8px">🌸 赛季限定花种</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:10px;margin-bottom:14px">
        ${(s.flowers || []).map((f) => `<div style="padding:12px 13px;border-radius:12px;background:rgba(0,0,0,.2);border:1px solid rgba(255,255,255,.1)">
          <div class="bt-between"><b style="color:#f7f0dc">${esc(f.name)}</b><span class="bt-badge">${esc(f.rarity || '')}</span></div>
          <div class="bt-muted" style="font-size:11.5px;margin:6px 0;line-height:1.5">${esc(f.description || '')}</div>
          <div style="font-size:11.5px;color:#e6c778;margin-bottom:8px">${f.unlockSeasonWeek} 周解锁 · 已持种子 ${f.ownedSeeds || 0} 袋</div>
          <button type="button" class="bt-btn bt-btn-sm ${f.unlocked ? 'bt-btn-primary' : ''}" data-ga="p7-buy-season" data-item="${esc(f.shopItemKey)}" data-name="${esc(f.name)}" data-testid="p7-buy-${esc(f.shopItemKey)}" ${!f.unlocked || P.busy ? 'disabled' : ''}>${f.unlocked ? `${t('购买')} · ${num(f.price)} ${f.currency === 'stardust' ? t('星辰') : t('金币')}` : esc(f.lockReason || '未解锁')}</button>
        </div>`).join('')}
      </div>

      <div style="font-size:14px;font-weight:800;color:#e6c778;margin:10px 0 8px">🏺 赛季限定盆器</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:10px;margin-bottom:14px">
        ${(s.pots || []).map((p) => `<div style="padding:12px 13px;border-radius:12px;background:rgba(0,0,0,.2);border:1px solid rgba(255,255,255,.1)">
          <div class="bt-between"><b style="color:#f7f0dc">${esc(p.name)}</b>${p.owned ? '<span style="font-size:11px;color:#9ef0be">已拥有</span>' : ''}</div>
          <div class="bt-muted" style="font-size:11.5px;margin:6px 0;line-height:1.5">${esc(p.description || '')}</div>
          <button type="button" class="bt-btn bt-btn-sm ${p.unlocked ? 'bt-btn-primary' : ''}" data-ga="p7-buy-season" data-item="${esc(p.key)}" data-name="${esc(p.name)}" data-testid="p7-buy-${esc(p.key)}" ${!p.unlocked || P.busy ? 'disabled' : ''}>${p.unlocked ? `${t('购买')} · ${num(p.price)} ${p.currency === 'stardust' ? t('星辰') : t('金币')}` : esc(p.lockReason || '未解锁')}</button>
        </div>`).join('')}
      </div>

      <div style="padding:14px;border-radius:12px;background:linear-gradient(135deg,rgba(35,80,58,.65),rgba(20,46,35,.85));border:1px solid rgba(230,199,120,.4)" class="bt-between">
        <div>
          <div style="font-weight:800;color:#f7f0dc">🕯️ ${t('花园替你保管了时光（回归礼与时光护露）')}</div>
          <div class="bt-muted" style="font-size:12px;margin-top:4px">${t('离线满 3 天回来可领回归礼、时光护露与未寄出的信；7 天签到第 7 天送限定相框。')}</div>
        </div>
        <button type="button" class="bt-btn bt-btn-primary" data-ga="p7-open-return" data-testid="p7-open-return-from-season">${t('查看回归礼')}</button>
      </div>
    </div>`;
  }

  // ==========================================================================
  // 手札主弹窗
  // ==========================================================================
  BT.modals.p7Hub = function () {
    const tabs = [
      ['story', '主线 7~12'],
      ['theater', '居民剧场'],
      ['riddle', '花语猜谜'],
      ['season', '赛季花讯'],
    ];
    let content = '';
    if (P.tab === 'story') content = storyTabHtml();
    else if (P.tab === 'theater') content = theaterTabHtml();
    else if (P.tab === 'riddle') content = riddleTabHtml();
    else content = seasonTabHtml();

    const body = `<div class="bt-seg" style="margin-bottom:14px;flex-wrap:wrap" data-testid="p7-hub-tabs">
        ${tabs.map(([k, label]) => `<button type="button" class="bt-seg-btn ${P.tab === k ? 'active' : ''}" data-ga="p7-tab" data-tab="${k}" data-testid="p7-tab-${k}">${t(label)}</button>`).join('')}
      </div>
      ${noticeBarHtml()}
      <div data-testid="p7-hub" data-tab="${esc(P.tab)}">${content}</div>`;
    return BT.modalShell('📖 ' + t('花屿手札 · 第二卷'), body);
  };

  // ==========================================================================
  // 回归召回礼弹窗
  // ==========================================================================
  BT.modals.p7ReturnGift = function () {
    const d = P.ret;
    if (!d) {
      return BT.modalShell('🕯️ ' + t('花园替你保管了时光'), skeletonHtml());
    }
    const pv = d.preview || {};
    const tierDef = d.tier ? null : pv;
    const info = d.tier ? d : (pv || {});
    const title = info.title || pv.title || '风替你来看过花';
    const subtitle = info.subtitle || pv.subtitle || '';
    const statusText = d.alreadyClaimedThisCycle
      ? '本周期回归礼已经领取过啦，灯一直为你亮着。'
      : d.eligible
        ? `欢迎回来！你离开了 ${d.offlineDays} 天，这份「${title}」见面礼已经为你备好。`
        : (d.ineligibleReason || '离线满 3 天即可触发回归礼');
    const letterList = (d.letters && d.letters.length ? d.letters : (pv.letters || []));
    const choices = pv.potChoices || [];

    const lettersHtml = letterList.map((l, i) => `<details data-testid="p7-return-letter-${i}" ${i === 0 ? 'open' : ''} style="margin-bottom:10px;padding:12px 14px;border-radius:12px;background:rgba(245,236,215,.95);color:#2d2419">
      <summary style="cursor:pointer;font-weight:900;font-size:14px">✉️ ${esc(l.sender || '邻居')}：《${esc(l.title || '未寄出的信')}》</summary>
      <div style="margin-top:8px">${(l.body || []).map((p) => `<p style="margin:5px 0;line-height:1.7;font-size:13px">${esc(p)}</p>`).join('')}</div>
    </details>`).join('');

    const tasksHtml = (d.sevenDayTasks || []).map((task) => `<div style="padding:10px 11px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid ${task.canClaim ? 'rgba(230,199,120,.55)' : 'rgba(255,255,255,.08)'}">
      <div style="font-size:12px;font-weight:800;color:#f7f0dc">${esc(task.title || ('第 ' + task.dayIndex + ' 天'))}</div>
      <div class="bt-muted" style="font-size:11px;margin:4px 0 8px;line-height:1.4">${esc(task.rewardLabel || '')}</div>
      <button type="button" class="bt-btn bt-btn-sm ${task.canClaim ? 'bt-btn-primary' : ''}" style="width:100%" data-ga="p7-claim-return-day" data-day="${task.dayIndex}" data-testid="p7-return-day-${task.dayIndex}" ${task.canClaim && !P.busy ? '' : 'disabled'}>${task.claimed ? t('已领取') : task.canClaim ? t('领取签到') : t('未解锁')}</button>
    </div>`).join('');

    const body = `
      <div data-testid="p7-return-status" data-tier="${esc(d.tier || (pv.tier || ''))}" data-eligible="${d.eligible ? 1 : 0}" style="padding:13px 15px;border-radius:12px;background:linear-gradient(135deg,rgba(230,199,120,.18),rgba(230,199,120,.05));border:1px solid rgba(230,199,120,.4);color:#f7f0dc;font-size:14px;line-height:1.6;margin-bottom:12px">
        <b style="color:#e6c778">${esc(title)}</b><br/>${esc(statusText)}${subtitle && d.eligible ? `<div style="font-size:12px;color:rgba(247,240,220,.78);margin-top:4px">${esc(subtitle)}</div>` : ''}
      </div>
      <div data-testid="p7-return-timedew" style="margin-bottom:12px;padding:10px 12px;border-radius:10px;background:rgba(110,190,220,.13);border:1px solid rgba(140,210,240,.3);font-size:12.5px;color:#cdeeff">
        💧 时光护露：${d.timeDewActive ? `${t('生效中 · 护露至')} ${esc(String(d.timeDewUntil || '').slice(0, 16).replace('T', ' '))}（水分不流失、无新虫害）` : `${t('领取回归礼即开启')} ${pv.timeDewHours || (info.timeDewHours || 48)} ${t('小时护露，花草不干枯、虫害不滋生。')}`}
      </div>
      ${d.alreadyClaimedThisCycle ? `<div data-testid="p7-return-already-claimed" style="margin-bottom:10px;font-size:12.5px;color:#b9f3d2">✓ ${t('本周期回归礼已领取（切换账号或下个周期可再次获得）')}</div>` : ''}
      ${P.retMsg ? `<div data-testid="p7-return-claim-result" style="margin-bottom:12px;padding:10px 12px;border-radius:10px;background:rgba(76,175,120,.18);color:#b9f3d2;font-size:13px">${esc(P.retMsg)}</div>` : ''}
      ${choices.length && !d.alreadyClaimedThisCycle ? `<div style="margin-bottom:12px"><div style="font-size:12.5px;color:#e6c778;margin-bottom:6px;font-weight:800">自选返场旧花盆（1 款）：</div><div style="display:flex;gap:8px;flex-wrap:wrap">
        ${choices.map((c) => `<button type="button" class="bt-btn bt-btn-sm ${P.retPotKey === c.key ? 'bt-btn-primary' : ''}" data-ga="p7-pick-pot" data-key="${esc(c.key)}" data-testid="p7-pot-choice-${esc(c.key)}">${esc(c.name)}</button>`).join('')}
      </div></div>` : ''}
      <div style="font-size:14px;font-weight:800;color:#e6c778;margin:12px 0 8px">💌 ${t('你不在时未寄出的信')}（${letterList.length}）</div>
      ${lettersHtml || `<div class="bt-muted" style="font-size:12px;margin-bottom:12px">离线满 3 天后，邻居们会把这些想念写进信里。</div>`}
      <div style="font-size:14px;font-weight:800;color:#e6c778;margin:14px 0 8px">📅 ${t('重逢之路 · 7 日签到')}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px">${tasksHtml}</div>`;

    const foot = `<button type="button" class="bt-btn" data-ga="p7-back-hub">查看第二卷手札</button>
      <button type="button" class="bt-btn bt-btn-primary" data-ga="p7-claim-return" data-testid="p7-return-claim" ${!d.eligible || d.alreadyClaimedThisCycle || P.busy ? 'disabled' : ''}>${d.alreadyClaimedThisCycle ? t('已领取回归礼') : t('领取回归礼包与时光护露')}</button>`;
    return BT.modalShell('🕯️ ' + t('花园替你保管了时光'), body, foot);
  };

  // ==========================================================================
  // Actions
  // ==========================================================================
  BT.actions['p7-open-hub'] = (el) => openHub(el.dataset.tab || 'story');
  BT.actions['p7-open-return'] = () => openReturnModal();
  BT.actions['p7-back-hub'] = () => {
    P.storyResult = '';
    P.theaterResult = '';
    BT.openModal({ type: 'p7Hub', sizeClass: 'bt-modal-lg' });
  };
  BT.actions['p7-reload-tab'] = () => loadForTab(P.tab);
  BT.actions['p7-tab'] = (el) => {
    P.tab = el.dataset.tab || 'story';
    P.notice = '';
    BT.renderModals();
    loadForTab(P.tab);
  };

  BT.actions['p7-open-story'] = (el) => {
    P.storyResult = '';
    BT.openModal({ type: 'p7StoryDetail', key: el.dataset.key, sizeClass: 'bt-modal-lg' });
  };

  BT.actions['p7-complete-story'] = async (el) => {
    if (P.busy) return;
    P.busy = true;
    try {
      const res = await BT.api('POST', `/story/chapters/${encodeURIComponent(el.dataset.key)}/complete`, {});
      const rt = rewardBriefText(res && res.rewards) || (res && res.rewardsText) || '';
      P.storyResult = `章节已点亮！${rt ? '获得：' + rt : '奖励已发放至你的花园账户。'}`;
      P.busy = false;
      P.story = null;
      await loadStory();
      setNotice('主线章节点亮成功，奖励已入账', true);
    } catch (e) {
      P.busy = false;
      P.storyResult = '点亮未完成：' + (e.message || '请稍后再试');
      setNotice(P.storyResult, false);
    }
  };

  BT.actions['p7-visit'] = async (el) => {
    if (P.busy) return;
    P.busy = true;
    try {
      await BT.api('POST', `/world/residents/${encodeURIComponent(el.dataset.key)}/visit`, {});
      setNotice('串门聊天很愉快，居民好感与心意已到账', true);
      await loadTheater();
    } catch (e) {
      setNotice(e.message || '串门失败', false);
    }
  };

  BT.actions['p7-claim-bless'] = async () => {
    if (P.busy) return;
    P.busy = true;
    try {
      await BT.api('POST', '/world/residents/visiting/claim-all', {});
      setNotice('已收下全部邻居心意，生长加速已生效！', true);
      await loadTheater();
    } catch (e) {
      setNotice(e.message || '领取邻居心意失败', false);
    }
  };

  BT.actions['p7-open-theater'] = (el) => {
    P.theaterResult = '';
    BT.openModal({ type: 'p7TheaterDetail', key: el.dataset.key, sizeClass: 'bt-modal-lg' });
  };

  BT.actions['p7-claim-theater'] = async (el) => {
    if (P.busy) return;
    P.busy = true;
    try {
      await BT.api('POST', `/world/theaters/${encodeURIComponent(el.dataset.key)}/complete`, {});
      P.theaterResult = '剧场已点亮，专属信物与奖励已发放！记忆信件已为你展开。';
      P.busy = false;
      await loadTheater();
    } catch (e) {
      P.busy = false;
      P.theaterResult = '领取失败：' + (e.message || '');
      BT.renderModals();
    }
  };

  BT.actions['p7-answer-riddle'] = async (el) => {
    if (P.busy) return;
    P.busy = true;
    BT.renderModals();
    try {
      const res = await BT.api('POST', '/minigame/riddle/answer', {
        questionKey: el.dataset.key,
        answerIndex: Number(el.dataset.index),
      });
      P.riddleFeedback = res && res.correct
        ? `答对了！${res.explanation || '花语记忆又深了一分。'}`
        : `答错了也别灰心，来听趣味科普：${(res && res.explanation) || ''}`;
      P.busy = false;
      await loadRiddle();
      BT.cache.riddleToday = P.riddle || null;
      BT.loadCoreExtras(true).then(() => { if (typeof render === 'function') render(); }).catch(() => {});
      BT.renderModals();
      if (typeof BT.renderContent === 'function') BT.renderContent();
    } catch (e) {
      P.busy = false;
      P.riddleFeedback = '作答失败：' + (e.message || '');
      setNotice(P.riddleFeedback, false);
      BT.renderModals();
    }
  };

  BT.actions['p7-claim-riddle'] = async () => {
    if (P.busy) return;
    P.busy = true;
    try {
      await BT.api('POST', '/minigame/riddle/claim', {});
      P.riddleClaimMsg = '已领取';
      P.riddleFeedback = '花语礼已收入口袋：50 金币 + 15 XP（若今日全对还加送花肥小袋）！';
      setNotice('今日花语礼领取成功', true);
      await loadRiddle();
      BT.cache.riddleToday = P.riddle || null;
      BT.loadCoreExtras(true).then(() => { if (typeof render === 'function') render(); }).catch(() => {});
      BT.renderModals();
      if (typeof BT.renderContent === 'function') BT.renderContent();
    } catch (e) {
      P.busy = false;
      setNotice('领奖失败：' + (e.message || ''), false);
      BT.renderModals();
    }
  };

  BT.actions['p7-buy-season'] = async (el) => {
    if (P.busy) return;
    P.busy = true;
    try {
      await BT.api('POST', `/economy/shop/${encodeURIComponent(el.dataset.item)}/buy`, { quantity: 1 });
      P.seasonBuyMsg = `已购买「${el.dataset.name}」，请前往种子库或背包查收。`;
      setNotice(P.seasonBuyMsg, true);
      await loadSeason();
      BT.renderModals();
      if (typeof BT.renderContent === 'function') BT.renderContent();
    } catch (e) {
      P.seasonBuyMsg = '购买未成功：' + (e.message || '');
      P.busy = false;
      BT.renderModals();
    }
  };

  BT.actions['p7-pick-pot'] = (el) => {
    P.retPotKey = el.dataset.key || P.retPotKey;
    BT.renderModals();
  };

  BT.actions['p7-claim-return'] = async () => {
    if (P.busy) return;
    P.busy = true;
    try {
      await BT.api('POST', '/return/gift/claim', { preferredPotKey: P.retPotKey || undefined });
      P.retMsg = '回归礼与时光护露已领取，欢迎回到花园！记得每天回来完成 7 日重逢签到。';
      await loadReturn();
      P.busy = false;
      BT.renderModals();
      if (typeof BT.renderContent === 'function') BT.renderContent();
    } catch (e) {
      P.retMsg = '领取未成功：' + (e.message || '');
      P.busy = false;
      BT.renderModals();
    }
  };

  BT.actions['p7-claim-return-day'] = async (el) => {
    if (P.busy) return;
    P.busy = true;
    const day = Number(el.dataset.day || 1);
    try {
      await BT.api('POST', `/return/tasks/${day}/claim`, {});
      P.retMsg = `第 ${day} 天签到奖励已领取！`;
      await loadReturn();
      P.busy = false;
      BT.renderModals();
      if (typeof BT.renderContent === 'function') BT.renderContent();
    } catch (e) {
      P.retMsg = `第 ${day} 天签到未成功：` + (e.message || '');
      P.busy = false;
      BT.renderModals();
    }
  };

  // ==========================================================================
  // 挂载现有页面入口卡片（花园物语 / 花屿世界 / 任务 / 更多）
  // ==========================================================================
  function p7BannerHtml(kind, title, desc, tab, testid) {
    return `<div class="bt-card bt-card-pad" data-testid="p7-banner-${testid}" style="margin-bottom:14px;border:1px solid rgba(230,199,120,.42);background:linear-gradient(135deg,rgba(12,46,34,.96),rgba(26,48,36,.94))">
      <div class="bt-between" style="flex-wrap:wrap;gap:12px">
        <div>
          <div style="font-family:var(--bt-serif);font-size:17px;font-weight:900;color:#e6c778">${title}</div>
          <div class="bt-muted" style="font-size:12px;margin-top:4px">${desc}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="bt-btn bt-btn-primary" data-ga="p7-open-hub" data-tab="${esc(tab)}" data-testid="p7-entry-${testid}">${t('打开第二卷手札')}</button>
          <button type="button" class="bt-btn" data-ga="p7-open-return" data-testid="p7-entry-return-${testid}">${t('回归礼')}</button>
        </div>
      </div>
    </div>`;
  }

  function wrapPage(key, tab, title, desc, testid) {
    const orig = BT.pages[key];
    if (typeof orig !== 'function') return;
    BT.pages[key] = function (...args) {
      const html = orig.apply(this, args);
      return p7BannerHtml(key, title, desc, tab, testid) + html;
    };
  }

  wrapPage('story', 'story', '📖 第二卷手札 · 主线 7~12 章', '图鉴 25~40 种与好感培育解锁新剧情，点亮送赛季限定花种与邻居记忆信件。', 'story');
  wrapPage('world', 'theater', '🌿 邻居来访与好感小剧场', '今日 3 位邻居串门送礼，15 段好感小剧场藏有专属信物、头像框与记忆信件。', 'world');
  wrapPage('more', 'season', '🏮 花屿手札第二卷 · 赛季花讯', '每日 3 题花语猜谜、28 天赛季限定花种盆器与回归召回礼一站直达。', 'more');

  // ==========================================================================
  // 深链自动打开：?openReturnGift=1 或 /return（GitHub Pages 经 404.html 跳回 /?openReturnGift=1）
  // ==========================================================================
  function shouldAutoOpenReturn() {
    try {
      const qs = new URLSearchParams(window.location.search || '');
      if (qs.get('openReturnGift') === '1' || qs.get('returnGift') === '1') return true;
      return /^\/return(-gift)?\/?$/i.test(window.location.pathname || '');
    } catch (e) { return false; }
  }

  function tryAutoOpenReturn() {
    if (!shouldAutoOpenReturn()) return;
    let opened = 0;
    let ticks = 0;
    const timer = setInterval(() => {
      ticks += 1;
      // 召回深链落地（如回归推送点击）：若开场过场仍在播放，点击跳过直达回归礼
      const skipBtn = document.querySelector('[data-c2-skip]');
      if (skipBtn && skipBtn.style.display !== 'none') {
        try { skipBtn.click(); } catch (e) { /* 忽略 */ }
      }
      const hasToken = !!(window.apiAdapter && apiAdapter.token);
      const curType = BT.modal && BT.modal.type;
      if (hasToken && curType !== 'auth' && curType !== 'p7ReturnGift' && opened < 12) {
        opened += 1;
        if (opened === 1 || !P.ret) openReturnModal();
        else BT.openModal({ type: 'p7ReturnGift', sizeClass: 'bt-modal-lg' });
        if (opened === 1) {
          try {
            const u = new URL(window.location.href);
            u.searchParams.delete('openReturnGift');
            u.searchParams.delete('returnGift');
            window.history.replaceState({}, '', u.pathname + u.search + u.hash);
          } catch (e) { /* 忽略 URL 清理失败 */ }
        }
      }
      if (ticks >= 22) clearInterval(timer);
    }, 800);
  }

  function bootMount() {
    const styleId = 'p7-wp14-style';
    if (!document.getElementById(styleId)) {
      const st = document.createElement('style');
      st.id = styleId;
      st.textContent = `.bt-modal-lg { max-width: 980px; } .bt-btn-sm { font-size: 12.5px; padding: 7px 12px; }`;
      document.head.appendChild(st);
    }
    tryAutoOpenReturn();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootMount);
  else bootMount();
})();
