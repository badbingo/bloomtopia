// 页面状态、事件与操作
// 网页端与 App 同步：始终连接正式后台并自动游客登录，不提供演示/API 模式切换
let mode = 'api';
window.BloomGuides?.applyDebugParams?.();
let demoState = null;
let view = null;
let activeTab = 'garden';
let leaderboardType = 'level';
let leaderboardScope = 'global';
let busy = false;
let apiError = null;
let toastTimer = null;
let adminData = null;
let adminDetail = null;
let adminError = null;
let adminQuery = '';
let socialMessages = {};
let audioCtx = null;
let suppressSceneClickUntil = 0;

// App 风格前端状态（与 render.js 中的弹层/标签共享）
if (typeof window !== 'undefined') {
  if (!window.currentZone || !SCENE_ZONES.includes(window.currentZone)) window.currentZone = 'main';
  if (window.pendingSpot === undefined) window.pendingSpot = null;
  if (!window.marketTab) window.marketTab = 'inventory';
  if (!window.gradeFilter) window.gradeFilter = 'ALL';
  if (!window.giftBox) window.giftBox = 'received';
  if (window.sceneDetailOpen === undefined) window.sceneDetailOpen = false;
  if (window.sceneGalleryOpen === undefined) window.sceneGalleryOpen = false;
  if (window.harvestReveal === undefined) window.harvestReveal = null;
  if (window.bloomActionItem === undefined) window.bloomActionItem = null;
  if (window.bloomActionTab === undefined) window.bloomActionTab = null;
}

function closeAllModals() {
  window.sceneDetailOpen = false;
  window.sceneGalleryOpen = false;
  window.harvestReveal = null;
  window.bloomActionItem = null;
  window.bloomActionTab = null;
  window.shopConfirmItem = null;
  window.labClaimResult = null;
  window.labHelpOpen = false;
  window.rewardReveal = null;
  window.authModal = null;
  stopAuthResendTimer();
}

let legacyModalAutoTimer = null;
// 旧版弹窗：纯提醒类结果弹窗自动收起 + 所有卡片支持跟手划走（与 bt-modal 一致）
function bindLegacyModalDismiss(root) {
  if (!root) return;
  if (legacyModalAutoTimer) {
    clearTimeout(legacyModalAutoTimer);
    legacyModalAutoTimer = null;
  }
  const autoModal = root.querySelector('.app-modal[data-modal="lab-claim-result"]');
  if (autoModal) {
    legacyModalAutoTimer = setTimeout(() => {
      legacyModalAutoTimer = null;
      if (window.labClaimResult) {
        closeAllModals();
        render();
      }
    }, 3200);
  }
  root.querySelectorAll('.app-modal .modal-card').forEach((card) => {
    let sx = 0;
    let sy = 0;
    let dx = 0;
    let dy = 0;
    let active = false;
    const start = (x, y) => {
      sx = x;
      sy = y;
      dx = 0;
      dy = 0;
      active = true;
      card.style.transition = 'none';
      delete card.dataset.dragged;
    };
    const move = (x, y) => {
      if (!active) return;
      dx = x - sx;
      dy = y - sy;
      if (Math.abs(dx) + Math.abs(dy) > 8) {
        card.dataset.dragged = '1';
        card.style.transform = `translate(${dx}px, ${dy}px)`;
      }
    };
    const end = () => {
      if (!active) return;
      active = false;
      card.style.transition = 'transform .18s ease-out, opacity .18s ease-out';
      if (Math.abs(dx) > 60 || Math.abs(dy) > 50) {
        const horizontal = Math.abs(dx) >= Math.abs(dy);
        const exitX = horizontal ? (dx >= 0 ? 480 : -480) : dx;
        const exitY = horizontal ? dy : (dy >= 0 ? 480 : -480);
        card.style.transform = `translate(${exitX}px, ${exitY}px)`;
        card.style.opacity = '0';
        setTimeout(() => {
          closeAllModals();
          render();
        }, 170);
      } else {
        card.style.transform = '';
        setTimeout(() => {
          delete card.dataset.dragged;
        }, 350);
      }
    };
    card.addEventListener('click', (e) => {
      if (card.dataset.dragged === '1') {
        e.stopPropagation();
        e.preventDefault();
      }
    }, true);
    card.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest && e.target.closest('input,textarea,select')) return;
      start(e.clientX, e.clientY);
      const mv = (ev) => move(ev.clientX, ev.clientY);
      const up = () => {
        window.removeEventListener('pointermove', mv);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        end();
      };
      window.addEventListener('pointermove', mv);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    });
  });
}

const AUTH_ERROR_MESSAGES = {
  USERNAME_INVALID: '用户名需为 3-20 位字母、数字或下划线',
  EMAIL_INVALID: '请输入正确的邮箱地址',
  PASSWORD_INVALID: '密码长度需为 8-64 位',
  CODE_INVALID: '验证码不正确，请重新输入',
  CODE_EXPIRED: '验证码已过期，请重新获取',
  CODE_ATTEMPTS_EXCEEDED: '验证码尝试次数过多，请重新获取',
  CODE_SEND_TOO_FREQUENT: '发送过于频繁，请稍后再试',
  CODE_SEND_LIMIT_REACHED: '今日验证码发送次数已达上限',
  USERNAME_TAKEN: '该用户名已被使用，请换一个试试',
  EMAIL_ALREADY_REGISTERED: '该邮箱已注册，请直接登录或找回密码',
  EMAIL_NOT_REGISTERED: '该邮箱尚未注册正式账号',
  INVALID_CREDENTIALS: '账号或密码错误',
  ACCOUNT_DISABLED: '账号已被停用，请联系管理员',
  ACCOUNT_ALREADY_BOUND: '当前账号已绑定，无需重复绑定',
  USER_NOT_FOUND: '登录状态已失效，请重新登录',
  INVALID_REFRESH_TOKEN: '登录已过期，请重新登录',
  LOGGED_IN_ELSEWHERE: '你的账号已在 App 端登录，当前网页端已退出，请重新登录',
  MAIL_NOT_CONFIGURED: '服务器尚未配置发信服务，暂时无法发送验证码',
  MAIL_SEND_FAILED: '验证码邮件发送失败，请稍后重试',
};

let authResendTimer = null;
function stopAuthResendTimer() {
  if (authResendTimer) {
    clearInterval(authResendTimer);
    authResendTimer = null;
  }
}

function authErrorMessage(err) {
  const raw = String(err?.message || err || '').trim();
  return AUTH_ERROR_MESSAGES[raw] || raw || '操作失败，请稍后重试';
}

function setAuthMessage(text, type) {
  const el = document.getElementById('auth-message');
  if (!el) return;
  el.className = `auth-message${type ? ` ${type}` : ''}`;
  el.textContent = text || '';
}

function setAuthBusy(busy) {
  const btn = document.querySelector('[data-action="auth-submit"]');
  if (!btn) return;
  const tab = window.authModal?.tab || 'login';
  const labels = { login: '登录', register: '注册并登录', bind: '绑定并保留当前进度', reset: '重置密码' };
  btn.disabled = busy;
  btn.textContent = busy ? '处理中...' : labels[tab] || '提交';
}

function startAuthResendTimer(until) {
  stopAuthResendTimer();
  const tick = () => {
    const btn = document.getElementById('auth-send-code-btn');
    if (!btn || !window.authModal) {
      stopAuthResendTimer();
      return;
    }
    const remain = Math.max(0, Math.ceil((until - Date.now()) / 1000));
    if (remain <= 0) {
      btn.disabled = false;
      btn.textContent = '发送验证码';
      if (window.authModal) window.authModal.resendUntil = 0;
      stopAuthResendTimer();
      return;
    }
    btn.disabled = true;
    btn.textContent = `${remain}s 后重发`;
  };
  tick();
  authResendTimer = setInterval(tick, 500);
}

function openAuthModal(tab) {
  if (!view) return;
  stopAuthResendTimer();
  window.authModal = { tab: tab || 'account', error: '', info: '', resendUntil: 0 };
  render();
}

function switchZone(zone) {
  if (!SCENE_ZONES.includes(zone)) return;
  if (window.currentZone === zone) return;
  window.currentZone = zone;
  window.selectedPlotIndex = null;
  window.pendingSpot = null;
  window.sceneDetailOpen = false;
  renderContent();
}

