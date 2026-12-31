/* 花牌叠叠消（Web）— 由小游戏大厅通过 window.BTMiniGames.register('stack', def) 挂载 */
(function () {
  'use strict';

  var TRAY_SIZE = 5;
  var MAX_LAYERS = 5;
  var MAX_TRIPLES = 18;
  var TYPE_COUNT = 12;
  var DEFAULT_TYPE_NAMES = ['樱', '玫', '兰', '葵', '莲', '铃', '梅', '菊', '郁', '绣', '栀', '丹'];

  var LAYER_SLOTS = [
    [
      [4, 4],
      [2, 4], [6, 4], [4, 2], [4, 6],
      [2, 2], [6, 2], [2, 6], [6, 6],
      [0, 4], [8, 4], [4, 0], [4, 8],
      [0, 2], [8, 2], [0, 6], [8, 6], [2, 0], [6, 0], [2, 8], [6, 8],
      [0, 0], [8, 0], [0, 8], [8, 8],
    ],
    [
      [3, 3], [5, 3], [3, 5], [5, 5],
      [3, 1], [5, 1], [1, 3], [7, 3], [1, 5], [7, 5], [3, 7], [5, 7],
      [1, 1], [7, 1], [1, 7], [7, 7],
    ],
    [
      [4, 4],
      [2, 4], [6, 4], [4, 2], [4, 6],
      [2, 2], [6, 2], [2, 6], [6, 6],
    ],
    [
      [3, 3], [5, 3], [3, 5], [5, 5],
    ],
    [
      [4, 4],
    ],
  ];

  var TYPE_VISUALS = [
    { icon: '🌸', glow: 'rgba(244,114,166,0.55)', border: '#e56b9d', deep: '#c94b7d', soft: 'rgba(244,114,166,0.18)', shortEn: 'Sakura' },
    { icon: '🌹', glow: 'rgba(239,83,80,0.5)', border: '#e04f4f', deep: '#b52836', soft: 'rgba(239,83,80,0.18)', shortEn: 'Rose' },
    { icon: '🪻', glow: 'rgba(139,92,246,0.52)', border: '#8b5cf6', deep: '#6335c4', soft: 'rgba(139,92,246,0.18)', shortEn: 'Orchid' },
    { icon: '🌻', glow: 'rgba(251,191,36,0.55)', border: '#eab308', deep: '#b57d0a', soft: 'rgba(251,191,36,0.2)', shortEn: 'Sun' },
    { icon: '🪷', glow: 'rgba(45,212,191,0.52)', border: '#14b8a6', deep: '#0f766e', soft: 'rgba(45,212,191,0.18)', shortEn: 'Lotus' },
    { icon: '🎐', glow: 'rgba(59,130,246,0.52)', border: '#3b82f6', deep: '#1d4ed8', soft: 'rgba(59,130,246,0.18)', shortEn: 'Bell' },
    { icon: '🌺', glow: 'rgba(236,72,153,0.52)', border: '#ec4899', deep: '#be185d', soft: 'rgba(236,72,153,0.18)', shortEn: 'Plum' },
    { icon: '🌼', glow: 'rgba(132,204,22,0.5)', border: '#84cc16', deep: '#4d7c0f', soft: 'rgba(132,204,22,0.18)', shortEn: 'Daisy' },
    { icon: '🌷', glow: 'rgba(251,146,60,0.52)', border: '#fb923c', deep: '#c2410c', soft: 'rgba(251,146,60,0.2)', shortEn: 'Tulip' },
    { icon: '💐', glow: 'rgba(56,189,248,0.52)', border: '#38bdf8', deep: '#0369a1', soft: 'rgba(56,189,248,0.16)', shortEn: 'Hydra' },
    { icon: '💮', glow: 'rgba(163,230,53,0.48)', border: '#a3e635', deep: '#4d7c0f', soft: 'rgba(163,230,53,0.18)', shortEn: 'Lily' },
    { icon: '🏵️', glow: 'rgba(220,38,38,0.52)', border: '#dc2626', deep: '#991b1b', soft: 'rgba(220,38,38,0.2)', shortEn: 'Peony' },
  ];

  var SEED_NAMES = {
    stardust_pea: '星尘豌豆',
    moonbell: '月铃花',
    ember_lily: '余烬百合',
    opal_rose: '月华欧泊玫瑰',
    sunlace: '金阳蕾丝',
    frostbell: '霜铃花',
    honey_clover: '蜜语三叶草',
    dew_tulip: '露珠郁金香',
    coral_anemone: '珊瑚海葵',
    mist_orchid: '雾兰',
    honey_sunflower: '蜜阳向日葵',
  };

  var LOCAL_EN = {
    '花牌叠叠消': 'Flower Stack',
    '叠层花牌 · 三张同款消除': 'Layered flower tiles · Match 3 to clear',
    '轻点亮色花牌入槽 · 三张同款消除': 'Tap uncovered tiles · Match 3 to clear',
    '5 格卡槽': '5-slot tray',
    '玩法说明': 'How to Play',
    '正在加载关卡…': 'Loading levels…',
    '重新加载': 'Reload',
    '花牌叠叠消暂未开放': 'Flower Stack is currently unavailable',
    '园丁正在整理花牌，请稍后再来': 'The gardener is tidying up the tiles. Please check back soon.',
    '已通关': 'Cleared',
    '今日奖励': 'Daily rewards',
    '重复通关按 {0}% 发放金币奖励 · 每日前 {1} 次重复通关有奖': 'Repeat clears grant {0}% coins · First {1} rewarded repeats each day',
    '{0} 层 · {1} 张': '{0} layers · {1} tiles',
    '首通加奖': 'First-clear bonus',
    '最佳 {0}': 'Best {0}',
    '开始': 'Play',
    '通关前一关即可解锁': 'Clear the previous level to unlock',
    '未解锁': 'Locked',
    '第 {0} 关': 'Level {0}',
    '剩余 {0}/{1}': '{0}/{1} left',
    '得分': 'Score',
    '峰值 {0}': 'Peak {0}',
    '卡槽峰值 ≤{0} 张得 3 星 · ≤{1} 张得 2 星': '3★ for peak tray ≤{0} · 2★ for ≤{1}',
    '{0} 张': '{0} tiles',
    '卡槽 {0}/{1}': 'Tray {0}/{1}',
    '只剩 1 格！小心塞满': 'Only 1 slot left! Careful',
    '点击亮色花牌': 'Tap bright tiles',
    '凑三张自动消除': 'Match 3 to clear',
    '重开本局': 'Restart',
    '返回选关': 'Levels',
    '结束并结算': 'Finish & Settle',
    '这张牌被上层压住啦，先移开上层的牌': 'This tile is covered by tiles above it',
    '卡槽已满，无法再放入花牌': 'The tray is full',
    '正在结算花园奖励…': 'Settling rewards…',
    '提前结束本局？': 'End this round early?',
    '当前已清除 {0}/{1} 张花牌，得分 {2}。主动结束将按当前进度结算，未清空全部花牌将判为未通关。': 'You have cleared {0}/{1} tiles for {2} points. Settling now records this progress, but you will not clear the level unless all tiles are gone.',
    '确认结算': 'Settle Now',
    '继续游戏': 'Keep Playing',
    '结算未完成': 'Settlement failed',
    '重试结算': 'Retry Settlement',
    '重试': 'Retry',
    '花牌清空！': 'All Tiles Cleared!',
    '卡槽塞满了': 'Tray Full',
    '本局已结算': 'Round Settled',
    '本局分数': 'Score',
    '消除组数': 'Triples',
    '卡槽峰值': 'Peak tray',
    '已清除 {0}/{1} 张花牌，卡槽满了且没凑成三张': 'Cleared {0}/{1} tiles. The tray filled up without a triple.',
    '本局未通关，已按当前消除进度结算。': 'Level not cleared. Settled based on your current progress.',
    '花园奖励': 'Garden Rewards',
    '今日奖励次数已用完，明天再来领取奖励吧': 'Daily reward limit reached. Come back tomorrow for more rewards!',
    '本局没有额外奖励': 'No extra rewards for this round',
    '下一关': 'Next Level',
    '再玩一次': 'Play Again',
    '再试一次': 'Try Again',
    '点击花牌入槽，三张同款消除': 'Tap tiles into the tray and match 3 of a kind',
    '只点亮着的上层花牌': 'Tap lit, uncovered tiles',
    '被上层压住的花牌会变暗，先移开上面的牌才能点击': 'Tiles covered from above are dimmed. Clear the tiles on top first.',
    '凑满三张自动消除': 'Match 3 to auto-clear',
    '点击的花牌飞入底部 {0} 个卡槽，同款凑齐 3 张立即消除并得 100 分': 'Tapped tiles fly into the bottom {0}-slot tray. Three of the same kind clear instantly for +100 points.',
    '别让卡槽塞满': "Don't overfill the tray",
    '卡槽一共 {0} 格，塞满且没凑成三张就会失败；清空全部花牌即可通关': 'The tray holds only {0} tiles. Filling it without a triple loses the round; clear every tile to win.',
    '星级与奖励': 'Stars & Rewards',
    '通关得 1 星，卡槽峰值越少星级越高；通关可领金币、花种与星辰，每日奖励次数有限': 'Clearing earns 1 star, and keeping peak tray count low earns up to 3 stars. Win coins, seeds, and stardust (daily limits apply).',
    '卡槽容量：{0} 格（剩 1 格时亮起警示）': 'Tray capacity: {0} slots (last slot glows as a warning)',
    '知道了，开始叠牌': 'Got it, let’s stack!',
    '速生营养液': 'Growth Fertilizer',
    '盛放精华': 'Bloom Essence',
    '开局失败，请稍后重试': 'Failed to start the level. Please try again.',
    '请求失败，请检查网络后重试': 'Request failed. Please check your connection and retry.',
    '叠翠': 'Jade',
    '花海': 'Blossom',
    '绮梦': 'Dream',
    '花冠': 'Crown',
    '樱': 'Sakura',
    '玫': 'Rose',
    '兰': 'Orchid',
    '葵': 'Sunflower',
    '莲': 'Lotus',
    '铃': 'Windbell',
    '梅': 'Plum',
    '菊': 'Daisy',
    '郁': 'Tulip',
    '绣': 'Hydrangea',
    '栀': 'Gardenia',
    '丹': 'Peony',
    '初叠': 'First Stack',
    '花影': 'Floral Shade',
    '落英': 'Falling Petals',
    '叠香': 'Layered Scent',
    '轻叠': 'Light Stack',
    '重瓣': 'Double Petals',
    '云叠': 'Cloud Stack',
    '星叠': 'Star Stack',
    '月叠': 'Moon Stack',
    '春叠': 'Spring Stack',
    '夏叠': 'Summer Stack',
    '秋叠': 'Autumn Stack',
    '冬叠': 'Winter Stack',
    '风叠': 'Wind Stack',
    '露叠': 'Dew Stack',
    '霜叠': 'Frost Stack',
    '雪叠': 'Snow Stack',
    '雨叠': 'Rain Stack',
    '雾叠': 'Mist Stack',
    '锦叠': 'Brocade Stack',
    '绣叠': 'Embroidered Stack',
    '玉叠': 'Jade Stack',
    '珠叠': 'Pearl Stack',
    '金叠': 'Gold Stack',
    '银叠': 'Silver Stack',
    '翠叠': 'Emerald Stack',
    '碧叠': 'Teal Stack',
    '朱叠': 'Crimson Stack',
    '紫叠': 'Violet Stack',
    '花笺': 'Flower Note',
    '花信': 'Flower Message',
    '花朝': 'Flower Morning',
    '花月': 'Flower Moon',
    '花夕': 'Flower Dusk',
    '花晨': 'Flower Dawn',
    '花阴': 'Flower Shade',
    '花晴': 'Flower Sun',
    '花满': 'Full Bloom',
    '花神': 'Flower Goddess',
    '星尘豌豆': 'Stardust Pea',
    '月铃花': 'Moonbell',
    '余烬百合': 'Ember Lily',
    '月华欧泊玫瑰': 'Opal Rose',
    '金阳蕾丝': 'Sunlace',
    '霜铃花': 'Frostbell',
    '蜜语三叶草': 'Honey Clover',
    '露珠郁金香': 'Dew Tulip',
    '珊瑚海葵': 'Coral Anemone',
    '雾兰': 'Mist Orchid',
    '蜜阳向日葵': 'Honey Sunflower',
  };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ---------------- 确定性引擎（逐行对齐服务端 stack-engine.ts） ----------------

  function createRng(seed) {
    var state = (seed >>> 0) || 0x9e3779b9;
    return {
      next: function () {
        var x = state;
        x ^= x << 13;
        x >>>= 0;
        x ^= x >>> 17;
        x ^= x << 5;
        x >>>= 0;
        state = x;
        return x >>> 0;
      },
      int: function (n) {
        if (n <= 1) return 0;
        return this.next() % n;
      },
    };
  }

  function stackSlotCount(layers) {
    var l = Math.max(1, Math.min(MAX_LAYERS, Math.floor(layers)));
    var total = 0;
    for (var i = 0; i < l; i += 1) total += LAYER_SLOTS[i].length;
    return total;
  }

  function stackSolutionTrayCap(triples) {
    var t = Math.max(1, Math.min(MAX_TRIPLES, Math.floor(triples)));
    var peak = t <= 9 ? 3 : t <= 15 ? 4 : TRAY_SIZE;
    return Math.max(3, Math.min(TRAY_SIZE, peak));
  }

  function overlaps(a, b) {
    return Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
  }

  function isStackCardBlocked(cards, cleared, id) {
    var c = cards[id];
    if (!c) return true;
    for (var j = 0; j < cards.length; j += 1) {
      if (cleared[j]) continue;
      var other = cards[j];
      if (other.layer <= c.layer) continue;
      if (overlaps(c, other)) return true;
    }
    return false;
  }

  function createStackBoard(seed, layers, triples, typeCount) {
    var layerCount = Math.max(1, Math.min(MAX_LAYERS, Math.floor(layers)));
    var typeTotal = Math.max(1, Math.min(TYPE_COUNT, Math.floor(typeCount)));
    var tripleCount = Math.max(1, Math.min(MAX_TRIPLES, Math.floor(triples)));
    var capacity = stackSlotCount(layerCount);
    var totalCards = Math.min(capacity - (capacity % 3), tripleCount * 3);

    var chosen = [];
    var remaining = totalCards;
    for (var l = layerCount - 1; l >= 0 && remaining > 0; l -= 1) {
      var tpl = LAYER_SLOTS[l];
      var take = Math.min(remaining, tpl.length);
      for (var k = 0; k < take; k += 1) {
        chosen.push({ layer: l, x: tpl[k][0], y: tpl[k][1] });
      }
      remaining -= take;
    }
    var n = chosen.length;
    var rng = createRng(seed);

    var removed = new Array(n).fill(false);
    var order = [];
    for (var step = 0; step < n; step += 1) {
      var free = [];
      for (var i = 0; i < n; i += 1) {
        if (removed[i]) continue;
        var blocked = false;
        for (var j = 0; j < n; j += 1) {
          if (removed[j]) continue;
          if (chosen[j].layer <= chosen[i].layer) continue;
          if (overlaps(chosen[i], chosen[j])) {
            blocked = true;
            break;
          }
        }
        if (!blocked) free.push(i);
      }
      var pick = free[rng.int(free.length)];
      removed[pick] = true;
      order.push(pick);
    }

    var groupCount = Math.floor(n / 3);
    var cap = stackSolutionTrayCap(groupCount);
    var types = new Array(n).fill(0);
    var openTypes = [];
    var openCounts = [];
    var trayTotal = 0;
    var newRemaining = groupCount;
    var lastClosed = -1;

    for (var s = 0; s < n; s += 1) {
      var completeIdx = [];
      var advanceIdx = [];
      for (var oi = 0; oi < openTypes.length; oi += 1) {
        if (openCounts[oi] >= 2) completeIdx.push(oi);
        else advanceIdx.push(oi);
      }
      var canComplete = completeIdx.length > 0 && trayTotal <= cap - 1;
      var canAdvance = advanceIdx.length > 0 && trayTotal <= cap - 2;
      var canOpen = newRemaining > 0 && trayTotal <= cap - 3 && openTypes.length < typeTotal;

      var action;
      if (canOpen && canAdvance && canComplete) {
        var r = rng.int(100);
        action = r < 10 ? 'complete' : r < 40 ? 'advance' : 'open';
      } else if (canAdvance && canComplete) {
        action = rng.int(100) < 15 ? 'complete' : 'advance';
      } else if (canOpen && canComplete) {
        action = rng.int(100) < 10 ? 'complete' : 'open';
      } else if (canOpen && canAdvance) {
        action = rng.int(100) < 30 ? 'advance' : 'open';
      } else if (canComplete) {
        action = 'complete';
      } else if (canAdvance) {
        action = 'advance';
      } else {
        action = 'open';
      }

      if (action === 'complete') {
        var idxC = completeIdx[rng.int(completeIdx.length)];
        lastClosed = openTypes[idxC];
        types[order[s]] = openTypes[idxC];
        openTypes.splice(idxC, 1);
        openCounts.splice(idxC, 1);
        trayTotal -= 2;
      } else if (action === 'advance') {
        var idxA = advanceIdx[rng.int(advanceIdx.length)];
        types[order[s]] = openTypes[idxA];
        openCounts[idxA] += 1;
        trayTotal += 1;
      } else {
        var t = rng.int(typeTotal);
        var guard = 0;
        while ((openTypes.indexOf(t) >= 0 || t === lastClosed) && guard < 64) {
          t = rng.int(typeTotal);
          guard += 1;
        }
        types[order[s]] = t;
        openTypes.push(t);
        openCounts.push(1);
        trayTotal += 1;
        newRemaining -= 1;
      }
    }

    var cards = chosen.map(function (slot, index) {
      return { id: index, type: types[index], layer: slot.layer, x: slot.x, y: slot.y };
    });
    return { cards: cards, triples: groupCount, solutionOrder: order };
  }

  function createSession(seed, layers, triples, typeCount) {
    var board = createStackBoard(seed, layers, triples, typeCount);
    var cards = board.cards;
    var n = cards.length;
    var cleared = new Array(n).fill(false);
    var state = {
      cards: cards,
      cleared: cleared,
      tray: [],
      triples: 0,
      score: 0,
      maxTray: 0,
      movesUsed: 0,
      clearedCount: 0,
      lost: false,
      won: false,
      totalCards: n,
    };

    function invalid() {
      return { valid: false, score: state.score, won: state.won, lost: state.lost, trayFinal: state.tray.slice(), tripleCleared: false };
    }

    function click(id) {
      if (state.lost || state.won) return invalid();
      if (!Number.isInteger(id) || id < 0 || id >= n || cleared[id]) return invalid();
      if (state.tray.length >= TRAY_SIZE) return invalid();
      if (isStackCardBlocked(cards, cleared, id)) return invalid();

      cleared[id] = true;
      state.movesUsed += 1;
      state.clearedCount += 1;
      var type = cards[id].type;

      var insertAt = state.tray.length;
      for (var i = state.tray.length - 1; i >= 0; i -= 1) {
        if (state.tray[i] === type) {
          insertAt = i + 1;
          break;
        }
      }
      state.tray.splice(insertAt, 0, type);
      if (state.tray.length > state.maxTray) state.maxTray = state.tray.length;
      var trayAfterInsert = state.tray.slice();

      var same = 0;
      for (var k = 0; k < state.tray.length; k += 1) if (state.tray[k] === type) same += 1;

      var tripleCleared = false;
      var clearedIndexes = [];
      if (same >= 3) {
        var removedCount = 0;
        for (var j = state.tray.length - 1; j >= 0 && removedCount < 3; j -= 1) {
          if (state.tray[j] === type) {
            clearedIndexes.unshift(j);
            state.tray.splice(j, 1);
            removedCount += 1;
          }
        }
        state.triples += 1;
        state.score += 100;
        tripleCleared = true;
      } else if (state.tray.length >= TRAY_SIZE) {
        state.lost = true;
      }
      state.won = n > 0 && state.clearedCount === n;

      return {
        valid: true,
        cardId: id,
        type: type,
        insertAt: insertAt,
        trayAfterInsert: trayAfterInsert,
        trayFinal: state.tray.slice(),
        tripleCleared: tripleCleared,
        clearedIndexes: clearedIndexes,
        score: state.score,
        won: state.won,
        lost: state.lost,
      };
    }

    return {
      cards: cards,
      state: state,
      isBlocked: function (id) { return isStackCardBlocked(cards, cleared, id); },
      click: click,
    };
  }

  function replayStackLevel(seed, layers, triples, typeCount, moves) {
    var session = createSession(seed, layers, triples, typeCount);
    var list = Array.isArray(moves) ? moves : [];
    for (var i = 0; i < list.length; i += 1) {
      if (session.state.lost) break;
      var raw = list[i];
      var id = Number(raw && typeof raw === 'object' ? raw.card : raw);
      if (Number.isInteger(id)) session.click(id);
    }
    var s = session.state;
    return {
      totalCards: s.totalCards,
      clearedCount: s.clearedCount,
      triples: s.triples,
      score: s.score,
      maxTray: s.maxTray,
      tray: s.tray.slice(),
      won: s.won,
      lost: s.lost,
      movesUsed: s.movesUsed,
    };
  }

  var EngineApi = {
    TRAY_SIZE: TRAY_SIZE,
    createBoard: createStackBoard,
    createSession: createSession,
    isBlocked: isStackCardBlocked,
    replayLevel: replayStackLevel,
  };

  // ---------------- 样式（注入一次，全部 stk- 前缀） ----------------

  var CSS = [
    '.stk-root{--stk-gold:#e8c878;--stk-gold-soft:rgba(232,200,120,.42);--stk-cream:#fbf3df;--stk-muted:rgba(251,243,223,.72);width:100%;max-width:560px;margin:0 auto;box-sizing:border-box;color:var(--stk-cream);position:relative;-webkit-tap-highlight-color:transparent;}',
    '.stk-root *,.stk-root *::before,.stk-root *::after{box-sizing:border-box;}',
    '.stk-root button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;padding:0;-webkit-tap-highlight-color:transparent;}',
    '.stk-root button:disabled{opacity:.55;cursor:default;}',
    '.stk-subbar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;}',
    '.stk-sub-pill{font-size:11px;color:var(--stk-muted);background:rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.07);padding:5px 10px;border-radius:999px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}',
    '.stk-help-btn{flex-shrink:0;font-size:11.5px;font-weight:800;color:var(--stk-gold);border:1px solid rgba(232,200,120,.45);background:rgba(232,200,120,.1);padding:5px 11px;border-radius:999px;}',
    '.stk-panel{background:linear-gradient(160deg,rgba(15,48,39,.94),rgba(7,26,23,.96));border:1px solid var(--stk-gold-soft);border-radius:18px;padding:12px;box-shadow:0 8px 24px rgba(0,0,0,.25);}',
    '.stk-stats{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;}',
    '.stk-stat-pill{background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.09);border-radius:999px;padding:4px 10px;font-size:11px;font-weight:700;color:var(--stk-cream);white-space:nowrap;}',
    '.stk-note{font-size:10px;line-height:1.5;color:var(--stk-muted);text-align:center;margin-top:8px;}',
    '.stk-rules-strip{margin-top:8px;display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:8px 10px;font-size:10.5px;line-height:1.45;}',
    '.stk-rules-text{flex:1;min-width:0;color:var(--stk-muted);}',
    '.stk-chapters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:10px 0 8px;}',
    '.stk-chapter-btn{border-radius:12px;padding:7px 4px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);text-align:center;transition:all .15s;min-width:0;}',
    '.stk-chapter-btn.active{background:linear-gradient(135deg,rgba(20,184,166,.85),rgba(14,116,144,.9));border-color:rgba(232,200,120,.75);box-shadow:0 4px 14px rgba(20,184,166,.25);}',
    '.stk-chapter-name{font-size:11.5px;font-weight:800;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.stk-chapter-range{font-size:9.5px;opacity:.75;display:block;margin-top:1px;}',
    '.stk-level-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:4px;}',
    '.stk-level-card{display:block;width:100%;min-width:0;text-align:left;padding:10px;border-radius:16px;background:linear-gradient(155deg,rgba(20,58,49,.95),rgba(10,32,28,.97));border:1px solid rgba(232,200,120,.3);transition:transform .15s,box-shadow .15s,border-color .15s;overflow:hidden;}',
    '.stk-level-card.unlocked:hover{transform:translateY(-2px);border-color:rgba(232,200,120,.8);box-shadow:0 8px 18px rgba(0,0,0,.3);}',
    '.stk-level-card.locked{opacity:.62;background:rgba(18,30,28,.85);}',
    '.stk-level-top{display:flex;align-items:center;gap:7px;min-width:0;}',
    '.stk-level-num{width:28px;height:28px;flex:0 0 28px;border-radius:9px;background:linear-gradient(135deg,#14b8a6,#0e7490);display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:900;color:#fff;}',
    '.stk-level-card.locked .stk-level-num{background:rgba(255,255,255,.12);}',
    '.stk-level-name{flex:1;min-width:0;font-size:13px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.stk-lock{font-size:13px;flex-shrink:0;}',
    '.stk-stars{color:rgba(255,255,255,.2);letter-spacing:1px;font-size:12px;white-space:nowrap;}',
    '.stk-stars .on{color:#f5c94c;}',
    '.stk-level-meta{font-size:10.5px;color:var(--stk-muted);margin-top:6px;line-height:1.4;}',
    '.stk-level-foot{display:flex;align-items:center;justify-content:space-between;gap:4px;margin-top:8px;font-size:10.5px;font-weight:700;flex-wrap:wrap;}',
    '.stk-reward-mini{color:#f5d78e;}',
    '.stk-go-pill{padding:3px 8px;border-radius:999px;background:rgba(20,184,166,.22);color:#9af5e8;font-size:10px;font-weight:800;}',
    '.stk-level-card.locked .stk-go-pill{background:rgba(255,255,255,.07);color:rgba(255,255,255,.5);}',
    '.stk-bonus-tag{display:inline-block;margin-left:4px;padding:1px 5px;border-radius:6px;background:rgba(232,200,120,.16);color:var(--stk-gold);font-size:9px;}',
    '.stk-center-box{text-align:center;padding:30px 16px;display:flex;flex-direction:column;align-items:center;gap:12px;}',
    '.stk-spinner{width:28px;height:28px;border-radius:50%;border:3px solid rgba(232,200,120,.2);border-top-color:var(--stk-gold);animation:stk-spin .8s linear infinite;}',
    '@keyframes stk-spin{to{transform:rotate(360deg);}}',
    '.stk-btn-primary{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:100%;padding:11px 14px;border-radius:999px;background:linear-gradient(135deg,#f3d68a,#d6a84c);color:#1b2c22!important;font-size:13px;font-weight:900;box-shadow:0 4px 14px rgba(232,200,120,.25);text-align:center;}',
    '.stk-btn-secondary{display:inline-flex;align-items:center;justify-content:center;gap:5px;width:100%;padding:10px 12px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(232,200,120,.38);font-size:12px;font-weight:800;color:var(--stk-cream)!important;text-align:center;}',
    '.stk-btn-danger{display:inline-flex;align-items:center;justify-content:center;gap:5px;width:100%;padding:9px 12px;border-radius:999px;background:rgba(239,83,80,.1);border:1px solid rgba(239,83,80,.35);font-size:11.5px;font-weight:700;color:#ffc4be!important;}',
    '.stk-hud{margin-bottom:8px;padding:10px 12px;border-radius:16px;}',
    '.stk-hud-row{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;}',
    '.stk-hud-item{font-size:11px;color:var(--stk-muted);font-weight:700;}',
    '.stk-hud-item b{color:var(--stk-cream);font-size:13px;margin-left:2px;}',
    '.stk-score-pill{background:rgba(0,0,0,.28);border:1px solid rgba(232,200,120,.4);border-radius:999px;padding:4px 10px;font-size:13px;font-weight:900;color:var(--stk-gold);}',
    '.stk-goal-line{font-size:10px;color:var(--stk-muted);margin-top:5px;}',
    '.stk-progress{height:5px;border-radius:999px;background:rgba(255,255,255,.09);margin-top:7px;overflow:hidden;}',
    '.stk-progress-bar{height:100%;border-radius:999px;background:linear-gradient(90deg,#d6a84c,#f7e4a6);transition:width .2s ease;}',
    '.stk-board{position:relative;width:100%;height:420px;border-radius:22px;overflow:hidden;background:radial-gradient(ellipse at 50% 15%,rgba(62,156,113,.24),transparent 65%),linear-gradient(180deg,#123b30,#08241d 65%,#071c17);border:1.5px solid rgba(232,200,120,.55);box-shadow:inset 0 0 0 5px rgba(232,200,120,.06),0 10px 24px rgba(0,0,0,.3);user-select:none;}',
    '.stk-board::before{content:"🎴";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:96px;opacity:.05;pointer-events:none;z-index:0;}',
    '.stk-board.stk-board-lost{border-color:rgba(239,83,80,.8);}',
    '.stk-corner{position:absolute;width:8px;height:8px;background:rgba(232,200,120,.65);transform:rotate(45deg);pointer-events:none;z-index:2;}',
    '.stk-card{position:absolute;padding:0;border-radius:11px;background:linear-gradient(180deg,#fffdf6 0%,#f7eedb 100%);border:2px solid var(--stk-accent,#e5c878);box-shadow:0 3px 0 var(--stk-deep,#a8833c),0 5px 10px rgba(0,0,0,.32);display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .12s ease,filter .15s ease;touch-action:manipulation;}',
    '.stk-card::before{content:"";position:absolute;inset:3px;border-radius:7px;background:radial-gradient(circle at 50% 45%,var(--stk-soft,rgba(232,200,120,.22)),transparent 75%);border:1px solid rgba(180,150,90,.16);pointer-events:none;}',
    '.stk-card-icon{position:relative;z-index:1;line-height:1;pointer-events:none;}',
    '.stk-card-name{position:relative;z-index:1;margin-top:2px;font-weight:800;color:#6d5234;line-height:1;max-width:90%;overflow:hidden;white-space:nowrap;pointer-events:none;}',
    '.stk-card.stk-free{cursor:pointer;box-shadow:0 3px 0 var(--stk-deep),0 0 0 1.5px rgba(255,255,255,.75),0 0 14px var(--stk-glow),0 6px 12px rgba(0,0,0,.3);}',
    '.stk-card.stk-free:hover{transform:translateY(-3px) scale(1.04);}',
    '.stk-card.stk-free:active{transform:translateY(0) scale(.97);}',
    '.stk-card.stk-blocked{cursor:not-allowed;filter:saturate(.45) brightness(.8);box-shadow:0 2px 0 rgba(60,45,30,.8),0 3px 6px rgba(0,0,0,.4);}',
    '.stk-card.stk-blocked::after{content:"";position:absolute;inset:-2px;border-radius:11px;background:rgba(15,25,20,.34);pointer-events:none;}',
    '@keyframes stk-shake{0%,100%{transform:translateX(0);}20%{transform:translateX(-5px);}40%{transform:translateX(5px);}60%{transform:translateX(-3px);}80%{transform:translateX(3px);}}',
    '.stk-shake{animation:stk-shake .34s ease!important;}',
    '.stk-tray-section{margin-top:10px;}',
    '.stk-tray-head{display:flex;align-items:center;justify-content:space-between;max-width:336px;margin:0 auto 5px;font-size:10.5px;color:var(--stk-muted);font-weight:700;padding:0 2px;}',
    '.stk-tray-warn{color:#ffb4a2;font-weight:800;}',
    '.stk-tray{display:grid;gap:6px;width:100%;max-width:336px;margin:0 auto;padding:7px;border-radius:16px;background:rgba(6,24,19,.86);border:1.5px solid rgba(232,200,120,.45);position:relative;}',
    '.stk-tray.stk-tray-warn-box{border-color:rgba(255,120,100,.85);box-shadow:0 0 16px rgba(255,110,90,.25);}',
    '.stk-tray.stk-tray-full{border-color:#ef5350;box-shadow:0 0 18px rgba(239,83,80,.42);}',
    '.stk-tray-slot{aspect-ratio:1/1;min-width:0;border-radius:10px;background:rgba(255,255,255,.045);border:1px dashed rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center;position:relative;}',
    '.stk-tray-slot.stk-last-slot-warn{border-color:rgba(255,120,100,.85);background:rgba(239,83,80,.12);border-style:solid;}',
    '.stk-tray-card{width:100%;height:100%;border-radius:8px;background:linear-gradient(180deg,#fffdf6,#f5ead3);border:1.5px solid var(--stk-accent);box-shadow:0 2px 0 var(--stk-deep);display:flex;flex-direction:column;align-items:center;justify-content:center;animation:stk-pop-in .18s ease-out;}',
    '.stk-tray-card-icon{font-size:clamp(17px,5.6vw,25px);line-height:1;}',
    '.stk-tray-card-name{font-size:clamp(7.5px,2vw,9.5px);font-weight:800;color:#5e452b;line-height:1;margin-top:2px;max-width:92%;overflow:hidden;white-space:nowrap;}',
    '@keyframes stk-pop-in{from{transform:scale(.65);}to{transform:scale(1);}}',
    '.stk-tray-card.stk-clearing{animation:stk-clear-burst .3s ease-in forwards;z-index:5;}',
    '@keyframes stk-clear-burst{0%{transform:scale(1);}40%{transform:scale(1.2);box-shadow:0 0 22px rgba(245,201,76,.95);}100%{transform:scale(.2) rotate(18deg);opacity:0;}}',
    '.stk-plus-float{position:absolute;left:50%;top:-14px;transform:translateX(-50%);z-index:20;background:rgba(10,32,26,.94);color:#ffe08a;border:1px solid rgba(232,200,120,.7);border-radius:999px;padding:2px 10px;font-size:12px;font-weight:900;pointer-events:none;white-space:nowrap;}',
    '.stk-hints{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin-top:8px;font-size:10px;color:var(--stk-muted);}',
    '.stk-hint-pill{background:rgba(0,0,0,.26);border:1px solid rgba(255,255,255,.08);border-radius:999px;padding:3px 9px;}',
    '.stk-actions{margin-top:10px;display:flex;flex-direction:column;gap:8px;}',
    '.stk-actions-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}',
    '.stk-fly-card{position:fixed;z-index:99999;pointer-events:none;border-radius:11px;background:linear-gradient(180deg,#fffdf6,#f7eedb);border:2px solid var(--stk-accent);box-shadow:0 0 18px var(--stk-glow),0 8px 18px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;transition:transform .22s cubic-bezier(.2,.8,.2,1),opacity .22s ease;}',
    '.stk-modal-backdrop{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.62);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:14px;overflow-y:auto;}',
    '.stk-modal{width:100%;max-width:356px;max-height:88vh;overflow-y:auto;background:linear-gradient(165deg,#153c31,#0a241d);border:1.5px solid rgba(232,200,120,.75);border-radius:24px;padding:18px 16px;box-shadow:0 20px 50px rgba(0,0,0,.55);text-align:center;color:var(--stk-cream);}',
    '.stk-modal-title{font-size:20px;font-weight:900;color:var(--stk-gold);line-height:1.25;}',
    '.stk-modal-sub{font-size:11px;color:var(--stk-muted);margin-top:4px;line-height:1.45;}',
    '.stk-demo-row{display:flex;align-items:center;justify-content:center;gap:6px;margin:12px 0;flex-wrap:wrap;}',
    '.stk-demo-card{width:40px;height:40px;border-radius:9px;background:#fffaf0;border:2px solid #e56b9d;box-shadow:0 3px 0 #b83267;display:flex;align-items:center;justify-content:center;font-size:23px;}',
    '.stk-howto-list{text-align:left;display:flex;flex-direction:column;gap:10px;margin:10px 0;}',
    '.stk-howto-item{display:flex;align-items:flex-start;gap:9px;}',
    '.stk-howto-icon{width:28px;height:28px;flex:0 0 28px;border-radius:50%;background:rgba(20,184,166,.2);border:1px solid rgba(20,184,166,.45);display:flex;align-items:center;justify-content:center;font-size:14px;}',
    '.stk-howto-title{font-size:12.5px;font-weight:800;line-height:1.35;}',
    '.stk-howto-desc{font-size:11px;color:var(--stk-muted);line-height:1.5;margin-top:2px;}',
    '.stk-tray-preview{background:rgba(255,255,255,.05);border-radius:14px;padding:10px;margin:10px 0;text-align:left;}',
    '.stk-tray-preview-boxes{display:flex;gap:6px;margin-top:7px;flex-wrap:wrap;}',
    '.stk-tray-preview-cell{width:32px;height:32px;border-radius:8px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center;font-size:19px;}',
    '.stk-type-legend{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:8px 0 12px;}',
    '.stk-type-item{background:rgba(255,255,255,.05);border-radius:9px;padding:5px 2px;font-size:9.5px;color:var(--stk-cream);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.stk-type-item span{margin-right:2px;font-size:12px;}',
    '.stk-modal-actions{display:flex;gap:8px;margin-top:12px;}',
    '.stk-result-stars{display:flex;justify-content:center;gap:10px;font-size:34px;margin:8px 0;color:rgba(255,255,255,.2);}',
    '.stk-result-stars .on{color:#f5c94c;text-shadow:0 0 16px rgba(245,201,76,.55);}',
    '.stk-result-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0;}',
    '.stk-result-stat{background:rgba(255,255,255,.07);border-radius:12px;padding:8px 4px;}',
    '.stk-result-stat-label{font-size:10px;color:var(--stk-muted);}',
    '.stk-result-stat-val{font-size:16px;font-weight:900;margin-top:2px;}',
    '.stk-rewards-box{background:rgba(20,184,166,.09);border:1px solid rgba(232,200,120,.3);border-radius:14px;padding:10px;margin:10px 0;}',
    '.stk-rewards-title{font-size:11px;font-weight:800;color:var(--stk-gold);margin-bottom:7px;}',
    '.stk-rewards-list{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;}',
    '.stk-reward-badge{background:rgba(0,0,0,.28);border-radius:999px;padding:4px 9px;font-size:11px;font-weight:700;white-space:nowrap;}',
    '.stk-local-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:10001;max-width:88vw;background:rgba(10,28,23,.95);border:1px solid rgba(232,200,120,.65);color:var(--stk-cream);padding:8px 14px;border-radius:999px;font-size:12px;box-shadow:0 8px 24px rgba(0,0,0,.4);pointer-events:none;text-align:center;}',
    '.stk-local-toast.err{border-color:rgba(239,83,80,.85);color:#ffd0cb;}',
    '@media (max-width:380px){.stk-board{height:385px;}.stk-level-card{padding:9px;}}',
    // 提升按钮/卡牌规则优先级，覆盖 .stk-root button 通用重置
    '.stk-root .stk-btn-primary{background:linear-gradient(135deg,#f3d68a,#d6a84c);color:#1b2c22!important;border:0;}',
    '.stk-root .stk-btn-secondary{background:rgba(255,255,255,.08);border:1px solid rgba(232,200,120,.38);color:var(--stk-cream)!important;}',
    '.stk-root .stk-btn-danger{background:rgba(239,83,80,.1);border:1px solid rgba(239,83,80,.35);color:#ffc4be!important;}',
    '.stk-root .stk-help-btn{background:rgba(232,200,120,.12);border:1px solid rgba(232,200,120,.45);color:var(--stk-gold);}',
    '.stk-root .stk-chapter-btn{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);}',
    '.stk-root .stk-chapter-btn.active{background:linear-gradient(135deg,rgba(20,184,166,.85),rgba(14,116,144,.9));border-color:rgba(232,200,120,.75);}',
    '.stk-root .stk-level-card{background:linear-gradient(155deg,rgba(20,58,49,.95),rgba(10,32,28,.97));border:1px solid rgba(232,200,120,.3);}',
    '.stk-root .stk-level-card.locked{background:rgba(18,30,28,.85);}',
    '.stk-root .stk-card{background:linear-gradient(180deg,#fffdf6 0%,#f7eedb 100%);border:2px solid var(--stk-accent,#e5c878);}',
    '.stk-root .stk-card.stk-blocked{filter:saturate(.45) brightness(.78);}',
  ].join('\n');

  function ensureStyle() {
    if (typeof document === 'undefined' || document.getElementById('stk-game-styles')) return;
    var style = document.createElement('style');
    style.id = 'stk-game-styles';
    style.textContent = CSS;
    (document.head || document.body || document.documentElement).appendChild(style);
  }

  function mount(containerEl, api) {
    if (!containerEl) return function () {};
    ensureStyle();
    api = api || {};

    var root = document.createElement('div');
    root.className = 'stk-root';
    containerEl.appendChild(root);

    var disposed = false;
    var timers = new Set();
    var flyNodes = new Set();
    var localToastTimer = null;
    var localToastEl = null;
    var lastToastMsg = '';
    var lastToastAt = 0;

    var phase = 'levels';
    var config = null;
    var isLoading = true;
    var loadError = '';
    var selectedChapter = 0;
    var userPickedChapter = false;
    var startingLevelId = null;

    var activeLevel = null;
    var session = null;
    var startSeed = 0;
    var startToken = '';
    var clientRequestId = '';
    var moves = [];
    var visualTray = [];
    var clearingSet = {};
    var lastInsertAt = -1;
    var showPlus100 = false;

    var modal = null;
    var locked = false;
    var roundToken = 0;

    var isSettling = false;
    var settleResult = null;
    var settleError = '';
    var settlePayload = null;

    function isEnMode() {
      try {
        if (typeof api.isEn === 'function') return !!api.isEn();
      } catch (e) { /* ignore */ }
      return false;
    }

    function tr(zh) {
      var out = zh;
      try {
        if (typeof api.t === 'function') {
          var r = api.t(zh);
          if (typeof r === 'string' && r) out = r;
        }
      } catch (e) { /* ignore */ }
      if (isEnMode() && out === zh) {
        if (window.BLOOM_L10N_EXTRA && window.BLOOM_L10N_EXTRA[zh]) out = window.BLOOM_L10N_EXTRA[zh];
        else if (LOCAL_EN[zh]) out = LOCAL_EN[zh];
      }
      return out;
    }

    function tf(zh, args) {
      var s = tr(zh);
      var list = args || [];
      for (var i = 0; i < list.length; i += 1) {
        s = s.split('{' + i + '}').join(String(list[i]));
      }
      return s;
    }

    function toast(msg, isErr) {
      var text = String(msg || '');
      if (!text) return;
      var now = Date.now();
      if (text === lastToastMsg && now - lastToastAt < 900) return;
      lastToastMsg = text;
      lastToastAt = now;
      var handled = false;
      try {
        if (typeof api.toast === 'function') {
          api.toast(text, !!isErr);
          handled = true;
        }
      } catch (e) { /* fallback below */ }
      if (!handled && !disposed) {
        if (!localToastEl) {
          localToastEl = document.createElement('div');
          localToastEl.className = 'stk-local-toast';
          document.body.appendChild(localToastEl);
        }
        localToastEl.textContent = text;
        localToastEl.className = 'stk-local-toast' + (isErr ? ' err' : '');
        localToastEl.style.display = 'block';
        if (localToastTimer) clearTimeout(localToastTimer);
        localToastTimer = setTimeout(function () {
          if (localToastEl) localToastEl.style.display = 'none';
        }, 2000);
      }
    }

    function later(fn, ms) {
      var id = setTimeout(function () {
        timers.delete(id);
        if (!disposed) fn();
      }, ms);
      timers.add(id);
      return id;
    }

    function clearAllTimers() {
      timers.forEach(function (id) { clearTimeout(id); });
      timers.clear();
    }

    function clearFlyNodes() {
      flyNodes.forEach(function (n) {
        if (n.parentNode) n.parentNode.removeChild(n);
      });
      flyNodes.clear();
    }

    function makeRequestId() {
      var rand = '';
      try {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') rand = window.crypto.randomUUID();
      } catch (e) { /* ignore */ }
      if (!rand) rand = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
      return ('stk-' + Date.now().toString(36) + '-' + rand).slice(0, 80);
    }

    function errText(err) {
      if (!err) return tr('请求失败，请检查网络后重试');
      if (typeof err === 'string') return err;
      return err.message || err.rawMessage || tr('请求失败，请检查网络后重试');
    }

    function typeZhName(t) {
      if (config && Array.isArray(config.types)) {
        for (var i = 0; i < config.types.length; i += 1) {
          if (Number(config.types[i].type) === Number(t) && config.types[i].name) return String(config.types[i].name);
        }
      }
      return DEFAULT_TYPE_NAMES[t] || String(t);
    }

    function typeShortLabel(t) {
      var vis = TYPE_VISUALS[t] || TYPE_VISUALS[0];
      return isEnMode() ? vis.shortEn : typeZhName(t);
    }

    function trayLimit() {
      var n = Number(config && config.traySize);
      return Number.isInteger(n) && n >= 1 && n <= 12 ? n : TRAY_SIZE;
    }

    function flowerName(key) {
      return tr(SEED_NAMES[key] || key);
    }

    function itemName(key) {
      if (key === 'fertilizer_growth') return tr('速生营养液');
      if (key === 'fertilizer_bloom') return tr('盛放精华');
      return key;
    }

    function starsHtml(n) {
      var html = '<span class="stk-stars">';
      for (var i = 1; i <= 3; i += 1) html += '<span class="' + (i <= n ? 'on' : '') + '">★</span>';
      return html + '</span>';
    }

    function levelTotalTiles(lv) {
      return Math.floor(Number(lv.triples) || 0) * 3;
    }

    function indexOfLevel(levels, id) {
      for (var i = 0; i < levels.length; i += 1) if (Number(levels[i].id) === Number(id)) return i;
      return 0;
    }

    function loadConfig(silent) {
      if (disposed) return Promise.resolve();
      if (!silent) {
        isLoading = true;
        loadError = '';
        render();
      }
      return Promise.resolve()
        .then(function () { return api.call('GET', '/minigame/stack/config'); })
        .then(function (data) {
          if (disposed) return;
          config = data || {};
          isLoading = false;
          loadError = '';
          if (!userPickedChapter) {
            var levels = Array.isArray(config.levels) ? config.levels : [];
            var focusId = config.maxLevelId || (levels[0] && levels[0].id) || 1;
            for (var i = 0; i < levels.length; i += 1) {
              if (levels[i].unlocked && !levels[i].cleared) { focusId = levels[i].id; break; }
            }
            selectedChapter = Math.max(0, Math.floor(Math.max(0, indexOfLevel(levels, focusId)) / 10));
          }
          render();
        })
        .catch(function (err) {
          if (disposed) return;
          isLoading = false;
          loadError = errText(err);
          render();
        });
    }

    function startLevel(levelId) {
      if (disposed || startingLevelId) return;
      var lvMeta = null;
      if (config && Array.isArray(config.levels)) {
        for (var i = 0; i < config.levels.length; i += 1) {
          if (Number(config.levels[i].id) === Number(levelId)) lvMeta = config.levels[i];
        }
      }
      if (lvMeta && lvMeta.unlocked === false) {
        toast(tr('通关前一关即可解锁'), true);
        return;
      }
      startingLevelId = levelId;
      modal = null;
      render();
      api.call('POST', '/minigame/stack/start', { levelId: Number(levelId) })
        .then(function (res) {
          if (disposed) return;
          startingLevelId = null;
          if (!res || !res.level || res.seed === undefined) {
            toast(tr('开局失败，请稍后重试'), true);
            render();
            return;
          }
          activeLevel = res.level;
          startSeed = Number(res.seed) >>> 0;
          startToken = String(res.token || '');
          clientRequestId = makeRequestId();
          session = createSession(startSeed, activeLevel.layers, activeLevel.triples, activeLevel.types);
          moves = [];
          visualTray = [];
          clearingSet = {};
          lastInsertAt = -1;
          showPlus100 = false;
          modal = null;
          locked = false;
          isSettling = false;
          settleResult = null;
          settleError = '';
          settlePayload = null;
          roundToken += 1;
          phase = 'play';
          render();
        })
        .catch(function (err) {
          if (disposed) return;
          startingLevelId = null;
          toast(errText(err) || tr('开局失败，请稍后重试'), true);
          render();
        });
    }

    function settleNow() {
      if (disposed || isSettling || settleResult || !activeLevel || !session) return;
      modal = null;
      if (!settlePayload) {
        settlePayload = {
          levelId: Number(activeLevel.id),
          seed: Number(startSeed) >>> 0,
          token: startToken,
          moves: moves.slice(0, 400).map(function (m) { return { card: m.card }; }),
          clientRequestId: clientRequestId,
        };
      }
      var rt = roundToken;
      isSettling = true;
      settleError = '';
      render();
      api.call('POST', '/minigame/stack/settle', settlePayload)
        .then(function (res) {
          if (disposed || rt !== roundToken) return;
          isSettling = false;
          settleResult = res || {};
          applyLocalProgress(settleResult);
          render();
          if (typeof api.refreshWallet === 'function') {
            try { Promise.resolve(api.refreshWallet()).catch(function () {}); } catch (e) { /* ignore */ }
          }
          api.call('GET', '/minigame/stack/config')
            .then(function (cfg) {
              if (disposed || !cfg || rt !== roundToken) return;
              config = cfg;
              render();
            })
            .catch(function () {});
        })
        .catch(function (err) {
          if (disposed || rt !== roundToken) return;
          isSettling = false;
          settleError = errText(err);
          render();
        });
    }

    function applyLocalProgress(res) {
      if (!config || !Array.isArray(config.levels)) return;
      var p = res.progress || {};
      for (var i = 0; i < config.levels.length; i += 1) {
        var lv = config.levels[i];
        if (Number(lv.id) === Number(p.levelId || res.levelId)) {
          lv.stars = Math.max(Number(lv.stars) || 0, Number(p.stars) || 0);
          lv.bestScore = Math.max(Number(lv.bestScore) || 0, Number(p.bestScore) || 0);
          if (p.cleared) lv.cleared = true;
        }
        if (p.maxLevelId && Number(lv.id) <= Number(p.maxLevelId)) lv.unlocked = true;
      }
      config.totalStars = config.levels.reduce(function (sum, lv) { return sum + (Number(lv.stars) || 0); }, 0);
    }

    function goLevels() {
      roundToken += 1;
      clearAllTimers();
      clearFlyNodes();
      locked = false;
      session = null;
      visualTray = [];
      clearingSet = {};
      modal = null;
      isSettling = false;
      settleResult = null;
      settleError = '';
      settlePayload = null;
      phase = 'levels';
      render();
      loadConfig(true);
    }

    function flyCard(fromRect, toRect, type) {
      if (!fromRect || !toRect || fromRect.width <= 0 || toRect.width <= 0) return;
      if (!document.body) return;
      var vis = TYPE_VISUALS[type] || TYPE_VISUALS[0];
      var el = document.createElement('div');
      el.className = 'stk-fly-card';
      el.style.left = fromRect.left + 'px';
      el.style.top = fromRect.top + 'px';
      el.style.width = fromRect.width + 'px';
      el.style.height = fromRect.height + 'px';
      el.style.setProperty('--stk-accent', vis.border);
      el.style.setProperty('--stk-glow', vis.glow);
      el.innerHTML = '<span style="font-size:' + Math.round(Math.min(fromRect.width, fromRect.height) * 0.46) + 'px;line-height:1;">' + vis.icon + '</span>';
      document.body.appendChild(el);
      flyNodes.add(el);
      var dx = (toRect.left + toRect.width / 2) - (fromRect.left + fromRect.width / 2);
      var dy = (toRect.top + toRect.height / 2) - (fromRect.top + fromRect.height / 2);
      var scale = Math.min(1, (toRect.width || fromRect.width) / fromRect.width);
      later(function () {
        el.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + scale.toFixed(2) + ')';
        el.style.opacity = '0.88';
      }, 16);
      later(function () {
        flyNodes.delete(el);
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 250);
    }

    function shakeElement(el) {
      if (!el) return;
      el.classList.remove('stk-shake');
      void el.offsetWidth;
      el.classList.add('stk-shake');
      later(function () { el.classList.remove('stk-shake'); }, 380);
    }

    function subbarHtml() {
      var subText = phase === 'play' && activeLevel
        ? tf('第 {0} 关', [activeLevel.id]) + ' · ' + tr(activeLevel.name)
        : tr('叠层花牌 · 三张同款消除');
      return '<div class="stk-subbar">' +
        '<div class="stk-sub-pill">🎴 ' + esc(subText) + '</div>' +
        '<button type="button" class="stk-help-btn" data-stk-action="help">? ' + esc(tr('玩法说明')) + '</button>' +
        '</div>';
    }

    function levelListHtml() {
      if (isLoading && !config) {
        return '<div class="stk-panel stk-center-box"><div class="stk-spinner"></div><div style="font-size:12px;color:var(--stk-muted);">' + esc(tr('正在加载关卡…')) + '</div></div>';
      }
      if (loadError && !config) {
        return '<div class="stk-panel stk-center-box"><div style="font-size:30px;">🌧️</div><div style="font-size:12px;line-height:1.5;color:var(--stk-muted);">' + esc(loadError) + '</div>' +
          '<button type="button" class="stk-btn-secondary" style="max-width:180px;" data-stk-action="reload">' + esc(tr('重新加载')) + '</button></div>';
      }
      if (config && config.enabled === false) {
        return '<div class="stk-panel stk-center-box"><div style="font-size:34px;">🌼</div>' +
          '<div style="font-weight:800;font-size:15px;">' + esc(tr('花牌叠叠消暂未开放')) + '</div>' +
          '<div style="font-size:12px;color:var(--stk-muted);">' + esc(tr('园丁正在整理花牌，请稍后再来')) + '</div></div>';
      }

      var levels = (config && Array.isArray(config.levels)) ? config.levels : [];
      var totalLevels = Number(config.totalLevels) || levels.length;
      var totalStars = Number(config.totalStars) || 0;
      var clearedCount = levels.filter(function (l) { return l.cleared; }).length;
      var dailyLimit = Number(config.dailyRewardedPlays) || 0;
      var rewardedToday = Number(config.rewardedPlaysToday) || 0;
      var ratioPct = Math.round((Number(config.repeatRewardRatio) || 0) * 100);

      var chapterCount = Math.max(1, Math.ceil(levels.length / 10));
      if (selectedChapter >= chapterCount) selectedChapter = 0;
      var chapterNames = ['叠翠', '花海', '绮梦', '花冠'];
      var tabsHtml = '';
      for (var c = 0; c < chapterCount; c += 1) {
        var slice = levels.slice(c * 10, c * 10 + 10);
        if (!slice.length) continue;
        var range = slice[0].id + '-' + slice[slice.length - 1].id;
        var cName = chapterNames[c] ? tr(chapterNames[c]) : (isEnMode() ? 'Chapter ' + (c + 1) : '第 ' + (c + 1) + ' 章');
        tabsHtml += '<button type="button" class="stk-chapter-btn' + (c === selectedChapter ? ' active' : '') + '" data-stk-action="chapter" data-idx="' + c + '">' +
          '<span class="stk-chapter-name">' + esc(cName) + '</span><span class="stk-chapter-range">' + esc(range) + '</span></button>';
      }

      var visible = levels.slice(selectedChapter * 10, selectedChapter * 10 + 10);
      var cardsHtml = visible.map(function (lv) {
        var unlocked = !!lv.unlocked;
        var rw = lv.reward || {};
        var fb = lv.firstClearBonus || {};
        var hasBonus = !lv.cleared && ((Number(fb.coins) || 0) > 0 || (Number(fb.stardust) || 0) > 0 ||
          (Array.isArray(fb.seeds) && fb.seeds.length > 0) || (Array.isArray(fb.items) && fb.items.length > 0));
        var metaLine = tf('{0} 层 · {1} 张', [lv.layers, levelTotalTiles(lv)]) + ' · ' + esc(tr('5 格卡槽'));
        var bestLine = lv.cleared && lv.bestScore ? ' · ' + tf('最佳 {0}', [lv.bestScore]) : '';
        var footRight = unlocked
          ? '<span class="stk-go-pill">' + (lv.cleared ? '↻' : '▶') + ' ' + esc(tr('开始')) + '</span>'
          : '<span class="stk-go-pill">🔒 ' + esc(tr('未解锁')) + '</span>';
        return '<button type="button" class="stk-level-card ' + (unlocked ? 'unlocked' : 'locked') + '" data-stk-action="start-level" data-level-id="' + esc(lv.id) + '" aria-label="' + esc(tf('第 {0} 关', [lv.id]) + ' ' + tr(lv.name)) + '">' +
          '<div class="stk-level-top"><span class="stk-level-num">' + esc(lv.id) + '</span><span class="stk-level-name">' + esc(tr(lv.name)) + '</span>' +
          (unlocked ? starsHtml(Number(lv.stars) || 0) : '<span class="stk-lock">🔒</span>') + '</div>' +
          '<div class="stk-level-meta">' + metaLine + esc(bestLine) + '</div>' +
          '<div class="stk-level-foot"><span class="stk-reward-mini">🪙 +' + esc(Number(rw.coins) || 0) +
          (hasBonus ? '<span class="stk-bonus-tag">' + esc(tr('首通加奖')) + '</span>' : '') + '</span>' + footRight + '</div>' +
          '</button>';
      }).join('');

      return '<div class="stk-panel">' +
        '<div class="stk-stats">' +
        '<span class="stk-stat-pill">⭐ ' + esc(totalStars) + '/' + esc(totalLevels * 3) + '</span>' +
        '<span class="stk-stat-pill">🏆 ' + esc(tr('已通关')) + ' ' + esc(clearedCount) + '/' + esc(levels.length) + '</span>' +
        '<span class="stk-stat-pill">🎁 ' + esc(tr('今日奖励')) + ' ' + esc(rewardedToday) + '/' + esc(dailyLimit) + '</span>' +
        '</div>' +
        '<div class="stk-note">' + esc(tf('重复通关按 {0}% 发放金币奖励 · 每日前 {1} 次重复通关有奖', [ratioPct, dailyLimit])) + '</div>' +
        '</div>' +
        '<div class="stk-rules-strip"><div class="stk-rules-text">👆 ' + esc(tr('轻点亮色花牌入槽 · 三张同款消除')) + ' · 🎴 ' + esc(tr('5 格卡槽')) + '</div></div>' +
        '<div class="stk-chapters">' + tabsHtml + '</div>' +
        '<div class="stk-level-grid">' + cardsHtml + '</div>';
    }

    function playHtml() {
      if (!activeLevel || !session) return levelListHtml();
      var s = session.state;
      var total = s.totalCards || 1;
      var remaining = Math.max(0, s.totalCards - s.clearedCount);
      var pct = Math.min(100, Math.max(0, (s.clearedCount / total) * 100));
      var limit = trayLimit();
      var warnOneLeft = !s.lost && !s.won && s.tray.length >= limit - 1;

      var boardClass = 'stk-board' + (s.lost ? ' stk-board-lost' : '');
      var cardsHtml = session.cards.map(function (c) {
        if (s.cleared[c.id]) return '';
        var blocked = session.isBlocked(c.id);
        var vis = TYPE_VISUALS[c.type] || TYPE_VISUALS[0];
        var st = 'left:' + (c.x * 10) + '%;top:' + (c.y * 10) + '%;width:20%;height:20%;z-index:' + (10 + c.layer * 20) + ';' +
          '--stk-accent:' + vis.border + ';--stk-deep:' + vis.deep + ';--stk-glow:' + vis.glow + ';--stk-soft:' + vis.soft + ';';
        return '<button type="button" class="stk-card ' + (blocked ? 'stk-blocked' : 'stk-free') + '" style="' + st + '" ' +
          'data-stk-action="card" data-card-id="' + c.id + '" data-type="' + c.type + '" aria-label="' + esc(typeShortLabel(c.type)) + (blocked ? ' (locked)' : '') + '">' +
          '<span class="stk-card-icon">' + vis.icon + '</span>' +
          '<span class="stk-card-name">' + esc(typeShortLabel(c.type)) + '</span>' +
          '</button>';
      }).join('');

      var slotBoxes = '';
      for (var i = 0; i < limit; i += 1) {
        var inClear = !!clearingSet[i];
        var lastOne = warnOneLeft && i === limit - 1 && i >= visualTray.length;
        var cls = 'stk-tray-slot' + (lastOne ? ' stk-last-slot-warn' : '');
        var inner = '';
        if (i < visualTray.length) {
          var t = visualTray[i];
          var vis = TYPE_VISUALS[t] || TYPE_VISUALS[0];
          var tCls = 'stk-tray-card' + (inClear ? ' stk-clearing' : '');
          inner = '<div class="' + tCls + '" data-tray-type="' + t + '" style="--stk-accent:' + vis.border + ';--stk-deep:' + vis.deep + ';">' +
            '<span class="stk-tray-card-icon">' + vis.icon + '</span>' +
            '<span class="stk-tray-card-name">' + esc(typeShortLabel(t)) + '</span></div>';
        }
        slotBoxes += '<div class="' + cls + '">' + inner + '</div>';
      }

      var trayBoxClass = 'stk-tray' + (s.lost ? ' stk-tray-full' : (warnOneLeft ? ' stk-tray-warn-box' : ''));
      return '<div class="stk-hud stk-panel">' +
        '<div class="stk-hud-row">' +
        '<span class="stk-hud-item">🌸 ' + esc(tf('剩余 {0}/{1}', [remaining, s.totalCards])) + '</span>' +
        '<span class="stk-hud-item">📊 ' + esc(tf('峰值 {0}', [s.maxTray])) + '</span>' +
        '<span class="stk-score-pill">👑 ' + esc(s.score) + '</span>' +
        '</div>' +
        '<div class="stk-goal-line">⭐ ' + esc(tf('卡槽峰值 ≤{0} 张得 3 星 · ≤{1} 张得 2 星', [activeLevel.star3Tray, activeLevel.star2Tray])) + '</div>' +
        '<div class="stk-progress"><div class="stk-progress-bar" style="width:' + pct.toFixed(1) + '%;"></div></div>' +
        '</div>' +
        '<div class="' + boardClass + '" data-stk-board="1">' + cardsHtml + '</div>' +
        '<div class="stk-tray-section">' +
        '<div class="stk-tray-head"><span>🎴 ' + esc(tf('卡槽 {0}/{1}', [visualTray.length, limit])) + '</span>' +
        '<span class="' + (warnOneLeft ? 'stk-tray-warn' : '') + '">' + esc(warnOneLeft ? tr('只剩 1 格！小心塞满') : tr('5 格卡槽')) + '</span></div>' +
        '<div class="' + trayBoxClass + '" style="grid-template-columns:repeat(' + limit + ',minmax(0,1fr));">' + slotBoxes +
        (showPlus100 ? '<div class="stk-plus-float">+100</div>' : '') + '</div>' +
        '<div class="stk-hints"><span class="stk-hint-pill">👆 ' + esc(tr('点击亮色花牌')) + '</span><span class="stk-hint-pill">✨ ' + esc(tr('凑三张自动消除')) + '</span></div>' +
        '</div>' +
        '<div class="stk-actions">' +
        '<div class="stk-actions-row">' +
        '<button type="button" class="stk-btn-secondary" data-stk-action="restart" ' + (isSettling || startingLevelId ? 'disabled' : '') + '>🔄 ' + esc(tr('重开本局')) + '</button>' +
        '<button type="button" class="stk-btn-secondary" data-stk-action="back-levels">🔙 ' + esc(tr('返回选关')) + '</button>' +
        '</div>' +
        '<button type="button" class="stk-btn-danger" data-stk-action="early-settle" ' + (isSettling || s.won || s.lost ? 'disabled' : '') + '>🏁 ' + esc(tr('结束并结算')) + '</button>' +
        '</div>';
    }

    function layoutBoardCards() {
      if (!session || phase !== 'play') return;
      var boardEl = root.querySelector('[data-stk-board]');
      if (!boardEl) return;
      var w = boardEl.clientWidth || 320;
      var h = boardEl.clientHeight || 420;
      var pad = 14;
      var side = Math.max(120, Math.min(w - pad * 2, h - pad * 2));
      var ox = (w - side) / 2;
      var oy = (h - side) / 2;
      var half = side / 10;
      var cs = half * 2;
      var nodes = boardEl.querySelectorAll('.stk-card');
      for (var i = 0; i < nodes.length; i += 1) {
        var el = nodes[i];
        var card = session.cards[Number(el.getAttribute('data-card-id'))];
        if (!card) continue;
        var left = ox + card.x * half;
        var top = oy + card.y * half + card.layer * 1.1;
        var zIndex = 10 + card.layer * 20 + Math.min(5, card.y);
        el.style.left = left.toFixed(2) + 'px';
        el.style.top = top.toFixed(2) + 'px';
        el.style.width = cs.toFixed(2) + 'px';
        el.style.height = cs.toFixed(2) + 'px';
        el.style.zIndex = String(zIndex);
        var iconEl = el.querySelector('.stk-card-icon');
        var nameEl = el.querySelector('.stk-card-name');
        if (iconEl) iconEl.style.fontSize = Math.max(15, Math.round(cs * 0.43)) + 'px';
        if (nameEl) nameEl.style.fontSize = Math.max(8, Math.min(11, Math.round(cs * 0.18))) + 'px';
      }
    }

    function howToRow(icon, title, desc) {
      return '<div class="stk-howto-item"><div class="stk-howto-icon">' + icon + '</div><div>' +
        '<div class="stk-howto-title">' + esc(title) + '</div><div class="stk-howto-desc">' + esc(desc) + '</div></div></div>';
    }

    function howToHtml() {
      var limit = trayLimit();
      var demoCells = '';
      for (var i = 0; i < limit; i += 1) {
        demoCells += '<div class="stk-tray-preview-cell"' + (i === limit - 1 ? ' style="border-color:rgba(255,120,100,.85);"' : '') + '>' +
          (i < 2 ? '🌻' : '') + '</div>';
      }
      var legend = '';
      for (var t = 0; t < TYPE_COUNT; t += 1) {
        legend += '<div class="stk-type-item"><span>' + (TYPE_VISUALS[t] || TYPE_VISUALS[0]).icon + '</span>' + esc(tr(typeZhName(t))) + '</div>';
      }
      return '<div class="stk-modal-backdrop" data-mgh-modal="1" data-stk-backdrop="help">' +
        '<div class="stk-modal">' +
        '<div class="stk-modal-title">' + esc(tr('玩法说明')) + '</div>' +
        '<div class="stk-modal-sub">' + esc(tr('点击花牌入槽，三张同款消除')) + '</div>' +
        '<div class="stk-demo-row"><div class="stk-demo-card">🌸</div><div class="stk-demo-card">🌸</div><div class="stk-demo-card">🌸</div>' +
        '<span style="font-weight:900;color:var(--stk-gold);margin-left:4px;">→ +100</span></div>' +
        '<div class="stk-howto-list">' +
        howToRow('👆', tr('只点亮着的上层花牌'), tr('被上层压住的花牌会变暗，先移开上面的牌才能点击')) +
        howToRow('🎴', tr('凑满三张自动消除'), tf('点击的花牌飞入底部 {0} 个卡槽，同款凑齐 3 张立即消除并得 100 分', [limit])) +
        howToRow('⚠️', tr('别让卡槽塞满'), tf('卡槽一共 {0} 格，塞满且没凑成三张就会失败；清空全部花牌即可通关', [limit])) +
        howToRow('⭐', tr('星级与奖励'), tr('通关得 1 星，卡槽峰值越少星级越高；通关可领金币、花种与星辰，每日奖励次数有限')) +
        '</div>' +
        '<div class="stk-tray-preview"><div style="font-size:10.5px;font-weight:800;color:var(--stk-gold);">' +
        esc(tf('卡槽容量：{0} 格（剩 1 格时亮起警示）', [limit])) + '</div><div class="stk-tray-preview-boxes">' + demoCells + '</div></div>' +
        '<div class="stk-type-legend">' + legend + '</div>' +
        '<button type="button" class="stk-btn-primary" data-stk-action="close-modal">' + esc(tr('知道了，开始叠牌')) + '</button>' +
        '</div></div>';
    }

    function rewardDetailsHtml(rewards) {
      if (!rewards || typeof rewards !== 'object') return '';
      var items = [];
      if (Number(rewards.coins) > 0) items.push('🪙 +' + Number(rewards.coins));
      if (Number(rewards.stardust) > 0) items.push('✨ +' + Number(rewards.stardust));
      if (Array.isArray(rewards.seeds)) {
        rewards.seeds.forEach(function (s) {
          if (s && Number(s.quantity) > 0) items.push('🌱 ' + flowerName(s.flowerKey) + '×' + Number(s.quantity));
        });
      }
      if (Array.isArray(rewards.items)) {
        rewards.items.forEach(function (it) {
          if (it && Number(it.quantity) > 0) items.push('🧪 ' + itemName(it.itemKey) + '×' + Number(it.quantity));
        });
      }
      if (Array.isArray(rewards.collectibles)) {
        rewards.collectibles.forEach(function (c) {
          if (c && Number(c.quantity) > 0) items.push('🎁 ' + (c.name || c.itemKey) + '×' + Number(c.quantity));
        });
      }
      if (!items.length) return '';
      var badges = items.map(function (txt) { return '<span class="stk-reward-badge">' + esc(txt) + '</span>'; }).join('');
      return '<div class="stk-rewards-box"><div class="stk-rewards-title">' + esc(tr('花园奖励')) + '</div><div class="stk-rewards-list">' + badges + '</div></div>';
    }

    function resultOverlayHtml() {
      var res = settleResult || {};
      var won = !!res.won;
      var stars = Number(res.stars) || 0;
      var starHtml = '';
      for (var i = 1; i <= 3; i += 1) starHtml += '<span class="' + (won && i <= stars ? 'on' : '') + '">★</span>';
      var title = won ? tr('花牌清空！') : (res.lost ? tr('卡槽塞满了') : tr('本局已结算'));
      var tip = won ? '' : '<div class="stk-modal-sub" style="margin:6px 0;">' +
        esc(res.lost ? tf('已清除 {0}/{1} 张花牌，卡槽满了且没凑成三张', [res.clearedCount || 0, res.totalCards || 0]) : tr('本局未通关，已按当前消除进度结算。')) + '</div>';

      var rewardArea = rewardDetailsHtml(res.rewards);
      if (!rewardArea && won) {
        rewardArea = '<div class="stk-modal-sub" style="margin:8px 0;">' +
          esc(res.capped ? tr('今日奖励次数已用完，明天再来领取奖励吧') : tr('本局没有额外奖励')) + '</div>';
      }

      var nextId = res.progress && res.progress.nextLevelId;
      var nextBtn = '';
      if (won && nextId && nextId !== Number(activeLevel && activeLevel.id)) {
        nextBtn = '<button type="button" class="stk-btn-primary" style="margin-top:8px;" data-stk-action="next-level" data-level-id="' + esc(nextId) + '">▶ ' + esc(tr('下一关')) + '</button>';
      }

      return '<div class="stk-modal-backdrop" data-mgh-modal="1">' +
        '<div class="stk-modal">' +
        '<div class="stk-modal-title">' + (won ? '🎉 ' : '') + esc(title) + '</div>' +
        '<div class="stk-result-stars">' + starHtml + '</div>' +
        '<div class="stk-result-stats">' +
        '<div class="stk-result-stat"><div class="stk-result-stat-label">' + esc(tr('本局分数')) + '</div><div class="stk-result-stat-val">' + esc(res.score || 0) + '</div></div>' +
        '<div class="stk-result-stat"><div class="stk-result-stat-label">' + esc(tr('消除组数')) + '</div><div class="stk-result-stat-val">' + esc(res.triples || 0) + '</div></div>' +
        '<div class="stk-result-stat"><div class="stk-result-stat-label">' + esc(tr('卡槽峰值')) + '</div><div class="stk-result-stat-val">' + esc(tf('{0} 张', [res.maxTray || 0])) + '</div></div>' +
        '</div>' + tip + rewardArea + nextBtn +
        '<div class="stk-modal-actions">' +
        '<button type="button" class="stk-btn-secondary" data-stk-action="restart">↻ ' + esc(won ? tr('再玩一次') : tr('再试一次')) + '</button>' +
        '<button type="button" class="stk-btn-secondary" data-stk-action="back-levels">' + esc(tr('返回选关')) + '</button>' +
        '</div></div></div>';
    }

    function overlaysHtml() {
      if (isSettling) {
        return '<div class="stk-modal-backdrop" data-mgh-modal="1"><div class="stk-modal" style="max-width:280px;">' +
          '<div class="stk-spinner" style="margin:0 auto 12px;"></div><div style="font-size:13px;font-weight:700;">' + esc(tr('正在结算花园奖励…')) + '</div></div></div>';
      }
      if (settleResult) return resultOverlayHtml();
      if (settleError) {
        return '<div class="stk-modal-backdrop" data-mgh-modal="1"><div class="stk-modal">' +
          '<div class="stk-modal-title">' + esc(tr('结算未完成')) + '</div>' +
          '<div class="stk-modal-sub" style="margin:10px 0;">' + esc(settleError) + '</div>' +
          '<div class="stk-modal-actions">' +
          '<button type="button" class="stk-btn-primary" data-stk-action="retry-settle">' + esc(tr('重试结算')) + '</button>' +
          '<button type="button" class="stk-btn-secondary" data-stk-action="back-levels">' + esc(tr('返回选关')) + '</button>' +
          '</div></div></div>';
      }
      if (modal === 'help') return howToHtml();
      if (modal === 'confirm-early' && session) {
        var s = session.state;
        return '<div class="stk-modal-backdrop" data-mgh-modal="1" data-stk-backdrop="confirm">' +
          '<div class="stk-modal"><div class="stk-modal-title">' + esc(tr('提前结束本局？')) + '</div>' +
          '<div class="stk-modal-sub" style="margin:12px 0;line-height:1.6;">' +
          esc(tf('当前已清除 {0}/{1} 张花牌，得分 {2}。主动结束将按当前进度结算，未清空全部花牌将判为未通关。', [s.clearedCount, s.totalCards, s.score])) +
          '</div><div class="stk-modal-actions">' +
          '<button type="button" class="stk-btn-secondary" data-stk-action="close-modal">' + esc(tr('继续游戏')) + '</button>' +
          '<button type="button" class="stk-btn-primary" data-stk-action="confirm-early">' + esc(tr('确认结算')) + '</button>' +
          '</div></div></div>';
      }
      return '';
    }

    function render() {
      if (disposed) return;
      root.innerHTML = subbarHtml() + (phase === 'play' ? playHtml() : levelListHtml()) + overlaysHtml();
      if (phase === 'play') layoutBoardCards();
    }

    function scheduleAutoSettle(delay, rt) {
      later(function () {
        if (rt !== roundToken || !session || settleResult || isSettling || settleError) return;
        if (session.state.won || session.state.lost) settleNow();
      }, delay);
    }

    function handleCardClick(btnEl) {
      if (!session || phase !== 'play') return;
      if (settleResult || isSettling || settleError || locked || modal) return;
      var id = Number(btnEl.getAttribute('data-card-id'));
      var s = session.state;
      if (s.lost) {
        toast(tr('卡槽已满，无法再放入花牌'), true);
        shakeElement(btnEl);
        return;
      }
      if (s.won || !Number.isInteger(id) || id < 0 || id >= session.cards.length || s.cleared[id]) return;

      if (session.isBlocked(id)) {
        shakeElement(btnEl);
        toast(tr('这张牌被上层压住啦，先移开上层的牌'), false);
        return;
      }

      var limit = trayLimit();
      var fromRect = btnEl.getBoundingClientRect ? btnEl.getBoundingClientRect() : null;
      var out = session.click(id);
      if (!out.valid) return;

      // 只有被本地引擎接受的合法点击才记录进 moves
      moves.push({ card: id });
      var rt = roundToken;
      var slotNodes = root.querySelectorAll('.stk-tray-slot');
      var targetSlot = slotNodes[Math.min(out.insertAt, limit - 1)] || slotNodes[0];
      var toRect = targetSlot && targetSlot.getBoundingClientRect ? targetSlot.getBoundingClientRect() : null;
      flyCard(fromRect, toRect, out.type);

      if (out.tripleCleared) {
        visualTray = out.trayAfterInsert.slice();
        clearingSet = {};
        for (var k = 0; k < out.clearedIndexes.length; k += 1) clearingSet[out.clearedIndexes[k]] = true;
        showPlus100 = true;
        locked = true;
        render();
        later(function () {
          if (rt !== roundToken || !session) return;
          visualTray = session.state.tray.slice();
          clearingSet = {};
          showPlus100 = false;
          lastInsertAt = -1;
          locked = false;
          render();
          if (session.state.won || session.state.lost) scheduleAutoSettle(350, rt);
        }, 310);
      } else {
        visualTray = out.trayFinal.slice();
        clearingSet = {};
        showPlus100 = false;
        lastInsertAt = out.insertAt;
        render();
        if (out.lost || out.won) {
          locked = true;
          scheduleAutoSettle(620, rt);
        }
      }
    }

    function onClick(e) {
      if (disposed) return;
      var target = e.target;
      if (target && target.getAttribute && target.getAttribute('data-stk-backdrop')) {
        var which = target.getAttribute('data-stk-backdrop');
        if ((which === 'help' && modal === 'help') || (which === 'confirm' && modal === 'confirm-early')) {
          modal = null;
          render();
        }
        return;
      }
      if (!target || !target.closest) return;
      var el = target.closest('[data-stk-action]');
      if (!el || !containerEl.contains(el)) return;
      var action = el.getAttribute('data-stk-action');

      if (action === 'help') {
        modal = 'help';
        render();
      } else if (action === 'close-modal') {
        modal = null;
        render();
      } else if (action === 'reload') {
        loadConfig(false);
      } else if (action === 'chapter') {
        selectedChapter = Number(el.getAttribute('data-idx')) || 0;
        userPickedChapter = true;
        render();
      } else if (action === 'start-level') {
        startLevel(Number(el.getAttribute('data-level-id')));
      } else if (action === 'card') {
        handleCardClick(el);
      } else if (action === 'restart') {
        if (activeLevel) startLevel(activeLevel.id);
      } else if (action === 'back-levels') {
        goLevels();
      } else if (action === 'early-settle') {
        if (session && !session.state.won && !session.state.lost && !isSettling) {
          modal = 'confirm-early';
          render();
        }
      } else if (action === 'confirm-early' || action === 'retry-settle') {
        settleNow();
      } else if (action === 'next-level') {
        var nid = Number(el.getAttribute('data-level-id'));
        if (nid) startLevel(nid);
      }
    }

    function onKeyDown(e) {
      if (e.key !== 'Escape') return;
      if (isSettling || settleResult || settleError) {
        e.preventDefault();
        return;
      }
      if (modal) {
        e.preventDefault();
        e.stopPropagation();
        modal = null;
        render();
      }
    }

    function onResize() {
      layoutBoardCards();
    }

    function onLangChange() {
      render();
    }

    containerEl.addEventListener('click', onClick);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    window.addEventListener('bloom-lang-change', onLangChange);

    render();
    loadConfig(false);

    return function cleanup() {
      disposed = true;
      roundToken += 1;
      clearAllTimers();
      clearFlyNodes();
      containerEl.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('bloom-lang-change', onLangChange);
      if (localToastTimer) clearTimeout(localToastTimer);
      if (localToastEl && localToastEl.parentNode) localToastEl.parentNode.removeChild(localToastEl);
      localToastEl = null;
      if (root.parentNode) root.parentNode.removeChild(root);
    };
  }

  var definition = {
    titleZh: '花牌叠叠消',
    titleEn: 'Flower Stack',
    descZh: '轻点未被压住的牌放入卡槽，三张同花色消除；新难度仅 5 格卡槽，小心塞满！',
    descEn: 'Tap uncovered tiles into your tray and match 3 of a kind to clear. The new hard mode gives only 5 tray slots—plan carefully or fill up!',
    icon: '🎴',
    mount: mount,
  };

  EngineApi.LOCAL_EN = LOCAL_EN;
  window.BTStackEngine = EngineApi;

  function doRegister(hub) {
    if (hub && typeof hub.register === 'function') {
      hub.register('stack', definition);
      return true;
    }
    return false;
  }

  if (!doRegister(window.BTMiniGames)) {
    window.BTMiniGamesPending = window.BTMiniGamesPending || [];
    var pendingEntry = function (hub) { doRegister(hub || window.BTMiniGames); };
    pendingEntry[0] = 'stack';
    pendingEntry[1] = definition;
    pendingEntry.id = 'stack';
    pendingEntry.key = 'stack';
    pendingEntry.def = definition;
    window.BTMiniGamesPending.push(pendingEntry);
  }
})();
