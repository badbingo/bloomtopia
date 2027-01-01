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

// ---- 花朵品级（与 App / 后端 grade.util.ts 保持一致） ----
const GRADE_ORDER = ['COMMON', 'UNCOMMON', 'RARE', 'LEGENDARY'];
const GRADE_META = {
  COMMON: {
    key: 'COMMON', name: '普通', color: '#8C9A8E', stars: 1, icon: '●',
    basePrice: 20, decomposeStardust: 1, targetShare: 60,
    description: '任何种子都可能开出，朴素自然，适合出售或作为基础亲本。',
  },
  UNCOMMON: {
    key: 'UNCOMMON', name: '高级', color: '#3E9B5F', stars: 2, icon: '❦',
    basePrice: 60, decomposeStardust: 2, targetShare: 20,
    description: '精心照料（品质≥60）或杂交后代可开出，带柔和光晕。',
  },
  RARE: {
    key: 'RARE', name: '稀有', color: '#3B7BD8', stars: 3, icon: '✦',
    basePrice: 200, decomposeStardust: 6, targetShare: 15,
    description: '只有杂交且品质≥80、具备稀有血统或微气候/共生加成时才会出现。',
  },
  LEGENDARY: {
    key: 'LEGENDARY', name: '顶级', color: '#D9A326', stars: 4, icon: '♛',
    basePrice: 0, decomposeStardust: 0, targetShare: 5,
    description: '三亲杂交 + 基因突变 + 品质≥95 + 月华营养液 + 节气/夜间 + 共生/微气候 + 稀有血统。',
  },
};

// ---- 场景（主花园 / 温室花房 / 池塘小径）与五档外观 ----
const SCENE_ZONES = ['main', 'greenhouse', 'pond'];
const SCENE_ZONE_TITLES = { main: '主花园', greenhouse: '温室花房', pond: '池塘小径' };
const SCENE_ZONE_ICONS = { main: '🌿', greenhouse: '🏠', pond: '💧' };
const SCENE_TIERS = [
  { tier: 1, key: 'sprout', name: '初芽', minLevel: 1 },
  { tier: 2, key: 'bloom', name: '繁盛', minLevel: 10 },
  { tier: 3, key: 'radiant', name: '华彩', minLevel: 20 },
  { tier: 4, key: 'stellar', name: '璀璨', minLevel: 32 },
  { tier: 5, key: 'legend', name: '传奇', minLevel: 45 },
];
const SCENE_TIER_NAMES = {
  main: ['初芽小院', '繁盛花圃', '华彩庭园', '璀璨庄园', '传奇天穹花园'],
  greenhouse: ['初芽木棚', '繁盛花房', '华彩水晶温室', '璀璨星辉温室', '传奇天穹温室'],
  pond: ['初芽水洼', '繁盛清溪石桥', '华彩镜湖庭院', '璀璨月光湖', '传奇星河莲池'],
};
const SCENE_EFFECTS = {
  main: {
    zone: 'main', name: '主花园', icon: '🌿',
    tagline: '全光照 · 社交展示 · 气候影响 100%',
    baseGrowthPct: 0, pestMult: 1, moistureDrainMult: 1, qualityBonus: 0, climateImpact: 1,
    habitGrowth: { 喜阳: 5, 喜阴: 0, 喜湿: 0, 耐旱: 3 },
    effects: ['生长 +0%', '喜阳 +5% / 耐旱 +3%', '气候影响 100%'],
  },
  greenhouse: {
    zone: 'greenhouse', name: '温室花房', icon: '🏠',
    tagline: '控温培育 · 虫害更少 · 品质更稳',
    baseGrowthPct: 10, pestMult: 0.6, moistureDrainMult: 0.85, qualityBonus: 4, climateImpact: 0.6,
    habitGrowth: { 喜阳: -5, 喜阴: 5, 喜湿: 5, 耐旱: 0 },
    effects: ['生长 +10%', '喜阳 -5% / 喜阴 +5% / 喜湿 +5%', '虫害 -40%', '浇水消耗 -15%', '品质 +4', '气候影响 60%'],
  },
  pond: {
    zone: 'pond', name: '池塘小径', icon: '💧',
    tagline: '水汽丰沛 · 喜湿花种乐园 · 省心少浇水',
    baseGrowthPct: -3, pestMult: 0.85, moistureDrainMult: 0.6, qualityBonus: 2, climateImpact: 0.85,
    habitGrowth: { 喜阳: -4, 喜阴: 5, 喜湿: 15, 耐旱: -8 },
    effects: ['生长 -3%', '喜阳 -4% / 喜阴 +5% / 喜湿 +15% / 耐旱 -8%', '虫害 -15%', '浇水消耗 -40%', '品质 +2', '气候影响 85%'],
  },
};
const PLOTS_PER_ZONE = 6;
const TOTAL_PLOTS = 18;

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
  FLOWER_SELL: '花店收购',
  FLOWER_DECOMPOSE: '分解花朵',
  MARKET_BUY: '花市购买',
  MARKET_SELL: '花市出售',
  AUCTION_BID: '拍卖出价',
  AUCTION_REFUND: '拍卖退回',
  AUCTION_SETTLE: '拍卖成交',
  FERTILIZE_BASIC: '浇水施肥',
  PEST_CONTROL: '除虫',
};

const CURRENCY_LABELS = {
  coins: '金币',
  petals: '花瓣',
  dew: '露水',
  stardust: '星辰',
};

