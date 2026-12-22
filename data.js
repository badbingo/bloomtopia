// Bloomtopia 网页测试版：静态数据与通用工具
const DOMINANCE = {
  color: ['V', 'B', 'R', 'P', 'W'],
  shape: ['C', 'D', 'S'],
  scent: ['M', 'H', 'N'],
};

const ALLELE_NAMES = {
  color: { V: '紫', B: '蓝', R: '红', P: '粉', W: '白' },
  shape: { C: '水晶', D: '重瓣', S: '单瓣' },
  scent: { M: '月光', H: '蜜香', N: '无香' },
};

const ALLELE_COLORS = {
  V: '#8e6bbf',
  B: '#5b8fd6',
  R: '#d96b6b',
  P: '#e58fb0',
  W: '#cfc8bd',
  C: '#63bdb8',
  D: '#dfa35c',
  S: '#9dbb78',
  M: '#6f86c9',
  H: '#c9933c',
  N: '#9daf9a',
};

const RARITY_LABELS = {
  COMMON: '普通',
  UNCOMMON: '少见',
  RARE: '稀有',
  LEGENDARY: '传说',
};

const SOURCE_LABELS = {
  PLANT: '播种',
  HARVEST: '收获',
  BREEDING: '杂交',
  SHOP: '商店',
};

const REASON_LABELS = {
  WELCOME_GRANT: '初始赠礼',
  HARVEST: '收获',
  BREEDING_COST: '杂交费用',
  SHOP_PURCHASE: '商店购买',
  ORDER_REWARD: '订单奖励',
  ACHIEVEMENT_REWARD: '成就奖励',
  QUEST_REWARD: '主线奖励',
  EVENT_REWARD: '活动奖励',
  TUTORIAL_REWARD: '引导奖励',
  ADMIN_GRANT: '运营调整',
};

const CURRENCY_LABELS = {
  coins: '金币',
  petals: '花瓣',
  dew: '露水',
  stardust: '星尘',
};

const STATUS_LABELS = {
  ACTIVE: '进行中',
  COMPLETED: '已完成',
  EXPIRED: '已过期',
};

const NOTIFICATION_TYPE_LABELS = {
  SYSTEM: '系统',
  FRIEND_REQUEST: '好友请求',
  FRIEND_ACCEPTED: '好友通过',
  GARDEN_WATERED: '花园浇水',
  GARDEN_LIKED: '花园点赞',
  GARDEN_MESSAGE: '花园留言',
};

const DECORATION_SLOT_LABELS = ['展示位 1', '展示位 2', '展示位 3'];

const TUTORIAL_STEPS = [
  { key: 't_welcome', title: '欢迎来到花园', description: '点击开始，开启你的种花之旅。', hint: '点击下方按钮确认', sortOrder: 0, conditionType: 'CONFIRM', target: 1, rewards: { xp: 10, coins: 20, petals: 0, stardust: 0 } },
  { key: 't_plant', title: '播种第一朵花', description: '前往花园，在空地块播下一颗花种。', hint: '花园 → 选择花种 → 播种', sortOrder: 1, conditionType: 'PLANT_COUNT', target: 1, rewards: { xp: 20, coins: 30, petals: 1, stardust: 0 } },
  { key: 't_harvest', title: '收获成熟花朵', description: '等待花朵成熟后收获，获得金币与花瓣。', hint: '花园 → 成熟后点击收获', sortOrder: 2, conditionType: 'HARVEST_COUNT', target: 1, rewards: { xp: 30, coins: 40, petals: 1, stardust: 0 } },
  { key: 't_shop', title: '逛逛商店', description: '在商店购买一朵花，快速扩充花园。', hint: '商店 → 购买任意花朵', sortOrder: 3, conditionType: 'SHOP_PURCHASE_COUNT', target: 1, rewards: { xp: 30, coins: 20, petals: 0, stardust: 0 } },
  { key: 't_codex', title: '查看图鉴', description: '图鉴收录 2 种花，了解你的收藏进度。', hint: '图鉴 → 查看已收录花种', sortOrder: 4, conditionType: 'DISCOVER_FLOWERS', target: 2, rewards: { xp: 40, coins: 50, petals: 2, stardust: 0 } },
  { key: 't_breed', title: '尝试杂交', description: '用两朵不同花进行杂交，获得新花种。', hint: '杂交 → 选择亲本 → 开始杂交', sortOrder: 5, conditionType: 'BREED_COUNT', target: 1, rewards: { xp: 60, coins: 80, petals: 2, stardust: 1 } },
  { key: 't_order', title: '完成第一份订单', description: '完成一个花艺订单，领取订单奖励。', hint: '订单 → 准备所需花朵 → 完成订单', sortOrder: 6, conditionType: 'COMPLETE_ORDERS', target: 1, rewards: { xp: 80, coins: 100, petals: 3, stardust: 1 } },
];