/// 点击草坪空地：选一个空闲花盆位，在该位置出现待播种标记
function selectEmptySpot(nx, ny) {
  if (!view) return;
  const zone = window.currentZone || 'main';
  const plots = view.garden?.plots || [];
  const occupied = new Set(
    plots
      .filter((plot) => (plot.zone || zoneForPlotIndex(plot.index)) === zone && plot.job)
      .map((plot) => plot.index),
  );
  const base = zone === 'greenhouse' ? 6 : zone === 'pond' ? 12 : 0;
  let freeIndex = -1;
  for (let i = base; i < base + PLOTS_PER_ZONE; i += 1) {
    if (!occupied.has(i)) {
      freeIndex = i;
      break;
    }
  }
  if (freeIndex < 0) {
    toast('这片草坪已经摆满花盆啦', true);
    return;
  }
  window.selectedPlotIndex = freeIndex;
  window.pendingSpot = { index: freeIndex, zone, nx: clamp01(nx), ny: clamp01(ny) };
  renderContent();
}

function playChime(kind = 'harvest') {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = audioCtx || new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const notes =
      kind === 'harvest'
        ? [659, 784, 988, 1319]
        : kind === 'rare'
          ? [587, 740, 880, 1175, 1319]
          : kind === 'legendary'
            ? [523, 659, 784, 988, 1175, 1319]
            : [523, 659, 784, 1047];
    const master = audioCtx.createGain();
    master.gain.value = 0.12;
    master.connect(audioCtx.destination);
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = audioCtx.currentTime + i * 0.08;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(1, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      osc.connect(gain).connect(master);
      osc.start(t);
      osc.stop(t + 0.55);
    });
  } catch {
    // 忽略浏览器音频限制
  }
}

async function loadAdminData(query = adminQuery) {
  if (mode !== 'api' || !apiAdapter.token) {
    throw new Error('运营后台需要连接正式后台');
  }
  const tokenInput = document.getElementById('admin-token');
  const token = (
    tokenInput?.value ||
    localStorage.getItem('bloomtopia-admin-token') ||
    ''
  ).trim();
  if (!token) throw new Error('请填写运营令牌');
  apiAdapter.adminToken = token;
  localStorage.setItem('bloomtopia-admin-token', token);
  adminQuery = query;
  adminError = null;
  const [overview, daily, players, pushDeliveries] = await Promise.all([
    apiAdapter.adminRequest('GET', '/admin/overview'),
    apiAdapter.adminRequest('GET', '/admin/stats/daily?days=7'),
    apiAdapter.adminRequest(
      'GET',
      `/admin/players?limit=20&query=${encodeURIComponent(query)}`,
    ),
    apiAdapter.adminRequest('GET', '/admin/push-deliveries?limit=20'),
  ]);
  adminData = { overview, daily, players, pushDeliveries };
  if (adminDetail?.player?.id) {
    adminDetail = await apiAdapter.adminRequest(
      'GET',
      `/admin/players/${encodeURIComponent(adminDetail.player.id)}`,
    );
  }
}

function currentNow() {
  return Date.now() + (mode === 'api' ? apiAdapter.serverOffset : 0);
}

function toast(message, isError = false) {
  const el = document.getElementById('toast');
  if (!el) return;
  if (isError && window.BT && BT.friendlyError) message = BT.friendlyError(String(message || ''));
  el.textContent = message;
  el.className = `toast${isError ? ' error' : ''}`;
  el.style.pointerEvents = 'auto';
  el.style.cursor = 'pointer';
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('hidden');
  }, isError ? 4200 : 2800);
  el.onclick = () => { clearTimeout(toastTimer); el.classList.add('hidden'); };
}

let kickedFlow = null;
let kickedHandling = false;

async function handleSessionKicked() {
  if (kickedFlow) return kickedFlow;
  kickedHandling = true;
  kickedFlow = (async () => {
    const lastAccount = localStorage.getItem('bloomtopia-last-account') || '';
    const notice = (typeof t === 'function')
      ? t('你的账号已在 App 端登录，当前网页端已退出，请重新登录')
      : '你的账号已在 App 端登录，当前网页端已退出，请重新登录';
    apiAdapter.clearAuth();
    // 换一个新游客设备标识，避免自动游客登录再次登进同一个已绑定账号，把 App 端又顶下线
    apiAdapter.deviceId = `web-${Math.random().toString(36).slice(2, 10)}`;
    try { localStorage.setItem('bloomtopia-device-id', apiAdapter.deviceId); } catch (err) {}
    view = null;
    try {
      await reload();
    } catch (err) {}
    try { render(); } catch (err) {}
    try {
      if (window.BT && typeof BT.openModal === 'function') {
        BT.openModal({ type: 'auth', tab: 'login' });
        const accInput = document.getElementById('bt-auth-account');
        if (accInput && lastAccount) accInput.value = lastAccount;
        const msgEl = document.getElementById('bt-auth-msg');
        if (msgEl) msgEl.innerHTML = `<span style="color:#ffb3b3">${(window.BT && BT.esc ? BT.esc(notice) : notice)}</span>`;
      }
    } catch (err) {}
    try { toast(notice, true); } catch (err) {}
  })().finally(() => {
    kickedHandling = false;
    kickedFlow = null;
  });
  return kickedFlow;
}

window.BloomSessionKick = {
  isHandling: () => kickedHandling,
  handleKicked: handleSessionKicked,
  onKicked: () => { handleSessionKicked().catch(() => {}); },
};

async function reload() {
  if (mode === 'demo') {
    if (!demoState) demoState = loadDemoState();
    ensureDemoOrders(demoState);
    saveDemoState(demoState);
    view = buildDemoView(demoState, { leaderboardType, leaderboardScope });
    apiError = null;
    return;
  }

  const options = { leaderboardType, leaderboardScope };
  const isKicked = (err) => !!(err && (err.code === 'LOGGED_IN_ELSEWHERE' || err.kicked));
  const handleKickedIfNeeded = async () => {
    if (window.BloomSessionKick && typeof window.BloomSessionKick.handleKicked === 'function' && !window.BloomSessionKick.isHandling()) {
      await window.BloomSessionKick.handleKicked();
    }
  };
  const recoverSession = async () => {
    apiAdapter.token = null;
    sessionStorage.removeItem('bloomtopia-token');
    if (apiAdapter.refreshToken) {
      try {
        await apiAdapter.refreshSession();
        return;
      } catch (err) {
        if (isKicked(err)) throw err;
        apiAdapter.clearAuth();
      }
    }
    await apiAdapter.login();
  };
  try {
    // 自动恢复登录态：优先刷新令牌，其次自动游客登录（同一设备复用后台账号）
    if (!apiAdapter.token) {
      if (apiAdapter.refreshToken) {
        try {
          await apiAdapter.refreshSession();
        } catch (err) {
          if (isKicked(err)) {
            await handleKickedIfNeeded();
            return;
          }
          apiAdapter.clearAuth();
        }
      }
      if (!apiAdapter.token) {
        await apiAdapter.login();
      }
    }
    try {
      view = await apiAdapter.loadAll(options);
    } catch (err) {
      if (isKicked(err)) {
        await handleKickedIfNeeded();
        return;
      }
      const msg = err.message || '';
      if (msg.includes('登录已过期') || msg.includes('未授权') || msg.includes('请先连接后端')) {
        await recoverSession();
        view = await apiAdapter.loadAll(options);
      } else {
        throw err;
      }
    }
    if (view) {
      registerFlowerCatalog(view.garden?.flowers);
      registerFlowerCatalog(view.codex?.flowers);
      registerFlowerCatalog(view.flowers?.catalog);
    }
    apiError = null;
  } catch (err) {
    if (isKicked(err)) {
      await handleKickedIfNeeded();
      return;
    }
    view = null;
    apiError = err.message || '自动连接后台失败';
    if (apiError.includes('登录已过期') || apiError.includes('未授权')) {
      apiAdapter.token = null;
      sessionStorage.removeItem('bloomtopia-token');
    }
  }
}