const STATUS_LABELS = {
  ACTIVE: '进行中',
  COMPLETED: '已完成',
  EXPIRED: '已过期',
  ABANDONED: '已放弃',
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
  { key: 't_harvest', title: '收获成熟花朵', description: '等待花朵成熟后收获，获得金币与经验。', hint: '花园 → 成熟后点击收获', sortOrder: 2, conditionType: 'HARVEST_COUNT', target: 1, rewards: { xp: 30, coins: 40, stardust: 0 } },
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
    rarity: 'COMMON',
    growSeconds: 300,
    yieldCoins: 60,
    yieldPetals: 2,
    description: '5 分钟成熟，夜晚会发出柔和的月光。',
    genes: { color: ['B', 'B'], shape: ['D', 'D'], scent: ['H', 'H'] },
  },
  {
    key: 'ember_lily',
    name: '余烬百合',
    rarity: 'COMMON',
    growSeconds: 1800,
    yieldCoins: 180,
    yieldPetals: 5,
    description: '30 分钟成熟，花瓣像余烬一样缓慢呼吸。',
    genes: { color: ['R', 'R'], shape: ['D', 'D'], scent: ['M', 'M'] },
  },
  {
    key: 'opal_rose',
    name: '月华欧泊玫瑰',
    rarity: 'RARE',
    growSeconds: 7200,
    yieldCoins: 600,
    yieldPetals: 15,
    description: '2 小时成熟，花艺订单中最受追捧的稀有花材。',
    genes: { color: ['V', 'V'], shape: ['C', 'C'], scent: ['H', 'H'] },
  },
  {
    key: 'moonlit_pea',
    name: '月辉豌豆',
    rarity: 'COMMON',
    growSeconds: 180,
    yieldCoins: 80,
    yieldPetals: 3,
    description: '星尘豌豆与月铃花的杂交后代。',
    genes: { color: ['B', 'P'], shape: ['D', 'S'], scent: ['H', 'N'] },
  },
  {
    key: 'ember_bell',
    name: '余烬铃兰',
    rarity: 'UNCOMMON',
    growSeconds: 900,
    yieldCoins: 220,
    yieldPetals: 6,
    description: '月铃花与余烬百合的杂交后代。',
    genes: { color: ['B', 'R'], shape: ['D', 'D'], scent: ['M', 'H'] },
  },
  {
    key: 'opal_lily',
    name: '欧泊百合',
    rarity: 'UNCOMMON',
    growSeconds: 3600,
    yieldCoins: 900,
    yieldPetals: 20,
    description: '余烬百合与月华欧泊玫瑰的杂交后代。',
    genes: { color: ['V', 'R'], shape: ['C', 'D'], scent: ['M', 'H'] },
  },
  {
    key: 'sunlace',
    name: '金阳蕾丝',
    rarity: 'COMMON',
    growSeconds: 600,
    yieldCoins: 120,
    yieldPetals: 4,
    description: '余烬百合与星尘豌豆交织出的金色蕾丝花，花瓣像小太阳一样温暖。',
    genes: { color: ['R', 'P'], shape: ['D', 'S'], scent: ['H', 'N'] },
  },
  {
    key: 'frostbell',
    name: '霜铃花',
    rarity: 'COMMON',
    growSeconds: 1500,
    yieldCoins: 300,
    yieldPetals: 8,
    description: '月铃花与月辉豌豆在寒夜中凝结的霜色铃花，摇曳时会落下细碎冰晶。',
    genes: { color: ['B', 'W'], shape: ['D', 'D'], scent: ['M', 'N'] },
  },
  {
    key: 'rose_quartz',
    name: '石英蔷薇',
    rarity: 'COMMON',
    growSeconds: 2400,
    yieldCoins: 420,
    yieldPetals: 10,
    description: '月铃花与月华欧泊玫瑰杂交出的石英质感蔷薇，花瓣泛着柔和的珠光。',
    genes: { color: ['V', 'P'], shape: ['C', 'D'], scent: ['H', 'H'] },
  },
  {
    key: 'aurora_lily',
    name: '极光百合',
    rarity: 'RARE',
    growSeconds: 5400,
    yieldCoins: 1200,
    yieldPetals: 25,
    description: '余烬百合与月辉豌豆孕育的极光百合，花瓣流转着永不熄灭的极光。',
    genes: { color: ['V', 'B'], shape: ['C', 'D'], scent: ['M', 'H'] },
  },
  {
    key: 'honey_clover',
    name: '蜜语三叶草',
    rarity: 'COMMON',
    growSeconds: 120,
    yieldCoins: 50,
    yieldPetals: 2,
    description: '星尘豌豆与金阳蕾丝结出的蜜色三叶草，叶片间藏着细小的蜜露。',
    genes: { color: ['P', 'P'], shape: ['S', 'S'], scent: ['H', 'N'] },
  },
  {
    key: 'dew_tulip',
    name: '露珠郁金香',
    rarity: 'COMMON',
    growSeconds: 420,
    yieldCoins: 95,
    yieldPetals: 3,
    description: '月辉豌豆与金阳蕾丝孕育的杯状郁金香，清晨花瓣上总凝着露珠。',
    genes: { color: ['R', 'P'], shape: ['S', 'S'], scent: ['H', 'N'] },
  },
  {
    key: 'coral_anemone',
    name: '珊瑚海葵',
    rarity: 'COMMON',
    growSeconds: 1200,
    yieldCoins: 260,
    yieldPetals: 7,
    description: '余烬铃兰与金阳蕾丝杂交出的珊瑚海葵，细长花瓣像海葵触手般轻轻摆动。',
    genes: { color: ['R', 'P'], shape: ['D', 'D'], scent: ['H', 'H'] },
  },
  {
    key: 'mist_orchid',
    name: '雾兰',
    rarity: 'COMMON',
    growSeconds: 2100,
    yieldCoins: 380,
    yieldPetals: 9,
    description: '霜铃花与石英蔷薇在晨雾中诞生的雾兰，花瓣泛着淡蓝珠光与雾气质感。',
    genes: { color: ['B', 'W'], shape: ['C', 'D'], scent: ['M', 'H'] },
  },
  {
    key: 'honey_sunflower',
    name: '蜜阳向日葵',
    rarity: 'COMMON',
    growSeconds: 1800,
    yieldCoins: 340,
    yieldPetals: 8,
    description: '蜜语三叶草与金阳蕾丝杂交出的向日葵，花盘像盛满阳光的蜂蜜。',
    genes: { color: ['R', 'P'], shape: ['D', 'S'], scent: ['H', 'N'] },
  },
  {
    key: 'starlight_hyacinth',
    name: '星光风信子',
    rarity: 'UNCOMMON',
    growSeconds: 2700,
    yieldCoins: 460,
    yieldPetals: 11,
    description: '月辉豌豆与石英蔷薇培育的星光风信子，每朵小花都像一颗蓝色星星。',
    genes: { color: ['V', 'B'], shape: ['D', 'S'], scent: ['H', 'H'] },
  },
  {
    key: 'snowdrop_pearl',
    name: '雪滴珍珠',
    rarity: 'RARE',
    growSeconds: 4200,
    yieldCoins: 950,
    yieldPetals: 22,
    description: '霜铃花与月铃花在雪夜凝结的珍珠雪滴，花心悬着金色珠蕊。',
    genes: { color: ['W', 'B'], shape: ['D', 'D'], scent: ['M', 'H'] },
  },
  {
    key: 'twilight_camellia',
    name: '暮色山茶',
    rarity: 'UNCOMMON',
    growSeconds: 4800,
    yieldCoins: 1050,
    yieldPetals: 24,
    description: '余烬铃兰与石英蔷薇交织的暮色山茶，深红花瓣镶着暮光金边。',
    genes: { color: ['V', 'R'], shape: ['C', 'D'], scent: ['M', 'H'] },
  },
  {
    key: 'suncrown_peony',
    name: '日冕牡丹',
    rarity: 'RARE',
    growSeconds: 86400,
    yieldCoins: 1910,
    yieldPetals: 0,
    description: '极光百合与金阳蕾丝孕育的日冕牡丹，层叠花瓣像被日光镀上金边。',
    genes: { color: ['V', 'R'], shape: ['C', 'D'], scent: ['M', 'H'] },
  },
  {
    key: 'dawn_iris',
    name: '晨曦鸢尾',
    rarity: 'UNCOMMON',
    growSeconds: 14400,
    yieldCoins: 800,
    yieldPetals: 0,
    description: '雾兰与金阳蕾丝孕育的晨曦鸢尾，花瓣像被晨光染上一层蜜色。',
    genes: { color: ['B', 'P'], shape: ['C', 'S'], scent: ['H', 'N'] },
  },
  {
    key: 'coral_clover',
    name: '珊瑚三叶草',
    rarity: 'UNCOMMON',
    growSeconds: 14400,
    yieldCoins: 680,
    yieldPetals: 0,
    description: '珊瑚海葵与蜜语三叶草结出的珊瑚色三叶，叶心藏着一粒暖光。',
    genes: { color: ['R', 'P'], shape: ['D', 'S'], scent: ['H', 'H'] },
  },
  {
    key: 'frost_tulip',
    name: '霜露郁金香',
    rarity: 'UNCOMMON',
    growSeconds: 14400,
    yieldCoins: 740,
    yieldPetals: 0,
    description: '霜铃花与露珠郁金香凝成的霜露郁金香，杯状花瓣盛着未化的晨霜。',
    genes: { color: ['B', 'W'], shape: ['D', 'S'], scent: ['H', 'N'] },
  },
  {
    key: 'amber_camellia',
    name: '琥珀山茶',
    rarity: 'UNCOMMON',
    growSeconds: 18000,
    yieldCoins: 920,
    yieldPetals: 0,
    description: '蜜阳向日葵与暮色山茶育出的琥珀山茶，花瓣里封存着落日的余温。',
    genes: { color: ['R', 'P'], shape: ['C', 'D'], scent: ['H', 'N'] },
  },
  {
    key: 'moon_hyacinth',
    name: '月露风信子',
    rarity: 'UNCOMMON',
    growSeconds: 14400,
    yieldCoins: 720,
    yieldPetals: 0,
    description: '月辉豌豆与星光风信子串起的月露风信子，花穗垂着一串淡蓝小铃。',
    genes: { color: ['B', 'P'], shape: ['D', 'S'], scent: ['H', 'H'] },
  },
  {
    key: 'golden_iris',
    name: '鎏金鸢尾',
    rarity: 'RARE',
    growSeconds: 28800,
    yieldCoins: 1100,
    yieldPetals: 0,
    description: '金阳蕾丝与月华欧泊玫瑰交织的鎏金鸢尾，花瓣边缘镀着一线金辉。',
    genes: { color: ['R', 'P'], shape: ['C', 'S'], scent: ['H', 'N'] },
  },
  {
    key: 'silver_peony',
    name: '银月牡丹',
    rarity: 'RARE',
    growSeconds: 28800,
    yieldCoins: 1120,
    yieldPetals: 0,
    description: '月光与银辉凝成的银月牡丹，层叠花瓣泛着清冷月华。',
    genes: { color: ['W', 'B'], shape: ['C', 'D'], scent: ['M', 'H'] },
  },
  {
    key: 'galaxy_lily',
    name: '星河百合',
    rarity: 'RARE',
    growSeconds: 36000,
    yieldCoins: 1260,
    yieldPetals: 0,
    description: '极光百合与星辉交织的星河百合，花瓣里流转着细碎星河。',
    genes: { color: ['V', 'B'], shape: ['C', 'D'], scent: ['M', 'H'] },
  },
  {
    key: 'blush_rose',
    name: '绯霞玫瑰',
    rarity: 'RARE',
    growSeconds: 28800,
    yieldCoins: 1080,
    yieldPetals: 0,
    description: '余烬与晚霞孕育的绯霞玫瑰，花瓣像被落日染上温柔绯红。',
    genes: { color: ['P', 'R'], shape: ['D', 'C'], scent: ['H', 'M'] },
  },
  {
    key: 'frost_orchid',
    name: '霜月兰',
    rarity: 'RARE',
    growSeconds: 36000,
    yieldCoins: 1300,
    yieldPetals: 0,
    description: '霜铃花与雾兰凝成的霜月兰，花瓣泛着霜白与月蓝微光。',
    genes: { color: ['B', 'W'], shape: ['C', 'D'], scent: ['M', 'N'] },
  },
];

const FLOWER_MAP = Object.fromEntries(FLOWERS.map((flower) => [flower.key, flower]));

// 运行时用后台返回的最新花种目录覆盖名称、稀有度与成长时间（与 App 数据保持一致）
function registerFlowerCatalog(list) {
  if (!Array.isArray(list)) return;
  for (const item of list) {
    if (!item || !item.key) continue;
    const prev = FLOWER_MAP[item.key] || {};
    FLOWER_MAP[item.key] = {
      ...prev,
      ...item,
      key: item.key,
      name: item.name || prev.name || item.key,
      rarity: item.rarity || prev.rarity || 'COMMON',
    };
  }
}

