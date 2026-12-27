// Bloomtopia Web 双语支持：序章电影、新手引导、主线任务与基础导航
(function () {
  const STORAGE_KEY = 'bloomtopia-lang';

  const DICT = {
    // 顶栏 / 导航 / 账号
    '花园世界': 'Flower Island',
    '花园': 'Garden',
    '实验室': 'Lab',
    '商店': 'Shop',
    '任务': 'Tasks',
    '好友': 'Friends',
    '更多': 'More',
    '连接中': 'Connecting…',
    '正在连接后台': 'Connecting to server',
    '游客账号 · 注册领奖励': 'Guest · Welcome Gift',
    '正式账号 · 已同步': 'Full account · Synced',
    '游客花匠': 'Guest Gardener',
    '我的账号': 'My Account',
    '游客': 'Guest',
    '账号中心': 'Account Center',
    '语言': 'Language',

    // 引导通用
    '跳过引导': 'Skip Guide',
    '知道了': 'Got it',
    '下一步': 'Next',
    '打开照料面板': 'Open Care Panel',
    '去收获': 'Go Harvest',
    '开始购物': 'Start Shopping',
    '先逛逛': 'Look Around',
    '继续探索花园': 'Keep Exploring',
    '注册领奖励 →': 'Register for Rewards →',
    '种下生命种子': 'Plant the Living Seed',
    '种下生命种子 · 5 分钟开花': 'Plant the Living Seed · Blooms in 5 min',
    '播种': 'Sow',
    '点我种下生命种子': 'Tap to plant the Living Seed',
    '生命种子正在发光': 'The living seed is glowing',
    '生命种子成长中 ·': 'Living Seed growing ·',
    '生命种子正在苏醒': 'The living seed is waking',

    // 序章新手引导文案
    '把生命种子种进花圃': 'Plant the Living Seed',
    '花圃已经准备好啦！确认花种是「星尘豌豆」，再点击下方金色的「种下生命种子」按钮。': 'Your plot is ready! Make sure the seed is Stardust Pea, then tap the gold “Plant the Living Seed” button below.',
    '花屿的草坪上，生命种子在发光': 'The living seed is glowing on the lawn',
    '点一下草坪上发着微光的种子，把它种进花圃，开始你的第一朵花。': 'Tap the glowing seed on the lawn to plant it and grow your first flower.',
    '给生命种子浇水': 'Water the living seed',
    '点击「浇水」，让土壤保持湿润，小芽才会健康长大。': 'Tap “Water” to keep the soil moist so the sprout can grow strong.',
    '照料你的生命种子': 'Care for your living seed',
    '点一下花圃里的小芽，打开照料面板。': 'Tap the sprout in your plot to open the care panel.',
    '给小芽施肥': 'Fertilize the sprout',
    '点击「施肥」，补充养分，小芽会长得更壮。': 'Tap “Fertilize” to give it nutrients and help it grow stronger.',
    '继续照料小芽': 'Keep caring for the sprout',
    '浇水和施肥都完成啦！晚星留下的生命种子只需要大约 5 分钟就会盛开，成熟后我会提醒你回来收获。': 'Watering and fertilizing are done! The living seed Vesper left behind will bloom in about 5 minutes—I’ll remind you when it’s ready to harvest.',
    '第一朵花开了！': 'Your first flower is blooming!',
    '点击花圃里盛开的花，把它收获下来吧。': 'Tap the blooming flower in your plot to harvest it.',
    '花开了！': 'It’s blooming!',
    '点击「收获」，收下你亲手种出的第一朵花。': 'Tap “Harvest” to collect the first flower you grew yourself.',
    '花开了！回花园收获第一朵花吧': 'Your flower is blooming! Head back to the garden and harvest it.',
    '你在院子里种下的花成熟了，快回花园收获第一朵花吧。': 'The flower you planted is ready—come harvest your first bloom!',
    '花开了！': 'It’s blooming!',
    '花开了！': 'It’s blooming!',

    // 尾声
    '第一朵花，收成了！': 'Your First Flower Is Here!',
    '序章 · 花开': 'PROLOGUE · FIRST BLOOM',
    '你亲手把来自花屿的生命种子，养成了一盆美丽的花。晚星的第一句回声，已经顺着花香传进你心里。': 'You grew the living seed from Bloomtopia into a beautiful flower. Vesper’s first echo has already reached you on the scent of its petals.',
    '花屿还有更多花与记忆等你唤醒。注册正式账号，就能正式成为花屿的注册花匠。': 'More flowers—and more memories—are waiting to wake on Bloomtopia. Register a full account to become an official Bloomtopia gardener.',
    '继续去种下更多花，把晚星的故事一段一段找回来吧。': 'Keep planting—and bring Vesper’s story back one flower at a time.',
    '🎁 注册正式账号 · 正式玩家注册礼': '🎁 Register a Full Account · Welcome Gift',
    '🪙 金币 +300': '🪙 Coins +300',
    '✨ 星辰 +30': '✨ Stardust +30',
    '🌱 种子 ×3': '🌱 Seeds ×3',
    '保留当前花园进度，恢复满速生长，正式成为注册玩家。': 'Keep your current garden progress, restore full-speed growth, and become an official player.',

    // 商店 / 实验室引导
    '钱包与货币': 'Wallet & Currencies',
    '这里显示你拥有的金币与星辰。商品会标价其中一种货币，余额不足时无法购买。': 'This shows the coins and stardust you have. Each item is priced in one currency, and you can’t buy it if your balance is too low.',
    '搜索与分类': 'Search & Categories',
    '按「花朵 / 种子 / 肥料 / 装饰」快速筛选，也可以在上方搜索框直接搜索想要的商品。': 'Filter by Flower, Seed, Fertilizer, or Decor—or search directly in the box above.',
    '购买前先确认': 'Confirm Before Buying',
    '商品会标明价格与效果，点击「购买」后会先弹出确认。种子购买后可在花园播种。': 'Each item shows its price and effect. Tapping “Buy” opens a confirmation first. Seeds can be planted in your garden after purchase.',
    '第 1 步：选择母本和父本': 'Step 1: Choose Parent A and Parent B',
    '在亲本 A / 亲本 B 中各选一朵花，亲本 C 可选（三亲杂交）。母本决定株型和主色，父本影响副色和瓣形。': 'Pick one flower for Parent A and one for Parent B. Parent C is optional (three-parent cross). The mother sets the plant shape and main color; the father influences the secondary color and petals.',
    '第 2 步：选择杂交道具': 'Step 2: Choose Crossbreeding Items',
    '可选花粉稳定剂、基因催化剂等道具，提高成功率或稀有品级概率；没有道具也可以直接培育。': 'Optional items like Pollen Stabilizer or Gene Catalyst boost success rates or rare-grade chances. You can also crossbreed without items.',
    '第 3 步：开始培育': 'Step 3: Start Breeding',
    '确认亲本与道具后点击「开始培育」。培育会消耗金币，完成后回到「培育中的胚珠」领取种子。': 'Confirm your parents and items, then tap “Start Breeding.” Breeding costs coins. Come back to “Breeding Ovules” to claim your seed when it’s done.',
    '第 4 步：领取培育结果': 'Step 4: Claim Your Result',
    '到点后点击「领取种子」，成功会弹出庆祝提示并进入我的种子；失败会累积保底，提高下次成功率。': 'When it’s ready, tap “Claim Seed.” Success pops a celebration and adds the seed to My Seeds; failures build pity and improve your next chance.',

    // 提醒
    '培育完成！去实验室领取种子吧': 'Breeding complete! Claim your seed in the Lab.',
    '培育完成': 'Breeding Complete',
    '遗传实验室有新的种子可以领取了。': 'A new seed is ready to claim in the Genetics Lab.',

    // 主线任务 / 任务中心
    '主线任务': 'Main Quests',
    '等级由累计经验决定，主线任务按章节顺序解锁': 'Your level is based on total XP. Main quests unlock chapter by chapter.',
    '累计经验 {xp} · 当前等级经验 {cur} / {next}': 'Total XP {xp} · Level XP {cur} / {next}',
    '累计经验 {xp} · 当前等级经验 {cur}（已满级）': 'Total XP {xp} · Level XP {cur} (Max Level)',
    '主线已领取 {claimed} / {total} 个 · 按顺序完成主线任务获得经验与奖励': 'Main quest rewards claimed: {claimed} / {total} · Complete quests in order for XP and rewards.',
    '已领取': 'Claimed',
    '未解锁': 'Locked',
    '可领取': 'Claimable',
    '进行中': 'In Progress',
    '领取奖励': 'Claim Reward',
    '第 {chapter} 章 · {title}': 'Chapter {chapter} · {title}',
    '进度 {progress} / {target}': 'Progress {progress} / {target}',
    '领取于 {time}': 'Claimed {time}',
    '任务中心': 'Task Center',
    '主线任务可领取 {n} 个 · 订单可交付 {m} 个 · 花种图鉴 {d} / {t} 种': '{n} main quest rewards ready · {m} orders ready to deliver · Codex {d} / {t} flowers',
    '花种图鉴': 'Flower Codex',
    '新手引导': 'Beginner Guide',
    '成就': 'Achievements',
    '活动与赛季': 'Events & Seasons',
    '积分里程碑': 'Milestone Rewards',
    '{n} / {t} 种': '{n} / {t} flowers',
    '{n} 已解锁': '{n} unlocked',
    '花艺订单': 'Flower Orders',
    '鲜花订单': 'Flower Orders',
    '订单板自动维护 3 个进行中订单，集齐花朵后交付领取金币与星辰': 'The order board keeps up to 3 active orders. Gather the flowers and deliver them to earn coins and stardust.',
    '已集齐': 'Ready',
    '已过期': 'Expired',
    '交付订单': 'Deliver Order',
    '过期时间：': 'Expires: ',
    '历史订单': 'Order History',
    '已完成与已过期的订单': 'Completed and expired orders',
    '订单': 'Order',
    '状态': 'Status',
    '时间': 'Time',
    '奖励': 'Rewards',
    '金币': 'Coins',
    '星辰': 'Stardust',
    '经验': 'XP',
    '无奖励': 'No rewards',
    '已跳过': 'Skipped',
    '即将开始': 'Upcoming',
    '已结束': 'Ended',
    '7 步快速熟悉花园玩法': '7 quick steps to learn the basics',
    '暂无历史订单': 'No order history yet',
    '暂无进行中的订单': 'No active orders right now',
    '暂无进行中的订单。': 'No active orders right now.',
    '去完成': 'Complete',
    '交付': 'Deliver',
    '可交付': 'Ready',
    '已完成': 'Completed',
    '进行中': 'In progress',
    '花艺订单、主线任务与成长目标': 'Flower orders, main quests, and growth goals',
    '查看已收录花种与五星/钻石图鉴': 'View your collected flowers and 5-star/Diamond entries',
    '推进主线获取经验与奖励': 'Advance the main story for XP and rewards',
    '活动与赛季': 'Events & Seasons',
    '新手引导': 'Beginner Guide',

    // 游客横幅 / 奖励
    '你正以游客身份来到花屿': 'You’re visiting Bloomtopia as a guest',
    '游客只有 1 颗生命种子、生长更慢。注册正式账号立得 300 金币 · 30 星辰 · 3 颗种子，恢复满速并永久保存花园。': 'Guests start with just 1 living seed, and later flowers grow more slowly. Register a full account to get 300 coins, 30 stardust, and 3 seeds—plus full-speed growth and permanent garden saves.',
    '注册领奖励': 'Register for Rewards',
    '游客账号': 'Guest Account',
    '正式账号': 'Full Account',
    '游客花匠': 'Guest Gardener',

    // 登录页 / 连接态
    '正在自动连接 Bloomtopia 正式后台并完成游客登录…': 'Connecting to Bloomtopia and signing in as a guest…',
    '正在连接 Bloomtopia 正式后台并完成游客登录…': 'Connecting to Bloomtopia and signing in as a guest…',
  };

  function normalize(lang) {
    return lang === 'en' ? 'en' : 'zh';
  }

  function getLang() {
    try {
      const query = new URLSearchParams(window.location.search).get('lang');
      if (query === 'en' || query === 'zh') {
        localStorage.setItem(STORAGE_KEY, query);
        try {
          const url = new URL(window.location.href);
          url.searchParams.delete('lang');
          window.history.replaceState({}, '', url.pathname + url.search + url.hash);
        } catch (e) {
          /* 忽略 */
        }
        return query;
      }
    } catch (err) {
      /* 忽略 */
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'zh') return saved;
    } catch (err) {
      /* 忽略 */
    }
    try {
      const browser = (navigator.language || 'zh').toLowerCase();
      if (!browser.startsWith('zh')) return 'en';
    } catch (err) {
      /* 忽略 */
    }
    return 'zh';
  }

  function isEn() {
    return getLang() === 'en';
  }

  function t(zh, vars) {
    let out = zh;
    if (isEn()) {
      const extra = window.BLOOM_L10N_EXTRA || {};
      out = DICT[zh] || extra[zh] || zh;
    }
    if (vars !== undefined && vars !== null) {
      if (Array.isArray(vars)) {
        vars.forEach(function (v, i) {
          out = out.replace(new RegExp('\\{' + i + '\\}', 'g'), String(v));
        });
      } else {
        Object.keys(vars).forEach(function (k) {
          out = out.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
        });
      }
    }
    return out;
  }

  function applyStaticDom() {
    const en = isEn();
    try {
      document.documentElement.lang = en ? 'en' : 'zh-CN';
      const brandSub = document.getElementById('brand-sub');
      if (brandSub) brandSub.textContent = en ? 'Flower Island' : '花园世界';
      const langBtn = document.getElementById('btn-lang');
      if (langBtn) {
        langBtn.textContent = en ? '中文' : 'EN';
        langBtn.setAttribute('aria-label', en ? 'Switch to Chinese' : 'Switch to English');
      }
      document.querySelectorAll('#bottom-nav .bottom-tab').forEach(function (btn) {
        const label = btn.querySelector('.bottom-label');
        if (!label) return;
        const zh = btn.dataset.zhLabel || label.textContent.trim();
        btn.dataset.zhLabel = zh;
        label.textContent = t(zh);
      });
      const accountBtn = document.getElementById('btn-account');
      if (accountBtn) accountBtn.setAttribute('aria-label', en ? 'Account Center' : '账号中心');
    } catch (err) {
      /* 忽略 */
    }
  }

  function setLang(lang) {
    const next = normalize(lang);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (err) {
      /* 忽略 */
    }
    applyStaticDom();
    window.dispatchEvent(new CustomEvent('bloom-lang-change', { detail: { lang: next } }));
  }

  function toggle() {
    setLang(isEn() ? 'zh' : 'en');
    return getLang();
  }

  window.BloomI18n = {
    getLang,
    setLang,
    toggle,
    t,
    isEn,
    applyStaticDom,
  };
})();