function renderContent() {
  const content = document.getElementById('content');
  if (!view) {
    content.innerHTML = `<div class="card" style="max-width:560px;margin:30px auto;text-align:center">
      <h2 style="margin-bottom:8px">正在连接花园</h2>
      <p class="muted">正在自动连接 Bloomtopia 正式后台并完成游客登录…</p>
      ${apiError ? `<p class="api-status">${esc(apiError)}</p>` : ''}
      <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button class="primary-btn" data-action="retry-api">重新连接</button>
      </div>
    </div>`;
    return;
  }

  const renderers = {
    garden: () => renderGarden(view, mode),
    lab: () => renderBreeding(view),
    breeding: () => renderBreeding(view),
    market: () => renderFlowerMarket(view),
    more: () => renderMore(view),
    tasks: () => renderTaskCenter(view),
    tutorial: () => renderTutorial(view),
    codex: () => renderCodex(view),
    achievements: () => renderAchievements(view),
    progression: () => renderProgression(view),
    shop: () => renderShop(view),
    orders: () => renderOrders(view),
    social: () => renderSocial(view),
    leaderboard: () => renderLeaderboard(view),
    events: () => renderEvents(view),
    notifications: () => renderNotifications(view),
    ledger: () => renderLedger(view),
    admin: () =>
      renderAdmin({
        mode,
        data: adminData,
        detail: adminDetail,
        error: adminError,
        query: adminQuery,
      }),
  };
  content.innerHTML = (renderers[activeTab] || renderers.garden)();
  const modalRoot = document.getElementById('modal-root');
  if (modalRoot) {
    modalRoot.innerHTML = renderModals(view);
    bindLegacyModalDismiss(modalRoot);
  }
  if (activeTab === 'garden' || activeTab === 'lab' || activeTab === 'breeding') tickTimers();
  window.BloomGuides?.onRender?.();
}

function render() {
  document.getElementById('wallet').innerHTML = renderWallet(view ? view.wallet : null);
  const unreadCount = Number(view?.notifications?.unreadCount || 0);
  const bottomTabs = ['garden', 'lab', 'shop', 'tasks', 'social', 'more'];
  const activeBottom = bottomTabs.includes(activeTab) ? activeTab : 'more';
  document.querySelectorAll('#bottom-nav .bottom-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === activeBottom);
  });
  const moreTab = document.querySelector('#bottom-nav .bottom-tab[data-tab="more"]');
  if (moreTab) {
    moreTab.classList.toggle('has-dot', unreadCount > 0);
  }
  const labTab = document.querySelector('#bottom-nav .bottom-tab[data-tab="lab"]');
  if (labTab) {
    const labReady = (view?.breeding?.jobs || []).some(
      (job) => job.status === 'READY' || job.status === 'SUCCESS' || currentNow() >= new Date(job.finishesAt).getTime(),
    );
    labTab.classList.toggle('has-dot', labReady);
  }
  const brandSub = document.getElementById('brand-sub');
  if (brandSub && view) {
    try {
      const { level, tierInfo } = sceneWorldInfo(view);
      brandSub.textContent = `Lv.${level} · ${tierInfo.name}`;
    } catch {
      // 忽略等级显示异常
    }
  }
  const accountBtn = document.getElementById('btn-account');
  const accountName = document.getElementById('account-name');
  const accountRole = document.getElementById('account-role');
  const accountAvatar = document.querySelector('#btn-account .account-avatar');
  if (accountBtn && accountName && accountRole) {
    const acc = view ? accountInfo(view) : null;
    accountBtn.classList.remove('is-guest', 'is-demo', 'is-member', 'is-offline');
    if (!acc) {
      accountName.textContent = tr('连接中');
      accountRole.textContent = tr('正在连接后台');
      if (accountAvatar) accountAvatar.textContent = '⏳';
      accountBtn.classList.add('is-offline');
    } else if (acc.isGuest) {
      accountName.textContent = acc.nickname || tr('游客花匠');
      accountRole.textContent = tr('游客账号 · 注册领奖励');
      if (accountAvatar) accountAvatar.textContent = '🌱';
      accountBtn.classList.add('is-guest');
    } else {
      accountName.textContent = acc.username || acc.nickname || tr('我的账号');
      accountRole.textContent = tr('正式账号 · 已同步');
      if (accountAvatar) accountAvatar.textContent = '🌸';
      accountBtn.classList.add('is-member');
    }
  }
  const modalRoot = document.getElementById('modal-root');
  if (modalRoot) {
    modalRoot.innerHTML = view ? renderModals(view) : '';
    bindLegacyModalDismiss(modalRoot);
  }
  renderContent();
}

function tickTimers() {
  if (!view) return;
  const now = currentNow();
  document.querySelectorAll('[data-job-finishes]').forEach((el) => {
    const finishes = Number(el.dataset.jobFinishes);
    const started = Number(el.dataset.jobStarted);
    const remaining = Math.max(0, finishes - now);
    const total = Math.max(1, finishes - started);
    const percent = Math.min(100, Math.max(0, ((now - started) / total) * 100));
    const countdown = el.querySelector('.countdown');
    const bar = el.querySelector('.progress-fill');
    if (el.classList.contains('lab-job')) {
      if (countdown) {
        countdown.textContent = remaining > 0 ? formatRemaining(remaining) : '胚珠已成熟，可以领取';
      }
      if (bar) bar.style.width = `${percent}%`;
      const claim = el.querySelector('[data-action="claim-breeding-job"]');
      const speed = el.querySelector('[data-action="speedup-breeding-job"]');
      const badge = el.querySelector('.badge');
      if (claim) claim.disabled = remaining > 0;
      if (speed) speed.disabled = remaining <= 0 || speed.dataset.needsItem === '1';
      if (remaining <= 0 && badge) {
        badge.textContent = '可领取';
        badge.className = 'badge gold';
      }
      return;
    }
    const btn = el.querySelector('[data-action="harvest"]');
    const badge = el.querySelector('.plot-badge, .plot-top .badge');
    if (countdown) {
      countdown.textContent = remaining > 0 ? formatRemaining(remaining) : '已成熟，可收获';
    }
    if (bar) bar.style.width = `${percent}%`;
    if (btn) btn.disabled = remaining > 0;
    if (remaining > 0 && badge && badge.classList.contains('plot-badge')) {
      badge.textContent = `生长中 ${formatRemaining(remaining)}`;
    }
    if (remaining <= 0) {
      const wasReady = el.classList.contains('ready');
      el.classList.add('ready');
      if (badge) {
        badge.textContent = '可收获';
        badge.classList.remove('gold');
        badge.classList.add('ready');
        if (badge.classList.contains('badge')) {
          badge.className = 'badge green';
        }
      }
      if (!wasReady) {
        window.BloomGuides?.onGardenReady?.(el.dataset.plot);
        el.classList.add('just-bloomed');
        const holder = el.querySelector('.plot-flower-holder, .plot-flower');
        if (holder && el.dataset.flowerKey) {
          holder.innerHTML = flowerSvg(el.dataset.flowerKey, {
            stage: 'bloom',
            grade: el.dataset.flowerGrade || undefined,
            traits: holder.dataset.traits ? JSON.parse(holder.dataset.traits) : null,
          });
        }
        setTimeout(() => el.classList.remove('just-bloomed'), 1700);
      }
    }
  });
}

async function runAction(fn, successMessage) {
  if (busy) return false;
  busy = true;
  try {
    await fn();
    if (mode === 'demo') saveDemoState(demoState);
    await reload();
    if (mode === 'api' && !view) {
      throw new Error(apiError || '操作后刷新失败');
    }
    render();
    if (successMessage) toast(successMessage);
    return true;
  } catch (err) {
    const rawMessage = String(err?.message || '操作失败');
    const friendly = {
      ITEM_NOT_OWNED: '缺少所需道具（速生花露可在商店购买）',
      INSUFFICIENT_COINS: '金币不足',
      INSUFFICIENT_STARDUST: '星辰不足',
      PLOT_NOT_EMPTY: '这块地已经有花了',
      PLOT_OCCUPIED: '这块地已经有花了',
      FLOWER_NOT_READY: '花朵还没成熟',
      FLOWER_POT_REQUIRED: '请先为地块选择一只花盆',
      FLOWER_POT_NOT_OWNED: '该花盆样式尚未解锁',
      JOB_NOT_RUNNING: '培育任务已结束',
      BREEDING_JOB_NOT_FOUND: '培育任务不存在',
      SEED_NOT_FOUND: '找不到这颗种子',
      SEED_ALREADY_USED: '这颗种子已经种下啦',
      NO_ACTIVE_JOB: '这块地还没有花',
    }[rawMessage];
    toast(friendly || rawMessage, true);
    if (mode === 'demo') {
      view = buildDemoView(demoState);
      render();
    }
    return false;
  } finally {
    busy = false;
  }
}

async function switchMode(nextMode) {
  if (nextMode !== 'api') return;
  apiError = null;
  await reload();
  render();
  if (!view && apiError) toast(apiError, true);
}