const TUTORIAL_STATUS_LABELS = {
  IN_PROGRESS: '进行中',
  COMPLETED: '已完成',
  SKIPPED: '已跳过',
};

const LEADERBOARD_TYPES = {
  level: { label: '等级榜', unit: 'XP' },
  codex: { label: '图鉴榜', unit: '种' },
  orders: { label: '订单榜', unit: '单' },
  harvest: { label: '收获榜', unit: '次' },
};

const FLOWERS = [
  {
    key: 'stardust_pea',
    name: '星尘豌豆',
    rarity: 'COMMON',
    growSeconds: 30,
    yieldCoins: 15,
    yieldPetals: 1,
    description: '30 秒成熟，适合新手熟悉播种与收获。',
    genes: { color: ['P', 'P'], shape: ['S', 'S'], scent: ['N', 'N'] },
  },
  {
    key: 'moonbell',
    name: '月铃花',
    rarity: 'UNCOMMON',
    growSeconds: 300,
    yieldCoins: 60,
    yieldPetals: 2,
    description: '5 分钟成熟，夜晚会发出柔和的月光。',
    genes: { color: ['B', 'B'], shape: ['D', 'D'], scent: ['H', 'H'] },
  },
  {
    key: 'ember_lily',
    name: '余烬百合',
    rarity: 'RARE',
    growSeconds: 1800,
    yieldCoins: 180,
    yieldPetals: 5,
    description: '30 分钟成熟，花瓣像余烬一样缓慢呼吸。',
    genes: { color: ['R', 'R'], shape: ['D', 'D'], scent: ['M', 'M'] },
  },
  {
    key: 'opal_rose',
    name: '月华欧泊玫瑰',
    rarity: 'LEGENDARY',
    growSeconds: 7200,
    yieldCoins: 600,
    yieldPetals: 15,
    description: '2 小时成熟，花艺订单中最受追捧的稀有花材。',
    genes: { color: ['V', 'V'], shape: ['C', 'C'], scent: ['H', 'H'] },
  },
  {
    key: 'moonlit_pea',
    name: '月辉豌豆',
    rarity: 'UNCOMMON',
    growSeconds: 180,
    yieldCoins: 80,
    yieldPetals: 3,
    description: '星尘豌豆与月铃花的杂交后代。',
    genes: { color: ['B', 'P'], shape: ['D', 'S'], scent: ['H', 'N'] },
  },
  {
    key: 'ember_bell',
    name: '余烬铃兰',
    rarity: 'RARE',
    growSeconds: 900,
    yieldCoins: 220,
    yieldPetals: 6,
    description: '月铃花与余烬百合的杂交后代。',
    genes: { color: ['B', 'R'], shape: ['D', 'D'], scent: ['M', 'H'] },
  },
  {
    key: 'opal_lily',
    name: '欧泊百合',
    rarity: 'LEGENDARY',
    growSeconds: 3600,
    yieldCoins: 900,
    yieldPetals: 20,
    description: '余烬百合与月华欧泊玫瑰的杂交后代。',
    genes: { color: ['V', 'R'], shape: ['C', 'D'], scent: ['M', 'H'] },
  },
];

const FLOWER_MAP = Object.fromEntries(FLOWERS.map((flower) => [flower.key, flower]));

const RECIPES = [
  { parentAKey: 'moonbell', parentBKey: 'stardust_pea', offspringKey: 'moonlit_pea' },
  { parentAKey: 'ember_lily', parentBKey: 'moonbell', offspringKey: 'ember_bell' },
  { parentAKey: 'ember_lily', parentBKey: 'opal_rose', offspringKey: 'opal_lily' },
];

const SHOP_ITEM_TYPE_LABELS = {
  BLOOM: '花朵',
  SEED: '种子',
  FERTILIZER: '肥料',
  DECORATION: '花园装饰',
};

