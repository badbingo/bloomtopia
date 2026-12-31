// API 模式：只通过 HTTP 调用远程后端，不包含任何后端源码
const BLOOM_DEFAULT_API_BASE = 'https://bloom-api.bloomtopia.online/v1';
function resolveBloomLocalApiOverride() {
  try {
    const localPage = /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/i.test(window.location.hostname || '');
    if (!localPage) return '';
    const fromQuery = (new URLSearchParams(window.location.search).get('apiBase') || '').trim();
    if (fromQuery && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/v1\/?$/i.test(fromQuery)) {
      localStorage.setItem('bloomtopia-api-base', fromQuery);
      return fromQuery;
    }
  } catch (err) {
    /* 忽略 */
  }
  return '';
}
function resolveBloomApiBase() {
  const override = resolveBloomLocalApiOverride();
  if (override) return override;
  let saved = '';
  try {
    saved = (localStorage.getItem('bloomtopia-api-base') || '').trim();
  } catch (err) {
    saved = '';
  }
  if (!saved) return BLOOM_DEFAULT_API_BASE;
  // 线上站点兼容旧版本保存的本机/局域网联调地址，自动改用正式后台
  const localPage = /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/i.test(window.location.hostname || '');
  if (!localPage && /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?(\/|$)/i.test(saved)) {
    return BLOOM_DEFAULT_API_BASE;
  }
  return saved;
}

function readBloomJson(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}

const AUTH_PRESERVED_CODES = new Set([
  'INVALID_CREDENTIALS',
  'ACCOUNT_DISABLED',
  'USER_NOT_FOUND',
  'INVALID_REFRESH_TOKEN',
  'REFRESH_TOKEN_ALREADY_USED',
]);

