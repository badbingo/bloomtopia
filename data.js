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
  {
    key: 'sunlace',
    name: '金阳蕾丝',
    rarity: 'UNCOMMON',
    growSeconds: 600,
    yieldCoins: 120,
    yieldPetals: 4,
    description: '余烬百合与星尘豌豆交织出的金色蕾丝花，花瓣像小太阳一样温暖。',
    genes: { color: ['R', 'P'], shape: ['D', 'S'], scent: ['H', 'N'] },
  },
  {
    key: 'frostbell',
    name: '霜铃花',
    rarity: 'RARE',
    growSeconds: 1500,
    yieldCoins: 300,
    yieldPetals: 8,
    description: '月铃花与月辉豌豆在寒夜中凝结的霜色铃花，摇曳时会落下细碎冰晶。',
    genes: { color: ['B', 'W'], shape: ['D', 'D'], scent: ['M', 'N'] },
  },
  {
    key: 'rose_quartz',
    name: '石英蔷薇',
    rarity: 'RARE',
    growSeconds: 2400,
    yieldCoins: 420,
    yieldPetals: 10,
    description: '月铃花与月华欧泊玫瑰杂交出的石英质感蔷薇，花瓣泛着柔和的珠光。',
    genes: { color: ['V', 'P'], shape: ['C', 'D'], scent: ['H', 'H'] },
  },
  {
    key: 'aurora_lily',
    name: '极光百合',
    rarity: 'LEGENDARY',
    growSeconds: 5400,
    yieldCoins: 1200,
    yieldPetals: 25,
    description: '余烬百合与月辉豌豆孕育的极光百合，花瓣流转着永不熄灭的极光。',
    genes: { color: ['V', 'B'], shape: ['C', 'D'], scent: ['M', 'H'] },
  },
  {
    key: 'honey_clover',
    name: '蜜语三叶草',
    rarity: 'UNCOMMON',
    growSeconds: 120,
    yieldCoins: 50,
    yieldPetals: 2,
    description: '星尘豌豆与金阳蕾丝结出的蜜色三叶草，叶片间藏着细小的蜜露。',
    genes: { color: ['P', 'P'], shape: ['S', 'S'], scent: ['H', 'N'] },
  },
  {
    key: 'dew_tulip',
    name: '露珠郁金香',
    rarity: 'UNCOMMON',
    growSeconds: 420,
    yieldCoins: 95,
    yieldPetals: 3,
    description: '月辉豌豆与金阳蕾丝孕育的杯状郁金香，清晨花瓣上总凝着露珠。',
    genes: { color: ['R', 'P'], shape: ['S', 'S'], scent: ['H', 'N'] },
  },
  {
    key: 'coral_anemone',
    name: '珊瑚海葵',
    rarity: 'RARE',
    growSeconds: 1200,
    yieldCoins: 260,
    yieldPetals: 7,
    description: '余烬铃兰与金阳蕾丝杂交出的珊瑚海葵，细长花瓣像海葵触手般轻轻摆动。',
    genes: { color: ['R', 'P'], shape: ['D', 'D'], scent: ['H', 'H'] },
  },
  {
    key: 'mist_orchid',
    name: '雾兰',
    rarity: 'RARE',
    growSeconds: 2100,
    yieldCoins: 380,
    yieldPetals: 9,
    description: '霜铃花与石英蔷薇在晨雾中诞生的雾兰，花瓣泛着淡蓝珠光与雾气质感。',
    genes: { color: ['B', 'W'], shape: ['C', 'D'], scent: ['M', 'H'] },
  },
  {
    key: 'honey_sunflower',
    name: '蜜阳向日葵',
    rarity: 'RARE',
    growSeconds: 1800,
    yieldCoins: 340,
    yieldPetals: 8,
    description: '蜜语三叶草与金阳蕾丝杂交出的向日葵，花盘像盛满阳光的蜂蜜。',
    genes: { color: ['R', 'P'], shape: ['D', 'S'], scent: ['H', 'N'] },
  },
  {
    key: 'starlight_hyacinth',
    name: '星光风信子',
    rarity: 'RARE',
    growSeconds: 2700,
    yieldCoins: 460,
    yieldPetals: 11,
    description: '月辉豌豆与石英蔷薇培育的星光风信子，每朵小花都像一颗蓝色星星。',
    genes: { color: ['V', 'B'], shape: ['D', 'S'], scent: ['H', 'H'] },
  },
  {
    key: 'snowdrop_pearl',
    name: '雪滴珍珠',
    rarity: 'LEGENDARY',
    growSeconds: 4200,
    yieldCoins: 950,
    yieldPetals: 22,
    description: '霜铃花与月铃花在雪夜凝结的珍珠雪滴，花心悬着金色珠蕊。',
    genes: { color: ['W', 'B'], shape: ['D', 'D'], scent: ['M', 'H'] },
  },
  {
    key: 'twilight_camellia',
    name: '暮色山茶',
    rarity: 'LEGENDARY',
    growSeconds: 4800,
    yieldCoins: 1050,
    yieldPetals: 24,
    description: '余烬铃兰与石英蔷薇交织的暮色山茶，深红花瓣镶着暮光金边。',
    genes: { color: ['V', 'R'], shape: ['C', 'D'], scent: ['M', 'H'] },
  },
  {
    key: 'suncrown_peony',
    name: '日冕牡丹',
    rarity: 'LEGENDARY',
    growSeconds: 6000,
    yieldCoins: 1350,
    yieldPetals: 28,
    description: '极光百合与金阳蕾丝孕育的日冕牡丹，层叠花瓣像被日光镀上金边。',
    genes: { color: ['V', 'R'], shape: ['C', 'D'], scent: ['M', 'H'] },
  },
];

