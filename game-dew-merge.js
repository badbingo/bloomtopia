// Bloomtopia — 花露合成（Dew Merge）客户端实现
// 纯引擎与 bloomtopia-server/src/minigame/merge-engine.ts 逐位一致；支持 Node require 直接测试。
(function (root, factory) {
  const engine = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = engine;
  }
  if (root && typeof root === 'object') {
    root.BTDewMergeEngine = engine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function buildDewMergeEngine() {
  'use strict';

  const MERGE_SIZE = 4;
  const MERGE_CELLS = MERGE_SIZE * MERGE_SIZE;
  const MERGE_MAX_TIER = 10;
  const MERGE_WILD = -1;
  const MERGE_ROCK = -2;
  const MERGE_SPAWN_ROLL = 10;
  const MERGE_WILD_SPAWN_PERCENT = 6;
  const MERGE_WILD_PITY_SPAWNS = 12;
  const MERGE_BIG_MERGE_THRESHOLD = 3;
  const MERGE_MOVES_BONUS_PER_MOVE = 20;

  // 方向编码：0 上 / 1 下 / 2 左 / 3 右
  const DIRECTIONS = Object.freeze({ UP: 0, DOWN: 1, LEFT: 2, RIGHT: 3 });

  const MERGE_TIER_NAMES = ['花露', '花苞', '初蕊', '绽花', '灵花', '星花', '月华', '曦光', '云华', '花神'];

  function mergeScoreForTier(tier) {
    if (tier < 1) return 0;
    return 10 * Math.pow(2, tier - 1);
  }

  function minScoreToReachTier(targetTier) {
    if (targetTier <= 2) return 0;
    return (targetTier - 1) * 10 * Math.pow(2, targetTier - 2);
  }

  class Rng {
    constructor(seed) {
      const s = Number(seed) >>> 0;
      this.state = s === 0 ? 0x9e3779b9 : s;
    }

    next() {
      let x = this.state;
      x ^= x << 13;
      x >>>= 0;
      x ^= x >>> 17;
      x ^= x << 5;
      x >>>= 0;
      this.state = x;
      return x >>> 0;
    }

    int(n) {
      if (n <= 1) return 0;
      return this.next() % n;
    }
  }

  function emptyIndexes(cells) {
    const out = [];
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] === 0) out.push(i);
    }
    return out;
  }

  function canMerge(a, b) {
    if (a === MERGE_WILD && b === MERGE_WILD) return false;
    if (a === MERGE_WILD) return b > 0 && b < MERGE_MAX_TIER;
    if (b === MERGE_WILD) return a > 0 && a < MERGE_MAX_TIER;
    return a > 0 && a === b && a < MERGE_MAX_TIER;
  }

  function mergedTier(a, b) {
    if (a === MERGE_WILD) return b + 1;
    if (b === MERGE_WILD) return a + 1;
    return a + 1;
  }

  function mergeSourceTier(a, b) {
    if (a === MERGE_WILD) return b;
    if (b === MERGE_WILD) return a;
    return a;
  }

  function spawnTile(cells, rng, wildAllowed, wildPity) {
    const empties = emptyIndexes(cells);
    if (empties.length === 0) return { index: -1, tier: 0 };
    const index = empties[rng.int(empties.length)];
    const roll = rng.int(100);
    let tier = 1;
    const forceWild = wildAllowed && wildPity != null && wildPity.since >= MERGE_WILD_PITY_SPAWNS;
    if (forceWild || (wildAllowed && roll < MERGE_WILD_SPAWN_PERCENT)) {
      tier = MERGE_WILD;
    } else if (roll < MERGE_WILD_SPAWN_PERCENT + MERGE_SPAWN_ROLL) {
      tier = 2;
    }
    if (wildPity) {
      if (tier === MERGE_WILD) wildPity.since = 0;
      else wildPity.since += 1;
    }
    cells[index] = tier;
    return { index, tier };
  }

  function createMergeBoard(seed, startTiles, obstacles = []) {
    const rng = new Rng(seed);
    const cells = new Array(MERGE_CELLS).fill(0);
    for (const idx of obstacles || []) {
      if (Number.isInteger(idx) && idx >= 0 && idx < MERGE_CELLS) cells[idx] = MERGE_ROCK;
    }
    const free = cells.filter((v) => v === 0).length;
    const count = Math.max(0, Math.min(free, Math.floor(startTiles)));
    for (let k = 0; k < count; k += 1) {
      if (spawnTile(cells, rng, false).index < 0) break;
    }
    return { cells, rng };
  }

  function lineIndexes(dir, n) {
    const idx = [];
    for (let k = 0; k < MERGE_SIZE; k += 1) {
      if (dir === 0) idx.push(k * MERGE_SIZE + n);
      else if (dir === 1) idx.push((MERGE_SIZE - 1 - k) * MERGE_SIZE + n);
      else if (dir === 2) idx.push(n * MERGE_SIZE + k);
      else idx.push(n * MERGE_SIZE + (MERGE_SIZE - 1 - k));
    }
    return idx;
  }

  function maxTierOf(cells) {
    let m = 0;
    for (const v of cells) if (v > m) m = v;
    return m;
  }

  function applyMergeMove(cells, rng, move, wildEnabled = true, wildPity) {
    const out = {
      valid: false,
      gainedScore: 0,
      merges: 0,
      comboCount: 0,
      bigMerge: false,
      createdTiers: [],
      wildMerges: 0,
      spawnedIndex: -1,
      spawnedTier: 0,
      maxTier: maxTierOf(cells),
      cells,
    };
    const dir = Number(move == null ? undefined : move.dir);
    if (!Number.isInteger(dir) || dir < 0 || dir > 3) return out;

    let changed = false;
    let gained = 0;
    let merges = 0;
    let wildMerges = 0;
    const createdTiers = [];

    for (let n = 0; n < MERGE_SIZE; n += 1) {
      const idx = lineIndexes(dir, n);
      let segStart = 0;
      for (let k = 0; k <= MERGE_SIZE; k += 1) {
        const isWall = k === MERGE_SIZE || cells[idx[k]] === MERGE_ROCK;
        if (!isWall) continue;
        const segLen = k - segStart;
        if (segLen > 0) {
          const segIdx = idx.slice(segStart, k);
          const values = segIdx.map((i) => cells[i]).filter((v) => v !== 0);
          const merged = [];
          let i = 0;
          while (i < values.length) {
            if (i + 1 < values.length && canMerge(values[i], values[i + 1])) {
              const t = mergeSourceTier(values[i], values[i + 1]);
              const result = mergedTier(values[i], values[i + 1]);
              merged.push(result);
              createdTiers.push(result);
              if (values[i] === MERGE_WILD || values[i + 1] === MERGE_WILD) wildMerges += 1;
              merges += 1;
              gained += Math.floor((mergeScoreForTier(t) * (merges + 3)) / 4);
              i += 2;
            } else {
              merged.push(values[i]);
              i += 1;
            }
          }
          while (merged.length < segLen) merged.push(0);
          for (let m = 0; m < segLen; m += 1) {
            if (cells[segIdx[m]] !== merged[m]) {
              cells[segIdx[m]] = merged[m];
              changed = true;
            }
          }
        }
        segStart = k + 1;
      }
    }

    if (!changed) return out;

    const bigMerge = merges >= MERGE_BIG_MERGE_THRESHOLD;
    if (bigMerge) gained += Math.floor(gained / 2);

    out.valid = true;
    out.gainedScore = gained;
    out.merges = merges;
    out.comboCount = merges >= 2 ? 1 : 0;
    out.bigMerge = bigMerge;
    out.createdTiers = createdTiers;
    out.wildMerges = wildMerges;
    const spawned = spawnTile(cells, rng, wildEnabled, wildPity);
    out.spawnedIndex = spawned.index;
    out.spawnedTier = spawned.tier;
    out.maxTier = maxTierOf(cells);
    return out;
  }

  function replayMergeLevel(seed, moves, maxMoves, objectives, startTiles, options = {}) {
    const obstacles = (options && options.obstacles) || [];
    const wildEnabled = !options || options.wildEnabled !== false;
    const { cells, rng } = createMergeBoard(seed, startTiles, obstacles);
    let score = 0;
    let merges = 0;
    let comboCount = 0;
    let bigMergeCount = 0;
    let wildMergeCount = 0;
    let movesUsed = 0;
    let maxTier = maxTierOf(cells);
    const collectCounts = new Array(MERGE_MAX_TIER + 1).fill(0);
    const wildPity = { since: 0 };
    const limit = Math.max(0, maxMoves);
    for (const move of moves || []) {
      if (movesUsed >= limit) break;
      const outcome = applyMergeMove(cells, rng, move, wildEnabled, wildPity);
      if (!outcome.valid) continue;
      movesUsed += 1;
      score += outcome.gainedScore;
      merges += outcome.merges;
      comboCount += outcome.comboCount;
      if (outcome.bigMerge) bigMergeCount += 1;
      wildMergeCount += outcome.wildMerges;
      for (const t of outcome.createdTiers) {
        if (t > 0 && t <= MERGE_MAX_TIER) collectCounts[t] += 1;
      }
      if (outcome.maxTier > maxTier) maxTier = outcome.maxTier;
    }

    const objectiveProgress = (objectives || []).map((obj) => {
      let progress = 0;
      if (obj.kind === 'REACH') progress = maxTier;
      else if (obj.kind === 'SCORE') progress = score;
      else if (obj.kind === 'MERGES') progress = merges;
      else if (obj.kind === 'COMBO') progress = comboCount;
      else if (obj.kind === 'COLLECT') progress = collectCounts[obj.tier ?? 0] ?? 0;
      else if (obj.kind === 'WILDMERGE') progress = wildMergeCount;
      const item = {
        kind: obj.kind,
        count: obj.count,
        progress,
        done: progress >= obj.count,
      };
      if (obj.kind === 'COLLECT') item.tier = obj.tier ?? 0;
      return item;
    });
    const objectivesMet = objectiveProgress.every((o) => o.done);
    const movesBonus = objectivesMet
      ? Math.max(0, limit - movesUsed) * MERGE_MOVES_BONUS_PER_MOVE
      : 0;

    return {
      score: score + movesBonus,
      movesUsed,
      merges,
      comboCount,
      bigMergeCount,
      wildMergeCount,
      collectCounts,
      movesBonus,
      maxTier,
      objectives: objectiveProgress,
      objectivesMet,
      cells,
    };
  }

  // 只模拟方向压缩（不生成新块、不消耗随机数），用于检测是否还有合法移动
  function directionChangesBoard(cells, dir) {
    const work = cells.slice();
    let changed = false;
    for (let n = 0; n < MERGE_SIZE; n += 1) {
      const idx = lineIndexes(dir, n);
      let segStart = 0;
      for (let k = 0; k <= MERGE_SIZE; k += 1) {
        const isWall = k === MERGE_SIZE || work[idx[k]] === MERGE_ROCK;
        if (!isWall) continue;
        const segLen = k - segStart;
        if (segLen > 0) {
          const segIdx = idx.slice(segStart, k);
          const values = segIdx.map((i) => work[i]).filter((v) => v !== 0);
          const merged = [];
          let i = 0;
          while (i < values.length) {
            if (i + 1 < values.length && canMerge(values[i], values[i + 1])) {
              merged.push(mergedTier(values[i], values[i + 1]));
              i += 2;
            } else {
              merged.push(values[i]);
              i += 1;
            }
          }
          while (merged.length < segLen) merged.push(0);
          for (let m = 0; m < segLen; m += 1) {
            if (work[segIdx[m]] !== merged[m]) {
              work[segIdx[m]] = merged[m];
              changed = true;
            }
          }
        }
        segStart = k + 1;
      }
    }
    return changed;
  }

  function hasValidMove(cells) {
    if (!Array.isArray(cells)) return false;
    for (let dir = 0; dir < 4; dir += 1) {
      if (directionChangesBoard(cells, dir)) return true;
    }
    return false;
  }

  function computeStars(level, score, won) {
    if (!won) return 0;
    const s2 = Number(level && level.star2Score) || 0;
    const s3 = Number(level && level.star3Score) || 0;
    if (score >= s3) return 3;
    if (score >= s2) return 2;
    return 1;
  }

  function normalizeObjectiveProgress(obj, stats) {
    let progress = 0;
    if (obj.kind === 'REACH') progress = stats.maxTier;
    else if (obj.kind === 'SCORE') progress = stats.score;
    else if (obj.kind === 'MERGES') progress = stats.merges;
    else if (obj.kind === 'COMBO') progress = stats.comboCount;
    else if (obj.kind === 'COLLECT') {
      const idx = obj.tier ?? 0;
      progress = stats.collectCounts[idx] ?? 0;
    } else if (obj.kind === 'WILDMERGE') progress = stats.wildMergeCount;
    const item = {
      kind: obj.kind,
      count: obj.count,
      progress,
      done: progress >= obj.count,
    };
    if (obj.kind === 'COLLECT') item.tier = obj.tier ?? 0;
    return item;
  }

  class MergeSession {
    constructor(level, seed) {
      this.level = level || {};
      this.seed = Number(seed) >>> 0;
      this.maxMoves = Math.max(0, Math.floor(Number(this.level.moves) || 0));
      this.startTiles = Math.floor(Number(this.level.startTiles) || 2);
      this.obstacles = Array.isArray(this.level.obstacles) ? this.level.obstacles.slice() : [];
      this.wildEnabled = this.level.wild !== false;
      this.objectives = Array.isArray(this.level.objectives) ? this.level.objectives : [];

      const board = createMergeBoard(this.seed, this.startTiles, this.obstacles);
      this.cells = board.cells;
      this.rng = board.rng;
      this.wildPity = { since: 0 };
      this.score = 0;
      this.movesUsed = 0;
      this.merges = 0;
      this.comboCount = 0;
      this.bigMergeCount = 0;
      this.wildMergeCount = 0;
      this.collectCounts = new Array(MERGE_MAX_TIER + 1).fill(0);
      this.maxTier = maxTierOf(this.cells);
      this.moves = [];
    }

    get movesLeft() {
      return Math.max(0, this.maxMoves - this.movesUsed);
    }

    play(dir) {
      if (this.movesUsed >= this.maxMoves) {
        return {
          valid: false,
          gainedScore: 0,
          merges: 0,
          comboCount: 0,
          bigMerge: false,
          createdTiers: [],
          wildMerges: 0,
          spawnedIndex: -1,
          spawnedTier: 0,
          maxTier: this.maxTier,
          cells: this.cells,
        };
      }
      const outcome = applyMergeMove(this.cells, this.rng, { dir }, this.wildEnabled, this.wildPity);
      if (!outcome.valid) return outcome;

      const d = Number(dir);
      this.moves.push({ dir: d });
      this.movesUsed += 1;
      this.score += outcome.gainedScore;
      this.merges += outcome.merges;
      this.comboCount += outcome.comboCount;
      if (outcome.bigMerge) this.bigMergeCount += 1;
      this.wildMergeCount += outcome.wildMerges;
      for (const t of outcome.createdTiers) {
        if (t > 0 && t <= MERGE_MAX_TIER) this.collectCounts[t] += 1;
      }
      if (outcome.maxTier > this.maxTier) this.maxTier = outcome.maxTier;
      return outcome;
    }

    objectiveList() {
      return this.objectives.map((obj) => normalizeObjectiveProgress(obj, {
        maxTier: this.maxTier,
        score: this.score,
        merges: this.merges,
        comboCount: this.comboCount,
        collectCounts: this.collectCounts,
        wildMergeCount: this.wildMergeCount,
      }));
    }

    objectivesMet() {
      return this.objectiveList().every((o) => o.done);
    }

    movesBonus() {
      return this.objectivesMet() ? this.movesLeft * MERGE_MOVES_BONUS_PER_MOVE : 0;
    }

    settleScore() {
      return this.score + this.movesBonus();
    }

    won() {
      return this.objectivesMet();
    }

    stars() {
      return computeStars(this.level, this.settleScore(), this.won());
    }

    hasMovesAvailable() {
      return hasValidMove(this.cells);
    }

    replay() {
      return replayMergeLevelSafe(this);
    }
  }

  function replayMergeLevelSafe(session) {
    return replayMergeLevel(
      session.seed,
      session.moves,
      session.maxMoves,
      session.objectives,
      session.startTiles,
      { obstacles: session.obstacles, wildEnabled: session.wildEnabled },
    );
  }

  return {
    MERGE_SIZE,
    MERGE_CELLS,
    MERGE_MAX_TIER,
    MERGE_WILD,
    MERGE_ROCK,
    MERGE_SPAWN_ROLL,
    MERGE_WILD_SPAWN_PERCENT,
    MERGE_WILD_PITY_SPAWNS,
    MERGE_BIG_MERGE_THRESHOLD,
    MERGE_MOVES_BONUS_PER_MOVE,
    DIRECTIONS,
    MERGE_TIER_NAMES,
    Rng,
    mergeScoreForTier,
    minScoreToReachTier,
    canMerge,
    mergedTier,
    mergeSourceTier,
    spawnTile,
    createMergeBoard,
    applyMergeMove,
    replayMergeLevel,
    directionChangesBoard,
    hasValidMove,
    computeStars,
    MergeSession,
  };
});

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  (function initDewMergeUI() {
    'use strict';

    const E = window.BTDewMergeEngine;
    if (!E) return;

    const LEVEL_NAME_EN = {
      '初露': 'First Dew',
      '晨露': 'Morning Dew',
      '花露': 'Flower Dew',
      '清露': 'Clear Dew',
      '蜜露': 'Honey Dew',
      '凝露': 'Condensed Dew',
      '星露': 'Star Dew',
      '月露': 'Moon Dew',
      '云露': 'Cloud Dew',
      '霜露': 'Frost Dew',
      '初蕊': 'Young Bud',
      '含苞': 'Budding',
      '绽蕊': 'Blooming',
      '吐芳': 'Fragrant Bloom',
      '幽香': 'Soft Scent',
      '清芳': 'Fresh Scent',
      '雅韵': 'Grace',
      '婉风': 'Gentle Breeze',
      '柔漪': 'Soft Ripples',
      '流霞': 'Sunset Glow',
      '浮光': 'Shimmering Light',
      '织锦': 'Brocade',
      '拾翠': 'Emerald Pick',
      '凝香': 'Rich Aroma',
      '照影': 'Reflection',
      '听雨': 'Listening Rain',
      '揽月': 'Moon Embrace',
      '栖霞': 'Rosy Clouds',
      '听雪': 'Snow Listening',
      '望舒': 'Moonlight',
      '扶摇': 'Soaring Wind',
      '归燕': 'Returning Swallow',
      '折柳': 'Willow Twig',
      '春信': 'Spring Herald',
      '夏萤': 'Summer Firefly',
      '秋声': 'Autumn Whisper',
      '冬藏': 'Winter Stillness',
      '曦光': 'Dawn Light',
      '暮色': 'Dusk',
      '花神': 'Flora',
    };

    const LOCAL_EN = {
      '花露合成': 'Dew Merge',
      '玩法': 'Rules',
      '第 {0} 关': 'Level {0}',
      '关卡 {0} / {1} 已解锁': '{0} / {1} unlocked',
      '总星数': 'Total Stars',
      '今日奖励 {0}/{1}': 'Daily rewards {0}/{1}',
      '今日奖励进度 {0}/{1}': 'Daily rewards {0}/{1}',
      '虹露关': 'Wild Dew',
      '苔石关': 'Rocks',
      '正在加载关卡…': 'Loading levels…',
      '重试': 'Retry',
      '加载失败，请检查网络后重试': 'Failed to load. Check your connection and retry.',
      '花露合成暂未开放，请稍后再来': 'Dew Merge is temporarily closed. Please come back later.',
      '通关上一关解锁下一关': 'Clear a level to unlock the next',
      '通关上一关后解锁': 'Clear the previous level to unlock',
      '点击解锁的关卡开始挑战': 'Tap an unlocked level to start',
      '开局中…': 'Starting…',
      '开局失败，请稍后重试': 'Could not start level. Please try again.',
      '返回选关': 'Levels',
      '返回关卡列表': 'Levels',
      '剩余步数': 'Moves Left',
      '当前得分': 'Score',
      '目标达成！点此结算': 'Goal Reached! Settle',
      '点此结算': 'Settle Now',
      '继续合成冲星': 'Keep Merging for Stars',
      '重开': 'Restart',
      '重新开始本关？': 'Restart this level?',
      '将放弃当前未结算进度并重新开局，本局不会发放奖励。': 'Current unsettled progress will be abandoned with no rewards.',
      '取消': 'Cancel',
      '确认重开': 'Restart',
      '滑动棋盘、按方向键或点击下方按钮移动': 'Swipe the board, press arrow keys, or tap the buttons below',
      '预计结算': 'Est. Settle',
      '剩余步奖励 +{0}': 'Moves bonus +{0}',
      '2★{0} 3★{1}': '2★{0} 3★{1}',
      '目标分数': 'Target Score',
      '达到分数': 'Reach Score',
      '合成次数': 'Merges',
      '达成连击': 'Combos',
      '连击次数': 'Combos',
      '虹露合成': 'Wild Dew Merges',
      '虹露': 'Wild Dew',
      '虹露 · 万能花露': 'Wild Dew · Universal',
      '苔石': 'Moss Rock',
      '收集 {0}': 'Collect {0}',
      '合成 {0}': 'Merge {0}',
      '当前最高：{0}': 'Highest: {0}',
      '已达成': 'Done',
      '大合成 ×{0} · 本步 +50%': 'Big Merge ×{0} · +50%',
      '连击 ×{0} 对！': 'Combo ×{0} pairs!',
      '巧用虹露可合成任意花露': 'Tip: Wild Dew merges with any flower dew',
      '目标达成！现在结算可得 {0} 分（含剩余步奖励 +{1}）': 'Goal reached! Settle now for {0} pts (includes +{1} move bonus)',
      '也可继续滑动刷高分：每多用 1 步，剩余步奖励减少 20 分。': 'Or keep playing for higher score — each extra move uses 20 bonus pts.',
      '棋盘已无可合成移动，正在自动结算…': 'No moves left on the board — auto-settling…',
      '步数已用完，正在自动结算…': 'Out of moves — auto-settling…',
      '结算中…': 'Settling…',
      '正在结算，请稍候…': 'Settling your run…',
      '结算未完成': 'Settlement Incomplete',
      '重新结算': 'Retry Settle',
      '过关啦！': 'Level Clear!',
      '挑战未完成': 'Not Cleared Yet',
      '再试一次，调整合成路线吧': 'Try again and plan a new merge route!',
      '本局得分': 'Score',
      '步数 {0}/{1}': 'Moves {0}/{1}',
      '最高花露：{0}': 'Highest Dew: {0}',
      '基础分 {0} + 剩余步奖励 {1}': 'Base {0} + Bonus {1}',
      '2 星线 {0} · 3 星线 {1}': '2★ at {0} · 3★ at {1}',
      '获得奖励': 'Rewards Earned',
      '今日奖励次数已用完，仍可继续挑战刷新记录': 'Daily reward cap reached — you can still play for higher scores',
      '本局无额外奖励，继续冲击更高星级吧': 'No extra rewards this run — aim for more stars!',
      '本局未通关，通关后可获得金币与花种奖励': 'Clear the level to earn coins and seed rewards',
      '再来一局': 'Play Again',
      '下一关': 'Next Level',
      '玩法说明': 'How to Play',
      '我知道了': 'Got it',
      '基础 2048 合成': '2048-style Merging',
      '滑动让花露移动：相同等级（1~10 级）的两颗花露相撞合成更高一级，每颗每步最多参与一次合成。每次有效滑动后随机落下 1 颗新花露（多数为 1 级，部分直接是 2 级）；无效滑动不落子。': 'Swipe to move dew drops: two equal tiers (1–10) merge up one tier, each tile merging at most once per move. Every valid swipe spawns one new tile (mostly tier 1, sometimes tier 2); invalid swipes spawn nothing.',
      '虹露万能花露': 'Wild Dew (Rainbow)',
      '七彩虹露可与 1~9 级任意花露合成并使其升 1 级（10 级满级不再合成），两颗虹露不会互相合成。第 4 关起出现（前 3 关无虹露），落子时有 6% 概率出现；若连续 12 次落子没出虹露，下一次落子必出虹露保底。': 'The rainbow Wild Dew merges with any tier 1–9 tile to raise it by 1 (tier 10 is max and does not merge), and two Wild Dews never merge with each other. Appears from level 4 (not in levels 1–3) with a 6% spawn chance; after 12 consecutive spawns without Wild Dew, the next spawn is guaranteed to be Wild Dew.',
      '苔石障碍': 'Moss Rocks',
      '灰绿苔石不可移动也不可合成，会把所在行或列切成若干段，各段独立压缩合成。前 5 关没有苔石，第 6 关起按关卡布局出现。': 'Moss rocks cannot move or merge. They split a row or column into separate segments that compress independently. Levels 1–5 have none; rocks appear from level 6 with level-specific layouts.',
      '目标类型说明': 'Objective Types',
      '合成指定花露（REACH）：最高花露等级达到目标等级': 'REACH: Reach the target maximum flower dew tier',
      '分数达标（SCORE）：累计合成得分达到目标分（不含剩余步奖励）': 'SCORE: Reach target merge score (before move bonus)',
      '合成次数（MERGES）/ 连击（COMBO）：完成指定次数合成，或达成指定次数「单步合成 ≥2 对」的连击': 'MERGES / COMBO: Perform N merges, or achieve N combo moves (2+ pairs merged in one swipe)',
      '收集花露（COLLECT）：通过「合成」获得指定数量对应等级的花露（开局与随机落下的不计入）': 'COLLECT: Create N tiles of a given tier via merging (initial and spawned tiles do not count)',
      '虹露合成（WILDMERGE）：使用虹露参与合成的次数达到目标': 'WILDMERGE: Complete N merges that involve Wild Dew',
      '计分与星级': 'Scoring & Stars',
      '合成源等级 t 得 10×2^(t-1) 基础分，一步内第 k 次合成再乘 (k+3)/4（向下取整）；一步合成 ≥3 对触发「大合成」本步总分 +50%。通关时剩余每步额外 +20 分；通关保底 1 星，总分达到 2 星、3 星分数线可拿 2~3 星。': 'Merging source tier t gives 10×2^(t-1) base points. The k-th merge in one swipe multiplies its points by (k+3)/4 (floored). Merging 3+ pairs in one swipe triggers a Big Merge for +50% of that move’s score. On a win, each remaining move adds +20 points. Clearing grants 1 star; reaching the level’s 2★ and 3★ thresholds grants 2–3 stars.',
      '奖励与重开': 'Rewards & Restart',
      '首次通关奖励最丰厚；已通关关卡重复通关有每日奖励次数上限，达到上限后仍可继续游玩刷新成绩但不发奖励。重开或返回选关会放弃本局未结算进度（不发奖励）。': 'First clears give the richest rewards. Repeat clears are limited by a daily reward cap (you can still play for high scores after it). Restarting or leaving the level list discards unsettled progress without rewards.',
      '种子': 'Seeds',
      '星级': 'Stars',
      '速生营养液': 'Growth Nutrient',
      '盛放精华': 'Bloom Essence',
      '速生肥料': 'Growth Fertilizer',
      '精美道具': 'Gift Item',
      '星辰': 'Stardust',
      '金币': 'Coins',
    };

    const TIER_NAMES_ZH = ['花露', '花苞', '初蕊', '绽花', '灵花', '星花', '月华', '曦光', '云华', '花神'];

    // 与服务端 / iOS 一致的 1~10 级渐变配色
    const TIER_PALETTE = [
      { top: '#fff5d6', mid: '#fbe09c', bot: '#e8b34b', dark: true },
      { top: '#ffdfd0', mid: '#f9a78d', bot: '#e4705c', dark: true },
      { top: '#ffb7d2', mid: '#f2719f', bot: '#cc356b', dark: false },
      { top: '#d8b8ff', mid: '#a370f4', bot: '#6b3ec6', dark: false },
      { top: '#a8dbff', mid: '#4c93f9', bot: '#2157cc', dark: false },
      {    top: '#adf7e5', mid: '#2bc3ae', bot: '#0d8078', dark: false },
      { top: '#ffecad', mid: '#f2ba47', bot: '#c78412', dark: true },
      { top: '#ffcb92', mid: '#fb852d', bot: '#cf4b0d', dark: false },
      { top: '#fab2ff', mid: '#c74ddb', bot: '#803299', dark: false },
      { top: '#fffadb', mid: '#ffdc7a', bot: '#e09e24', dark: true },
    ];

    const TIER_EMOJI = ['💧', '🌷', '🌸', '🌺', '🪻', '🌻', '🌙', '☀️', '☁️', '👑'];

    function paletteOf(tier) {
      return TIER_PALETTE[Math.max(0, Math.min(9, (Number(tier) || 1) - 1))];
    }

    function injectMergeStyle(doc) {
      if (doc.getElementById('mgm-dew-merge-style')) return;
      const style = doc.createElement('style');
      style.id = 'mgm-dew-merge-style';
      style.textContent = MERGE_CSS_TEXT;
      doc.head.appendChild(style);
    }

    const MERGE_CSS_TEXT = `
.mgm-root, .mgm-root *, .mgm-root *::before, .mgm-root *::after { box-sizing: border-box; }
.mgm-root { width: 100%; max-width: 780px; margin: 0 auto; color: #f4efe2; }
.mgm-row { display: flex; align-items: center; gap: 8px; }
.mgm-between { justify-content: space-between; }
.mgm-wrap { flex-wrap: wrap; }
.mgm-spacer { flex: 1 1 auto; }
.mgm-card {
  background: linear-gradient(155deg, rgba(26, 62, 46, 0.94), rgba(11, 31, 23, 0.96));
  border: 1px solid rgba(232, 199, 120, 0.25);
  border-radius: 20px;
  padding: 14px;
}
.mgm-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  padding: 9px 14px; border-radius: 999px; border: 1px solid rgba(232, 199, 120, 0.36);
  background: rgba(24, 58, 43, 0.92); color: #fff1cd; font-size: 13px; font-weight: 700;
  cursor: pointer; font-family: inherit; white-space: nowrap;
  transition: transform .14s ease, border-color .14s ease, filter .14s ease;
  -webkit-tap-highlight-color: transparent;
}
.mgm-btn:hover { border-color: #e8c778; }
.mgm-btn:active { transform: scale(0.96); }
.mgm-btn:disabled { opacity: .48; cursor: not-allowed; transform: none; }
.mgm-btn-sm { padding: 6px 11px; font-size: 12px; }
.mgm-btn-gold {
  background: linear-gradient(135deg, #ffeaad, #e8b85a 62%, #cc902e);
  color: #2c1e06; border-color: rgba(255, 241, 196, 0.85); font-weight: 800;
  box-shadow: 0 6px 18px rgba(232, 184, 90, 0.28);
}
.mgm-btn-ghost { background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.14); color: #d6e8dc; }
.mgm-top-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; flex-wrap: wrap; }
.mgm-h2 { margin: 0; font-family: var(--bt-serif, Georgia, serif); font-size: 22px; color: #fff1cd; }
.mgm-sub { font-size: 12px; color: #a9cbb6; line-height: 1.5; }
.mgm-stat-strip { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.mgm-stat-chip {
  display: inline-flex; align-items: center; gap: 6px; padding: 6px 11px; border-radius: 999px;
  background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); font-size: 12px; color: #e4f2e9;
}
.mgm-legend { display: flex; flex-wrap: wrap; gap: 10px; font-size: 11px; color: #b4d2c0; margin-bottom: 10px; }
.mgm-levels {
  display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px;
}
.mgm-lv {
  position: relative; min-width: 0; border-radius: 16px; padding: 9px 7px 8px;
  background: linear-gradient(160deg, rgba(33, 80, 58, 0.92), rgba(15, 40, 29, 0.96));
  border: 1px solid rgba(232, 199, 120, 0.28); color: #f4efe2; cursor: pointer;
  display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center;
  font-family: inherit; transition: transform .15s ease, border-color .15s ease;
  box-shadow: 0 6px 14px rgba(0,0,0,0.2);
}
.mgm-lv:hover:not(:disabled) { transform: translateY(-2px); border-color: rgba(232,199,120,0.7); }
.mgm-lv.locked { opacity: 0.52; filter: saturate(0.6); cursor: not-allowed; background: rgba(16, 35, 26, 0.88); }
.mgm-lv.cleared { border-color: rgba(232, 199, 120, 0.55); }
.mgm-lv-num { font-size: 19px; font-weight: 800; color: #ffe9ad; line-height: 1.15; display: flex; align-items: center; gap: 3px; }
.mgm-lv-lock { font-size: 12px; }
.mgm-lv-name { font-size: 11px; color: #d5e9dc; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mgm-stars { font-size: 12px; letter-spacing: 1px; line-height: 1.2; }
.mgm-stars .on { color: #ffd166; text-shadow: 0 0 6px rgba(255, 209, 102, 0.45); }
.mgm-stars .off { color: rgba(255, 255, 255, 0.22); }
.mgm-lv-badges { min-height: 16px; display: flex; gap: 4px; align-items: center; justify-content: center; font-size: 11px; }
.mgm-lv-reward { font-size: 10px; color: #d9c07a; }
.mgm-status { padding: 40px 16px; text-align: center; color: #bcd8c7; font-size: 14px; }
.mgm-obj-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 8px; margin: 10px 0; }
.mgm-obj {
  position: relative; overflow: hidden; padding: 8px 10px 10px; border-radius: 14px;
  background: rgba(19, 48, 35, 0.92); border: 1px solid rgba(255,255,255,0.1);
  display: flex; flex-direction: column; gap: 4px; min-width: 0;
}
.mgm-obj.done { border-color: rgba(111, 222, 148, 0.65); background: rgba(34, 92, 56, 0.52); }
.mgm-obj-top { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: #f4ecd8; min-width: 0; }
.mgm-obj-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
.mgm-obj-val { font-size: 14px; font-weight: 800; color: #ffe49c; }
.mgm-obj.done .mgm-obj-val { color: #9df0b9; }
.mgm-obj-bar { height: 4px; border-radius: 99px; background: rgba(255,255,255,0.1); overflow: hidden; }
.mgm-obj-bar > i { display: block; height: 100%; background: linear-gradient(90deg, #8be0a8, #f2c45e); border-radius: 99px; }
.mgm-play-hud { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin: 6px 0 8px; }
.mgm-hud-card {
  border-radius: 15px; padding: 8px 10px; text-align: center;
  background: linear-gradient(180deg, rgba(28, 68, 49, 0.95), rgba(14, 38, 28, 0.95));
  border: 1px solid rgba(232, 199, 120, 0.3); min-width: 0;
}
.mgm-hud-label { font-size: 11px; color: #b9d7c5; white-space: nowrap; }
.mgm-hud-value { font-size: 24px; font-weight: 800; color: #ffe7a6; line-height: 1.2; margin-top: 2px; }
.mgm-hud-foot { font-size: 10px; color: #c7dfd0; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mgm-banner-slot { min-height: 30px; display: flex; align-items: center; justify-content: center; margin: 4px 0; }
.mgm-banner-pill {
  display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 999px;
  font-size: 12px; font-weight: 800; color: #fff1c7;
  background: rgba(20, 52, 38, 0.9); border: 1px solid rgba(232,199,120,0.3);
}
.mgm-banner-pill.hot { background: linear-gradient(135deg, rgba(125, 66, 16, 0.92), rgba(80, 40, 12, 0.95)); border-color: #ffcf70; box-shadow: 0 0 18px rgba(255, 190, 80, 0.28); }
.mgm-win-box {
  margin: 8px 0; padding: 10px 12px; border-radius: 16px; text-align: center;
  background: linear-gradient(135deg, rgba(47, 108, 65, 0.95), rgba(26, 74, 46, 0.96));
  border: 1px solid rgba(255, 217, 112, 0.65); box-shadow: 0 0 24px rgba(232, 199, 120, 0.2);
}
.mgm-win-title { font-size: 15px; font-weight: 800; color: #ffe9a6; }
.mgm-win-sub { font-size: 11.5px; color: #d9efe1; margin: 4px 0 8px; line-height: 1.5; }
.mgm-board-wrap { position: relative; width: 100%; max-width: 384px; margin: 4px auto 10px; aspect-ratio: 1 / 1; }
.mgm-board {
  position: relative; width: 100%; height: 100%; padding: 10px; border-radius: 24px;
  display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(4, minmax(0, 1fr)); gap: 8px;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(110, 210, 150, 0.22), transparent 62%),
    linear-gradient(180deg, #16382b 0%, #0b241c 58%, #081b15 100%);
  border: 2px solid rgba(232, 199, 120, 0.72);
  box-shadow: inset 0 0 0 3px rgba(255,255,255,0.04), 0 18px 38px rgba(0,0,0,0.38), 0 0 34px rgba(42, 122, 82, 0.22);
  touch-action: none; user-select: none; -webkit-user-select: none; overflow: hidden;
}
.mgm-cell {
  position: relative; min-width: 0; min-height: 0; border-radius: 15px;
  background: rgba(255, 255, 255, 0.045); box-shadow: inset 0 2px 5px rgba(0,0,0,0.26);
  display: flex; align-items: center; justify-content: center; overflow: hidden;
}
.mgm-cell::after {
  content: ''; position: absolute; width: 38%; height: 38%; transform: rotate(45deg);
  border: 1px solid rgba(255,255,255,0.035); border-radius: 4px; pointer-events: none;
}
.mgm-tile {
  position: relative; z-index: 1; width: 100%; height: 100%; border-radius: 15px;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 10px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -2px 4px rgba(0,0,0,0.2);
}
.mgm-orb {
  width: 76%; height: 76%; border-radius: 50%;
  background: radial-gradient(circle at 36% 28%, #fffef9 0%, #f6edd7 100%);
  box-shadow: 0 2px 5px rgba(0,0,0,0.2), inset 0 0 0 1.5px rgba(255,255,255,0.9);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px;
}
.mgm-emoji { font-size: 22px; font-size: clamp(16px, 5.8vw, 28px); line-height: 1.05; }
.mgm-tname { font-size: 10px; font-size: clamp(8px, 2.4vw, 11px); font-weight: 800; color: #3b2815; line-height: 1.1; white-space: nowrap; }
.mgm-tlv {
  position: absolute; top: 3px; left: 4px; z-index: 2; min-width: 16px; padding: 0 4px;
  border-radius: 8px; background: rgba(20, 24, 20, 0.45); color: #fff9e8;
  font-size: 10px; font-weight: 800; line-height: 15px; text-align: center;
}
.mgm-crown { position: absolute; top: 2px; right: 4px; font-size: 11px; color: #fff4c2; text-shadow: 0 1px 3px rgba(0,0,0,.4); }
.mgm-tile.mgm-high { box-shadow: 0 0 16px rgba(255, 224, 130, 0.45), 0 4px 10px rgba(0,0,0,0.34), inset 0 0 0 2px rgba(255,244,196,0.75); }
.mgm-tile.mgm-wild {
  background: conic-gradient(from 15deg, #ff8fa3, #ffd966, #8ef2b6, #7cc8ff, #c39bff, #ff8fa3);
  box-shadow: 0 0 18px rgba(196, 158, 255, 0.65), 0 4px 10px rgba(0,0,0,0.35);
}
.mgm-wild-icon { font-size: 24px; font-size: clamp(18px, 6.4vw, 30px); line-height: 1; }
.mgm-tile.mgm-rock {
  width: 94%; height: 94%; border-radius: 14px;
  background:
    radial-gradient(circle at 24% 26%, rgba(103, 158, 82, 0.9) 0 12%, transparent 22%),
    radial-gradient(circle at 74% 68%, rgba(88, 142, 72, 0.8) 0 10%, transparent 20%),
    linear-gradient(145deg, #7b8576, #525c4e 52%, #353d33);
  border: 1px solid rgba(210, 224, 198, 0.32);
  box-shadow: inset 0 2px 2px rgba(255,255,255,0.2), inset 0 -3px 5px rgba(0,0,0,0.35), 0 4px 8px rgba(0,0,0,0.4);
  flex-direction: column; gap: 1px;
}
.mgm-rock-icon { font-size: 22px; font-size: clamp(18px, 5.8vw, 28px); line-height: 1.05; filter: grayscale(0.2); }
.mgm-rock-label { font-size: 9px; font-weight: 700; color: rgba(240, 248, 235, 0.85); }
.mgm-pop { animation: mgm-tile-pop 0.28s cubic-bezier(.2,1.3,.4,1); }
.mgm-spawn { animation: mgm-tile-spawn 0.3s cubic-bezier(.2,1.3,.4,1); }
.mgm-board-shake { animation: mgm-shake 0.28s ease; }
.mgm-float-score {
  position: absolute; left: 50%; top: 38%; z-index: 5; pointer-events: none;
  font-size: 24px; font-weight: 900; color: #ffe584; text-shadow: 0 2px 8px rgba(0,0,0,0.65), 0 0 12px rgba(255,210,90,0.5);
  animation: mgm-float-up 0.9s ease-out forwards;
}
.mgm-dpad { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; max-width: 384px; margin: 0 auto 10px; }
.mgm-dir-btn {
  min-height: 48px; border-radius: 15px; border: 1px solid rgba(232, 199, 120, 0.35);
  background: linear-gradient(180deg, rgba(33, 80, 58, 0.95), rgba(18, 46, 34, 0.95));
  color: #ffe9ad; font-size: 20px; font-weight: 800; cursor: pointer; font-family: inherit;
  display: flex; align-items: center; justify-content: center; gap: 4px;
}
.mgm-dir-btn small { font-size: 11px; color: #c4dfd0; font-weight: 600; }
.mgm-dir-btn:active { background: rgba(232, 199, 120, 0.25); }
.mgm-actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 6px 0 4px; }
.mgm-kbd-hint { text-align: center; font-size: 11px; color: #93b8a2; margin: 6px 0 2px; }

/* mini tier badge */
.mgm-badge {
  flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center;
  border-radius: 50%; color: #fff; font-weight: 800; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,0.65), 0 1px 4px rgba(0,0,0,0.25);
}

/* Modals */
.mgm-modal-mask {
  position: fixed; inset: 0; z-index: 1790; background: rgba(3, 13, 9, 0.72);
  backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px);
  display: flex; align-items: center; justify-content: center; padding: 14px;
}
.mgm-dialog {
  width: 100%; max-width: 420px; max-height: calc(100dvh - 40px); overflow-y: auto;
  border-radius: 24px; padding: 20px 18px 18px; color: #f3efe2;
  background: linear-gradient(165deg, #1c4734, #0d281d 60%, #0b2118);
  border: 1.5px solid rgba(232, 199, 120, 0.6);
  box-shadow: 0 26px 64px rgba(0,0,0,0.58), inset 0 1px 0 rgba(255,255,255,0.1);
  text-align: center;
}
.mgm-dialog-wide { max-width: 470px; text-align: left; }
.mgm-dialog-title { margin: 0 0 10px; font-family: var(--bt-serif, Georgia, serif); font-size: 22px; color: #ffe8a8; text-align: center; }
.mgm-big-stars { display: flex; justify-content: center; gap: 12px; margin: 8px 0 12px; font-size: 46px; line-height: 1.1; }
.mgm-big-stars .s { color: rgba(255,255,255,0.16); display: inline-block; }
.mgm-big-stars .s.lit {
  color: #ffd25c; text-shadow: 0 0 20px rgba(255, 204, 75, 0.65), 0 3px 8px rgba(0,0,0,0.4);
  animation: mgm-star-pop .55s cubic-bezier(.2,1.5,.4,1) both;
}
.mgm-score-big { font-size: 40px; font-weight: 900; color: #ffe8a3; line-height: 1.1; margin: 4px 0; }
.mgm-breakdown { font-size: 12px; color: #cbe4d3; margin-top: 4px; }
.mgm-reward-box {
  margin: 12px 0; padding: 11px 12px; border-radius: 16px;
  background: rgba(255, 232, 163, 0.08); border: 1px solid rgba(232, 199, 120, 0.3);
}
.mgm-reward-pills { display: flex; flex-wrap: wrap; gap: 7px; justify-content: center; margin-top: 8px; }
.mgm-reward-pill {
  display: inline-flex; align-items: center; gap: 4px; padding: 5px 10px; border-radius: 999px;
  background: rgba(13, 36, 25, 0.85); border: 1px solid rgba(232, 199, 120, 0.35);
  font-size: 12px; color: #fff2cb; font-weight: 700;
}
.mgm-obj-check { margin: 10px 0; display: flex; flex-direction: column; gap: 4px; text-align: left; }
.mgm-obj-check-row { display: flex; justify-content: space-between; font-size: 12px; padding: 5px 9px; border-radius: 9px; background: rgba(255,255,255,0.045); }
.mgm-dialog-actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 14px; }
.mgm-help-list { display: flex; flex-direction: column; gap: 10px; margin-top: 10px; }
.mgm-help-item { background: rgba(255,255,255,0.045); border-radius: 13px; padding: 10px 12px; border: 1px solid rgba(255,255,255,0.07); }
.mgm-help-title { font-size: 14px; font-weight: 800; color: #ffe7a8; margin-bottom: 4px; display: flex; align-items: center; gap: 7px; }
.mgm-help-body { font-size: 12.5px; line-height: 1.65; color: #dcefe3; }
.mgm-special-row { display: flex; gap: 14px; justify-content: center; margin: 12px 0 4px; }
.mgm-special-box { display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 11px; color: #cbe5d5; }
.mgm-special-box .mini-demo { width: 52px; height: 52px; border-radius: 12px; }

@keyframes mgm-tile-pop { 0% { transform: scale(0.85); } 55% { transform: scale(1.1); } 100% { transform: scale(1); } }
@keyframes mgm-tile-spawn { 0% { transform: scale(0.35); opacity: 0.2; } 70% { transform: scale(1.08); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
@keyframes mgm-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 50% { transform: translateX(6px); } 75% { transform: translateX(-4px); } }
@keyframes mgm-float-up { 0% { transform: translate(-50%, 0); opacity: 1; } 100% { transform: translate(-50%, -52px); opacity: 0; } }
@keyframes mgm-star-pop { 0% { transform: scale(0) rotate(-30deg); opacity: 0; } 65% { transform: scale(1.3) rotate(10deg); opacity: 1; } 100% { transform: scale(1) rotate(0); opacity: 1; } }

@media (max-width: 700px) {
  .mgm-levels { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
}
@media (max-width: 460px) {
  .mgm-root { max-width: 100%; }
  .mgm-h2 { font-size: 19px; }
  .mgm-levels { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .mgm-lv { padding: 8px 4px 7px; border-radius: 14px; }
  .mgm-lv-num { font-size: 17px; }
  .mgm-lv-name { font-size: 10px; }
  .mgm-lv-reward { font-size: 9px; }
  .mgm-obj-row { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; margin: 8px 0; }
  .mgm-obj { padding: 6px 8px 8px; }
  .mgm-obj-label { font-size: 11px; }
  .mgm-obj-val { font-size: 13px; }
  .mgm-board { padding: 8px; gap: 7px; border-radius: 20px; }
  .mgm-tile { border-radius: 13px; }
  .mgm-hud-value { font-size: 21px; }
  .mgm-hud-card { padding: 7px 6px; }
  .mgm-hud-foot { font-size: 9.5px; }
  .mgm-dialog { padding: 16px 14px 14px; border-radius: 22px; }
  .mgm-big-stars { font-size: 42px; }
  .mgm-score-big { font-size: 34px; }
}
@media (prefers-reduced-motion: reduce) {
  .mgm-pop, .mgm-spawn, .mgm-board-shake, .mgm-big-stars .s.lit { animation-duration: 0.01s !important; animation-delay: 0s !important; }
}
`;

    function escHtml(v) {
      const s = v === undefined || v === null ? '' : String(v);
      if (window.BT && typeof window.BT.esc === 'function') return window.BT.esc(s);
      return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    function fmtNum(n) {
      const v = Math.round(Number(n) || 0);
      return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    function replaceVars(text, vars) {
      let out = String(text == null ? '' : text);
      if (vars === undefined || vars === null) return out;
      if (Array.isArray(vars)) {
        vars.forEach((val, idx) => {
          out = out.replace(new RegExp('\\{' + idx + '\\}', 'g'), () => String(val));
        });
      } else if (typeof vars === 'object') {
        Object.keys(vars).forEach((key) => {
          out = out.replace(new RegExp('\\{' + key + '\\}', 'g'), () => String(vars[key]));
        });
      }
      return out;
    }

    function apiIsEn(api) {
      try {
        if (api && typeof api.isEn === 'function') return !!api.isEn();
      } catch (e) { /* ignore */ }
      if (window.BT && typeof window.BT.isEn === 'function') return !!window.BT.isEn();
      return !!(window.BloomI18n && window.BloomI18n.getLang && window.BloomI18n.getLang() === 'en');
    }

    function makeTr(api) {
      const fallbackTierEn = ['Dew', 'Bud', 'Sprout', 'Bloom', 'Spirit Flower', 'Star Flower', 'Moonlight', 'Sunlight', 'Cloudlight', 'Flora Crown'];
      function tr(zh, vars) {
        let out = zh;
        if (apiIsEn(api)) {
          if (LOCAL_EN[zh]) {
            out = LOCAL_EN[zh];
          } else {
            try {
              if (api && typeof api.t === 'function') out = api.t(zh);
            } catch (e) { out = zh; }
            if (typeof out !== 'string' || !out || out === zh) {
              const ti = TIER_NAMES_ZH.indexOf(zh);
              out = ti >= 0 ? fallbackTierEn[ti] : zh;
            }
          }
        }
        return replaceVars(out, vars);
      }
      tr.level = function (name, vars) {
        let out = name || '';
        if (apiIsEn(api) && name && LEVEL_NAME_EN[name]) out = LEVEL_NAME_EN[name];
        else out = tr(name);
        return replaceVars(out || name || '', vars);
      };
      tr.tier = function (tier) {
        const t = Number(tier);
        if (t === E.MERGE_WILD) return tr('虹露');
        if (t === E.MERGE_ROCK) return tr('苔石');
        const idx = Math.max(0, Math.min(9, t - 1));
        return apiIsEn(api) ? fallbackTierEn[idx] : TIER_NAMES_ZH[idx];
      };
      return tr;
    }

    function miniBadgeHtml(tier, sizePx) {
      const s = Number(sizePx) || 24;
      const fs = Math.round(s * 0.52);
      if (Number(tier) === E.MERGE_WILD) {
        return `<span class="mgm-badge" style="width:${s}px;height:${s}px;font-size:${fs}px;background:conic-gradient(from 15deg,#ff8fa3,#ffd966,#8ef2b6,#7cc8ff,#c39bff,#ff8fa3)">✨</span>`;
      }
      const t = Math.max(1, Math.min(E.MERGE_MAX_TIER, Number(tier) || 1));
      const p = paletteOf(t);
      return `<span class="mgm-badge" style="width:${s}px;height:${s}px;font-size:${fs}px;background:linear-gradient(145deg,${p.top},${p.mid})">${TIER_EMOJI[t - 1]}</span>`;
    }

    function tileHtml(value, animKind, tr) {
      let inner = '';
      let animCls = '';
      if (animKind === 'pop') animCls = ' mgm-pop';
      else if (animKind === 'spawn') animCls = ' mgm-spawn';
      const v = Number(value);
      if (!v) return '';
      if (v === E.MERGE_ROCK) {
        return `<div class="mgm-tile mgm-rock"><div class="mgm-rock-icon">🪨</div><div class="mgm-rock-label">${escHtml(tr('苔石'))}</div></div>`;
      }
      if (v === E.MERGE_WILD) {
        return `<div class="mgm-tile mgm-wild${animCls}"><div class="mgm-orb"><div class="mgm-wild-icon">✨</div><div class="mgm-tname">${escHtml(tr('虹露'))}</div></div><span class="mgm-tlv">✦</span></div>`;
      }
      const tier = Math.max(1, Math.min(E.MERGE_MAX_TIER, v));
      const p = paletteOf(tier);
      const crown = tier >= 9 ? '<span class="mgm-crown">♛</span>' : '';
      const highCls = tier >= 8 ? ' mgm-high' : '';
      inner = `<div class="mgm-orb"><div class="mgm-emoji">${TIER_EMOJI[tier - 1]}</div><div class="mgm-tname">${escHtml(tr.tier(tier))}</div></div>`;
      return `<div class="mgm-tile${highCls}${animCls}" style="background:linear-gradient(145deg,${p.top} 0%,${p.mid} 54%,${p.bot} 100%)"><span class="mgm-tlv">${tier}</span>${crown}${inner}</div>`;
    }

    function boardCellsHtml(cells, animMap, tr) {
      let html = '';
      for (let i = 0; i < 16; i += 1) {
        const anim = animMap ? animMap[i] : '';
        html += `<div class="mgm-cell">${tileHtml(cells[i], anim, tr)}</div>`;
      }
      return html;
    }

    function starsInlineHtml(stars) {
      const s = Math.max(0, Math.min(3, Number(stars) || 0));
      let out = '';
      for (let i = 0; i < 3; i += 1) {
        out += `<span class="${i < s ? 'on' : 'off'}">★</span>`;
      }
      return out;
    }

    function objectiveLabelFor(obj, tr, trTier) {
      if (obj.kind === 'REACH') return tr('合成 {0}', [trTier(obj.count)]);
      if (obj.kind === 'SCORE') return tr('目标分数');
      if (obj.kind === 'MERGES') return tr('合成次数');
      if (obj.kind === 'COMBO') return tr('连击次数');
      if (obj.kind === 'COLLECT') return tr('收集 {0}', [trTier(obj.tier || 1)]);
      if (obj.kind === 'WILDMERGE') return tr('虹露合成');
      return obj.kind;
    }

    function objectiveIconHtml(obj) {
      if (obj.kind === 'REACH') return miniBadgeHtml(Number(obj.count) || 1, 24);
      if (obj.kind === 'COLLECT') return miniBadgeHtml(Number(obj.tier) || 1, 24);
      if (obj.kind === 'WILDMERGE') return miniBadgeHtml(E.MERGE_WILD, 24);
      const bg = obj.kind === 'SCORE' ? 'rgba(255,209,102,.24)' : (obj.kind === 'COMBO' ? 'rgba(255,120,80,.25)' : 'rgba(132,230,170,.22)');
      const ch = obj.kind === 'SCORE' ? '🎯' : (obj.kind === 'COMBO' ? '🔥' : '✨');
      return `<span class="mgm-badge" style="width:24px;height:24px;font-size:13px;background:${bg}">${ch}</span>`;
    }

    function objectiveChipsHtml(objectiveList, session, tr) {
      const trTier = (t) => tr.tier(t);
      return objectiveList.map((obj) => {
        const count = Number(obj.count) || 1;
        const progress = Number(obj.progress) || 0;
        const shown = Math.min(progress, count);
        const pct = Math.max(0, Math.min(100, (progress / count) * 100));
        const isScore = obj.kind === 'SCORE';
        const valText = isScore ? `${fmtNum(shown)}/${fmtNum(count)}` : `${shown}/${count}`;
        const extra = obj.kind === 'REACH' && session
          ? `<div style="font-size:10px;color:#b8d7c4">${escHtml(tr('当前最高：{0}', [trTier(session.maxTier)]))}</div>`
          : '';
        return `<div class="mgm-obj${obj.done ? ' done' : ''}">
          <div class="mgm-obj-top">
            ${objectiveIconHtml(obj)}
            <span class="mgm-obj-label">${escHtml(objectiveLabelFor(obj, tr, trTier))}</span>
            <span class="mgm-obj-val">${escHtml(valText)}</span>
          </div>
          <div class="mgm-obj-bar"><i style="width:${pct}%"></i></div>
          ${extra}
        </div>`;
      }).join('');
    }

    const FLOWER_ZH_FALLBACK = {
      moonbell: '月光铃',
      ember_lily: '余烬百合',
      sunlace: '日光蕾丝',
      honey_clover: '蜂蜜三叶草',
      dew_tulip: '露珠郁金香',
      coral_anemone: '珊瑚银莲花',
      mist_orchid: '雾兰',
      stardust_pea: '星尘豌豆',
      frostbell: '冰霜铃',
      honey_sunflower: '暖阳向日葵',
      opal_rose: '欧泊玫瑰',
    };

    const ITEM_ZH_FALLBACK = {
      fertilizer_growth: '速生营养液',
      fertilizer_bloom: '盛放精华',
      fertilizer: '速生肥料',
    };

    function flowerDisplayName(key, tr) {
      const k = String(key || '');
      let zh = FLOWER_ZH_FALLBACK[k] || '';
      try {
        if (typeof window.flowerByKey === 'function') {
          const f = window.flowerByKey(k);
          if (f && f.name) zh = f.name;
        }
      } catch (e) { /* ignore */ }
      if (!zh) zh = k || tr('种子');
      return tr(zh);
    }

    function itemDisplayName(key, tr) {
      const k = String(key || '');
      try {
        if (window.BT && window.BT.P1 && typeof window.BT.P1.itemName === 'function') {
          const name = window.BT.P1.itemName(k);
          if (name) return name;
        }
      } catch (e) { /* ignore */ }
      if (ITEM_ZH_FALLBACK[k]) return tr(ITEM_ZH_FALLBACK[k]);
      return tr('精美道具');
    }

    function hasVisibleRewards(r) {
      if (!r || typeof r !== 'object') return false;
      if (Number(r.coins) > 0 || Number(r.stardust) > 0) return true;
      if (Array.isArray(r.seeds) && r.seeds.some((s) => s && Number(s.quantity) > 0)) return true;
      if (Array.isArray(r.items) && r.items.some((i) => i && Number(i.quantity) > 0)) return true;
      if (Array.isArray(r.collectibles) && r.collectibles.length > 0) return true;
      return false;
    }

    function rewardPillsHtml(r, tr) {
      const pills = [];
      if (!r || typeof r !== 'object') return '';
      if (Number(r.coins) > 0) pills.push(`🪙 +${fmtNum(r.coins)} ${tr('金币')}`);
      if (Number(r.stardust) > 0) pills.push(`✦ +${fmtNum(r.stardust)} ${tr('星辰')}`);
      if (Array.isArray(r.seeds)) {
        r.seeds.forEach((s) => {
          if (s && Number(s.quantity) > 0) {
            pills.push(`🌱 ${flowerDisplayName(s.flowerKey, tr)} ×${fmtNum(s.quantity)}`);
          }
        });
      }
      if (Array.isArray(r.items)) {
        r.items.forEach((it) => {
          if (it && Number(it.quantity) > 0) {
            pills.push(`🧪 ${itemDisplayName(it.itemKey, tr)} ×${fmtNum(it.quantity)}`);
          }
        });
      }
      if (Array.isArray(r.collectibles)) {
        r.collectibles.forEach((c) => {
          if (c) pills.push(`🎁 ${escHtml(c.name || c.title || c.collectibleId || tr('精美道具'))} ×${fmtNum(c.quantity || 1)}`);
        });
      }
      if (!pills.length) return '';
      return `<div class="mgm-reward-pills">${pills.map((p) => `<span class="mgm-reward-pill">${escHtml(p)}</span>`).join('')}</div>`;
    }

    function parseConfigResponse(raw) {
      let data = raw;
      if (Array.isArray(data)) data = { levels: data };
      else if (!data || typeof data !== 'object') data = {};
      if (!Array.isArray(data.levels) && data.data && Array.isArray(data.data.levels)) data = data.data;
      if (!Array.isArray(data.levels) && data.config && Array.isArray(data.config.levels)) {
        data = Object.assign({}, data.config, {
          enabled: data.enabled !== undefined ? data.enabled : data.config.enabled,
        });
      }
      const levels = (Array.isArray(data.levels) ? data.levels : []).map((lv, idx) => {
        const copy = Object.assign({}, lv);
        copy.id = Number(copy.id != null ? copy.id : idx + 1);
        copy.name = copy.name || '';
        copy.moves = Number(copy.moves) || 24;
        copy.startTiles = Number(copy.startTiles) || 2;
        copy.obstacles = Array.isArray(copy.obstacles) ? copy.obstacles.slice() : [];
        copy.wild = copy.wild !== false;
        copy.objectives = Array.isArray(copy.objectives) ? copy.objectives : [];
        copy.star2Score = Number(copy.star2Score) || 0;
        copy.star3Score = Number(copy.star3Score) || 0;
        copy.stars = Math.max(0, Math.min(3, Number(copy.stars) || 0));
        copy.cleared = !!copy.cleared || copy.stars > 0;
        return copy;
      }).sort((a, b) => a.id - b.id);

      // 兼容外层 progress 单独下发的情况
      let progressList = null;
      if (Array.isArray(data.progress)) progressList = data.progress;
      else if (data.progress && Array.isArray(data.progress.levels)) progressList = data.progress.levels;
      if (progressList) {
        const byId = {};
        progressList.forEach((p) => {
          if (!p) return;
          const pid = Number(p.levelId != null ? p.levelId : p.id);
          if (Number.isFinite(pid)) byId[pid] = p;
        });
        levels.forEach((lv) => {
          const p = byId[lv.id];
          if (!p) return;
          if (p.stars != null) lv.stars = Math.max(0, Math.min(3, Number(p.stars) || 0));
          if (p.cleared != null || p.clearedAt) lv.cleared = !!(p.cleared || p.clearedAt);
          if (p.unlocked != null) lv.unlocked = !!p.unlocked;
        });
      }

      const maxUnlocked = Number(data.maxLevelId) || 0;
      levels.forEach((lv, idx) => {
        if (lv.unlocked == null) {
          if (maxUnlocked > 0) lv.unlocked = lv.id <= maxUnlocked;
          else lv.unlocked = idx === 0 || !!levels[idx - 1].cleared;
        }
        lv.unlocked = !!lv.unlocked;
      });

      return {
        raw: data,
        enabled: data.enabled !== false,
        levels,
        totalLevels: Number(data.totalLevels) || levels.length || 40,
        maxLevelId: maxUnlocked || 1,
        totalStars: data.totalStars != null ? Number(data.totalStars) : levels.reduce((s, l) => s + l.stars, 0),
        dailyRewardedPlays: data.dailyRewardedPlays != null ? Number(data.dailyRewardedPlays) : 0,
        rewardedPlaysToday: Number(data.rewardedPlaysToday) || 0,
      };
    }

    function makeClientRequestId() {
      try {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
          return ('mgm-' + window.crypto.randomUUID()).slice(0, 80);
        }
      } catch (e) { /* ignore */ }
      const randPart = Math.random().toString(36).slice(2, 10);
      return `mgm-web-${Date.now().toString(36)}-${randPart}`;
    }


    function mountDewMerge(container, api) {
      const tr = makeTr(api);
      injectMergeStyle(document);
      const S = {
        view: 'levels',
        loading: true,
        loadError: '',
        config: null,
        startingLevelId: 0,
        level: null,
        seed: 0,
        token: '',
        session: null,
        clientRequestId: '',
        roundSeq: 0,
        autoTimer: null,
        shakeTimer: null,
        shake: false,
        animMap: null,
        fx: null,
        banner: null,
        bannerSeq: 0,
        showHelp: false,
        confirmRestart: false,
        stuck: false,
        settling: false,
        settleResult: null,
        settleError: '',
        settleBody: null,
        localResult: null,
        destroyFlag: false,
      };
      const timers = new Set();
      let swipeStart = null;

      function notify(msg, isErr) {
        try {
          if (api && typeof api.toast === 'function') api.toast(msg, !!isErr);
        } catch (e) { /* ignore */ }
      }

      function setTimer(fn, ms) {
        const id = setTimeout(() => {
          timers.delete(id);
          fn();
        }, ms);
        timers.add(id);
        return id;
      }

      function cancelTimer(id) {
        if (id) clearTimeout(id);
        timers.delete(id);
      }

      function clearAuto() {
        if (S.autoTimer) {
          cancelTimer(S.autoTimer);
          S.autoTimer = null;
        }
      }

      function render(resetScroll) {
        if (S.destroyFlag) return;
        const scroller = (container.closest && container.closest('.mgh-body')) || container;
        const prevTop = scroller.scrollTop || 0;
        container.innerHTML = buildRootHtml();
        scroller.scrollTop = resetScroll ? 0 : prevTop;
      }

      function dailyText() {
        if (!S.config || !S.config.dailyRewardedPlays) return '';
        return tr('今日奖励进度 {0}/{1}', [S.config.rewardedPlaysToday, S.config.dailyRewardedPlays]);
      }

      function syncDailyDom() {
        const el = container.querySelector('[data-mgm-daily]');
        if (el) el.textContent = dailyText();
      }

      function loadConfig(silent) {
        if (!silent) {
          S.loading = true;
          S.loadError = '';
          render(true);
        }
        api.call('GET', '/minigame/merge/config').then((res) => {
          if (S.destroyFlag) return;
          S.config = parseConfigResponse(res);
          S.loading = false;
          S.loadError = '';
          if (S.view === 'levels' && !S.settleResult) render(false);
          else syncDailyDom();
        }).catch((err) => {
          if (S.destroyFlag) return;
          S.loading = false;
          S.loadError = (err && err.message) ? String(err.message) : tr('加载失败，请检查网络后重试');
          if (!silent && S.view === 'levels') {
            notify(tr(S.loadError), true);
            render(false);
          }
        });
      }

      function applyLocalProgress(res) {
        if (!S.config || !res || typeof res !== 'object') return;
        const list = S.config.levels || [];
        const doneId = Number(res.levelId || (S.level && S.level.id) || 0);
        const cur = list.find((l) => l.id === doneId);
        const prog = res.progress && typeof res.progress === 'object' ? res.progress : null;
        if (cur) {
          if (res.stars != null) cur.stars = Math.max(cur.stars, Number(res.stars) || 0);
          if (res.won || (prog && prog.cleared)) cur.cleared = true;
          if (prog && prog.bestScore != null) cur.bestScore = Math.max(Number(cur.bestScore) || 0, Number(prog.bestScore) || 0);
        }
        if (prog && prog.maxLevelId != null) {
          const maxId = Number(prog.maxLevelId) || 0;
          list.forEach((l) => { if (l.id <= maxId) l.unlocked = true; });
          S.config.maxLevelId = Math.max(Number(S.config.maxLevelId) || 1, maxId);
        }
        if (res.won) {
          const next = list.find((l) => l.id === doneId + 1);
          if (next) next.unlocked = true;
        }
        if (res.rewarded && res.capped !== true) {
          S.config.rewardedPlaysToday = (S.config.rewardedPlaysToday || 0) + 1;
        }
        S.config.totalStars = list.reduce((sum, item) => sum + (Number(item.stars) || 0), 0);
      }

      let bannerTimer = null;

      function toastLocked() {
        notify(tr('通关上一关后解锁'), false);
      }

      function startLevel(levelId) {
        const id = Number(levelId);
        if (!Number.isInteger(id) || id < 1) return;
        if (S.startingLevelId) return;
        if (S.config && Array.isArray(S.config.levels)) {
          const found = S.config.levels.find((l) => l.id === id);
          if (found && found.unlocked === false) {
            toastLocked();
            return;
          }
        }
        clearAuto();
        cancelTimer(bannerTimer);
        S.startingLevelId = id;
        S.confirmRestart = false;
        S.showHelp = false;
        S.settleResult = null;
        S.settleError = '';
        render(false);

        const reqBody = { levelId: id };
        const mySeq = ++S.roundSeq;
        api.call('POST', '/minigame/merge/start', reqBody).then((res) => {
          if (S.destroyFlag || mySeq !== S.roundSeq) return;
          const fallback = (S.config && Array.isArray(S.config.levels))
            ? S.config.levels.find((l) => l.id === id) : null;
          const rawLv = (res && res.level && typeof res.level === 'object') ? res.level : (fallback || {});
          const lv = Object.assign({}, fallback || {}, rawLv);
          lv.id = Number(lv.id || id);
          if (!Array.isArray(lv.objectives)) lv.objectives = (fallback && fallback.objectives) || [];
          if (!Array.isArray(lv.obstacles)) lv.obstacles = (fallback && fallback.obstacles) || [];
          if (lv.wild === undefined) lv.wild = fallback ? fallback.wild : true;
          if (lv.moves == null) lv.moves = (fallback && fallback.moves) || 24;
          if (lv.startTiles == null) lv.startTiles = (fallback && fallback.startTiles) || 2;

          const seed = Number(res && res.seed) >>> 0;
          S.level = lv;
          S.seed = seed;
          S.token = String((res && res.token) || '');
          S.session = new E.MergeSession(lv, seed);
          S.clientRequestId = makeClientRequestId();
          S.settleBody = null;
          S.localResult = null;
          S.settleResult = null;
          S.settleError = '';
          S.settling = false;
          S.stuck = false;
          S.animMap = null;
          S.fx = null;
          S.banner = null;
          S.shake = false;
          S.view = 'play';
          S.startingLevelId = 0;
          S.confirmRestart = false;
          render(true);
        }).catch((err) => {
          if (S.destroyFlag || mySeq !== S.roundSeq) return;
          S.startingLevelId = 0;
          const msg = (err && err.message) ? String(err.message) : tr('开局失败，请稍后重试');
          notify(msg, true);
          render(false);
        });
      }

      function leaveToLevels() {
        clearAuto();
        cancelTimer(bannerTimer);
        S.roundSeq += 1;
        S.view = 'levels';
        S.session = null;
        S.level = null;
        S.token = '';
        S.settling = false;
        S.settleResult = null;
        S.settleError = '';
        S.settleBody = null;
        S.stuck = false;
        S.confirmRestart = false;
        S.showHelp = false;
        S.startingLevelId = 0;
        render(true);
        loadConfig(true);
      }

      function shakeBoard() {
        S.shake = true;
        const el = container.querySelector('.mgm-board');
        if (el) {
          el.classList.remove('mgm-board-shake');
          void el.offsetWidth;
          el.classList.add('mgm-board-shake');
        }
        if (S.shakeTimer) clearLaterTimer(S.shakeTimer);
        S.shakeTimer = setTimer(() => {
          S.shake = false;
          S.shakeTimer = null;
          const b = container.querySelector('.mgm-board');
          if (b) b.classList.remove('mgm-board-shake');
        }, 320);
      }

      function clearLaterTimer(id) {
        cancelTimer(id);
      }

      function scheduleAuto(delayMs) {
        clearAuto();
        const mySeq = S.roundSeq;
        S.autoTimer = setTimerForAuto();
        function setTimerForAuto() {
          const id = setTimeout(() => {
            timers.delete(id);
            S.autoTimer = null;
            if (S.destroyFlag || mySeq !== S.roundSeq) return;
            if (S.view !== 'play' || !S.session) return;
            if (S.settling || S.settleResult || S.settleError) return;
            if (S.showHelp || S.confirmRestart) {
              scheduleAuto(500);
              return;
            }
            settleCurrent();
          }, delayMs);
          timers.add(id);
          return id;
        }
      }

      function doMove(dir) {
        if (S.destroyFlag || S.view !== 'play' || !S.session || S.startingLevelId) return false;
        if (S.settling || S.settleResult || S.settleError) return false;
        if (S.showHelp || S.confirmRestart) return false;
        if (S.session.movesLeft <= 0) {
          scheduleAuto(80);
          return false;
        }
        clearAuto();
        const before = S.session.cells.slice();
        const out = S.session.play(Number(dir));
        if (!out.valid) {
          shakeBoard();
          return false;
        }

        const anim = new Array(16).fill('');
        for (let i = 0; i < 16; i += 1) {
          if (S.session.cells[i] !== before[i] && S.session.cells[i] !== 0) {
            anim[i] = (i === out.spawnedIndex) ? 'spawn' : 'pop';
          }
        }
        if (out.spawnedIndex >= 0) anim[out.spawnedIndex] = 'spawn';
        S.animMap = anim;
        S.fx = { id: ++S.bannerSeq, gained: out.gainedScore };
        S.stuck = S.session.movesLeft > 0 && !S.session.hasMovesAvailable();

        if (out.bigMerge) {
          S.banner = { seq: S.fx.id, hot: true, text: tr('大合成 ×{0} · 本步 +50%', [out.merges]) };
        } else if (out.merges >= 2) {
          S.banner = { seq: S.fx.id, hot: true, text: tr('连击 ×{0} 对！', [out.merges]) };
        } else if (out.wildMerges > 0) {
          S.banner = { seq: S.fx.id, hot: false, text: '🌈 ' + tr('虹露合成') + ' +1' };
        } else {
          S.banner = null;
        }

        cancelTimer(bannerTimer);
        bannerTimer = setTimer(() => {
          if (S.banner && S.banner.seq === fxLatestId()) {
            S.banner = null;
          }
          render(false);
        }, 1600);

        render(false);
        if (S.session.movesLeft <= 0) scheduleAuto(540);
        else if (S.stuck) scheduleAuto(780);
        return true;
      }

      function fxLatestId() {
        return S.fx ? S.fx.id : 0;
      }

      function settleCurrent() {
        if (S.destroyFlag || S.settling || S.settleResult || !S.session || !S.level) return;
        clearAuto();
        S.confirmRestart = false;
        S.showHelp = false;

        if (!S.settleBody) {
          S.settleBody = {
            levelId: Number(S.level.id),
            seed: Number(S.seed) >>> 0,
            token: String(S.token || ''),
            moves: S.session.moves.map((m) => ({ dir: Number(m.dir) })),
            clientRequestId: S.clientRequestId,
          };
          const rep = S.session.replay();
          S.localResult = {
            score: rep.score,
            won: rep.objectivesMet,
            stars: E.computeStars(S.level, rep.score, rep.objectivesMet),
          };
        }

        S.settling = true;
        S.settleError = '';
        render(false);
        const mySeq = S.roundSeq;

        api.call('POST', '/minigame/merge/settle', S.settleBody).then((res) => {
          if (S.destroyFlag || mySeq !== S.roundSeq) return;
          S.settling = false;
          S.settleResult = res && typeof res === 'object' ? res : {};
          S.settleError = '';
          const local = S.localResult;
          const server = S.settleResult;
          if (local && (Number(server.score) !== local.score || !!server.won !== local.won || Number(server.stars) !== local.stars)) {
            console.warn('[DewMerge] 本地与服务端结算不一致（以服务端为准）:', {
              local: { score: local.score, won: local.won, stars: local.stars },
              server: { score: server.score, won: server.won, stars: server.stars },
            });
          }
          applyLocalProgress(server);
          render(false);
          try {
            if (api && typeof api.refreshWallet === 'function') {
              Promise.resolve(api.refreshWallet()).catch(() => {});
            }
          } catch (e) { /* ignore */ }
          loadConfig(true);
        }).catch((err) => {
          if (S.destroyFlag || mySeq !== S.roundSeq) return;
          S.settling = false;
          S.settleError = (err && err.message) ? String(err.message) : tr('结算未完成');
          notify(tr(S.settleError), true);
          render(false);
        });
      }

      function buildRootHtml() {
        const inner = (S.view === 'play' && S.session) ? renderPlayHtml() : renderLevelsHtml();
        return '<div class="mgm-root">' + inner + renderModalsHtml() + '</div>';
      }

      function trText(zh, vars) {
        return escHtml(tr(zh, vars));
      }

      function renderLevelStarsHtml(count) {
        const n = Math.max(0, Math.min(3, Number(count) || 0));
        let out = '';
        for (let i = 0; i < 3; i += 1) {
          out += i < n ? '<span style="color:#ffd166">★</span>' : '<span style="color:rgba(255,255,255,.22)">☆</span>';
        }
        return out;
      }

      function renderLevelsHtml() {
        const cfg = S.config;
        const unlockedCount = cfg ? cfg.levels.filter((l) => l.unlocked).length : 0;
        const out = [];
        out.push('<div class="mgm-top-head">');
        out.push('<div><h2 class="mgm-h2">🌈 ' + trText('花露合成') + '</h2>');
        out.push('<div class="mgm-sub">' + trText('关卡 {0} / {1} 已解锁', [unlockedCount, cfg ? cfg.totalLevels : 40]) + '</div></div>');
        out.push('<button type="button" class="mgm-btn mgm-btn-sm" data-mgm-act="help">📖 ' + trText('玩法') + '</button>');
        out.push('</div>');

        if (S.loading && !cfg) {
          out.push('<div class="mgm-card mgm-status">⏳ ' + trText('正在加载关卡…') + '</div>');
          return out.join('');
        }
        if (S.loadError && (!cfg || !cfg.levels.length)) {
          out.push('<div class="mgm-card mgm-status"><p>' + trText(S.loadError) + '</p>');
          out.push('<button type="button" class="mgm-btn mgm-btn-gold" data-mgm-act="reload-config">' + trText('重试') + '</button></div>');
          return out.join('');
        }
        if (cfg && cfg.enabled === false) {
          out.push('<div class="mgm-card mgm-status">' + trText('花露合成暂未开放，请稍后再来') + '</div>');
          return out.join('');
        }
        if (!cfg) {
          out.push('<div class="mgm-card mgm-status">' + trText('正在加载关卡…') + '</div>');
          return out.join('');
        }

        out.push('<div class="mgm-stat-strip">');
        out.push('<div class="mgm-stat-chip">⭐ ' + trText('总星数') + ' ' + fmtNum(cfg.totalStars) + '/' + fmtNum(cfg.totalLevels * 3) + '</div>');
        if (cfg.dailyRewardedPlays > 0) {
          out.push('<div class="mgm-stat-chip">🎁 ' + trText('今日奖励 {0}/{1}', [cfg.rewardedPlaysToday, cfg.dailyRewardedPlays]) + '</div>');
        }
        out.push('</div>');
        out.push('<div class="mgm-legend"><span>🌈 ' + trText('虹露关') + '</span><span>🪨 ' + trText('苔石关') + '</span><span style="margin-left:auto">' + trText('点击解锁的关卡开始挑战') + '</span></div>');
        out.push('<div class="mgm-levels">' + cfg.levels.map(levelCardHtml).join('') + '</div>');
        return out.join('');
      }

      function levelCardHtml(lv) {
        const locked = !lv.unlocked;
        const cls = locked ? 'mgm-lv locked' : (lv.cleared ? 'mgm-lv cleared' : 'mgm-lv');
        const badges = [];
        if (lv.obstacles && lv.obstacles.length) badges.push('🪨');
        if (lv.wild) badges.push('🌈');
        const lockHtml = locked ? ' <span class="mgm-lv-lock">🔒</span>' : '';
        const badgeHtml = S.startingLevelId === lv.id
          ? '<span class="mgm-lv-reward">' + trText('开局中…') + '</span>'
          : '<span>' + badges.join(' ') + '</span>';
        return '<button type="button" class="' + cls + '" data-mgm-level="' + lv.id + '" aria-label="' + trText('第 {0} 关', [lv.id]) + '">'
          + '<div class="mgm-lv-num">' + lv.id + lockHtml + '</div>'
          + '<div class="mgm-lv-name">' + escHtml(tr.level(lv.name || '')) + '</div>'
          + '<div class="mgm-stars">' + starsInlineHtml(lv.stars) + '</div>'
          + '<div class="mgm-lv-badges">' + badgeHtml + '</div>'
          + '</button>';
      }

      function playHudCard(label, valueHtml, foot) {
        return '<div class="mgm-hud-card"><div class="mgm-hud-label">' + escHtml(label) + '</div>'
          + '<div class="mgm-hud-value">' + valueHtml + '</div>'
          + (foot ? '<div class="mgm-hud-foot">' + foot + '</div>' : '') + '</div>';
      }

      function renderPlayHtml() {
        const st = S.session;
        const lv = S.level || {};
        const objList = st.objectiveList();
        const won = st.objectivesMet();
        const bonus = st.movesBonus();
        const limit = lv.moves != null ? lv.moves : st.maxMoves;

        const head = '<div class="mgm-row mgm-between" style="margin-bottom:8px;flex-wrap:nowrap">'
          + '<button type="button" class="mgm-btn mgm-btn-sm" data-mgm-act="levels">‹ ' + trText('返回选关') + '</button>'
          + '<div style="flex:1;min-width:0;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:800;color:#ffe7a6;font-size:14px">'
          + trText('第 {0} 关', [lv.id || 0]) + (lv.name ? ' · ' + escHtml(tr.level(lv.name)) : '') + '</div>'
          + '<button type="button" class="mgm-btn mgm-btn-sm" data-mgm-act="help">📖 ' + trText('玩法') + '</button>'
          + '</div>';

        const hud = '<div class="mgm-play-hud">'
          + playHudCard(tr('剩余步数'), fmtNum(st.movesLeft), escHtml(tr('步数 {0}/{1}', [st.movesUsed, limit])))
          + playHudCard(tr('当前得分'), fmtNum(st.score), bonus > 0 ? trText('剩余步奖励 +{0}', [fmtNum(bonus)]) : escHtml(fmtNum(st.settleScore())))
          + playHudCard(tr('星级'), '<div class="mgm-stars" style="font-size:18px">' + starsInlineHtml(won ? st.stars() : 0) + '</div>', escHtml(tr('预计结算') + ' ' + fmtNum(st.settleScore())))
          + '</div>';

        const objHtml = '<div class="mgm-obj-row">' + objectiveChipsHtml(objList, st, tr) + '</div>';

        let winBox = '';
        if (won) {
          winBox = '<div class="mgm-win-box"><div class="mgm-win-title">🎉 ' + trText('目标达成！点此结算') + '</div>'
            + '<div class="mgm-win-sub">' + trText('也可继续滑动刷高分：每多用 1 步，剩余步奖励减少 20 分。') + '</div>'
            + '<button type="button" class="mgm-btn mgm-btn-gold" data-mgm-act="settle" ' + (S.settling ? 'disabled' : '') + '>'
            + (S.settling ? trText('结算中…') : '🏆 ' + trText('点此结算')) + '</button></div>';
        }

        let bannerText = tr('巧用虹露可合成任意花露');
        let bannerHot = false;
        if (S.stuck) bannerText = tr('棋盘已无可合成移动，正在自动结算…');
        else if (st.movesLeft <= 0) bannerText = tr('步数已用完，正在自动结算…');
        else if (S.banner) { bannerText = S.banner.text; bannerHot = !!S.banner.hot; }
        const bannerHtml = '<div class="mgm-banner-slot"><div class="mgm-banner-pill' + (bannerHot ? ' hot' : '') + '"' + (S.banner ? ' data-mgm-turn-banner="1"' : '') + '>'
          + escHtml(bannerText) + '</div></div>';

        const shakeCls = S.shake ? ' mgm-board-shake' : '';
        const floatHtml = (S.fx && S.fx.gained > 0 && !S.stuck && st.movesLeft > 0)
          ? '<div class="mgm-float-score" data-mgm-float="' + S.fx.id + '">+' + escHtml(fmtCurrent(S.fx.gained)) + '</div>'
          : '';
        const boardHtml = '<div class="mgm-board-wrap"><div class="mgm-board' + shakeCls + '" data-mgm-board="1" role="application" aria-label="merge-board">'
          + boardCellsHtml(st.cells, S.animMap, tr) + '</div>' + floatHtml + '</div>';

        const dirs = [
          { n: 0, sym: '↑', lbl: '↑' },
          { n: 1, sym: '↓', lbl: '↓' },
          { n: 2, sym: '←', lbl: '←' },
          { n: 3, sym: '→', lbl: '→' },
        ];
        const dpad = '<div class="mgm-dpad">' + dirs.map((d) => '<button type="button" class="mgm-dir-btn" data-mgm-dir="' + d.n + '" aria-label="' + d.lbl + '">' + d.sym + '</button>').join('') + '</div>';

        const actions = '<div class="mgm-actions">'
          + '<button type="button" class="mgm-btn' + (won ? ' mgm-btn-gold' : '') + '" data-mgm-act="settle" ' + (S.settling ? 'disabled' : '') + '>' + (S.settling ? trText('结算中…') : trText('点此结算')) + '</button>'
          + '<button type="button" class="mgm-btn" data-mgm-act="restart" ' + (S.startingLevelId ? 'disabled' : '') + '>' + trText('重开') + '</button>'
          + '<button type="button" class="mgm-btn" data-mgm-act="levels">' + trText('返回选关') + '</button>'
          + '</div>';
        const hint = '<div class="mgm-kbd-hint">' + trText('滑动棋盘、按方向键或点击下方按钮移动') + '</div>';

        return head + hud + objHtml + winBox + bannerHtml + boardHtml + dpad + actions + hint;
      }

      function fmtCurrent(n) {
        return fmtNum(n);
      }

      function renderModalsHtml() {
        let out = '';
        if (S.showHelp) out += helpModalHtml();
        if (S.confirmRestart && !S.settleResult) out += confirmRestartHtml();
        if (S.startingLevelId && S.view === 'play' && !S.showHelp) {
          out += '<div class="mgm-modal-mask" data-mgh-modal="1"><div class="mgm-dialog" style="max-width:300px"><div style="font-size:28px">🌱</div><div style="margin-top:8px;font-weight:700">' + trText('开局中…') + '</div></div></div>';
        }
        if (S.settling) out += settlingModalHtml();
        if (S.settleError && !S.settleResult && !S.settling) out += settleErrorHtml();
        if (S.settleResult) out += resultModalHtml();
        return out;
      }

      function helpModalHtml() {
        const items = [
          ['🌸', '基础 2048 合成', '滑动让花露移动：相同等级（1~10 级）的两颗花露相撞合成更高一级，每颗每步最多参与一次合成。每次有效滑动后随机落下 1 颗新花露（多数为 1 级，部分直接是 2 级）；无效滑动不落子。'],
          ['🌈', '虹露万能花露', '七彩虹露可与 1~9 级任意花露合成并使其升 1 级（10 级满级不再合成），两颗虹露不会互相合成。第 4 关起出现（前 3 关无虹露），落子时有 6% 概率出现；若连续 12 次落子没出虹露，下一次落子必出虹露保底。'],
          ['🪨', '苔石障碍', '灰绿苔石不可移动也不可合成，会把所在行或列切成若干段，各段独立压缩合成。前 5 关没有苔石，第 6 关起按关卡布局出现。'],
          ['🎯', '目标类型说明', null],
          ['✨', '计分与星级', '合成源等级 t 得 10×2^(t-1) 基础分，一步内第 k 次合成再乘 (k+3)/4（向下取整）；一步合成 ≥3 对触发「大合成」本步总分 +50%。通关时剩余每步额外 +20 分；通关保底 1 星，总分达到 2 星、3 星分数线可拿 2~3 星。'],
          ['🎁', '奖励与重开', '首次通关奖励最丰厚；已通关关卡重复通关有每日奖励次数上限，达到上限后仍可继续游玩刷新成绩但不发奖励。重开或返回选关会放弃本局未结算进度（不发奖励）。'],
        ];
        let html = '<div class="mgm-modal-mask" data-mgh-modal="1" data-mgm-mask="help"><div class="mgm-dialog mgm-dialog-wide" role="dialog" aria-modal="true">';
        html += '<div class="mgm-row mgm-between"><h3 class="mgm-dialog-title" style="margin:0;text-align:left">' + trText('玩法说明') + '</h3><button type="button" class="mgm-btn mgm-btn-sm mgm-btn-ghost" data-mgm-act="close-help">✕</button></div>';
        html += '<div class="mgm-special-row">'
          + '<div class="mgm-special-box"><div class="mini-demo" style="overflow:hidden;position:relative">' + tileHtml(-1, '', tr) + '</div><span>' + trText('虹露 · 万能花露') + '</span></div>'
          + '<div class="mgm-special-box"><div class="mini-demo" style="overflow:hidden;position:relative;display:flex;align-items:center;justify-content:center">' + tileHtml(-2, '', tr) + '</div><span>' + trText('苔石') + '</span></div>'
          + '</div>';
        html += '<div class="mgm-help-list">';
        items.forEach((it) => {
          html += '<div class="mgm-help-item"><div class="mgm-help-title">' + it[0] + ' ' + trText(it[1]) + '</div>';
          if (it[1] === '目标类型说明') {
            const goals = [
              '合成指定花露（REACH）：最高花露等级达到目标等级',
              '分数达标（SCORE）：累计合成得分达到目标分（不含剩余步奖励）',
              '合成次数（MERGES）/ 连击（COMBO）：完成指定次数合成，或达成指定次数「单步合成 ≥2 对」的连击',
              '收集花露（COLLECT）：通过「合成」获得指定数量对应等级的花露（开局与随机落下的不计入）',
              '虹露合成（WILDMERGE）：使用虹露参与合成的次数达到目标',
            ];
            html += '<div class="mgm-help-body">' + goals.map((g) => '<div style="margin-top:3px">• ' + trText(g) + '</div>').join('') + '</div>';
          } else {
            html += '<div class="mgm-help-body">' + trText(it[2]) + '</div>';
          }
          html += '</div>';
        });
        html += '</div><div class="mgm-dialog-actions"><button type="button" class="mgm-btn mgm-btn-gold" data-mgm-act="close-help">' + trText('我知道了') + '</button></div></div></div>';
        return html;
      }

      function confirmRestartHtml() {
        return '<div class="mgm-modal-mask" data-mgh-modal="1" data-mgm-mask="restart"><div class="mgm-dialog" role="dialog" aria-modal="true">'
          + '<h3 class="mgm-dialog-title">' + trText('重新开始本关？') + '</h3>'
          + '<div class="mgm-sub" style="font-size:13px;line-height:1.7">' + trText('将放弃当前未结算进度并重新开局，本局不会发放奖励。') + '</div>'
          + '<div class="mgm-dialog-actions">'
          + '<button type="button" class="mgm-btn" data-mgm-act="restart-cancel">' + trText('取消') + '</button>'
          + '<button type="button" class="mgm-btn mgm-btn-gold" data-mgm-act="restart-confirm">' + trText('确认重开') + '</button>'
          + '</div></div></div>';
      }

      function settlingModalHtml() {
        return '<div class="mgm-modal-mask" data-mgh-modal="1"><div class="mgm-dialog" style="max-width:320px">'
          + '<div style="font-size:34px;line-height:1.2">🌸</div>'
          + '<div style="margin-top:10px;font-size:16px;font-weight:800;color:#ffe7a6">' + trText('正在结算，请稍候…') + '</div>'
          + '</div></div>';
      }

      function settleErrorHtml() {
        return '<div class="mgm-modal-mask" data-mgh-modal="1"><div class="mgm-dialog" role="dialog" aria-modal="true">'
          + '<h3 class="mgm-dialog-title">' + trText('结算未完成') + '</h3>'
          + '<div class="mgm-sub" style="font-size:13px;line-height:1.6">' + trText(S.settleError) + '</div>'
          + '<div class="mgm-dialog-actions">'
          + '<button type="button" class="mgm-btn mgm-btn-gold" data-mgm-act="retry-settle">' + trText('重新结算') + '</button>'
          + '<button type="button" class="mgm-btn" data-mgm-act="levels">' + trText('返回关卡列表') + '</button>'
          + '</div></div></div>';
      }

      function resultModalHtml() {
        const res = S.settleResult || {};
        const won = !!res.won;
        const stars = Math.max(0, Math.min(3, Number(res.stars) || 0));
        const lvMoves = (S.level && S.level.moves != null) ? S.level.moves : (S.session ? S.session.maxMoves : 0);
        const usedMoves = res.movesUsed != null ? Number(res.movesUsed) : (S.settleBody ? S.settleBody.moves.length : 0);
        const maxTierNum = Math.max(1, Number(res.maxTier) || 1);

        let html = '<div class="mgm-modal-mask" data-mgh-modal="1"><div class="mgm-dialog" role="dialog" aria-modal="true">';
        html += '<div style="font-size:28px">' + (won ? '🎉' : '🌿') + '</div>';
        html += '<h3 class="mgm-dialog-title">' + (won ? trText('过关啦！') : trText('挑战未完成')) + '</h3>';
        html += '<div class="mgm-sub" style="margin-top:-4px">' + trText('第 {0} 关', [(S.level && S.level.id) || Number(res.levelId) || 1]) + '</div>';

        html += '<div class="mgm-big-stars">';
        for (let i = 0; i < 3; i += 1) {
          const lit = i < stars;
          html += '<span class="s' + (lit ? ' lit' : '') + '" style="animation-delay:' + (i * 0.2).toFixed(2) + 's">★</span>';
        }
        html += '</div>';

        html += '<div class="mgm-score-big">' + escHtml(fmtNum(res.score)) + '</div>';
        html += '<div class="mgm-sub" style="font-weight:700;color:#d5ecdf">' + trText('本局得分') + '</div>';
        if (res.movesBonus != null) {
          const bonus = Number(res.movesBonus) || 0;
          const base = (Number(res.score) || 0) - bonus;
          html += '<div class="mgm-breakdown">' + trText('基础分 {0} + 剩余步奖励 {1}', [fmtNum(base), fmtNum(bonus)]) + '</div>';
        }
        html += '<div class="mgm-breakdown">' + trText('步数 {0}/{1}', [usedMoves, lvMoves]) + ' · ' + trText('最高花露：{0}', [tr.tier(maxTierNum)]) + '</div>';
        if (S.level) {
          html += '<div class="mgm-breakdown" style="color:#a9cbb6">' + trText('2 星线 {0} · 3 星线 {1}', [fmtNum(S.level.star2Score), fmtNum(S.level.star3Score)]) + '</div>';
        }

        if (Array.isArray(res.objectives) && res.objectives.length) {
          const trTierFn = (t) => tr.tier(t);
          html += '<div class="mgm-obj-check">';
          res.objectives.forEach((o) => {
            const label = objectiveLabelFor(o, tr, trTierFn);
            const p = Number(o.progress) || 0;
            const c = Number(o.count) || 0;
            const val = o.kind === 'SCORE' ? (fmtNum(p) + '/' + fmtNum(c)) : (p + '/' + c);
            html += '<div class="mgm-obj-check-row"><span>' + (o.done ? '✅' : '◻️') + ' ' + escHtml(label) + '</span><strong style="color:' + (o.done ? '#9ef0b8' : '#ffd08a') + '">' + escHtml(val) + '</strong></div>';
          });
          html += '</div>';
        }

        html += '<div class="mgm-reward-box">';
        const showRewards = won && hasVisibleRewards(res.rewards);
        if (showRewards) {
          html += '<div style="font-size:12px;font-weight:800;color:#ffe6a3">' + trText('获得奖励') + '</div>' + rewardPillsHtml(res.rewards, tr);
          if (res.capped) html += '<div class="mgm-sub" style="margin-top:6px">' + trText('今日奖励次数已用完，仍可继续挑战刷新记录') + '</div>';
        } else {
          const fallbackKey = !won
            ? '本局未通关，通关后可获得金币与花种奖励'
            : (res.capped ? '今日奖励次数已用完，仍可继续挑战刷新记录' : '本局无额外奖励，继续冲击更高星级吧');
          html += '<div class="mgm-sub" style="font-size:12.5px;line-height:1.6">' + trText(fallbackKey) + '</div>';
        }
        html += '</div>';

        const daily = dailyText();
        if (daily) html += '<div class="mgm-sub" style="margin-top:6px" data-mgm-daily>' + escHtml(daily) + '</div>';

        html += '<div class="mgm-dialog-actions">';
        html += '<button type="button" class="mgm-btn mgm-btn-gold" data-mgm-act="replay">' + trText('再来一局') + '</button>';
        const nextLv = (won && S.level && S.config && Array.isArray(S.config.levels))
          ? S.config.levels.find((l) => l.id === Number(S.level.id) + 1 && l.unlocked)
          : null;
        if (nextLv) {
          html += '<button type="button" class="mgm-btn" data-mgm-act="next-level" data-mgm-next="' + nextLv.id + '">' + trText('下一关') + '</button>';
        }
        html += '<button type="button" class="mgm-btn" data-mgm-act="levels">' + trText('返回选关') + '</button>';
        html += '</div></div></div>';
        return html;
      }

      function runAction(act, el) {
        if (act === 'help') {
          S.showHelp = true;
          render(false);
        } else if (act === 'close-help') {
          S.showHelp = false;
          render(false);
        } else if (act === 'levels') {
          if (S.settling) return;
          leaveToLevels();
        } else if (act === 'restart') {
          if (S.startingLevelId || S.settling || !S.level) return;
          if (S.session && S.session.movesUsed > 0 && !S.settleResult) {
            S.confirmRestart = true;
            render(false);
          } else {
            startLevel(S.level.id);
          }
        } else if (act === 'restart-cancel') {
          S.confirmRestart = false;
          render(false);
        } else if (act === 'restart-confirm') {
          if (S.level) {
            const id = S.level.id;
            S.confirmRestart = false;
            startLevel(id);
          }
        } else if (act === 'settle' || act === 'retry-settle') {
          settleCurrent();
        } else if (act === 'replay') {
          if (S.level) startLevel(S.level.id);
        } else if (act === 'next-level') {
          const nextId = Number(el.getAttribute('data-mgm-next'));
          startLevel(nextId);
        } else if (act === 'reload-config') {
          loadConfig(false);
        }
      }

      function onClick(ev) {
        if (S.destroyFlag) return;
        const target = ev.target;
        if (!target || typeof target.closest !== 'function') return;

        const dirBtn = target.closest('[data-mgm-dir]');
        if (dirBtn && container.contains(dirBtn)) {
          ev.preventDefault();
          doMove(Number(dirBtn.getAttribute('data-mgm-dir')));
          return;
        }
        const lvBtn = target.closest('[data-mgm-level]');
        if (lvBtn && container.contains(lvBtn)) {
          ev.preventDefault();
          if (!lvBtn.disabled) startLevel(lvBtn.getAttribute('data-mgm-level'));
          return;
        }
        const actBtn = target.closest('[data-mgm-act]');
        if (actBtn && container.contains(actBtn)) {
          ev.preventDefault();
          runAction(actBtn.getAttribute('data-mgm-act'), actBtn);
          return;
        }
        if (target.hasAttribute && target.hasAttribute('data-mgm-mask')) {
          const kind = target.getAttribute('data-mgm-mask');
          if (kind === 'help' && S.showHelp) {
            S.showHelp = false;
            render(false);
          } else if (kind === 'restart' && S.confirmRestart) {
            S.confirmRestart = false;
            render(false);
          }
        }
      }

      function onPointerDown(ev) {
        if (S.destroyFlag || S.view !== 'play' || !S.session) return;
        if (S.showHelp || S.confirmRestart || S.settling || S.settleResult || S.settleError) return;
        const target = ev.target;
        const board = target && typeof target.closest === 'function' ? target.closest('[data-mgm-board]') : null;
        if (!board) return;
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        swipeStart = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
      }

      function onPointerUp(ev) {
        if (!swipeStart || ev.pointerId !== swipeStart.id) return;
        const dx = ev.clientX - swipeStart.x;
        const dy = ev.clientY - swipeStart.y;
        swipeStart = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : (dy > 0 ? 1 : 0);
        doMove(dir);
      }

      function onPointerCancel() {
        swipeStart = null;
      }

      function onTouchStart(ev) {
        if (S.destroyFlag || S.view !== 'play' || !S.session || !ev.changedTouches || !ev.changedTouches.length) return;
        const t = ev.changedTouches[0];
        const target = t.target || ev.target;
        const board = target && typeof target.closest === 'function' ? target.closest('[data-mgm-board]') : null;
        if (!board) return;
        swipeStart = { id: t.identifier, x: t.clientX, y: t.clientY };
      }

      function onTouchEnd(ev) {
        if (!swipeStart || !ev.changedTouches || !ev.changedTouches.length) return;
        let found = null;
        for (let i = 0; i < ev.changedTouches.length; i += 1) {
          if (ev.changedTouches[i].identifier === swipeStart.id) found = ev.changedTouches[i];
        }
        if (!found) return;
        const dx = found.clientX - swipeStart.x;
        const dy = found.clientY - swipeStart.y;
        swipeStart = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
        doMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : (dy > 0 ? 1 : 0));
      }

      function isTypingTarget(target) {
        if (!target || !target.tagName) return false;
        const tag = String(target.tagName).toUpperCase();
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
      }

      function onKeyDown(ev) {
        if (S.destroyFlag) return;
        if (container.isConnected === false) return;
        if (ev.key === 'Escape') {
          if (S.showHelp) {
            ev.preventDefault();
            S.showHelp = false;
            render(false);
          } else if (S.confirmRestart) {
            ev.preventDefault();
            S.confirmRestart = false;
            render(false);
          }
          return;
        }
        if (S.view !== 'play') return;
        if (isTypingTarget(ev.target)) return;
        const map = { ArrowUp: 0, ArrowDown: 1, ArrowLeft: 2, ArrowRight: 3 };
        if (ev.key in map) {
          ev.preventDefault();
          doMove(map[ev.key]);
        }
      }

      function onLangChange() {
        if (S.destroyFlag) return;
        render(false);
      }

      container.addEventListener('click', onClick);
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('bloom-lang-change', onLangChange);
      if (typeof window.PointerEvent === 'function') {
        container.addEventListener('pointerdown', onPointerDown);
        container.addEventListener('pointerup', onPointerUp);
        container.addEventListener('pointercancel', onPointerCancel);
      } else {
        container.addEventListener('touchstart', onTouchStart, { passive: true });
        container.addEventListener('touchend', onTouchEnd, { passive: true });
      }

      container.__mgmDebug = { state: S, doMove, startLevel, settleCurrent };

      render(true);
      loadConfig(false);

      return function cleanup() {
        S.destroyFlag = true;
        S.roundSeq += 1;
        clearAuto();
        timers.forEach((id) => clearTimeout(id));
        timers.clear();
        S.autoTimer = null;
        bannerTimer = null;
        S.shakeTimer = null;
        container.removeEventListener('click', onClick);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('bloom-lang-change', onLangChange);
        if (typeof window.PointerEvent === 'function') {
          container.removeEventListener('pointerdown', onPointerDown);
          container.removeEventListener('pointerup', onPointerUp);
          container.removeEventListener('pointercancel', onPointerCancel);
        } else {
          container.removeEventListener('touchstart', onTouchStart);
          container.removeEventListener('touchend', onTouchEnd);
        }
        try { delete container.__mgmDebug; } catch (e) { /* ignore */ }
        container.innerHTML = '';
      };
    }



    const mergeDef = {
      titleZh: '花露合成',
      titleEn: 'Dew Merge',
      descZh: '滑动合成升级花露，巧用虹露万能花露与苔石障碍闯关夺星。',
      descEn: 'Slide to merge flower dew, combine the rainbow Wild Dew, and navigate around moss rock obstacles across 40 rewarding levels.',
      icon: '🌈',
      mount(container, api) {
        return mountDewMerge(container, api);
      },
    };

    window.BTDewMergeDef = mergeDef;

    function registerMergeDef() {
      try {
        if (window.BTMiniGames && typeof window.BTMiniGames.register === 'function') {
          window.BTMiniGames.register('merge', mergeDef);
          return true;
        }
      } catch (e) {
        console.warn('[DewMerge] register failed:', e);
      }
      return false;
    }

    if (!registerMergeDef()) {
      const onReady = () => registerMergeDef();
      window.addEventListener('bt-mini-games-ready', onReady);
      window.addEventListener('bt-minigames-ready', onReady);
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', onReady, { once: true });
      }
      window.addEventListener('load', onReady, { once: true });
    }
  })();
}