const RECIPES = [
  { parentAKey: 'moonbell', parentBKey: 'stardust_pea', offspringKey: 'moonlit_pea' },
  { parentAKey: 'ember_lily', parentBKey: 'moonbell', offspringKey: 'ember_bell' },
  { parentAKey: 'ember_lily', parentBKey: 'opal_rose', offspringKey: 'opal_lily' },
  { parentAKey: 'ember_lily', parentBKey: 'stardust_pea', offspringKey: 'sunlace' },
  { parentAKey: 'moonbell', parentBKey: 'moonlit_pea', offspringKey: 'frostbell' },
  { parentAKey: 'moonbell', parentBKey: 'opal_rose', offspringKey: 'rose_quartz' },
  { parentAKey: 'ember_lily', parentBKey: 'moonlit_pea', offspringKey: 'aurora_lily' },
  { parentAKey: 'stardust_pea', parentBKey: 'sunlace', offspringKey: 'honey_clover' },
  { parentAKey: 'moonlit_pea', parentBKey: 'sunlace', offspringKey: 'dew_tulip' },
  { parentAKey: 'ember_bell', parentBKey: 'sunlace', offspringKey: 'coral_anemone' },
  { parentAKey: 'frostbell', parentBKey: 'rose_quartz', offspringKey: 'mist_orchid' },
  { parentAKey: 'honey_clover', parentBKey: 'sunlace', offspringKey: 'honey_sunflower' },
  { parentAKey: 'moonlit_pea', parentBKey: 'rose_quartz', offspringKey: 'starlight_hyacinth' },
  { parentAKey: 'frostbell', parentBKey: 'moonbell', offspringKey: 'snowdrop_pearl' },
  { parentAKey: 'ember_bell', parentBKey: 'rose_quartz', offspringKey: 'twilight_camellia' },
  { parentAKey: 'aurora_lily', parentBKey: 'sunlace', offspringKey: 'suncrown_peony' },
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
    description: '用星辰兑换的欧泊玫瑰种子，适合快速补齐杂交亲本。',
    itemType: 'SEED',
    currency: 'stardust',
    price: 4,
    flowerKey: 'opal_rose',
    effectSeconds: null,
  },
  {
    key: 'fertilizer_growth',
    name: '速生营养液',
    description: '对生长中的地块使用，减少剩余生长时间 15%。',
    itemType: 'FERTILIZER',
    currency: 'coins',
    price: 25,
    flowerKey: null,
    effectSeconds: 60,
  },
  {
    key: 'fertilizer_bloom',
    name: '盛放精华',
    description: '浓缩的盛放精华，减少剩余生长时间 30%。',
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
  // 杂交道具：与 App 商店同步，后端归入道具类（FERTILIZER）
  {
    key: 'pollen_stabilizer',
    name: '花粉稳定剂',
    description: '稳定花粉活性，杂交成功率 +15%。',
    itemType: 'FERTILIZER',
    currency: 'coins',
    price: 180,
    flowerKey: null,
    effectSeconds: null,
    breedingItem: true,
  },
  {
    key: 'gene_catalyst',
    name: '基因催化剂',
    description: '激发隐性基因，突变率 +25%，更容易出现奇花异果。',
    itemType: 'FERTILIZER',
    currency: 'stardust',
    price: 4,
    flowerKey: null,
    effectSeconds: null,
    breedingItem: true,
  },
  {
    key: 'breeding_booster',
    name: '速生花露',
    description: '滋养胚珠，杂交耗时 -40%。',
    itemType: 'FERTILIZER',
    currency: 'coins',
    price: 150,
    flowerKey: null,
    effectSeconds: null,
    breedingItem: true,
  },
  {
    key: 'seed_guard',
    name: '护种罩',
    description: '成功率 +10%，杂交失败时返还亲本。',
    itemType: 'FERTILIZER',
    currency: 'stardust',
    price: 3,
    flowerKey: null,
    effectSeconds: null,
    breedingItem: true,
  },
  {
    key: 'starlight_stabilizer',
    name: '星辉稳定剂',
    description: '星辉凝成的稳定剂，成功率 +5%，稀有与顶级品级权重提升。',
    itemType: 'FERTILIZER',
    currency: 'coins',
    price: 200,
    flowerKey: null,
    effectSeconds: null,
    breedingItem: true,
  },
  {
    key: 'moonlight_nutrient',
    name: '月华营养液',
    description: '月华滋养胚珠，突变率 +10%，是顶级品级的必备催化剂之一。',
    itemType: 'FERTILIZER',
    currency: 'stardust',
    price: 5,
    flowerKey: null,
    effectSeconds: null,
    breedingItem: true,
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
  { key: 'codex_master', title: '图鉴大师', description: '图鉴中收录全部 20 种花。', conditionType: 'DISCOVER_FLOWERS', target: 20, rewardCoins: 500, rewardPetals: 20, rewardStardust: 5 },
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
  const safeGenes = genes && typeof genes === 'object' ? genes : {};
  const pick = (locus) => {
    const order = DOMINANCE[locus] || [];
    const pair = Array.isArray(safeGenes[locus]) ? safeGenes[locus] : [];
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

// ---- 程序化花朵 SVG（与 iOS 客户端同款花型/配色/稀有度特效） ----

const FLOWER_VISUALS = {
  stardust_pea: { style: 'pea', rarity: 'COMMON', primary: '#f29ab9', secondary: '#ffe3ec', edge: '#d95f8c', center: '#f7c75a', core: '#b8731f', leaf: '#6bb26e', leafDark: '#307a42', glow: '#ffb8d2' },
  moonbell: { style: 'bell', rarity: 'UNCOMMON', primary: '#70a1ed', secondary: '#cce3ff', edge: '#456ebf', center: '#f7e6a1', core: '#c29e3d', leaf: '#59a68c', leafDark: '#29695a', glow: '#94c2ff' },
  ember_lily: { style: 'lily', rarity: 'RARE', primary: '#e85c45', secondary: '#ffb570', edge: '#b82e21', center: '#ffd166', core: '#a84714', leaf: '#5c964f', leafDark: '#29572e', glow: '#ff8c59' },
  opal_rose: { style: 'rose', rarity: 'LEGENDARY', primary: '#a87aeb', secondary: '#f0d6ff', edge: '#7347bd', center: '#ffe094', core: '#ba852e', leaf: '#4f9c85', leafDark: '#216151', glow: '#c29aff' },
  moonlit_pea: { style: 'pea', rarity: 'UNCOMMON', primary: '#859ee8', secondary: '#f5c2e0', edge: '#5463ba', center: '#ffde8f', core: '#b27a2b', leaf: '#54a88c', leafDark: '#246357', glow: '#aebdff' },
  ember_bell: { style: 'bell', rarity: 'RARE', primary: '#e66e5e', secondary: '#ffcc91', edge: '#ad3b33', center: '#ffdb85', core: '#b3661f', leaf: '#599663', leafDark: '#265938', glow: '#ff9e80' },
  opal_lily: { style: 'lily', rarity: 'LEGENDARY', primary: '#bd7df2', secondary: '#ffb0db', edge: '#8545bf', center: '#ffe099', core: '#b8802b', leaf: '#4d9c80', leafDark: '#1f5e4f', glow: '#e0a8ff' },
  sunlace: { style: 'daisy', rarity: 'UNCOMMON', primary: '#f7c757', secondary: '#fff2b8', edge: '#d68f29', center: '#f59933', core: '#a1571a', leaf: '#6bad57', leafDark: '#307033', glow: '#ffdb73' },
  frostbell: { style: 'bell', rarity: 'RARE', primary: '#9ed1f5', secondary: '#edfaff', edge: '#66a3d6', center: '#e0f7ff', core: '#70a3c7', leaf: '#5ca39c', leafDark: '#266166', glow: '#bae9ff' },
  rose_quartz: { style: 'rose', rarity: 'RARE', primary: '#f09ec2', secondary: '#fff0f6', edge: '#c46e9c', center: '#ffe3ad', core: '#b3754a', leaf: '#579c7d', leafDark: '#245e50', glow: '#ffd3e6' },
  aurora_lily: { style: 'lily', rarity: 'LEGENDARY', primary: '#5cd1c2', secondary: '#bdf7e6', edge: '#5c6be0', center: '#ffe6a3', core: '#ad8230', leaf: '#40948d', leafDark: '#1a575c', glow: '#75f0d8' },
  honey_clover: { style: 'five', rarity: 'UNCOMMON', primary: '#fad19e', secondary: '#fff2d1', edge: '#db944d', center: '#ffcc47', core: '#b8731a', leaf: '#6bb86b', leafDark: '#2e733d', glow: '#ffe08c' },
  dew_tulip: { style: 'lily', rarity: 'UNCOMMON', primary: '#f56b61', secondary: '#ffccad', edge: '#c73d3d', center: '#ffdb85', core: '#b36124', leaf: '#52adad', leafDark: '#24666f', glow: '#ffa694' },
  coral_anemone: { style: 'daisy', rarity: 'RARE', primary: '#fa8561', secondary: '#ffd1a8', edge: '#cc4f40', center: '#ffd15c', core: '#b86b1f', leaf: '#4da88a', leafDark: '#1f6152', glow: '#ffa880' },
  mist_orchid: { style: 'lily', rarity: 'RARE', primary: '#b8d6fa', secondary: '#f2faff', edge: '#7a9edb', center: '#ffe094', core: '#ad7a2e', leaf: '#4da394', leafDark: '#1f615c', glow: '#b8dcff' },
  honey_sunflower: { style: 'daisy', rarity: 'RARE', primary: '#fcc233', secondary: '#ffeb85', edge: '#d1801a', center: '#9e5c1f', core: '#61330f', leaf: '#5ca84d', leafDark: '#26662e', glow: '#ffd65c' },
  starlight_hyacinth: { style: 'bell', rarity: 'RARE', primary: '#6185f0', secondary: '#bdDBff', edge: '#3852bd', center: '#f5faff', core: '#7594e0', leaf: '#5cad7a', leafDark: '#266b48', glow: '#94b8ff' },
  snowdrop_pearl: { style: 'bell', rarity: 'LEGENDARY', primary: '#f5faff', secondary: '#dbf0ff', edge: '#9ec7eb', center: '#ffdb70', core: '#c28a29', leaf: '#6bad85', leafDark: '#2e6b4d', glow: '#dbeeff' },
  twilight_camellia: { style: 'rose', rarity: 'LEGENDARY', primary: '#c7333d', secondary: '#fa9e70', edge: '#851f2e', center: '#ffd161', core: '#b36b1f', leaf: '#337a57', leafDark: '#144733', glow: '#ff7a5c' },
  suncrown_peony: { style: 'rose', rarity: 'LEGENDARY', primary: '#faad9e', secondary: '#ffebc7', edge: '#e08066', center: '#ffdb57', core: '#c28524', leaf: '#5ca357', leafDark: '#296638', glow: '#ffcc8f' },
  crimson_lantern_camellia: { style: 'rose', rarity: 'UNCOMMON', primary: '#db3352', secondary: '#ff9e9e', edge: '#9e1a33', center: '#ffd16b', core: '#b8661a', leaf: '#4d8f57', leafDark: '#1f522e', glow: '#ff8f80' },
  froststar_tulip: { style: 'lily', rarity: 'UNCOMMON', primary: '#75b3f5', secondary: '#dbf2ff', edge: '#3d75cc', center: '#faf0b8', core: '#b3943d', leaf: '#579e94', leafDark: '#245c5c', glow: '#a3d6ff' },
  moon_tide_hydrangea: { style: 'rose', rarity: 'RARE', primary: '#99a8fa', secondary: '#e0e6ff', edge: '#616bd1', center: '#faf5c7', core: '#a3943d', leaf: '#529478', leafDark: '#245747', glow: '#b8c7ff' },
  lantern_bell_orchid: { style: 'bell', rarity: 'RARE', primary: '#facc52', secondary: '#fff0b3', edge: '#cc851f', center: '#ffeb99', core: '#b3701a', leaf: '#579960', leafDark: '#245c38', glow: '#ffd670' },
};

let _flowerSvgSeq = 0;

function flowerVisualFor(key, rarityOverride) {
  const base = FLOWER_VISUALS[key] || {
    style: 'five', rarity: 'COMMON', primary: '#e685a3', secondary: '#ffd1de', edge: '#ba5475', center: '#f9cc61', core: '#b37021', leaf: '#66ad6b', leafDark: '#2b733f', glow: '#ffb8d2',
  };
  const rarity = rarityOverride || FLOWER_MAP[key]?.rarity || base.rarity;
  return rarity ? { ...base, rarity } : base;
}

// 品级 / 个体差异辅助（与 App FlowerArt.swift 的 traits 渲染保持一致）
function _hexToHsl(hex) {
  const clean = String(hex || '#7ba58a').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0');
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return { h: Math.round(h), s, l };
}

function _flowerSeedNum(key) {
  let h = 0;
  for (const ch of String(key || 'x')) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return Math.abs(h);
}

function _traitStyleVars(visual, traits) {
  if (!traits || typeof traits !== 'object') return '';
  const parts = [];
  if (traits.hue !== null && traits.hue !== undefined) {
    const base = _hexToHsl(visual.primary);
    let delta = (Number(traits.hue) - base.h) % 360;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    parts.push(`--trait-hue:${(delta * 0.9).toFixed(1)}deg`);
  }
  if (traits.sat !== null && traits.sat !== undefined) {
    parts.push(`--trait-sat:${Math.min(1, Math.max(0.45, Number(traits.sat))).toFixed(2)}`);
  }
  if (traits.light !== null && traits.light !== undefined) {
    parts.push(`--trait-bright:${((Number(traits.light) - 0.6) * 0.35).toFixed(2)}`);
  }
  const size = Math.min(1.26, Math.max(0.82, Number(traits.size ?? 1)));
  parts.push(`--trait-size:${size.toFixed(2)}`);
  let mirrored;
  if (traits.mirror !== null && traits.mirror !== undefined) mirrored = Number(traits.mirror) === 1;
  else mirrored = Math.round((Number(traits.hue ?? 0) * 3.1 + size * 17)) % 2 === 0;
  parts.push(`--trait-mirror:${mirrored ? -1 : 1}`);
  let tilt;
  if (traits.tilt !== null && traits.tilt !== undefined && Math.abs(Number(traits.tilt)) > 0.01) {
    tilt = Math.min(6, Math.max(-6, Number(traits.tilt)));
  } else {
    tilt = ((Number(traits.hue ?? 0) * 1.7 + Number(traits.sat ?? 0.8) * 23) % 11) - 5;
  }
  parts.push(`--trait-tilt:${tilt.toFixed(1)}deg`);
  const widthScale = traits.petalCount != null
    ? Math.min(1.12, Math.max(0.92, 1 + (Number(traits.petalCount) - 7) * 0.018))
    : 1;
  parts.push(`--trait-width:${widthScale.toFixed(2)}`);
  return `${parts.join(';')};`;
}

function _gradeFxHtml(grade) {
  const g = parseGrade(grade);
  if (g === 'UNCOMMON') {
    return '<span class="grade-fx fx-uncommon" aria-hidden="true"><span class="fx-ring"></span></span>';
  }
  if (g === 'RARE') {
    return '<span class="grade-fx fx-rare" aria-hidden="true"><span class="fx-ring r1"></span><span class="fx-ring r2"></span><span class="fx-stars"><i></i><i></i><i></i></span></span>';
  }
  if (g === 'LEGENDARY') {
    return '<span class="grade-fx fx-legendary" aria-hidden="true"><span class="fx-halo"></span><span class="fx-aurora"><i></i><i></i><i></i><i></i></span><span class="fx-orbit"><i></i><i></i><i></i><i></i><i></i><i></i></span></span>';
  }
  return '';
}

function _crownSvg() {
  return `<svg viewBox="0 0 64 40" aria-hidden="true"><defs><linearGradient id="crownGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4b8"/><stop offset="0.5" stop-color="#ffd166"/><stop offset="1" stop-color="#c98a2e"/></linearGradient></defs><path d="M6 32 L2 12 L18 22 L32 4 L46 22 L62 12 L58 32 Z" fill="url(#crownGrad)" stroke="#8a5a12" stroke-width="1.6" stroke-linejoin="round"/><rect x="6" y="31" width="52" height="6" rx="3" fill="#d9a326" stroke="#8a5a12" stroke-width="1.4"/><circle cx="32" cy="15" r="3.2" fill="#fff6cf"/><circle cx="14" cy="21" r="2.2" fill="#fff6cf"/><circle cx="50" cy="21" r="2.2" fill="#fff6cf"/></svg>`;
}

// ---- 五星 / 钻石级写实美术（与 App DiamondFlowerSystem.swift、FlowerArt.swift 保持一致） ----
const RARE_SPECIES_ASSETS = [
  'StardustPea', 'Moonbell', 'EmberLily', 'OpalRose', 'MoonlitPea', 'EmberBell', 'OpalLily', 'Sunlace', 'Frostbell', 'RoseQuartz',
  'AuroraLily', 'HoneyClover', 'DewTulip', 'CoralAnemone', 'MistOrchid', 'HoneySunflower', 'StarlightHyacinth', 'SnowdropPearl', 'TwilightCamellia', 'SuncrownPeony',
  'GoldenIris', 'SilverPeony', 'GalaxyLily', 'BlushRose', 'FrostOrchid',
  'MoonTideHydrangea', 'LanternBellOrchid',
];
const RARE_NO_VARIANT_B = new Set(['GoldenIris', 'SilverPeony', 'GalaxyLily', 'BlushRose', 'FrostOrchid', 'MoonTideHydrangea', 'LanternBellOrchid']);
const RARE_GLOW_COLORS = {
  StardustPea: '255,199,219', Moonbell: '143,184,255', EmberLily: '255,158,82', OpalRose: '214,173,255', MoonlitPea: '194,199,255',
  EmberBell: '255,148,133', OpalLily: '204,143,255', Sunlace: '255,219,128', Frostbell: '173,230,255', RoseQuartz: '255,168,204',
  AuroraLily: '133,240,214', HoneyClover: '173,235,148', DewTulip: '255,112,112', CoralAnemone: '255,148,122', MistOrchid: '209,219,255',
  HoneySunflower: '255,209,107', StarlightHyacinth: '173,143,255', SnowdropPearl: '240,245,255', TwilightCamellia: '245,117,128', SuncrownPeony: '255,204,112',
  GoldenIris: '255,209,107', SilverPeony: '204,230,255', GalaxyLily: '158,143,255', BlushRose: '255,168,173', FrostOrchid: '219,240,255',
  MoonTideHydrangea: '173,194,255', LanternBellOrchid: '255,214,117',
};
const DIAMOND_ARCHETYPES = [
  { key: 'skull', asset: 'DiamondSkull', glow: '168,102,255', center: [80, 60], radius: 62 },
  { key: 'maneater', asset: 'DiamondMaw', glow: '255,107,61', center: [80, 68], radius: 62 },
  { key: 'eyeball', asset: 'DiamondEyeball', glow: '107,242,209', center: [80, 46], radius: 62 },
  { key: 'tree', asset: 'DiamondTree', glow: '117,255,158', center: [80, 58], radius: 62 },
  { key: 'crystal', asset: 'DiamondCrystal', glow: '189,214,255', center: [80, 44], radius: 62 },
  { key: 'jelly', asset: 'DiamondJelly', glow: '128,189,255', center: [80, 42], radius: 62 },
  { key: 'spider', asset: 'DiamondSpiderLily', glow: '255,112,56', center: [80, 52], radius: 62 },
  { key: 'snake', asset: 'DiamondSnake', glow: '179,117,250', center: [80, 42], radius: 62 },
  { key: 'mushroom', asset: 'DiamondMushroom', glow: '158,235,255', center: [80, 40], radius: 62 },
  { key: 'butterfly', asset: 'DiamondButterfly', glow: '230,237,255', center: [80, 44], radius: 62 },
];
const FLOWER_ART_KEYS = new Set([
  'stardust_pea', 'moonbell', 'ember_lily', 'opal_rose', 'moonlit_pea', 'ember_bell', 'opal_lily', 'sunlace', 'frostbell', 'rose_quartz',
  'aurora_lily', 'honey_clover', 'dew_tulip', 'coral_anemone', 'mist_orchid', 'honey_sunflower', 'starlight_hyacinth', 'snowdrop_pearl', 'twilight_camellia', 'suncrown_peony',
  'dawn_iris', 'coral_clover', 'frost_tulip', 'amber_camellia', 'moon_hyacinth',
  'crimson_lantern_camellia', 'froststar_tulip',
]);

function _swiftHash(text) {
  let hash = 0;
  for (const ch of String(text || '')) {
    hash = (hash * 31 + ch.codePointAt(0)) & 0xffff;
  }
  return hash;
}

function flowerIsDiamondSpecies(flowerKey, traits) {
  if (traits && (traits.customSpeciesKey || traits.customName)) return true;
  const keys = [flowerKey, traits?.customSpeciesKey].filter(Boolean).map((k) => String(k).toLowerCase());
  return keys.some((k) => k.startsWith('diamond_'));
}

function flowerSpeciesRarity(flowerKey, serverRarity, traits) {
  if (flowerIsDiamondSpecies(flowerKey, traits)) return 'LEGENDARY';
  const server = String(serverRarity || '').toUpperCase();
  if (server && server !== 'LEGENDARY') return server;
  const fallback = String(traits?.rarity || flowerByKey(flowerKey).rarity || 'COMMON').toUpperCase();
  return fallback === 'LEGENDARY' ? 'RARE' : fallback;
}

function resolveRareSpecies(flowerKey, traits) {
  const key = String(flowerKey || traits?.customSpeciesKey || '').toLowerCase();
  if (key.includes('moon_tide_hydrangea')) return 'MoonTideHydrangea';
  if (key.includes('lantern_bell_orchid')) return 'LanternBellOrchid';
  if (key.includes('dawn_iris')) return 'AuroraLily';
  if (key.includes('coral_clover')) return 'HoneyClover';
  if (key.includes('frost_tulip')) return 'DewTulip';
  if (key.includes('amber_camellia')) return 'TwilightCamellia';
  if (key.includes('moon_hyacinth')) return 'StarlightHyacinth';
  if (key.includes('golden_iris')) return 'GoldenIris';
  if (key.includes('silver_peony')) return 'SilverPeony';
  if (key.includes('galaxy_lily')) return 'GalaxyLily';
  if (key.includes('blush_rose')) return 'BlushRose';
  if (key.includes('frost_orchid')) return 'FrostOrchid';
  if (key.includes('stardust')) return 'StardustPea';
  if (key.includes('moonlit_pea')) return 'MoonlitPea';
  if (key.includes('moonbell')) return 'Moonbell';
  if (key.includes('ember_lily')) return 'EmberLily';
  if (key.includes('ember_bell')) return 'EmberBell';
  if (key.includes('opal_rose')) return 'OpalRose';
  if (key.includes('opal_lily')) return 'OpalLily';
  if (key.includes('sunlace')) return 'Sunlace';
  if (key.includes('frostbell')) return 'Frostbell';
  if (key.includes('rose_quartz')) return 'RoseQuartz';
  if (key.includes('aurora')) return 'AuroraLily';
  if (key.includes('honey_clover')) return 'HoneyClover';
  if (key.includes('dew_tulip')) return 'DewTulip';
  if (key.includes('coral_anemone')) return 'CoralAnemone';
  if (key.includes('mist_orchid')) return 'MistOrchid';
  if (key.includes('sunflower')) return 'HoneySunflower';
  if (key.includes('hyacinth')) return 'StarlightHyacinth';
  if (key.includes('snowdrop')) return 'SnowdropPearl';
  if (key.includes('camellia')) return 'TwilightCamellia';
  if (key.includes('peony')) return 'SuncrownPeony';
  const hash = _swiftHash(key);
  return RARE_SPECIES_ASSETS[hash % RARE_SPECIES_ASSETS.length];
}

function rareVariantB(speciesAsset, flowerKey, traits) {
  if (RARE_NO_VARIANT_B.has(speciesAsset)) return false;
  const seed = `${flowerKey || traits?.customSpeciesKey || ''}|${traits?.customName || ''}|${Math.trunc(Number(traits?.hue ?? 0))}|${Math.trunc((Number(traits?.size ?? 1)) * 100)}`;
  return _swiftHash(seed) % 2 === 0;
}

function resolveDiamondArchetype(flowerKey, traits) {
  const raw = `${traits?.customSpeciesKey || ''}|${flowerKey || ''}`.toLowerCase();
  if (raw.includes('skull')) return DIAMOND_ARCHETYPES[0];
  if (raw.includes('maw') || raw.includes('maneater')) return DIAMOND_ARCHETYPES[1];
  if (raw.includes('eyeball') || raw.includes('alien')) return DIAMOND_ARCHETYPES[2];
  if (raw.includes('tree')) return DIAMOND_ARCHETYPES[3];
  if (raw.includes('crystal') || raw.includes('dual')) return DIAMOND_ARCHETYPES[4];
  if (raw.includes('jelly')) return DIAMOND_ARCHETYPES[5];
  if (raw.includes('spider')) return DIAMOND_ARCHETYPES[6];
  if (raw.includes('snake')) return DIAMOND_ARCHETYPES[7];
  if (raw.includes('mushroom')) return DIAMOND_ARCHETYPES[8];
  if (raw.includes('butterfly')) return DIAMOND_ARCHETYPES[9];
  const customKey = String(traits?.customSpeciesKey || '').toLowerCase();
  const base = customKey || traits?.customName || flowerKey || 'diamond';
  return DIAMOND_ARCHETYPES[_swiftHash(base) % DIAMOND_ARCHETYPES.length];
}

function diamondVariantB(traits) {
  if (!traits) return false;
  const seed = `${traits?.customSpeciesKey || ''}|${traits?.customName || ''}|${Math.trunc(Number(traits?.hue ?? 0))}`;
  return _swiftHash(seed) % 2 === 0;
}

function diamondHueDegrees(traits) {
  if (traits?.hue === null || traits?.hue === undefined) return 0;
  return ((Number(traits.hue) - 180) / 180) * 9;
}

/// 解析五星 / 钻石级美术：返回 { kind, asset, glow, ... }；普通花返回 null
function resolvePremiumFlowerArt(flowerKey, opts = {}) {
  const traits = opts.traits || null;
  const stage = opts.stage || 'bloom';
  const progress = Math.min(1, Math.max(0, Number(opts.progress ?? (stage === 'bloom' ? 1 : 0))));
  const rarity = flowerSpeciesRarity(flowerKey, opts.rarity, traits);
  if (flowerIsDiamondSpecies(flowerKey, traits)) {
    const arch = resolveDiamondArchetype(flowerKey, traits);
    const variantB = diamondVariantB(traits);
    let asset;
    if (stage === 'bloom') asset = variantB ? `${arch.asset}B` : arch.asset;
    else if (progress < 0.08) asset = 'DiamondSeed';
    else if (progress < 0.24) asset = `${arch.asset}Sprout`;
    else if (progress < 0.48) asset = `${arch.asset}Seedling`;
    else if (progress < 0.72) asset = `${arch.asset}Bud`;
    else asset = `${arch.asset}HalfOpen`;
    return {
      kind: 'diamond',
      asset,
      glow: arch.glow,
      center: arch.center,
      radius: arch.radius,
      hue: diamondHueDegrees(traits),
      mirrored: Number(traits?.mirror) === 1,
      canopy: stage === 'bloom' && arch.asset === 'DiamondTree' ? (variantB ? 'DiamondTreeBCanopy' : 'DiamondTreeCanopy') : null,
    };
  }
  if (rarity !== 'RARE') return null;
  // 种子 / 嫩芽 / 花苞阶段用内联 SVG 绘制，避免 Bud 自带花器图与花盆重叠或把种子画成小盆栽
  if (stage !== 'bloom') return null;
  const species = resolveRareSpecies(flowerKey, traits);
  const variantB = rareVariantB(species, flowerKey, traits);
  const baseName = variantB ? `Rare${species}B` : `Rare${species}`;
  return {
    kind: 'rare',
    asset: stage === 'bloom' ? baseName : `${baseName}Bud`,
    glow: RARE_GLOW_COLORS[species] || '255,225,160',
    center: [80, 60],
    radius: 52,
    hue: 0,
    mirrored: false,
    canopy: null,
  };
}

function premiumFlowerHtml(flowerKey, premium, opts = {}) {
  const gradeOpt = opts.grade ? parseGrade(opts.grade) : null;
  const visual = flowerVisualFor(flowerKey, gradeOpt || opts.rarity);
  const stage = opts.stage || 'bloom';
  const discovered = opts.discovered !== false;
  const animated = opts.animated !== false;
  const rarity = premium.kind === 'diamond' ? 'LEGENDARY' : (gradeOpt || visual.rarity);
  const traits = opts.traits || null;
  const id = `fg${++_flowerSvgSeq}`;
  const seedDelay = (() => { let h = 0; for (const ch of String(flowerKey || 'x')) h = (h * 31 + ch.charCodeAt(0)) % 97; return (h % 31) / 10; })();
  const figureClass = `flower-figure flower-premium premium-${premium.kind} grade-${String(rarity).toLowerCase()}${discovered ? '' : ' locked'}${animated ? ' animated' : ''}${stage === 'bloom' ? ' is-bloom' : ' is-growing'}`;
  const figureStyle = `${_traitStyleVars(visual, traits)}--sway-delay:-${seedDelay}s;--premium-glow:${premium.glow};--premium-hue:${Number(premium.hue || 0).toFixed(2)}deg;--premium-mirror:${premium.mirrored ? -1 : 1};`;
  const pattern = traits && stage === 'bloom' && discovered ? String(traits.pattern || '') : '';
  const patternHtml = pattern && pattern !== 'none' ? `<span class="trait-pattern pattern-${esc(pattern)}" aria-hidden="true"></span>` : '';
  const fxHtml = stage === 'bloom' && discovered ? _gradeFxHtml(rarity) : '';
  const crownHtml = stage === 'bloom' && discovered && rarity === 'LEGENDARY' && premium.kind === 'rare' ? `<span class="grade-crown" aria-hidden="true">${_crownSvg()}</span>` : '';
  const glowHtml = stage === 'bloom' ? '<span class="premium-glow" aria-hidden="true"></span>' : '';
  const canopyHtml = premium.canopy
    ? `<img class="flower-svg flower-img premium-canopy" src="./assets/flowers/premium/${premium.canopy}.png" alt="" draggable="false">`
    : '';
  const alt = flowerByKey(flowerKey).name || flowerKey;
  return `<span class="${figureClass}" style="${figureStyle}">${fxHtml}${glowHtml}<img class="flower-svg flower-img premium-art rarity-${String(rarity).toLowerCase()}" src="./assets/flowers/premium/${premium.asset}.png" alt="${esc(alt)}" draggable="false">${canopyHtml}${patternHtml}${crownHtml}</span>`;
}

function _svgPetal(angleDeg, len, width, fill, opacity = 1, pointed = false, cls = '') {
  const op = opacity < 1 ? ` opacity="${opacity}"` : '';
  if (pointed) {
    const w = width;
    return `<path class="${cls}" d="M0 -2 C${-w * 0.72} ${-len * 0.28} ${-w * 0.46} ${-len * 0.78} 0 ${-len} C${w * 0.46} ${-len * 0.78} ${w * 0.72} ${-len * 0.28} 0 -2 Z" transform="rotate(${angleDeg})" fill="${fill}"${op}/>`;
  }
  return `<ellipse class="${cls}" cx="0" cy="${-len / 2}" rx="${width / 2}" ry="${len / 2}" transform="rotate(${angleDeg})" fill="${fill}"${op}/>`;
}

function _svgLeaf(x, y, angleDeg, len, width, fill, dark) {
  return `<g transform="translate(${x} ${y}) rotate(${angleDeg})">
    <ellipse cx="0" cy="${-len / 2}" rx="${width / 2}" ry="${len / 2}" fill="${fill}"/>
    <path d="M0 -2 L0 ${-len + 3}" stroke="${dark}" stroke-opacity="0.28" stroke-width="0.8" stroke-linecap="round"/>
  </g>`;
}

function flowerSvg(flowerKey, opts = {}) {
  const gradeOpt = opts.grade ? parseGrade(opts.grade) : null;
  const visual = flowerVisualFor(flowerKey, gradeOpt || opts.rarity);
  const stage = opts.stage || 'bloom';
  const discovered = opts.discovered !== false;
  const animated = opts.animated !== false;
  const rarity = gradeOpt || visual.rarity;
  const traits = opts.traits || null;
  // 五星 / 钻石物种：全程使用 App 写实美术（含 A/B 变体、生长阶段与专属光效）
  const premium = discovered
    ? resolvePremiumFlowerArt(flowerKey, { stage, progress: opts.progress, traits, rarity: opts.rarity })
    : null;
  if (premium) return premiumFlowerHtml(flowerKey, premium, opts);
  const id = `fg${++_flowerSvgSeq}`;
  const seedDelay = (() => { let h = 0; for (const ch of String(flowerKey || 'x')) h = (h * 31 + ch.charCodeAt(0)) % 97; return (h % 31) / 10; })();
  const figureClass = `flower-figure grade-${String(rarity).toLowerCase()}${discovered ? '' : ' locked'}${animated ? ' animated' : ''}`;
  const figureStyle = `${_traitStyleVars(visual, traits)}--sway-delay:-${seedDelay}s`;
  const pattern = traits && stage === 'bloom' && discovered ? String(traits.pattern || '') : '';
  const patternHtml = pattern && pattern !== 'none' ? `<span class="trait-pattern pattern-${esc(pattern)}" aria-hidden="true"></span>` : '';
  const glowHtml = traits && Number(traits.glow) > 0.08 && stage === 'bloom' && discovered
    ? `<span class="trait-glow" style="--trait-glow:${Math.min(0.55, Number(traits.glow) * 0.5).toFixed(2)}" aria-hidden="true"></span>`
    : '';
  const fxHtml = stage === 'bloom' && discovered ? _gradeFxHtml(rarity) : '';
  const crownHtml = stage === 'bloom' && discovered && rarity === 'LEGENDARY' ? `<span class="grade-crown" aria-hidden="true">${_crownSvg()}</span>` : '';

  // 盛开阶段使用与 App 相同的手绘厚涂花朵素材
  if (stage === 'bloom' && discovered && (FLOWER_ART_KEYS.has(flowerKey) || FLOWER_VISUALS[flowerKey])) {
    return `<span class="${figureClass}" style="${figureStyle}">${fxHtml}${glowHtml}<img class="flower-svg flower-img rarity-${rarity.toLowerCase()}" src="./assets/flowers/${flowerKey}.png" alt="${esc(flowerByKey(flowerKey).name)}" draggable="false">${patternHtml}${crownHtml}</span>`;
  }

  const v = discovered ? visual : {
    ...visual, primary: '#9ea69e', secondary: '#ccd1ca', edge: '#70786f', center: '#b8b2a0', core: '#73715f', leaf: '#8ca88f', leafDark: '#5c7760', glow: '#b2b8b2',
  };
  const p = v;

  const defs = `<defs>
    <linearGradient id="${id}p" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${p.secondary}"/><stop offset="0.55" stop-color="${p.primary}"/><stop offset="1" stop-color="${p.edge}"/></linearGradient>
    <linearGradient id="${id}s" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${p.leafDark}"/><stop offset="1" stop-color="${p.leaf}"/></linearGradient>
    <radialGradient id="${id}c" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${p.center}"/><stop offset="0.72" stop-color="${p.center}"/><stop offset="1" stop-color="${p.core}"/></radialGradient>
    <radialGradient id="${id}g" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="${p.glow}" stop-opacity="0.5"/><stop offset="0.6" stop-color="${p.glow}" stop-opacity="0.16"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/></radialGradient>
  </defs>`;

  const aura = stage === 'bloom' && discovered ? (() => {
    if (!['UNCOMMON', 'RARE', 'LEGENDARY'].includes(rarity)) return '';
    const color = rarity === 'LEGENDARY' ? '#ffd16b' : rarity === 'RARE' ? '#8fc2ff' : p.glow;
    const count = rarity === 'LEGENDARY' ? 14 : rarity === 'RARE' ? 10 : 6;
    const len = rarity === 'LEGENDARY' ? 64 : rarity === 'RARE' ? 56 : 48;
    const alpha = rarity === 'LEGENDARY' ? 0.32 : rarity === 'RARE' ? 0.22 : 0.12;
    let rays = '';
    for (let i = 0; i < count; i += 1) {
      const deg = (360 / count) * i;
      rays += `<path d="M0 -4 L${len * 0.34} 0 L0 4 Z" transform="rotate(${deg})" fill="${color}" opacity="${alpha}"/>`;
    }
    const ring = `<circle cx="0" cy="0" r="${rarity === 'LEGENDARY' ? 43 : 39}" fill="none" stroke="${color}" stroke-opacity="${rarity === 'LEGENDARY' ? 0.38 : 0.2}" stroke-width="${rarity === 'LEGENDARY' ? 1.8 : 1.2}"/>`;
    const stars = rarity === 'LEGENDARY'
      ? Array.from({ length: 4 }, (_, i) => `<circle class="orbit-star" cx="${Math.cos((Math.PI / 2) * i) * 47}" cy="${Math.sin((Math.PI / 2) * i) * 47}" r="3.4" fill="${color}"/>`).join('')
      : '';
    return `<g transform="translate(80 64)"><g class="flower-aura">${rays}${ring}${stars}</g></g>`;
  })() : '';

  const glow = stage === 'bloom' || stage === 'bud'
    ? `<circle class="flower-glow" cx="80" cy="66" r="74" fill="url(#${id}g)"/>`
    : '';

  let plant = '';
  if (stage === 'seed') {
    plant = `<ellipse cx="80" cy="145" rx="35" ry="7" fill="#8a6a47"/><ellipse cx="80" cy="135" rx="11" ry="7.5" transform="rotate(-20 80 135)" fill="#c29a63"/><ellipse cx="75" cy="132" rx="3" ry="1.5" transform="rotate(-25 75 132)" fill="#fff" opacity="0.55"/><circle cx="103" cy="121" r="2.4" fill="${p.primary}" opacity="0.7"/>`;
  } else if (stage === 'sprout') {
    const prog = Math.min(1, Math.max(0.35, (Number(opts.progress) || 0.4) * 1.8 + 0.35));
    const topY = 148 - 58 * prog;
    plant = `<path d="M80 148 Q76 ${(148 + topY) / 2} 80 ${topY}" fill="none" stroke="url(#${id}s)" stroke-width="4.5" stroke-linecap="round"/>
      ${_svgLeaf(78, 131, -146, 27 * prog, 12 * prog, p.leaf, p.leafDark)}
      ${_svgLeaf(82, 124, -31, 25 * prog, 11 * prog, p.leaf, p.leafDark)}
      <circle cx="80" cy="${topY}" r="2.5" fill="${p.primary}" opacity="0.75"/>`;
  } else if (stage === 'bud') {
    plant = `<path d="M80 148 Q75 118 80 88" fill="none" stroke="url(#${id}s)" stroke-width="5" stroke-linecap="round"/>
      ${_svgLeaf(78, 126, -142, 25, 11, p.leaf, p.leafDark)}
      ${_svgLeaf(82, 110, -35, 24, 10, p.leaf, p.leafDark)}
      <g transform="translate(80 78)">
        ${_svgPetal(180, 15, 7, p.leaf, 1, false)}
        ${_svgPetal(55, 15, 7, p.leaf, 1, false)}
        ${_svgPetal(0, 33, 23, `url(#${id}p)`, 1, true)}
        ${_svgPetal(0, 23, 12, p.secondary, 0.85, true)}
      </g>`;
  } else {
    const stem = `<path d="M80 148 Q75 110 80 72" fill="none" stroke="url(#${id}s)" stroke-width="5" stroke-linecap="round"/>
      ${_svgLeaf(78, 126, -142, 30, 13, p.leaf, p.leafDark)}
      ${_svgLeaf(82, 110, -35, 28, 12, p.leaf, p.leafDark)}
      ${_svgLeaf(80, 98, -155, 20, 9, p.leaf, p.leafDark)}`;

    let bloom = '';
    const style = p.style;
    if (style === 'pea') {
      bloom += _svgPetal(0, 43, 34, `url(#${id}p)`, 1, true);
      bloom += _svgPetal(-58, 36, 26, `url(#${id}p)`, 1, true);
      bloom += _svgPetal(58, 36, 26, `url(#${id}p)`, 1, true);
      bloom += _svgPetal(-122, 26, 20, p.primary, 1, false);
      bloom += _svgPetal(122, 26, 20, p.primary, 1, false);
      bloom += `<path d="M-8 -20 C-22 -28 -36 -26 -30 -39 C-26 -47 -16 -47 -21 -45" fill="none" stroke="${p.leafDark}" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`;
      bloom += `<circle cx="0" cy="2" r="10" fill="url(#${id}c)"/>`;
    } else if (style === 'bell') {
      const bell = (x, y, w, h, s) => `<g transform="translate(${x} ${y})">
        <path d="M0 0 C${-w * 0.35} ${h * 0.16} ${-w * 0.92} ${h * 0.5} ${-w / 2} ${h * 0.84} Q${-w * 0.42} ${h * 0.98} ${-w * 0.16} ${h} Q${-w * 0.2} ${h * 0.9} 0 ${h * 0.88} Q${w * 0.2} ${h * 0.9} ${w * 0.16} ${h} Q${w * 0.42} ${h * 0.98} ${w / 2} ${h * 0.84} C${w * 0.92} ${h * 0.5} ${w * 0.35} ${h * 0.16} 0 0 Z" fill="url(#${id}p)"/>
        <ellipse cx="${-w * 0.1}" cy="${h * 0.42}" rx="${w * 0.17}" ry="${h * 0.17}" fill="#fff" opacity="0.24"/>
        <circle cx="0" cy="${h + 1}" r="${3 * s}" fill="${p.center}"/>
      </g>`;
      bloom += `<path d="M0 12 C-4 2 -18 4 -25 -2 M0 8 C8 0 20 8 26 2" fill="none" stroke="${p.leafDark}" stroke-width="3" stroke-linecap="round" opacity="0.85"/>`;
      bloom += bell(0, -22, 31, 35, 1) + bell(-27, -4, 25, 28, 0.9) + bell(27, -2, 26, 29, 0.92);
    } else if (style === 'lily') {
      for (let i = 0; i < 6; i += 1) {
        bloom += _svgPetal(i * 60, 44, 23, `url(#${id}p)`, 1, true);
      }
      for (let i = 0; i < 5; i += 1) {
        const deg = -90 + i * 72 + 20;
        const rad = (deg * Math.PI) / 180;
        const x = Math.cos(rad) * 24;
        const y = Math.sin(rad) * 24;
        bloom += `<path d="M0 0 L${x} ${y}" stroke="${p.core}" stroke-opacity="0.75" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="${x}" cy="${y}" rx="3.2" ry="2" transform="rotate(${deg + 40} ${x} ${y})" fill="${p.center}"/>`;
      }
      bloom += `<circle cx="0" cy="0" r="8" fill="url(#${id}c)"/>`;
    } else if (style === 'rose') {
      for (let i = 0; i < 8; i += 1) bloom += _svgPetal(i * 45, 38, 32, `url(#${id}p)`);
      for (let i = 0; i < 6; i += 1) bloom += _svgPetal(i * 60 + 30, 27, 25, `url(#${id}p)`, 0.92);
      for (let i = 0; i < 5; i += 1) bloom += _svgPetal(i * 72 + 20, 18, 18, p.secondary, 0.95);
      bloom += `<circle cx="0" cy="0" r="9" fill="url(#${id}c)"/><path d="M0 0 C3 -6 9 -4 7 2 C5 7 -2 7 -4 3" fill="none" stroke="${p.core}" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/>`;
    } else if (style === 'daisy') {
      for (let i = 0; i < 12; i += 1) bloom += _svgPetal(i * 30, 43, 17, `url(#${id}p)`);
      for (let i = 0; i < 12; i += 1) bloom += _svgPetal(i * 30 + 15, 32, 14, p.secondary, 0.9);
      bloom += `<circle cx="0" cy="0" r="14" fill="url(#${id}c)"/>`;
      for (let i = 0; i < 10; i += 1) {
        const a = (Math.PI * 2 * i) / 10 + 0.3;
        bloom += `<circle cx="${Math.cos(a) * 8}" cy="${Math.sin(a) * 8}" r="1.4" fill="${p.core}" opacity="0.55"/>`;
      }
    } else {
      for (let i = 0; i < 5; i += 1) bloom += _svgPetal(i * 72, 42, 27, `url(#${id}p)`);
      for (let i = 0; i < 5; i += 1) bloom += _svgPetal(i * 72 + 36, 27, 20, p.secondary, 0.92);
      bloom += `<circle cx="0" cy="0" r="11" fill="url(#${id}c)"/>`;
    }
    plant += `<g class="flower-bloom" transform="translate(80 64)">${bloom}</g>`;
  }

  const sparkles = stage === 'bloom' && discovered ? (() => {
    const pts = [[30, 34, 4.5], [126, 42, 5.5], [116, 100, 3.5], [40, 92, 3.5], [136, 76, 2.8], [24, 68, 2.4]];
    return pts.map(([x, y, r], i) => {
      const d = `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`;
      return `<path class="twinkle" style="animation-delay:-${(i * 0.47).toFixed(2)}s" d="${d}" fill="${p.glow}" opacity="0.85"/>`;
    }).join('');
  })() : '';

  const particles = stage === 'bloom' && discovered && animated ? (() => {
    const count = rarity === 'LEGENDARY' ? 22 : rarity === 'RARE' ? 16 : 12;
    let out = '';
    for (let i = 0; i < count; i += 1) {
      const x = 80 + Math.cos(i * 2.1) * (22 + (i % 4) * 6);
      const y = 104 - ((i * 11) % 52);
      const delay = -((i * 0.73) % 3.2).toFixed(2);
      const dur = (2.6 + (i % 4) * 0.55).toFixed(2);
      const dx = (Math.sin(i * 1.7) * 10).toFixed(1);
      if (i % 3 === 0) {
        out += `<ellipse class="particle petal-particle" cx="${x}" cy="${y}" rx="${4.2 + (i % 2) * 1.2}" ry="2.2" fill="${p.secondary}" style="--dx:${dx}px;--delay:${delay}s;--dur:${dur}s"/>`;
      } else if (i % 3 === 1) {
        out += `<circle class="particle glow-particle" cx="${x}" cy="${y}" r="${2 + (i % 3) * 0.7}" fill="${p.glow}" style="--dx:${dx}px;--delay:${delay}s;--dur:${dur}s"/>`;
      } else {
        out += `<circle class="particle star-particle" cx="${x}" cy="${y}" r="${1.8 + (i % 2) * 0.8}" fill="${p.center}" style="--dx:${dx}px;--delay:${delay}s;--dur:${dur}s"/>`;
      }
    }
    return `<g class="flower-particles">${out}</g>`;
  })() : '';

  const classes = `flower-svg rarity-${rarity.toLowerCase()} stage-${stage}${discovered ? '' : ' locked'}${animated ? ' animated' : ''}`;
  return `<span class="${figureClass}" style="${figureStyle}">${fxHtml}${glowHtml}<svg class="${classes}" viewBox="0 0 160 160" role="img" aria-label="${esc(flowerByKey(flowerKey).name)}">
    ${defs}${aura}${glow}${sparkles}${particles}
    <g class="flower-plant">${plant}</g>
  </svg>${patternHtml}${crownHtml}</span>`;
}

function avatarHtml(flowerKey, large = false, opts = {}) {
  return `<span class="flower-avatar${large ? ' large' : ''}${opts.discovered === false ? ' locked' : ''}">${flowerSvg(flowerKey, opts)}</span>`;
}

const DECORATION_ART_MAP = {
  decor_lantern: 'DecorLantern',
  decor_wicker_lamp: 'DecorLantern',
  decor_fountain: 'DecorFountain',
  decor_aurora_fountain: 'DecorFountain',
  decor_statue: 'DecorStatue',
  decor_scarecrow: 'DecorScarecrow',
  decor_wind_chime: 'DecorWindChime',
  decor_firefly_jar: 'DecorFireflyJar',
  decor_glass_terrarium: 'DecorFireflyJar',
  decor_butterfly_arch: 'DecorButterflyArch',
  decor_starlight_arch: 'DecorButterflyArch',
  decor_flower_cart: 'DecorFlowerCart',
};

function decorationSvg(key) {
  const k = String(key || '').toLowerCase();
  const artName = DECORATION_ART_MAP[k];
  if (artName) {
    return `<img class="deco-svg deco-img" src="./assets/decor/${artName}.png" alt="" draggable="false">`;
  }
  const ground = '<ellipse cx="60" cy="107" rx="36" ry="5" fill="#000" opacity="0.12"/>';
  if (k === 'decor_lantern') {
    return `<svg class="deco-svg" viewBox="0 0 120 120" aria-hidden="true">${ground}
      <path d="M60 104 L60 38 Q64 28 78 30" fill="none" stroke="#4f4033" stroke-width="4" stroke-linecap="round"/>
      <circle cx="82" cy="54" r="34" fill="#ffd166" opacity="0.28"/>
      <rect x="70" y="36" width="24" height="30" rx="8" fill="#f5c45c" stroke="#78522a" stroke-width="2"/>
      <rect x="67" y="30" width="30" height="8" rx="4" fill="#544338"/>
      <rect x="66" y="66" width="32" height="6" rx="3" fill="#544338"/>
      <ellipse cx="82" cy="51" rx="3" ry="5" fill="#fffbe0"/>
    </svg>`;
  }
  if (k === 'decor_fountain') {
    return `<svg class="deco-svg" viewBox="0 0 120 120" aria-hidden="true">${ground}
      <ellipse cx="60" cy="90" rx="34" ry="12" fill="#9fb0b5"/>
      <ellipse cx="60" cy="88" rx="28" ry="8" fill="#8cccf0"/>
      <rect x="55" y="56" width="10" height="30" rx="4" fill="#b3c1c4"/>
      <ellipse cx="60" cy="54" rx="20" ry="7" fill="#b8c6c9"/>
      <ellipse cx="60" cy="53" rx="15" ry="4" fill="#a1d9f7"/>
      <path d="M60 50 C52 38 56 28 60 26 C64 28 68 38 60 50 Z" fill="#b8e6ff"/>
      <circle cx="45" cy="58" r="2" fill="#a3dcff"/><circle cx="75" cy="58" r="2" fill="#a3dcff"/>
    </svg>`;
  }
  if (k === 'decor_statue') {
    return `<svg class="deco-svg" viewBox="0 0 120 120" aria-hidden="true">${ground}
      <rect x="40" y="88" width="40" height="18" rx="4" fill="#bfc9c1"/>
      <ellipse cx="60" cy="70" rx="14" ry="21" fill="#dce8dd"/>
      <ellipse cx="50" cy="66" rx="12" ry="6" transform="rotate(-35 50 66)" fill="#c7e2cf"/>
      <ellipse cx="70" cy="66" rx="12" ry="6" transform="rotate(35 70 66)" fill="#c7e2cf"/>
      <circle cx="60" cy="41" r="11" fill="#eef4ed"/>
      <ellipse cx="55" cy="33" rx="6" ry="2.5" transform="rotate(-40 55 33)" fill="#6ba87b"/>
      <ellipse cx="65" cy="33" rx="6" ry="2.5" transform="rotate(40 65 33)" fill="#6ba87b"/>
      <path d="M56 42 Q60 46 64 42" fill="none" stroke="#596e62" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="79" cy="29" r="2.5" fill="#e8b84a"/>
    </svg>`;
  }
  return `<svg class="deco-svg" viewBox="0 0 120 120" aria-hidden="true">${ground}
    <rect x="42" y="82" width="36" height="22" rx="6" fill="#d98f61"/>
    <path d="M60 80 C48 64 52 48 60 44 C68 48 72 64 60 80 Z" fill="#6aa86e"/>
    <circle cx="60" cy="52" r="9" fill="#eaa0b5"/>
  </svg>`;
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
  const _t = (s) => (window.BloomI18n ? window.BloomI18n.t(s) : s);
  const parts = [];
  if (Number(rewards?.xp) > 0) parts.push(`<span class="badge green">${_t('经验')} ${esc(rewards.xp)}</span>`);
  if (Number(rewards?.coins) > 0) parts.push(`<span class="badge gold">${_t('金币')} ${esc(rewards.coins)}</span>`);
  if (Number(rewards?.stardust) > 0) parts.push(`<span class="badge blue">${_t('星辰')} ${esc(rewards.stardust)}</span>`);
  if (!parts.length) parts.push(`<span class="badge gray">${_t('无奖励')}</span>`);
  return `<div class="reward-list">${parts.join('')}</div>`;
}

function geneTags(genes, phenotype) {
  if (!genes || typeof genes !== 'object') return '';
  const phen = phenotype || phenotypeOf(genes);
  const pairText = (locus) => (Array.isArray(genes[locus]) ? genes[locus].join('/') : '-');
  return `<div class="gene-tags">
    <span class="gene-tag">颜色·${esc(ALLELE_NAMES.color[phen.color] || phen.color)}（${esc(pairText('color'))}）</span>
    <span class="gene-tag">花形·${esc(ALLELE_NAMES.shape[phen.shape] || phen.shape)}（${esc(pairText('shape'))}）</span>
    <span class="gene-tag">香气·${esc(ALLELE_NAMES.scent[phen.scent] || phen.scent)}（${esc(pairText('scent'))}）</span>
  </div>`;
}

// ---- 品级辅助 ----
function parseGrade(grade) {
  return GRADE_META[grade] ? grade : 'COMMON';
}

function gradeMeta(grade) {
  return GRADE_META[parseGrade(grade)];
}

function gradeName(grade) {
  return gradeMeta(grade).name;
}

function gradeColor(grade) {
  return gradeMeta(grade).color;
}

function gradeStars(grade) {
  return gradeMeta(grade).stars;
}

function gradeShortStars(grade) {
  switch (parseGrade(grade)) {
    case 'LEGENDARY': return '◆';
    case 'RARE': return '5★';
    case 'UNCOMMON': return '4★';
    default: return '3★';
  }
}

function gradeBadgeHtml(grade, compact = false) {
  const g = parseGrade(grade);
  const meta = GRADE_META[g];
  return `<span class="grade-badge grade-${g.toLowerCase()}${compact ? ' compact' : ''}" style="--grade-color:${meta.color}"><span class="grade-icon">${meta.icon}</span>${esc(meta.name)}</span>`;
}

function gradeStarsHtml(grade) {
  const g = parseGrade(grade);
  const meta = GRADE_META[g];
  let out = '';
  for (let i = 0; i < 4; i += 1) {
    out += `<span class="grade-star${i < meta.stars ? ' on' : ''}">★</span>`;
  }
  return `<span class="grade-stars grade-${g.toLowerCase()}" title="${esc(meta.name)}品级">${out}</span>`;
}

// ---- 场景辅助 ----
function zoneForPlotIndex(index) {
  return SCENE_ZONES[Math.floor(Number(index) / PLOTS_PER_ZONE)] || 'main';
}

function sceneTierForLevel(level) {
  const safe = Math.max(1, Math.min(50, Math.floor(Number(level) || 1)));
  let current = SCENE_TIERS[0];
  for (const def of SCENE_TIERS) {
    if (safe >= def.minLevel) current = def;
  }
  const next = SCENE_TIERS.find((def) => def.minLevel > safe) || null;
  return {
    tier: current.tier,
    key: current.key,
    name: current.name,
    minLevel: current.minLevel,
    nextLevel: next ? next.minLevel : null,
    nextName: next ? next.name : null,
    names: {
      main: SCENE_TIER_NAMES.main[current.tier - 1],
      greenhouse: SCENE_TIER_NAMES.greenhouse[current.tier - 1],
      pond: SCENE_TIER_NAMES.pond[current.tier - 1],
    },
  };
}

function sceneDisplayName(zone, tier) {
  const safeTier = Math.min(5, Math.max(1, Number(tier) || 1));
  return (SCENE_TIER_NAMES[zone] || SCENE_TIER_NAMES.main)[safeTier - 1];
}

function sceneBackgroundUrl(zone, tier, isNight = false) {
  const safeZone = SCENE_ZONES.includes(zone) ? zone : 'main';
  const safeTier = Math.min(5, Math.max(1, Number(tier) || 1));
  return `./assets/scenes/${safeZone}_t${safeTier}${isNight ? '_night' : ''}.jpg`;
}

/// 当前花园世界是否为夜间（与 App 的 world.timeOfDay.key 保持一致）
function sceneIsNight(view) {
  const key = String(view?.garden?.world?.timeOfDay?.key || '').toLowerCase();
  if (key) return key === 'night';
  const hour = new Date().getHours();
  return hour >= 19 || hour < 6;
}

// ---- 花园自由摆放（与 App 草坪区域、默认位置、花盆稀有度保持一致） ----
// 各场景可摆放草坪范围（归一化：x 自左向右，y 自上向下）
const SCENE_LAWN_BOUNDS = {
  main: { minX: 0.14, maxX: 0.84, minY: 0.34, maxY: 0.76 },
  greenhouse: { minX: 0.16, maxX: 0.86, minY: 0.54, maxY: 0.80 },
  pond: { minX: 0.08, maxX: 0.92, minY: 0.34, maxY: 0.82 },
};

function sceneLawnBounds(zone) {
  return SCENE_LAWN_BOUNDS[zone] || SCENE_LAWN_BOUNDS.main;
}

function clamp01(value) {
  return Math.min(1, Math.max(0, Number(value)));
}

/// 草坪归一化坐标 -> 场景舞台百分比坐标
function lawnPointPercent(zone, nx, ny) {
  const b = sceneLawnBounds(zone);
  const x = clamp01(nx);
  const y = clamp01(ny);
  return {
    left: (b.minX + x * (b.maxX - b.minX)) * 100,
    top: (b.minY + y * (b.maxY - b.minY)) * 100,
  };
}

/// 场景舞台百分比坐标 -> 草坪归一化坐标（不在草坪内返回 null）
function lawnNormalizedFromPoint(zone, leftPct, topPct) {
  const b = sceneLawnBounds(zone);
  const xPct = Number(leftPct);
  const yPct = Number(topPct);
  if (!Number.isFinite(xPct) || !Number.isFinite(yPct)) return null;
  if (xPct < b.minX * 100 || xPct > b.maxX * 100 || yPct < b.minY * 100 || yPct > b.maxY * 100) return null;
  return {
    nx: clamp01((xPct / 100 - b.minX) / (b.maxX - b.minX)),
    ny: clamp01((yPct / 100 - b.minY) / (b.maxY - b.minY)),
  };
}

/// 场景舞台百分比坐标 -> 草坪归一化坐标（超出范围自动夹取到草坪边缘）
function lawnNormalizedFromPointClamped(zone, leftPct, topPct) {
  const b = sceneLawnBounds(zone);
  const xPct = Number(leftPct);
  const yPct = Number(topPct);
  if (!Number.isFinite(xPct) || !Number.isFinite(yPct)) return { nx: 0.5, ny: 0.5 };
  return {
    nx: clamp01((xPct / 100 - b.minX) / (b.maxX - b.minX)),
    ny: clamp01((yPct / 100 - b.minY) / (b.maxY - b.minY)),
  };
}

/// 旧数据没有坐标时的默认位置（区域内 3 列 × 2 行错落分布）
function defaultPlotPosition(index) {
  const local = ((Number(index) % PLOTS_PER_ZONE) + PLOTS_PER_ZONE) % PLOTS_PER_ZONE;
  const col = local % 3;
  const row = Math.floor(local / 3);
  const nx = 0.20 + col * 0.30 + (row === 1 ? 0.06 : 0);
  const ny = row === 0 ? 0.486 : 0.80;
  return { nx: Math.min(nx, 0.86), ny };
}

function plotNormalizedPosition(plot) {
  if (plot && Number.isFinite(Number(plot.posX)) && Number.isFinite(Number(plot.posY)) && plot.posX !== null && plot.posY !== null) {
    return { nx: clamp01(plot.posX), ny: clamp01(plot.posY) };
  }
  return defaultPlotPosition(plot?.index ?? 0);
}

function defaultDecorationPosition(slot) {
  if (Number(slot) === 0) return { nx: 0.08, ny: 0.37 };
  if (Number(slot) === 1) return { nx: 0.92, ny: 0.39 };
  return { nx: 0.50, ny: 0.93 };
}

function decorationNormalizedPosition(deco) {
  if (deco && Number.isFinite(Number(deco.posX)) && Number.isFinite(Number(deco.posY)) && deco.posX !== null && deco.posY !== null) {
    return { nx: clamp01(deco.posX), ny: clamp01(deco.posY) };
  }
  return defaultDecorationPosition(deco?.slot ?? 0);
}

function potImageForRarity(rarity) {
  switch (rarity) {
    case 'LEGENDARY': return './assets/pots/pot_legendary.png';
    case 'RARE': return './assets/pots/pot_rare.png';
    case 'UNCOMMON': return './assets/pots/pot_uncommon.png';
    default: return './assets/pots/pot_common.png';
  }
}

function sceneEffectsFor(zone) {
  return (SCENE_EFFECTS[zone] || SCENE_EFFECTS.main).effects || [];
}

// 演示模式 / 本地预览用：为每株花生成稳定的个体外观差异（与后端 traits 字段一致）
function makeFlowerTraits(flowerKey, seedOverride) {
  const seed = seedOverride != null ? Number(seedOverride) : Math.floor(Math.random() * 997);
  const rand = (n) => {
    const x = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const patterns = ['none', 'none', 'spots', 'stripes', 'gradient', 'glow'];
  return {
    hue: Math.round(rand(1) * 360),
    sat: Number((0.78 + rand(2) * 0.24).toFixed(2)),
    light: Number((0.54 + rand(3) * 0.14).toFixed(2)),
    petalCount: 5 + Math.floor(rand(4) * 5),
    petalShape: ['round', 'point', 'wave', 'double'][Math.floor(rand(5) * 4)],
    pattern: patterns[Math.floor(rand(6) * patterns.length)],
    glow: Number((rand(7) * 0.8).toFixed(2)),
    size: Number((0.88 + rand(8) * 0.28).toFixed(2)),
    rarity: 'COMMON',
    mutation: Number((rand(9) * 0.3).toFixed(2)),
    generation: 1,
    tags: [],
    mirror: rand(10) > 0.5 ? 1 : 0,
    tilt: Number(((rand(11) * 10) - 5).toFixed(1)),
  };
}

// 管理员「花匠 Owen」信息在游戏内隐藏（好友码 / 玩家 ID / 昵称三重匹配）
function isHiddenAdminPlayer(playerId, friendCode, nickname) {
  if (playerId && String(playerId).toLowerCase() === '1dd35ab0-d7f8-4160-80c1-34dfc3587667') return true;
  if (friendCode && String(friendCode).toUpperCase() === 'BLMRYZ97') return true;
  if (nickname) {
    var norm = String(nickname).toLowerCase().replace(/\s+/g, '');
    if (norm === '花匠owen' || norm === 'gardenerowen') return true;
  }
  return false;
}