// ---------- 轻量埋点（内存队列 + 批量上报 + 心跳，绝不阻塞或影响游戏逻辑） ----------
const BloomAnalytics = (() => {
  const MAX_QUEUE = 200;
  const BATCH_SIZE = 50; // 服务端单次上限 50 条
  const FLUSH_THRESHOLD = 10;
  const FLUSH_INTERVAL_MS = 5000;
  const HEARTBEAT_INTERVAL_MS = 60000;
  const SESSION_KEY = 'bloomtopia-analytics-session-id';
  let queue = [];
  let inFlight = null;
  let refreshInFlight = null;
  let fallbackSessionId = '';
  let retryAfterMs = 0;
  let lastFlushToken = null;
  let lastAuthRefreshAt = 0;

  function makeId() {
    try {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
      }
    } catch (err) { /* ignore */ }
    return `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function getSessionId() {
    try {
      let id = sessionStorage.getItem(SESSION_KEY);
      if (!id) {
        id = makeId();
        sessionStorage.setItem(SESSION_KEY, id);
      }
      return id;
    } catch (err) {
      if (!fallbackSessionId) fallbackSessionId = makeId();
      return fallbackSessionId;
    }
  }

  function statusOf(err) {
    if (!err) return 0;
    if (typeof err.status === 'number') return err.status;
    const m = String(err.message || '').match(/[（(](\d{3})[）)]/);
    return m ? Number(m[1]) : 0;
  }

  // 401 时不丢事件，单飞触发一次 refreshSession 换新 token；绝不因埋点调用 clearAuth 把玩家踢下线
  function tryRefreshAuthToken() {
    try {
      if (refreshInFlight || typeof apiAdapter === 'undefined') return;
      if (!apiAdapter.refreshToken || typeof apiAdapter.refreshSession !== 'function') return;
      if (Date.now() - lastAuthRefreshAt < 60000) return;
      lastAuthRefreshAt = Date.now();
      refreshInFlight = Promise.resolve()
        .then(() => apiAdapter.refreshSession())
        .then(() => {
          retryAfterMs = 0;
          if (queue.length) Promise.resolve().then(() => flush()).catch(() => {});
        })
        .catch(() => {})
        .then(() => { refreshInFlight = null; });
    } catch (err) {
      refreshInFlight = null;
    }
  }

  function requeueFront(batch, maxRetries) {
    const retryItems = batch
      .filter((ev) => (ev._retries || 0) < maxRetries)
      .map((ev) => Object.assign({}, ev, { _retries: (ev._retries || 0) + 1 }));
    if (!retryItems.length) return;
    // 合并到队首（保留原事件发生时间 ts），超出队列上限时优先淘汰最早的心跳保业务事件
    queue = retryItems.concat(queue);
    while (queue.length > MAX_QUEUE) {
      const hbIdx = queue.findIndex((ev) => ev.name === 'session_heartbeat');
      queue.splice(hbIdx >= 0 ? hbIdx : queue.length - 1, 1);
    }
  }

  function handleFlushError(err, batch) {
    try {
      const status = statusOf(err);
      if (status === 401) {
        requeueFront(batch, 12);
        retryAfterMs = Date.now() + 60000;
        tryRefreshAuthToken();
        return;
      }
      if (status === 429 || status === 408) {
        requeueFront(batch, 8);
        retryAfterMs = Date.now() + 30000;
        return;
      }
      if (status >= 400 && status < 500) {
        // 400 等报文格式错误重试无意义，丢弃避免死循环
        return;
      }
      // 网络异常或 5xx：退避后有限重试
      requeueFront(batch, 6);
      retryAfterMs = Date.now() + 10000;
    } catch (e) { /* ignore */ }
  }

  function flush() {
    try {
      if (inFlight) return inFlight;
      if (!queue.length) return Promise.resolve();
      if (typeof apiAdapter === 'undefined' || !apiAdapter.token) return Promise.resolve();
      if (apiAdapter.token !== lastFlushToken) {
        lastFlushToken = apiAdapter.token;
        retryAfterMs = 0;
      }
      if (Date.now() < retryAfterMs) return Promise.resolve();

      const batch = queue.splice(0, BATCH_SIZE);
      const sid = getSessionId();
      const body = {
        platform: 'web',
        events: batch.map((ev) => ({
          name: ev.name,
          props: ev.props && typeof ev.props === 'object' ? ev.props : {},
          ts: ev.ts,
          sessionId: sid,
          platform: 'web',
        })),
      };

      inFlight = Promise.resolve()
        .then(() => apiAdapter.request('POST', '/analytics/events', body))
        .catch((err) => {
          handleFlushError(err, batch);
        })
        .then(
          () => {
            inFlight = null;
            if (queue.length && Date.now() >= retryAfterMs) {
              Promise.resolve().then(() => flush()).catch(() => {});
            }
          },
          () => { inFlight = null; }
        );
      return inFlight;
    } catch (err) {
      inFlight = null;
      return Promise.resolve();
    }
  }

  function trackEvent(name, props) {
    try {
      if (typeof name !== 'string' || !name.trim()) return;
      queue.push({
        name: name.trim().slice(0, 64),
        props: props && typeof props === 'object' ? props : {},
        ts: Date.now(),
        _retries: 0,
      });
      if (queue.length > MAX_QUEUE) {
        const hbIdx = queue.findIndex((ev) => ev.name === 'session_heartbeat');
        queue.splice(hbIdx >= 0 ? hbIdx : 0, 1);
      }
      if (queue.length >= FLUSH_THRESHOLD) {
        Promise.resolve().then(() => flush()).catch(() => {});
      }
    } catch (err) { /* 埋点绝不影响业务 */ }
  }

  try {
    const timer = setInterval(() => {
      try { flush().catch(() => {}); } catch (e) { /* ignore */ }
    }, FLUSH_INTERVAL_MS);
    if (timer && typeof timer.unref === 'function') timer.unref();
  } catch (err) { /* ignore */ }

  try {
    const hbTimer = setInterval(() => {
      try {
        if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
        trackEvent('session_heartbeat', { visibility: 'visible' });
      } catch (e) { /* ignore */ }
    }, HEARTBEAT_INTERVAL_MS);
    if (hbTimer && typeof hbTimer.unref === 'function') hbTimer.unref();
  } catch (err) { /* ignore */ }

  try {
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('visibilitychange', () => {
        try {
          if (document.visibilityState === 'hidden') {
            flush().catch(() => {});
          } else if (document.visibilityState === 'visible') {
            trackEvent('session_heartbeat', { visibility: 'visible', reason: 'foreground' });
          }
        } catch (e) { /* ignore */ }
      });
    }
  } catch (err) { /* ignore */ }

  return {
    trackEvent,
    flush,
    getSessionId,
    _debugQueueLength: () => queue.length,
  };
})();
if (typeof window !== 'undefined') window.BloomAnalytics = BloomAnalytics;

function safeTrackEvent(name, props) {
  try {
    BloomAnalytics.trackEvent(name, props);
  } catch (err) { /* ignore */ }
}

let bloomAppOpenTracked = false;
function trackAppOpenOnce() {
  try {
    if (bloomAppOpenTracked || !apiAdapter.token) return;
    bloomAppOpenTracked = true;
    safeTrackEvent('app_open', { platform: 'web' });
  } catch (err) { /* ignore */ }
}

// ---------- 序章完成跨端同步（本地立即放行，服务端异步 + pendingSync 补发） ----------
const BloomOpeningSync = (() => {
  let inFlight = null;
  let lastTrackAt = 0;

  function isDemo() {
    try { return typeof mode !== 'undefined' && mode === 'demo'; } catch (e) { return false; }
  }

  function playerScope() {
    return isDemo() ? 'demo' : `api:${apiAdapter.deviceId || 'guest'}`;
  }

  function guideStoryKey() {
    return `bloomtopia-garden-story-v2:${playerScope()}`;
  }

  function mirrorKey() {
    const uid = (apiAdapter.user && (apiAdapter.user.id || apiAdapter.user.playerId)) || apiAdapter.deviceId || 'guest';
    return `bloom.story.${uid}`;
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
  }

  function isLocalSeen(st) {
    if (!st) return false;
    return !!(st.seen === true || st.epilogueSeen === true || st.phase === 'completed' || st.phase === 'skipped');
  }

  function writePendingFlag(pending) {
    const mKey = mirrorKey();
    const mirror = readJson(mKey, {}) || {};
    mirror.pendingSync = !!pending;
    writeJson(mKey, mirror);
    const gKey = guideStoryKey();
    const gs = readJson(gKey, null);
    if (gs && typeof gs === 'object') {
      gs.pendingSync = !!pending;
      writeJson(gKey, gs);
    }
  }

  function sendToServer() {
    if (inFlight) return inFlight;
    if (!apiAdapter.token || isDemo()) return Promise.resolve(false);
    const req = Promise.resolve()
      .then(() => apiAdapter.completeOpening())
      .then(
        () => { writePendingFlag(false); return true; },
        () => { writePendingFlag(true); return false; }
      );
    inFlight = req.then(
      (v) => { inFlight = null; return v; },
      () => { inFlight = null; return false; }
    );
    return inFlight;
  }

  // 非 isReplay 的真实完成/跳过分支调用：立即写本地标记，后台异步上报服务端与埋点
  // keepLocalPhase: true 时保留本地新手引导 phase（例如序章看完进入种花引导的 'plant'），不改成 completed/skipped
  function complete(opts) {
    opts = opts || {};
    if (opts.isReplay) return Promise.resolve(false);
    const keepLocalPhase = opts.keepLocalPhase === true;
    const finalCompleted = opts.skipped || opts.skippedBeforePlant ? false : opts.completed !== false;

    try {
      const gKey = guideStoryKey();
      const st = readJson(gKey, null) || { plotIndex: null, watered: false, fertilized: false, epilogueSeen: false };
      if (opts.plotIndex !== undefined && opts.plotIndex !== null) st.plotIndex = Number(opts.plotIndex);
      if (keepLocalPhase) {
        if (opts.phase) st.phase = opts.phase;
        else if (!st.phase || st.phase === 'intro' || st.phase === 'completed' || st.phase === 'skipped') st.phase = 'plant';
        st.epilogueSeen = opts.epilogueSeen !== undefined ? !!opts.epilogueSeen : !opts.skipped && !opts.skippedBeforePlant;
      } else {
        st.phase = finalCompleted ? 'completed' : 'skipped';
        st.epilogueSeen = true;
      }
      st.pendingSync = true;
      writeJson(gKey, st);
      writeJson(mirrorKey(), { seen: true, completed: finalCompleted, phase: keepLocalPhase ? st.phase : (finalCompleted ? 'completed' : 'skipped'), pendingSync: true, ts: Date.now() });

      const now = Date.now();
      if (now - lastTrackAt > 1000) {
        lastTrackAt = now;
        safeTrackEvent('opening_complete', { completed: finalCompleted });
      }
    } catch (e) { /* ignore */ }

    try {
      if (isDemo()) {
        writePendingFlag(false);
        return Promise.resolve(false);
      }
      return sendToServer().catch(() => false);
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  // 初始化且已登录后调用：有 pendingSync 且本地已标记看过时补发
  function retryPending() {
    try {
      if (!apiAdapter.token || isDemo()) return Promise.resolve(false);
      const gs = readJson(guideStoryKey(), null);
      const mirror = readJson(mirrorKey(), null);
      const hasPending = !!((gs && gs.pendingSync) || (mirror && mirror.pendingSync));
      const localSeen = isLocalSeen(gs) || isLocalSeen(mirror);
      if (!hasPending || !localSeen) return Promise.resolve(false);
      return sendToServer().catch(() => false);
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  // 服务端已完成序章（例如 iOS 已看过）且本地未开始/未种植时，避免跨端重播
  function applyServerSeen(openingStatus) {
    try {
      if (!openingStatus || openingStatus.openingSeen !== true || isDemo()) return;
      const gKey = guideStoryKey();
      const st = readJson(gKey, null);
      if (st && st.pendingSync) return;
      if (isLocalSeen(st)) return;
      if (st && ['plant', 'care', 'waiting', 'harvest'].indexOf(st.phase) !== -1) return;
      writeJson(gKey, Object.assign({}, st || {}, { phase: 'skipped', plotIndex: null, epilogueSeen: true }));
      writeJson(mirrorKey(), { seen: true, completed: false, phase: 'skipped', pendingSync: false, ts: Date.now() });
    } catch (e) { /* ignore */ }
  }

  return { complete, retryPending, applyServerSeen };
})();
if (typeof window !== 'undefined') window.BloomOpeningSync = BloomOpeningSync;

const apiAdapter = {
  base: resolveBloomApiBase(),
  token: sessionStorage.getItem('bloomtopia-token') || null,
  refreshToken: localStorage.getItem('bloomtopia-refresh-token') || null,
  user: readBloomJson('bloomtopia-user', null),
  deviceId: (() => {
    let saved = '';
    try {
      saved = localStorage.getItem('bloomtopia-device-id') || '';
      if (!saved) {
        saved = `web-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem('bloomtopia-device-id', saved);
      }
    } catch (err) {
      saved = `web-${Math.random().toString(36).slice(2, 10)}`;
    }
    return saved;
  })(),
  serverOffset: 0,
  adminToken: localStorage.getItem('bloomtopia-admin-token') || '',

  async adminRequest(method, path, body) {
    const url = this.base.replace(/\/+$/, '') + path;
    let res;
    try {
      res = await fetch(url, {
        method,
        headers: {
          ...(body ? { 'content-type': 'application/json' } : {}),
          'x-admin-token': this.adminToken || '',
          'x-lang': window.BloomI18n ? window.BloomI18n.getLang() : 'zh',
        },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (err) {
      throw new Error('无法连接后端，请确认 API 地址可访问');
    }
    let data = null;
    try {
      data = await res.json();
    } catch (err) {
      data = null;
    }
    if (!res.ok) {
      if (res.status === 401) {
        throw new Error('运营令牌无效或未授权');
      }
      const message = data?.message;
      const text = Array.isArray(message)
        ? message.join('；')
        : message || `请求失败（${res.status}）`;
      throw new Error(text);
    }
    return data;
  },

  async request(method, path, body) {
    const url = this.base.replace(/\/+$/, '') + path;
    let res;
    try {
      res = await fetch(url, {
        method,
        headers: {
          ...(body ? { 'content-type': 'application/json' } : {}),
          ...(this.token ? { authorization: `Bearer ${this.token}` } : {}),
          'x-lang': window.BloomI18n ? window.BloomI18n.getLang() : 'zh',
          'x-client-platform': 'web',
        },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (err) {
      const netErr = new Error('无法连接后端，请确认 API 地址可访问');
      netErr.isNetworkError = true;
      throw netErr;
    }

    let data = null;
    try {
      data = await res.json();
    } catch (err) {
      data = null;
    }

    if (!res.ok) {
      const rawMsg = data?.message;
      const code =
        rawMsg && typeof rawMsg === 'object' && !Array.isArray(rawMsg)
          ? rawMsg.code || data?.code
          : data?.code || (typeof rawMsg === 'string' && /^[A-Z0-9_]+$/.test(rawMsg) ? rawMsg : undefined);
      if (res.status === 401 && code === 'LOGGED_IN_ELSEWHERE') {
        // 同一账号在 App 端登录后，本网页端会话已被顶下线
        const kickedText = (typeof t === 'function')
          ? t('你的账号已在 App 端登录，当前网页端已退出，请重新登录')
          : '你的账号已在 App 端登录，当前网页端已退出，请重新登录';
        const kickedErr = Object.assign(new Error(kickedText), { status: 401, code, kicked: true });
        if (window.BloomSessionKick && typeof window.BloomSessionKick.onKicked === 'function') {
          try { window.BloomSessionKick.onKicked(kickedErr); } catch (err) {}
        }
        throw kickedErr;
      }
      if (res.status === 401 && AUTH_PRESERVED_CODES.has(code)) {
        throw Object.assign(new Error(code), { status: res.status, code });
      }
      if (res.status === 401) {
        throw Object.assign(new Error('登录已过期或未授权，请重新连接后端'), { status: res.status, code: code || 'UNAUTHORIZED' });
      }
      const text = Array.isArray(rawMsg)
        ? rawMsg.join('；')
        : typeof rawMsg === 'string' && rawMsg
          ? rawMsg
          : (rawMsg && typeof rawMsg.message === 'string' && rawMsg.message) || code || `请求失败（${res.status}）`;
      const friendlyText = (window.BT && BT.friendlyError) ? BT.friendlyError({ message: text, code, status: res.status }) : text;
      throw Object.assign(new Error(friendlyText || text), { status: res.status, code, rawMessage: text });
    }

    if (data?.serverTime) {
      this.serverOffset = new Date(data.serverTime).getTime() - Date.now();
    }
    return data;
  },

  applyAuth(data = {}) {
    if (data.accessToken) {
      this.token = data.accessToken;
      sessionStorage.setItem('bloomtopia-token', this.token);
    }
    if (data.refreshToken) {
      this.refreshToken = data.refreshToken;
      localStorage.setItem('bloomtopia-refresh-token', this.refreshToken);
    }
    if (data.user) {
      this.user = data.user;
      localStorage.setItem('bloomtopia-user', JSON.stringify(this.user));
    }
  },

  clearAuth() {
    this.token = null;
    this.refreshToken = null;
    this.user = null;
    sessionStorage.removeItem('bloomtopia-token');
    localStorage.removeItem('bloomtopia-refresh-token');
    localStorage.removeItem('bloomtopia-user');
  },

  async login() {
    const data = await this.request('POST', '/auth/guest', {
      deviceId: this.deviceId,
      language: 'zh',
    });
    this.applyAuth(data);
    if (data && data.isNew === true) safeTrackEvent('register', { method: 'guest' });
    trackAppOpenOnce();
    return data;
  },

  async refreshSession() {
    const refreshToken = this.refreshToken || localStorage.getItem('bloomtopia-refresh-token');
    if (!refreshToken) throw new Error('INVALID_REFRESH_TOKEN');
    const data = await this.request('POST', '/auth/refresh', { refreshToken });
    this.applyAuth(data);
    trackAppOpenOnce();
    return data;
  },

  async sendEmailCode(email, purpose = 'REGISTER') {
    return this.request('POST', '/auth/email/send-code', {
      email,
      purpose,
      language: window.BloomI18n ? window.BloomI18n.getLang() : 'zh',
    });
  },

  async register(input) {
    const data = await this.request('POST', '/auth/register', {
      username: input.username,
      email: input.email,
      password: input.password,
      code: input.code,
      language: window.BloomI18n ? window.BloomI18n.getLang() : 'zh',
    });
    this.applyAuth(data);
    safeTrackEvent('register', { method: 'register' });
    trackAppOpenOnce();
    return data;
  },

  async loginAccount(account, password) {
    const data = await this.request('POST', '/auth/login', {
      account,
      password,
    });
    this.applyAuth(data);
    try { localStorage.setItem('bloomtopia-last-account', account); } catch (err) {}
    trackAppOpenOnce();
    return data;
  },

  async resetPassword(email, code, password) {
    return this.request('POST', '/auth/password/reset', {
      email,
      code,
      password,
    });
  },

  async bindAccount(input) {
    const data = await this.request('POST', '/auth/bind', {
      username: input.username,
      email: input.email,
      password: input.password,
      code: input.code,
      language: window.BloomI18n ? window.BloomI18n.getLang() : 'zh',
    });
    this.applyAuth(data);
    return data;
  },

  async logoutAccount() {
    const refreshToken = this.refreshToken;
    try {
      if (refreshToken) {
        await this.request('POST', '/auth/logout', { refreshToken });
      }
    } catch (err) {
      // 退出登录时即使服务端令牌已失效也继续清理本地会话
    }
    this.clearAuth();
    bloomAppOpenTracked = false;
    this.deviceId = `web-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('bloomtopia-device-id', this.deviceId);
  },

  async loadAll(options = {}) {
    if (!this.token) {
      throw new Error('请先连接后端（游客登录）');
    }
    const lbType = options.leaderboardType || 'level';
    const lbScope = options.leaderboardScope || 'global';

    const [
      meRes,
      walletRes,
      garden,
      codex,
      achievements,
      progression,
      social,
      leaderboard,
      eventsData,
      notifications,
      pushTokens,
      tutorial,
      shop,
      inventory,
      breeding,
      orders,
      history,
      ledger,
      summary,
      flowerRules,
      flowerInventory,
      flowerMarket,
      giftReceived,
      giftSent,
      announcements,
      openingStatus,
    ] = await Promise.all([
      this.request('GET', '/auth/me').catch(() => null),
      this.request('GET', '/economy/wallet'),
      this.request('GET', '/garden'),
      this.request('GET', '/codex'),
      this.request('GET', '/achievements'),
      this.request('GET', '/progression'),
      this.request('GET', '/social/friends'),
      this.request(
        'GET',
        `/leaderboard?type=${encodeURIComponent(lbType)}&scope=${encodeURIComponent(lbScope)}`,
      ),
      this.request('GET', '/events'),
      this.request('GET', '/notifications?limit=50'),
      this.request('GET', '/notifications/push-tokens'),
      this.request('GET', '/tutorial'),
      this.request('GET', '/economy/shop'),
      this.request('GET', '/economy/inventory'),
      this.request('GET', '/breeding'),
      this.request('GET', '/orders'),
      this.request('GET', '/orders/history?limit=20'),
      this.request('GET', '/economy/ledger?limit=50'),
      this.request('GET', '/economy/ledger/summary'),
      this.request('GET', '/flowers/rules').catch(() => null),
      this.request('GET', '/flowers/inventory').catch(() => null),
      this.request('GET', '/flowers/market').catch(() => null),
      this.request('GET', '/flowers/gifts?box=received').catch(() => null),
      this.request('GET', '/flowers/gifts?box=sent').catch(() => null),
      this.request('GET', '/flowers/announcements').catch(() => null),
      this.request('GET', '/story/opening').catch(() => null),
    ]);
    try {
      BloomOpeningSync.applyServerSeen(openingStatus);
      trackAppOpenOnce();
      setTimeout(() => {
        BloomOpeningSync.retryPending().catch(() => {});
      }, 0);
    } catch (err) { /* ignore */ }

    const w = walletRes.wallet;
    const [visitors, myMessages] = await Promise.all([
      this.request('GET', '/social/visitors?limit=20'),
      this.request(
        'GET',
        `/social/friends/${encodeURIComponent(social.profile.playerId)}/messages?limit=20`,
      ),
    ]);
    const meUser = meRes?.user || this.user || null;
    if (meUser) {
      this.user = meUser;
      localStorage.setItem('bloomtopia-user', JSON.stringify(meUser));
    }
    const account = {
      kind: meUser?.kind || 'GUEST',
      isGuest: (meUser?.kind || 'GUEST') === 'GUEST',
      userId: meUser?.id || null,
      username: meUser?.username || null,
      email: meUser?.email || null,
      emailVerified: Boolean(meUser?.emailVerified),
      nickname: social.profile?.nickname || meUser?.username || '花匠',
      playerId: social.profile?.playerId || null,
      friendCode: social.profile?.friendCode || null,
    };
    return {
      account,
      serverTime: new Date().toISOString(),
      wallet: {
        coins: Number(w.coins),
        dew: w.dew,
        petals: Number(w.petals),
        stardust: w.stardust,
      },
      garden: {
        plots: garden.plots,
        flowers: garden.flowers,
        decorations: garden.decorations || [],
        decorationSlots: garden.decorationSlots ?? 3,
        world: garden.world || null,
        weather: garden.weather || null,
      },
      codex,
      achievements,
      progression,
      social: {
        ...social,
        visitors,
        myMessages,
      },
      leaderboard,
      events: eventsData,
      notifications,
      pushTokens,
      tutorial,
      shop,
      inventory,
      breeding,
      orders: {
        ...(orders && typeof orders === 'object' && !Array.isArray(orders) ? orders : {}),
        activeOrders: Array.isArray(orders) ? orders : (orders?.activeOrders || []),
        history: history?.orders || [],
      },
      ledger: {
        entries: ledger.entries || [],
        summary,
      },
      flowers: {
        rules: flowerRules,
        inventory: flowerInventory,
        market: flowerMarket,
        gifts: {
          received: giftReceived,
          sent: giftSent,
        },
        announcements: announcements?.announcements || [],
      },
    };
  },

  async plant(index, input) {
    await this.request('POST', `/garden/plots/${index}/plant`, input);
  },

  async movePlot(index, posX, posY) {
    return this.request('PATCH', `/garden/plots/${index}/position`, { posX, posY });
  },

  async harvest(index) {
    return this.request('POST', `/garden/plots/${index}/harvest`);
  },

  async water(index) {
    await this.request('POST', `/garden/plots/${encodeURIComponent(index)}/water`, {});
  },

  async buy(itemKey, quantity) {
    await this.request(
      'POST',
      `/economy/shop/${encodeURIComponent(itemKey)}/buy`,
      { quantity },
    );
  },

  async fertilize(index, itemKey) {
    await this.request(
      'POST',
      `/garden/plots/${encodeURIComponent(index)}/fertilize`,
      { itemKey },
    );
  },

  async cross(parentAKey, parentBKey, options = {}) {
    const body = { parentAKey, parentBKey };
    if (options.parentCKey) body.parentCKey = options.parentCKey;
    if (options.parentASpecimenId) body.parentASpecimenId = options.parentASpecimenId;
    if (options.parentBSpecimenId) body.parentBSpecimenId = options.parentBSpecimenId;
    if (options.parentCSpecimenId) body.parentCSpecimenId = options.parentCSpecimenId;
    if (Array.isArray(options.items) && options.items.length) body.items = options.items;
    return this.request('POST', '/breeding/cross', body);
  },

  async claimBreedingJob(id) {
    return this.request('POST', `/breeding/jobs/${encodeURIComponent(id)}/claim`, {});
  },

  async speedUpBreedingJob(id) {
    return this.request('POST', `/breeding/jobs/${encodeURIComponent(id)}/speedup`, {});
  },

  async sellFlower(flowerKey, grade, quantity) {
    return this.request('POST', '/flowers/sell', { flowerKey, grade, quantity });
  },

  async decomposeFlower(flowerKey, grade, quantity) {
    return this.request('POST', '/flowers/decompose', { flowerKey, grade, quantity });
  },

  async sellBatch(items) {
    return this.request('POST', '/flowers/sell-batch', { items });
  },

  async createListing(input) {
    return this.request('POST', '/flowers/market/listings', input);
  },

  async buyListing(id) {
    return this.request('POST', `/flowers/market/listings/${encodeURIComponent(id)}/buy`, {});
  },

  async cancelListing(id) {
    return this.request('POST', `/flowers/market/listings/${encodeURIComponent(id)}/cancel`, {});
  },

  async createAuction(input) {
    return this.request('POST', '/flowers/auctions', input);
  },

  async bidAuction(id, amount) {
    return this.request('POST', `/flowers/auctions/${encodeURIComponent(id)}/bid`, { amount });
  },

  async cancelAuction(id) {
    return this.request('POST', `/flowers/auctions/${encodeURIComponent(id)}/cancel`, {});
  },

  async sendGift(input) {
    return this.request('POST', '/flowers/gifts', input);
  },

  async claimGift(id) {
    return this.request('POST', `/flowers/gifts/${encodeURIComponent(id)}/claim`, {});
  },

  async loadGifts(box) {
    return this.request('GET', `/flowers/gifts?box=${encodeURIComponent(box)}`);
  },

  async completeOrder(id) {
    await this.request(
      'POST',
      `/orders/${encodeURIComponent(id)}/complete`,
      {},
    );
  },

  async getOrders() {
    return this.request('GET', '/orders');
  },

  async abandonOrder(id) {
    return this.request(
      'POST',
      `/orders/${encodeURIComponent(id)}/abandon`,
      {},
    );
  },

  async getOpening() {
    return this.request('GET', '/story/opening');
  },

  async completeOpening() {
    return this.request('POST', '/story/opening/complete', {});
  },

  async claimAchievement(key) {
    await this.request(
      'POST',
      `/achievements/${encodeURIComponent(key)}/claim`,
      {},
    );
  },

  async claimQuest(key) {
    await this.request(
      'POST',
      `/progression/quests/${encodeURIComponent(key)}/claim`,
      {},
    );
  },

  async sendFriendRequest(friendCode) {
    await this.request('POST', '/social/friends/requests', { friendCode });
  },

  async acceptFriendRequest(id) {
    await this.request(
      'POST',
      `/social/friends/requests/${encodeURIComponent(id)}/accept`,
      {},
    );
  },

  async rejectFriendRequest(id) {
    await this.request(
      'POST',
      `/social/friends/requests/${encodeURIComponent(id)}/reject`,
      {},
    );
  },

  async removeFriend(playerId) {
    await this.request(
      'DELETE',
      `/social/friends/${encodeURIComponent(playerId)}`,
    );
  },

  async waterFriend(playerId) {
    await this.request(
      'POST',
      `/social/friends/${encodeURIComponent(playerId)}/water`,
      {},
    );
  },

  async likeFriend(playerId) {
    await this.request(
      'POST',
      `/social/friends/${encodeURIComponent(playerId)}/like`,
      {},
    );
  },

  async placeDecoration(slot, decorationKey, zone = 'main', posX = null, posY = null) {
    const body = { decorationKey, zone };
    if (Number.isFinite(Number(posX)) && Number.isFinite(Number(posY)) && posX !== null && posY !== null) {
      body.posX = clamp01(posX);
      body.posY = clamp01(posY);
    }
    await this.request(
      'POST',
      `/garden/decorations/${encodeURIComponent(slot)}`,
      body,
    );
  },

  async removeDecoration(slot, zone = 'main') {
    await this.request(
      'DELETE',
      `/garden/decorations/${encodeURIComponent(slot)}?zone=${encodeURIComponent(zone)}`,
    );
  },

  async getGardenMessages(playerId) {
    return this.request(
      'GET',
      `/social/friends/${encodeURIComponent(playerId)}/messages?limit=20`,
    );
  },

  async sendGardenMessage(playerId, content) {
    await this.request(
      'POST',
      `/social/friends/${encodeURIComponent(playerId)}/messages`,
      { content },
    );
  },

  async deleteGardenMessage(messageId) {
    await this.request(
      'DELETE',
      `/social/messages/${encodeURIComponent(messageId)}`,
    );
  },

  async claimEventMilestone(eventKey, milestoneKey) {
    await this.request(
      'POST',
      `/events/${encodeURIComponent(eventKey)}/milestones/${encodeURIComponent(milestoneKey)}/claim`,
      {},
    );
  },

  async completeTutorialStep(key) {
    await this.request(
      'POST',
      `/tutorial/steps/${encodeURIComponent(key)}/complete`,
      {},
    );
    safeTrackEvent('tutorial_step', { stepKey: String(key || '') });
  },

  async skipTutorial() {
    await this.request('POST', '/tutorial/skip', {});
    safeTrackEvent('tutorial_skip', {});
  },

  async startTutorial() {
    await this.request('POST', '/tutorial/start', {});
  },

  async markNotificationRead(id) {
    await this.request(
      'POST',
      `/notifications/${encodeURIComponent(id)}/read`,
      {},
    );
  },

  async markAllNotificationsRead() {
    await this.request('POST', '/notifications/read-all', {});
  },

  async deleteNotification(id) {
    await this.request(
      'DELETE',
      `/notifications/${encodeURIComponent(id)}`,
    );
  },

  async registerPushToken(platform) {
    const token = `bloomtopia-${String(platform || 'WEB').toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const result = await this.request('POST', '/notifications/push-tokens', {
      token,
      platform,
    });
    try {
      const map = JSON.parse(localStorage.getItem('bloomtopia-push-token-map') || '{}');
      map[result.device.id] = token;
      localStorage.setItem('bloomtopia-push-token-map', JSON.stringify(map));
    } catch {}
    return result;
  },

  async unregisterPushToken(deviceId) {
    let map = {};
    try {
      map = JSON.parse(localStorage.getItem('bloomtopia-push-token-map') || '{}');
    } catch {}
    const token = map[deviceId];
    if (!token) {
      throw new Error('该设备令牌不在当前浏览器记录中，无法注销');
    }
    await this.request(
      'DELETE',
      `/notifications/push-tokens/${encodeURIComponent(token)}`,
    );
    delete map[deviceId];
    localStorage.setItem('bloomtopia-push-token-map', JSON.stringify(map));
  },
};

if (typeof window !== 'undefined') window.apiAdapter = apiAdapter;
