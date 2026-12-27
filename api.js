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
      const message = data?.message;
      const code = Array.isArray(message) ? message[0] : message;
      if (res.status === 401 && AUTH_PRESERVED_CODES.has(code)) {
        throw new Error(code);
      }
      if (res.status === 401) {
        throw new Error('登录已过期或未授权，请重新连接后端');
      }
      const text = Array.isArray(message)
        ? message.join('；')
        : message || `请求失败（${res.status}）`;
      throw new Error(text);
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
    return data;
  },

  async refreshSession() {
    const refreshToken = this.refreshToken || localStorage.getItem('bloomtopia-refresh-token');
    if (!refreshToken) throw new Error('INVALID_REFRESH_TOKEN');
    const data = await this.request('POST', '/auth/refresh', { refreshToken });
    this.applyAuth(data);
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
    return data;
  },

  async loginAccount(account, password) {
    const data = await this.request('POST', '/auth/login', {
      account,
      password,
    });
    this.applyAuth(data);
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
    ]);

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
        activeOrders: orders.activeOrders || [],
        history: history.orders || [],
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
  },

  async skipTutorial() {
    await this.request('POST', '/tutorial/skip', {});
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
