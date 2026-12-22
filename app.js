// 页面状态、事件与操作
let mode = localStorage.getItem('bloomtopia-mode') === 'api' ? 'api' : 'demo';
let demoState = mode === 'demo' ? loadDemoState() : null;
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
    throw new Error('运营后台需要 API 模式并连接后端');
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
  el.textContent = message;
  el.className = `toast${isError ? ' error' : ''}`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('hidden');
  }, 2600);
}

async function reload() {
  if (mode === 'demo') {
    if (!demoState) demoState = loadDemoState();
    ensureDemoOrders(demoState);
    saveDemoState(demoState);
    view = buildDemoView(demoState, { leaderboardType, leaderboardScope });
    apiError = null;
    return;
  }

  if (!apiAdapter.token) {
    view = null;
    apiError = '请先连接后端（游客登录）';
    return;
  }

  try {
    view = await apiAdapter.loadAll({ leaderboardType, leaderboardScope });
    apiError = null;
  } catch (err) {
    view = null;
    apiError = err.message || '加载失败';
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
      <h2 style="margin-bottom:8px">连接后端 API</h2>
      <p class="muted">当前处于 API 模式。填写后端地址并游客登录后即可测试真实接口；演示模式无需后端。</p>
      ${apiError ? `<p class="api-status">${esc(apiError)}</p>` : ''}
      <button class="primary-btn" data-action="open-api">配置并连接</button>
    </div>`;
    return;
  }

  const renderers = {
    garden: () => renderGarden(view, mode),
    tutorial: () => renderTutorial(view),
    codex: () => renderCodex(view),
    achievements: () => renderAchievements(view),
    progression: () => renderProgression(view),
    shop: () => renderShop(view),
    breeding: () => renderBreeding(view),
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
  if (activeTab === 'garden') tickTimers();
}

function render() {
  document.getElementById('wallet').innerHTML = renderWallet(view ? view.wallet : null);
  document.getElementById('btn-mode-demo').classList.toggle('active', mode === 'demo');
  document.getElementById('btn-mode-api').classList.toggle('active', mode === 'api');
  document.getElementById('btn-reset-demo').style.display = mode === 'demo' ? '' : 'none';
  const unreadCount = Number(view?.notifications?.unreadCount || 0);
  document.querySelectorAll('#tabs .tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === activeTab);
    if (btn.dataset.tab === 'notifications') {
      btn.textContent = unreadCount > 0 ? `通知 (${unreadCount})` : '通知';
    }
    if (btn.dataset.tab === 'tutorial') {
      const tutorial = view?.tutorial;
      const tutorialProgress = tutorial?.progress;
      if (tutorial?.status === 'COMPLETED') {
        btn.textContent = '引导 · 已完成';
      } else if (tutorial?.status === 'SKIPPED') {
        btn.textContent = '引导 · 已跳过';
      } else if (tutorialProgress) {
        btn.textContent = `引导 ${tutorialProgress.completed}/${tutorialProgress.total}`;
      } else {
        btn.textContent = '引导';
      }
    }
  });
  renderContent();
}

function tickTimers() {
  if (!view || activeTab !== 'garden') return;
  const now = currentNow();
  document.querySelectorAll('[data-job-finishes]').forEach((el) => {
    const finishes = Number(el.dataset.jobFinishes);
    const started = Number(el.dataset.jobStarted);
    const remaining = Math.max(0, finishes - now);
    const total = Math.max(1, finishes - started);
    const percent = Math.min(100, Math.max(0, ((now - started) / total) * 100));
    const countdown = el.querySelector('.countdown');
    const bar = el.querySelector('.progress-fill');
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
        el.classList.add('just-bloomed');
        const holder = el.querySelector('.plot-flower-holder, .plot-flower');
        if (holder && el.dataset.flowerKey) {
          holder.innerHTML = flowerSvg(el.dataset.flowerKey, {
            stage: 'bloom',
            rarity: el.dataset.flowerRarity || undefined,
          });
        }
        setTimeout(() => el.classList.remove('just-bloomed'), 1700);
      }
    }
  });
}

async function runAction(fn, successMessage) {
  if (busy) return;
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
  } catch (err) {
    toast(err.message || '操作失败', true);
    if (mode === 'demo') {
      view = buildDemoView(demoState);
      render();
    }
  } finally {
    busy = false;
  }
}

async function switchMode(nextMode) {
  if (mode === nextMode) return;
  mode = nextMode;
  localStorage.setItem('bloomtopia-mode', mode);
  if (mode === 'demo' && !demoState) {
    demoState = loadDemoState();
  }
  await reload();
  render();
  if (mode === 'api' && !view) openApiModal();
}

function openApiModal() {
  document.getElementById('api-base').value = apiAdapter.base;
  document.getElementById('api-device').value = apiAdapter.deviceId;
  document.getElementById('api-status').textContent = apiError || '';
  document.getElementById('api-modal').classList.remove('hidden');
}

function closeApiModal() {
  document.getElementById('api-modal').classList.add('hidden');
}

async function connectApi() {
  const base = document.getElementById('api-base').value.trim();
  const device = document.getElementById('api-device').value.trim();
  const status = document.getElementById('api-status');
  if (!base) {
    status.textContent = '请填写 API Base URL';
    return;
  }
  if (!device) {
    status.textContent = '请填写游客设备 ID';
    return;
  }

  apiAdapter.base = base;
  apiAdapter.deviceId = device;
  apiAdapter.token = null;
  sessionStorage.removeItem('bloomtopia-token');
  localStorage.setItem('bloomtopia-api-base', base);
  localStorage.setItem('bloomtopia-device-id', device);
  status.textContent = '正在连接...';

  try {
    await apiAdapter.login();
    await reload();
    if (!view) throw new Error(apiError || '连接失败');
    closeApiModal();
    render();
    toast('已连接后端');
  } catch (err) {
    status.textContent = err.message || '连接失败';
    toast(err.message || '连接失败', true);
  }
}

document.getElementById('tabs').addEventListener('click', (event) => {
  const btn = event.target.closest('[data-tab]');
  if (!btn) return;
  activeTab = btn.dataset.tab;
  render();
});

document.getElementById('btn-mode-demo').addEventListener('click', () => switchMode('demo'));
document.getElementById('btn-mode-api').addEventListener('click', () => switchMode('api'));
document.getElementById('btn-settings').addEventListener('click', openApiModal);
document.getElementById('btn-api-close').addEventListener('click', closeApiModal);
document.getElementById('btn-api-connect').addEventListener('click', connectApi);

document.getElementById('btn-refresh').addEventListener('click', async () => {
  await reload();
  render();
  if (mode === 'api' && !view) {
    toast(apiError || '请先连接后端', true);
  } else {
    toast('已刷新');
  }
});

document.getElementById('btn-reset-demo').addEventListener('click', () => {
  if (!window.confirm('确定重置演示数据吗？本地进度会清空。')) return;
  localStorage.removeItem(DEMO_KEY);
  demoState = createDemoState();
  saveDemoState(demoState);
  view = buildDemoView(demoState);
  render();
  toast('演示数据已重置');
});

document.getElementById('content').addEventListener('click', async (event) => {
  const btn = event.target.closest('[data-action]');
  if (!btn || busy) return;
  const action = btn.dataset.action;

  try {
    if (action === 'open-api') {
      openApiModal();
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
      window.selectedPlotIndex = index >= 0 ? index : null;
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
      window.selectedPlotIndex = null;
      playChime('bloom');
      await runAction(async () => {
        if (mode === 'demo') demoActions.plant(index, { flowerKey });
        else await apiAdapter.plant(index, { flowerKey });
      }, '播种成功');
      return;
    }

    if (action === 'harvest') {
      const index = Number(btn.dataset.plot);
      const holder = btn.closest('[data-flower-rarity]');
      const rarity = holder?.dataset.flowerRarity;
      window.selectedPlotIndex = null;
      playChime(rarity === 'LEGENDARY' ? 'legendary' : rarity === 'RARE' ? 'rare' : 'harvest');
      await runAction(async () => {
        if (mode === 'demo') demoActions.harvest(index);
        else await apiAdapter.harvest(index);
      }, '收获成功，奖励已入账');
      return;
    }

    if (action === 'fertilize') {
      const index = Number(btn.dataset.plot);
      const select = document.querySelector(`select[data-plot-fertilizer="${index}"]`);
      const itemKey = select ? select.value : '';
      if (!itemKey) throw new Error('请先购买肥料');
      await runAction(async () => {
        if (mode === 'demo') demoActions.fertilize(index, itemKey);
        else await apiAdapter.fertilize(index, itemKey);
      }, '施肥成功，生长时间已缩短');
      return;
    }

    if (action === 'buy') {
      const itemKey = btn.dataset.item;
      const input = document.querySelector(`input[data-buy-qty="${itemKey}"]`);
      const quantity = Math.max(1, Math.min(99, Number(input ? input.value : 1)));
      await runAction(async () => {
        if (mode === 'demo') demoActions.buy(itemKey, quantity);
        else await apiAdapter.buy(itemKey, quantity);
      }, '购买成功');
      return;
    }

    if (action === 'cross') {
      const a = document.getElementById('cross-a')?.value;
      const b = document.getElementById('cross-b')?.value;
      if (!a || !b) throw new Error('请先获得花朵库存并选择亲本');
      await runAction(async () => {
        if (mode === 'demo') demoActions.cross(a, b);
        else await apiAdapter.cross(a, b);
      }, '杂交成功，获得新种子');
      return;
    }

    if (action === 'plant-seed') {
      const seedId = btn.dataset.seed;
      const emptyPlot = (view?.garden?.plots || []).find((plot) => !plot.job);
      if (!emptyPlot) throw new Error('没有空地块，请先收获成熟的花');
      await runAction(async () => {
        if (mode === 'demo') demoActions.plant(emptyPlot.index, { seedId });
        else await apiAdapter.plant(emptyPlot.index, { seedId });
      }, '种子已播种');
      return;
    }

    if (action === 'complete-order') {
      const orderId = btn.dataset.order;
      await runAction(async () => {
        if (mode === 'demo') demoActions.completeOrder(orderId);
        else await apiAdapter.completeOrder(orderId);
      }, '订单完成，奖励已发放');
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
      }, mode === 'demo' ? '演示好友已添加' : '好友请求已发送');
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
      if (!decorationKey) throw new Error('请选择要摆放的装饰');
      await runAction(async () => {
        if (mode === 'demo') demoActions.placeDecoration(Number(slot), decorationKey);
        else await apiAdapter.placeDecoration(Number(slot), decorationKey);
      }, '装饰已摆放');
      return;
    }

    if (action === 'remove-decoration') {
      const slot = Number(btn.dataset.slot);
      await runAction(async () => {
        if (mode === 'demo') demoActions.removeDecoration(slot);
        else await apiAdapter.removeDecoration(slot);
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

setInterval(tickTimers, 500);

(async function init() {
  if (mode === 'demo' && !demoState) {
    demoState = loadDemoState();
  }
  await reload();
  render();
  if (mode === 'api' && !view) {
    openApiModal();
  }
})();