const SHOP_ITEMS = [
  ...FLOWERS.filter((flower) =>
    ['stardust_pea', 'moonbell', 'ember_lily', 'opal_rose'].includes(flower.key),
  ).map((flower) => ({
    key: `bloom_${flower.key}`,
    name: `${flower.name}花朵`,
    description: `商店出售的${flower.name}花朵，可用于杂交。`,
    itemType: 'BLOOM',
    currency: 'coins',
    price: flower.yieldCoins,
    flowerKey: flower.key,
    effectSeconds: null,
  })),
  {
    key: 'seed_stardust_pea',
    name: '星尘豌豆种子',
    description: '可直接播种的星尘豌豆种子，保留完整基因。',
    itemType: 'SEED',
    currency: 'coins',
    price: 12,
    flowerKey: 'stardust_pea',
    effectSeconds: null,
  },
  {
    key: 'seed_moonbell',
    name: '月光铃种子',
    description: '可直接播种的月光铃种子，保留完整基因。',
    itemType: 'SEED',
    currency: 'coins',
    price: 18,
    flowerKey: 'moonbell',
    effectSeconds: null,
  },
  {
    key: 'seed_ember_lily',
    name: '余烬百合种子',
    description: '可直接播种的余烬百合种子，保留完整基因。',
    itemType: 'SEED',
    currency: 'coins',
    price: 24,
    flowerKey: 'ember_lily',
    effectSeconds: null,
  },
  {
    key: 'seed_opal_rose',
    name: '欧泊玫瑰种子',
    description: '用露水兑换的欧泊玫瑰种子，适合快速补齐杂交亲本。',
    itemType: 'SEED',
    currency: 'dew',
    price: 4,
    flowerKey: 'opal_rose',
    effectSeconds: null,
  },
  {
    key: 'fertilizer_growth',
    name: '速生营养液',
    description: '对生长中的地块使用，立即缩短 60 秒生长时间。',
    itemType: 'FERTILIZER',
    currency: 'coins',
    price: 25,
    flowerKey: null,
    effectSeconds: 60,
  },
  {
    key: 'fertilizer_bloom',
    name: '盛放精华',
    description: '浓缩的盛放精华，立即缩短 180 秒生长时间。',
    itemType: 'FERTILIZER',
    currency: 'coins',
    price: 60,
    flowerKey: null,
    effectSeconds: 180,
  },
  {
    key: 'decor_lantern',
    name: '花园长灯',
    description: '暖黄色的花园长灯，点亮夜晚的小径。',
    itemType: 'DECORATION',
    currency: 'coins',
    price: 80,
    flowerKey: null,
    effectSeconds: null,
  },
  {
    key: 'decor_fountain',
    name: '迷你喷泉',
    description: '潺潺流水的小型喷泉，为花园增添生机。',
    itemType: 'DECORATION',
    currency: 'coins',
    price: 120,
    flowerKey: null,
    effectSeconds: null,
  },
  {
    key: 'decor_statue',
    name: '守园精灵雕像',
    description: '守护花园的精灵雕像，欢迎每位来访的朋友。',
    itemType: 'DECORATION',
    currency: 'coins',
    price: 200,
    flowerKey: null,
    effectSeconds: null,
  },
];

const ORDER_TEMPLATES = [
  {
    key: 'spring_bouquet',
    title: '春日小花束',
    description: '用新鲜的星尘豌豆扎一束春日小花。',
    rewardCoins: 60,
    rewardPetals: 2,
    rewardStardust: 0,
    requirements: [{ flowerKey: 'stardust_pea', quantity: 3 }],
  },
  {
    key: 'moonlit_arrangement',
    title: '月辉花艺',
    description: '月铃花与星尘豌豆的组合，适合夜晚的窗台。',
    rewardCoins: 200,
    rewardPetals: 6,
    rewardStardust: 1,
    requirements: [
      { flowerKey: 'moonbell', quantity: 2 },
      { flowerKey: 'stardust_pea', quantity: 2 },
    ],
  },
  {
    key: 'ember_wreath',
    title: '余烬花环',
    description: '余烬百合点缀月铃花，温暖而热烈。',
    rewardCoins: 420,
    rewardPetals: 12,
    rewardStardust: 3,
    requirements: [
      { flowerKey: 'ember_lily', quantity: 1 },
      { flowerKey: 'moonbell', quantity: 2 },
    ],
  },
  {
    key: 'opal_masterpiece',
    title: '欧泊花艺杰作',
    description: '以月华欧泊玫瑰为主花的高阶花艺作品。',
    rewardCoins: 1500,
    rewardPetals: 40,
    rewardStardust: 10,
    requirements: [
      { flowerKey: 'opal_rose', quantity: 1 },
      { flowerKey: 'ember_lily', quantity: 2 },
    ],
  },
  {
    key: 'hybrid_showcase',
    title: '杂交花艺展',
    description: '展示你的培育成果：月辉豌豆与余烬铃兰。',
    rewardCoins: 600,
    rewardPetals: 15,
    rewardStardust: 4,
    requirements: [
      { flowerKey: 'moonlit_pea', quantity: 1 },
      { flowerKey: 'ember_bell', quantity: 1 },
    ],
  },
];