document.getElementById('bottom-nav').addEventListener('click', (event) => {
  const btn = event.target.closest('[data-tab]');
  if (!btn) return;
  activeTab = btn.dataset.tab;
  closeAllModals();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('btn-account').addEventListener('click', () => openAuthModal('account'));
document.getElementById('btn-lang')?.addEventListener('click', () => {
  window.BloomI18n?.toggle?.();
});
window.addEventListener('bloom-lang-change', async () => {
  try {
    if (typeof reload === 'function') await reload();
  } catch (err) {
    /* 忽略语言切换时的网络错误 */
  }
  render();
  window.BloomGuides?.onRender?.();
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter') return;
  const target = event.target;
  if (!target || target.id !== 'shop-search') return;
  event.preventDefault();
  window.shopSearch = target.value || '';
  renderContent();
  window.BloomGuides?.onRender?.();
});

document.addEventListener('click', async (event) => {
  if (event.target && event.target.classList && event.target.classList.contains('app-modal')) {
    closeAllModals();
    render();
    return;
  }
  if (Date.now() < suppressSceneClickUntil) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  const btn = event.target.closest('[data-action]');
  if (!btn || busy) {
    if (!btn && !busy && activeTab === 'garden' && view) {
      const stage = event.target.closest && event.target.closest('.scene-stage');
      if (stage && !(event.target.closest && event.target.closest('.scene-arrow, .scene-deco'))) {
        const rect = stage.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const leftPct = ((event.clientX - rect.left) / rect.width) * 100;
          const topPct = ((event.clientY - rect.top) / rect.height) * 100;
          const norm = lawnNormalizedFromPoint(window.currentZone || 'main', leftPct, topPct);
          if (norm) {
            event.preventDefault();
            selectEmptySpot(norm.nx, norm.ny);
          }
        }
      }
    }
    return;
  }
  const action = btn.dataset.action;

  try {
    if (action === 'retry-api') {
      toast('正在连接后台...');
      await reload();
      render();
      if (view) toast('已自动连接后台');
      else if (apiError) toast(apiError, true);
      return;
    }

    if (action === 'open-auth') {
      openAuthModal('account');
      return;
    }

    if (action === 'open-bind') {
      openAuthModal('bind');
      return;
    }

    if (action === 'close-reward') {
      window.rewardReveal = null;
      render();
      return;
    }

    if (action === 'auth-tab') {
      if (!window.authModal) return;
      stopAuthResendTimer();
      window.authModal = {
        tab: btn.dataset.tab || 'login',
        error: '',
        info: '',
        resendUntil: 0,
      };
      render();
      return;
    }

    if (action === 'auth-switch-api') {
      closeAllModals();
      await switchMode('api');
      render();
      return;
    }

    if (action === 'auth-send-code') {
      const purpose = btn.dataset.purpose || 'REGISTER';
      const emailInput = document.getElementById('auth-email');
      const email = String(emailInput?.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setAuthMessage('请输入正确的邮箱地址', 'error');
        return;
      }
      btn.disabled = true;
      btn.textContent = '发送中...';
      try {
        const res = await apiAdapter.sendEmailCode(email, purpose);
        const minutes = Math.max(1, Math.round((Number(res?.expiresIn) || 600) / 60));
        const baseInfo = `验证码已发送至 ${email}，${minutes} 分钟内有效`;
        setAuthMessage(res?.devCode ? `${baseInfo}（开发验证码：${res.devCode}）` : baseInfo, 'success');
        const resendAfter = Math.max(30, Number(res?.resendAfter) || 60);
        if (window.authModal) window.authModal.resendUntil = Date.now() + resendAfter * 1000;
        startAuthResendTimer(Date.now() + resendAfter * 1000);
      } catch (err) {
        btn.disabled = false;
        btn.textContent = '发送验证码';
        setAuthMessage(authErrorMessage(err), 'error');
      }
      return;
    }

    if (action === 'auth-submit') {
      if (!window.authModal) return;
      const tab = window.authModal.tab || 'login';
      const valueOf = (id) => String(document.getElementById(id)?.value || '').trim();
      const emailValid = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      const usernameValid = (username) => /^[A-Za-z0-9_]{3,20}$/.test(username);
      const codeValid = (code) => /^\d{6}$/.test(code);
      const passwordValid = (password) => password.length >= 8 && password.length <= 64;
      const account = valueOf('auth-account');
      const username = valueOf('auth-username');
      const email = valueOf('auth-email');
      const code = valueOf('auth-code');
      const passwordRaw = String(document.getElementById('auth-password')?.value || '');

      if (tab === 'login') {
        if (!account || !passwordRaw) {
          setAuthMessage('请输入用户名/邮箱和密码', 'error');
          return;
        }
      } else if (tab === 'register' || tab === 'bind') {
        if (!usernameValid(username)) {
          setAuthMessage(AUTH_ERROR_MESSAGES.USERNAME_INVALID, 'error');
          return;
        }
        if (!emailValid(email)) {
          setAuthMessage(AUTH_ERROR_MESSAGES.EMAIL_INVALID, 'error');
          return;
        }
        if (!codeValid(code)) {
          setAuthMessage('请输入 6 位邮箱验证码', 'error');
          return;
        }
        if (!passwordValid(passwordRaw)) {
          setAuthMessage(AUTH_ERROR_MESSAGES.PASSWORD_INVALID, 'error');
          return;
        }
      } else if (tab === 'reset') {
        if (!emailValid(email)) {
          setAuthMessage(AUTH_ERROR_MESSAGES.EMAIL_INVALID, 'error');
          return;
        }
        if (!codeValid(code)) {
          setAuthMessage('请输入 6 位邮箱验证码', 'error');
          return;
        }
        if (!passwordValid(passwordRaw)) {
          setAuthMessage(AUTH_ERROR_MESSAGES.PASSWORD_INVALID, 'error');
          return;
        }
      }

      setAuthMessage('', '');
      setAuthBusy(true);
      try {
        if (tab === 'login') {
          await apiAdapter.loginAccount(account, passwordRaw);
          closeAllModals();
          await reload();
          render();
          toast(view ? '登录成功，欢迎回来' : apiError || '登录成功，但数据加载失败', !view);
        } else if (tab === 'register') {
          await apiAdapter.register({ username, email, password: passwordRaw, code });
          closeAllModals();
          await reload();
          render();
          window.BloomGuides?.onAccountBound?.();
          toast(view ? '注册成功，已赠送 3 颗新手种子，正式开启花屿之旅' : apiError || '注册成功，但数据加载失败', !view);
        } else if (tab === 'bind') {
          const bindRes = await apiAdapter.bindAccount({ username, email, password: passwordRaw, code });
          closeAllModals();
          await reload();
          render();
          if (view && bindRes?.reward) {
            window.rewardReveal = bindRes.reward;
            window.BloomGuides?.onAccountBound?.();
            render();
          } else {
            toast(view ? '绑定成功，已升级为正式账号，当前花园进度已保留' : apiError || '绑定成功，但数据加载失败', !view);
          }
        } else if (tab === 'reset') {
          await apiAdapter.resetPassword(email, code, passwordRaw);
          stopAuthResendTimer();
          window.authModal = {
            tab: 'login',
            error: '',
            info: '密码已重置，请使用新密码登录',
            resendUntil: 0,
          };
          render();
          const accountInput = document.getElementById('auth-account');
          if (accountInput) accountInput.value = email;
          toast('密码已重置，请重新登录');
        }
      } catch (err) {
        setAuthBusy(false);
        setAuthMessage(authErrorMessage(err), 'error');
      }
      return;
    }

    if (action === 'auth-logout') {
      if (mode !== 'api') return;
      if (!window.confirm('确定退出登录吗？退出后会切换到新的游客账号，正式账号数据仍会保留在后台。')) return;
      await apiAdapter.logoutAccount();
      closeAllModals();
      await reload();
      render();
      toast('已退出登录');
      return;
    }

    if (action === 'refresh') {
      await reload();
      render();
      toast(view ? '已刷新' : (apiError || '请先连接后端'), !view);
      return;
    }

    if (action === 'switch-zone') {
      const zone = btn.dataset.zone;
      if (!zone) return;
      switchZone(zone);
      return;
    }

    if (action === 'open-scene-detail') {
      window.sceneGalleryOpen = false;
      window.sceneDetailOpen = true;
      render();
      return;
    }

    if (action === 'open-scene-gallery') {
      window.sceneDetailOpen = false;
      if (window.BT && typeof BT.openBackpack === 'function') {
        BT.openBackpack('scenes');
        return;
      }
      window.sceneGalleryOpen = true;
      render();
      return;
    }

    if (action === 'close-modal') {
      closeAllModals();
      render();
      return;
    }

    if (action === 'market-tab') {
      window.marketTab = btn.dataset.tab || 'inventory';
      window.bloomActionItem = null;
      renderContent();
      return;
    }

    if (action === 'filter-grade') {
      window.gradeFilter = btn.dataset.grade || 'ALL';
      renderContent();
      return;
    }

    if (action === 'set-gift-box') {
      window.giftBox = btn.dataset.box || 'received';
      renderContent();
      return;
    }

    if (action === 'open-bloom-action') {
      window.bloomActionItem = {
        flowerKey: btn.dataset.key,
        grade: btn.dataset.grade,
        quantity: Number(btn.dataset.qty || 1),
        unitPrice: Number(btn.dataset.price || 0),
      };
      window.bloomActionTab = null;
      render();
      return;
    }

    if (action === 'bloom-action-tab') {
      window.bloomActionTab = btn.dataset.tab || null;
      render();
      return;
    }

    if (action === 'sell-flower') {
      const qty = Math.max(1, Number(document.getElementById('sell-qty')?.value || 1));
      const key = btn.dataset.key;
      const grade = btn.dataset.grade;
      closeAllModals();
      await runAction(async () => {
        if (mode === 'demo') demoActions.sellFlower(key, grade, qty);
        else await apiAdapter.sellFlower(key, grade, qty);
      }, '花朵已出售，金币已入账');
      return;
    }

    if (action === 'decompose-flower') {
      const qty = Math.max(1, Number(document.getElementById('decompose-qty')?.value || 1));
      const key = btn.dataset.key;
      const grade = btn.dataset.grade;
      closeAllModals();
      await runAction(async () => {
        if (mode === 'demo') demoActions.decomposeFlower(key, grade, qty);
        else await apiAdapter.decomposeFlower(key, grade, qty);
      }, '分解完成，星辰已入账');
      return;
    }

    if (action === 'create-listing') {
      const qty = Math.max(1, Number(document.getElementById('list-qty')?.value || 1));
      const askPrice = Math.max(1, Number(document.getElementById('list-price')?.value || 1));
      const key = btn.dataset.key;
      const grade = btn.dataset.grade;
      closeAllModals();
      await runAction(async () => {
        if (mode === 'demo') demoActions.createListing({ flowerKey: key, grade, quantity: qty, askPrice });
        else await apiAdapter.createListing({ flowerKey: key, grade, quantity: qty, askPrice });
      }, '已挂到花市');
      return;
    }

    if (action === 'buy-listing') {
      const id = btn.dataset.id;
      await runAction(async () => {
        if (mode === 'demo') demoActions.buyListing(id);
        else await apiAdapter.buyListing(id);
      }, '购买成功，花朵已进入花库');
      return;
    }

    if (action === 'cancel-listing') {
      const id = btn.dataset.id;
      await runAction(async () => {
        if (mode === 'demo') demoActions.cancelListing(id);
        else await apiAdapter.cancelListing(id);
      }, '挂单已下架，花朵已退回');
      return;
    }

    if (action === 'create-auction') {
      const flowerKey = btn.dataset.key || document.getElementById('auction-flower')?.value;
      const startPrice = Math.max(2000, Number(document.getElementById('auction-start')?.value || 2000));
      const durationHours = Math.max(1, Math.min(72, Number(document.getElementById('auction-hours')?.value || 24)));
      const title = document.getElementById('auction-title')?.value || '';
      if (!flowerKey) throw new Error('请选择要拍卖的顶级花');
      closeAllModals();
      await runAction(async () => {
        const payload = { flowerKey, grade: 'LEGENDARY', startPrice, durationHours, title };
        if (mode === 'demo') demoActions.createAuction(payload);
        else await apiAdapter.createAuction(payload);
      }, '拍卖已发起');
      return;
    }

    if (action === 'bid-auction') {
      const id = btn.dataset.id;
      const input = document.querySelector(`[data-bid-input="${id}"]`);
      const amount = Number(input ? input.value : 0);
      if (!amount) throw new Error('请输入出价金额');
      await runAction(async () => {
        if (mode === 'demo') demoActions.bidAuction(id, amount);
        else await apiAdapter.bidAuction(id, amount);
      }, '出价成功');
      return;
    }

    if (action === 'cancel-auction') {
      const id = btn.dataset.id;
      await runAction(async () => {
        if (mode === 'demo') demoActions.cancelAuction(id);
        else await apiAdapter.cancelAuction(id);
      }, '拍卖已取消');
      return;
    }

    if (action === 'send-gift') {
      const flowerSelect = document.getElementById('gift-flower');
      let flowerKey = btn.dataset.key;
      let grade = btn.dataset.grade;
      if (!flowerKey && flowerSelect) {
        const [k, g] = String(flowerSelect.value || '').split('|');
        flowerKey = k;
        grade = g;
      }
      if (!flowerKey || !grade) throw new Error('请选择要赠送的花朵');
      const friendId = document.getElementById('gift-friend')?.value;
      if (!friendId) throw new Error('请选择好友');
      const quantity = Math.max(1, Number(document.getElementById('gift-qty')?.value || 1));
      const message = document.getElementById('gift-message')?.value || '';
      const cardTitle = document.getElementById('gift-card')?.value || '';
      const vaseKey = document.getElementById('gift-vase')?.value || '';
      const accessoryKey = document.getElementById('gift-accessory')?.value || '';
      closeAllModals();
      await runAction(async () => {
        const payload = { friendId, flowerKey, grade, quantity, message, cardTitle, vaseKey, accessoryKey };
        if (mode === 'demo') demoActions.sendGift(payload);
        else await apiAdapter.sendGift(payload);
      }, '礼物已送出');
      return;
    }

    if (action === 'claim-gift') {
      const id = btn.dataset.id;
      await runAction(async () => {
        if (mode === 'demo') demoActions.claimGift(id);
        else await apiAdapter.claimGift(id);
      }, '礼物已领取，花朵已进入花库');
      return;
    }

    if (action === 'claim-breeding-job') {
      const jobId = btn.dataset.job;
      let claimResult = null;
      const ok = await runAction(async () => {
        if (mode === 'demo') {
          claimResult = demoActions.claimBreedingJob(jobId);
        } else {
          claimResult = await apiAdapter.claimBreedingJob(jobId);
        }
      }, '已领取培育结果');
      if (ok && claimResult) {
        window.labClaimResult = claimResult;
        window.BloomGuides?.finishLabGuide?.();
        render();
      }
      return;
    }

    if (action === 'speedup-breeding-job') {
      const jobId = btn.dataset.job;
      await runAction(async () => {
        if (mode === 'demo') demoActions.speedUpBreedingJob(jobId);
        else await apiAdapter.speedUpBreedingJob(jobId);
      }, '已加速培育');
      return;
    }

    if (action === 'lb-type' || action === 'lb-scope') {
      if (action === 'lb-type') leaderboardType = btn.dataset.type;
      else leaderboardScope = btn.dataset.scope;
      await reload();
      render();
      if (mode === 'api' && !view) toast(apiError || '加载失败', true);
      return;
    }

    if (action === 'select-plot') {
      const index = Number(btn.dataset.plot);
      if (index < 0) {
        window.selectedPlotIndex = null;
        window.pendingSpot = null;
      } else {
        window.selectedPlotIndex = index;
        if (!window.pendingSpot || window.pendingSpot.index !== index) window.pendingSpot = null;
      }
      renderContent();
      return;
    }

    if (action === 'choose-flower') {
      window.selectedFlowerKey = btn.dataset.key || '';
      renderContent();
      return;
    }

    if (action === 'goto-tab') {
      const tab = btn.dataset.tab;
      if (tab) {
        activeTab = tab;
        closeAllModals();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (action === 'plant') {
      const index = Number(btn.dataset.plot);
      const select = document.querySelector(`select[data-plot-flower="${index}"]`);
      const flowerKey = window.selectedFlowerKey || (select ? select.value : '');
      if (!flowerKey) throw new Error('请选择花种');
      const pending = window.pendingSpot && window.pendingSpot.index === index ? window.pendingSpot : null;
      const plot = (view?.garden?.plots || []).find((p) => Number(p.index) === index);
      const plantInput = { flowerKey };
      // 后台要求非钻石花卉入盆：地块无花盆时默认使用新号赠送的「粗陶素盆」
      if (!plot?.placedPotKey) plantInput.potKey = 'pot_clay_basic';
      if (pending) {
        plantInput.posX = pending.nx;
        plantInput.posY = pending.ny;
      }
      playChime('bloom');
      const ok = await runAction(async () => {
        if (mode === 'demo') demoActions.plant(index, plantInput);
        else await apiAdapter.plant(index, plantInput);
      }, '播种成功');
      if (ok) {
        try { window.BloomAnalytics?.trackEvent('plant', { flowerKey, source: 'flowerKey' }); } catch (e) {}
        window.selectedPlotIndex = null;
        window.pendingSpot = null;
        window.BloomGuides?.onGardenPlanted?.(index);
      }
      return;
    }

    if (action === 'story-sprout') {
      window.BloomGuides?.onSproutTap?.();
      return;
    }

    if (action === 'harvest') {
      const index = Number(btn.dataset.plot);
      const holder = btn.closest('[data-flower-key]');
      const flowerKey = holder?.dataset.flowerKey || '';
      window.selectedPlotIndex = null;
      let reveal = null;
      const ok = await runAction(async () => {
        let res;
        if (mode === 'demo') res = demoActions.harvest(index);
        else res = await apiAdapter.harvest(index);
        const harvested = res?.harvested || res?.harvest || (res?.grade ? res : null);
        if (harvested) {
          reveal = {
            flowerKey: harvested.flowerKey || flowerKey,
            flowerName: harvested.flowerName,
            grade: harvested.grade || 'COMMON',
            quality: harvested.quality,
            rewardCoins: harvested.rewardCoins ?? harvested.coins,
            rewardPetals: harvested.rewardPetals ?? harvested.petals,
            traits: harvested.traits || null,
            reasons: harvested.reasons || harvested.gradeReasons || [],
          };
        } else {
          reveal = {
            flowerKey,
            flowerName: flowerName(flowerKey),
            grade: 'COMMON',
            rewardCoins: undefined,
            rewardPetals: undefined,
            traits: null,
            reasons: [],
          };
        }
        playChime(reveal.grade === 'LEGENDARY' ? 'legendary' : reveal.grade === 'RARE' ? 'rare' : 'harvest');
      }, '收获成功，奖励已入账');
      if (!ok) return;
      try { window.BloomAnalytics?.trackEvent('harvest', { flowerKey: reveal?.flowerKey || flowerKey || null }); } catch (e) {}
      window.BloomGuides?.onGardenHarvested?.(index, reveal);
      if (reveal) {
        window.harvestReveal = reveal;
        render();
      }
      return;
    }

    if (action === 'water') {
      const index = Number(btn.dataset.plot);
      const ok = await runAction(async () => {
        if (mode === 'demo') demoActions.water(index);
        else await apiAdapter.water(index);
      }, '浇水完成，水分 +30');
      if (ok) window.BloomGuides?.onGardenAction?.('water', index);
      return;
    }

    if (action === 'fertilize') {
      const index = Number(btn.dataset.plot);
      const select = document.querySelector(`select[data-plot-fertilizer="${index}"]`);
      const itemKey = select ? select.value : '';
      if (!itemKey) throw new Error('请先购买肥料');
      const isBasic = itemKey === 'basic_fertilizer';
      const ok = await runAction(async () => {
        if (mode === 'demo') demoActions.fertilize(index, itemKey);
        else await apiAdapter.fertilize(index, itemKey);
      }, isBasic ? '施肥成功，养分已补满' : '施肥成功，养分已补满，生长时间已缩短');
      if (ok) window.BloomGuides?.onGardenAction?.('fertilize', index);
      return;
    }

    if (action === 'buy') {
      const itemKey = btn.dataset.item;
      const input = document.querySelector(`input[data-buy-qty="${itemKey}"]`);
      const quantity = Math.max(1, Math.min(99, Number(input ? input.value : 1)));
      window.shopConfirmItem = { key: itemKey, quantity };
      render();
      return;
    }

    if (action === 'confirm-buy') {
      const confirm = window.shopConfirmItem;
      if (!confirm) return;
      const itemKey = confirm.key;
      const quantity = Math.max(1, Math.min(99, Number(confirm.quantity) || 1));
      const ok = await runAction(async () => {
        if (mode === 'demo') demoActions.buy(itemKey, quantity);
        else await apiAdapter.buy(itemKey, quantity);
      }, '购买成功');
      if (!ok) return;
      window.shopConfirmItem = null;
      window.BloomGuides?.finishShopGuide?.();
      render();
      return;
    }

    if (action === 'shop-filter') {
      window.shopTypeFilter = btn.dataset.type || 'ALL';
      renderContent();
      window.BloomGuides?.onRender?.();
      return;
    }

    if (action === 'shop-search') {
      const input = document.getElementById('shop-search');
      window.shopSearch = input ? input.value : '';
      renderContent();
      window.BloomGuides?.onRender?.();
      return;
    }

    if (action === 'focus-ready-job') {
      const readyJob = document.querySelector('[data-ready-job="1"]');
      if (readyJob && readyJob.scrollIntoView) {
        readyJob.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
      return;
    }

    if (action === 'open-lab-help') {
      window.labHelpOpen = true;
      render();
      return;
    }

    if (action === 'replay-lab-guide') {
      window.labHelpOpen = false;
      window.BloomGuides?.resetGuideFor?.('lab');
      render();
      return;
    }

    if (action === 'lab-view-seeds') {
      closeAllModals();
      render();
      const seeds = document.querySelector('[data-guide="lab-seeds"]');
      if (seeds && seeds.scrollIntoView) {
        seeds.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
      return;
    }

    if (action === 'cross') {
      const a = document.getElementById('cross-a')?.value;
      const b = document.getElementById('cross-b')?.value;
      const c = document.getElementById('cross-c')?.value || undefined;
      if (!a || !b) throw new Error('请先获得花朵库存并选择亲本');
      const items = Array.from(document.querySelectorAll('[data-cross-item]:checked')).map(
        (el) => el.dataset.crossItem,
      );
      const options = {
        parentCKey: c,
        items,
        parentASpecimenId: document.getElementById('cross-a-specimen')?.value || undefined,
        parentBSpecimenId: document.getElementById('cross-b-specimen')?.value || undefined,
        parentCSpecimenId: document.getElementById('cross-c-specimen')?.value || undefined,
      };
      window.BloomGuides?.requestNotifyPermission?.();
      const ok = await runAction(async () => {
        if (mode === 'demo') demoActions.cross(a, b, options);
        else await apiAdapter.cross(a, b, options);
      }, '已送入遗传实验室，培育完成后领取种子');
      if (ok) {
        try { window.BloomAnalytics?.trackEvent('breed', { parentA: a, parentB: b }); } catch (e) {}
        window.BloomGuides?.onLabCrossed?.();
      }
      return;
    }

    if (action === 'plant-seed') {
      const seedId = btn.dataset.seed;
      const emptyPlot = (view?.garden?.plots || []).find((plot) => !plot.job);
      if (!emptyPlot) throw new Error('没有空地块，请先收获成熟的花');
      const seedPlantInput = { seedId };
      if (!emptyPlot.placedPotKey) seedPlantInput.potKey = 'pot_clay_basic';
      const ok = await runAction(async () => {
        if (mode === 'demo') demoActions.plant(emptyPlot.index, seedPlantInput);
        else await apiAdapter.plant(emptyPlot.index, seedPlantInput);
      }, '种子已播种');
      if (ok) {
        try { window.BloomAnalytics?.trackEvent('plant', { source: 'seed' }); } catch (e) {}
      }
      return;
    }

    if (action === 'complete-order') {
      const orderId = btn.dataset.order;
      const ok = await runAction(async () => {
        if (mode === 'demo') demoActions.completeOrder(orderId);
        else await apiAdapter.completeOrder(orderId);
      }, '订单完成，奖励已发放');
      if (ok) {
        try { window.BloomAnalytics?.trackEvent('order_complete', { orderId }); } catch (e) {}
      }
      return;
    }

    if (action === 'abandon-order') {
      const orderId = btn.dataset.order;
      if (!orderId || !window.confirm('确定放弃这张订单吗？放弃后会立即为你更换一张新订单。')) return;
      btn.disabled = true;
      const ok = await runAction(async () => {
        if (mode === 'api') await apiAdapter.abandonOrder(orderId);
      }, '已放弃订单，已为你更换一张新订单');
      btn.disabled = false;
      if (ok) {
        try { window.BloomAnalytics?.trackEvent('order_abandon', { orderId }); } catch (e) {}
      }
      return;
    }

    if (action === 'claim') {
      const key = btn.dataset.key;
      await runAction(async () => {
        if (mode === 'demo') demoActions.claimAchievement(key);
        else await apiAdapter.claimAchievement(key);
      }, '成就奖励已领取');
      return;
    }

    if (action === 'claim-quest') {
      const key = btn.dataset.key;
      await runAction(async () => {
        if (mode === 'demo') demoActions.claimQuest(key);
        else await apiAdapter.claimQuest(key);
      }, '主线奖励已领取');
      return;
    }

    if (action === 'send-friend-request') {
      const input = document.getElementById('friend-code-input');
      const code = input ? input.value.trim() : '';
      if (!code) throw new Error('请输入好友码');
      await runAction(async () => {
        if (mode === 'demo') demoActions.sendFriendRequest(code);
        else await apiAdapter.sendFriendRequest(code);
      }, '好友请求已发送');
      return;
    }

    if (action === 'accept-friend') {
      const id = btn.dataset.request;
      await runAction(async () => {
        if (mode === 'api') await apiAdapter.acceptFriendRequest(id);
      }, '已同意好友请求');
      return;
    }

    if (action === 'reject-friend') {
      const id = btn.dataset.request;
      await runAction(async () => {
        if (mode === 'api') await apiAdapter.rejectFriendRequest(id);
      }, '已拒绝好友请求');
      return;
    }

    if (action === 'remove-friend') {
      const friendId = btn.dataset.friend;
      const friendName = btn.dataset.name || '该好友';
      if (!window.confirm(`确定删除好友「${friendName}」吗？`)) return;
      await runAction(async () => {
        if (mode === 'demo') demoActions.removeFriend(friendId);
        else await apiAdapter.removeFriend(friendId);
      }, '已删除好友');
      return;
    }

    if (action === 'water-friend') {
      const friendId = btn.dataset.friend;
      await runAction(async () => {
        if (mode === 'demo') demoActions.waterFriend(friendId);
        else await apiAdapter.waterFriend(friendId);
      }, '浇水成功，好友花朵加速 60 秒');
      return;
    }

    if (action === 'like-friend') {
      const friendId = btn.dataset.friend;
      await runAction(async () => {
        if (mode === 'demo') demoActions.likeFriend(friendId);
        else await apiAdapter.likeFriend(friendId);
      }, '点赞成功');
      return;
    }

    if (action === 'place-decoration') {
      const slot = document.getElementById('deco-slot-select')?.value ?? '0';
      const decorationKey = document.getElementById('deco-item-select')?.value ?? '';
      const zone = btn.dataset.zone || window.currentZone || 'main';
      if (!decorationKey) throw new Error('请选择要摆放的装饰');
      await runAction(async () => {
        if (mode === 'demo') demoActions.placeDecoration(Number(slot), decorationKey, zone);
        else await apiAdapter.placeDecoration(Number(slot), decorationKey, zone);
      }, '装饰已摆放到当前场景');
      return;
    }

    if (action === 'remove-decoration') {
      const slot = Number(btn.dataset.slot);
      const zone = btn.dataset.zone || window.currentZone || 'main';
      await runAction(async () => {
        if (mode === 'demo') demoActions.removeDecoration(slot, zone);
        else await apiAdapter.removeDecoration(slot, zone);
      }, '装饰已移除');
      return;
    }

    if (action === 'view-messages') {
      const friendId = btn.dataset.friend;
      if (mode === 'demo') {
        socialMessages[friendId] = {
          ownerId: friendId,
          messages: (demoState.social?.messages?.[friendId] || []).map((item) => ({ ...item, canDelete: true })),
        };
      } else {
        socialMessages[friendId] = await apiAdapter.getGardenMessages(friendId);
      }
      render();
      return;
    }

    if (action === 'send-message') {
      const friendId = btn.dataset.friend;
      const input = document.querySelector(`[data-message-input="${friendId}"]`);
      const content = input ? input.value.trim() : '';
      if (!content) throw new Error('请输入留言内容');
      await runAction(async () => {
        if (mode === 'demo') demoActions.sendGardenMessage(friendId, content);
        else await apiAdapter.sendGardenMessage(friendId, content);
      }, '留言已发送');
      if (mode === 'api') {
        socialMessages[friendId] = await apiAdapter.getGardenMessages(friendId);
        render();
      } else if (socialMessages[friendId]) {
        socialMessages[friendId] = {
          ownerId: friendId,
          messages: (demoState.social?.messages?.[friendId] || []).map((item) => ({ ...item, canDelete: true })),
        };
        render();
      }
      return;
    }

    if (action === 'delete-message') {
      const messageId = btn.dataset.message;
      const friendId = btn.dataset.friend;
      await runAction(async () => {
        if (mode === 'demo') demoActions.deleteGardenMessage(messageId);
        else await apiAdapter.deleteGardenMessage(messageId);
      }, '留言已删除');
      if (mode === 'api' && friendId) {
        socialMessages[friendId] = await apiAdapter.getGardenMessages(friendId);
        render();
      }
      return;
    }

    if (action === 'claim-event') {
      const eventKey = btn.dataset.event;
      const milestoneKey = btn.dataset.milestone;
      await runAction(async () => {
        if (mode === 'demo') demoActions.claimEventMilestone(eventKey, milestoneKey);
        else await apiAdapter.claimEventMilestone(eventKey, milestoneKey);
      }, '活动奖励已领取');
      return;
    }

    if (action === 'complete-tutorial-step') {
      const stepKey = btn.dataset.step;
      await runAction(async () => {
        if (mode === 'demo') demoActions.completeTutorialStep(stepKey);
        else await apiAdapter.completeTutorialStep(stepKey);
      }, '引导步骤奖励已领取');
      return;
    }

    if (action === 'skip-tutorial') {
      await runAction(async () => {
        if (mode === 'demo') demoActions.skipTutorial();
        else await apiAdapter.skipTutorial();
      }, '已跳过新手引导');
      return;
    }

    if (action === 'start-tutorial') {
      await runAction(async () => {
        if (mode === 'demo') demoActions.startTutorial();
        else await apiAdapter.startTutorial();
      }, '新手引导已恢复');
      return;
    }

    if (action === 'mark-notification-read') {
      const id = btn.dataset.notification;
      await runAction(async () => {
        if (mode === 'demo') demoActions.markNotificationRead(id);
        else await apiAdapter.markNotificationRead(id);
      }, '已标记已读');
      return;
    }

    if (action === 'mark-all-read') {
      await runAction(async () => {
        if (mode === 'demo') demoActions.markAllNotificationsRead();
        else await apiAdapter.markAllNotificationsRead();
      }, '全部通知已标记已读');
      return;
    }

    if (action === 'delete-notification') {
      const id = btn.dataset.notification;
      await runAction(async () => {
        if (mode === 'demo') demoActions.deleteNotification(id);
        else await apiAdapter.deleteNotification(id);
      }, '通知已删除');
      return;
    }

    if (action === 'register-push') {
      const select = document.getElementById('push-platform');
      const platform = select ? select.value : 'WEB';
      await runAction(async () => {
        if (mode === 'demo') demoActions.registerPushToken(platform);
        else await apiAdapter.registerPushToken(platform);
      }, '推送设备已注册');
      return;
    }

    if (action === 'remove-push') {
      const deviceId = btn.dataset.device;
      await runAction(async () => {
        if (mode === 'demo') demoActions.removePushToken(deviceId);
        else await apiAdapter.unregisterPushToken(deviceId);
      }, '推送设备已移除');
      return;
    }

    if (action === 'admin-load') {
      await loadAdminData();
      render();
      toast('运营数据已加载');
      return;
    }

    if (action === 'admin-search') {
      const input = document.getElementById('admin-query');
      await loadAdminData(input ? input.value.trim() : '');
      render();
      toast('玩家搜索已更新');
      return;
    }

    if (action === 'admin-view-player') {
      const playerId = btn.dataset.player;
      adminDetail = await apiAdapter.adminRequest(
        'GET',
        `/admin/players/${encodeURIComponent(playerId)}`,
      );
      render();
      toast('已加载玩家详情');
      return;
    }

    if (action === 'admin-grant') {
      const playerId = btn.dataset.player;
      const currencyEl = document.getElementById('admin-grant-currency');
      const deltaEl = document.getElementById('admin-grant-delta');
      const noteEl = document.getElementById('admin-grant-note');
      const delta = Number(deltaEl?.value);
      if (!Number.isInteger(delta) || delta === 0) {
        throw new Error('请输入非零整数调整数量');
      }
      await apiAdapter.adminRequest(
        'POST',
        `/admin/players/${encodeURIComponent(playerId)}/grant`,
        {
          currency: currencyEl ? currencyEl.value : 'coins',
          delta,
          ...(noteEl?.value.trim() ? { note: noteEl.value.trim() } : {}),
        },
      );
      await loadAdminData();
      render();
      toast('玩家货币已调整');
      return;
    }

    if (action === 'admin-broadcast') {
      const titleEl = document.getElementById('admin-broadcast-title');
      const bodyEl = document.getElementById('admin-broadcast-body');
      const title = titleEl ? titleEl.value.trim() : '';
      const body = bodyEl ? bodyEl.value.trim() : '';
      if (!title || !body) throw new Error('请填写公告标题和内容');
      const result = await apiAdapter.adminRequest(
        'POST',
        '/admin/notifications/broadcast',
        { title, body },
      );
      await loadAdminData();
      await reload();
      render();
      toast(`公告已发送给 ${result.sent} 位玩家`);
      return;
    }
  } catch (err) {
    toast(err.message || '操作失败', true);
  }
});

// 场景滑动切换（与 App 规则一致）：
// 主花园：左划 → 温室花房，右划无效
// 温室花房：左划 → 池塘小径，右划 → 主花园
// 池塘小径：右划 → 温室花房，左划无效
let swipeStart = null;
function beginSwipe(x, y, target) {
  if (activeTab !== 'garden') return;
  if (!target || !target.closest || !target.closest('.scene-hero')) return;
  swipeStart = { x, y };
}
function endSwipe(x, y) {
  if (!swipeStart) return;
  const dx = x - swipeStart.x;
  const dy = y - swipeStart.y;
  swipeStart = null;
  if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  const zone = window.currentZone || 'main';
  const { left, right } = scenePrevNext(zone);
  if (dx < 0 && left) switchZone(left);
  else if (dx > 0 && right) switchZone(right);
}
document.addEventListener('touchstart', (event) => {
  if (!event.touches || !event.touches.length) return;
  const t = event.touches[0];
  beginSwipe(t.clientX, t.clientY, t.target);
}, { passive: true });
document.addEventListener('touchend', (event) => {
  if (!event.changedTouches || !event.changedTouches.length) return;
  const t = event.changedTouches[0];
  endSwipe(t.clientX, t.clientY);
}, { passive: true });
document.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'mouse') beginSwipe(event.clientX, event.clientY, event.target);
});
document.addEventListener('pointerup', (event) => {
  if (event.pointerType === 'mouse') endSwipe(event.clientX, event.clientY);
});

// 长按 1 秒后拖动花盆 / 装饰（与 App 一致）
let pressState = null;

function stagePointFromEvent(event) {
  const stage = document.querySelector('.scene-stage');
  if (!stage) return null;
  const rect = stage.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  return {
    leftPct: ((event.clientX - rect.left) / rect.width) * 100,
    topPct: ((event.clientY - rect.top) / rect.height) * 100,
  };
}

function clearPressState() {
  if (pressState?.timer) clearTimeout(pressState.timer);
  pressState = null;
}

function beginLongPressDrag(event) {
  if (activeTab !== 'garden' || !view) return;
  if (event.button !== undefined && event.button !== 0) return;
  const target = event.target?.closest?.('.garden-plot, .scene-deco');
  if (!target) return;
  const zone = window.currentZone || 'main';
  const isPlot = target.classList.contains('garden-plot');
  const index = isPlot ? Number(target.dataset.plot) : null;
  const slot = !isPlot ? Number(target.dataset.decoSlot) : null;
  const key = !isPlot ? target.dataset.decoKey || '' : '';
  if (isPlot && (!Number.isInteger(index) || !target.dataset.flowerKey)) return;
  if (!isPlot && (!Number.isInteger(slot) || !key)) return;
  const startPoint = stagePointFromEvent(event);
  const plotStartLeftPct = parseFloat(target.style.left);
  const plotStartTopPct = parseFloat(target.style.top);
  clearPressState();
  const state = {
    node: target,
    kind: isPlot ? 'plot' : 'deco',
    index,
    slot,
    key,
    zone,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    pointerStartLeftPct: startPoint ? startPoint.leftPct : 0,
    pointerStartTopPct: startPoint ? startPoint.topPct : 0,
    plotStartLeftPct: Number.isFinite(plotStartLeftPct) ? plotStartLeftPct : 0,
    plotStartTopPct: Number.isFinite(plotStartTopPct) ? plotStartTopPct : 0,
    dragging: false,
    nx: 0.5,
    ny: 0.5,
    timer: null,
  };
  state.timer = setTimeout(() => {
    if (pressState !== state) return;
    state.dragging = true;
    swipeStart = null;
    state.node.classList.add('dragging');
    try { state.node.setPointerCapture?.(state.pointerId); } catch (err) { /* 忽略 */ }
  }, 1000);
  pressState = state;
}

document.addEventListener('pointerdown', (event) => {
  beginLongPressDrag(event);
});

document.addEventListener('pointermove', (event) => {
  if (!pressState) return;
  if (pressState.pointerId !== undefined && event.pointerId !== undefined && event.pointerId !== pressState.pointerId) return;
  if (!pressState.dragging) {
    const dx = event.clientX - pressState.startX;
    const dy = event.clientY - pressState.startY;
    if (Math.hypot(dx, dy) > 10) clearPressState();
    return;
  }
  const point = stagePointFromEvent(event);
  if (!point) return;
  // 保持按下时手指与花盆的相对位置，避免花盆跳到手指中心
  const nextLeftPct = pressState.plotStartLeftPct + (point.leftPct - pressState.pointerStartLeftPct);
  const nextTopPct = pressState.plotStartTopPct + (point.topPct - pressState.pointerStartTopPct);
  const norm = lawnNormalizedFromPointClamped(pressState.zone, nextLeftPct, nextTopPct);
  pressState.nx = norm.nx;
  pressState.ny = norm.ny;
  const mapped = lawnPointPercent(pressState.zone, norm.nx, norm.ny);
  const depth = 0.92 + (1 - norm.ny) * 0.14;
  pressState.node.style.left = `${mapped.left.toFixed(2)}%`;
  pressState.node.style.top = `${mapped.top.toFixed(2)}%`;
  pressState.node.style.setProperty('--depth', depth.toFixed(3));
  pressState.node.style.zIndex = '20';
  event.preventDefault?.();
}, { passive: false });

document.addEventListener('touchmove', (event) => {
  if (pressState && pressState.dragging) event.preventDefault();
}, { passive: false });

function finishLongPressDrag(event) {
  if (!pressState) return;
  if (event && pressState.pointerId !== undefined && event.pointerId !== undefined && event.pointerId !== pressState.pointerId) return;
  const state = pressState;
  if (state.timer) clearTimeout(state.timer);
  pressState = null;
  if (!state.dragging) return;
  state.node.classList.remove('dragging');
  state.node.style.zIndex = '';
  suppressSceneClickUntil = Date.now() + 450;
  const { kind, index, slot, key, zone, nx, ny } = state;
  runAction(async () => {
    if (kind === 'plot') {
      if (mode === 'demo') demoActions.movePlot(index, nx, ny);
      else await apiAdapter.movePlot(index, nx, ny);
    } else if (mode === 'demo') {
      demoActions.placeDecoration(slot, key, zone, nx, ny);
    } else {
      await apiAdapter.placeDecoration(slot, key, zone, nx, ny);
    }
  }, '已调整位置');
}

document.addEventListener('pointerup', (event) => finishLongPressDrag(event));
document.addEventListener('pointercancel', (event) => finishLongPressDrag(event));

setInterval(tickTimers, 500);

(async function init() {
  window.BloomI18n?.applyStaticDom?.();
  window.BloomGuides?.applyDebugParams?.();
  await reload();
  // 序章完成补发：已登录且本地已标记看过且存在 pendingSync 时，异步补发服务端完成接口
  try { window.BloomOpeningSync?.retryPending?.().catch(() => {}); } catch (e) { /* 忽略 */ }
  render();
  window.BloomGuides?.init?.();
  if (!view) {
    // 首次自动连接失败时再静默重试一次
    setTimeout(async () => {
      if (view) return;
      await reload();
      render();
      if (view) toast('已自动连接后台');
    }, 3000);
  }
})();
