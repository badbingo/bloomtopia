// Bloomtopia Web — 同步 iOS 体验增强：获取途径、缺料预检、错误映射与商店体验
(function () {
  if (!window.BT) return;

  const CAT = {"flowers": {"stardust_pea": {"name": "星尘豌豆", "rarity": "COMMON", "growSeconds": 1800, "seedRequiredLevel": 1, "seedSellable": true, "diamondLineage": false}, "moonbell": {"name": "月铃花", "rarity": "COMMON", "growSeconds": 3600, "seedRequiredLevel": 1, "seedSellable": true, "diamondLineage": false}, "ember_lily": {"name": "余烬百合", "rarity": "COMMON", "growSeconds": 10800, "seedRequiredLevel": 1, "seedSellable": true, "diamondLineage": false}, "opal_rose": {"name": "月华欧泊玫瑰", "rarity": "RARE", "growSeconds": 43200, "seedRequiredLevel": 11, "seedSellable": true, "diamondLineage": false}, "moonlit_pea": {"name": "月辉豌豆", "rarity": "COMMON", "growSeconds": 3600, "seedRequiredLevel": 4, "seedSellable": true, "diamondLineage": false}, "ember_bell": {"name": "余烬铃兰", "rarity": "UNCOMMON", "growSeconds": 10800, "seedRequiredLevel": 7, "seedSellable": true, "diamondLineage": false}, "opal_lily": {"name": "欧泊百合", "rarity": "UNCOMMON", "growSeconds": 43200, "seedRequiredLevel": 11, "seedSellable": true, "diamondLineage": false}, "sunlace": {"name": "金阳蕾丝", "rarity": "COMMON", "growSeconds": 3600, "seedRequiredLevel": 3, "seedSellable": true, "diamondLineage": false}, "frostbell": {"name": "霜铃花", "rarity": "COMMON", "growSeconds": 10800, "seedRequiredLevel": 7, "seedSellable": true, "diamondLineage": false}, "rose_quartz": {"name": "石英蔷薇", "rarity": "COMMON", "growSeconds": 10800, "seedRequiredLevel": 5, "seedSellable": true, "diamondLineage": false}, "aurora_lily": {"name": "极光百合", "rarity": "RARE", "growSeconds": 43200, "seedRequiredLevel": 11, "seedSellable": true, "diamondLineage": false}, "honey_clover": {"name": "蜜语三叶草", "rarity": "COMMON", "growSeconds": 3600, "seedRequiredLevel": 3, "seedSellable": true, "diamondLineage": false}, "dew_tulip": {"name": "露珠郁金香", "rarity": "COMMON", "growSeconds": 3600, "seedRequiredLevel": 4, "seedSellable": true, "diamondLineage": false}, "coral_anemone": {"name": "珊瑚海葵", "rarity": "COMMON", "growSeconds": 10800, "seedRequiredLevel": 4, "seedSellable": true, "diamondLineage": false}, "mist_orchid": {"name": "雾兰", "rarity": "COMMON", "growSeconds": 10800, "seedRequiredLevel": 7, "seedSellable": true, "diamondLineage": false}, "honey_sunflower": {"name": "蜜阳向日葵", "rarity": "COMMON", "growSeconds": 10800, "seedRequiredLevel": 5, "seedSellable": true, "diamondLineage": false}, "starlight_hyacinth": {"name": "星光风信子", "rarity": "UNCOMMON", "growSeconds": 10800, "seedRequiredLevel": 4, "seedSellable": true, "diamondLineage": false}, "snowdrop_pearl": {"name": "雪滴珍珠", "rarity": "RARE", "growSeconds": 43200, "seedRequiredLevel": 11, "seedSellable": true, "diamondLineage": false}, "twilight_camellia": {"name": "暮色山茶", "rarity": "UNCOMMON", "growSeconds": 43200, "seedRequiredLevel": 11, "seedSellable": true, "diamondLineage": false}, "suncrown_peony": {"name": "日冕牡丹", "rarity": "RARE", "growSeconds": 86400, "seedRequiredLevel": 14, "seedSellable": true, "diamondLineage": false}, "dawn_iris": {"name": "晨曦鸢尾", "rarity": "UNCOMMON", "growSeconds": 14400, "seedRequiredLevel": 7, "seedSellable": true, "diamondLineage": false}, "coral_clover": {"name": "珊瑚三叶草", "rarity": "UNCOMMON", "growSeconds": 14400, "seedRequiredLevel": 7, "seedSellable": true, "diamondLineage": false}, "frost_tulip": {"name": "霜露郁金香", "rarity": "UNCOMMON", "growSeconds": 14400, "seedRequiredLevel": 7, "seedSellable": true, "diamondLineage": false}, "amber_camellia": {"name": "琥珀山茶", "rarity": "UNCOMMON", "growSeconds": 18000, "seedRequiredLevel": 10, "seedSellable": true, "diamondLineage": false}, "moon_hyacinth": {"name": "月露风信子", "rarity": "UNCOMMON", "growSeconds": 14400, "seedRequiredLevel": 7, "seedSellable": true, "diamondLineage": false}, "golden_iris": {"name": "鎏金鸢尾", "rarity": "RARE", "growSeconds": 28800, "seedRequiredLevel": 10, "seedSellable": true, "diamondLineage": false}, "silver_peony": {"name": "银月牡丹", "rarity": "RARE", "growSeconds": 28800, "seedRequiredLevel": 10, "seedSellable": true, "diamondLineage": false}, "galaxy_lily": {"name": "星河百合", "rarity": "RARE", "growSeconds": 36000, "seedRequiredLevel": 11, "seedSellable": true, "diamondLineage": false}, "blush_rose": {"name": "绯霞玫瑰", "rarity": "RARE", "growSeconds": 28800, "seedRequiredLevel": 10, "seedSellable": true, "diamondLineage": false}, "frost_orchid": {"name": "霜月兰", "rarity": "RARE", "growSeconds": 36000, "seedRequiredLevel": 11, "seedSellable": true, "diamondLineage": false}}, "extraNames": {"amber_bonsai": "琥珀盆景", "bone_orchid": "骨语兰", "cinder_thread": "烬丝草", "coil_orchid": "缠蛇兰", "crimson_lantern_camellia": "绯灯山茶", "crimson_skullbell": "赤骸铃", "diamond_bonebutterfly": "骨蝶兰", "diamond_emberspider": "烬火蛛兰", "diamond_eyeball": "眼球花", "diamond_jellyfish": "水母浮花", "diamond_lifetree": "生命树花", "diamond_maneater": "卧地食人花", "diamond_moonmushroom": "月菇花", "diamond_skull_rose": "骷髅玫瑰", "diamond_starcrystal": "星晶花", "diamond_twinsnake": "双蛇交缠兰", "elder_sprout": "古木芽", "flame_spider": "炎蛛花", "flutter_iris": "翩跹鸢尾", "froststar_tulip": "霜星郁金香", "glow_spore": "荧光孢", "iris_moss": "瞳心苔", "jaw_bloom": "巨颚花", "lantern_bell_orchid": "灯语铃兰", "maw_trap": "噬口苔", "medusa_bloom": "浮游花", "moon_tide_hydrangea": "月汐绣球", "prisma_lotus": "棱光莲", "quartz_bud": "晶芽", "silver_wing": "银翼草", "tide_bell": "潮汐铃", "twin_vine": "双生藤", "veil_fungus": "雾纱菌", "watch_eye_lily": "凝眸百合", "affinity_aurora": "极光亲和剂", "affinity_blush": "绯霞亲和剂", "affinity_dawn": "晨光亲和剂", "affinity_moonlight": "月华亲和剂", "affinity_starlight": "星辉亲和剂", "element_metal": "金元素", "element_water": "水元素", "element_wood": "木元素", "element_fire": "火元素", "element_earth": "土元素", "research_note": "研究笔记", "ancient_page": "古籍残页", "pollen_stabilizer": "花粉稳定剂", "gene_catalyst": "基因催化剂", "breeding_booster": "培育助推剂", "seed_guard": "护种罩", "starlight_stabilizer": "星光稳定剂", "moonlight_nutrient": "月华营养液"}, "recipes": {"moonlit_pea": [["moonbell", "stardust_pea"]], "ember_bell": [["ember_lily", "moonbell"]], "opal_lily": [["ember_lily", "opal_rose"]], "sunlace": [["ember_lily", "stardust_pea"]], "frostbell": [["moonbell", "moonlit_pea"]], "rose_quartz": [["moonbell", "opal_rose"]], "aurora_lily": [["ember_lily", "moonlit_pea"]], "honey_clover": [["stardust_pea", "sunlace"]], "dew_tulip": [["moonlit_pea", "sunlace"]], "coral_anemone": [["ember_bell", "sunlace"]], "mist_orchid": [["frostbell", "rose_quartz"]], "honey_sunflower": [["honey_clover", "sunlace"]], "starlight_hyacinth": [["moonlit_pea", "rose_quartz"]], "snowdrop_pearl": [["frostbell", "moonbell"]], "twilight_camellia": [["ember_bell", "rose_quartz"]], "suncrown_peony": [["aurora_lily", "sunlace"]], "dawn_iris": [["mist_orchid", "sunlace"]], "coral_clover": [["coral_anemone", "honey_clover"]], "frost_tulip": [["dew_tulip", "frostbell"]], "amber_camellia": [["honey_sunflower", "twilight_camellia"]], "moon_hyacinth": [["moonlit_pea", "starlight_hyacinth"]], "golden_iris": [["opal_rose", "sunlace"]], "silver_peony": [["frostbell", "opal_rose"]], "galaxy_lily": [["aurora_lily", "moonbell"]], "blush_rose": [["honey_sunflower", "rose_quartz"]], "frost_orchid": [["dew_tulip", "snowdrop_pearl"]]}, "affinityByOffspring": {"amber_bonsai": "affinity_blush", "aurora_lily": "affinity_aurora", "blush_rose": "affinity_blush", "coil_orchid": "affinity_aurora", "crimson_skullbell": "affinity_aurora", "diamond_bonebutterfly": "affinity_aurora", "diamond_emberspider": "affinity_aurora", "diamond_eyeball": "affinity_aurora", "diamond_jellyfish": "affinity_aurora", "diamond_lifetree": "affinity_aurora", "diamond_maneater": "affinity_aurora", "diamond_moonmushroom": "affinity_aurora", "diamond_skull_rose": "affinity_aurora", "diamond_starcrystal": "affinity_aurora", "diamond_twinsnake": "affinity_aurora", "flame_spider": "affinity_aurora", "flutter_iris": "affinity_aurora", "frost_orchid": "affinity_moonlight", "galaxy_lily": "affinity_starlight", "golden_iris": "affinity_dawn", "jaw_bloom": "affinity_aurora", "medusa_bloom": "affinity_aurora", "opal_rose": "affinity_starlight", "prisma_lotus": "affinity_aurora", "silver_peony": "affinity_moonlight", "snowdrop_pearl": "affinity_moonlight", "suncrown_peony": "affinity_dawn", "veil_fungus": "affinity_aurora", "watch_eye_lily": "affinity_aurora"}, "affinityInfo": {"affinity_aurora": {"name": "极光亲和剂", "priceStardust": 15}, "affinity_blush": {"name": "绯霞亲和剂", "priceStardust": 8}, "affinity_dawn": {"name": "晨光亲和剂", "priceStardust": 8}, "affinity_moonlight": {"name": "月华亲和剂", "priceStardust": 8}, "affinity_starlight": {"name": "星辉亲和剂", "priceStardust": 8}}, "affinityKeys": ["affinity_aurora", "affinity_blush", "affinity_dawn", "affinity_moonlight", "affinity_starlight"]};
  const ERRS = {"codes": {"LOGGED_IN_ELSEWHERE": ["你的账号已在 App 端登录，当前网页端已退出，请重新登录", "This account is now signed in on the App. You have been signed out on the web — please sign in again."], "INSUFFICIENT_FUNDS": ["余额不足", "Not enough coins"], "FEATURE_LEVEL_LOCKED": ["当前等级尚未解锁该功能，可在「等级与解锁」查看所需等级", "Feature locked at your level. Check Levels & Unlocks"], "FEATURE_EMAIL_REQUIRED": ["花市寄售需先绑定邮箱，前往「账号与设置」绑定邮箱", "Bind your email in Settings before listing on the market"], "BREEDING_SLOT_LEVEL_LOCKED": ["培育舱扩容等级未达成", "Breeding slot level requirement not met"], "LEVEL_NOT_REACHED": ["尚未达到该等级", "Level not reached yet"], "CODEX_TARGET_NOT_REACHED": ["图鉴收集数量尚未达成", "Codex collection target not yet reached"], "INSUFFICIENT_COINS": ["金币不足", "Not enough coins"], "INSUFFICIENT_BLOOMS": ["花朵库存不足", "Not enough flowers"], "INSUFFICIENT_SEEDS": ["种子库存不足", "Not enough seeds"], "AFFINITY_ITEM_NOT_OWNED": ["亲和剂不足，可前往商店购买", "Not enough affinity agents — buy more in the shop"], "AFFINITY_NOT_REQUIRED": ["这个配方不需要亲和剂", "This recipe doesn't need an affinity agent"], "AFFINITY_MISMATCH": ["亲和剂与配方不匹配", "That affinity agent doesn't match this recipe"], "INVALID_AFFINITY_ITEM": ["亲和剂无效", "This affinity agent can't be used here"], "NO_BREEDING_RECIPE": ["这两种花无法杂交", "You can't crossbreed these two flowers"], "INVALID_ELEMENT": ["五行元素无效", "Choose a valid element"], "ELEMENT_NOT_OWNED": ["五行元素不足，可在商店用星辰购买或完成任务获得", "Not enough elements. Buy more with stardust in the shop or earn them from tasks"], "RECIPE_NOT_FOUND": ["配方不存在", "Couldn't find that recipe"], "RECIPE_ALREADY_PUBLIC": ["这个配方已进入公共百科", "This recipe is already in the public codex"], "RECIPE_ALREADY_UNLOCKED": ["你已经掌握这个配方", "You already know this recipe"], "RECIPE_EXCLUSIVE_LOCKED": ["其他花匠已抢先发现，独占期结束后才开放研究", "Another gardener discovered it first. Research opens once their exclusive claim ends."], "RECIPE_NOT_RESEARCHABLE": ["这个配方尚未现世，只能靠试错培育或等待公开", "This recipe hasn't been discovered yet — experiment with crossbreeding or wait for it to become public"], "RECIPE_CLUES_COMPLETE": ["线索已集齐，可以开始合成配方", "All clues collected! You can craft the recipe now"], "RECIPE_CLUES_NOT_COMPLETE": ["需要先集齐 3 条线索", "Collect all 3 clues first"], "RESEARCH_SLOT_BUSY": ["研究槽位正在使用中，请先领取或加速当前研究", "Claim or speed up your current research first"], "RESEARCH_JOB_READY_TO_CLAIM": ["研究已完成，请先领取结果", "Research is done — claim your results first"], "RESEARCH_JOB_NOT_FOUND": ["研究任务不存在", "Couldn't find that research task"], "RESEARCH_JOB_ALREADY_CLAIMED": ["研究结果已领取", "Research results already claimed"], "RESEARCH_NOTE_NOT_OWNED": ["研究笔记不足，可前往商店购买", "Not enough Research Notes. Buy some in the shop."], "ANCIENT_PAGE_NOT_OWNED": ["古籍残页不足，可前往商店购买", "Not enough Ancient Pages. Pick some up in the shop."], "RESEARCH_NOT_READY": ["研究尚未完成", "Research isn't done yet"], "DISCOVERY_TASK_NOT_FOUND": ["发现任务不存在", "Couldn't find that discovery task"], "DISCOVERY_TASK_DISABLED": ["该发现任务暂未开放", "This discovery task isn't open yet"], "RECIPE_ALREADY_DISCOVERED": ["这个配方已经揭示", "This recipe is already revealed"], "DISCOVERY_PREVIOUS_STEP_REQUIRED": ["请先揭示上一段配方", "Reveal the previous part of the recipe first"], "DISCOVERY_SPECIES_LOCKED": ["请先完成上一朵钻石花的全部配方", "Finish all recipes for the previous Diamond flower first"], "DISCOVERY_JOB_RUNNING": ["已有进行中的发现任务，请先完成领取", "You already have an active discovery task — finish and claim it first"], "DISCOVERY_JOB_NOT_FOUND": ["发现任务不存在", "Couldn't find that discovery task"], "DISCOVERY_JOB_ALREADY_CLAIMED": ["该发现任务已领取", "Discovery reward already claimed"], "DISCOVERY_NOT_READY": ["发现任务尚未完成", "This discovery task isn't complete yet"], "DISCOVERY_TASK_NOT_COMPLETE": ["任务进度尚未达成", "Task goal not reached yet"], "INVALID_INVITE_CODE": ["邀请码无效，请检查后重试", "That invite code isn't valid — check it and try again"], "INVITE_ALREADY_BOUND": ["你已经绑定过其他邀请码", "You've already linked another invite code"], "INVITE_NOT_ELIGIBLE": ["仅新注册且尚未收获花朵的玩家可绑定邀请码", "Only new players who haven't harvested any flowers yet can bind an invite code"], "BREEDING_SLOT_LOCKED": ["该培育舱尚未解锁", "This breeding chamber is locked"], "BREEDING_SLOT_BUSY": ["该培育舱正在使用中，请切换空闲培育舱", "This breeding chamber is in use. Pick an open one"], "BREEDING_SLOTS_FULL": ["所有已解锁培育舱都在使用中，请先领取或解锁更多培育舱", "All unlocked chambers are busy — claim a result or unlock more chambers"], "BREEDING_SLOTS_MAX": ["已拥有全部 3 个培育舱", "You already own all 3 breeding chambers"], "NOT_FIRST_DISCOVERER": ["只有首发现者可以公布配方", "Only the first to discover it can publish the recipe"], "INSUFFICIENT_STARDUST": ["星辰不足", "Not enough stardust"], "PLOT_OCCUPIED": ["这块地正在生长中", "Something is already growing here"], "FLOWER_POT_REQUIRED": ["非钻石花卉需要搭配花盆播种，请先选择花盆", "Non-diamond flowers need a flower pot to plant. Please select a pot first"], "INVALID_FLOWER_POT": ["花盆不存在或已下架", "Flower pot does not exist or is unavailable"], "FLOWER_POT_NOT_OWNED": ["背包中没有可用的该花盆，请先购买", "No available pot of this style in backpack. Please buy one first"], "PLOT_ALREADY_HAS_POT": ["该地块已摆放花盆，请先收回后再摆放新花盆", "This plot already has a flower pot. Return it before placing another"], "PLOT_HAS_NO_POT": ["该地块上没有可收回的花盆", "There is no flower pot to return on this plot"], "DIAMOND_POT_CONFLICT": ["钻石级花株无需花盆，请先收回该地块上的花盆再播种", "Diamond flowers do not use pots. Return the pot on this plot before planting"], "DIAMOND_GREENHOUSE_ONLY": ["钻石级种子只能在温室花房种植", "Diamond-tier seeds can only be planted in the greenhouse"], "NOT_READY": ["花朵还没成熟", "This flower isn't ready yet"], "NOTHING_TO_HARVEST": ["这块地没有可收获的花朵", "Nothing ready to harvest here"], "INVALID_FLOWER_KEY": ["花种不存在", "Flower variety not found"], "NOT_FRIENDS": ["你们还不是好友", "You're not friends yet"], "CANNOT_VISIT_SELF": ["不能访问自己的花园", "You can't visit your own garden"], "FRIEND_SELF": ["不能添加自己为好友，把好友码发给朋友吧", "You can't add yourself. Share your code with friends!"], "ALREADY_FRIENDS": ["你们已经是花友了，可直接互动", "You are already friends"], "INVALID_FRIEND_CODE": ["请输入正确的好友码", "Enter a valid friend code"], "FRIEND_REQUEST_EXISTS": ["你们之间已有待处理的好友请求，请到花友页查看", "There is already a pending friend request between you"], "FRIEND_REQUEST_NOT_FOUND": ["好友请求不存在", "Couldn't find that friend request"], "FRIEND_REQUEST_ALREADY_HANDLED": ["这条好友请求已经处理过了", "This friend request was already handled"], "FRIEND_REQUEST_FORBIDDEN": ["无法处理这条好友请求", "Unable to process this friend request"], "FRIEND_NOT_FOUND": ["好友不存在或已删除", "Friend not found"], "WATER_COOLDOWN": ["今天已经浇过水了", "You've already watered this today"], "LIKE_COOLDOWN": ["今天已经点过赞了", "You've already liked this today"], "DECORATION_NOT_OWNED": ["还没有拥有这个装饰", "You don't own this decor yet"], "DECORATION_NOT_FOUND": ["装饰不存在", "Decor not found"], "DECORATION_NOT_PLACED": ["该展示位没有装饰", "No decor in this slot"], "INVALID_DECORATION_SLOT": ["展示位无效", "That display slot isn't available"], "INVALID_MESSAGE": ["请输入留言内容", "Enter a message"], "MESSAGE_NOT_FOUND": ["留言不存在", "Couldn't find that message"], "ACHIEVEMENT_ALREADY_CLAIMED": ["奖励已领取", "Reward already claimed"], "ACHIEVEMENT_NOT_UNLOCKED": ["成就尚未达成", "Achievement not earned yet"], "QUEST_ALREADY_CLAIMED": ["任务奖励已领取", "Task reward already claimed"], "QUEST_NOT_COMPLETED": ["任务尚未完成", "Task isn't complete yet"], "QUEST_LOCKED": ["任务尚未解锁", "Task isn't unlocked yet"], "DAILY_TASK_NOT_FOUND": ["每日任务不存在", "Couldn't find that daily task"], "DAILY_TASK_ALREADY_CLAIMED": ["该任务奖励已领取", "Task reward already claimed"], "DAILY_TASK_NOT_COMPLETED": ["任务尚未完成", "Task isn't complete yet"], "DAILY_TASK_ALREADY_COMPLETED": ["已完成的任务不能刷新", "Completed tasks can't be refreshed"], "DAILY_REFRESH_USED": ["今日刷新次数已用完", "No refreshes left today"], "NO_REFRESH_CANDIDATE": ["暂时没有可替换的任务", "No tasks to swap right now"], "DAILY_CHEST_NOT_FOUND": ["宝箱不存在", "Couldn't find that chest"], "DAILY_CHEST_ALREADY_CLAIMED": ["宝箱奖励已领取", "You already claimed this chest's reward"], "DAILY_CHEST_NOT_REACHED": ["活跃度还不够", "Not enough activity yet"], "NOTHING_TO_CLAIM": ["暂无可领取的奖励", "No rewards to claim right now"], "SIDE_QUEST_NOT_FOUND": ["支线任务不存在", "Couldn't find that side quest"], "SIDE_QUEST_ALREADY_CLAIMED": ["支线奖励已领取", "Side quest reward already claimed"], "SIDE_QUEST_NOT_COMPLETED": ["支线任务尚未完成", "This side quest isn't complete yet"], "RIDDLE_NOT_FOUND": ["今日还没有猜谜题目", "No riddle yet today"], "INVALID_ANSWER": ["请选择一个答案", "Choose an answer"], "RIDDLE_ALREADY_ANSWERED": ["今日猜谜已作答", "You already answered today's riddle"], "SIGNATURE_TOO_LONG": ["个性签名最多 40 个字", "Bio can be up to 40 characters"], "FRIEND_GOAL_NOT_FOUND": ["好友周目标不存在", "Couldn't find this weekly goal"], "FRIEND_GOAL_ALREADY_CLAIMED": ["该周目标奖励已领取", "Weekly goal reward already claimed"], "FRIEND_GOAL_NOT_COMPLETED": ["周目标尚未完成", "Weekly goal isn't complete yet"], "SHOWCASE_TOO_MANY": ["橱窗最多展示 6 件藏品", "Showcase holds up to 6 collectibles"], "INVALID_SHOWCASE_SLOT": ["展示位无效", "That display slot isn't available"], "INVALID_SHOWCASE_KIND": ["展示类型无效", "Choose a valid display type"], "INVALID_SHOWCASE_ITEM": ["请选择要展示的藏品", "Choose a collectible to display"], "SHOWCASE_FLOWER_NOT_DISCOVERED": ["还没有发现这种花，无法展示", "Discover this flower first to display it"], "SHOWCASE_ACHIEVEMENT_NOT_UNLOCKED": ["尚未解锁该成就", "You haven't unlocked this achievement yet"], "INVALID_FEED_KEY": ["花讯内容无效", "Enter valid post content"], "SEED_GIFT_NOT_FOUND": ["种子赠礼不存在或已失效", "Couldn't find that seed gift, or it may have expired"], "PLAYER_NOT_FOUND": ["找不到这位花匠", "Couldn't find that gardener"], "EVENT_NOT_ACTIVE": ["活动不在进行中", "This event isn't active"], "EVENT_REWARD_ALREADY_CLAIMED": ["活动奖励已领取", "Event reward already claimed"], "EVENT_MILESTONE_NOT_REACHED": ["里程碑尚未达成", "Milestone not reached yet"], "TUTORIAL_ALREADY_COMPLETED": ["新手引导已完成", "Tutorial already completed"], "TUTORIAL_STEP_LOCKED": ["请按顺序完成引导步骤", "Complete the tutorial steps in order"], "TUTORIAL_STEP_ALREADY_COMPLETED": ["该引导步骤已完成", "Tutorial step already completed"], "ORDER_NOT_FOUND": ["订单不存在", "Order not found"], "ORDER_EXPIRED": ["订单已过期", "Order expired"], "ORDER_NOT_COMPLETED": ["订单条件尚未满足", "Order requirements not met"], "ORDER_ALREADY_COMPLETED": ["订单已完成", "Order already completed"], "FERTILIZER_NOT_OWNED": ["没有该肥料", "You don't have this fertilizer"], "FERTILIZER_NOT_APPLICABLE": ["当前地块无法施肥", "You can't fertilize this plot right now"], "ALREADY_WATERED": ["水分已充足", "Already watered"], "NUTRIENTS_FULL": ["养分已充足", "Nutrients are already topped up"], "NO_PEST": ["当前没有虫害", "No pests right now"], "NOTHING_TO_WATER": ["没有可浇水的花", "Nothing to water here"], "NOTHING_TO_FERTILIZE": ["没有可施肥的花", "Nothing to fertilize here"], "NOTHING_TO_CLEAR_PEST": ["没有可除虫的花", "No pests to remove here"], "PLANT_DEAD": ["这株花正在口渴小憩，浇水后即可恢复生长", "This flower is resting from thirst — water it to resume full growth"], "ITEM_NOT_OWNED": ["没有该道具", "You don't have this item"], "SHOP_ITEM_NOT_FOUND": ["商品不存在", "Couldn't find that item"], "CANNOT_BUY_OWN_LISTING": ["不能购买自己的挂单", "You can't buy your own listing"], "CANNOT_BID_OWN_AUCTION": ["不能给自己的拍卖出价", "You can't bid on your own auction"], "LISTING_NOT_FOUND": ["挂单不存在或已下架", "Listing not found or no longer available"], "LISTING_NOT_ACTIVE": ["挂单已售出或已结束", "This listing has already sold or ended"], "LISTING_NOT_YOURS": ["只能撤回自己的挂单", "You can only cancel your own listings"], "LISTING_LIMIT_REACHED": ["挂单数量已达上限", "Listing limit reached"], "AUCTION_NOT_FOUND": ["拍卖不存在或已结束", "Auction not found or already ended"], "AUCTION_NOT_ACTIVE": ["拍卖已结束", "Auction ended"], "AUCTION_NOT_YOURS": ["只能撤回自己的拍卖", "You can only cancel your own auctions"], "AUCTION_HAS_BIDS": ["已有花匠出价，无法撤回拍卖", "A gardener has already bid — you can't cancel this auction"], "INVALID_BID": ["出价无效，请提高出价金额", "Enter a higher bid"], "INVALID_PRICE": ["价格无效，请检查后重试", "Enter a valid price"], "INVALID_AUCTION_PRICE": ["价格无效，请检查后重试", "Enter a valid price"], "LEGENDARY_USE_AUCTION": ["顶级花只能通过拍卖出售", "Legendary flowers can only be sold at auction"], "LEGENDARY_NOT_SELLABLE": ["顶级花不能直接出售给花店", "You can't sell Legendary flowers directly to the flower shop"], "LEGENDARY_NOT_DECOMPOSABLE": ["顶级花无法分解", "Legendary flowers can't be broken down"], "LEGENDARY_GIFT_DAILY_LIMIT": ["今日赠送顶级花数量已达上限", "You've reached today's limit for gifting Legendary flowers"], "FLOWER_NOT_FOUND": ["花朵不存在或数量不足", "Couldn't find enough of that flower"], "INVALID_FLOWER_GENOME": ["这朵花的花种信息异常，暂时无法播种", "There's an issue with this flower's seed data, so it can't be planted right now"], "DIAMOND_LINEAGE_BREED_ONLY": ["这种花只能通过杂交获得种子后再播种", "You can only get seeds for this flower by crossbreeding"], "INVALID_QUANTITY": ["数量无效", "Enter a valid quantity"], "INVALID_GIFT_QUANTITY": ["数量无效", "Enter a valid quantity"], "INVALID_FRIEND": ["请选择要赠送的好友", "Choose a friend to send a gift to"], "CANNOT_GIFT_SELF": ["不能给自己赠花", "You can't gift flowers to yourself"], "GIFT_NOT_FOUND": ["赠花记录不存在", "Gift record not found"], "GIFT_NOT_YOURS": ["这不是送给你的花", "This flower isn't a gift for you"], "GIFT_ALREADY_CLAIMED": ["已经领取过这束花", "You've already claimed this bouquet"], "GIFT_SEND_LIMIT_REACHED": ["今日赠花次数已达上限", "You've reached today's flower gift limit"], "GIFT_FRIEND_LIMIT_REACHED": ["今日给该好友赠花次数已达上限", "You've reached today's gift limit for this friend"], "GIFT_RECEIVE_LIMIT_REACHED": ["对方今日收花数量已达上限", "This friend can't receive any more flowers today"], "INVALID_CREDENTIALS": ["账号或密码错误", "Incorrect username or password"], "ACCOUNT_DISABLED": ["账号已被停用，请联系客服", "Your account has been disabled. Please contact support."], "USERNAME_TAKEN": ["该用户名已被占用，换一个试试", "That username is taken. Try another."], "USERNAME_INVALID": ["用户名需为 3–20 位字母、数字或下划线", "Username must be 3–20 letters, numbers, or underscores"], "EMAIL_INVALID": ["请输入正确的邮箱地址", "Enter a valid email address"], "EMAIL_ALREADY_REGISTERED": ["该邮箱已注册或已被其他账号使用", "That email is already in use"], "EMAIL_NOT_REGISTERED": ["该邮箱尚未注册账号", "No account is registered with this email"], "PASSWORD_INVALID": ["密码长度需为 8–64 位", "Password must be 8–64 characters long"], "CODE_INVALID": ["验证码不正确，请检查后重试", "That code isn't right — check it and try again"], "CODE_EXPIRED": ["验证码已过期，请重新获取", "That code has expired — request a new one"], "CODE_ATTEMPTS_EXCEEDED": ["验证码错误次数过多，请重新获取", "Too many wrong attempts — request a new code"], "CODE_SEND_TOO_FREQUENT": ["验证码发送太频繁，请稍后再试", "Too many code requests — try again a little later"], "CODE_SEND_LIMIT_REACHED": ["今日验证码发送次数已达上限", "You've reached today's verification code limit"], "ACCOUNT_ALREADY_BOUND": ["当前账号已绑定，无需重复绑定", "This account is already linked"], "MAIL_NOT_CONFIGURED": ["邮件服务暂未配置，请稍后再试", "Email service isn't available right now — try again later"], "MAIL_SEND_FAILED": ["验证码邮件发送失败，请稍后重试", "Couldn't send the verification email — try again later"], "BREEDING_NOT_READY": ["培育尚未完成，倒计时结束后即可领取", "Not available yet. Please check requirements"], "亲本花朵库存不足": ["亲本花朵库存不足：快捷培育消耗的是「已收获的花朵」，种子需要先播种并收获后才能使用", "Insufficient harvested blooms of the parent flower. Lab breeding consumes harvested blooms, not seeds; plant and harvest seeds first or breed the missing flower."], "ACCESSORY_NOT_OWNED": ["还没有拥有该饰品", "You do not own this accessory yet"], "ACHIEVEMENT_NOT_FOUND": ["成就不存在", "Achievement not found"], "ADMIN_UNAUTHORIZED": ["没有管理员权限", "Admin permission required"], "BID_TOO_LOW": ["出价太低，请提高出价金额", "Bid too low. Please enter a higher bid"], "BREEDING_JOB_NOT_FOUND": ["培育任务不存在或已结束", "Breeding job not found or ended"], "COLLECTIBLE_NOT_FOUND": ["收藏品不存在", "Collectible not found"], "COMMON_SELL_TO_SHOP": ["普通品质的花只能出售给花店，其他玩家只收高级及以上品级", "Common blooms can only be sold to the shop; players only buy Uncommon grade or higher"], "COMPANION_NOT_BOUND": ["尚未绑定共植伙伴", "No co-planting partner bound yet"], "COMPANION_NOT_READY": ["伙伴尚未准备好，请稍后再试", "Partner is not ready yet. Try again shortly"], "CONTEST_CLOSED": ["比赛已结束，无法继续操作", "Contest has ended"], "CONTEST_IP_DAILY_LIMIT": ["今日参赛次数已达上限，明天再来吧", "Daily contest entry limit reached. Come back tomorrow"], "CONTEST_NOT_AVAILABLE": ["比赛暂未开放", "Contest is not open yet"], "CONTEST_NOT_FOUND": ["比赛不存在", "Contest not found"], "CONTEST_UNDER_REVIEW": ["作品正在审核中，请稍后再试", "Your entry is under review. Try again later"], "CONTEST_VOTE_CLOSED": ["投票通道已关闭", "Voting is closed"], "DELUXE_MONTHLY_REQUIRED": ["该权益需要豪华月卡才能使用", "Requires Deluxe Monthly Pass"], "DISCOVERY_TASK_INVALID": ["该发现任务当前不可进行", "This discovery task is currently unavailable"], "DUPLICATE_SPECIMEN": ["同一朵花不能重复放入两个亲本槽位", "The same flower cannot be placed in both parent slots"], "EVENT_MILESTONE_NOT_FOUND": ["活动里程碑不存在", "The requested item or record was not found"], "EVENT_NOT_FOUND": ["活动不存在", "The requested item or record was not found"], "EXCHANGE_DAILY_CAP_EXCEEDED": ["今日兑换额度已用完，明天再来吧", "Daily exchange limit reached. Come back tomorrow"], "EXCHANGE_DIRECTION_NOT_ALLOWED": ["暂不支持该方向的兑换", "This exchange direction is not supported"], "FERTILIZER_NOT_FOUND": ["肥料不存在", "Fertilizer not found"], "FLOWER_LETTER_NOT_FOUND": ["花信不存在或已被撤回", "Flower letter not found or withdrawn"], "FLOWER_LETTER_UNDER_REVIEW": ["花信内容正在审核中，请稍后再试", "Letter content is under review"], "FLOWER_POT_ALREADY_UNLOCKED": ["该花盆样式已永久解锁，无需重复购买", "This pot style is permanently unlocked; no need to buy again"], "GACHA_MARKS_INSUFFICIENT": ["星芒印记不足，抽卡或完成任务可获得印记", "Not enough Wish Marks. Obtain them from wishes or quests"], "GACHA_MILESTONE_LOCKED": ["祈愿里程碑尚未达成", "Wish milestone not reached yet"], "GACHA_STARDUST_INSUFFICIENT": ["星辰不足，可通过任务、签到或图鉴奖励获取星辰", "Not enough Stardust. Earn more from quests, check-in, or codex rewards"], "GACHA_TICKET_INSUFFICIENT": ["星芒券不足，可通过商店或活动获取", "Not enough Starlight Tickets. Get them from the shop or events"], "INSUFFICIENT_BALANCE": ["账户余额不足", "Insufficient account balance"], "INVALID_BREEDING_ITEM": ["该培育道具无效或当前不可用", "This breeding item is invalid or unavailable"], "INVALID_CODEX_MILESTONE": ["图鉴里程碑档位无效", "Invalid codex milestone tier"], "INVALID_COMPANION_TASK": ["伙伴任务无效", "Invalid partner task"], "INVALID_CURRENCY": ["不支持的货币类型", "Unsupported currency"], "INVALID_CURSOR": ["分页参数已失效，请刷新后重试", "Page cursor expired. Refresh and try again"], "INVALID_DATE_RANGE": ["日期范围无效", "Invalid date range"], "INVALID_DECORATION_ZONE": ["该区域不能摆放此装饰", "This decoration cannot be placed in that area"], "INVALID_EXCHANGE_AMOUNT": ["兑换数量无效，请重新输入", "Invalid exchange amount. Please re-enter"], "INVALID_FLOWER": ["花朵数据无效", "Invalid flower data"], "INVALID_GRADE": ["花品级无效", "Invalid flower grade"], "INVALID_GRANT": ["发放内容无效", "Invalid reward content"], "INVALID_ITEM_PRICE": ["道具价格无效", "Invalid item price"], "INVALID_LEVEL": ["等级无效", "Invalid level"], "INVALID_PARENT_INPUT": ["请完整选择两位亲本花朵", "Please select both parent flowers"], "INVALID_PLANT_INPUT": ["播种参数无效，请重新选择种子", "Invalid planting parameters. Please select a seed again"], "INVALID_PUSH_TOKEN": ["推送令牌无效", "Invalid push token"], "INVALID_REFRESH_TOKEN": ["登录凭证已失效，请重新登录", "Login token expired. Please log in again"], "INVALID_SHOP_TYPE": ["商店分类无效", "Invalid shop category"], "INVALID_TOKEN": ["登录状态已过期，请重新登录", "Session expired. Please log in again"], "JOB_ALREADY_CLAIMED": ["奖励已领取，请勿重复领取", "Reward already claimed"], "JOB_NOT_RUNNING": ["任务尚未在进行中", "Task is not running"], "LETTER_ALREADY_CLAIMED": ["该花信礼物已领取过了", "You already claimed this letter gift"], "LETTER_CLAIM_DAILY_LIMIT": ["今日领取花信礼物次数已达上限，明天再来吧", "Daily letter gift claim limit reached"], "LETTER_CODE_COLLISION": ["花信号生成冲突，请重试", "Letter code collision. Please try again"], "LETTER_DAILY_LIMIT": ["今日寄出花信数量已达上限，明天再来吧", "Daily flower letter send limit reached"], "LETTER_EMPTY": ["花信内容不能为空，请先写下寄语", "Letter message cannot be empty"], "LETTER_EXPIRED": ["该花信已过期，无法领取", "Unable to complete this action right now"], "LETTER_IP_CLAIM_LIMIT": ["当前网络今日领取次数已达上限", "Claim limit reached for this network today"], "LETTER_ITEMS_REQUIRED": ["回赠花信需要随信附上花材", "Replying to a flower letter requires attached flowers"], "LETTER_MESSAGE_UNSAFE": ["寄语包含不适宜的内容，请修改后再发送", "Message contains inappropriate content. Please edit and resend"], "LETTER_ONLY_CLAIMER_CAN_REPLY": ["只有收下这份花信的人可以回信", "Only the recipient can reply to this letter"], "LETTER_OWN_CANNOT_CLAIM": ["不能领取自己寄出的花信", "You cannot claim a letter you sent yourself"], "LETTER_QUANTITY_RANGE": ["每样花材数量需在允许范围内", "Each flower quantity must be within the allowed range"], "LETTER_TOO_MANY_KINDS": ["随信花材种类太多了，请减少一些", "Too many flower types attached. Please remove some"], "MASTERY_BAD_DIMENSION": ["大师维度参数无效", "Invalid mastery dimension"], "MASTERY_BAD_LEVEL": ["大师等级无效", "Invalid mastery level"], "MASTERY_NOT_READY": ["大师考核尚未开启", "Mastery trial is not open yet"], "MISSING_TOKEN": ["请先登录后再操作", "Please log in first"], "NOTHING_TO_CLEAR": ["当前没有需要清理的对象", "Nothing to clear right now"], "NOTIFICATION_NOT_FOUND": ["通知不存在或已删除", "Notification not found or deleted"], "NO_CHANGES": ["内容没有变化，无需重复提交", "No changes to submit"], "ORDER_NOT_ACTIVE": ["该订单已不在进行中", "Order is no longer active"], "PLAYER_FORBIDDEN": ["没有权限对该玩家执行此操作", "You do not have permission to do this to this player"], "PLOT_FULL": ["该地块已种满，请先收获或清理一块空地", "Plot is full. Harvest or clear a plot first"], "PLOT_LOCKED": ["该地块尚未解锁，达到等级要求后才能使用", "Plot is locked. Reach the required level to unlock it"], "PLOT_NOT_FOUND": ["地块不存在", "Plot not found"], "POT_REQUIRED": ["请先在地块摆放花盆后再播种", "Place a flower pot on the plot before planting"], "PROLOGUE_FIRST_BLOOM_REQUIRED": ["请先完成第一朵花的绽放再操作", "Bloom your first flower before doing this"], "PUSH_TOKEN_NOT_FOUND": ["推送令牌不存在", "Push token not found"], "QUESTION_NOT_IN_TODAY": ["该题目不在今日猜谜中", "That question is not in today's riddle"], "QUEST_NOT_FOUND": ["任务不存在", "Quest not found"], "REFRESH_TOKEN_ALREADY_USED": ["登录凭证已被刷新，请重新登录", "Login credentials were refreshed. Please log in again"], "RIDDLE_ALL_ANSWERED": ["今日猜谜已全部答完啦，明天再来吧", "You answered all of today's riddles. Come back tomorrow!"], "SEASON_ITEM_LOCKED": ["该赛季限定商品尚未到上架时间", "Seasonal item is not on sale yet"], "SEED_ALREADY_USED": ["该种子已被使用或已消耗", "Seed already used or consumed"], "SEED_BREED_ONLY": ["该花种仅能通过实验室培育获得，种子铺不直接出售", "This flower can only be bred in the lab; seeds are not sold in the shop"], "SEED_NOT_FOUND": ["种子不存在或已消耗", "Seed not found or already consumed"], "SEED_REQUIRED": ["请先选择要播种的种子", "Select a seed to plant first"], "SEED_SHOP_LOCKED": ["该种子尚未解锁购买条件，可先提升等级或先培育发现一次", "Seed purchase is locked. Raise your level or breed/discover it once first"], "SPECIMEN_ALREADY_USED": ["这株花已被用于培育，请重新选择亲本", "This specimen was already used. Please choose another parent"], "SPECIMEN_MISMATCH": ["亲本与所选花株不匹配，请重新选择", "Parent does not match the selected specimen. Please reselect"], "SPECIMEN_NOT_FOUND": ["所选花株不存在或已被消耗", "Selected specimen no longer exists or was consumed"], "TASK_NOT_COMPLETE": ["任务尚未完成，达成目标后即可领取", "Task not completed yet. Finish the goal to claim"], "THIRD_PARENT_DEPRECATED": ["当前培育已不支持第三亲本，请只选择两位亲本", "Third parent is no longer supported. Use only two parents"], "TOO_MANY_ITEMS": ["一次放入的道具数量过多，请减少后再试", "Too many items selected. Reduce the amount and try again"], "TUTORIAL_SKIPPED": ["新手引导已跳过", "Tutorial skipped"], "TUTORIAL_STEP_NOT_COMPLETED": ["请先完成当前引导步骤", "Complete the current tutorial step first"], "TUTORIAL_STEP_NOT_FOUND": ["引导步骤不存在", "Tutorial step not found"], "TWIN_NOT_READY": ["双生花尚未到绽放时机", "Twin blooms are not ready to bloom yet"], "UNSUPPORTED_CURRENCY": ["该商品不支持用此货币购买", "This item cannot be bought with that currency"], "UNSUPPORTED_SHOP_ITEM": ["该商品暂不支持直接购买", "This item cannot be purchased directly"], "USER_NOT_FOUND": ["玩家不存在", "Player not found"], "VASE_NOT_OWNED": ["尚未拥有该花器", "You do not own this vase"], "VOTE_REQUIRED_FOR_THANKS": ["投票后才能领取谢礼小花", "Vote first to claim the thank-you bloom"], "WALLET_NOT_FOUND": ["钱包数据异常，请重新登录后重试", "Wallet data error. Please log in again"], "WEEKLY_CHEST_ALREADY_CLAIMED": ["本周宝箱已领取过了", "Weekly chest already claimed"], "WEEKLY_CHEST_NOT_REACHED": ["周活跃度尚未达到开启宝箱的要求", "Weekly activity is not high enough to open this chest"]}, "zhAlias": {"亲本花朵库存不足": ["亲本花朵库存不足：快捷培育消耗的是「已收获的花朵」，种子需要先播种并收获后才能使用", "Insufficient harvested blooms of the parent flower. Lab breeding consumes harvested blooms, not seeds; plant and harvest seeds first or breed the missing flower."]}};

  const t = (s, vars) => BT.t(s, vars);
  const esc = (s) => BT.esc(s === undefined || s === null ? '' : s);
  const V = () => (typeof view !== 'undefined' && view) ? view : (window.view || null);
  const say = (msg, isErr) => {
    if (typeof window.toast === 'function') window.toast(msg, !!isErr);
    else if (BT.toast) BT.toast(msg, !!isErr);
  };

  BT.SOURCE_CATALOG = CAT;

  // 为无专属原画的赛季花映射相近原画，避免统一显示默认粉色 SVG 小花
  const _origAvatar = BT.avatar;
  const SPECIAL_ART = {
    crimson_lantern_camellia: './assets/flowers/crimson_lantern_camellia.png',
    froststar_tulip: './assets/flowers/froststar_tulip.png',
  };
  BT.avatar = function (key, opts) {
    opts = opts || {};
    if (SPECIAL_ART[key]) {
      const sz = opts.size || 44;
      return `<span class="bt-inline-avatar" style="width:${sz}px;height:${sz}px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0"><img src="${SPECIAL_ART[key]}" alt="" style="width:100%;height:100%;object-fit:contain" loading="lazy" /></span>`;
    }
    return _origAvatar(key, opts);
  };


  // ---------- 花种与动态商店文案本地化 ----------
  function flowerZh(key, fallback) {
    const m = CAT.flowers[key];
    if (m && m.name) return m.name;
    if (CAT.extraNames && CAT.extraNames[key]) return CAT.extraNames[key];
    return fallback || key;
  }
  BT.uxFlowerZh = flowerZh;

  function matchFlowerKeyByZh(name) {
    const clean = String(name || '').replace(/（赛季限定）/g, '').trim();
    for (const k of Object.keys(CAT.flowers)) {
      if (CAT.flowers[k].name === clean) return k;
    }
    for (const k of Object.keys(CAT.extraNames || {})) {
      if (CAT.extraNames[k] === clean) return k;
    }
    return null;
  }

  BT.uxFlowerName = function (key, fallback) {
    return t(flowerZh(key, fallback));
  };

  function englishNameForFlowerZh(zhName) {
    const key = matchFlowerKeyByZh(zhName);
    if (!key) return null;
    return BT.uxFlowerName(key);
  }

  BT.uxShopText = function (raw) {
    raw = String(raw || '');
    if (!BT.isEn() || !raw) return raw;
    const direct = t(raw);
    if (direct !== raw) return direct;
    const seasonal = raw.includes('（赛季限定）');
    const stem = raw.replace(/（赛季限定）/g, '');
    if (stem.endsWith('种子')) {
      const fn = englishNameForFlowerZh(stem.slice(0, -2));
      if (fn) return fn + ' Seed' + (seasonal ? ' (Seasonal)' : '');
    }
    if (stem.endsWith('花朵')) {
      const fn = englishNameForFlowerZh(stem.slice(0, -2));
      if (fn) return fn + ' Bloom';
    }
    const dm = raw.match(/^可直接播种的(.+?)种子/);
    if (dm) {
      const fn = englishNameForFlowerZh(dm[1]);
      if (fn) return fn + ' seeds. Plant in your garden and harvest before breeding.';
    }
    const lm = raw.match(/^Lv(\d+)\s*解锁种子铺购买/);
    if (lm) return t('Lv{0} unlocks seed shop purchase, or breed/discover this flower first', [Number(lm[1])]);
    const sm = raw.match(/^赛季第\s*(\d+)\s*周（第\s*(\d+)\s*天）解锁购买/);
    if (sm) return t('Unlocks in season week {0} (day {1})', [Number(sm[1]), Number(sm[2])]);
    return t(raw);
  };

  BT.uxShopLockText = function (raw) {
    if (!raw) return '';
    if (!BT.isEn()) return String(raw);
    return BT.uxShopText(raw);
  };

  // ---------- 错误文案治理（与 iOS APIClient 同步） ----------
  const CLASS_VALIDATOR_RULES = [
    [/must contain no more than (\d+) elements/i, ['最多只能放入 {0} 个/份', 'You can select up to {0} items']],
    [/must contain at least (\d+) elements/i, ['至少需要放入 {0} 个/份', 'At least {0} items are required']],
    [/must be a positive number/i, ['请输入大于 0 的有效数字', 'Please enter a positive number']],
    [/must not be less than (\d+)/i, ['数值不能小于 {0}', 'Value cannot be less than {0}']],
    [/must not be greater than (\d+)/i, ['数值不能大于 {0}', 'Value cannot exceed {0}']],
    [/must be an integer/i, ['请输入整数', 'Please enter a whole number']],
    [/should not be empty|should not be null|is required/i, ['必填项不能为空', 'Required field cannot be empty']],
    [/must be a string/i, ['内容格式不正确', 'Invalid text format']],
    [/must be an array/i, ['所选内容格式不正确', 'Invalid selection format']],
    [/property .* should not exist/i, ['包含暂不支持的内容', 'Unsupported parameter included']],
  ];
  const HTTP_ZH = {
    'Bad Request': '输入或选择的内容不符合要求，请检查后重试',
    'Not Found': '请求的内容不存在或已下架',
    'Forbidden': '没有权限执行此操作',
    'Forbidden resource': '没有权限执行此操作',
    'Unauthorized': '登录已失效，请重新登录',
    'Conflict': '内容状态已变化，请刷新后重试',
    'Too Many Requests': '操作太频繁，请稍后再试',
    'Internal Server Error': '服务器繁忙，请稍后再试',
    'Service Unavailable': '服务器繁忙，请稍后再试',
  };
  function hasChinese(s) { return /[\u4e00-\u9fff]/.test(s); }

  BT.friendlyError = function (input, codeHint, statusHint) {
    const isObj = input && typeof input === 'object';
    let raw = isObj ? String(input.message || '') : String(input || '');
    let code = (isObj && input.code) ? String(input.code) : String(codeHint || '');
    const status = (isObj && input.status) || statusHint || 0;
    const rawMsg = (isObj && input.rawMessage) ? String(input.rawMessage) : raw;
    const en = BT.isEn();
    const pick = (pair) => (en ? (pair[1] || pair[0]) : pair[0]);

    if (!code && ERRS.codes[rawMsg.trim()]) code = rawMsg.trim();
    if (!code && ERRS.codes[raw.trim()]) code = raw.trim();
    if (code && ERRS.codes[code]) return pick(ERRS.codes[code]);

    // 字符串内嵌错误码
    const tokens = (raw + ' ' + rawMsg).match(/\b[A-Z][A-Z0-9_]{3,}\b/g) || [];
    for (const tk of tokens) {
      if (ERRS.codes[tk]) return pick(ERRS.codes[tk]);
    }
    if (raw.includes('亲本花朵库存不足') || rawMsg.includes('亲本花朵库存不足')) {
      return pick(ERRS.zhAlias['亲本花朵库存不足'] || ERRS.codes['BREEDING_BLOOMS_SHORT'] || ['亲本花朵库存不足', 'Insufficient harvested blooms for the parent flower']);
    }
    if (raw.includes('该花种仅能通过实验室培育获得') || raw.includes('无法在种子铺直接购买')) {
      return en ? 'This flower can only be bred in the lab; its seeds are not sold in the shop' : raw;
    }

    if (status === 401) return t('登录已失效，请重新登录');
    if (status === 403) return t('没有权限执行此操作');
    if (status === 404) return t('请求的内容不存在或已下架');
    if (status === 429) return t('操作太频繁，请稍后再试');
    if (status >= 500) return t('服务器繁忙，请稍后再试');

    for (const hk of Object.keys(HTTP_ZH)) {
      if (raw.trim() === hk) return t(HTTP_ZH[hk]);
    }
    if (/Failed to fetch|NetworkError|Network request failed|Load failed|ECONNREFUSED|ENOTFOUND/i.test(raw)) {
      return t('网络连接异常，请检查网络后重试');
    }
    if (/timeout|timed out/i.test(raw) && !hasChinese(raw)) {
      return t('网络请求超时，请稍后重试');
    }
    // class-validator 英文参数校验句
    if (!hasChinese(raw)) {
      for (const [re, pair] of CLASS_VALIDATOR_RULES) {
        const m = raw.match(re);
        if (m) return en ? (pair[1].includes('{0}') ? pair[1].replace('{0}', m[1]) : pair[1]) : (pair[0].includes('{0}') ? pair[0].replace('{0}', m[1]) : pair[0]);
      }
    }

    if (!en) {
      // 中文模式：绝不展示纯代码或纯英文句子
      if (!raw.trim()) return t('操作未能完成，请稍后重试');
      if (/^[A-Z][A-Z0-9_]{2,}$/.test(raw.trim())) return t('操作未能完成，请检查材料、等级或库存条件是否满足');
      if (!hasChinese(raw)) return t('输入或选择的内容不符合要求，请检查后重试');
      return raw;
    }
    // 英文模式
    if (!raw.trim()) return 'Action could not be completed. Please try again later.';
    const tr = t(raw);
    if (tr !== raw) return tr;
    if (/^[A-Z][A-Z0-9_]{2,}$/.test(raw.trim())) return 'Action could not be completed. Please check materials, level, and requirements.';
    if (hasChinese(raw)) {
      if (/不足|余额/.test(raw)) return 'Insufficient resources. Please check your inventory or currency balance.';
      if (/解锁|等级/.test(raw)) return 'This feature or item is still locked. Please check level requirements.';
      return 'The action could not be completed right now. Please try again later.';
    }
    return raw;
  };

  // ---------- 全局 Toast 增强（模态框之上可见、可点击/滑动关闭、自动消隐） ----------
  let toastSwipeBound = false;
  function hideGlobalToast(el) {
    const timer = window.toastTimer || (typeof toastTimer !== 'undefined' ? toastTimer : null);
    if (timer) clearTimeout(timer);
    el.classList.add('hidden');
    el.style.transition = '';
    el.style.transform = '';
    el.style.opacity = '';
  }
  function bindGlobalToastSwipe(el) {
    if (toastSwipeBound) return;
    toastSwipeBound = true;
    let sx = 0, sy = 0, dx = 0, dy = 0, active = false;
    const start = (x, y) => {
      sx = x; sy = y; dx = 0; dy = 0; active = true;
      const timer = window.toastTimer || (typeof toastTimer !== 'undefined' ? toastTimer : null);
      if (timer) clearTimeout(timer);
      delete el.dataset.dragged;
      el.style.transition = 'none';
      el.style.willChange = 'transform';
      el.style.touchAction = 'none';
    };
    const move = (x, y) => {
      if (!active) return;
      dx = x - sx; dy = y - sy;
      if (Math.abs(dx) + Math.abs(dy) > 4) {
        el.dataset.dragged = '1';
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      }
    };
    const end = () => {
      if (!active) return;
      active = false;
      el.style.transition = 'transform .18s ease-out, opacity .18s ease-out';
      if (Math.abs(dx) > 36 || Math.abs(dy) > 28) {
        // 顺着手势方向甩出屏幕，而不是原地消失
        const horizontal = Math.abs(dx) >= Math.abs(dy);
        const exitX = horizontal ? (dx >= 0 ? 460 : -460) : dx;
        const exitY = horizontal ? dy : (dy >= 0 ? 460 : -460);
        const prevTimer = window.toastTimer || (typeof toastTimer !== 'undefined' ? toastTimer : null);
        if (prevTimer) clearTimeout(prevTimer);
        el.style.transform = `translate(${exitX}px, ${exitY}px)`;
        el.style.opacity = '0';
        const timer = setTimeout(() => {
          el.classList.add('hidden');
          el.style.transition = '';
          el.style.transform = '';
          el.style.opacity = '';
        }, 200);
        window.toastTimer = timer;
        try { toastTimer = timer; } catch (e) {}
      } else {
        el.style.transform = '';
        el.style.opacity = '';
        const timer = setTimeout(() => { el.classList.add('hidden'); }, 1200);
        window.toastTimer = timer;
        try { toastTimer = timer; } catch (e) {}
      }
      dx = 0; dy = 0;
      setTimeout(() => { delete el.dataset.dragged; }, 350);
    };
    // 触摸滑动划走（拖动时阻止页面滚动，避免手指与卡片坐标互相拉扯抖动）
    el.addEventListener('touchstart', (e) => { const p = e.touches[0]; if (p) start(p.clientX, p.clientY); }, { passive: true });
    el.addEventListener('touchmove', (e) => {
      if (active) e.preventDefault();
      const p = e.touches[0];
      if (p) move(p.clientX, p.clientY);
    }, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    // 鼠标按住拖动也可划走
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      start(e.clientX, e.clientY);
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
    });
    el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') move(e.clientX, e.clientY); });
    el.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') end(); });
    el.addEventListener('pointercancel', (e) => { if (e.pointerType === 'mouse') end(); });
  }
  window.toast = function (message, isError) {
    const el = document.getElementById('toast');
    if (!el) return;
    const text = isError && window.BT ? BT.friendlyError(String(message || '')) : String(message || '');
    el.textContent = text;
    el.className = `toast${isError ? ' error' : ''}`;
    delete el.dataset.dragged;
    el.style.pointerEvents = 'auto';
    el.style.cursor = 'pointer';
    el.style.touchAction = 'none';
    el.style.transition = '';
    el.style.transform = '';
    el.style.opacity = '';
    el.title = t('点击关闭提示');
    bindGlobalToastSwipe(el);
    if (typeof toastTimer !== 'undefined' && toastTimer) clearTimeout(toastTimer);
    if (window.toastTimer) clearTimeout(window.toastTimer);
    const ms = isError ? 4400 : 2800;
    const timer = setTimeout(() => { el.classList.add('hidden'); }, ms);
    window.toastTimer = timer;
    try { toastTimer = timer; } catch (e) {}
    el.onclick = () => {
      if (el.dataset.dragged === '1') return;
      hideGlobalToast(el);
    };
  };
  BT.toast = window.toast;

  // 模态框打开时：禁止背景滚动，并标记给 CSS 把 toast 显示在弹层顶部
  function syncModalBodyState() {
    const root = document.getElementById('bt-modal-root');
    const hasModal = !!(root && root.querySelector('.bt-modal-backdrop'));
    document.body.classList.toggle('bt-modal-open', hasModal);
    document.body.style.overflow = hasModal ? 'hidden' : '';
  }
  const modalRootEl = document.getElementById('bt-modal-root');
  if (modalRootEl && window.MutationObserver) {
    new MutationObserver(syncModalBodyState).observe(modalRootEl, { childList: true, subtree: true });
  }

  // 网络与 URL 类错误本地化兜底（处理非 API Error）
  const origApiFetch = window.fetch;
  // 不拦截 fetch 本身，仅让 API 错误经过 api.js / BT.friendlyError

  // 注册 ID 池，避免在 DOM 属性里编码复杂数组
  let sgSeq = 0;
  const sgRegistry = new Map();
  function reg(obj) {
    const id = String(++sgSeq);
    if (sgRegistry.size > 800) sgRegistry.clear();
    sgRegistry.set(id, obj);
    return id;
  }
  BT._sgRegTarget = reg;


  // ==========================================================================
  // 获取途径数据与预检引擎
  // ==========================================================================
  const EN_EXTRA_NAMES = {}; // 后备英文花名通过 l10n-full 提供

  function guideBreeding() {
    if (BT._sgFresh && BT._sgFresh.b) return BT._sgFresh.b;
    return (V() && V().breeding) || {};
  }
  function guideShop() {
    if (BT._sgFresh && BT._sgFresh.s) return BT._sgFresh.s;
    return (V() && V().shop) || {};
  }

  BT.refreshGuideData = async function (force) {
    const now = Date.now();
    if (!force && BT._sgFresh && now - BT._sgFresh.ts < 8000) return;
    try {
      const [b, s] = await Promise.all([
        BT.api('GET', '/breeding').catch(() => null),
        BT.api('GET', '/economy/shop').catch(() => null),
      ]);
      BT._sgFresh = { b: b || guideBreeding(), s: s || guideShop(), ts: Date.now() };
      if (BT.modal && BT.modal.type === 'sourceGuide') BT.renderModals();
    } catch (e) { /* 静态目录兜底仍可展示 */ }
  };

  function bloomQty(b, key) {
    return (b.blooms || []).filter((x) => x.flowerKey === key).reduce((sum, x) => sum + Number(x.quantity || 0), 0);
  }
  function seedQty(b, key) {
    return (b.seeds || []).filter((x) => x.speciesKey === key && !x.consumedAt).length;
  }
  function ownedOfItem(b, key, s) {
    const norm = String(key || '');
    const inB = (b.breedingItems || []).find((i) => i.key === norm);
    if (inB) return Number(inB.owned || 0);
    const inE = (b.elements || []).find((e) => e.itemKey === norm || e.key === norm);
    if (inE) return Number(inE.owned || 0);
    const inS = (s.items || []).find((i) => i.key === norm);
    if (inS) return Number(inS.owned || 0);
    return 0;
  }
  function itemNameOf(b, s, key) {
    const norm = String(key || '');
    const aff = CAT.affinityInfo[norm];
    if (aff) return t(aff.name);
    const inS = (s.items || []).find((i) => i.key === norm);
    if (inS && inS.name) return BT.uxShopText(inS.name);
    const inB = (b.breedingItems || []).find((i) => i.key === norm);
    if (inB && inB.name) return BT.uxShopText(inB.name);
    const inE = (b.elements || []).find((e) => e.itemKey === norm || e.key === norm);
    if (inE && inE.name) return t(inE.name);
    const zhMap = {
      element_metal: '金元素', element_water: '水元素', element_wood: '木元素', element_fire: '火元素', element_earth: '土元素',
      research_note: '研究笔记', ancient_page: '古籍残页', pollen_stabilizer: '花粉稳定剂', gene_catalyst: '基因催化剂',
      breeding_booster: '培育助推剂', seed_guard: '护种罩', starlight_stabilizer: '星辉稳定剂',
    };
    return t(zhMap[norm] || CAT.extraNames[norm] || norm);
  }
  BT.itemNameOf = itemNameOf;

  function normalizeItemKey(key) {
    const k = String(key || '');
    if (['metal', 'water', 'wood', 'fire', 'earth'].includes(k)) return 'element_' + k;
    return k;
  }

  function countMap(arr) {
    const m = {};
    (arr || []).forEach((k) => { m[k] = (m[k] || 0) + 1; });
    return m;
  }

  /**
   * 培育缺料预检：返回 [{ kind, key, name, need, owned, summary, target }]
   */
  BT.labShortages = function (opts) {
    const b = guideBreeding();
    const s = guideShop();
    const out = [];
    const bloomNeeds = {};
    if (opts.a && !opts.specimenA) bloomNeeds[opts.a] = (bloomNeeds[opts.a] || 0) + 1;
    if (opts.b && !opts.specimenB) bloomNeeds[opts.b] = (bloomNeeds[opts.b] || 0) + 1;
    Object.keys(bloomNeeds).sort().forEach((k) => {
      const need = bloomNeeds[k];
      const owned = bloomQty(b, k);
      if (owned < need) {
        const name = BT.uxFlowerName(k);
        out.push({
          kind: 'flower', key: k, name, need, owned,
          summary: t('{0}花朵（{1}/{2}）', [name, owned, need]),
          hint: t('培育还缺「{0}」的已收获花朵：需要 {1} 朵，当前仅有 {2} 朵。注意种子不能直接放进培育舱，需先播种收获或按下方途径获取花朵。', [name, need, owned]),
        });
      }
    });
    if (opts.affinity) {
      const owned = ownedOfItem(b, opts.affinity, s);
      if (owned < 1) {
        const name = itemNameOf(b, s, opts.affinity);
        out.push({
          kind: 'item', key: opts.affinity, name, need: 1, owned,
          summary: t('{0}（{1}/1）', [name, owned]),
          hint: t('该配方需要 1 份亲和剂「{0}」，当前库存为 0。可在下方直接用星辰购买，或去商店道具页补充。', [name]),
        });
      }
    }
    const itemNeeds = countMap((opts.items || []).filter((k) => k && !String(k).startsWith('affinity_')));
    Object.keys(itemNeeds).forEach((k) => {
      const need = itemNeeds[k];
      const owned = ownedOfItem(b, k, s);
      if (owned < need) {
        const name = itemNameOf(b, s, k);
        out.push({
          kind: 'item', key: k, name, need, owned,
          summary: t('{0}（{1}/{2}）', [name, owned, need]),
          hint: t('你已勾选的培育道具「{0}」库存不足：需要 {1} 份，当前有 {2} 份，可点击下方购买补充或取消勾选。', [name, need, owned]),
        });
      }
    });
    const elemInfo = b.elements || [];
    if (elemInfo.length && opts.elementsMap) {
      Object.keys(opts.elementsMap).sort().forEach((ek) => {
        const need = Number(opts.elementsMap[ek] || 0);
        if (need <= 0) return;
        const info = elemInfo.find((e) => e.key === ek);
        const owned = info ? Number(info.owned || 0) : 0;
        if (owned < need) {
          const ikey = (info && info.itemKey) || ('element_' + ek);
          const name = t((info && info.name) || itemNameOf(b, s, ikey));
          out.push({
            kind: 'item', key: ikey, name, need, owned,
            summary: t('{0}（{1}/{2}）', [name, owned, need]),
            hint: t('该配方需要 {1} 份「{0}」，当前仅有 {2} 份。可点击下方直接用星辰购买。', [name, need, owned]),
          });
        }
      });
    }
    return out;
  };

  function siblingsFromShortages(shortages) {
    return shortages.map((x) => ({ kind: x.kind, key: x.key, name: x.name, missingHint: x.hint, siblings: [] }));
  }

  BT.openShortagesGuide = function (shortages, recipeLabel, extraMsg) {
    if (!shortages || !shortages.length) return;
    const sibs = siblingsFromShortages(shortages);
    const first = sibs[0];
    const summary = shortages.map((x) => x.summary).join('、');
    first.missingHint = recipeLabel
      ? t('放入「{0}」还缺少：{1}。{2}', [recipeLabel, summary, extraMsg || (first.missingHint || '')])
      : (extraMsg ? (extraMsg + '\n' + (first.missingHint || '')) : first.missingHint);
    first.siblings = sibs.map((x, i) => (i === 0 ? Object.assign({}, first, { siblings: sibs }) : x));
    // 让所有 sibling 都带完整 siblings 列表（浅拷贝列表本身避免自引用序列化问题）
    const cleanSibs = sibs.map((x) => Object.assign({}, x));
    sibs.forEach((x, idx) => {
      if (idx === 0) x = first;
      sibs[idx] = Object.assign({}, sibs[idx], { siblings: cleanSibs });
    });
    first.siblings = sibs;
    BT.openSourceGuide(first, { reset: true });
  };

  // ==========================================================================
  // 获取途径弹窗（支持下钻与返回）
  // ==========================================================================
  BT.openSourceGuide = function (target, opts) {
    opts = opts || {};
    if (!target || !target.key) return;
    if (opts.reset || !opts.push || !Array.isArray(BT._sgStack)) BT._sgStack = [target];
    else BT._sgStack.push(target);
    BT.openModal({ type: 'sourceGuide', sizeClass: 'sg-modal' });
    BT.refreshGuideData(false);
  };

  function sgGrowText(sec) {
    sec = Number(sec || 0);
    if (sec >= 3600) {
      const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
      return m > 0 ? t('{0}小时{1}分钟', [h, m]) : t('{0}小时', [h]);
    }
    if (sec >= 60) return t('{0}分钟', [Math.floor(sec / 60)]);
    return t('{0}秒', [sec]);
  }

  function sgCard(title, icon, badge, badgeCls, inner) {
    return `<div class="sg-card">
      <div class="sg-card-head">
        <span class="sg-card-title">${icon} ${esc(title)}</span>
        ${badge ? `<span class="sg-badge ${badgeCls || ''}">${esc(badge)}</span>` : ''}
      </div>
      ${inner}
    </div>`;
  }

  function sgFlowerCardLink(key, optAff) {
    const b = guideBreeding();
    const cnt = bloomQty(b, key);
    const name = BT.uxFlowerName(key);
    return `<button type="button" class="sg-parent-card" data-ga="sg-open-flower" data-key="${esc(key)}">
      <span class="sg-parent-art">${BT.avatar(key, { size: 34 })}</span>
      <span class="sg-parent-info">
        <b>${esc(name)}</b>
        <small class="${cnt > 0 ? 'sg-ok' : 'sg-lack'}">${cnt > 0 ? t('库存 {0} 朵', [cnt]) : t('库存 0 · 点击来源')}</small>
      </span>
    </button>`;
  }

  function sgSiblingsBar(target) {
    const sibs = target.siblings || [];
    if (sibs.length <= 1) return '';
    return `<div class="sg-sibs">
      <div class="sg-sibs-label">${t('本次还缺少以下材料，点击切换查看：')}</div>
      <div class="sg-sibs-row">
        ${sibs.map((sib, i) => {
          const active = sib.kind === target.kind && sib.key === target.key;
          const id = reg(Object.assign({}, sib, { siblings: sibs }));
          return `<button type="button" class="sg-sib-chip ${active ? 'active' : ''}" data-ga="sg-sibling" data-sgid="${id}">${active ? '● ' : ''}${esc(sib.name)}</button>`;
        }).join('')}
      </div>
    </div>`;
  }

  function breedOptionsFor(key, b) {
    const out = [];
    const seen = new Set();
    (b.recipes || []).forEach((r) => {
      if (r.offspringKey !== key) return;
      const a = r.parentAKey || (r.parentAName ? null : null);
      const pa = r.parentAKey, pb = r.parentBKey;
      if (!pa || !pb) return;
      const id = pa + '|' + pb + '|' + (r.affinityKey || '-');
      if (seen.has(id)) return;
      seen.add(id);
      out.push({ a: pa, b: pb, affinity: r.affinityKey || null, affinityName: r.affinityName || null, elements: r.elements || [], unlocked: true });
    });
    (CAT.recipes[key] || []).forEach((pair) => {
      const a = pair[0], c = pair[1];
      const exists = out.some((o) => (o.a === a && o.b === c) || (o.a === c && o.b === a));
      if (!exists) out.push({ a, b: c, affinity: null, affinityName: null, elements: [], unlocked: false });
    });
    return out;
  }

  function sgFlowerBody(target) {
    const key = target.key;
    const meta = CAT.flowers[key] || null;
    const b = guideBreeding();
    const s = guideShop();
    const sItems = s.items || [];
    const bOwn = bloomQty(b, key), sOwn = seedQty(b, key);
    const bloomItem = sItems.find((it) => it.itemType === 'BLOOM' && (it.flowerKey === key || it.key === 'bloom_' + key));
    const seedItem = sItems.find((it) => it.itemType === 'SEED' && (it.flowerKey === key || it.key === 'seed_' + key));
    const options = breedOptionsFor(key, b);
    const isDia = (meta && meta.diamondLineage) || key.startsWith('diamond_') || CAT.flowers[key] === undefined && (key.match(/diamond/));
    const hasBreed = options.length > 0 || !!isDia;
    let html = '';

    // 1. 当前库存
    html += sgCard(t('我当前拥有的库存'), '🧺', '', '', `<div class="sg-stock-row">
      <div class="sg-stock-art">${BT.avatar(key, { size: 58 })}</div>
      <div class="sg-stock-info">
        <div class="${bOwn > 0 ? 'sg-ok' : 'sg-lack'}" style="font-weight:800;font-size:14px">${t('已收获花朵：{0} 朵', [bOwn])}</div>
        <div style="font-weight:700;font-size:13px;color:var(--bt-text);margin-top:2px">${t('未种种子：{0} 粒', [sOwn])}</div>
        <div class="bt-muted" style="font-size:11.5px;line-height:1.5;margin-top:4px">${t('实验室「放入培育舱」消耗的是已收获的花朵，种子需要先播种并收获。')}</div>
      </div>
    </div>`);

    // 2. 商店直接买花
    if (bloomItem) {
      const priceStr = (bloomItem.currency === 'stardust' ? '✦ ' : '🪙 ') + esc(bloomItem.price || '0') + ' ' + (bloomItem.currency === 'stardust' ? t('星辰') : t('金币'));
      html += sgCard(t('途径一：商店直接买花朵'), '🛍️', t('最快捷'), 'sg-badge-gold', `
        <p class="sg-p">${t('商店「花朵」分类有售「{0}」，买回家即是可直接放进培育舱的收获花朵。', [BT.uxFlowerName(key)])}</p>
        <div class="sg-price">${priceStr}</div>
        <div class="sg-btn-stack">
          <button type="button" class="bt-btn bt-btn-primary sg-btn-lg" data-ga="sg-buy" data-key="${esc(bloomItem.key)}" data-label="${esc(BT.uxFlowerName(key))}">🛒 ${t('立即买 1 朵（价格 {0}）', [priceStr])}</button>
          <button type="button" class="bt-btn" data-ga="sg-go-shop" data-query="${esc(BT.uxFlowerName(key))}" data-type="BLOOM">${t('去商店查看（自动帮你搜索）')}</button>
        </div>`);
    }

    // 3. 实验室培育合成
    if (hasBreed) {
      let inner = '';
      if (isDia && !options.length) {
        inner += `<p class="sg-p">${t('这是一朵钻石链奇花：需要先在实验室「钻石花图鉴」中揭示配方，再按配方培育获得。')}</p>
          <button type="button" class="bt-btn bt-btn-primary sg-btn-lg" data-ga="sg-go-diamond">💎 ${t('去打开「钻石花图鉴」')}</button>`;
      }
      inner += options.slice(0, 3).map((opt) => {
        const elems = (opt.elements || []).map((e) => {
          const info = (b.elements || []).find((x) => x.key === e);
          const ikey = (info && info.itemKey) || ('element_' + e);
          const nm = (info && t(info.name)) || itemNameOf(b, guideShop(), ikey);
          return `<button type="button" class="sg-mini-chip" data-ga="sg-open-item" data-key="${esc(ikey)}" data-name="${esc(nm)}">${esc(nm)}</button>`;
        }).join('');
        const affNm = opt.affinity ? (opt.affinityName ? t(opt.affinityName) : itemNameOf(b, guideShop(), opt.affinity)) : '';
        return `<div class="sg-recipe-box">
          <div class="sg-muted-sm">${opt.unlocked ? t('可用配方（点击缺少的亲本查看它怎么获得）') : t('推荐亲本组合（点击亲本可逐层查看来源）')}</div>
          <div class="sg-parents-line">
            ${sgFlowerCardLink(opt.a)}
            <span class="sg-times">×</span>
            ${sgFlowerCardLink(opt.b)}
          </div>
          <div class="sg-recipe-meta">
            <span class="sg-out-label">${t('产物：{0}', [BT.uxFlowerName(key)])}</span>
            ${opt.affinity ? `<button type="button" class="sg-mini-chip sg-chip-gold" data-ga="sg-open-item" data-key="${esc(opt.affinity)}" data-name="${esc(affNm)}">${t('需亲和剂：{0} ›', [affNm])}</button>` : ''}
            ${elems}
          </div>
          <button type="button" class="bt-btn bt-btn-primary sg-btn-lg" data-ga="sg-go-lab" data-a="${esc(opt.a)}" data-b="${esc(opt.b)}" data-aff="${esc(opt.affinity || '')}" data-elements="${esc((opt.elements || []).join(','))}">🧬 ${t('去实验室培育（自动填好两位亲本）')}</button>
        </div>`;
      }).join('');
      html += sgCard(t('实验室培育合成'), '🧪', bloomItem ? t('可培育新品种') : t('主要途径'), 'sg-badge-jade', inner);
    }

    // 4. 种子铺情况
    if (seedItem) {
      const locked = seedItem.unlocked === false;
      const lvlReq = (meta && meta.seedRequiredLevel) || 4;
      const curLv = (V() && V().progression && V().progression.level && V().progression.level.level) || 1;
      let inner = '';
      if (locked) {
        const reason = BT.uxShopLockText(seedItem.lockReason || t('Lv{0} 解锁种子铺购买，或先培育/收获发现该花种', [lvlReq]));
        inner = `
          <p class="sg-warn-text"><b>${t('为什么商店里看到了却买不了？')}</b> ${esc(reason)}</p>
          <p class="sg-p">${t('你当前是 Lv{0}。想立刻拿到这朵花，推荐走上方「实验室培育」路线；培育收获一次后也会解锁种子购买资格。', [curLv])}</p>
          <div class="sg-btn-stack">
            <button type="button" class="bt-btn sg-btn-level" data-ga="sg-go-levels">📈 ${t('查看升级路线（快速升到 Lv{0}）', [lvlReq])} ›</button>
            <button type="button" class="bt-btn" data-ga="sg-go-shop" data-query="${esc(BT.uxFlowerName(key))}" data-type="SEED">🛍️ ${t('去商店查看这粒种子（含解锁条件）')}</button>
          </div>`;
      } else {
        inner = `
          <p class="sg-p">${t('种子铺可购买「{0}」种子（{1} {2}）。注意：买回家是种子，需去花园播种并收获后才能放进培育舱；生长约需 {3}。', [BT.uxFlowerName(key), esc(seedItem.price || '0'), seedItem.currency === 'stardust' ? t('星辰') : t('金币'), sgGrowText((meta && meta.growSeconds) || seedItem.growSeconds || 3600)])}</p>
          <button type="button" class="bt-btn bt-btn-primary sg-btn-lg" data-ga="sg-go-shop" data-query="${esc(BT.uxFlowerName(key))}" data-type="SEED">🛍️ ${t('去商店买种子（自动搜索定位）')}</button>`;
      }
      html += sgCard(locked ? t('种子铺买种子（当前未解锁）') : t('途径：商店买种子 → 花园播种'), '🌱', locked ? t('等级锁定') : t('种子在售'), locked ? 'sg-badge-gold' : 'sg-badge-jade', inner);
    } else if (sItems.length || (meta && !meta.seedSellable) || isDia) {
      let msg;
      if (isDia || (meta && meta.diamondLineage)) {
        msg = t('钻石链奇花不在种子铺上架种子，商店「花朵」也不出售成品。它需要通过「钻石花图鉴」揭示后培育，或去花市看看其他花匠的寄售。');
      } else if (meta && !meta.seedSellable) {
        msg = t('「{0}」属于特殊限定花种，种子铺不直接出售，只能通过实验室培育、活动奖励或花市寄售获得。在商店搜不到它是正常的！', [BT.uxFlowerName(key)]);
      } else {
        msg = t('「{0}」的种子未在当前货架返回，可能是商店数据未刷新；你可以先走上方「实验室培育」路线（不依赖种子铺等级），或下拉刷新后重试。', [BT.uxFlowerName(key)]);
      }
      html += sgCard(t('为什么商店找不到它的种子？'), '❓', '', '', `<p class="sg-p">${esc(msg)}</p>`);
    }

    // 5. 花市与好友互助
    html += sgCard(t('花市与好友互助'), '👥', '', '', `
      <p class="sg-p">${t('花市里有其他花匠寄售和拍卖的花朵与种子，杂交花、稀有花往往可以直接买到；也可以去好友页请好友赠送或发求赠种子码。')}</p>
      <div class="sg-btn-stack">
        <button type="button" class="bt-btn bt-btn-primary sg-btn-lg" data-ga="sg-go-market">🌹 ${t('去花市逛逛（鲜花集市）')}</button>
        <button type="button" class="bt-btn" data-ga="sg-go-social">💗 ${t('去好友页找好友帮忙')}</button>
      </div>`);

    return html;
  }

  function sgItemBody(target) {
    const b = guideBreeding();
    const s = guideShop();
    const key = normalizeItemKey(target.key);
    const sItem = (s.items || []).find((i) => i.key === key);
    const bItem = (b.breedingItems || []).find((i) => i.key === key) || (b.elements || []).find((e) => e.itemKey === key || e.key === target.key);
    const owned = bItem ? Number(bItem.owned || 0) : (sItem ? Number(sItem.owned || 0) : 0);
    let price = sItem && sItem.price != null ? String(sItem.price) : (bItem && bItem.price != null ? String(bItem.price) : '');
    let currency = (sItem && sItem.currency) || (bItem && bItem.currency) || 'stardust';
    if (!price && CAT.affinityInfo[key]) { price = String(CAT.affinityInfo[key].priceStardust); currency = 'stardust'; }
    if (!price && key.startsWith('element_')) { price = '6'; currency = 'stardust'; }
    const title = itemNameOf(b, s, key);

    let useText = t('培育辅助道具可在杂交时放入以提升成功率、缩短时间或提供保护。');
    if (key.startsWith('affinity_')) useText = t('亲和剂用于实验室第三槽，高星或钻石级配方必须搭配对应亲和剂才会结出目标花种；普通配方可不使用。');
    else if (key.startsWith('element_')) useText = t('五行元素放入实验室元素轨道可影响子代属性与配方结果，按配方要求的五行种类与数量放入即可。');
    else if (key === 'research_note') useText = t('研究笔记用于实验室「配方研究台」解锁新配方。');
    else if (key === 'ancient_page') useText = t('古籍残页用于实验室研究古代稀有配方。');

    let html = sgCard(t('材料用途与当前拥有'), '📦', '', '', `
      <div class="${owned > 0 ? 'sg-ok' : 'sg-lack'}" style="font-weight:800;font-size:15px;margin-bottom:6px">${t('当前拥有：{0} 份', [owned])}</div>
      <p class="sg-p">${esc(useText)}</p>`);

    const priceLabel = currency === 'stardust' ? t('星辰') : t('金币');
    let inner = '';
    if (price) {
      inner += `<div class="sg-price">${currency === 'stardust' ? '✦' : '🪙'} ${esc(price)} ${priceLabel}</div>
        <div class="sg-btn-stack">
          <button type="button" class="bt-btn bt-btn-primary sg-btn-lg" data-ga="sg-buy" data-key="${esc(key)}" data-label="${esc(title)}">🛒 ${t('立即买 1 份（{0} {1}）', [price, priceLabel])}</button>
          <button type="button" class="bt-btn" data-ga="sg-go-shop" data-query="${esc(title)}" data-type="FERTILIZER">${t('去商店道具分类挑选')}</button>
        </div>`;
    } else {
      inner += `<p class="sg-p">${t('商店暂时未上架该道具，可通过下方任务与活动途径获取。')}</p>
        <button type="button" class="bt-btn" data-ga="sg-go-shop" data-query="" data-type="FERTILIZER">${t('去商店道具分类看看')}</button>`;
    }
    const extra = key.startsWith('element_')
      ? t('补充提示：每日任务、主线任务与运营活动也会赠送五行元素礼盒。')
      : key.startsWith('affinity_')
        ? t('补充提示：除了商店购买，部分图鉴收集奖励与活动奖励也会赠送亲和剂。')
        : t('补充提示：每日任务、活跃度宝箱与活动奖励通常也能免费获得培育材料。');
    inner += `<p class="bt-muted" style="font-size:11.5px;line-height:1.55;margin:10px 0 0">${esc(extra)}</p>
      <button type="button" class="bt-btn sg-btn-level" data-ga="sg-go-tasks" style="margin-top:10px;width:100%">📋 ${t('去做任务/订单攒资源')} ›</button>`;
    html += sgCard(t('快速获得途径'), '🛒', price ? t('可商店购买') : '', 'sg-badge-jade', inner);
    return html;
  }

  BT.modals.sourceGuide = function () {
    const stack = BT._sgStack || [];
    const target = stack[stack.length - 1];
    if (!target) return BT.modalShell(t('获取途径'), `<div class="bt-empty">${t('暂无数据')}</div>`, '');
    const isFlower = target.kind === 'flower';
    const name = target.name || (isFlower ? BT.uxFlowerName(target.key) : itemNameOf(guideBreeding(), guideShop(), target.key));
    const body = `
      ${target.missingHint ? `<div class="sg-banner-hint">⚠️ <span>${esc(target.missingHint).replace(/\n/g, '<br>')}</span></div>` : ''}
      ${sgSiblingsBar(target)}
      ${isFlower ? sgFlowerBody(target) : sgItemBody(target)}
    `;
    return `
      <div class="bt-modal-head sg-modal-head">
        <div style="display:flex;align-items:center;gap:8px;min-width:0">
          ${stack.length > 1 ? `<button type="button" class="bt-btn bt-btn-xs sg-back-btn" data-ga="sg-back">‹ ${t('返回')}</button>` : ''}
          <h3 class="bt-modal-title" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(name)}</h3>
        </div>
        <button type="button" class="bt-modal-close" data-ga="close-modal" aria-label="Close">✕</button>
      </div>
      <div class="bt-modal-body sg-modal-body">${body}</div>
      <div class="bt-modal-foot sg-modal-foot">
        <span class="bt-muted" style="font-size:11px">${t('提示：点击亲本花可继续向下追溯来源')}</span>
        <button type="button" class="bt-btn bt-btn-sm" data-ga="close-modal">${t('知道了')}</button>
      </div>`;
  };

  // ---------- 获取途径动作 ----------
  BT.actions['sg-back'] = () => {
    if (BT._sgStack && BT._sgStack.length > 1) {
      BT._sgStack.pop();
      BT.renderModals();
    } else {
      BT.closeModal();
    }
  };
  BT.actions['sg-sibling'] = (el) => {
    const tObj = sgRegistry.get(el.dataset.sgid);
    if (!tObj || !BT._sgStack || !BT._sgStack.length) return;
    BT._sgStack[BT._sgStack.length - 1] = tObj;
    BT.renderModals();
    BT.refreshGuideData(false);
  };
  BT.actions['sg-open-flower'] = (el) => {
    const key = el.dataset.key;
    if (!key) return;
    const b = guideBreeding();
    const qty = bloomQty(b, key);
    const nm = BT.uxFlowerName(key, el.dataset.name);
    BT.openSourceGuide({
      kind: 'flower', key, name: nm,
      missingHint: qty > 0 ? '' : t('你当前没有「{0}」的已收获花朵。快捷放入培育舱消耗的是花朵库存（不是种子），可按下方推荐途径获取。', [nm]),
    }, { push: !!(BT.modal && BT.modal.type === 'sourceGuide') });
  };
  BT.actions['sg-open-item'] = (el) => {
    const key = el.dataset.key;
    if (!key) return;
    const nm = el.dataset.name || itemNameOf(guideBreeding(), guideShop(), key);
    BT.openSourceGuide({
      kind: 'item', key, name: nm,
    }, { push: !!(BT.modal && BT.modal.type === 'sourceGuide') });
  };
  BT.actions['sg-buy'] = async (el) => {
    const key = el.dataset.key;
    if (!key || BT._sgBuying) return;
    BT._sgBuying = true;
    try {
      const ok = await BT.act(() => apiAdapter.buy(key, 1), (res) => t('已购买 1 份「{0}」，已放入你的背包/花库', [el.dataset.label || itemNameOf(guideBreeding(), guideShop(), key)]), { keepModal: true });
      if (ok) {
        BT._sgFresh = { b: (V() && V().breeding) || guideBreeding(), s: (V() && V().shop) || guideShop(), ts: Date.now() };
      }
      if (BT.modal && BT.modal.type === 'sourceGuide') BT.renderModals();
    } finally {
      BT._sgBuying = false;
    }
  };
  BT.actions['sg-go-shop'] = (el) => {
    const q = el.dataset.query || '';
    const type = el.dataset.type || 'ALL';
    BT.closeModal();
    BT.state.shopFilter = type === 'ALL' ? 'SEED' : type;
    BT.state.shopSearch = q;
    BT.go('shop');
    if (q) setTimeout(() => { const inp = document.getElementById('bt-shop-search'); if (inp) inp.value = q; }, 50);
  };
  BT.actions['sg-go-lab'] = async (el) => {
    const a = el.dataset.a, b = el.dataset.b;
    const aff = el.dataset.aff || null;
    const elems = (el.dataset.elements || '').split(',').filter(Boolean);
    BT.closeModal();
    BT.lab.sub = 'cross';
    BT.lab.a = { key: a, name: flowerZh(a) };
    BT.lab.b = { key: b, name: flowerZh(b) };
    BT.lab.affinityKey = aff;
    BT.lab.elementsMap = countMap(elems);
    BT.lab.items = [];
    BT.lab.lastError = null;
    BT.lab.preview = null;
    BT.go('lab');
    toast(BT.t('已为你放入两位亲本，缺料时可点击材料查看获取途径'));
    try {
      if (BT.actions['lab-preview']) await BT.actions['lab-preview']({ dataset: {} });
    } catch (e) {}
    if ((typeof activeTab !== 'undefined' ? activeTab : '') === 'lab') BT.renderContent();
  };
  BT.actions['sg-go-levels'] = () => { BT.closeModal(); BT.go('levels'); };
  BT.actions['sg-go-diamond'] = () => { BT.closeModal(); BT.go('diamond'); };
  BT.actions['sg-go-market'] = () => { BT.closeModal(); BT.go('market'); };
  BT.actions['sg-go-social'] = () => { BT.closeModal(); BT.go('social'); };
  BT.actions['sg-go-tasks'] = () => { BT.closeModal(); BT.go('tasks'); };


  // ==========================================================================
  // 实验室：亲本/亲和剂/五行、缺料预检与一键配方
  // ==========================================================================
  BT.lab.affinityKey = BT.lab.affinityKey || null;
  BT.lab.elementsMap = BT.lab.elementsMap || {};

  function currentCrossParts() {
    const L = BT.lab;
    return {
      a: L.a && (L.a.key || L.a.flowerKey),
      b: L.b && (L.b.key || L.b.flowerKey),
      specimenA: L.a && (L.a.specimenId || L.a.id) || null,
      specimenB: L.b && (L.b.specimenId || L.b.id) || null,
      affinity: L.affinityKey || null,
      items: (L.items || []).filter((k) => k && !String(k).startsWith('affinity_')),
      elementsMap: L.elementsMap || {},
    };
  }

  function elemsListFromMap(map) {
    const arr = [];
    Object.keys(map || {}).forEach((k) => {
      const n = Math.max(0, Number(map[k] || 0));
      for (let i = 0; i < n && arr.length < 10; i++) arr.push(k);
    });
    return arr;
  }

  BT.crossRequestBodyEnhanced = function () {
    const p = currentCrossParts();
    const body = { items: p.items.slice(0, 4) };
    if (p.specimenA) body.parentASpecimenId = p.specimenA; else body.parentAKey = p.a;
    if (p.specimenB) body.parentBSpecimenId = p.specimenB; else body.parentBKey = p.b;
    if (p.affinity) body.affinityKey = p.affinity;
    const elems = elemsListFromMap(p.elementsMap);
    if (elems.length) body.elements = elems;
    return body;
  };

  function shortenNumber(n) { return Number(n || 0).toLocaleString(); }

  BT.runCrossWithGuide = async function (body, opts) {
    opts = opts || {};
    if (BT.busy) return false;
    BT.setBusy(true);
    BT.lab.lastError = null;
    try {
      const res = await BT.api('POST', '/breeding/cross', body);
      await reload();
      if (BT.cache) { delete BT.cache.breedingPage; delete BT.cache.breedingResearch; }
      BT.lab.items = [];
      BT.lab.elementsMap = {};
      BT.lab.affinityKey = null;
      BT.lab.preview = null;
      BT.lab.sub = 'cross';
      BT._sgFresh = null;
      render();
      toast(t('培育已开始！胚珠正在孕育新的生命'));
      try {
        if (window.BloomGuides) { if (BTGuide) BTGuide.notify('cross'); }
      } catch (e) {}
      return true;
    } catch (err) {
      const friendly = BT.friendlyError(err);
      try { await reload(); } catch (e) {}
      BT._sgFresh = null;
      if (typeof render === 'function') render();
      const rawTxt = String((err && (err.rawMessage || err.message)) || '');
      const isShortageType = /库存|不足|STOCK|INVENTORY|BLOOM_SHORT|ITEM_SHORT|INSUFFICIENT|BREEDING.*COST|AFFINITY|ELEMENT/i.test(rawTxt + ' ' + friendly);
      const parts = currentCrossParts();
      const shorts = BT.labShortages(parts);
      const bodyShorts = opts.overrideShorts || null;
      const targetShorts = bodyShorts || shorts;
      if ((targetShorts.length && isShortageType) || (opts.fromRecipe && targetShorts.length)) {
        BT.openShortagesGuide(targetShorts, opts.recipeLabel || null, isShortageType ? '' : friendly);
      } else {
        BT.lab.lastError = friendly;
        toast(friendly, true);
        if ((typeof activeTab !== 'undefined' ? activeTab : '') === 'lab') BT.renderContent();
      }
      return false;
    } finally {
      BT.setBusy(false);
    }
  };

  function renderSlotCardsCompact(b) {
    const sd = b.breedingSlots || { owned: 1, max: 3, slots: [] };
    const jobs = b.jobs || b.breedingJobs || [];
    let list = sd.slots || [];
    if (!list.length) list = [1, 2, 3].map((n) => ({ slot: n, unlocked: n <= (sd.owned || 1), costStardust: n === 2 ? 60 : 150 }));
    return `<div class="lab-slots-strip">
      ${list.slice(0, 3).map((st, idx) => {
        const j = st.job || jobs.find((x) => Number(x.slot || x.slotIndex || 0) === Number(st.slot)) || null;
        const label = t('培育舱 {0}', [st.slot || idx + 1]);
        if (st.unlocked === false) {
          const lvNeed = st.slot === 2 ? 5 : 10;
          return `<div class="lab-slot-mini is-locked">
            <span class="lab-slot-mini-txt">🔒 ${t('舱{0} · Lv{1}', [st.slot || idx + 1, lvNeed])}</span>
            <button type="button" class="lab-slot-mini-btn" data-ga="lab-buy-slot" data-slot="${st.slot}" title="${label}">✦${st.costStardust || 60}</button>
          </div>`;
        }
        if (!j) {
          return `<div class="lab-slot-mini is-idle"><span class="lab-slot-mini-txt">✓ ${t('舱{0}空闲', [st.slot || idx + 1])}</span></div>`;
        }
        const finish = new Date(j.finishesAt || j.finishAt || Date.now()).getTime();
        const start = new Date(j.startedAt || j.startAt || Date.now() - 60000).getTime();
        const ready = finish <= Date.now() || j.status === 'SUCCESS';
        return `<div class="lab-slot-mini is-busy" data-bt-finish="${finish}" data-bt-start="${start}" data-bt-auto-reload="1">
          <div class="lab-slot-mini-txt">${t('舱{0}', [st.slot || idx + 1])} · ${ready ? `<span class="bt-gold-text">${t('可领取')}</span>` : `<span data-bt-count>${BT.dur(finish - Date.now())}</span>`}</div>
          ${ready ? `<button type="button" class="lab-slot-mini-btn claim" data-ga="lab-claim" data-id="${esc(j.id)}">${t('领取')}</button>` : `<div class="bt-progress gold" style="height:3px;margin:4px 0 0;width:100%"><i style="width:0%"></i></div>`}
        </div>`;
      }).join('')}
    </div>`;
  }

  BT.renderCrossTabEnhanced = function (b, previewRenderer) {
    BT.lab.sub = BT.lab.sub || 'cross';
    const L = BT.lab;
    const cost = Number(b.breedingCostCoins || 20);
    const canPreview = !!(L.a && L.b);
    const shortages = BT.labShortages(currentCrossParts());
    const shortageSummary = shortages.map((x) => x.summary).join('、');
    const p = currentCrossParts();
    const affinities = CAT.affinityKeys || Object.keys(CAT.affinityInfo || {});
    const s = guideShop();
    const boosters = (b.breedingItems || []).filter((it) => it && it.key && !String(it.key).startsWith('affinity_')).slice(0, 16);
    const elems = b.elements || [];
    const totalElems = Object.values(L.elementsMap || {}).reduce((s2, v) => s2 + Number(v || 0), 0);

    const pickParentCard = (slotKey, label, guideId) => {
      const sel = L[slotKey];
      const key = sel && (sel.key || sel.flowerKey);
      const owned = key ? bloomQty(b, key) : 0;
      const hasSpec = sel && (sel.specimenId || sel.id);
      const lack = key && !hasSpec && owned < 1;
      const nm = key ? (sel.name && !BT.isEn() ? t(flowerZh(key, sel.name)) : BT.uxFlowerName(key, sel.name)) : '';
      return `<div class="bt-parent-slot lab-parent-card ${lack ? 'is-lack' : ''}" ${guideId ? `data-guide-id="${guideId}"` : ''} style="position:relative">
        <button type="button" class="lab-parent-main" data-guide-id="${slotKey === 'a' ? 'parent-a' : 'parent-b'}" data-ga="lab-pick-parent" data-slot="${slotKey}">
          ${key ? `<span class="lab-parent-art">${BT.avatar(key, { size: 48 })}</span>` : '<span class="lab-parent-art">＋</span>'}
          <div class="lab-parent-txt">
            <div class="lab-parent-title">${t(label)}</div>
            <div class="lab-parent-name" style="color:${lack ? 'var(--bt-coral)' : 'var(--bt-gold-bright)'}">${key ? esc(nm) : t('点击选择母本/父本花朵')}</div>
            ${key ? `<div class="lab-parent-qty ${lack ? 'sg-lack' : (owned > 0 ? 'sg-ok' : 'bt-muted')}" style="font-size:11px;font-weight:600">${hasSpec ? t('使用花株标本') : (lack ? t('库存 0 · 点击亲本查看来源 ›') : t('库存 {0} 朵 · 点击更换', [owned]))}</div>` : `<div class="lab-parent-sub">${t('消耗已收获花朵 ×1')}</div>`}
          </div>
        </button>
        ${key ? `<button type="button" class="lab-parent-source-link" data-ga="sg-open-flower" data-key="${esc(key)}">${lack ? t('怎么获得？') : t('来源')}</button>` : ''}
        ${key ? `<button type="button" class="lab-parent-clear" data-ga="lab-clear-parent" data-slot="${slotKey}" aria-label="${t('清除')}">✕</button>` : ''}
      </div>`;
    };

    const affHtml = `<div class="lab-subpanel">
      <div class="lab-subpanel-head">
        <b>${t('第三槽 · 亲和剂（可选）')}</b>
        <span class="bt-muted" style="font-size:11.5px">${L.affinityKey ? t('已选：{0}', [itemNameOf(b, s, L.affinityKey)]) : t('普通配方可不选；高阶配方推荐指定亲和剂')}</span>
      </div>
      <div class="lab-affinity-row">
        ${affinities.map((ak) => {
          const ai = CAT.affinityInfo[ak] || { name: itemNameOf(b, s, ak), priceStardust: 8 };
          const owned = ownedOfItem(b, ak, s);
          const on = L.affinityKey === ak;
          return `<div class="lab-aff-chip ${on ? 'active' : ''} ${owned <= 0 ? 'no-stock' : ''}">
            <button type="button" class="lab-aff-main" data-ga="lab-affinity-select" data-key="${esc(ak)}" title="${esc(t(ai.name))}">
              <span class="lab-aff-name">${esc(t(ai.name))}</span>
              <span class="lab-aff-own ${owned > 0 ? 'sg-ok' : 'sg-lack'}">${owned > 0 ? t('有 {0}', [owned]) : t('缺货')}</span>
            </button>
            ${owned <= 0 && ai.priceStardust ? `<button type="button" class="lab-aff-buy" data-ga="lab-affinity-buy" data-key="${esc(ak)}" data-price="${ai.priceStardust}" title="${t('购买 1 份并放入第三槽')}">✦${ai.priceStardust} ${t('买')}</button>` : ''}
          </div>`;
        }).join('')}
      </div>
      <div class="bt-muted" style="font-size:11px;margin-top:6px">${t('点击未选中的亲和剂放入第三槽，再次点击取消。缺货时点右侧价格可直接购买并放入。')}</div>
    </div>`;

    const elemHtml = elems.length ? `<div class="lab-subpanel">
      <div class="lab-subpanel-head">
        <b>${t('五行元素（可选）')} <span class="bt-muted" style="font-weight:400;font-size:11px">${t('已放入 {0}/10', [totalElems])}</span></b>
        ${totalElems > 0 ? `<button type="button" class="bt-btn bt-btn-xs" data-ga="lab-elem-reset">${t('清空')}</button>` : `<span class="bt-muted" style="font-size:11px">${t('不放入则按随机五行权重')}</span>`}
      </div>
      <div class="lab-elem-row">
        ${elems.map((e) => {
          const owned = Number(e.owned || 0);
          const cnt = Number((L.elementsMap || {})[e.key] || 0);
          const short = t(e.name).replace(/元素$/, '').replace(/ Element$/i, '');
          return `<div class="lab-elem-chip ${cnt > 0 ? 'active' : ''}" title="${esc(t(e.name))}（${t('拥有 {0}', [owned])}）">
            <div class="lab-elem-top">${esc(short)} <span class="${owned > 0 ? 'bt-muted' : 'sg-lack'}">(${owned})</span></div>
            <div class="lab-elem-stepper">
              <button type="button" class="lab-step-btn" data-ga="lab-elem-adj" data-key="${esc(e.key)}" data-delta="-1" ${cnt <= 0 ? 'disabled' : ''} aria-label="-">−</button>
              <span class="lab-step-val">${cnt}</span>
              <button type="button" class="lab-step-btn" data-ga="lab-elem-adj" data-key="${esc(e.key)}" data-delta="1" ${totalElems >= 10 ? 'disabled' : ''} aria-label="+">＋</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>` : '';

    const boosterHtml = boosters.length ? `<details class="lab-subpanel lab-booster-details">
      <summary class="lab-booster-summary">
        <span><b>${t('增益道具（可选）')}</b> <span class="bt-muted" style="font-size:11.5px">${t('已选 {0}/4 种 · 不含亲和剂', [(L.items || []).length])}</span></span>
        <span class="lab-booster-arrow">▾</span>
      </summary>
      <div class="lab-booster-body">
        ${(L.items || []).map((key) => `<div class="lab-boost-selected">${esc(itemNameOf(b, s, key))} <button type="button" data-ga="lab-toggle-item" data-key="${esc(key)}">✕</button></div>`).join('')}
        <div class="bt-pill-list" style="margin-top:8px">
          ${boosters.map((it) => {
            const on = (L.items || []).includes(it.key);
            const unit = it.currency === 'stardust' ? '✦' : '🪙';
            return `<button type="button" class="bt-pill ${on ? 'active' : ''}" data-ga="lab-toggle-item" data-key="${esc(it.key)}" style="font-size:11.5px;padding:6px 10px">
              ${on ? '✓ ' : ''}${esc(BT.uxShopText(it.name || it.key))}
              <small style="opacity:.75">(${t('有')}${Number(it.owned || 0)}) ${unit}${esc(it.price || '0')}</small>
            </button>`;
          }).join('')}
        </div>
        <div class="bt-muted" style="font-size:11px;margin-top:6px">${t('点击未拥有的道具会先尝试购买再放入；最多同时选择 4 种增益道具（亲和剂请放在上方第三槽）。')}</div>
      </div>
    </details>` : '';

    const crossPanelHtml = `<div class="bt-card lab-cross-panel" data-guide-id="lab-cross-panel" style="padding:16px">
      <div class="bt-between" style="margin-bottom:12px;flex-wrap:wrap;gap:8px">
        <h3 class="bt-panel-title" style="margin:0">${t('亲本杂交（配子融合）')}</h3>
        <span class="bt-badge bt-badge-mint">${t('空闲可用舱位自动选择')}</span>
      </div>
      ${L.lastError ? `<div class="lab-error-banner">
        <div style="flex:1;font-size:12.5px;line-height:1.5">⚠️ ${esc(L.lastError)}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="lab-open-first-guide">${t('查看来源')}</button>
          <button type="button" class="bt-btn bt-btn-xs" data-ga="lab-dismiss-error">✕</button>
        </div>
      </div>` : ''}
      <div class="bt-parents-row" style="display:flex;align-items:stretch;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:2px">
        ${pickParentCard('a', '母本（亲本 A）', 'parent-a')}
        <div class="bt-parent-times" style="display:flex;align-items:center;font-size:22px;color:var(--bt-gold)">×</div>
        ${pickParentCard('b', '父本（亲本 B）', 'parent-b')}
      </div>
      <div style="text-align:center;margin:10px 0 2px">
        <button type="button" class="bt-btn bt-btn-sm bt-btn-ghost" data-ga="lab-preview" ${!canPreview ? 'style="opacity:.55"' : ''}>🔮 ${t('预览杂交结果与成功率')}</button>
      </div>
      ${L.preview && !L.preview.__error ? (previewRenderer ? previewRenderer(L.preview) : '') : ''}
      ${affHtml}
      ${elemHtml}
      ${boosterHtml}
      ${renderSlotCardsCompact(b)}

      ${shortages.length ? `<div class="lab-shortage-bar" data-ga="sg-lab-shortages" role="button" tabindex="0">
        <div class="lab-shortage-icon">⚠️</div>
        <div style="flex:1;min-width:0">
          <div class="lab-shortage-title">${t('当前配方缺少 {0} 项材料（点击看获取方法）', [shortages.length])}</div>
          <div class="lab-shortage-desc">${esc(shortageSummary)}</div>
        </div>
        <div class="lab-shortage-arrow">${t('去哪找')} ›</div>
      </div>` : `<div class="lab-ready-bar">✓ ${t('材料齐备，可以开始培育！种子请先播种收获后再来。')}</div>`}

      <div class="bt-row lab-cross-cta-row" style="margin-top:14px;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap">
        <div class="bt-muted lab-cost-note" style="font-size:12px">${t('本次消耗')} <b class="bt-gold-text">🪙 ${shortenNumber(cost)} ${t('金币')}</b></div>
        <button type="button" class="bt-btn bt-btn-primary bt-btn-lg lab-cross-btn" data-guide-id="lab-cross-btn" data-ga="lab-cross" style="flex:1;max-width:280px;min-height:48px;font-weight:800">${shortages.length ? t('补齐材料 / 开始培育') : t('开始培育')} 🧬</button>
      </div>
    </div>`;
    return `<div class="lab-grid-wrap"><div class="lab-left-col">${crossPanelHtml}</div><div class="lab-right-col">${BT.renderEnhancedRecipeList(b)}</div></div>`;
  };

  function findRecipeByEl(el) {
    const b = guideBreeding();
    const list = b.recipes || [];
    const id = el.dataset.id;
    if (id && id !== 'undefined') {
      const byId = list.find((r) => String(r.id || r.recipeKey || '') === id);
      if (byId) return byId;
    }
    if (el.dataset.idx !== undefined && el.dataset.idx !== '') {
      const idx = Number(el.dataset.idx);
      if (Number.isFinite(idx) && list[idx]) return list[idx];
    }
    const a = el.dataset.a, bKey = el.dataset.b;
    if (a && bKey) {
      const found = list.find((r) => (r.parentAKey === a && r.parentBKey === bKey) || (r.parentAKey === bKey && r.parentBKey === a));
      if (found) return found;
    }
    return null;
  }

  function wrapRecipeActions() {
    // 覆盖配方填入：同时带上亲和剂与五行，并明确告知缺料
    BT.actions['lab-use-recipe'] = (el) => {
      const r = findRecipeByEl(el);
      const a = (r && r.parentAKey) || el.dataset.a;
      const bKey = (r && r.parentBKey) || el.dataset.b;
      const b = guideBreeding();
      BT.lab.a = { key: a, name: flowerZh(a) };
      BT.lab.b = { key: bKey, name: flowerZh(bKey) };
      BT.lab.affinityKey = (r && r.affinityKey) || el.dataset.aff || null;
      const elems = (r && r.elements) || [];
      BT.lab.elementsMap = countMap(elems);
      BT.lab.preview = null;
      BT.lab.sub = 'cross';
      BT.lab.lastError = null;
      BT.renderContent();
      const shorts = BT.labShortages(currentCrossParts());
      if (shorts.length) {
        toast(t('已填入配方（含亲和剂/五行）。有材料未备齐：{0}，页面黄色提示条可查看来源', [shorts.map((x) => x.name).join('、')]), true);
      } else {
        toast(t('已填入亲本与配方要求的亲和剂、五行，材料已齐备'));
      }
      if (BT.actions['lab-preview']) BT.actions['lab-preview']({ dataset: {} });
    };
    BT.actions['lab-recipe-cross'] = async (el) => {
      const r = findRecipeByEl(el);
      if (!r) { toast(t('配方数据未加载完成，请稍后重试'), true); return; }
      const b = guideBreeding();
      const s = guideShop();
      const ownedBoosters = (BT.lab.items || []).filter((k) => ownedOfItem(b, k, s) > 0 && !String(k).startsWith('affinity_'));
      const elems = r.elements || [];
      const shorts = BT.labShortages({
        a: r.parentAKey, b: r.parentBKey, specimenA: null, specimenB: null,
        affinity: r.affinityKey || null, items: ownedBoosters, elementsMap: countMap(elems),
      });
      const label = r.offspringName ? BT.uxFlowerName(r.offspringKey, r.offspringName) : '';
      if (shorts.length) {
        BT.openShortagesGuide(shorts, label);
        return;
      }
      const body = {
        parentAKey: r.parentAKey,
        parentBKey: r.parentBKey,
        items: ownedBoosters.slice(0, 4),
      };
      if (r.affinityKey) body.affinityKey = r.affinityKey;
      if (elems.length) body.elements = elems;
      BT.lab.sub = 'cross';
      await BT.runCrossWithGuide(body, { fromRecipe: true, recipeLabel: label, overrideShorts: shorts });
    };

    // 覆盖开始培育：先本地预检再提交，缺料直接给出行动指引
    BT.actions['lab-cross'] = async () => {
      const L = BT.lab;
      const p = currentCrossParts();
      if (!L.a || !L.b || (!p.a && !p.specimenA) || (!p.b && !p.specimenB)) {
        toast(t('请先点击上方母本与父本卡片，选好两位亲本后再开始培育'), true);
        return;
      }
      const shorts = BT.labShortages(p);
      if (shorts.length) {
        BT.openShortagesGuide(shorts, t('当前手动配方'));
        return;
      }
      await BT.runCrossWithGuide(BT.crossRequestBodyEnhanced());
    };

    BT.actions['lab-toggle-item'] = async (el) => {
      const key = el.dataset.key;
      if (!key || key.startsWith('affinity_')) return;
      const L = BT.lab;
      L.items = L.items || [];
      if (L.items.includes(key)) {
        L.items = L.items.filter((x) => x !== key);
        BT.renderContent();
        return;
      }
      if (L.items.length >= 4) {
        toast(t('最多同时放入 4 种增益道具（上方第三槽的亲和剂单独计算）。请先移除一种已选道具。'), true);
        return;
      }
      const b = guideBreeding();
      const owned = ownedOfItem(b, key, guideShop());
      if (owned <= 0) {
        const ok = await BT.act(() => apiAdapter.buy(key, 1), t('已购买 1 份道具并放入增益槽'), { skipExtras: true });
        if (!ok) return;
      }
      L.items.push(key);
      BT.lab.preview = null;
      BT.renderContent();
    };

    BT.actions['lab-choose-parent'] = (el) => {
      const L = BT.lab;
      const qty = el.dataset.qty !== undefined ? Number(el.dataset.qty) : 1;
      const hasSpec = !!(el.dataset.specimenId && el.dataset.specimenId !== '');
      if (qty <= 0 && !hasSpec) {
        // 0 库存：不再设为亲本导致后续失败，而是直接打开获取途径
        const key = el.dataset.key;
        const nm = flowerZh(key, el.dataset.name || key);
        BT.openSourceGuide({
          kind: 'flower', key, name: BT.uxFlowerName(key, nm),
          missingHint: t('「{0}」当前花朵库存为 0，还不能直接放入培育舱。请通过下方途径获取花朵后自动填入。', [BT.uxFlowerName(key, nm)]),
        }, { reset: true });
        return;
      }
      if (L.picking === 'b') L.b = { key: el.dataset.key, name: el.dataset.name, specimenId: hasSpec ? el.dataset.specimenId : undefined };
      else L.a = { key: el.dataset.key, name: el.dataset.name, specimenId: hasSpec ? el.dataset.specimenId : undefined };
      L.preview = null;
      BT.closeModal();
      BT.renderContent();
    };

    BT.actions['lab-affinity-select'] = (el) => {
      const k = el.dataset.key;
      BT.lab.affinityKey = BT.lab.affinityKey === k ? null : k;
      BT.lab.preview = null;
      BT.renderContent();
    };
    BT.actions['lab-affinity-buy'] = async (el) => {
      const k = el.dataset.key;
      const ok = await BT.act(() => apiAdapter.buy(k, 1), t('已购买亲和剂并放入第三培育槽'), { skipExtras: true });
      if (ok) {
        BT.lab.affinityKey = k;
        BT.lab.preview = null;
        BT._sgFresh = null;
        if ((typeof activeTab !== 'undefined' ? activeTab : '') === 'lab') BT.renderContent();
      }
    };
    BT.actions['lab-elem-adj'] = (el) => {
      const k = el.dataset.key;
      const d = Number(el.dataset.delta || 0);
      BT.lab.elementsMap = BT.lab.elementsMap || {};
      const cur = Number(BT.lab.elementsMap[k] || 0);
      const next = Math.max(0, Math.min(10, cur + d));
      if (d > 0) {
        const total = Object.values(BT.lab.elementsMap).reduce((s, v) => s + Number(v || 0), 0);
        if (total >= 10) { toast(t('一次最多放入 10 个五行元素'), true); return; }
      }
      BT.lab.elementsMap[k] = next;
      BT.lab.preview = null;
      BT.renderContent();
    };
    BT.actions['lab-elem-reset'] = () => { BT.lab.elementsMap = {}; BT.lab.preview = null; BT.renderContent(); };
    BT.actions['sg-lab-shortages'] = () => {
      const shorts = BT.labShortages(currentCrossParts());
      if (shorts.length) BT.openShortagesGuide(shorts, t('当前配方'));
    };
    BT.actions['lab-open-first-guide'] = () => {
      BT.lab.lastError = null;
      BT.actions['sg-lab-shortages']();
    };
    BT.actions['lab-dismiss-error'] = () => { BT.lab.lastError = null; BT.renderContent(); };
  }
  wrapRecipeActions();


  // ==========================================================================
  // 商店体验重写：分类清晰、全分类搜索、锁定种子来源指引、礼包区收纳
  // ==========================================================================
  const prevShopPage = BT.pages.shop;

  const SHOP_CATS = [
    { id: 'SEED', label: '种子' },
    { id: 'FLOWER_POT', label: '花盆' },
    { id: 'BLOOM', label: '鲜花' },
    { id: 'FERTILIZER', label: '肥料与道具' },
    { id: 'DECORATION', label: '花园摆件' },
  ];

  function seedDisplayName(it) {
    if (!it) return '';
    if (BT.isEn()) return BT.uxShopText(it.name);
    const fk = it.flowerKey || String(it.key || '').replace(/^seed_/, '');
    const seasonal = String(it.name || '').includes('（赛季限定）');
    return BT.uxFlowerName(fk, String(it.name || '').replace('（赛季限定）', '').replace(/种子$/, '')) + '种子' + (seasonal ? '（赛季限定）' : '');
  }

  function shopCardArt(it, name) {
    if (it.itemType === 'FLOWER_POT') return `<img src="${BT.potImg(it.key)}" alt="${esc(name)}" loading="lazy" />`;
    if (it.itemType === 'DECORATION') return `<div style="width:96px;height:96px">${typeof decorationSvg === 'function' ? decorationSvg(it.key) : '🖼️'}</div>`;
    if (it.flowerKey) return BT.avatar(it.flowerKey, { size: 84 });
    return `<div style="font-size:46px">${it.key === 'breeding_booster' ? '💧' : it.key.includes('stabilizer') ? '🧪' : it.key.includes('catalyst') ? '⚗️' : it.key.includes('element') ? '🔮' : it.key.includes('nutrient') ? '🌙' : it.key.startsWith('affinity_') ? '🌟' : '🌿'}</div>`;
  }

  function renderShopCardEnhanced(it) {
    const isPot = it.itemType === 'FLOWER_POT';
    const owned = Number(it.owned || 0);
    const isSeed = it.itemType === 'SEED';
    const locked = isSeed && it.unlocked === false;
    const name = isPot ? BT.potName(it.key)
      : isSeed ? seedDisplayName(it)
      : it.itemType === 'BLOOM' && it.flowerKey ? BT.uxFlowerName(it.flowerKey, it.flowerName || it.name)
      : BT.uxShopText(it.name);
    const desc = isPot ? BT.potDesc(it.key) : BT.uxShopText(BT.shopItemDesc(it));
    const priceStr = `${it.currency === 'stardust' ? '✦' : BT.curSymbol('coins')} ${esc(it.price)}`;
    const guideFlowerBtn = (it.flowerKey && (it.itemType === 'BLOOM' || (it.itemType === 'SEED' && !locked)))
      ? `<button type="button" class="shop-source-link" data-ga="sg-open-flower" data-key="${esc(it.flowerKey)}">🔍 ${t('获取途径')}</button>` : '';

    let bottom;
    if (locked) {
      bottom = `
        <div class="shop-locked-reason" data-testid="p4-seed-locked-${esc(it.key)}">
          <div class="shop-locked-badge">🔒 ${t('暂未解锁购买')}</div>
          <div class="shop-locked-desc">${esc(BT.uxShopLockText(it.lockReason || t('Lv4 解锁种子铺购买，或先培育/收获发现该花种', [])))}</div>
        </div>
        <div class="shop-locked-actions">
          <button type="button" class="bt-btn bt-btn-primary shop-guide-btn" data-ga="shop-seed-guide" data-flower="${esc(it.flowerKey || '')}" data-name="${esc(it.flowerName || it.name || '')}" data-reason="${esc(it.lockReason || '')}">📍 ${t('怎么获得？')}</button>
          <button type="button" class="bt-btn bt-btn-xs" data-ga="sg-go-levels">📈 ${t('升级路线')}</button>
        </div>`;
    } else if (isPot && owned >= 1) {
      bottom = `<div class="bt-between" style="margin-top:auto">
        <span class="bt-badge bt-badge-jade">✓ ${t('已解锁')}</span>
        <button type="button" class="bt-btn bt-btn-sm" data-ga="go-place-pot" data-pot-key="${it.key}">${t('去摆盆')}</button>
      </div>`;
    } else {
      bottom = `<div class="bt-between" style="margin-top:auto;gap:6px;flex-wrap:wrap">
        <span style="font-weight:800;font-size:14px;color:${it.currency === 'stardust' ? 'var(--bt-gold)' : 'var(--bt-gold-bright)'}">${priceStr}</span>
        <button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="shop-buy-modal" data-key="${esc(it.key)}" ${isPot ? 'data-guide-id="buy-pot-btn"' : ''}>${t('购买')}</button>
      </div>`;
    }

    const tagHtml = locked
      ? `<span class="bt-badge bt-badge-gold" style="position:absolute;top:0;right:0;font-size:10px">${t('未解锁')}</span>`
      : (isPot && owned >= 1
        ? `<span class="bt-badge bt-badge-jade" style="position:absolute;top:0;right:0">✓ ${t('已永久解锁')}</span>`
        : owned > 0 ? `<span class="bt-badge" style="position:absolute;top:0;right:0">${t('拥有')} ${owned}</span>` : '');

    return `<div class="bt-card bt-shop-item shop-card ${locked ? 'is-locked' : ''}" ${isPot ? 'data-guide-id="shop-pot-card"' : ''} data-item-key="${esc(it.key)}">
      <div class="bt-shop-art">
        ${shopCardArt(it, name)}
        ${tagHtml}
      </div>
      <div class="shop-card-title" ${it.flowerKey ? `data-ga="sg-open-flower" data-key="${esc(it.flowerKey)}" style="cursor:pointer"` : ''} title="${it.flowerKey ? t('点击查看花朵来源与培育方式') : ''}">${esc(name)}</div>
      <div class="bt-muted shop-card-desc">${esc(desc || '')}</div>
      ${bottom}
      ${guideFlowerBtn}
    </div>`;
  }

  function shopMatches(it, q) {
    if (!q) return true;
    const fName = it.flowerKey ? BT.uxFlowerName(it.flowerKey) : '';
    const hay = [
      it.name || '', BT.uxShopText(it.name || ''), it.description || '', BT.uxShopText(it.description || ''),
      it.flowerName || '', fName, it.key || '', it.itemType === 'FLOWER_POT' ? BT.potName(it.key) : '',
    ].join(' ').toLowerCase();
    return hay.includes(q.toLowerCase());
  }

  BT.renderShopResultsHtml = function () {
    const cat = BT.state.shopFilter || 'SEED';
    const q = (BT.state.shopSearch || '').trim();
    BT.sub.fertType = BT.sub.fertType || 'normal';
    const all = (V() && V().shop && V().shop.items) || [];
    let items;
    if (q) {
      items = all.filter((it) => shopMatches(it, q));
      // 搜索时优先展示可立即购买的，再展示锁定种子（同花名只搜种子/花/道具均显示，按类别自然分组）
      items.sort((a, b2) => {
        const score = (it) => {
          const exactFlower = it.flowerKey && BT.uxFlowerName(it.flowerKey) === q ? 0 : 3;
          const lockBoost = (it.itemType === 'SEED' && it.unlocked === false) ? -1 : 0;
          return exactFlower + lockBoost;
        };
        return score(a) - score(b2);
      });
    } else {
      items = all.filter((i) => {
        if (i.itemType !== cat) return false;
        if (cat === 'FERTILIZER' && i.key.startsWith('element_')) return BT.sub.fertType === 'element';
        if (cat === 'FERTILIZER' && BT.sub.fertType === 'element') return i.key.startsWith('element_');
        return true;
      });
    }

    const subTabs = (!q && cat === 'FERTILIZER') ? `<div class="bt-row" style="margin-bottom:12px;gap:8px;flex-wrap:wrap">
      <button type="button" class="bt-btn bt-btn-sm ${BT.sub.fertType !== 'element' ? 'bt-btn-primary' : ''}" data-ga="fert-sub" data-sub="normal">${t('肥料、亲和剂与培育道具')}</button>
      <button type="button" class="bt-btn bt-btn-sm ${BT.sub.fertType === 'element' ? 'bt-btn-primary' : ''}" data-ga="fert-sub" data-sub="element">${t('五行元素')}</button>
    </div>` : '';

    const explainBanner = (() => {
      if (q) {
        const matchedFlower = Object.keys(CAT.flowers).find((k) => BT.uxFlowerName(k).toLowerCase() === q.toLowerCase());
        return `<div class="shop-info-strip">🔎 ${t('正在跨全部分类搜索「{0}」（包含未解锁商品与花朵来源）', [q])} ${matchedFlower ? `<button type="button" class="shop-inline-link" data-ga="sg-open-flower" data-key="${esc(matchedFlower)}">${t('直接查看「{0}」的所有获取途径 ›', [BT.uxFlowerName(matchedFlower)])}</button>` : ''}</div>`;
      }
      if (cat === 'SEED') {
        const lv = (V() && V().progression && V().progression.level && V().progression.level.level) || 1;
        return `<div class="shop-info-strip" data-testid="p4-seed-shop-note" data-testid2="p2-seed-shop-note">
          <div><b>🌱 ${t('种子铺说明')}</b>：${t('当前等级 Lv{0}。带锁图标的是种子（需升至对应等级解锁，或先在实验室培育收获该花种解锁）；想买整朵直接用于杂交的花请点上方「鲜花」分类。', [lv])}
          <span data-testid="p2-seed-shop-note" style="display:inline"></span></div>
        </div>`;
      }
      if (cat === 'BLOOM') {
        return `<div class="shop-info-strip">💐 ${t('鲜花货架出售 4 种基础鲜花（买来即是收获花朵，可直接放进培育舱）；其余花种需通过实验室培育、花市或图鉴任务获得，点任意花朵图标可查来源。')}</div>`;
      }
      if (cat === 'FERTILIZER') {
        return `<div class="shop-info-strip">🧪 ${t('提示：「亲和剂」用于实验室第三槽，「五行元素」用于元素轨道；快捷培育扣的是花园已收获的花朵，不扣种子。')}</div>`;
      }
      return '';
    })();

    let bodyHtml;
    if (items.length) {
      bodyHtml = `<div class="bt-shop-grid">${items.map((it) => renderShopCardEnhanced(it)).join('')}</div>`;
    } else {
      bodyHtml = `<div class="bt-card shop-empty-card">
        <div style="font-size:38px;margin-bottom:8px">🔎</div>
        <div style="font-weight:800;font-size:16px;color:var(--bt-gold-bright);margin-bottom:8px">${q ? t('商店货架没有找到「{0}」的现货商品', [q]) : t('该分类暂时没有商品')}</div>
        <p class="bt-muted" style="font-size:13px;line-height:1.65;max-width:560px;margin:0 auto 16px">${q
          ? t('很多杂交限定花、钻石链花或等级未解锁的种子不会出现在可直接购买货架上——买不到不代表拿不到，点击下方按钮查看它的完整培育、解锁与花市途径。')
          : t('你可以切换到其他分类，或点「查看花源图鉴与来源」挑选喜欢的花。')}</p>
        <div class="bt-row" style="justify-content:center;gap:10px;flex-wrap:wrap">
          ${q ? `<button type="button" class="bt-btn bt-btn-primary" data-ga="shop-search-guide" data-query="${esc(q)}">🧭 ${t('查询「{0}」的获取途径', [q])}</button>` : ''}
          ${q ? `<button type="button" class="bt-btn" data-ga="shop-clear-search">${t('清空搜索')}</button>` : ''}
          <button type="button" class="bt-btn" data-ga="sg-open-flower" data-key="moonlit_pea">🌙 ${t('示例：月辉豌豆怎么获得？')}</button>
        </div>
      </div>`;
    }

    return `${subTabs}${explainBanner}${bodyHtml}`;
  };

  BT.pages.shop = function () {
    // 预加载礼包数据（折叠区展开时立即渲染）
    BT.loadModule('packsP2Data', () => BT.api('GET', '/store/packs'));
    let giftHtml = '';
    try {
      const rawOrig = prevShopPage.apply(this, arguments) || '';
      const doc = new DOMParser().parseFromString(rawOrig, 'text/html');
      const gp = doc.getElementById('shop-gift-packs');
      if (gp) giftHtml = gp.outerHTML;
    } catch (e) {}

    const cat = BT.state.shopFilter || 'SEED';
    const q = BT.state.shopSearch || '';

    return `
      <div class="bt-banner shop-banner" style="background-image:url('./assets/ui/banner-shop.jpg')">
        <div>
          <h1>🏡 ${t('花屿商店')}</h1>
          <p>${t('花盆永久解锁 · 鲜花买来即可杂交 · 种子与培育材料一站购齐')}</p>
          <div class="bt-row" style="gap:8px;flex-wrap:wrap">
            <button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="daily-reward">🎁 ${t('季票/月卡礼遇')}</button>
            <button type="button" class="bt-btn bt-btn-sm" data-ga="open-exchange-modal">✦ ${t('星辰兑换金币')}</button>
          </div>
        </div>
      </div>

      <div class="shop-toolbar">
        <div class="bt-seg shop-seg">
          ${SHOP_CATS.map((c) => `<button type="button" class="bt-seg-btn ${cat === c.id ? 'active' : ''}" data-ga="shop-cat" data-cat="${c.id}" ${c.id === 'FLOWER_POT' ? 'data-guide-id="shop-pots-tab"' : ''}>${t(c.label)}</button>`).join('')}
        </div>
        <div class="shop-search-wrap">
          <span class="shop-search-icon">🔍</span>
          <input class="bt-input shop-search-input" id="bt-shop-search" type="search" placeholder="${t('搜索花朵/种子/道具（含未解锁）…')}" value="${esc(q)}" autocomplete="off" />
          ${q ? `<button type="button" class="shop-search-clear" data-ga="shop-clear-search" aria-label="clear">✕</button>` : ''}
        </div>
      </div>

      <div id="bt-shop-results">${BT.renderShopResultsHtml()}</div>

      ${giftHtml}
    `;
  };

  // 捕获阶段接管商店搜索框输入，保留焦点与中文输入法组合输入，只重绘结果容器
  document.addEventListener('input', (ev) => {
    if (ev.target && ev.target.id === 'bt-shop-search') {
      ev.stopPropagation();
      BT.state.shopSearch = ev.target.value || '';
      const box = document.getElementById('bt-shop-results');
      if (box) box.innerHTML = BT.renderShopResultsHtml();
    }
  }, true);
  document.addEventListener('compositionend', (ev) => {
    if (ev.target && ev.target.id === 'bt-shop-search') {
      BT.state.shopSearch = ev.target.value || '';
      const box = document.getElementById('bt-shop-results');
      if (box) box.innerHTML = BT.renderShopResultsHtml();
    }
  });

  BT.actions['shop-toggle-gifts'] = () => {
    BT.state.showGiftPacks = !BT.state.showGiftPacks;
    BT.renderContent();
  };
  BT.actions['shop-clear-search'] = () => {
    BT.state.shopSearch = '';
    BT.renderContent();
    const inp = document.getElementById('bt-shop-search');
    if (inp) inp.focus();
  };
  BT.actions['shop-seed-guide'] = (el) => {
    const key = el.dataset.flower;
    const reason = el.dataset.reason;
    const nm = flowerZh(key, el.dataset.name || key);
    const cleanReason = reason ? BT.uxShopLockText(reason) : '';
    const hint = cleanReason
      ? (BT.isEn() ? cleanReason + '. ' : cleanReason + '。') + t('想马上拿到这朵花，最快方式是用下方实验室培育路线直接种出花朵。')
      : t('这是一粒锁定种子。除了提升等级解锁购买，你也可以先在实验室用两位亲本直接培育出花朵，培育收获后即可解锁它的种子购买资格。');
    BT.openSourceGuide({ kind: 'flower', key, name: BT.uxFlowerName(key, nm), missingHint: hint }, { reset: true });
  };
  BT.actions['shop-search-guide'] = (el) => {
    const q = (el.dataset.query || '').trim();
    const m = matchFlowerKeyByZh(q);
    if (m) {
      BT.openSourceGuide({ kind: 'flower', key: m, name: BT.uxFlowerName(m, q), missingHint: t('「{0}」在商店中没有直接现货。以下为你整理出的全部获取途径（推荐优先看「实验室培育合成」）：', [BT.uxFlowerName(m, q)]) }, { reset: true });
      return;
    }
    // 模糊匹配花名
    const fuzzy = Object.keys(CAT.flowers).find((k) => CAT.flowers[k].name.includes(q) || q.includes(CAT.flowers[k].name));
    if (fuzzy) {
      BT.openSourceGuide({ kind: 'flower', key: fuzzy, name: BT.uxFlowerName(fuzzy), missingHint: t('根据你搜索的关键词，为你匹配到花种「{0}」，以下是它的获取方式：', [BT.uxFlowerName(fuzzy)]) }, { reset: true });
      return;
    }
    BT.openSourceGuide({ kind: 'item', key: q.startsWith('affinity_') || q.startsWith('element_') ? q : 'pollen_stabilizer', name: q }, { reset: true });
    toast(t('未识别到同名花种，已打开材料来源说明，也可去「花市」或「图鉴」查找'), false);
  };
  BT.actions['sg-recipe-shortages'] = (el) => {
    const b = guideBreeding();
    const r = (b.recipes || [])[Number(el.dataset.idx)];
    if (!r) return;
    const shorts = BT.labShortages({
      a: r.parentAKey, b: r.parentBKey, affinity: r.affinityKey || null,
      items: [], elementsMap: countMap(r.elements || []),
    });
    const offNm = BT.uxFlowerName(r.offspringKey, r.offspringName);
    if (shorts.length) BT.openShortagesGuide(shorts, offNm);
  };

  // 商店锁定种子拦截：不再只弹一行 toast，而是打开完整获取途径
  BT.actions['shop-buy-modal'] = (el) => {
    const key = el.dataset.key || '';
    const it = BT.shopItem(key);
    if (it && it.itemType === 'SEED' && it.unlocked === false) {
      const fk = it.flowerKey || key.replace(/^seed_/, '');
      const cleanReason = BT.uxShopLockText(it.lockReason || '');
      BT.openSourceGuide({
        kind: 'flower', key: fk, name: BT.uxFlowerName(fk, it.flowerName),
        missingHint: cleanReason + (cleanReason.endsWith('。') || cleanReason.endsWith('.') ? '' : (BT.isEn() ? '. ' : '。')) + t('你仍然可以通过实验室培育先获得花朵，无需干等解锁。'),
      }, { reset: true });
      return;
    }
    BT.openModal({ type: 'buyItem', key, qty: 1 });
  };
  BT.actions['shop-buy-modal']._uxOverride = true;

  // 购买确认弹窗也使用中英文本地化花名/描述
  BT.modals.buyItem = function (m) {
    const it = BT.shopItem(m.key);
    if (!it) return '';
    const isPot = it.itemType === 'FLOWER_POT';
    const qty = m.qty || 1;
    const unit = Number(it.price || 0);
    const bal = it.currency === 'stardust' ? Number((V() && V().wallet && V().wallet.stardust) || 0) : Number((V() && V().wallet && V().wallet.coins) || 0);
    const total = unit * qty;
    const name = isPot ? BT.potName(it.key) : (it.itemType === 'BLOOM' && it.flowerKey ? BT.uxFlowerName(it.flowerKey) : (it.itemType === 'SEED' ? seedDisplayName(it) : BT.uxShopText(it.name)));
    const desc = isPot ? BT.potDesc(it.key) : BT.uxShopText(BT.shopItemDesc(it));
    const body = `<div style="text-align:center;margin-bottom:14px">
        <div style="height:100px;display:grid;place-items:center">${isPot ? `<img src="${BT.potImg(it.key)}" style="max-height:96px" alt="" />` : it.flowerKey ? BT.avatar(it.flowerKey, { size: 88 }) : shopCardArt(it, name)}</div>
        <div style="font-weight:700;font-size:18px;color:var(--bt-gold-bright)">${esc(name)}</div>
        <p class="bt-muted" style="font-size:12.5px;margin-top:6px">${esc(desc || '')}</p>
      </div>
      ${!isPot ? `<div class="bt-between" style="justify-content:center;gap:12px;margin:12px 0;flex-wrap:wrap">
        <button type="button" class="bt-btn" data-ga="buy-qty" data-delta="-1" ${qty <= 1 ? 'disabled' : ''}>−</button>
        <b style="font-size:22px;min-width:40px;text-align:center">${qty}</b>
        <button type="button" class="bt-btn" data-ga="buy-qty" data-delta="1">＋</button>
        <button type="button" class="bt-btn bt-btn-sm" data-ga="buy-qty-set" data-qty="5">×5</button>
      </div>` : ''}
      <div class="bt-card" style="padding:12px 16px;background:rgba(0,0,0,.2)">
        <div class="bt-between"><span class="bt-muted">${t('总价')}</span><b class="bt-gold-text">${it.currency === 'stardust' ? '✦' : BT.curSymbol('coins')} ${BT.num(total)} ${it.currency === 'stardust' ? t('星辰') : t('金币')}</b></div>
        <div class="bt-between" style="margin-top:6px;font-size:12px"><span class="bt-muted">${t('当前余额')}</span><span class="${bal < total ? 'bt-badge bt-badge-danger' : ''}">${BT.num(bal)}</span></div>
        ${bal < total ? `<p class="sg-lack" style="font-size:12px;margin:8px 0 0">${t('余额不足，可通过完成订单与任务赚取金币，或用下方「星辰兑换金币」补充。')}</p>` : ''}
      </div>`;
    const footBtns = `<button type="button" class="bt-btn" data-ga="close-modal">${t('取消')}</button>` +
      (bal < total
        ? (it.currency === 'stardust' ? `<button type="button" class="bt-btn bt-btn-primary" data-ga="sg-go-tasks">📋 ${t('去做任务赚星辰')}</button>` : `<button type="button" class="bt-btn bt-btn-primary" data-ga="sg-exchange-from-buy">✦ ${t('去兑换金币')}</button>`)
        : `<button type="button" class="bt-btn bt-btn-primary bt-btn-lg" data-ga="shop-buy-confirm" data-key="${esc(it.key)}" data-qty="${qty}">${t('确认购买')}</button>`);
    return BT.modalShell(t('确认购买'), body, footBtns);
  };
  BT.actions['sg-exchange-from-buy'] = () => { BT.actions['open-exchange-modal'](); };

  // 兑换金币防 NaN / 超限
  BT.actions['do-exchange'] = async () => {
    const input = document.getElementById('bt-exch-amount');
    const raw = input ? String(input.value || '').trim() : '';
    const amount = Number(raw);
    if (!raw || !Number.isFinite(amount) || amount <= 0 || !Number.isInteger(amount)) {
      toast(t('请输入 1~20 之间的整数兑换数量'), true);
      return;
    }
    if (amount > 20) {
      toast(t('单次最多兑换 20 星辰（受每日兑换上限限制）'), true);
      if (input) input.value = '20';
      return;
    }
    BT.closeModal();
    await BT.act(() => BT.api('POST', '/economy/exchange', { from: 'stardust', to: 'coins', amount }), t('兑换成功'));
  };

  // 配方填入时若从父本/亲和剂打开下钻，返回体验一致（无需额外处理）

  // 静默失败/无反馈按钮兜底提示
  function wrapActionWithGuard(actionName, emptyCheck, msgZh) {
    const orig = BT.actions[actionName];
    if (typeof orig !== 'function' || orig._uxGuarded) return;
    const wrapped = async function (el, ev) {
      try {
        const empty = emptyCheck(el);
        if (empty) { toast(t(msgZh), true); return false; }
        return await orig.apply(this, arguments);
      } catch (err) {
        toast(BT.friendlyError(err), true);
        return false;
      }
    };
    wrapped._uxGuarded = true;
    BT.actions[actionName] = wrapped;
  }

  // 通用 action 分发兜底：包裹 BT.actions 全部 handler，捕获未处理异常并展示友好中文，而非控制台静默报错
  const _origDispatch = BT.actions;
  // 在 game-core 点击分发 catch 已调用 BT.friendlyError，这里补齐常见空输入守卫
  setTimeout(() => {
    // 留言/赠种/赠花/改名等输入校验守卫
    const guardSelectors = [
      { act: 'visit-send-msg', ids: ['visit-msg-input', 'bt-visit-msg'], sel: '[data-visit-msg], #visit-msg-input, textarea.bt-input', msg: '请先输入留言内容再发送，好友才能看到你的问候。' },
      { act: 'seed-gift-code', ids: ['seed-gift-id', 'gift-seed-id'], sel: 'input[type="text"]', msg: '请先选择或填写要赠出的种子，再生成赠种码。' },
    ];
    guardSelectors.forEach((g) => {
      const orig = BT.actions[g.act];
      if (typeof orig !== 'function' || orig._uxGuarded) return;
      const w = async function (el, ev) {
        const modalEl = document.querySelector('#bt-modal-root .bt-modal') || document;
        const inputs = Array.from(modalEl.querySelectorAll('input, textarea, select'));
        const relevant = inputs.filter((i) => i.offsetParent !== null && i.type !== 'button' && i.type !== 'submit');
        const hasVal = relevant.some((i) => String(i.value || '').trim().length > 0 || (i.tagName === 'SELECT' && i.value));
        if (!hasVal) { toast(t(g.msg), true); return false; }
        try { return await orig.apply(this, arguments); } catch (err) { toast(BT.friendlyError(err), true); }
      };
      w._uxGuarded = true;
      BT.actions[g.act] = w;
    });
  }, 0);

  // 升级配方列表渲染器（供增强 CrossTab 内嵌展示）
  BT.renderEnhancedRecipeList = function (b) {
    const s = guideShop();
    const list = b.recipes || [];
    const offName = (r) => BT.uxFlowerName(r.offspringKey, r.offspringName);
    return `<div class="bt-card lab-recipe-panel">
      <div class="bt-card-head" style="padding:14px 16px 10px">
        <h3 class="bt-card-title" style="font-size:15px">📜 ${t('已解锁培育配方')}</h3>
        <span class="bt-badge">${list.length} ${t('种')}</span>
      </div>
      <div class="bt-card-pad lab-recipe-list" style="padding:0 14px 14px;max-height:780px;overflow-y:auto">
        ${list.length ? `<div class="lab-recipe-items">
          ${list.map((r, idx) => {
            const shorts = BT.labShortages({
              a: r.parentAKey, b: r.parentBKey, affinity: r.affinityKey || null,
              items: [], elementsMap: countMap(r.elements || []),
            });
            const ok = shorts.length === 0;
            const qa = bloomQty(b, r.parentAKey), qb = bloomQty(b, r.parentBKey);
            const affNm = r.affinityKey ? itemNameOf(b, s, r.affinityKey) : '';
            const elemsHtml = (r.elements || []).map((e) => {
              const info = (b.elements || []).find((x) => x.key === e);
              const ikey = (info && info.itemKey) || ('element_' + e);
              const nm = (info && t(info.name)) || itemNameOf(b, s, ikey);
              return `<button type="button" class="sg-mini-chip" data-ga="sg-open-item" data-key="${esc(ikey)}" data-name="${esc(nm)}">${esc(nm)}</button>`;
            }).join('');
            return `<div class="sg-recipe-card ${ok ? 'is-ready' : 'is-short'}">
              <div class="sg-rc-head">
                <div class="sg-rc-off">
                  <span class="sg-rc-art">${BT.avatar(r.offspringKey, { size: 30 })}</span>
                  <div>
                    <div class="sg-rc-offname">${esc(offName(r))}</div>
                    <div class="sg-rc-status ${ok ? 'sg-ok' : 'sg-warn'}">${ok ? '✓ ' + t('材料齐备') : t('缺 {0} 项材料', [shorts.length])}</div>
                  </div>
                </div>
                <span class="sg-rc-quick" style="font-size:10.5px;color:var(--bt-muted)">${ok ? '' : t('点击查看缺料来源')}</span>
              </div>
              <div class="sg-rc-parents">
                <button type="button" class="sg-pchip ${qa > 0 ? '' : 'lack'}" data-ga="sg-open-flower" data-key="${esc(r.parentAKey)}">
                  <span>${BT.avatar(r.parentAKey, { size: 22 })}</span><span>${esc(BT.uxFlowerName(r.parentAKey, r.parentAName))}</span>
                  <b class="${qa > 0 ? 'sg-ok' : 'sg-lack'}">${qa}</b>
                </button>
                <span class="sg-rc-x">×</span>
                <button type="button" class="sg-pchip ${qb > 0 ? '' : 'lack'}" data-ga="sg-open-flower" data-key="${esc(r.parentBKey)}">
                  <span>${BT.avatar(r.parentBKey, { size: 22 })}</span><span>${esc(BT.uxFlowerName(r.parentBKey, r.parentBName))}</span>
                  <b class="${qb > 0 ? 'sg-ok' : 'sg-lack'}">${qb}</b>
                </button>
              </div>
              ${r.affinityKey || elemsHtml ? `<div class="sg-rc-meta">
                ${r.affinityKey ? `<button type="button" class="sg-mini-chip sg-chip-gold ${ownedOfItem(b, s, r.affinityKey) > 0 ? '' : 'is-lack'}" data-ga="sg-open-item" data-key="${esc(r.affinityKey)}" data-name="${esc(affNm)}">${t('亲和剂：{0}（有{1}）', [affNm, ownedOfItem(b, s, r.affinityKey)])}</button>` : ''}
                ${elemsHtml}
              </div>` : ''}
              ${!ok ? `<button type="button" class="sg-rc-short-btn" data-ga="sg-recipe-shortages" data-idx="${idx}">⚠️ ${t('缺少：{0} · 点我看怎么获得 ›', [shorts.map((x) => x.name).join('、')])}</button>` : ''}
              <div class="sg-rc-actions">
                <button type="button" class="bt-btn bt-btn-xs" data-ga="lab-use-recipe" data-idx="${idx}" data-a="${esc(r.parentAKey)}" data-b="${esc(r.parentBKey)}">${t('填入配方')}</button>
                <button type="button" class="bt-btn bt-btn-xs ${ok ? 'bt-btn-primary' : ''}" data-ga="lab-recipe-cross" data-idx="${idx}">${ok ? '🧬 ' + t('一键培育') : '🔍 ' + t('查缺并培育')}</button>
              </div>
            </div>`;
          }).join('')}
        </div>` : `<div class="bt-empty">${t('培育新品种即可解锁更多配方记录；也可先去花园种下基础花并收获，再来探索配方。')}</div>`}
      </div>
    </div>`;
  };
})();

// ==========================================================================
// 背包快捷中心（与 iOS 对齐）：金币星尘钱包 + 8 格快捷入口 + 图标宫格 + 固定详情卡
// 内嵌花种图鉴与场景图鉴，并集成「花屿写真」明信片拍摄
// ==========================================================================
(function () {
  const BT = window.BT;
  if (!BT) return;
  const t = BT.t;
  const esc = BT.esc;

  const BAG = {
    tab: 'items',
    cat: 'ALL',
    selItemId: null,
    selFlowerKey: null,
    codexRarity: 'ALL',
    selScene: null,
    itemsCache: null,
    fetching: false,
    codexFetching: false,
    photo: { style: 0, zone: 'main' },
  };

  const CATS = [
    ['ALL', '全部'],
    ['SEED', '种子'],
    ['FERT', '肥料'],
    ['MAT', '材料'],
    ['FLOWER_POT', '花盆'],
    ['DECORATION', '装饰'],
  ];

  const SHORTCUTS = [
    { key: 'shop', icon: '🛒', label: '购物', bg: 'linear-gradient(135deg,#2f8f61,#15543b)' },
    { key: 'recharge', icon: '💳', label: '充值', bg: 'linear-gradient(135deg,#9371d6,#5a3e9e)' },
    { key: 'photo', icon: '📷', label: '花屿写真', bg: 'linear-gradient(135deg,#4b9fd6,#295f99)' },
    { key: 'checkin', icon: '🎁', label: '签到', bg: 'linear-gradient(135deg,#ef8576,#bd473c)' },
  ];

  function rarityOf(key) {
    try { return typeof flowerSpeciesRarity === 'function' ? flowerSpeciesRarity(key) : undefined; } catch (_) { return undefined; }
  }

  function speciesPool() {
    const pool = [];
    try { if (typeof BT.serverSpeciesList === 'function') pool.push(...BT.serverSpeciesList()); } catch (_) {}
    try { for (const f of BT.codexList()) if (!pool.some((x) => (x.key || x.flowerKey) === f.key)) pool.push(f); } catch (_) {}
    return pool.map((f) => ({ key: f.key || f.flowerKey, name: f.name, rarity: f.rarity || rarityOf(f.key) }));
  }

  function matchFlowerKey(item) {
    const key = String(item.itemKey || '');
    const pool = speciesPool().filter((f) => f.key).sort((a, b) => String(b.key).length - String(a.key).length);
    const direct = pool.find((f) => f.key === key);
    if (direct) return direct.key;
    const sub = pool.find((f) => String(f.key).length >= 4 && key.indexOf(f.key) !== -1);
    if (sub) return sub.key;
    if (item.name) {
      const byName = pool.find((f) => f.name && f.name === item.name);
      if (byName) return byName.key;
      try {
        const byLocal = pool.find((f) => BT.flowerTitle(f.key, f.name) === item.name);
        if (byLocal) return byLocal.key;
      } catch (_) {}
    }
    return null;
  }

  function isGardenFertItem(it) {
    if (Number(it.effectSeconds || 0) > 0) return true;
    return ['fertilizer_growth', 'fertilizer_bloom', 'basic_fertilizer'].includes(it.itemKey);
  }

  function catKeyForItem(it) {
    const tp = it.itemType || '';
    if (tp === 'FERTILIZER') return isGardenFertItem(it) ? 'FERT' : 'MAT';
    return tp;
  }

  function typeHint(entryOrType) {
    const ck = typeof entryOrType === 'string' ? entryOrType : entryOrType.catKey;
    switch (ck) {
      case 'SEED': return t('播种时拖入花盆即可使用');
      case 'FERT': return t('可用于花田施肥，缩短作物剩余生长时间');
      case 'MAT': return t('实验室育种与杂交配方使用的催化材料');
      case 'FLOWER_POT': return t('花盆样式已解锁，可重复摆放');
      case 'DECORATION': return t('摆放在花园场景中提升美观度');
      default: return '';
    }
  }

  function stableHash(str) {
    let h = 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
    return h;
  }

  const DECO_ARTS = ['DecorLantern', 'DecorFountain', 'DecorStatue', 'DecorWindChime', 'DecorButterflyArch', 'DecorFireflyJar', 'DecorFlowerCart', 'DecorScarecrow'];
  function decoArtName(entry) {
    const raw = `${entry.itemKey || ''} ${entry.name || ''}`.toLowerCase();
    if (/灯|lamp|lantern/.test(raw)) return 'DecorLantern';
    if (/泉|喷|fountain/.test(raw)) return 'DecorFountain';
    if (/像|雕|statue/.test(raw)) return 'DecorStatue';
    if (/铃|chime/.test(raw)) return 'DecorWindChime';
    if (/拱|arch/.test(raw)) return 'DecorButterflyArch';
    if (/瓶|萤|jar/.test(raw)) return 'DecorFireflyJar';
    if (/车|露台|花架|cart/.test(raw)) return 'DecorFlowerCart';
    if (/稻草|scarecrow/.test(raw)) return 'DecorScarecrow';
    if (/樱|花树|blossom/.test(raw)) return 'DecorFlowerCart';
    return DECO_ARTS[stableHash(entry.itemKey || entry.id) % DECO_ARTS.length];
  }

  function bottleSvg(size, c1, c2, sym) {
    const s = Math.round(size * 0.92);
    const gid = 'bf' + c1.slice(1) + c2.slice(1);
    const glyph = sym === 'bolt'
      ? '<path d="M21 15 L14 25 L19 25 L17 33 L26 22 L21 22 Z" fill="#fff"/>'
      : sym === 'flower'
        ? '<circle cx="20" cy="21" r="3" fill="#fff"/><circle cx="20" cy="28" r="3" fill="#fff"/><circle cx="16.5" cy="24.5" r="3" fill="#fff"/><circle cx="23.5" cy="24.5" r="3" fill="#fff"/><circle cx="20" cy="24.5" r="2" fill="#f6c445"/>'
        : '<path d="M20 19 C14 20 13 27 20 30 C27 27 26 20 20 19Z" fill="#fff"/>';
    return `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
      <rect x="15" y="3" width="10" height="5" rx="1.5" fill="#6b4c30"/>
      <rect x="17" y="8" width="6" height="4" fill="${c2}"/>
      <rect x="11" y="11" width="18" height="25" rx="6" fill="url(#${gid})" stroke="rgba(255,255,255,.6)" stroke-width="1.4"/>
      <rect x="13.5" y="14" width="2.5" height="16" rx="1.2" fill="rgba(255,255,255,.35)"/>
      ${glyph}
    </svg>`;
  }

  function materialBadgeHtml(entry, size) {
    const raw = `${entry.itemKey || ''} ${entry.name || ''}`.toLowerCase();
    let icon = '🧪';
    let bg = 'linear-gradient(135deg,#52bfa8,#278470)';
    if (/月华|moon/.test(raw)) { icon = '🌙'; bg = 'linear-gradient(135deg,#8f87f2,#5749b8)'; }
    else if (/星辉|星|star/.test(raw)) { icon = '✨'; bg = 'linear-gradient(135deg,#bf8cfa,#7547c2)'; }
    else if (/古籍|残页|配方|书|page/.test(raw)) { icon = '📜'; bg = 'linear-gradient(135deg,#d1a05c,#8f6126)'; }
    else if (/券|票|ticket/.test(raw)) { icon = '🎫'; bg = 'linear-gradient(135deg,#9a7af0,#6147bc)'; }
    else if (/晨光|日|sun/.test(raw)) { icon = '☀️'; bg = 'linear-gradient(135deg,#fabc52,#d67b26)'; }
    else if (/暮色|暮|影/.test(raw)) { icon = '🌘'; bg = 'linear-gradient(135deg,#6b75e0,#3b4299)'; }
    else if (/亲和|affinity|心/.test(raw)) { icon = '💗'; bg = 'linear-gradient(135deg,#f5859e,#c2436b)'; }
    else if (/霜|冰|雪|ice/.test(raw)) { icon = '❄️'; bg = 'linear-gradient(135deg,#7acdf5,#3885cc)'; }
    else if (/晶|钻|gem|石/.test(raw)) { icon = '💎'; bg = 'linear-gradient(135deg,#5cd1d6,#29909e)'; }
    else {
      const pool = [['🧪', 'linear-gradient(135deg,#52bfa8,#278470)'], ['🌿', 'linear-gradient(135deg,#75c66b,#3d8a42)'], ['💧', 'linear-gradient(135deg,#61aef5,#3373cc)'], ['🔶', 'linear-gradient(135deg,#eb9952,#b25a33)']];
      const p = pool[stableHash(entry.itemKey || entry.id) % pool.length];
      icon = p[0]; bg = p[1];
    }
    const px = Math.round(size * 0.95);
    return `<span style="width:${px}px;height:${px}px;border-radius:10px;background:${bg};display:inline-flex;align-items:center;justify-content:center;font-size:${Math.round(px * 0.5)}px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)">${icon}</span>`;
  }

  function collectItems() {
    const raw = (BAG.itemsCache || (view && view.inventory && view.inventory.items) || []).filter((it) => Number(it.quantity) > 0);
    const invMap = {};
    raw.forEach((it) => {
      const ck = catKeyForItem(it);
      const kp = (it.itemKey && it.itemKey.length) ? it.itemKey : (it.name || 'unknown');
      const id = `${ck}|${kp}`;
      if (invMap[id]) {
        invMap[id].quantity += Number(it.quantity) || 0;
      } else {
        invMap[id] = {
          id,
          itemType: it.itemType || '',
          catKey: ck,
          itemKey: it.itemKey || '',
          name: it.name || it.itemKey || '',
          description: it.description || '',
          quantity: Number(it.quantity) || 0,
          flowerKey: ck === 'SEED' ? matchFlowerKey(it) : null,
          exclusive: false,
          grade: null,
        };
      }
    });
    const out = Object.values(invMap);
    const seedGroups = {};
    ((view && view.breeding && view.breeding.seeds) || []).forEach((sd) => {
      if (sd.consumedAt) return;
      const gk = `${sd.speciesKey}|${sd.grade || ''}`;
      if (!seedGroups[gk]) seedGroups[gk] = { flowerKey: sd.speciesKey, name: sd.speciesName, grade: sd.grade || '', count: 0, firstId: sd.id, gk };
      seedGroups[gk].count++;
    });
    Object.values(seedGroups).forEach((g) => {
      out.push({
        id: `xseed|${g.gk}`,
        itemType: 'SEED',
        catKey: 'SEED',
        itemKey: g.flowerKey,
        flowerKey: g.flowerKey,
        name: BT.flowerTitle(g.flowerKey, g.name),
        description: t('专属培育种子，播种后保留独特基因与品级。') + (g.grade ? ` · ${BT.gradeName(g.grade)}` : ''),
        quantity: g.count,
        exclusive: true,
        grade: g.grade || null,
        seedId: g.firstId,
        groupKey: g.gk,
      });
    });
    const rank = (ck) => ({ SEED: 0, FERT: 1, MAT: 2, FLOWER_POT: 3, DECORATION: 4 }[ck] ?? 5);
    out.sort((a, b) => {
      const ra = rank(a.catKey);
      const rb = rank(b.catKey);
      if (ra !== rb) return ra - rb;
      return b.quantity - a.quantity;
    });
    return out;
  }

  function itemIconHtml(entry, size, forDetail) {
    if (entry.itemType === 'FLOWER_POT') {
      return `<img src="${BT.potImg(entry.itemKey)}" style="width:${size}px;height:${size + 2}px;object-fit:contain;display:block" alt="" draggable="false">`;
    }
    if (entry.catKey === 'SEED' && entry.flowerKey) {
      return `<span style="display:inline-flex;align-items:center;justify-content:center">${BT.avatar(entry.flowerKey, { size: Math.round(size * 0.92), rarity: rarityOf(entry.flowerKey), grade: entry.grade || undefined })}</span>`;
    }
    if (entry.itemType === 'DECORATION') {
      const art = decoArtName(entry);
      return `<img src="./assets/decor/${art}.png" style="width:${size + 4}px;height:${size + 4}px;object-fit:contain;display:block" alt="" draggable="false">`;
    }
    if (entry.catKey === 'FERT') {
      if (entry.itemKey === 'fertilizer_bloom' || /盛放|精华/.test(entry.name)) return bottleSvg(size, '#fa95b8', '#c7427a', 'flower');
      if (entry.itemKey === 'fertilizer_growth' || /速生/.test(entry.name)) return bottleSvg(size, '#57c2f5', '#2475cc', 'bolt');
      return bottleSvg(size, '#7bd690', '#33945c', 'leaf');
    }
    if (entry.catKey === 'MAT') return materialBadgeHtml(entry, size);
    return bottleSvg(size, '#57c2f5', '#2475cc', 'leaf');
  }

  function catTitle(catKey) {
    const found = CATS.find((c) => c[0] === catKey);
    return t(found ? found[1] : '物品');
  }

  function quickActionFor(entry) {
    if (entry.itemType === 'SEED') return { action: 'sow-item', label: t('去播种') };
    if (entry.itemType === 'FLOWER_POT') return { action: 'place-pots', label: t('去摆放') };
    if (entry.itemType === 'DECORATION') return { action: 'place-decor', label: t('去摆放装饰') };
    return null;
  }

  function walletHtml() {
    const w = (view && view.wallet) || {};
    return `<div class="bag-wallet">
      <div class="bag-w-metric">
        <span class="bag-w-icon" style="color:#f5c84c">●</span>
        <div><div class="bag-w-label">${t('金币')}</div><div class="bag-w-val">${BT.num(w.coins || 0)}</div></div>
      </div>
      <div class="bag-w-div"></div>
      <div class="bag-w-metric">
        <span class="bag-w-icon" style="color:#c5b0ff">✦</span>
        <div><div class="bag-w-label">${t('星辰')}</div><div class="bag-w-val">${BT.num(w.stardust || 0)}</div></div>
      </div>
    </div>`;
  }

  function shortcutsHtml() {
    return `<div class="bag-shortcuts">${SHORTCUTS.map((s) => `<button type="button" class="bag-sc-btn" data-ga="bag-shortcut" data-act="${s.key}" data-testid="bag-sc-${s.key}">
      <span class="bag-sc-ic" style="background:${s.bg}">${s.icon}</span><span class="bag-sc-label">${t(s.label)}</span>
    </button>`).join('')}</div>`;
  }

  function itemDetailHtml(entry) {
    const qa = quickActionFor(entry);
    const meta = entry.itemType === 'FLOWER_POT'
      ? `${t('已解锁')} · ${catTitle(entry.catKey)}`
      : `${t('持有 {0}', [entry.quantity])} · ${entry.exclusive ? t('专属种子') : catTitle(entry.catKey)}`;
    return `<div class="bag-detail" data-testid="bag-detail-card">
      <div class="bag-detail-top">
        <div class="bag-detail-icon">${itemIconHtml(entry, 42, true)}</div>
        <div style="min-width:0;flex:1">
          <div class="bag-detail-name">${esc(entry.name)}</div>
          <div class="bag-detail-meta">${esc(meta)}</div>
        </div>
        ${qa ? `<button type="button" class="bag-detail-btn" data-ga="bag-item-do" data-act="${qa.action}" data-id="${esc(entry.id)}" data-testid="bag-detail-action">${qa.label}</button>` : ''}
      </div>
      <div class="bag-detail-desc">${esc(entry.description || typeHint(entry))}</div>
    </div>`;
  }

  function itemsTabHtml() {
    const all = collectItems();
    const visCats = CATS.filter(([k]) => k === 'ALL' || all.some((x) => x.catKey === k));
    const activeCat = visCats.some(([k]) => k === BAG.cat) ? BAG.cat : 'ALL';
    const filtered = activeCat === 'ALL' ? all : all.filter((x) => x.catKey === activeCat);
    const selected = filtered.find((x) => x.id === BAG.selItemId) || filtered[0] || null;
    const catBar = `<div class="bag-cat-bar">${visCats.map(([k, label]) => {
      const cnt = k === 'ALL' ? all.length : all.filter((x) => x.catKey === k).length;
      return `<button type="button" class="bag-cat-chip ${activeCat === k ? 'active' : ''}" data-ga="bag-cat" data-cat="${k}">${t(label)} <span style="opacity:.78;font-size:11px">${cnt}</span></button>`;
    }).join('')}</div>`;
    const grid = filtered.length
      ? `<div class="bag-item-grid">${filtered.map((it) => {
          const sel = selected && selected.id === it.id;
          const badge = it.itemType === 'FLOWER_POT' ? '' : `<span class="bag-qty">×${it.quantity}</span>`;
          return `<button type="button" class="bag-cell ${sel ? 'selected' : ''}" data-ga="bag-select-item" data-id="${esc(it.id)}" title="${esc(it.name)}" aria-label="${esc(it.name)}" data-testid="bag-item-cell">${itemIconHtml(it, 36, false)}${badge}</button>`;
        }).join('')}</div>`
      : `<div class="bag-empty">${t('这个分类暂时没有物品')}<div style="margin-top:8px;font-size:12px">${t('点击上方「购物」前往商店补充道具吧')}</div></div>`;
    return `${walletHtml()}${shortcutsHtml()}${catBar}<div class="bag-mid-scroll">${grid}</div>${selected ? itemDetailHtml(selected) : ''}`;
  }

  function codexTabHtml() {
    if (window.BT && typeof BT.renderPrideCodex === 'function') return BT.renderPrideCodex({ embedded: true });
    const list = BT.codexList();
    const rf = BAG.codexRarity;
    const filtered = list.filter((f) => rf === 'ALL' || f.rarity === rf || (rf === 'LEGENDARY' && f.rarity === 'DIAMOND'));
    const rarities = [['ALL', '全部'], ['COMMON', '普通'], ['UNCOMMON', '高级'], ['RARE', '稀有'], ['LEGENDARY', '传说/钻石']];
    const selected = filtered.find((f) => f.key === BAG.selFlowerKey) || filtered.find((f) => f.discovered) || filtered[0] || null;
    const rBar = `<div class="bag-rarity-bar">${rarities.map(([k, l]) => `<button type="button" class="bag-cat-chip ${rf === k ? 'active' : ''}" data-ga="bag-codex-rarity" data-rarity="${k}">${t(l)}</button>`).join('')}</div>`;
    const grid = filtered.length
      ? `<div class="bag-item-grid">${filtered.map((f) => {
          const sel = selected && selected.key === f.key;
          return `<button type="button" class="bag-cell ${sel ? 'selected' : ''} ${f.discovered ? '' : 'undiscovered'}" data-ga="bag-select-flower" data-key="${esc(f.key)}" title="${esc(f.discovered ? (f.name || f.key) : t('尚未发现'))}" data-testid="bag-codex-cell">
            <span class="bag-cell-ic">${f.discovered ? BT.avatar(f.key, { size: 38, rarity: f.rarity }) : '<span style="font-size:27px;color:#7f8878;line-height:1">?</span>'}</span>
            ${f.discovered ? '<span class="bag-qty" style="background:rgba(30,120,70,.92)">✓</span>' : ''}
          </button>`;
        }).join('')}</div>`
      : `<div class="bag-empty">${t('图鉴数据加载中，请稍候…')}</div>`;
    let detail = '';
    if (selected) {
      const title = selected.discovered ? BT.flowerTitle(selected.key, selected.name) : t('尚未发现');
      const desc = selected.discovered ? (selected.description || '') : t('在花园中培育或收获后点亮图鉴记录。');
      const ownedCount = ownedSeedsForSpecies(selected.key).length;
      const canPlant = ownedCount > 0;
      detail = `<div class="bag-detail" data-testid="bag-codex-detail">
        <div class="bag-detail-top">
          <div class="bag-detail-icon">${selected.discovered ? BT.avatar(selected.key, { size: 44, rarity: selected.rarity }) : '<span style="font-size:24px">❔</span>'}</div>
          <div style="min-width:0;flex:1">
            <div class="bag-detail-name">${esc(title)}</div>
            <div class="bag-detail-meta">⏱ ${esc(BT.longDur(Number(selected.growSeconds || 0)))}</div>
          </div>
          ${canPlant ? `<button type="button" class="bag-detail-btn" data-ga="bag-codex-plant" data-key="${esc(selected.key)}">${t('去种下')}</button>` : `<button type="button" class="bag-detail-btn ghost" data-ga="bag-go-seed-shop">${t('去种子铺')}</button>`}
        </div>
        <div class="bag-detail-desc">${esc(desc)}</div>
      </div>`;
    }
    return `${rBar}<div class="bag-mid-scroll">${grid}</div>${detail}`;
  }

  function scenesTabHtml() {
    let world = { level: 1, tier: 1, tierInfo: { name: '初芽' } };
    try { world = sceneWorldInfo(view); } catch (_) {}
    if (!BAG.selScene) BAG.selScene = { zone: (BT.state && BT.state.zone) || 'main', tier: world.tier };
    let selDef = SCENE_TIERS.find((d) => d.tier === BAG.selScene.tier) || SCENE_TIERS[0];
    const selZone = BAG.selScene.zone;
    const selMeta = SCENE_EFFECTS[selZone] || SCENE_EFFECTS.main;
    const unlocked = selDef.minLevel <= world.level || selDef.tier <= world.tier;
    const blocks = SCENE_ZONES.map((z) => {
      const meta = SCENE_EFFECTS[z] || SCENE_EFFECTS.main;
      const cards = SCENE_TIERS.map((def) => {
        const isUn = def.minLevel <= world.level || def.tier <= world.tier;
        const sel = selZone === z && selDef.tier === def.tier;
        return `<button type="button" class="bag-tier-card ${isUn ? '' : 'locked'} ${sel ? 'selected' : ''}" style="background-image:url('${sceneBackgroundUrl(z, def.tier)}')" data-ga="bag-select-scene" data-zone="${z}" data-tier="${def.tier}" title="${esc(sceneDisplayName(z, def.tier))}" data-testid="bag-scene-tier">
          <span class="bag-tier-tag">T${def.tier}</span>${isUn ? '' : '<span class="bag-tier-lock">🔒</span>'}
        </button>`;
      }).join('');
      return `<div class="bag-scene-zone"><div style="font-weight:700;font-size:13px;color:var(--bt-gold-bright)">${meta.icon || '🌿'} ${esc(t(SCENE_ZONE_TITLES[z] || z))}</div><div class="bag-scene-tiers">${cards}</div></div>`;
    }).join('');
    return `<div class="bag-mid-scroll">${blocks}</div>
      <div class="bag-detail" data-testid="bag-scene-detail">
        <div class="bag-detail-top">
          <div class="bag-detail-thumb" style="background-image:url('${sceneBackgroundUrl(selZone, selDef.tier)}')"></div>
          <div style="min-width:0;flex:1">
            <div class="bag-detail-name">${esc(t(sceneDisplayName(selZone, selDef.tier)))}</div>
            <div class="bag-detail-meta">Lv.${selDef.tier} ${esc(t(selDef.name))} · ${unlocked ? t('已解锁') : t('Lv.{0} 解锁', [selDef.minLevel])}</div>
          </div>
          ${unlocked ? `<button type="button" class="bag-detail-btn" data-ga="bag-go-zone" data-zone="${selZone}">${t('前往场景')}</button>` : ''}
        </div>
        <div class="bag-detail-desc">${esc(t(selMeta.tagline || ''))}</div>
      </div>`;
  }

  BT.modals.backpack = function () {
    let content = itemsTabHtml();
    if (BAG.tab === 'seeds') content = codexTabHtml();
    else if (BAG.tab === 'scenes') content = scenesTabHtml();
    const seg = `<div class="bt-seg bag-seg">
      <button type="button" class="bt-seg-btn ${BAG.tab === 'items' ? 'active' : ''}" data-ga="bag-tab" data-tab="items" data-testid="bag-tab-items">${t('背包')}</button>
      <button type="button" class="bt-seg-btn ${BAG.tab === 'seeds' ? 'active' : ''}" data-ga="bag-tab" data-tab="seeds" data-testid="bag-tab-seeds">${t('花种图鉴')}</button>
      <button type="button" class="bt-seg-btn ${BAG.tab === 'scenes' ? 'active' : ''}" data-ga="bag-tab" data-tab="scenes" data-testid="bag-tab-scenes">${t('场景图鉴')}</button>
    </div>`;
    return BT.modalShell(`${BAG.tab === 'items' ? '🎒 ' + t('我的背包') : BAG.tab === 'seeds' ? '🌺 ' + t('花种图鉴') : '🖼 ' + t('场景图鉴')}`, `${seg}${content}`);
  };

  function rerenderModal(keepScroll) {
    if (!BT.modal || BT.modal.type !== 'backpack') return;
    const prev = document.querySelector('.bt-bag-modal .bag-mid-scroll');
    const top = prev ? prev.scrollTop : 0;
    BT.renderModals();
    if (keepScroll) {
      const next = document.querySelector('.bt-bag-modal .bag-mid-scroll');
      if (next) next.scrollTop = top;
    }
  }

  function ensureCodexLoaded() {
    if (!BT.codexList().length && !BAG.codexFetching) {
      BAG.codexFetching = true;
      BT.api('GET', '/codex').then((res) => {
        if (res) { try { view.codex = res; } catch (_) {} }
      }).catch(() => {}).finally(() => { BAG.codexFetching = false; rerenderModal(false); });
    }
  }

  function setBagTab(tab) {
    BAG.tab = tab;
    if (tab === 'seeds') ensureCodexLoaded();
    rerenderModal(false);
  }

  async function loadFreshBagItems() {
    if (BAG.fetching) return;
    BAG.fetching = true;
    try {
      const [inv, wal] = await Promise.all([
        BT.api('GET', '/economy/inventory').catch(() => null),
        BT.api('GET', '/economy/wallet').catch(() => null),
      ]);
      if (inv && Array.isArray(inv.items)) {
        BAG.itemsCache = inv.items;
        try { view.inventory = Object.assign({}, view.inventory || {}, inv); } catch (_) {}
      }
      if (wal && wal.wallet) {
        try { view.wallet = wal.wallet; } catch (_) {}
        if (typeof BT.renderHUD === 'function') BT.renderHUD();
      }
    } finally {
      BAG.fetching = false;
      rerenderModal(true);
    }
  }

  BT.openBackpack = function (tab) {
    BAG.tab = ['items', 'seeds', 'scenes'].includes(tab) ? tab : 'items';
    BT.openModal({ type: 'backpack', sizeClass: 'lg bt-bag-modal' });
    if (BAG.tab === 'seeds') ensureCodexLoaded();
    loadFreshBagItems();
  };

  BT.actions['open-backpack'] = function (el) {
    BT.openBackpack((el && el.dataset && el.dataset.tab) || 'items');
  };

  const prevNavAction = BT.actions['nav'];
  BT.actions['nav'] = function (el) {
    if (el && el.dataset && el.dataset.target === 'backpack') {
      BT.openBackpack('items');
      return;
    }
    if (prevNavAction) return prevNavAction.apply(this, arguments);
    BT.go(el.dataset.target);
  };

  BT.actions['bag-tab'] = (el) => setBagTab(el.dataset.tab || 'items');
  BT.actions['bag-cat'] = (el) => { BAG.cat = el.dataset.cat || 'ALL'; BAG.selItemId = null; rerenderModal(false); };
  BT.actions['bag-select-item'] = (el) => { BAG.selItemId = el.dataset.id || null; rerenderModal(true); };
  BT.actions['bag-select-flower'] = (el) => { BAG.selFlowerKey = el.dataset.key || null; rerenderModal(true); };
  BT.actions['bag-codex-rarity'] = (el) => { BAG.codexRarity = el.dataset.rarity || 'ALL'; BAG.selFlowerKey = null; rerenderModal(false); };
  BT.actions['bag-select-scene'] = (el) => { BAG.selScene = { zone: el.dataset.zone, tier: Number(el.dataset.tier) || 1 }; rerenderModal(true); };

  BT.actions['bag-go-zone'] = (el) => {
    const zone = el.dataset.zone || 'main';
    BT.closeModal();
    BT.go('garden');
    if (typeof BT.switchZone === 'function') BT.switchZone(zone);
  };

  BT.actions['bag-codex-plant'] = (el) => {
    const key = el.dataset.key;
    const owned = ownedSeedsForSpecies(key)[0];
    BT.closeModal();
    if (owned) {
      BT.state.armedSeed = { kind: 'bag', seedId: owned.id, flowerKey: key, grade: owned.grade || null };
      BT.state.seedBagTab = 'seeds';
    } else {
      BT.state.armedSeed = null;
      BT.go('shop');
      return;
    }
    BT.state.tray = 'seeds';
    BT.state.decorKey = null;
    BT.go('garden');
    BT.renderContent();
  };

  BT.actions['bag-go-seed-shop'] = () => {
    BT.closeModal();
    BT.go('shop');
  };

  function goGardenWithTray(tray) {
    BT.closeModal();
    BT.state.tray = tray;
    if (tray === 'seeds') {
      const hasExclusive = ((view && view.breeding && view.breeding.seeds) || []).some((s) => !s.consumedAt);
      BT.state.seedBagTab = hasExclusive ? 'seeds' : 'species';
    }
    BT.go('garden');
    BT.renderContent();
  }

  function goRechargeShop() {
    BT.closeModal();
    BT.state.showGiftPacks = true;
    BT.go('shop');
    BT.renderContent();
    const jump = () => {
      const el = document.querySelector('.shop-gift-drawer') || document.getElementById('shop-gift-packs');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    setTimeout(jump, 260);
    setTimeout(jump, 1050);
  }

  BT.actions['bag-shortcut'] = (el) => {
    const act = el.dataset.act;
    if (act === 'shop') { BT.closeModal(); BT.go('shop'); }
    else if (act === 'recharge') goRechargeShop();
    else if (act === 'photo') BT.openModal({ type: 'bagPhotoStudio', sizeClass: 'lg' });
    else if (act === 'checkin') { BT.closeModal(); BT.go('checkin'); }
  };

  BT.actions['bag-item-do'] = (el) => {
    const id = el.dataset.id || '';
    const all = collectItems();
    const item = all.find((x) => x.id === id);
    if (!item) { goGardenWithTray('seeds'); return; }
    if (item.itemType === 'SEED') {
      BT.closeModal();
      if (item.exclusive) {
        BT.state.armedSeed = { kind: 'bag', seedId: item.seedId, flowerKey: item.flowerKey, grade: item.grade || null, groupKey: item.groupKey };
        BT.state.seedBagTab = 'seeds';
      } else if (item.flowerKey) {
        const owned = ownedSeedsForSpecies(item.flowerKey)[0];
        if (owned) {
          BT.state.armedSeed = { kind: 'bag', seedId: owned.id, flowerKey: item.flowerKey, grade: owned.grade || null };
          BT.state.seedBagTab = 'seeds';
        } else {
          BT.state.armedSeed = null;
        }
      } else {
        BT.state.armedSeed = null;
      }
      BT.state.tray = 'seeds';
      BT.state.decorKey = null;
      BT.go('garden');
      BT.renderContent();
    } else if (item.itemType === 'FLOWER_POT') {
      goGardenWithTray('pots');
    } else if (item.itemType === 'DECORATION') {
      goGardenWithTray('decor');
    }
  };

  // ---------------- 花屿写真：花园实景明信片（纯前端生成，可下载高清 PNG） ----------------
  const PHOTO_STYLES = [
    { name: '香槟雅金', bg: '#0d261d', line: '#e8c778', title: '#fff1cf', sub: '#d9c391' },
    { name: '森野晨光', bg: '#f6efdc', line: '#2d5c46', title: '#1f4a37', sub: '#5d6b52' },
    { name: '星夜秘境', bg: '#141c38', line: '#9fb8ff', title: '#e4ebff', sub: '#9fb8ff' },
  ];
  BAG.photo.zone = (BT.state && BT.state.zone) || 'main';

  BT.modals.bagPhotoStudio = function () {
    setTimeout(drawBagPhoto, 30);
    const stIdx = BAG.photo.style % PHOTO_STYLES.length;
    const zoneBtns = SCENE_ZONES.map((z) => `<button type="button" class="bt-seg-btn ${BAG.photo.zone === z ? 'active' : ''}" data-ga="bag-photo-zone" data-zone="${z}">${t(SCENE_ZONE_TITLES[z] || z)}</button>`).join('');
    const styleBtns = PHOTO_STYLES.map((s, i) => `<button type="button" class="bt-seg-btn ${stIdx === i ? 'active' : ''}" data-ga="bag-photo-style" data-style="${i}">${t(s.name)}</button>`).join('');
    const body = `<div style="display:flex;justify-content:center"><div style="width:fit-content;border-radius:14px;overflow:hidden;box-shadow:0 14px 34px rgba(0,0,0,.4);background:#0d261d;line-height:0">
        <canvas id="bag-photo-canvas" width="1080" height="760" style="width:auto;max-width:100%;max-height:min(42vh,380px);height:auto;display:block"></canvas>
      </div></div>
      <div style="margin-top:12px;display:flex;flex-direction:column;gap:10px">
        <div><div class="bt-muted" style="font-size:12px;margin-bottom:5px">${t('相纸主题')}</div><div class="bt-seg">${styleBtns}</div></div>
        <div><div class="bt-muted" style="font-size:12px;margin-bottom:5px">${t('拍摄场景')}</div><div class="bt-seg">${zoneBtns}</div></div>
        <div class="bt-muted" style="font-size:12px">${t('以当前花园场景实景冲洗明信片写真，可直接保存到本地相册。')}</div>
      </div>`;
    const foot = `<button type="button" class="bt-btn" data-ga="open-backpack">${t('返回背包')}</button>
      <button type="button" class="bt-btn bt-btn-primary" data-ga="bag-photo-save" data-testid="bag-photo-save">💾 ${t('保存高清写真')}</button>`;
    return BT.modalShell('📷 ' + t('花屿写真'), body, foot);
  };

  function drawBagPhoto() {
    const canvas = document.getElementById('bag-photo-canvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const st = PHOTO_STYLES[BAG.photo.style % PHOTO_STYLES.length];
    let tier = 1;
    try { tier = sceneWorldInfo(view).tier || 1; } catch (_) {}
    const zone = BAG.photo.zone || 'main';

    ctx.fillStyle = st.bg;
    ctx.fillRect(0, 0, 1080, 760);
    // 先画临时底色，图片加载后再绘制实景
    const drawArt = (img) => {
      ctx.save();
      roundRectPath(ctx, 34, 34, 1012, 576, 14);
      ctx.clip();
      if (img) {
        const iw = img.width || 1200;
        const ih = img.height || 800;
        const scale = Math.max(1012 / iw, 576 / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        ctx.drawImage(img, 34 + (1012 - dw) / 2, 34 + (576 - dh) / 2, dw, dh);
      } else {
        const g = ctx.createLinearGradient(0, 0, 1080, 760);
        g.addColorStop(0, '#2a5c47');
        g.addColorStop(1, '#10281e');
        ctx.fillStyle = g;
        ctx.fillRect(34, 34, 1012, 576);
      }
      const grad = ctx.createLinearGradient(0, 410, 0, 610);
      grad.addColorStop(0, 'rgba(6,20,14,0)');
      grad.addColorStop(1, 'rgba(6,20,14,0.72)');
      ctx.fillStyle = grad;
      ctx.fillRect(34, 400, 1012, 210);
      ctx.fillStyle = '#fff4d4';
      ctx.font = 'bold 38px "PingFang SC", "Noto Sans CJK SC", serif';
      ctx.fillText(t(sceneDisplayName(zone, tier)), 66, 576);
      ctx.restore();
      ctx.strokeStyle = st.line;
      ctx.lineWidth = 2.5;
      roundRectPath(ctx, 34, 34, 1012, 576, 14);
      ctx.stroke();

      // 底部明信片文字区
      const nick = (view && view.account && (view.account.nickname || view.account.username)) || t('花匠');
      ctx.fillStyle = st.title;
      ctx.font = 'bold 30px "PingFang SC", "Noto Sans CJK SC", sans-serif';
      ctx.fillText(`${nick} · ${t('花屿写真')}`, 40, 668);
      ctx.fillStyle = st.sub;
      ctx.font = '19px "PingFang SC", "Noto Sans CJK SC", sans-serif';
      ctx.fillText(`Bloomtopia · ${t(SCENE_ZONE_TITLES[zone] || zone)} · Lv.${tier}`, 40, 704);
      const now = new Date();
      const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
      ctx.font = 'bold 26px Georgia, serif';
      ctx.fillStyle = st.line;
      ctx.textAlign = 'right';
      ctx.fillText(dateStr, 1042, 668);
      ctx.font = '18px Georgia, serif';
      ctx.fillText('BLOOMTOPIA POSTCARD', 1042, 700);
      ctx.textAlign = 'left';
      canvas.dataset.ready = '1';
    };
    drawArt(null);
    const img = new Image();
    img.onload = () => drawArt(img);
    img.src = sceneBackgroundUrl(zone, tier);
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  BT.actions['bag-photo-style'] = (el) => {
    BAG.photo.style = Number(el.dataset.style) || 0;
    BT.renderModals();
  };
  BT.actions['bag-photo-zone'] = (el) => {
    BAG.photo.zone = el.dataset.zone || 'main';
    BT.renderModals();
  };
  BT.actions['bag-photo-save'] = () => {
    const canvas = document.getElementById('bag-photo-canvas');
    if (!canvas) return;
    try {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `花屿写真-${new Date().toISOString().slice(0, 10)}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast(t('写真已保存到本地'));
    } catch (e) {
      toast(t('保存失败，请稍后重试'), true);
    }
  };
})();