const ACHIEVEMENTS = [
  { key: 'first_sprout', title: '初绽新芽', description: '第一次在花园播种。', conditionType: 'PLANT_COUNT', target: 1, rewardCoins: 20, rewardPetals: 0, rewardStardust: 0 },
  { key: 'first_harvest', title: '初次收获', description: '第一次收获成熟的花朵。', conditionType: 'HARVEST_COUNT', target: 1, rewardCoins: 30, rewardPetals: 1, rewardStardust: 0 },
  { key: 'green_thumb', title: '绿手指', description: '累计收获 10 次花朵。', conditionType: 'HARVEST_COUNT', target: 10, rewardCoins: 120, rewardPetals: 3, rewardStardust: 0 },
  { key: 'flower_collector', title: '图鉴收藏家', description: '图鉴中收录 4 种花。', conditionType: 'DISCOVER_FLOWERS', target: 4, rewardCoins: 150, rewardPetals: 5, rewardStardust: 0 },
  { key: 'master_breeder', title: '育种大师', description: '累计完成 3 次杂交。', conditionType: 'BREED_COUNT', target: 3, rewardCoins: 200, rewardPetals: 4, rewardStardust: 1 },
  { key: 'order_rookie', title: '订单新星', description: '完成第一个花艺订单。', conditionType: 'COMPLETE_ORDERS', target: 1, rewardCoins: 50, rewardPetals: 1, rewardStardust: 0 },
  { key: 'order_expert', title: '订单达人', description: '累计完成 5 个花艺订单。', conditionType: 'COMPLETE_ORDERS', target: 5, rewardCoins: 300, rewardPetals: 8, rewardStardust: 2 },
  { key: 'first_purchase', title: '初次购物', description: '在商店完成第一次购买。', conditionType: 'SHOP_PURCHASE_COUNT', target: 1, rewardCoins: 20, rewardPetals: 0, rewardStardust: 0 },
  { key: 'coin_collector', title: '金币达人', description: '通过收获与订单累计获得 500 金币。', conditionType: 'EARN_COINS', target: 500, rewardCoins: 100, rewardPetals: 2, rewardStardust: 0 },
  { key: 'codex_master', title: '图鉴大师', description: '图鉴中收录全部 7 种花。', conditionType: 'DISCOVER_FLOWERS', target: 7, rewardCoins: 500, rewardPetals: 20, rewardStardust: 5 },
];

