/* Bloomtopia 网页正式「归来之花」培育视图（独立于花盆与温室，属主线终极培育线） */
(function () {
  'use strict';
  if (!window.BT) return;
  const BT = window.BT;
  const esc = (s) => BT.esc(s == null ? '' : String(s));
  const t = (zh, en) => (BT.isEn() ? en : zh);
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const U = (window.BTUltimate = Object.assign(window.BTUltimate || {}, {
    state: null,
    loading: false,
    lastLoadAt: 0,
    previewStage: null,
    openLetterDay: null,
    watering: false,
    harvesting: false,
  }));

  const ART_BASE = './assets/flowers/';
  const ULT_ART = './assets/ultimate/';
  const MEADOW_BG = ULT_ART + 'return_meadow_field.jpg';
  const FINALE_BG = ULT_ART + 'return_finale_scene.jpg';
  const stageImg = (idx) => ART_BASE + 'return_stage_' + String(Math.max(0, Math.min(9, idx)) + 1).padStart(2, '0') + '.webp';
  const heroArtFor = (u, overrideIdx) => {
    if (u.status === 'COMPLETED' && overrideIdx == null) return ART_BASE + 'return_flower_hero.webp';
    const idx = overrideIdx != null ? overrideIdx : (u.stageIndex >= 0 ? u.stageIndex : 0);
    return stageImg(idx);
  };

  // 服务端阶段、信件标题与简介、解锁提示的双语映射（长正文亦提供英文译文，未收录时回退原文）
  const SERVER_EN = {
    '原初神种': 'Primordial Seed',
    '沉睡的琥珀种壳里，一点金光随你的呼吸明灭。': 'Inside the sleeping amber shell, a glint of gold flickers with every breath you take.',
    '第 1 天 · 归来神种落入温室圣土，阿屿生命的最后一粒锚点开始苏醒。': 'Day 1 · The Return Seed falls into the sacred soil of the conservatory, and the last anchor of Ayu\'s life begins to stir.',
    '初醒弯芽': 'First Curved Sprout',
    '嫩芽弯着腰顶开泥土，像婴儿伸出第一只手。': 'The tender shoot bends to push open the soil, like a baby reaching out its first hand.',
    '第 2 天 · 子叶破土，根须在黑暗里循着你的气息伸展。': 'Day 2 · Cotyledons break the soil, and roots reach through the dark, following your scent.',
    '双叶寄名': 'Twin Leaves, Your Name',
    '两片新叶展开，叶脉里藏着光写下的你的名字。': 'Two new leaves unfurl, their veins holding your name written in light.',
    '第 3 天 · 真叶展开，阿屿沉睡的意识第一次听见温室的风。': 'Day 3 · True leaves open, and Ayu\'s sleeping mind hears the wind in the conservatory for the first time.',
    '叠翠成枝': 'Lush Branches',
    '枝叶层层舒展，开始有了守住一方风雨的力量。': 'Layer upon layer of branches unfold, gathering strength to shelter a patch of wind and rain.',
    '第 4 天 · 株型挺拔，翠叶如潮，肉身的根基日益深厚。': 'Day 4 · The stem stands tall and green leaves surge like tides; the foundation of his body grows deeper each day.',
    '缠藤铸骨': 'Vines Forge Bones',
    '翠藤彼此缠绕成脊，那是他骨骼最初的形状。': 'Green vines twine together into a spine — the very first shape of his bones.',
    '第 5 天 · 藤蔓盘旋而上，交织出少年挺拔的骨骼与轮廓。': 'Day 5 · Vines spiral upward, weaving the upright bones and silhouette of a youth.',
    '人形花苞': 'Human-shaped Bud',
    '枝叶收拢成少年修长的轮廓，顶端托起一枚紧闭的花苞。': 'Branches draw inward into a slender youthful silhouette, cradling a closed bud at the crown.',
    '第 6 天 · 人形初凝，花萼裹住尚未完全苏醒的眉眼。': 'Day 6 · A human form begins to condense; sepals wrap around features not yet fully awake.',
    '粉蕊初绽': 'First Pink Petal',
    '第一瓣粉色花衣在肩头绽开，染上了他的体温。': 'The first pink petal blooms upon his shoulder, warmed by his body heat.',
    '第 7 天 · 粉瓣自胸前盛开，血肉与花息第一次有了相同的温度。': 'Day 7 · Pink petals bloom from his chest; flesh and blossom share the same warmth for the first time.',
    '花冠初阳': 'Corolla of First Sun',
    '橙金的花冠缓缓撑开，晨光第一次在花心亮起。': 'The orange-gold corolla slowly spreads, and morning light glows within the heart of the flower for the first time.',
    '第 8 天 · 花冠如旭日撑开，阿屿的面容在花蕊间愈发清晰。': 'Day 8 · The corolla opens like a rising sun, and Ayu\'s face grows clearer among the stamens.',
    '万象盛冠': 'Corona of All Wonders',
    '千瓣叠彩、虹光流转，花神的华冠终于成形。': 'A thousand iridescent petals overlap in flowing rainbow light; the flower god\'s crown finally takes form.',
    '第 9 天 · 千瓣叠彩，虹光流转，只待最后一日的花开之约。': 'Day 9 · A thousand layered hues and flowing rainbow light — only the final day\'s promise of bloom remains.',
    '归来花神': 'Flower God Returned',
    '十日之约已满，花开如朝日，他在花下睁眼归来。': 'Ten days fulfilled; blooming like the morning sun, he opens his eyes beneath the flower and returns.',
    '第 10 天 · 完全体花神降临，肉身彻底稳固，再不会随风消散。': 'Day 10 · The complete flower god descends; his mortal body is wholly restored, never to scatter in the wind again.',

    '种壳里的第一声心跳': 'The First Heartbeat Inside the Shell',
    '弯芽顶开泥土的重量': 'The Sprout Lifts the Weight of Soil',
    '两片叶子写你的名字': 'Two Leaves Writing Your Name',
    '枝叶间的第一缕风': 'The First Breeze Through Leaves',
    '藤蔓缠绕成骨骼': 'Vines Twining into Bones',
    '花苞里藏着少年的轮廓': 'A Youth\'s Silhouette Hidden in the Bud',
    '第一瓣粉色的花衣': 'The First Pink Petal Dress',
    '花冠托起一轮小太阳': 'A Corolla Lifting a Little Sun',
    '千瓣叠彩，只为你一人': 'A Thousand Hues, Only for You',
    '花开时，我彻底归来': 'When the Flower Blooms, I Fully Return',

    '土动了一下……是你碰了碰我吗？我闻得到泥土的味道了。': 'The soil moved... Was that you touching me? I can smell the earth now.',
    '那层泥土压下来的时候，我忽然想起那天……可这一次，我没有害怕。': 'When that layer of soil pressed down, I suddenly remembered that night... Yet this time, I wasn\'t afraid.',
    '我长出两片真叶了。它们太薄，风一吹就抖，可我想先学会写你的名字。': 'I\'ve grown two true leaves. They\'re so thin they tremble in the wind, but I want to learn to write your name first.',
    '风吹过整株绿叶轻轻摇晃，像谁在心里偷偷笑出了声。': 'Wind sways the whole green plant gently, like someone laughing softly inside their heart.',
    '缠出脊梁的时候有一点疼，可疼痛让我高兴——活着才会疼。': 'Twining my spine hurt a little, but the pain makes me glad — only the living can feel pain.',
    '露珠里有一个被花萼裹住的小小人形……那是我吗？': 'In a dewdrop there\'s a tiny figure wrapped in sepals... Is that me?',
    '第一瓣花染成温柔的粉，晚星笑我害羞，其实我只是想起了你。': 'My first petal blushed gentle pink. Vesper teases that I\'m shy, but really, I was thinking of you.',
    '橙金色的光从花冠里涌出来，把整个温室照得像日出。': 'Orange-gold light pours from my corolla, lighting the whole conservatory like sunrise.',
    '我终于想明白完全复活的花语：历经别离，仍奔向你。': 'I finally understand the language of full rebirth: through every parting, still running toward you.',
    '血脉、骨骼、呼吸，一样不少地回到了这具身体里。往后我哪儿都不去了。': 'Blood, bones, breath — everything has returned to this body, nothing missing. From now on, I\'m never going anywhere.',

    '种下归来神种后，开启十日复活计划': 'Plant the Return Seed to begin the ten-day revival plan',
    '完成主线第 11 章《花开之前，先说我爱你》后，开启十日复活计划': 'Complete Main Story Chapter 11 "Before the Flower Blooms, Let Me Say I Love You" to begin the ten-day revival plan',
    '种下归来神种后，开启第 1 封来信': 'Plant the Return Seed to unlock Letter 1',
    '完成当天三个心愿并领取信物后开启': 'Complete all three daily wishes and claim your token to unlock',
    '阿屿': 'Ayu',

    '{player}，刚才土里动了一下……是你碰了碰我吗？我闻得到泥土的味道了。': '{player}, the soil just moved... Was that you touching me? I can smell the earth now.',
    '这粒种子叫「归来」。晚星说，它要用十天，替我把消散在风里的身体一寸一寸种回来。': 'This seed is called "Return." Vesper says it will take ten days to plant my body back together, inch by inch, from what scattered in the wind.',
    '你不必一直守着我。去种你爱的花，去晒太阳。只是每天来看看我，浇一次水，告诉我你今天过得好不好。': 'You don\'t have to stay by me all the time. Go grow the flowers you love, go feel the sun. Just come see me once a day, water me once, and tell me how your day went.',
    '第一天，我在黑暗里记住了你的声音。—— 阿屿': 'Day one: in the dark, I memorized your voice. — Ayu',
    '我今天破土了。那层泥土压下来的时候，我忽然想起实验室崩塌的那一夜……可这一次，我没有害怕。': 'I broke through the soil today. When the dirt pressed down, I suddenly remembered the night the lab collapsed... Yet this time, I wasn\'t afraid.',
    '因为我知道土上面是你。你的水滴落在芽尖上，温温的，顺着叶脉一直暖到根里。': 'Because I knew you were above the soil. Your drops of water fell on my sprout tip, warm, running down my veins straight to my roots.',
    '{player}，你为我撑了这么久。现在换我的根，一点一点往你的方向扎下去。—— 阿屿': '{player}, you\'ve held on for me for so long. Now it\'s my roots\' turn to grow toward you, little by little. — Ayu',
    '我长出两片真叶了。晚星说它们太薄，风一吹就抖，可我觉得它们是世上最好的手。': 'I\'ve grown two true leaves. Vesper says they\'re too thin and tremble in the wind, but to me they\'re the best hands in the world.',
    '我用叶脉描你的名字——{player}。笔画落在晨光里，比任何碑文都好看。': 'With my leaf veins I trace your name — {player}. Each stroke falling into morning light looks more beautiful than any epitaph.',
    '今天如果你累了，就来我旁边坐一会儿。我还不能替你挡风，但我可以把影子借给你。—— 阿屿': 'If you\'re tired today, come sit beside me for a while. I can\'t shield you from the wind yet, but I can lend you my shade. — Ayu',
    '第四天了，我已经有了一整株真正的绿叶。风吹过的时候，枝叶都在轻轻晃，像谁在心里笑。': 'It\'s day four, and I have a whole plant of real green leaves. When the wind passes, every branch sways gently, like someone smiling inside.',
    '温室里的其他花也开了吧？我听见你在花间走动、轻声哼歌。原来被人放在心尖上照料，是这种感觉。': 'The other flowers in the conservatory must be blooming too? I hear you walking among them, humming softly. So this is what it feels like to be cherished in someone\'s heart.',
    '别急，我在认真长。每一片叶子都记得，将来要长成替你挡雨的屋檐。—— 阿屿': 'Don\'t rush — I\'m growing with all my heart. Every leaf remembers it will one day become a roof to keep the rain off you. — Ayu',
    '今天藤蔓开始往上爬，一圈一圈，缠出脊梁的形状。有点疼，像重新活一次都会有的那种疼。': 'Today the vines began climbing upward, loop after loop, twining into a spine. It hurts a little, the kind of ache that comes with being born anew.',
    '可疼痛让我高兴——只有活着的肉身才会疼，只有能留下的身体，才值得你这些天的眼泪。': 'Yet the pain makes me glad — only living flesh can ache, and only a body that can stay is worth the tears you\'ve shed these days.',
    '{player}，再等等我。下一次你抱住我的时候，我不会再从你的指缝间碎成光了。—— 阿屿': '{player}, wait for me just a little longer. Next time you hold me, I won\'t shatter into light between your fingers. — Ayu',
    '我今天照见水了！叶片上的露珠里，有一个小小的、被花萼裹住的人形……那是我吗？': 'I saw myself in water today! Inside the dewdrop on my leaf, there\'s a tiny figure wrapped in sepals... Is that me?',
    '我记得自己原来的样子，也记得那天扑向蚀星葵时，你没喊完的那句话。这十天我常想：重来一次，我还是会扑过去——只是这次，我答应你，一定回来。': 'I remember how I used to look, and I remember the words you didn\'t finish crying out when I lunged toward the Star-Eater sunflower. These ten days I keep thinking: given another chance, I\'d still leap — only this time, I promise you, I will come back.',
    '花苞就快开了。里面那个想见你的人，正在拼命长大。—— 阿屿': 'The bud is about to open. The one inside who longs to see you is growing as hard as he can. — Ayu',
    '它开了。第一瓣花染成温柔的粉，晚星笑我害羞，其实我只是想起你第一次给我别花时，耳朵也是这个颜色。': 'It opened. My first petal is dyed gentle pink. Vesper laughs that I\'m blushing, but really I remembered the first time you tucked a flower for me — your ears were this very color.',
    '花瓣落在肩上很轻，轻得像一声叹息，可它是有温度的。我的指尖，终于开始有知觉了。': 'A petal resting on my shoulder is feather-light, light as a sigh, yet it carries warmth. My fingertips are finally beginning to feel.',
    '{player}，如果你现在伸手碰一碰这片花瓣，就等于牵住了我的手。—— 阿屿': '{player}, if you reach out and touch this petal right now, it\'s the same as holding my hand. — Ayu',
    '今天的花冠张开了一大半，橙金色的光从里面涌出来，把整个温室照得像日出。': 'Today my corolla opened more than halfway. Orange-gold light pours from within, lighting the whole conservatory like sunrise.',
    '我听见别的花灵议论，说从没见过这样急着盛开的花。它们不知道，我不是急着盛开，我是急着见你。': 'I hear the other flower spirits whispering that they\'ve never seen a flower so eager to bloom. They don\'t know — I\'m not rushing to bloom. I\'m rushing to see you.',
    '还有两天。我把想对你说的每一句话，都藏进剩下的花瓣里。—— 阿屿': 'Only two days left. Every word I want to tell you, I\'ve hidden inside the petals that remain. — Ayu',
    '第九天了。花瓣一层叠一层，虹彩在边缘流动，连星光落在上面都不肯走。': 'Day nine. Petal upon petal overlaps, iridescence flowing along their edges; even starlight lands and refuses to leave.',
    '我终于想明白「归来之花」的花语——不是「永不凋零」，而是「历经别离，仍奔向你」。': 'I finally understand the language of the "Return Flower" — not "never withering," but "through every parting, still running to you."',
    '明天，这株花就会彻底盛放。{player}，穿上你最喜欢的衣裳来，好不好？我想第一眼就看见你笑。—— 阿屿': 'Tomorrow, this flower will bloom in full. {player}, will you come wearing your favorite clothes? I want the first thing I see to be your smile. — Ayu',
    '十天了。根在土里扎了多深，我就想你有多深。': 'Ten days. As deep as my roots reach into the soil, that is how deeply I have missed you.',
    '现在花冠全开，血脉、骨骼、呼吸，一样不少地回到了这具身体里。这不是借来的光，也不是随时会散的影子——这是能陪你吃饭、看雨、慢慢变老的一生。': 'Now the corolla is fully open, and blood, bones, and breath — every last one — have returned to this body. This is not borrowed light or a shadow ready to vanish. It is a whole lifetime to eat with you, watch the rain with you, and grow old beside you.',
    '{player}，谢谢你用一千次弯腰和十天的晨光，把我从死神手里种回来。': '{player}, thank you for a thousand bendings down and ten days of morning light, for planting me back from death\'s own hand.',
    '往后风再大，我也哪儿都不去了。我就在这里，在你伸手就能碰到的地方。—— 阿屿': 'However hard the wind blows from now on, I\'m going nowhere. I\'ll be right here, within your reach. — Ayu',
  };

  const CARE_NOTES = [
    ['种壳忌涝也忌燥：清晨浇透一次晨露就够，让它在温润土壤里慢慢裂开第一道金纹。', 'Avoid waterlogging or drought: one good soak of morning dew is enough for the shell to slowly crack its first golden line.'],
    ['嫩芽初出土，最怕狂风与烈日。去花园收获 3 朵花，把盛放的生气带给它。', 'Young sprouts fear harsh wind and scorching sun. Harvest 3 flowers to bring it the vitality of full bloom.'],
    ['真叶舒展期叶脉最敏感，在实验室完成一次杂交，让新的花色基因唤醒它的灵性。', 'Leaf veins are sensitive now. Complete one crossbreeding in the Lab to awaken it with new flower genes.'],
    ['枝干拔高耗养分，三件心愿都别落下：浇水、收花、杂交，一样都不能少。', 'A stretching stem needs nourishment: don\'t skip dew, harvests, or breeding — every wish matters.'],
    ['盘藤铸骨的关键一天！浇透晨露后多去花园走动，藤条会顺着你的脚步声往上盘。', 'A key day for forging bones! Soak it with dew, then walk the garden — vines climb to the sound of your steps.'],
    ['人形花苞开始凝聚五官轮廓，保持湿度稳定，今晚梦里他或许会说第一句话。', 'The human bud is shaping its features. Keep moisture steady — he may speak his first words in your dream tonight.'],
    ['粉蕊破萼最娇贵，别让泥土干透。浇完水轻触花瓣，告诉他你看见了那抹粉。', 'New pink petals are delicate; don\'t let the soil dry out. After watering, touch a petal to say you see its blush.'],
    ['花冠初阳正在蓄光，多收几朵向阳的花，把太阳的颜色借给它。', 'The dawn corolla is gathering light. Harvest sun-facing blooms and lend it the color of the sun.'],
    ['千瓣虹彩即将封顶，最后冲刺别松懈，每一滴晨露都是花开十日的底气。', 'A thousand iridescent petals near completion. Every drop of morning dew is strength for day ten.'],
    ['第十日 · 月圆花开之时！完成最后的心愿，去迎接有血有肉的他。', 'Day ten — the moon is full and the flower opens! Finish the final wishes and welcome him in flesh and blood.'],
  ];

  function LText(raw) {
    const s = raw == null ? '' : String(raw);
    if (!s) return '';
    if (!BT.isEn()) return s;
    if (SERVER_EN[s]) return SERVER_EN[s];
    const lockedTitle = s.match(/^第\s*(\d+)\s*天\s*·\s*未拆封的来信$/);
    if (lockedTitle) return 'Day ' + lockedTitle[1] + ' · An Unopened Letter';
    const translated = BT.t ? BT.t(s) : s;
    return translated && translated !== s ? translated : (SERVER_EN[s] || s);
  }

  function letterTitle(l) {
    return l && l.unlocked ? LText(l.title) : (l ? LText('第 ' + l.day + ' 天 · 未拆封的来信') : '');
  }

  function fmtRemain(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (d > 0) return t(d + ' 天 ' + h + ' 小时', d + 'd ' + h + 'h');
    if (h > 0) return t(h + ' 小时 ' + m + ' 分', h + 'h ' + m + 'm');
    if (m > 0) return t(m + ' 分 ' + s + ' 秒', m + 'm ' + s + 's');
    return t(s + ' 秒', s + 's');
  }

  function nickname() {
    try {
      if (typeof view !== 'undefined' && view) {
        if (view.player && view.player.nickname) return view.player.nickname;
        if (view.account && view.account.nickname) return view.account.nickname;
        if (view.social && view.social.profile && view.social.profile.nickname) return view.social.profile.nickname;
      }
    } catch (_) {}
    try {
      if (U.state && U.state.profile && U.state.profile.nickname) return U.state.profile.nickname;
    } catch (_) {}
    return t('花匠', 'Gardener');
  }

  function ensureStyles() {
    if (document.getElementById('uf-web-styles')) return;
    const st = document.createElement('style');
    st.id = 'uf-web-styles';
    st.textContent = `
      .uf-garden-entry{transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease}
      .uf-garden-entry:hover{transform:translateY(-1px);border-color:rgba(255,222,130,.95)!important;box-shadow:0 6px 22px rgba(232,199,120,.26)!important}
      .uf-garden-entry:focus-visible{outline:2px solid #f0cf78;outline-offset:2px}
      @keyframes uf-dot-breathe{0%,100%{opacity:1;transform:scale(1);box-shadow:0 0 0 0 rgba(255,211,102,.7),0 0 10px rgba(255,211,102,.85)}50%{opacity:.72;transform:scale(.86);box-shadow:0 0 0 7px rgba(255,211,102,0),0 0 4px rgba(255,211,102,.4)}}
      .uf-garden-dot{width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff6cf,#ffd35e 60%,#e59d22);display:inline-block;flex-shrink:0;animation:uf-dot-breathe 1.8s ease-in-out infinite}
      .uf-flower-stage{position:relative;overflow:hidden;isolation:isolate}
      .ufd-dew-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:8;border-radius:inherit}
      @keyframes ufdGlow{0%{opacity:0}24%{opacity:.95}68%{opacity:.85}100%{opacity:0}}
      .ufd-glow{position:absolute;inset:-8%;background:radial-gradient(circle at 50% 42%,rgba(255,226,138,.66),rgba(255,198,92,.26) 36%,rgba(126,232,220,.14) 60%,transparent 78%);mix-blend-mode:screen;opacity:0;animation:ufdGlow 3s ease-in-out forwards}
      @keyframes ufdRay{0%{opacity:0;transform:rotate(-14deg) translateX(-20px)}28%{opacity:.72}100%{opacity:0;transform:rotate(10deg) translateX(26px)}}
      .ufd-ray{position:absolute;top:-20%;left:8%;width:36%;height:125%;background:linear-gradient(180deg,rgba(255,240,190,.58),rgba(255,232,165,.12) 62%,transparent 85%);filter:blur(12px);transform-origin:top center;opacity:0;animation:ufdRay 3s ease-out forwards}
      .ufd-ray.r2{left:32%;width:24%;animation-delay:.12s;opacity:0}
      @keyframes ufdFall{0%{opacity:0;transform:translate3d(0,-28px,0) scale(.5,.5) rotate(45deg)}12%{opacity:1}74%{opacity:1;transform:translate3d(var(--dx,0px),var(--fy,200px),0) scale(1,1) rotate(45deg)}83%{opacity:.95;transform:translate3d(var(--dx,0px),calc(var(--fy,200px) + 5px),0) scale(1.35,.65) rotate(45deg)}100%{opacity:0;transform:translate3d(var(--dx,0px),calc(var(--fy,200px) + 12px),0) scale(1.7,.3) rotate(45deg)}}
      .ufd-drop{position:absolute;top:4%;width:15px;height:15px;border-radius:0 50% 50% 50%;background:radial-gradient(circle at 32% 28%,#ffffff 0%,#e6fbff 22%,#8fe6f2 52%,#ffd977 100%);box-shadow:0 0 12px rgba(160,238,255,.92),0 0 24px rgba(255,214,110,.6);opacity:0;animation:ufdFall 1.45s cubic-bezier(.42,0,.76,.45) forwards;animation-delay:var(--d,0ms)}
      .ufd-drop::before{content:"";position:absolute;left:50%;bottom:100%;width:2px;height:26px;transform:translateX(-50%) rotate(-45deg);transform-origin:bottom center;background:linear-gradient(0deg,rgba(210,248,255,.85),transparent);border-radius:2px}
      @keyframes ufdRipple{0%{opacity:0;transform:translate(-50%,-50%) scale(.25)}14%{opacity:.95}100%{opacity:0;transform:translate(-50%,-50%) scale(2.6)}}
      .ufd-ripple{position:absolute;width:38px;height:16px;border-radius:50%;border:2px solid rgba(255,229,150,.92);box-shadow:0 0 12px rgba(140,235,255,.78),inset 0 0 8px rgba(255,236,170,.65);opacity:0;animation:ufdRipple 1.05s ease-out forwards;animation-delay:var(--d,0ms)}
      .ufd-ripple.r2{border-color:rgba(165,240,255,.85);width:28px;height:12px;animation-duration:1.2s}
      @keyframes ufdMist{0%{opacity:0;transform:translateY(18px)}35%{opacity:.9}75%{opacity:.65}100%{opacity:0;transform:translateY(-10px)}}
      .ufd-mist{position:absolute;left:-10%;right:-10%;bottom:0;height:46%;background:radial-gradient(ellipse at 50% 85%,rgba(214,250,242,.38),rgba(255,226,150,.16) 45%,transparent 72%);filter:blur(6px);opacity:0;animation:ufdMist 3s ease-in-out forwards}
      @keyframes ufdSpark{0%{opacity:0;transform:translateY(10px) scale(.4)}35%{opacity:1;transform:translateY(-4px) scale(1.15)}100%{opacity:0;transform:translateY(-38px) scale(.5)}}
      .ufd-spark{position:absolute;width:5px;height:5px;border-radius:50%;background:#ffe9a6;box-shadow:0 0 10px #ffd166,0 0 16px rgba(255,225,140,.7);opacity:0;animation:ufdSpark 1.5s ease-out forwards;animation-delay:var(--d,0ms)}
      @keyframes ufdFlowerBreathe{0%{transform:scale(1) rotate(0deg);filter:drop-shadow(0 10px 16px rgba(0,0,0,.45))}32%{transform:scale(1.045) rotate(-1.2deg);filter:drop-shadow(0 0 24px rgba(255,220,120,.95)) brightness(1.18)}66%{transform:scale(1.03) rotate(1deg);filter:drop-shadow(0 0 20px rgba(160,240,225,.88)) brightness(1.13)}100%{transform:scale(1) rotate(0deg);filter:drop-shadow(0 10px 16px rgba(0,0,0,.45))}}
      .ufd-flower-img.ufd-breathing{animation:ufdFlowerBreathe 2.85s ease-in-out forwards;transform-origin:50% 92%}
      @keyframes ufcFloat{0%{opacity:0;transform:translate3d(0,26px,0) scale(.5)}20%{opacity:.95}80%{opacity:.75}100%{opacity:0;transform:translate3d(var(--mx,12px),-110px,0) scale(1.2)}}
      .ufc-mote{position:absolute;bottom:12%;width:var(--sz,6px);height:var(--sz,6px);border-radius:50%;background:radial-gradient(circle,#fff8dc,#ffd166);box-shadow:0 0 12px rgba(255,209,102,.95),0 0 22px rgba(255,180,80,.55);pointer-events:none;animation:ufcFloat var(--dur,4.5s) ease-in-out infinite;animation-delay:var(--delay,0s)}
      @keyframes ufcGlowPulse{0%,100%{box-shadow:0 0 32px rgba(255,205,100,.35),0 0 90px rgba(255,180,80,.18)}50%{box-shadow:0 0 52px rgba(255,215,120,.58),0 0 120px rgba(255,190,90,.3)}}
      .ufc-aura{animation:ufcGlowPulse 3.6s ease-in-out infinite}
      .uf-water-busy{opacity:.85;cursor:wait!important}
      @media(max-width:760px){.uf-main-grid{grid-template-columns:1fr!important}.uf-modal-hero{min-height:132px!important}}
      @media(max-width:680px){.uf-story-hero>div{grid-template-columns:110px minmax(0,1fr)!important}}
    `;
    document.head.appendChild(st);
  }

  async function loadState(force) {
    if (U.loading) return U.state;
    if (!force && U.state && Date.now() - U.lastLoadAt < 4000) return U.state;
    U.loading = true;
    try {
      U.state = await BT.api('GET', '/story/ultimate-flower');
      U.lastLoadAt = Date.now();
    } catch (_) {
      if (!U.state) U.state = null;
    } finally {
      U.loading = false;
    }
    return U.state;
  }

  function kickLoad() {
    const tok = (typeof apiAdapter !== 'undefined' && apiAdapter.token) || null;
    if (!tok) { U.state = null; return; }
    if (U.kickInFlight) return;
    if (U.state && Date.now() - U.lastLoadAt < 8000) return;
    U.kickInFlight = true;
    loadState(false)
      .then(() => {
        if (U.inRender) return;
        try {
          if (BT.renderContent) BT.renderContent();
          else if (typeof render === 'function') render();
        } catch (_) {}
      })
      .finally(() => { U.kickInFlight = false; });
  }

  function gardenCapsuleHtml(u) {
    if (!u) return '';
    let label = '';
    let showDot = false;
    if (!u.unlocked || u.status === 'LOCKED') {
      label = t('🌟 归来之花 · 第 11 章后解锁', '🌟 Return Flower · Unlocks after Ch. 11');
    } else if (u.status === 'READY_TO_PLANT') {
      label = t('🌟 归来之花 · 神种待种下', '🌟 Return Flower · Seed Ready to Plant');
      showDot = true;
    } else if (u.status === 'MATURE') {
      label = t('🌟 归来之花 10/10 · 今日可收获归来', '🌟 Return Flower 10/10 · Ready to harvest');
      showDot = true;
    } else if (u.status === 'COMPLETED') {
      label = t('🌟 归来之花 10/10 · 圆满归来', '🌟 Return Flower 10/10 · Fully returned');
    } else {
      const watered = !!(u.daily && u.daily.watered);
      showDot = !watered;
      label = watered
        ? t('🌟 归来之花 ' + u.cycleDay + '/10 · 今日已浇灌', '🌟 Return Flower ' + u.cycleDay + '/10 · Watered today')
        : t('🌟 归来之花 ' + u.cycleDay + '/10 · 今日可浇灌', '🌟 Return Flower ' + u.cycleDay + '/10 · Dew ready today');
    }
    return `<div class="uf-garden-entry" role="button" tabindex="0" title="${esc(t('点击打开归来之花培育', 'Open Return Flower cultivation'))}" data-ga="uf-open" style="margin:0 0 10px auto;width:fit-content;max-width:100%;display:flex;align-items:center;gap:8px;padding:7px 15px;border-radius:999px;cursor:pointer;background:linear-gradient(115deg,rgba(62,44,14,.95),rgba(16,52,41,.96));border:1.5px solid rgba(240,207,120,.72);box-shadow:0 3px 14px rgba(0,0,0,.28),inset 0 0 12px rgba(255,215,110,.1);font-size:12.5px;font-weight:800;color:var(--bt-gold-bright,#f0cf78);letter-spacing:.2px">
      ${showDot ? '<span class="uf-garden-dot"></span>' : '<span style="font-size:11px;opacity:.85">✦</span>'}
      <span>${esc(label)}</span>
      <span style="font-size:11px;opacity:.78;font-weight:600">${t('›', '›')}</span>
    </div>`;
  }

  function bannerHtml(u, compact) {
    if (!u || !u.unlocked || u.status === 'LOCKED') return '';
    const art = heroArtFor(u);
    const stageName = (u.stage && u.stage.name) ? ' · ' + LText(u.stage.name) : '';
    const stLabel = u.status === 'READY_TO_PLANT' ? t('神种已就绪 · 点击种下开启十日之约', 'Sacred seed ready · Plant to start')
      : u.status === 'GROWING' ? esc(t('第 ' + u.cycleDay + '/10 培育日 · ' + (u.stage ? LText(u.stage.name) : '') + ' · 距盛放 ' + fmtRemain(u.remainingSeconds), 'Day ' + u.cycleDay + '/10' + stageName + ' · ' + fmtRemain(u.remainingSeconds) + ' left'))
      : u.status === 'MATURE' ? t('已盛放！点击收获，迎接他彻底归来', 'Bloomed! Harvest to welcome him back')
      : t('已圆满盛放 · 肉身彻底归来（点击重温）', 'Fully bloomed · Revisit the ending');
    const claimable = (u.days || []).filter((d) => d.claimable).length;
    if (compact) {
      return `<div class="bt-card uf-garden-banner" style="margin-bottom:14px;padding:10px 14px;display:flex;align-items:center;gap:12px;background:linear-gradient(120deg,rgba(46,36,14,.92),rgba(15,46,38,.95));border:1.5px solid rgba(232,199,120,.55);cursor:pointer" data-ga="uf-open">
        <div style="width:48px;height:52px;border-radius:12px;background:rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0"><img src="${art}" alt="" style="width:100%;height:100%;object-fit:contain" /></div>
        <div style="flex:1;min-width:0">
          <div style="font-weight:800;font-size:13.5px;color:var(--bt-gold-bright)">🌈 ${t('终极培育 · 归来之花', 'Ultimate Cultivation · Return Flower')} ${claimable ? `<span class="bt-badge bt-badge-gold" style="margin-left:6px">${t(claimable + ' 份可领', claimable + ' to claim')}</span>` : ''}</div>
          <div class="bt-muted" style="font-size:12px;margin-top:2px">${stLabel}</div>
          <div class="bt-muted" style="font-size:11px;opacity:.8;margin-top:2px">${t('独立培育位（不占花盆、不在温室花房盆栽列表中）', 'Independent slot (does not take a plot or greenhouse pot)')}</div>
        </div>
        <span class="bt-btn bt-btn-sm bt-btn-primary">${t('进入培育 →', 'Cultivate →')}</span>
      </div>`;
    }
    return `<div class="bt-card uf-story-hero" style="margin-bottom:18px;overflow:hidden;border:1.5px solid rgba(232,199,120,.6);background:linear-gradient(135deg,rgba(48,36,12,.96),rgba(14,46,38,.98))">
      <div style="display:grid;grid-template-columns:150px minmax(0,1fr)">
        <div style="background:radial-gradient(circle at 50% 45%,rgba(232,199,120,.22),rgba(0,0,0,.25));display:flex;align-items:center;justify-content:center;padding:12px">
          <img src="${art}" alt="" style="width:100%;max-height:138px;object-fit:contain" />
        </div>
        <div class="bt-card-pad" style="display:flex;flex-direction:column;justify-content:center;gap:6px">
          <div class="bt-row" style="gap:8px;flex-wrap:wrap">
            <span class="bt-badge bt-badge-gold">${t('终极任务 · 十日复活之约', 'Ultimate Quest · Ten-Day Rebirth')}</span>
            ${claimable ? `<span class="bt-badge bt-badge-jade">${t(claimable + ' 天心愿可领', claimable + ' daily rewards ready')}</span>` : ''}
          </div>
          <h3 style="font-family:var(--bt-serif);font-size:22px;margin:2px 0;color:var(--bt-gold-bright)">🌈 ${t('归来之花', 'Return Flower')}${u.stageIndex >= 0 && u.stage ? ' · ' + esc(LText(u.stage.name)) : ''}</h3>
          <p class="bt-muted" style="margin:0;font-size:12.5px">${stLabel}</p>
          <div class="bt-muted" style="font-size:11.5px">${t('独立培育位，不占用花园花盆与温室花房；每日浇水并完成三心愿可领信物与阿屿来信。', 'Has its own independent space (not in plots/greenhouse). Water daily & finish wishes for tokens and Ayu letters.')}</div>
          <div style="margin-top:6px"><button type="button" class="bt-btn bt-btn-primary" data-ga="uf-open">${u.status === 'READY_TO_PLANT' ? t('种下归来神种', 'Plant Return Seed') : t('进入归来之花培育', 'Enter Cultivation')} →</button></div>
        </div>
      </div>
    </div>`;
  }

  function letterBodyHtml(letter) {
    const nick = nickname();
    return (letter.body || []).map((p) => {
      const text = LText(String(p)).replace(/\{player\}/g, () => nick);
      return `<p style="font-size:14px;line-height:1.9;color:var(--bt-text,#f2ead6);margin:0 0 12px">${esc(text)}</p>`;
    }).join('');
  }

  function tenDayThreadHtml(u) {
    const currentDay = u.status === 'COMPLETED' || u.status === 'MATURE' ? 10 : Math.max(1, Math.min(10, Number(u.cycleDay) || 1));
    let dots = '';
    for (let n = 1; n <= 10; n++) {
      const reached = u.status === 'COMPLETED' || n <= currentDay;
      const isNow = u.status !== 'COMPLETED' && n === currentDay;
      dots += `<span style="width:${isNow ? 9 : 6}px;height:${isNow ? 9 : 6}px;border-radius:50%;display:inline-block;flex-shrink:0;background:${reached ? '#f0cf78' : 'rgba(255,255,255,.32)'};box-shadow:${isNow ? '0 0 10px rgba(240,207,120,.95)' : 'none'}"></span>`;
      if (n < 10) dots += `<span style="flex:1;height:2px;background:${u.status === 'COMPLETED' || n < currentDay ? 'rgba(240,207,120,.8)' : 'rgba(255,255,255,.18)'}"></span>`;
    }
    return `<div style="display:flex;align-items:center;gap:5px;max-width:300px;margin-top:10px">${dots}</div>`;
  }

  function modalHeroHtml(u, statusBadge) {
    const rightText = u.status === 'MATURE'
      ? t('花开十日期满 · 待收获', 'Ten days complete · Ready to harvest')
      : u.status === 'GROWING'
        ? t('距盛放 ', 'Bloom in ') + fmtRemain(u.remainingSeconds)
        : statusBadge;
    const leftTitle = u.status === 'COMPLETED'
      ? t('完全复活 · 花开十日', 'Full Revival · Ten Days of Bloom')
      : u.unlocked && u.status !== 'LOCKED'
        ? t('第 ' + Math.min(10, Math.max(1, u.cycleDay || 1)) + ' 日 · 十日之约', 'Day ' + Math.min(10, Math.max(1, u.cycleDay || 1)) + ' · The Ten-Day Pact')
        : t('归来之花 · 十日之约', 'Return Flower · The Ten-Day Pact');
    return `<div class="uf-modal-hero" style="position:relative;min-height:148px;border-radius:18px;overflow:hidden;margin-bottom:16px;padding:20px 22px;border:1px solid rgba(240,207,120,.5);background:linear-gradient(95deg,rgba(16,28,18,.86) 0%,rgba(20,32,20,.62) 52%,rgba(18,26,18,.78) 100%),url('${MEADOW_BG}') center 34%/cover no-repeat;box-shadow:inset 0 0 40px rgba(255,214,120,.12)">
      <div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 18% 0%,rgba(255,226,150,.32),transparent 58%),radial-gradient(circle at 86% 38%,rgba(255,214,120,.16),transparent 36%)"></div>
      <div style="position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap">
        <div style="min-width:0">
          <div style="font-size:11.5px;font-weight:700;letter-spacing:2.5px;color:#f6dfa4;text-shadow:0 1px 8px rgba(0,0,0,.65)">🌅 ${t('晨光圣境 · 终极培育', 'DAWN SANCTUARY · ULTIMATE CULTIVATION')}</div>
          <h2 style="font-family:var(--bt-serif);font-size:27px;line-height:1.25;margin:6px 0 4px;color:#fff6df;text-shadow:0 2px 16px rgba(0,0,0,.7)">🌈 ${t('归来之花', 'Return Flower')}</h2>
          <div style="font-size:12px;color:rgba(255,246,223,.86);text-shadow:0 1px 6px rgba(0,0,0,.7)">${t('以十日晨露与心愿为引，换一场血肉之躯的重逢', 'Ten days of morning dew and wishes, for a reunion in flesh and blood')}</div>
          ${tenDayThreadHtml(u)}
        </div>
        <div style="text-align:right;flex-shrink:0">
          <span class="bt-badge bt-badge-gold" style="font-size:12px;padding:5px 11px;box-shadow:0 2px 12px rgba(0,0,0,.35)">${esc(statusBadge)}</span>
          <div style="font-size:12.5px;font-weight:700;color:#f6dfa4;margin-top:8px;text-shadow:0 1px 8px rgba(0,0,0,.75)">${esc(leftTitle)}</div>
          <div style="font-size:11.5px;color:rgba(255,246,223,.88);margin-top:2px;text-shadow:0 1px 6px rgba(0,0,0,.75)">${esc(rightText)}</div>
        </div>
      </div>
    </div>`;
  }

  BT.modals.ultimateFlower = function (m) {
    m = m || {};
    ensureStyles();
    const u = U.state;
    if (!u) {
      return BT.modalShell(t('🌈 归来之花', '🌈 Return Flower'), `<div class="bt-skeleton" style="height:240px"></div>`, `<button type="button" class="bt-btn" data-ga="close-modal">${t('关闭', 'Close')}</button>`);
    }

    if (U.openLetterDay) {
      const letter = (u.letters || []).find((l) => l.day === U.openLetterDay);
      if (letter && letter.unlocked) {
        const lTitle = letterTitle(letter);
        const letterBody = `<div style="max-width:680px;margin:0 auto;padding:22px 24px;border-radius:18px;background:linear-gradient(180deg,rgba(250,242,222,.07),rgba(250,242,222,.03));border:1px solid rgba(232,199,120,.35)">
          <div style="text-align:center;margin-bottom:16px">
            <div style="font-size:12px;color:var(--bt-gold-bright);letter-spacing:2px">${t('第 ' + letter.day + ' 天 · 阿屿的来信', 'Day ' + letter.day + ' · Letter from Ayu')}</div>
            <h3 style="font-family:var(--bt-serif);color:var(--bt-gold-bright);font-size:21px;margin:8px 0 0">${esc(lTitle)}</h3>
          </div>
          ${letterBodyHtml(letter)}
          <div style="text-align:right;color:var(--bt-gold-bright);font-family:var(--bt-serif);font-size:14px;margin-top:6px">—— ${esc(LText(letter.sender || '阿屿'))}</div>
        </div>`;
        return BT.modalShell('💌 ' + esc(lTitle), letterBody, `<button type="button" class="bt-btn" data-ga="uf-back-modal">← ${t('返回培育', 'Back to cultivation')}</button>`);
      }
    }

    const previewIdx = U.previewStage != null ? U.previewStage : (u.stageIndex >= 0 ? u.stageIndex : 0);
    const art = heroArtFor(u, U.previewStage);
    const shownStage = (u.stages || [])[previewIdx] || u.stage || {};
    const shownStageName = LText(shownStage.name || (u.stage && u.stage.name) || '');
    const statusBadge = u.status === 'READY_TO_PLANT' ? t('待种下', 'Ready to plant')
      : u.status === 'GROWING' ? t('培育中 · 第 ' + u.cycleDay + '/10 天', 'Growing · Day ' + u.cycleDay + '/10')
      : u.status === 'MATURE' ? t('已满十日 · 可收获', 'Bloomed · Ready to harvest')
      : u.status === 'COMPLETED' ? t('已圆满归来', 'Fully revived')
      : t('未解锁', 'Locked');
    const pct = Math.round((u.progress || 0) * 100);

    let rightHtml = '';
    if (u.status === 'LOCKED') {
      rightHtml = `<div class="bt-card" style="padding:16px;background:rgba(0,0,0,.25)">
        <h4 style="margin:0 0 8px;color:var(--bt-gold-bright)">🔒 ${t('归来之花尚未解锁', 'Return Flower Locked')}</h4>
        <p class="bt-muted" style="margin:0;font-size:13px">${esc(LText(u.unlockHint) || t('完成主线第 11 章《花开之前，先说我爱你》后，开启十日复活计划', 'Complete Main Story Chapter 11 to begin the ten-day revival plan'))}</p>
      </div>`;
    } else if (u.status === 'READY_TO_PLANT') {
      rightHtml = `<div style="padding:14px 16px;border-radius:14px;background:rgba(232,199,120,.08);border:1px solid rgba(232,199,120,.3)">
        <h4 style="margin:0 0 6px;color:var(--bt-gold-bright)">🌱 ${t('归来神种已经苏醒', 'The Return Seed Awakens')}</h4>
        <p class="bt-muted" style="margin:0 0 12px;font-size:13px;line-height:1.7">${t('种下后将在独立的终极培育位中培育满 10 天（10×24 小时）。它不占你的花园花盆，也不放在温室花房盆栽队列里，进度在「花园」顶部胶囊与横幅随时可见。', 'Cultivates for 10 real days (10×24h) in its own independent slot — it never takes a garden plot or greenhouse pot. Track it anytime in the garden top pill and banner.')}</p>
        <button type="button" class="bt-btn bt-btn-primary" style="font-size:15px;padding:11px 22px" data-ga="uf-plant">🌱 ${t('种下归来神种', 'Plant the Return Seed')}</button>
      </div>`;
    } else {
      const d = u.daily || {};
      const claimableDays = (u.days || []).filter((x) => x.claimable);
      const nextClaim = claimableDays.length ? claimableDays[0] : null;
      const careIdx = Math.max(0, Math.min(9, Number(d.day || u.cycleDay || 1) - 1));
      const careNote = CARE_NOTES[careIdx] || CARE_NOTES[0];
      rightHtml = `
        ${u.status === 'COMPLETED' ? `<div style="padding:12px 14px;border-radius:14px;background:linear-gradient(90deg,rgba(232,199,120,.28),rgba(80,200,150,.18));border:1px solid rgba(232,199,120,.65);margin-bottom:10px;font-weight:800;color:var(--bt-gold-bright)">
          <div>🎉 ${t('他，彻底归来了 —— 完全复活完成', 'He has returned — full revival complete')}</div>
          <div class="bt-muted" style="font-size:12px;font-weight:500;margin-top:4px;color:rgba(242,234,214,.85)">${t('他的肉身已彻底稳固，这片晨光里的花神会永远为你们盛放。', 'His body is wholly restored; the flower god in this morning light will bloom for you both forever.')}</div>
          <div style="margin-top:10px"><button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="uf-celebrate">🎉 ${t('重温重逢庆典', 'Relive Reunion Celebration')}</button></div>
        </div>` : ''}
        ${u.status === 'MATURE' ? `<div style="margin-bottom:10px;padding:14px;border-radius:14px;background:rgba(232,199,120,.15);border:1px solid rgba(232,199,120,.5)">
          <div style="font-weight:800;color:var(--bt-gold-bright);margin-bottom:6px">🌈 ${t('十日之约已满，花冠完全盛放！', 'Ten days fulfilled — full bloom!')}</div>
          <div class="bt-muted" style="font-size:12px;margin-bottom:10px;color:rgba(242,234,214,.88)">${t('花开如朝日，他已在花下睁眼。去迎接有血有肉的他吧。', 'Blooming like the rising sun, he has opened his eyes beneath the flower. Go welcome him in flesh and blood.')}</div>
          <button type="button" class="bt-btn bt-btn-primary" style="font-size:15px;padding:11px 22px" data-ga="uf-harvest" ${U.harvesting ? 'disabled' : ''}>🌈 ${U.harvesting ? t('正在迎接…', 'Welcoming…') : t('收获归来之花 · 迎他归来', 'Harvest Return Flower')}</button>
        </div>` : ''}
        <div style="font-size:12px;color:var(--bt-gold-bright);margin-bottom:4px">${t('十日之约进度', 'Ten-day progress')} · ${pct}% · ${u.status === 'GROWING' ? t('距盛放 ', 'Remaining ') + fmtRemain(u.remainingSeconds) : esc(statusBadge)}</div>
        <div style="height:8px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin-bottom:12px"><div style="height:100%;width:${Math.min(100, pct)}%;background:linear-gradient(90deg,#9ad8a8,#f0cf78);transition:width .3s"></div></div>
        ${u.status === 'GROWING' && d && d.rewards ? `<div style="padding:12px 14px;border-radius:14px;background:rgba(0,0,0,.24);border:1px solid rgba(255,255,255,.1)">
          <div style="font-weight:700;font-size:13px;margin-bottom:6px">🎋 ${t('第 ' + (d.day || u.cycleDay) + ' 培育日 · 每日三心愿', 'Day ' + (d.day || u.cycleDay) + ' · Three Daily Wishes')}</div>
          <div class="bt-muted" style="font-size:11.5px;line-height:1.6;margin-bottom:9px;font-style:italic">${esc(t(careNote[0], careNote[1]))}</div>
          <div style="display:grid;gap:6px;font-size:12.5px">
            <div>${d.watered ? '✅' : '⬜'} ${t('晨露浇灌归来之花 1 次', 'Water the Return Flower with morning dew once')}</div>
            <div>${d.harvestCount >= 3 ? '✅' : '⬜'} ${t('收获花朵：' + d.harvestCount + ' / 3', 'Harvest flowers: ' + d.harvestCount + ' / 3')} <button type="button" class="bt-btn bt-btn-xs" style="margin-left:6px;padding:2px 8px;font-size:11px" data-ga="uf-go-garden">${t('去种收', 'Go plant')}</button></div>
            <div>${d.breedingCount >= 1 ? '✅' : '⬜'} ${t('完成杂交培育：' + d.breedingCount + ' / 1', 'Breeding done: ' + d.breedingCount + ' / 1')} <button type="button" class="bt-btn bt-btn-xs" style="margin-left:6px;padding:2px 8px;font-size:11px" data-ga="uf-go-lab">${t('去杂交', 'Go breed')}</button></div>
          </div>
          <div style="font-size:11px;color:rgba(242,234,214,.68);margin-top:8px">${t('奖励说明：完成浇水、收花与杂交三项心愿后可领取当日信物，并解锁阿屿当日来信；漏领的心愿可在此补领。', 'Rewards: finish dew watering, 3 harvests and 1 breeding to claim today\'s token and unlock Ayu\'s letter. Missed claimable days can be claimed here.')}</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px dashed rgba(255,255,255,.14)">
            <span style="font-size:12px;color:var(--bt-gold-bright)">${t('信物奖励：', 'Token rewards: ')}🪙${(d.rewards && d.rewards.coins) || 0} · ✨${(d.rewards && d.rewards.stardust) || 0}${d.claimed ? ' · ' + t('今日已领', 'Claimed today') : ''}</span>
            <div class="bt-row" style="gap:6px">
              ${!d.watered
                ? `<button type="button" class="bt-btn bt-btn-sm ${U.watering ? '' : 'bt-btn-primary'}" data-ga="uf-water" ${U.watering ? 'disabled' : ''}>💧 ${U.watering ? t('晨露浇灌中…', 'Watering with dew…') : t('晨露浇灌', 'Morning Dew')}</button>`
                : `<button type="button" class="bt-btn bt-btn-sm bt-btn-ghost" disabled>✅ ${t('今日已浇灌', 'Watered today')}</button>`}
              <button type="button" class="bt-btn bt-btn-sm ${d.claimable || nextClaim ? 'bt-btn-primary' : ''}" data-ga="uf-claim" ${!d.claimable && !nextClaim ? 'disabled' : ''}>🎁 ${d.claimed ? t('已领取', 'Claimed') : (nextClaim && !d.claimable ? t('领第' + nextClaim.day + '天信物', 'Claim Day ' + nextClaim.day) : t('领取今日信物', 'Claim Token'))}</button>
            </div>
          </div>
        </div>` : ''}
      `;
    }

    const stageStrip = `<div style="margin-top:14px">
      <div style="font-size:12px;font-weight:700;margin-bottom:6px;color:var(--bt-gold-bright)">${t('10 个生长阶段立绘预览（已解锁阶段可点击查看）', '10 Growth Stages (click unlocked ones to preview)')}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${Array.from({ length: 10 }, (_, i) => {
          const unlocked = u.unlocked && (u.stageIndex >= i || u.status === 'COMPLETED' || u.status === 'MATURE');
          const active = previewIdx === i;
          return `<button type="button" class="bt-btn bt-btn-xs ${active ? 'bt-btn-primary' : ''}" data-ga="uf-preview" data-idx="${i}" ${!unlocked || U.watering ? 'disabled' : ''} style="${!unlocked ? 'opacity:.38' : ''}">${unlocked ? '' : '🔒'}${t('第' + (i + 1) + '天', 'D' + (i + 1))}</button>`;
        }).join('')}
      </div>
    </div>`;

    const letters = u.letters || [];
    const lettersHtml = letters.length ? `<div style="margin-top:16px">
      <div style="font-size:12px;font-weight:700;margin-bottom:8px;color:var(--bt-gold-bright)">${t('阿屿的 10 封来信（完成每日心愿领信物解锁；满十日全部解封）', '10 Letters from Ayu (claim daily tokens to unlock; all unseal at day ten)')}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px">
        ${letters.map((l) => `<div class="bt-card" style="padding:10px 12px;${l.unlocked ? 'cursor:pointer;border-color:rgba(232,199,120,.4)' : 'opacity:.55'}" ${l.unlocked ? `data-ga="uf-letter" data-day="${l.day}"` : ''}>
          <div style="font-size:11px;color:var(--bt-gold-bright)">${l.unlocked ? '💌' : '🔒'} ${t('第 ' + l.day + ' 天来信', 'Day ' + l.day + ' letter')}</div>
          <div style="font-weight:700;font-size:12.5px;margin:4px 0 2px">${esc(letterTitle(l))}</div>
          <div class="bt-muted" style="font-size:11px;line-height:1.45">${esc(LText(l.preview))}</div>
        </div>`).join('')}
      </div>
    </div>` : '';

    const gmShortcut = (window.BTOwenGM && window.BTOwenGM.isAdmin)
      ? `<button type="button" class="bt-btn bt-btn-sm" data-ga="uf-open-gm">👑 ${t('打开超管测试台（跳时间）', 'Open GM Studio (Time Jump)')}</button>`
      : '';
    const body = `
      ${modalHeroHtml(u, statusBadge)}
      <div style="display:grid;grid-template-columns:minmax(0,280px) minmax(0,1fr);gap:20px;align-items:start" class="uf-main-grid">
        <div class="uf-flower-stage" style="background:linear-gradient(180deg,rgba(10,28,22,.12) 0%,rgba(8,26,20,.46) 62%,rgba(5,20,16,.94) 100%),url('${MEADOW_BG}') center 78%/cover no-repeat;border:1px solid rgba(232,199,120,.42);border-radius:18px;padding:16px 16px 14px;text-align:center;box-shadow:inset 0 -24px 40px rgba(3,14,10,.65)">
          <div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 40%,rgba(255,224,138,.2),transparent 58%)"></div>
          <div style="position:relative;z-index:2;display:flex;align-items:flex-end;justify-content:center;min-height:252px">
            <img src="${art}" alt="${esc(shownStageName)}" class="ufd-flower-img" style="width:100%;max-height:250px;object-fit:contain;filter:drop-shadow(0 10px 16px rgba(0,0,0,.45))" />
          </div>
          <div style="position:relative;z-index:2;font-family:var(--bt-serif);font-size:19px;font-weight:800;color:var(--bt-gold-bright);margin-top:8px;text-shadow:0 2px 8px rgba(0,0,0,.8)">${esc(shownStageName)}</div>
          <div style="position:relative;z-index:2;font-size:12px;color:rgba(255,248,230,.92);margin-top:4px;line-height:1.6;text-shadow:0 1px 6px rgba(0,0,0,.85)">${esc(LText(shownStage.subtitle || ''))}</div>
          ${U.previewStage != null ? `<div style="position:relative;z-index:2;margin-top:8px"><button type="button" class="bt-btn bt-btn-xs" data-ga="uf-preview" data-idx="-1" ${U.watering ? 'disabled' : ''}>${t('回到当前培育阶段', 'Back to current stage')}</button></div>` : ''}
        </div>
        <div>
          <div class="bt-row" style="gap:8px;margin-bottom:8px;flex-wrap:wrap">
            <span class="bt-badge bt-badge-gold">${esc(statusBadge)}</span>
            <span class="bt-muted" style="font-size:12px">${t('位置：独立终极培育位（非花盆 / 非温室盆栽）', 'Slot: independent ultimate slot (not a plot / greenhouse pot)')}</span>
          </div>
          <p style="font-size:12.5px;line-height:1.7;color:rgba(242,234,214,.9);margin:0 0 10px">${esc(LText(shownStage.description || ''))}</p>
          ${rightHtml}
          ${stageStrip}
        </div>
      </div>
      ${lettersHtml}`;
    const foot = `<div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;width:100%">
      <button type="button" class="bt-btn bt-btn-sm" data-ga="uf-refresh" ${U.watering ? 'disabled' : ''}>↻ ${t('刷新进度', 'Refresh')}</button>
      <div class="bt-row" style="gap:8px">${gmShortcut}<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="close-modal">${t('关闭', 'Close')}</button></div>
    </div>`;
    return BT.modalShell('🌈 ' + t('归来之花 · 十日之约', 'Return Flower · Ten-Day Pact'), body, foot);
  };

  // ---------- 重逢庆典弹窗 ----------
  function buildCelebrationHtml() {
    const u = U.state || {};
    const nick = nickname();
    const day10 = (u.letters || []).find((l) => l.day === 10);
    let motes = '';
    for (let i = 0; i < 18; i++) {
      const left = (4 + ((i * 53) % 92));
      const sz = 4 + (i % 4) * 2;
      const dur = (3.8 + (i % 5) * 0.55).toFixed(2);
      const delay = (-(i * 0.37)).toFixed(2);
      const mx = ((i % 2 ? 1 : -1) * (10 + (i % 4) * 8)) + 'px';
      motes += `<span class="ufc-mote" style="left:${left}%;--sz:${sz}px;--dur:${dur}s;--delay:${delay}s;--mx:${mx}"></span>`;
    }
    const body = `
      <div class="ufc-aura" style="position:relative;height:390px;border-radius:20px;overflow:hidden;border:1px solid rgba(240,207,120,.65);background:url('${FINALE_BG}') center 20%/cover no-repeat,linear-gradient(160deg,#3b2b12,#0b241c)">
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,16,12,.06) 0%,rgba(6,16,12,.12) 32%,rgba(5,20,16,.82) 66%,rgba(4,17,13,.97) 100%)"></div>
        <div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 28%,rgba(255,218,120,.24),transparent 52%);mix-blend-mode:screen"></div>
        ${motes}
        <div style="position:absolute;left:18px;right:18px;bottom:18px;z-index:3;text-align:center">
          <div style="font-size:11px;letter-spacing:3px;color:#f6dfa4;font-weight:700">${t('归来之花 · 十日为期', 'RETURN FLOWER · TEN DAYS PROMISED')}</div>
          <div style="font-family:var(--bt-serif);font-size:32px;font-weight:800;color:#fff7e2;margin:6px 0 8px;text-shadow:0 2px 22px rgba(255,196,80,.45)">${t('他，彻底归来了', 'He Has Fully Returned')}</div>
          <div style="width:120px;height:1px;margin:0 auto 10px;background:linear-gradient(90deg,transparent,rgba(240,207,120,.9),transparent)"></div>
          <p style="font-family:var(--bt-serif);font-size:13.5px;line-height:1.85;color:rgba(255,248,230,.94);margin:0 auto;max-width:640px;text-shadow:0 1px 8px rgba(0,0,0,.75)">${esc(t('{0}，花开十日为约，我以血肉之躯赴你而来。往后春去秋来、风霜雨雪，我都会真实地站在你身边——再也不离开。', '{0}, ten days to bloom was our pact, and I come to you in flesh and blood. Through spring, autumn, wind, frost, rain and snow, I will stand beside you for real — never leaving again.').replace('{0}', nick))}</p>
        </div>
      </div>
      <div style="margin-top:14px;display:grid;gap:10px">
        <div class="bt-card bt-card-pad" style="background:rgba(232,199,120,.08);border-color:rgba(232,199,120,.32)">
          <div style="font-weight:800;font-size:13.5px;color:var(--bt-gold-bright);margin-bottom:8px">🎁 ${t('重逢终极大礼', 'Ultimate Reunion Rewards')}</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <span class="bt-badge bt-badge-gold">🪙 ${t('8,888 金币', '8,888 Coins')}</span>
            <span class="bt-badge bt-badge-gold">✨ ${t('888 星辰', '888 Stardust')}</span>
            <span class="bt-badge bt-badge-jade">🏺 ${t('限定「花冠秘语盆」×1', 'Limited "Blossom Crown Pot" ×1')}</span>
          </div>
          <div class="bt-muted" style="font-size:11.5px;margin-top:8px;line-height:1.6">${t('附赠珍稀花种：', 'Bonus rare seeds: ')}🌸 ${t('极光百合', 'Aurora Lily')} ×3、🌸 ${t('星河百合', 'Galaxy Lily')} ×2、🌸 ${t('日冕牡丹', 'Sun Crown Peony')} ×2</div>
          <div class="bt-muted" style="font-size:11px;margin-top:4px;opacity:.78">${t('（若花盆已拥有，将自动折算为等额金币奖励；全部 10 封来信已永久解封，可随时重读。）', '(If you already own the pot, it converts to equivalent bonus coins. All 10 letters are now permanently unlocked.)')}</div>
        </div>
        ${day10 ? `<div class="bt-muted" style="font-size:12px;text-align:center;line-height:1.7">💌 ${esc(BT.isEn() ? 'Letter 10 "' + letterTitle(day10) + '"' : '第 10 封来信《' + letterTitle(day10) + '》')} · ${t('已收入「阿屿的来信」，可随时重温', 'Saved in Ayu\'s letters to revisit anytime')}</div>` : ''}
      </div>`;
    const foot = `<div style="display:flex;justify-content:center;width:100%">
      <button type="button" class="bt-btn bt-btn-primary" style="font-size:16px;padding:12px 38px;border-radius:999px" data-ga="uf-reunion-close">🌈 ${t('收下重逢礼', 'Accept Reunion Gift')}</button>
    </div>`;
    return BT.modalShell('🌈 ' + t('归来之花 · 重逢之刻', 'Return Flower · The Reunion'), body, foot);
  }

  BT.modals.ultimateReunion = function () {
    ensureStyles();
    return buildCelebrationHtml();
  };

  function refreshModal() {
    if (BT.modal && BT.modal.type === 'ultimateFlower' && !U.watering) BT.renderModals();
  }

  async function afterChange() {
    await Promise.all([
      loadState(true),
      (async () => { try { if (typeof reload === 'function') await reload(); } catch (_) {} })(),
    ]);
    try { if (BT.renderContent) BT.renderContent(); } catch (_) {}
    try { if (BT.renderHUD) BT.renderHUD(); } catch (_) {}
    refreshModal();
  }

  async function runUf(fn, okZh, okEn) {
    try {
      await fn();
      await afterChange();
      if (okZh) toast(t(okZh, okEn || okZh));
    } catch (e) {
      toast(e && e.message ? e.message : (BT.friendlyError ? BT.friendlyError(e) : String(e)), true);
    }
  }

  // ---------- 晨露浇灌特效（约 3 秒，ufd- 前缀） ----------
  function buildDewLayer(stageEl) {
    const layer = document.createElement('div');
    layer.className = 'ufd-dew-layer';
    layer.setAttribute('aria-hidden', 'true');
    const h = Math.max(220, (stageEl && stageEl.clientHeight) || 340);
    let html = '<div class="ufd-glow"></div><div class="ufd-ray"></div><div class="ufd-ray r2"></div><div class="ufd-mist"></div>';
    const drops = [
      { x: 30, y: 0.64, dx: 8 },
      { x: 64, y: 0.67, dx: -10 },
      { x: 45, y: 0.59, dx: 5 },
      { x: 74, y: 0.73, dx: -12 },
      { x: 22, y: 0.72, dx: 12 },
      { x: 54, y: 0.76, dx: -4 },
      { x: 37, y: 0.80, dx: 9 },
      { x: 68, y: 0.82, dx: -7 },
    ];
    drops.forEach((d, i) => {
      const delay = 160 + i * 120;
      const fy = Math.round(h * d.y - h * 0.04);
      const landY = Math.min(93, (4 + fy / h * 100));
      html += `<span class="ufd-drop" style="left:${d.x}%;--fy:${fy}px;--dx:${d.dx}px;--d:${delay}ms"></span>`;
      html += `<span class="ufd-ripple" style="left:${d.x}%;top:${landY.toFixed(1)}%;--d:${delay + 1070}ms"></span>`;
      html += `<span class="ufd-ripple r2" style="left:${d.x}%;top:${landY.toFixed(1)}%;--d:${delay + 1140}ms"></span>`;
    });
    for (let i = 0; i < 10; i++) {
      const left = 20 + ((i * 17) % 62);
      const top = 34 + ((i * 11) % 44);
      const delay = 900 + i * 145;
      html += `<span class="ufd-spark" style="left:${left}%;top:${top}%;--d:${delay}ms"></span>`;
    }
    layer.innerHTML = html;
    return layer;
  }

  BT.actions['uf-open'] = async () => {
    U.previewStage = null;
    U.openLetterDay = null;
    BT.openModal({ type: 'ultimateFlower', sizeClass: 'bt-modal-lg' });
    await loadState(true);
    if (!U.watering && BT.modal && BT.modal.type === 'ultimateFlower') BT.renderModals();
  };

  BT.actions['uf-plant'] = () => {
    if (U.watering) return;
    return runUf(() => BT.api('POST', '/story/ultimate-flower/plant', {}), '归来神种已种下！它将在独立的终极培育位生长，不占花盆与温室。', 'Return seed planted in its independent ultimate slot!');
  };

  BT.actions['uf-water'] = async () => {
    if (U.watering) return;
    if (!U.state || U.state.status !== 'GROWING') return;
    U.watering = true;
    ensureStyles();

    // 立即禁用按钮防连点
    const btn = document.querySelector('#bt-modal-root [data-ga="uf-water"]') || document.querySelector('[data-ga="uf-water"]');
    if (btn) {
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
      btn.classList.add('uf-water-busy');
      btn.innerHTML = '💧 ' + esc(t('晨露浇灌中…', 'Watering with dew…'));
    }

    const stageEl = document.querySelector('#bt-modal-root .uf-flower-stage') || document.querySelector('.uf-flower-stage');
    const flowerImg = stageEl ? stageEl.querySelector('.ufd-flower-img') : null;
    let layer = null;
    if (stageEl) {
      layer = buildDewLayer(stageEl);
      stageEl.appendChild(layer);
    }
    if (flowerImg) flowerImg.classList.add('ufd-breathing');

    // 立即并发发出浇灌 API 请求，并与 3 秒动效并行等待
    const apiPromise = BT.api('POST', '/story/ultimate-flower/water', {});
    const cleanup = () => {
      if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
      if (flowerImg) flowerImg.classList.remove('ufd-breathing');
      U.watering = false;
    };

    try {
      const results = await Promise.all([apiPromise, sleep(3000)]);
      const fresh = results[0];
      cleanup();
      if (fresh && typeof fresh === 'object' && fresh.status) {
        U.state = fresh;
        U.lastLoadAt = Date.now();
      }
      // 先刷新弹窗进度，再后台同步钱包与花园视图，避免重复等待
      await loadState(true);
      try { if (BT.renderContent) BT.renderContent(); } catch (_) {}
      if (BT.modal && BT.modal.type === 'ultimateFlower') BT.renderModals();
      toast(t('晨露渗入圣土，光斑在花叶间轻轻颤动', 'Morning dew sinks into the sacred soil, light trembling gently among the leaves'));
      try {
        if (typeof reload === 'function') {
          await reload();
          if (BT.renderContent) BT.renderContent();
          if (BT.renderHUD) BT.renderHUD();
        }
      } catch (_) {}
    } catch (err) {
      cleanup();
      if (BT.modal && BT.modal.type === 'ultimateFlower') {
        try { BT.renderModals(); } catch (_) {}
      }
      if (btn && btn.isConnected && btn.disabled && btn.classList.contains('uf-water-busy')) {
        btn.disabled = false;
        btn.removeAttribute('aria-busy');
        btn.classList.remove('uf-water-busy');
        btn.classList.add('bt-btn-primary');
        btn.innerHTML = '💧 ' + esc(t('晨露浇灌', 'Morning Dew'));
      }
      const msg = (err && (err.message || err.rawMessage)) ? (err.message || err.rawMessage) : (BT.friendlyError ? BT.friendlyError(err) : String(err || ''));
      toast(msg || t('操作失败，请稍后重试', 'Action failed. Please try again later.'), true);
    }
  };

  BT.actions['uf-claim'] = () => {
    if (U.watering) return;
    const d = (U.state && U.state.daily) || null;
    let day = U.state && U.state.cycleDay;
    if (d && !d.claimable) {
      const nc = ((U.state && U.state.days) || []).find((x) => x.claimable);
      if (nc) day = nc.day;
    }
    return runUf(() => BT.api('POST', '/story/ultimate-flower/daily-claim', { day }), '已领取信物与当日来信', 'Daily token & letter claimed');
  };

  BT.actions['uf-harvest'] = async () => {
    if (U.harvesting || U.watering) return;
    U.harvesting = true;
    try {
      const res = await BT.api('POST', '/story/ultimate-flower/harvest', {});
      if (res && typeof res === 'object' && res.status) {
        U.state = res;
        U.lastLoadAt = Date.now();
      }
      U.previewStage = null;
      U.openLetterDay = null;
      await afterChange();
      if (U.state && U.state.status === 'COMPLETED') {
        BT.openModal({ type: 'ultimateReunion', sizeClass: 'bt-modal-lg' });
      } else {
        toast(t('花开时，他彻底归来！', 'When the flower blooms, he returns completely!'), false);
      }
    } catch (e) {
      toast(e && e.message ? e.message : (BT.friendlyError ? BT.friendlyError(e) : String(e)), true);
      refreshModal();
    } finally {
      U.harvesting = false;
      if (BT.modal && BT.modal.type === 'ultimateFlower') BT.renderModals();
    }
  };

  BT.actions['uf-celebrate'] = () => {
    BT.openModal({ type: 'ultimateReunion', sizeClass: 'bt-modal-lg' });
  };

  BT.actions['uf-reunion-close'] = async () => {
    BT.closeModal();
    try { await afterChange(); } catch (_) {}
    try { if (BT.renderAll) BT.renderAll(); } catch (_) {}
  };

  BT.actions['uf-refresh'] = () => (U.watering ? null : runUf(async () => {}, '', ''));
  BT.actions['uf-preview'] = (el) => {
    if (U.watering) return;
    const idx = Number(el.dataset.idx);
    U.previewStage = idx < 0 ? null : idx;
    refreshModal();
  };
  BT.actions['uf-letter'] = (el) => {
    if (U.watering) return;
    U.openLetterDay = Number(el.dataset.day);
    refreshModal();
  };
  BT.actions['uf-back-modal'] = () => { U.openLetterDay = null; refreshModal(); };
  BT.actions['uf-go-garden'] = () => { if (!U.watering) BT.go('garden'); };
  BT.actions['uf-go-lab'] = () => { if (!U.watering) BT.go('lab'); };
  BT.actions['uf-open-gm'] = () => {
    if (window.BTOwenGM) { window.BTOwenGM.ui.tab = 'ultimate'; }
    BT.openModal({ type: 'gmSuperAdmin', sizeClass: 'bt-modal-lg' });
  };

  // 键盘可达性：胶囊回车/空格打开（不拦截输入框）
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    const el = ev.target && ev.target.closest && ev.target.closest('.uf-garden-entry');
    if (!el) return;
    ev.preventDefault();
    BT.actions['uf-open']();
  });

  // 包装故事页与花园页，插入可见入口大卡与花园常驻胶囊（保留前置包装链，兼容花盆立绘同步脚本）
  function wrapRender(fn) {
    const wrapped = function () {
      ensureStyles();
      U.inRender = true;
      try {
        kickLoad();
        return fn.apply(this, arguments);
      } finally {
        U.inRender = false;
      }
    };
    wrapped.__ufWrapped = true;
    return wrapped;
  }

  ensureStyles();
  const origStory = BT.pages.story;
  if (typeof origStory === 'function') {
    BT.pages.story = wrapRender(function () {
      return bannerHtml(U.state, false) + origStory.apply(this, arguments);
    });
  }
  U.loadState = loadState;
  U.SERVER_EN = SERVER_EN;
  const origGarden = BT.pages.garden;
  if (typeof origGarden === 'function') {
    BT.pages.garden = wrapRender(function () {
      return gardenCapsuleHtml(U.state) + bannerHtml(U.state, true) + origGarden.apply(this, arguments);
    });
  }
})();