const FLOWER_MAP = Object.fromEntries(FLOWERS.map((flower) => [flower.key, flower]));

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
};

let _flowerSvgSeq = 0;

function flowerVisualFor(key, rarityOverride) {
  const base = FLOWER_VISUALS[key] || {
    style: 'five', rarity: 'COMMON', primary: '#e685a3', secondary: '#ffd1de', edge: '#ba5475', center: '#f9cc61', core: '#b37021', leaf: '#66ad6b', leafDark: '#2b733f', glow: '#ffb8d2',
  };
  return rarityOverride ? { ...base, rarity: rarityOverride } : base;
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
  const visual = flowerVisualFor(flowerKey, opts.rarity);
  const stage = opts.stage || 'bloom';
  const discovered = opts.discovered !== false;
  const animated = opts.animated !== false;
  const rarity = visual.rarity;
  const id = `fg${++_flowerSvgSeq}`;
  const seedDelay = (() => { let h = 0; for (const ch of String(flowerKey || 'x')) h = (h * 31 + ch.charCodeAt(0)) % 97; return (h % 31) / 10; })();

  // 盛开阶段使用与 App 相同的手绘厚涂花朵素材
  if (stage === 'bloom' && discovered && FLOWER_VISUALS[flowerKey]) {
    return `<img class="flower-svg flower-img rarity-${rarity.toLowerCase()}${animated ? ' animated' : ''}" src="./assets/flowers/${flowerKey}.png" alt="${esc(flowerByKey(flowerKey).name)}" style="--sway-delay:-${seedDelay}s" draggable="false">`;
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
  const style = animated ? `--sway-delay:-${seedDelay}s` : '';
  return `<svg class="${classes}" viewBox="0 0 160 160" role="img" aria-label="${esc(flowerByKey(flowerKey).name)}" style="${style}">
    ${defs}${aura}${glow}${sparkles}${particles}
    <g class="flower-plant">${plant}</g>
  </svg>`;
}

function avatarHtml(flowerKey, large = false, opts = {}) {
  return `<span class="flower-avatar${large ? ' large' : ''}${opts.discovered === false ? ' locked' : ''}">${flowerSvg(flowerKey, opts)}</span>`;
}

function decorationSvg(key) {
  const k = String(key || '').toLowerCase();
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