const QUESTS = [
  { key: 'q_plant_first', title: '初入花园', description: '在花园播种第一朵花。', chapter: 1, conditionType: 'PLANT_COUNT', target: 1, rewardXp: 20, rewardCoins: 30, rewardPetals: 0, rewardStardust: 0 },
  { key: 'q_harvest_first', title: '第一次收获', description: '收获一朵成熟的花。', chapter: 1, conditionType: 'HARVEST_COUNT', target: 1, rewardXp: 30, rewardCoins: 40, rewardPetals: 1, rewardStardust: 0 },
  { key: 'q_shop_first', title: '逛逛商店', description: '在商店购买任意花朵。', chapter: 1, conditionType: 'SHOP_PURCHASE_COUNT', target: 1, rewardXp: 30, rewardCoins: 20, rewardPetals: 0, rewardStardust: 0 },
  { key: 'q_breed_first', title: '初次杂交', description: '完成一次花朵杂交。', chapter: 2, conditionType: 'BREED_COUNT', target: 1, rewardXp: 60, rewardCoins: 80, rewardPetals: 2, rewardStardust: 0 },
  { key: 'q_order_first', title: '第一份订单', description: '完成一个花艺订单。', chapter: 2, conditionType: 'COMPLETE_ORDERS', target: 1, rewardXp: 80, rewardCoins: 100, rewardPetals: 3, rewardStardust: 0 },
  { key: 'q_discover_four', title: '图鉴收藏', description: '图鉴中收录 4 种花。', chapter: 2, conditionType: 'DISCOVER_FLOWERS', target: 4, rewardXp: 100, rewardCoins: 150, rewardPetals: 5, rewardStardust: 0 },
  { key: 'q_harvest_ten', title: '熟练花匠', description: '累计收获 10 次花朵。', chapter: 3, conditionType: 'HARVEST_COUNT', target: 10, rewardXp: 150, rewardCoins: 200, rewardPetals: 8, rewardStardust: 1 },
  { key: 'q_breed_three', title: '杂交进阶', description: '累计完成 3 次杂交。', chapter: 3, conditionType: 'BREED_COUNT', target: 3, rewardXp: 180, rewardCoins: 250, rewardPetals: 10, rewardStardust: 2 },
  { key: 'q_order_three', title: '订单达人', description: '累计完成 3 个花艺订单。', chapter: 3, conditionType: 'COMPLETE_ORDERS', target: 3, rewardXp: 220, rewardCoins: 300, rewardPetals: 12, rewardStardust: 2 },
  { key: 'q_codex_all', title: '图鉴大师', description: '图鉴中收录全部 7 种花。', chapter: 4, conditionType: 'DISCOVER_FLOWERS', target: 7, rewardXp: 300, rewardCoins: 500, rewardPetals: 20, rewardStardust: 5 },
];

const EVENT_TEMPLATES = [
  {
    key: 'season_1',
    title: '花季初章',
    description: '首个赛季：通过播种、收获、杂交、订单与图鉴收集积累赛季积分，解锁赛季里程碑奖励。',
    kind: 'SEASON',
    durationDays: 30,
    milestones: [
      { key: 's1_points_50', title: '花季新芽', description: '赛季累计获得 50 积分。', conditionType: 'EVENT_POINTS', target: 50, rewardXp: 50, rewardCoins: 80, rewardPetals: 3, rewardStardust: 0, sortOrder: 0 },
      { key: 's1_points_150', title: '花季园丁', description: '赛季累计获得 150 积分。', conditionType: 'EVENT_POINTS', target: 150, rewardXp: 100, rewardCoins: 150, rewardPetals: 5, rewardStardust: 1, sortOrder: 1 },
      { key: 's1_points_300', title: '花季之星', description: '赛季累计获得 300 积分。', conditionType: 'EVENT_POINTS', target: 300, rewardXp: 180, rewardCoins: 300, rewardPetals: 10, rewardStardust: 2, sortOrder: 2 },
      { key: 's1_points_600', title: '花季传说', description: '赛季累计获得 600 积分。', conditionType: 'EVENT_POINTS', target: 600, rewardXp: 300, rewardCoins: 600, rewardPetals: 20, rewardStardust: 5, sortOrder: 3 },
    ],
  },
  {
    key: 'winter_market',
    title: '冬日花市',
    description: '限时活动：完成收获、订单、杂交与图鉴目标，领取冬日限定奖励。',
    kind: 'EVENT',
    durationDays: 7,
    milestones: [
      { key: 'wm_harvest_3', title: '冬日收获', description: '活动期间累计收获 3 次花朵。', conditionType: 'HARVEST_COUNT', target: 3, rewardXp: 40, rewardCoins: 60, rewardPetals: 2, rewardStardust: 0, sortOrder: 0 },
      { key: 'wm_order_1', title: '冬日订单', description: '活动期间完成 1 个花艺订单。', conditionType: 'COMPLETE_ORDERS', target: 1, rewardXp: 50, rewardCoins: 80, rewardPetals: 3, rewardStardust: 0, sortOrder: 1 },
      { key: 'wm_breed_1', title: '冬日育种', description: '活动期间完成 1 次杂交。', conditionType: 'BREED_COUNT', target: 1, rewardXp: 60, rewardCoins: 100, rewardPetals: 2, rewardStardust: 1, sortOrder: 2 },
      { key: 'wm_discover_3', title: '冬日图鉴', description: '活动期间图鉴收录 3 种花。', conditionType: 'DISCOVER_FLOWERS', target: 3, rewardXp: 80, rewardCoins: 120, rewardPetals: 4, rewardStardust: 0, sortOrder: 3 },
    ],
  },
];

const EVENT_POINTS_FORMULA = {
  plant: 2,
  harvest: 5,
  breed: 10,
  order: 20,
  discovery: 5,
  shopPurchase: 2,
};

function levelInfo(xpTotal) {
  const total = Math.max(0, Number(xpTotal) || 0);
  let level = 1;
  let remaining = total;
  while (level < 50 && remaining >= 100 * level) {
    remaining -= 100 * level;
    level += 1;
  }
  const xpToNext = level >= 50 ? 0 : 100 * level;
  const percent = xpToNext === 0 ? 100 : Math.min(100, Math.round((remaining / xpToNext) * 100));
  return { level, xpTotal: total, xpInLevel: remaining, xpToNext, percent };
}

const DEMO_KEY = 'bloomtopia-web-demo-v1';

function uid() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function phenotypeOf(genes) {
  const pick = (locus) => {
    const order = DOMINANCE[locus];
    const pair = genes[locus] || [];
    const a = order.indexOf(pair[0]);
    const b = order.indexOf(pair[1]);
    if (a === -1 && b === -1) return '-';
    if (a === -1) return pair[1];
    if (b === -1) return pair[0];
    return a <= b ? pair[0] : pair[1];
  };
  return { color: pick('color'), shape: pick('shape'), scent: pick('scent') };
}

function flowerByKey(key) {
  return FLOWER_MAP[key] || { key, name: key, rarity: 'COMMON', growSeconds: 0, yieldCoins: 0, yieldPetals: 0, description: '' };
}

function flowerName(key) {
  return flowerByKey(key).name;
}

function flowerColor(key) {
  const flower = FLOWER_MAP[key];
  if (!flower) return '#7ba58a';
  const phenotype = flower.phenotype || phenotypeOf(flower.genes);
  return ALLELE_COLORS[phenotype.color] || '#7ba58a';
}

function avatarHtml(flowerKey, large = false) {
  const flower = flowerByKey(flowerKey);
  const bg = flowerColor(flowerKey);
  return `<div class="avatar${large ? ' large' : ''}" style="background:${bg}">${esc(flower.name.slice(0, 1))}</div>`;
}

function formatDuration(seconds) {
  const s = Number(seconds) || 0;
  if (s >= 3600) {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return m ? `${h} 小时 ${m} 分钟` : `${h} 小时`;
  }
  if (s >= 60) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return sec ? `${m} 分 ${sec} 秒` : `${m} 分钟`;
  }
  return `${s} 秒`;
}

function formatRemaining(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatTime(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function rewardChips(rewards) {
  const parts = [];
  if (Number(rewards?.xp) > 0) parts.push(`<span class="badge green">经验 ${esc(rewards.xp)}</span>`);
  if (Number(rewards?.coins) > 0) parts.push(`<span class="badge gold">金币 ${esc(rewards.coins)}</span>`);
  if (Number(rewards?.petals) > 0) parts.push(`<span class="badge pink">花瓣 ${esc(rewards.petals)}</span>`);
  if (Number(rewards?.stardust) > 0) parts.push(`<span class="badge blue">星尘 ${esc(rewards.stardust)}</span>`);
  if (!parts.length) parts.push('<span class="badge gray">无奖励</span>');
  return `<div class="reward-list">${parts.join('')}</div>`;
}

function geneTags(genes, phenotype) {
  if (!genes) return '';
  const phen = phenotype || phenotypeOf(genes);
  return `<div class="gene-tags">
    <span class="gene-tag">颜色·${esc(ALLELE_NAMES.color[phen.color] || phen.color)}（${esc(genes.color.join('/'))}）</span>
    <span class="gene-tag">花形·${esc(ALLELE_NAMES.shape[phen.shape] || phen.shape)}（${esc(genes.shape.join('/'))}）</span>
    <span class="gene-tag">香气·${esc(ALLELE_NAMES.scent[phen.scent] || phen.scent)}（${esc(genes.scent.join('/'))}）</span>
  </div>`;
}
