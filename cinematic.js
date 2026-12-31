/* Bloomtopia 新序章舞台（12 拍完整互动序章）
 * 文案以 iOS CinematicStage.swift 的 PrologueCinematicStage 为准。
 * 兼容旧接口 mount / open / close / destroy，并通过包装 BT.pages.story 提供「重温序章」入口。
 */
(function () {
  'use strict';

  var STYLE_ID = 'btpro-style';
  var ASSET_BASE = './assets/cinematic/prologue/';
  var VESPER_AVATAR = './assets/cinematic/cine-vesper.jpg';
  var CHECKPOINT_PREFIX = 'bloomtopia-prologue-beat-v1:';
  var RING_C = (2 * Math.PI * 17).toFixed(2); // r=17 圆环周长 ≈ 106.81

  var EN_MAP = {
    '序章 · 晨光与花种': 'Prologue · Morning Light & Seeds',
    '序章 · 异花前兆': 'Prologue · An Ominous Bloom',
    '序章 · 实验室警报': 'Prologue · Lab Alarm',
    '序章 · 护住你': 'Prologue · Shielding You',
    '序章 · 把他夺回来': 'Prologue · Bring Him Back',
    '序章 · 最后一粒种子': 'Prologue · The Last Seed',
    '序章 · 花息法则': 'Prologue · The Law of Bloom Breath',
    '序章 · 种进春天里': 'Prologue · Planting Him in Spring',
    '序章 · 灵魂初语': 'Prologue · First Words of a Soul',
    '跳过': 'Skip',
    '跳过序章': 'Skip Prologue',
    '切换语言': 'Switch language',
    '继续': 'Continue',
    '重温序章': 'Replay Prologue',
    '序章 · 生命种子的约定': 'Prologue · The Promise of the Living Seed',
    '重温温室异变、斩断花冠与接住生命种子的完整记忆。重温不会改变你的花园进度。': 'Relive the greenhouse disaster, the desperate slash, and the moment you caught his soul. Replaying never changes your garden progress.',
    '阿屿': 'Ayu',
    '花屿 · 阿屿': 'Bloomtopia · Ayu',
    '这粒新品种我调了四十一次色。名字留给你——等你亲手种开花的那天，你来起。别皱眉头了，岛北的灰眠病，我会想出办法的。': 'I mixed the color forty-one times for this new variety. The name is yours—choose it the day you make it bloom with your own hands. Don\'t frown like that. The Grey Blight on North Island... I\'ll find a cure. I promise.',
    '接过花种': 'Take the Seed',
    '我（内心）': 'Me (Inner Voice)',
    '花屿 · 我的心声': 'Bloomtopia · My Thoughts',
    '给灰眠病找解法的三个月，他总把自己关在温室最里层。今晚玻璃舱里那株紫花苞安静得反常——仪器上的“星蚀因子”红光刚闪过去，花冠底下就裂开了一道细缝。': 'For three months, chasing a cure for the Grey Blight, he locked himself away in the deepest room of the greenhouse. Tonight, the purple bud in its glass chamber is eerily quiet—an alert for the "Star-Eclipse Factor" just flashed red, and a hairline crack opened beneath the corolla.',
    '推门进去看看': 'Push open the door and look',
    '快跑！': 'Run!',
    '刚推开温室的门，玻璃就在紫光里炸开。巨型花冠撑破穹顶，他一把将我护到身后。': 'The moment I pushed open the greenhouse door, the glass exploded in violet light. A giant corolla burst through the dome—and he pulled me behind him to shield me.',
    '小心！': 'Watch out!',
    '别过来！': 'Stay back!',
    '他反手把我往门外推，紫色藤蔓却卷住了他的手腕。他还在朝我摇头让我走——我凭什么走。': 'He shoved me toward the door, but violet vines coiled around his wrist. He was still shaking his head at me, telling me to go—how could I ever leave him?',
    '我不会丢下你': 'I won\'t leave you',
    '抓住他！': 'Grab him!',
    '别合上！': 'Don\'t close!',
    '把他还给我……': 'Give him back to me...',
    '花瓣一层层合拢，金色的光丝正从他的身体里被抽走。我跌坐在台阶上，指尖碰到了墙边的修枝斧。': 'Petal by petal, the flower is closing in. Golden threads of light are being drawn out of his body. I fall to my knees on the steps, and my fingertips brush against the pruning axe leaning by the wall.',
    '他伸着手拼命往光里够，可花口已经吞到了他的肩膀——': 'He reaches desperately toward the light, straining with all his might—but the maw of the flower has already swallowed him up to his shoulders—',
    '最后一眼，是他的手还停在花缝外。我不能让他就这么消失。': 'The last thing I see is his hand, still reaching out through the narrowing seam. I can\'t let him disappear like this.',
    '抓起斧头，冲进去！': 'Grab the axe and rush in!',
    '向左挥动手指，斩断花冠': 'Swipe left to sever the corolla',
    '向左挥动手指，斩断花冠！': 'Swipe left to sever the corolla!',
    '沿金色弧线一划，让刀光斩碎花冠': 'Slash along the golden arc and shatter the flower\'s crown',
    '挥斧斩花！': 'Swing the axe!',
    '花冠斩裂！': 'Corolla severed!',
    '长按画面，接住这粒种子': 'Press and hold to catch the seed',
    '花冠斩裂，他的魂光顺着金丝落进琥珀。长按双手，把他接住。': 'The corolla splits open, and his soul-light follows golden threads down into amber. Press and hold with both hands—catch him.',
    '捧起种子': 'Cradle the seed',
    '他在回应你……': 'He\'s responding to you...',
    '晚星': 'Vesper',
    '花屿 · 守园花灵': 'Bloomtopia · Guardian Spirit of the Garden',
    '你已经接住他了——种子在认你的手。我是晚星，守园的花灵。花息法则会让深缘之人的灵魂退回最珍视的种子：普通的花养魂，新花色重塑肉身。把他种下吧，我只能护到这里了……': 'You\'ve caught him—the seed knows your hand. I am Vesper, a spirit who watches over this garden. By the Law of Bloom Breath, the soul of a deeply bonded one returns to the seed he treasures most: common blooms nurture the soul, and new flower hues reshape the body. Plant him now... this is as far as my protection can take you.',
    '听她的，种下种子': 'Listen to her and plant the seed',
    '晚星说，你会回到最珍视的种子。既然它的名字留给了我——阿屿，这一次换我把你亲手种开花。': 'Vesper said you would return to the seed you treasure most. Since you left its name to me—Ayu, this time it\'s my turn to plant you and make you bloom with my own hands.',
    '亲手种下原种': 'Plant the original seed myself',
    '向下拖动种子放入土中': 'Drag the seed down into the soil',
    '别怕。这一次，换我把你种进春天里。': 'Don\'t be afraid. This time, let me be the one to plant you into spring.',
    '浇一点水': 'Water it a little',
    '他在等我……': 'He\'s waiting for me...',
    '嫩芽破土了……土里升起一缕好暖的光。': 'A tender sprout broke through the soil... a wonderfully warm light is rising from the earth.',
    '轻触光丝': 'Touch the light thread',
    '轻触光丝 3 次': 'Touch the light threads 3 times',
    '轻触嫩芽上的金色光丝，告诉他你在这里': 'Touch the golden threads on the sprout and let him know you\'re here',
    '点得越近，他就听得越清楚': 'The closer your touch, the clearer he can hear you',
    '……是你吗？': '...Is that you?',
    '这声音……好暖。': 'This voice... it\'s so warm.',
    '我好像，离你很近……': 'I feel... so close to you...',
    '阿屿（灵魂）': 'Ayu (Soul)',
    '……水，好像还不错。你一直都在这里，对不对？': '...The water... it tastes kind of nice. You\'ve been here all along, haven\'t you?',
    '傻瓜，我当然在。怎么才能把你变回来？': 'You silly thing, of course I am. How do I bring you back?',
    '下次再敢一个人逞强，我就不给你浇水了。': 'Try playing the hero all by yourself again, and I won\'t water you next time.',
    '……我就知道。晚星把花息法则都告诉你了吧？普通的花养我的魂，新花替我重塑肉身。别怕，这次换我教你——先种出我们的第一朵花吧。': '...I knew it. Vesper told you about the Law of Bloom Breath, didn\'t she? Common flowers nurture my soul, and new hues will reshape my body. Don\'t be afraid—this time, let me teach you. Let\'s grow our very first flower.',
    '……好，以后都听你的。晚星说的没错，普通的花养魂，新花能重塑我的肉身。来，陪我种下我们的第一朵花。': '...Okay, I\'ll listen to you from now on. Vesper was right: common flowers nurture my soul, and new blooms can reshape my body. Come on—help me plant our very first flower.',
    '和他一起，回到花园': 'Return to the garden with him'
  };

  var MONTAGE_FRAMES = [
    { img: 'AY03B_Swallow1', big: '抓住他！', line: '花瓣一层层合拢，金色的光丝正从他的身体里被抽走。我跌坐在台阶上，指尖碰到了墙边的修枝斧。' },
    { img: 'AY03C_Swallow2', big: '别合上！', line: '他伸着手拼命往光里够，可花口已经吞到了他的肩膀——' },
    { img: 'AY03D_Swallow3', big: '把他还给我……', line: '最后一眼，是他的手还停在花缝外。我不能让他就这么消失。' }
  ];

  var THREAD_WHISPERS = ['……是你吗？', '这声音……好暖。', '我好像，离你很近……'];

  var BEATS = [
    { id: 'morning', bg: 'AY01_Morning', posY: '48%', tag: '序章 · 晨光与花种' },
    { id: 'omen', bg: 'AY01B_Omen', posY: '52%', tag: '序章 · 异花前兆' },
    { id: 'alarm', bg: 'AY02_Alarm', posY: '52%', tag: '序章 · 实验室警报', big: '快跑！' },
    { id: 'shield', bg: 'AY02B_Shield', posY: '50%', tag: '序章 · 护住你', big: '别过来！' },
    { id: 'extraction', bg: 'AY03B_Swallow1', posY: '50%', tag: '序章 · 把他夺回来' },
    { id: 'qte', bg: 'AY03E_BudSlash', posY: '46%', tag: '序章 · 把他夺回来' },
    { id: 'cradle', bg: 'AY04A_SeedBirth', posY: '64%', tag: '序章 · 最后一粒种子' },
    { id: 'vesper', bg: 'AY04B_Vesper', posY: '61%', tag: '序章 · 花息法则' },
    { id: 'plantSeed', bg: 'AY06_PotSoil', posY: '55.5%', tag: '序章 · 种进春天里' },
    { id: 'waterSeed', bg: 'AY06_PotSoil', posY: '56%', tag: '序章 · 种进春天里' },
    { id: 'touchSoul', bg: 'AY05_SproutSoul', posY: '55%', tag: '序章 · 灵魂初语' },
    { id: 'soulWords', bg: 'AY05_SproutSoul', posY: '54%', tag: '序章 · 灵魂初语' }
  ];

  function lang() {
    try {
      if (window.BloomI18n && typeof window.BloomI18n.getLang === 'function') {
        return window.BloomI18n.getLang() === 'en' ? 'en' : 'zh';
      }
    } catch (e) {}
    try {
      return localStorage.getItem('bloomtopia-lang') === 'en' ? 'en' : 'zh';
    } catch (e) {
      return 'zh';
    }
  }

  function L(zh) {
    if (lang() !== 'en') return zh;
    if (Object.prototype.hasOwnProperty.call(EN_MAP, zh)) return EN_MAP[zh];
    try {
      if (window.BloomI18n && typeof window.BloomI18n.t === 'function') return window.BloomI18n.t(zh);
    } catch (e) {}
    return zh;
  }

  function mergeExtraDict() {
    try {
      window.BLOOM_L10N_EXTRA = window.BLOOM_L10N_EXTRA || {};
      Object.keys(EN_MAP).forEach(function (k) {
        if (!window.BLOOM_L10N_EXTRA[k]) window.BLOOM_L10N_EXTRA[k] = EN_MAP[k];
      });
    } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function imgUrl(name) {
    return ASSET_BASE + name + '.jpg?v=20270101vesper3';
  }

  function playerScope() {
    try {
      if (typeof mode !== 'undefined' && mode === 'api') {
        var dev = (typeof apiAdapter !== 'undefined' && apiAdapter.deviceId) || 'guest';
        return 'api:' + dev;
      }
    } catch (e) {}
    return 'demo';
  }

  function guideStoryKey() {
    return 'bloomtopia-garden-story-v2:' + playerScope();
  }

  function checkpointKey() {
    return CHECKPOINT_PREFIX + playerScope();
  }

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function saveCheckpoint(beatIndex) {
    writeJSON(checkpointKey(), { beat: beatIndex, ts: Date.now() });
  }

  function loadCheckpoint() {
    var cp = readJSON(checkpointKey(), null);
    if (!cp || typeof cp.beat !== 'number') return null;
    if (cp.beat < 0 || cp.beat >= BEATS.length) return null;
    if (Date.now() - (cp.ts || 0) > 24 * 3600 * 1000) return null;
    return cp.beat;
  }

  function clearCheckpoint() {
    try {
      localStorage.removeItem(checkpointKey());
    } catch (e) {}
  }

  var audioCtx = null;
  function tone(kind) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
      var now = audioCtx.currentTime;
      var notes = kind === 'impact' ? [196, 146.8] : kind === 'water' ? [660, 880, 1174.7] : [587.33, 880, 1174.66];
      notes.forEach(function (freq, i) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = kind === 'impact' ? 'triangle' : 'sine';
        osc.frequency.value = freq;
        var start = now + i * 0.07;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(kind === 'impact' ? 0.06 : 0.035, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.38);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.4);
      });
    } catch (e) {}
  }

  function haptic(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms || 18);
    } catch (e) {}
  }

  function leafAvatarHtml() {
    return '<div class="btpro-avatar btpro-avatar-leaf" aria-hidden="true">' +
      '<svg viewBox="0 0 32 32" width="24" height="24" fill="none"><path d="M25 7C15 7 8 12 8 20c0 2 .4 3.6 1 5 8 0 16-5 16-18Z" fill="#f3dc9b" opacity=".95"/><path d="M7 26C11 19 16 14 22 10" stroke="#5c4518" stroke-width="2" stroke-linecap="round"/></svg>' +
      '</div>';
  }

  function speakerRowHtml(name, sub, avatarKind, rightText) {
    var av;
    if (avatarKind === 'vesper') {
      av = '<div class="btpro-avatar"><img src="' + esc(VESPER_AVATAR) + '" alt="" onerror="this.onerror=null;this.src=\'' + ASSET_BASE + 'CineVesper.jpg\'"></div>';
    } else if (avatarKind === 'leaf') {
      av = leafAvatarHtml();
    } else {
      av = '<div class="btpro-avatar"><img src="' + imgUrl('CineYu') + '" alt=""></div>';
    }
    return '<div class="btpro-speaker-row">' +
      av +
      '<div class="btpro-speaker-meta"><div class="btpro-speaker-name">' + esc(L(name)) + '</div>' +
      (sub ? '<div class="btpro-speaker-sub">' + esc(L(sub)) + '</div>' : '') + '</div>' +
      (rightText ? '<span class="btpro-count-chip">' + esc(rightText) + '</span>' : '') +
      '</div>';
  }

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.cine.btpro-root{position:fixed!important;inset:0!important;z-index:1680!important;cursor:default!important;overflow:hidden;background:#070a12;color:#f7f1e3;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Noto Sans SC",sans-serif;user-select:none;-webkit-user-select:none;animation:none!important;touch-action:manipulation;}',
      '.btpro-bg-wrap{position:absolute;inset:0;overflow:visible;background:#070a12;transition:transform .85s cubic-bezier(.22,.8,.24,1);will-change:transform;pointer-events:none;}',
      '.btpro-bg-wrap.is-vesper{transform:translateY(-6.5vh);}',
      '.btpro-bg{position:absolute;inset:-15% -8% -24% -8%;background-size:cover;background-repeat:no-repeat;opacity:0;transition:opacity .65s ease;will-change:transform,opacity;transform:scale(1.04);}',
      '.btpro-bg.is-front{opacity:1;}',
      '.btpro-bg.is-hardcut{transition:none!important;}',
      '.btpro-bg.is-push{animation:btproPush 10s ease-out forwards;}',
      '.btpro-bg.is-punch{animation:btproPunch .68s ease-out;}',
      '@keyframes btproPush{0%{transform:scale(1.04) translate3d(0,0,0);}100%{transform:scale(1.14) translate3d(-1.5%,-1.2%,0);}}',
      '@keyframes btproPunch{0%{transform:scale(1.14);}100%{transform:scale(1.04);}}',
      '.btpro-grade{position:absolute;inset:0;pointer-events:none;z-index:2;background:linear-gradient(180deg,rgba(6,10,18,.42) 0%,rgba(6,10,18,0) 22%,rgba(6,10,18,0) 48%,rgba(6,10,18,.55) 82%,rgba(6,10,18,.86) 100%);transition:background .4s ease;}',
      '.btpro-root[data-beat="omen"] .btpro-grade{background:radial-gradient(circle at 50% 38%,rgba(122,54,210,.12),rgba(22,8,42,.38) 75%),linear-gradient(180deg,rgba(8,5,18,.4),rgba(10,5,22,.75));}',
      '.btpro-root[data-beat="alarm"] .btpro-grade,.btpro-root[data-beat="shield"] .btpro-grade{background:radial-gradient(circle at 50% 35%,rgba(168,45,255,.22),rgba(42,6,68,.5) 78%),linear-gradient(180deg,rgba(22,4,34,.36),rgba(22,4,34,.76));}',
      '.btpro-root[data-beat="extraction"] .btpro-grade,.btpro-root[data-beat="qte"] .btpro-grade{background:radial-gradient(circle at 50% 40%,rgba(176,52,255,.2),rgba(24,5,44,.55) 80%),linear-gradient(180deg,rgba(18,4,30,.32),rgba(18,4,30,.72));}',
      '.btpro-particles{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:3;}',
      '.btpro-mote{position:absolute;width:5px;height:5px;border-radius:50%;background:rgba(255,220,135,.8);box-shadow:0 0 10px rgba(255,205,100,.85);animation:btproFloat var(--dur,7s) ease-in-out var(--delay,0s) infinite alternate;opacity:.6;}',
      '.btpro-mote.is-violet{width:4px;height:4px;background:rgba(205,120,255,.9);box-shadow:0 0 12px rgba(190,80,255,.95);}',
      '@keyframes btproFloat{0%{transform:translate3d(0,18px,0) scale(.8);opacity:.15;}50%{opacity:.85;}100%{transform:translate3d(12px,-46px,0) scale(1.15);opacity:.2;}}',
      '.btpro-top{position:absolute;top:0;left:0;right:0;z-index:45;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(14px + env(safe-area-inset-top,0px)) 16px 10px;pointer-events:none;}',
      '.btpro-top-left{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:nowrap;}',
      '.btpro-tag-pill,.btpro-count-top{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;background:rgba(10,16,26,.62);border:1px solid rgba(243,220,155,.28);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-size:12px;font-weight:600;color:#f3dc9b;letter-spacing:.02em;pointer-events:auto;}',
      '.btpro-tag-pill{max-width:calc(100vw - 215px);min-width:0;}.btpro-tag-pill span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.btpro-count-top{color:#fff8e6;font-variant-numeric:tabular-nums;white-space:nowrap;flex:none;}',
      '.btpro-dot{width:7px;height:7px;border-radius:50%;background:#f3dc9b;box-shadow:0 0 8px #f3dc9b;flex:none;}',
      '.btpro-top-right{display:flex;align-items:center;gap:8px;flex:none;pointer-events:auto;}',
      '.btpro-skip-btn,.btpro-lang-btn{appearance:none;border:1px solid rgba(255,255,255,.22);background:rgba(10,14,24,.58);color:#f6efe0;border-radius:999px;padding:7px 15px;font-size:13px;font-weight:600;cursor:pointer;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);transition:background .2s,transform .15s;}',
      '.btpro-lang-btn{padding:7px 11px;font-size:12px;min-width:42px;}',
      '.btpro-skip-btn:hover,.btpro-lang-btn:hover{background:rgba(48,42,30,.8);}',
      '.btpro-skip-btn:active,.btpro-lang-btn:active{transform:scale(.96);}',
      '.btpro-progress-track{position:absolute;top:0;left:0;right:0;height:3px;background:rgba(255,255,255,.08);z-index:46;pointer-events:none;}',
      '.btpro-progress-fill{height:100%;background:linear-gradient(90deg,#c89b3c,#ffe29a);box-shadow:0 0 12px rgba(255,215,120,.8);transition:width .45s ease;}',
      '.btpro-stage{position:absolute;inset:0;z-index:15;pointer-events:none;overflow:hidden;}',
      '.btpro-qte-hit{position:absolute;inset:0;z-index:16;pointer-events:auto;touch-action:none;cursor:crosshair;}',
      '.btpro-qte-svg{position:absolute;inset:0;width:100%;height:100%;z-index:18;pointer-events:none;overflow:visible;}',
      '.btpro-arc-flow{stroke-dasharray:13 11;animation:btproDash 1.1s linear infinite;}',
      '@keyframes btproDash{to{stroke-dashoffset:-48;}}',
      '.btpro-slash-path{stroke-dasharray:1000;stroke-dashoffset:1000;transition:stroke-dashoffset .16s ease-out .05s;filter:drop-shadow(0 0 14px rgba(255,235,175,1)) drop-shadow(0 0 28px rgba(255,190,90,.9));}',
      '.btpro-slash-path.is-draw{stroke-dashoffset:0;}',
      '.btpro-streak{position:absolute;left:-10%;top:47%;width:120%;height:5px;border-radius:999px;background:linear-gradient(90deg,transparent,#fff6d6,#ffffff,#ffd479,transparent);box-shadow:0 0 24px #ffd479,0 0 50px rgba(255,190,90,.8);transform:rotate(-10deg) scaleX(0);transform-origin:90% 50%;pointer-events:none;z-index:19;opacity:0;transition:transform .18s cubic-bezier(.15,.8,.2,1),opacity .5s ease .12s;}',
      '.btpro-streak.is-on{opacity:1;transform:rotate(-10deg) scaleX(1);}',
      '.btpro-burst{position:absolute;left:48%;top:47%;width:160px;height:160px;margin:-80px 0 0 -80px;border-radius:50%;border:3px solid rgba(255,232,170,.95);box-shadow:0 0 36px rgba(255,205,100,.9),inset 0 0 28px rgba(255,220,130,.6);pointer-events:none;z-index:19;animation:btproBurst .72s cubic-bezier(.16,.8,.24,1) forwards;}',
      '@keyframes btproBurst{0%{transform:scale(.25);opacity:1;}100%{transform:scale(2.6);opacity:0;}}',
      '.btpro-qte-hint{position:absolute;top:17%;left:0;right:0;text-align:center;z-index:17;pointer-events:none;padding:0 20px;text-shadow:0 2px 14px rgba(0,0,0,.85);}',
      '.btpro-qte-hint-main{font-size:clamp(20px,4.8vw,28px);font-weight:800;color:#ffe7a8;letter-spacing:.04em;margin-bottom:6px;}',
      '.btpro-qte-hint-sub{font-size:13px;color:rgba(255,245,220,.88);font-weight:500;}',
      '.btpro-hold-area{position:absolute;inset:0 0 30% 0;z-index:16;pointer-events:auto;touch-action:none;cursor:pointer;}',
      '.btpro-cradle-fx{position:absolute;left:50%;top:64%;width:0;height:0;z-index:14;pointer-events:none;}',
      '.btpro-halo-glow{position:absolute;left:0;top:0;width:220px;height:220px;margin:-110px 0 0 -110px;border-radius:50%;background:radial-gradient(circle,rgba(255,230,150,.75),rgba(255,190,80,.28) 45%,transparent 72%);animation:btproBreathe 2.2s ease-in-out infinite;}',
      '.btpro-halo-ring{position:absolute;left:0;top:0;border-radius:50%;border:2px solid rgba(255,226,145,.85);box-shadow:0 0 22px rgba(255,200,90,.55);transform:translate(-50%,-50%);animation:btproHaloConverge var(--d,2.4s) cubic-bezier(.3,.1,.4,1) var(--delay,0s) infinite;}',
      '.btpro-cradle-fx.is-done .btpro-halo-glow{animation:btproBreathe 1s ease-in-out infinite;filter:brightness(1.25);}',
      '@keyframes btproHaloConverge{0%{width:290px;height:290px;opacity:0;border-color:rgba(255,210,120,.25);}25%{opacity:.85;}100%{width:78px;height:78px;opacity:.95;border-color:rgba(255,246,210,1);}}',
      '@keyframes btproBreathe{0%,100%{transform:scale(.92);opacity:.72;}50%{transform:scale(1.12);opacity:1;}}',
      '.btpro-gold-thread{position:absolute;top:36%;height:28%;width:2px;transform-origin:top center;background:linear-gradient(180deg,transparent,rgba(255,222,135,.85),rgba(255,240,195,.95));pointer-events:none;z-index:13;box-shadow:0 0 10px rgba(255,210,110,.8);animation:btproThreadFlow 1.4s ease-in-out infinite;}',
      '@keyframes btproThreadFlow{0%,100%{opacity:.35;}50%{opacity:1;}}',
      '.btpro-soil-glow{position:absolute;left:50%;top:55.5%;width:min(360px,78vw);height:110px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(ellipse,rgba(255,212,110,.78),rgba(232,165,60,.32) 48%,transparent 74%);filter:blur(2px);pointer-events:none;z-index:12;animation:btproBreathe 2.6s ease-in-out infinite;}',
      '.btpro-ripple{position:absolute;left:50%;top:55.5%;width:120px;height:38px;margin:-19px 0 0 -60px;border-radius:50%;border:2px solid rgba(255,224,140,.8);pointer-events:none;z-index:12;opacity:0;}',
      '.btpro-ripple.is-on{animation:btproRipple 1s ease-out 2;}',
      '@keyframes btproRipple{0%{transform:scale(.6);opacity:.95;}100%{transform:scale(2.5);opacity:0;}}',
      '.btpro-drag-seed{position:absolute;left:50%;top:41%;width:74px;height:74px;margin-left:-37px;margin-top:-37px;transform:translateY(0);border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6d2,#f4c65d 52%,#b8741d 100%);box-shadow:0 0 28px rgba(255,205,95,.9),0 10px 26px rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;cursor:grab;z-index:22;pointer-events:auto;touch-action:none;border:2px solid rgba(255,248,220,.85);transition:transform .32s cubic-bezier(.22,.9,.3,1),top .48s ease,opacity .45s ease;}',
      '.btpro-drag-seed.is-planted{transition:transform .48s cubic-bezier(.4,0,.6,1),top .48s ease,opacity .5s ease;width:40px;height:40px;margin-left:-20px;margin-top:-20px;opacity:0;}',
      '.btpro-seed-hint{position:absolute;left:50%;top:calc(41% + 46px);transform:translateX(-50%);z-index:21;pointer-events:none;font-size:12px;color:#ffe7ad;background:rgba(24,17,8,.55);padding:5px 12px;border-radius:999px;white-space:nowrap;text-shadow:0 1px 4px rgba(0,0,0,.6);}',
      '.btpro-plant-sprout{position:absolute;left:50%;top:55.5%;width:120px;height:120px;margin:-108px 0 0 -60px;z-index:15;pointer-events:none;animation:btproSproutRise .85s cubic-bezier(.2,.85,.3,1) forwards;filter:drop-shadow(0 0 18px rgba(255,220,120,.95));}',
      '@keyframes btproSproutRise{0%{opacity:0;transform:translateY(38px) scale(.35);}60%{opacity:1;}100%{opacity:1;transform:translateY(0) scale(1);}}',
      '.btpro-water-fx{position:absolute;inset:0;z-index:17;pointer-events:none;overflow:hidden;}',
      '.btpro-drop{position:absolute;top:18%;width:9px;height:17px;border-radius:60% 60% 55% 55%/75% 75% 40% 40%;background:linear-gradient(180deg,#c9f4ff,#53b8ff 70%,#b5efff);box-shadow:0 0 12px rgba(110,210,255,.9);animation:btproDropFall 1.15s cubic-bezier(.45,0,.85,.55) var(--delay,0s) infinite;opacity:0;}',
      '@keyframes btproDropFall{0%{opacity:0;transform:translateY(0) scale(.8);}12%{opacity:.95;}85%{opacity:1;}100%{opacity:0;transform:translateY(33vh) scale(1.05);}}',
      '.btpro-water-ripple{position:absolute;left:50%;top:55.5%;width:100px;height:30px;margin:-15px 0 0 -50px;border-radius:50%;border:2px solid rgba(140,225,255,.85);animation:btproRipple 1.2s ease-out infinite;}',
      '.btpro-soft-glow{position:absolute;inset:0;background:radial-gradient(circle at 52% 56%,rgba(255,232,160,.32),rgba(120,220,150,.1) 40%,transparent 70%);pointer-events:none;z-index:4;animation:btproBreathe 3s ease-in-out infinite;}',
      '.btpro-thread-btn{position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);width:108px;height:108px;border-radius:50%;background:transparent;border:0;padding:0;cursor:pointer;z-index:24;pointer-events:auto;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent;transition:top .3s ease;touch-action:manipulation;}',
      '.btpro-thread-orb{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle,#ffffff 0%,#ffe9a8 45%,rgba(255,196,80,.25) 75%,transparent 100%);box-shadow:0 0 26px rgba(255,215,115,1),0 0 52px rgba(255,185,70,.7);animation:btproBreathe 1.4s ease-in-out infinite;}',
      '.btpro-thread-ring{position:absolute;border-radius:50%;border:1.5px solid rgba(255,225,140,.7);pointer-events:none;animation:btproBreathe var(--rd,1.8s) ease-in-out infinite;}',
      '.btpro-thread-label{position:absolute;top:96px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:12px;font-weight:600;color:#ffe7ad;text-shadow:0 2px 8px rgba(0,0,0,.85);background:rgba(20,15,8,.42);padding:4px 11px;border-radius:999px;pointer-events:none;}',
      '.btpro-thread-pulse{position:absolute;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;border:2px solid rgba(255,232,165,.95);box-shadow:0 0 24px rgba(255,205,105,.85);animation:btproThreadPulse .6s ease-out forwards;}',
      '@keyframes btproThreadPulse{0%{transform:scale(.4);opacity:1;}100%{transform:scale(1.9);opacity:0;}}',
      '.btpro-bottom{position:absolute;left:0;right:0;bottom:0;z-index:30;display:flex;flex-direction:column;align-items:center;padding:0 16px calc(20px + env(safe-area-inset-bottom,0px));pointer-events:none;}',
      '.btpro-card{width:min(580px,100%);background:linear-gradient(180deg,rgba(20,27,40,.88),rgba(12,17,27,.94));border:1px solid rgba(243,220,155,.32);border-radius:22px;padding:16px 18px 16px;box-shadow:0 18px 48px rgba(0,0,0,.48),inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);pointer-events:auto;max-height:60vh;overflow-y:auto;animation:btproCardIn .38s cubic-bezier(.2,.8,.25,1);}',
      '.btpro-card.is-caption{background:rgba(12,16,26,.78);border-color:rgba(255,255,255,.14);padding:18px 20px 18px;}',
      '@keyframes btproCardIn{0%{opacity:0;transform:translateY(16px);}100%{opacity:1;transform:translateY(0);}}',
      '.btpro-speaker-row{display:flex;align-items:center;gap:11px;margin-bottom:11px;}',
      '.btpro-avatar{width:42px;height:42px;border-radius:50%;overflow:hidden;flex:none;border:2px solid rgba(243,220,155,.75);box-shadow:0 0 14px rgba(243,220,155,.25);background:#1c2433;}',
      '.btpro-avatar img{width:100%;height:100%;object-fit:cover;display:block;}',
      '.btpro-avatar-leaf{display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#c49b43,#5d4517);}',
      '.btpro-speaker-meta{min-width:0;flex:1;}',
      '.btpro-speaker-name{font-size:15px;font-weight:800;color:#f3dc9b;letter-spacing:.02em;}',
      '.btpro-speaker-sub{font-size:11px;color:rgba(235,228,210,.68);margin-top:2px;}',
      '.btpro-count-chip{font-size:11px;font-weight:700;color:rgba(243,220,155,.86);background:rgba(243,220,155,.1);border:1px solid rgba(243,220,155,.25);padding:3px 9px;border-radius:999px;flex:none;font-variant-numeric:tabular-nums;}',
      '.btpro-text{font-size:15px;line-height:1.68;color:#f7f1e4;margin:0 0 14px;letter-spacing:.01em;}',
      '.btpro-big{font-size:clamp(38px,10vw,58px);font-weight:900;line-height:1.1;letter-spacing:.04em;color:#f3dc9b;margin:0 0 10px;text-shadow:0 4px 24px rgba(0,0,0,.6);animation:btproBigPop .28s cubic-bezier(.2,.9,.3,1.2);}',
      '.btpro-big-red{color:#ff4d4f;text-shadow:0 0 26px rgba(255,55,65,.5),0 4px 18px rgba(0,0,0,.65);}',
      '.btpro-line{font-size:16px;line-height:1.6;color:#fbf5e8;font-weight:600;margin:0 0 15px;text-shadow:0 2px 8px rgba(0,0,0,.45);}',
      '@keyframes btproBigPop{0%{opacity:0;transform:scale(.85);}100%{opacity:1;transform:scale(1);}}',
      '.btpro-btn{appearance:none;width:100%;border:1px solid rgba(255,232,165,.7);background:linear-gradient(135deg,#f8d67e,#d7a23c);color:#2c1e08;border-radius:14px;padding:13px 16px;font-size:15px;font-weight:800;letter-spacing:.03em;cursor:pointer;box-shadow:0 6px 20px rgba(216,162,60,.28);transition:transform .14s,filter .2s,opacity .2s;display:flex;align-items:center;justify-content:center;gap:9px;touch-action:manipulation;}',
      '.btpro-btn:hover{filter:brightness(1.06);}',
      '.btpro-btn:active{transform:scale(.985);}',
      '.btpro-btn:disabled{opacity:.62;cursor:default;transform:none;filter:none;}',
      '.btpro-btn-dark{background:rgba(255,255,255,.08);color:#ffe7ad;border-color:rgba(255,225,150,.42);box-shadow:none;}',
      '.btpro-btn-battle{background:linear-gradient(135deg,#ffd982,#c8872a);font-size:16px;padding:15px 18px;box-shadow:0 0 28px rgba(255,190,80,.42),0 8px 24px rgba(0,0,0,.4);}',
      '.btpro-choices{display:flex;flex-direction:column;gap:9px;margin-bottom:12px;}',
      '.btpro-choice{appearance:none;text-align:left;width:100%;border:1px solid rgba(243,220,155,.38);background:rgba(243,220,155,.1);color:#fff3d6;border-radius:13px;padding:12px 14px;font-size:14px;font-weight:600;line-height:1.5;cursor:pointer;transition:background .2s,border-color .2s,transform .14s;touch-action:manipulation;}',
      '.btpro-choice:hover{background:rgba(243,220,155,.2);border-color:rgba(243,220,155,.75);}',
      '.btpro-choice:active{transform:scale(.99);}',
      '.btpro-reply{margin:4px 0 14px;padding:11px 13px;border-radius:12px;background:rgba(243,220,155,.09);border-left:3px solid rgba(243,220,155,.75);font-size:14.5px;line-height:1.65;color:#ffeec7;animation:btproCardIn .35s ease;}',
      '.btpro-cradle-title{display:flex;align-items:center;justify-content:center;gap:10px;font-size:17px;font-weight:800;color:#ffe7a8;margin-bottom:9px;text-align:center;}',
      '.btpro-hold-badge{position:relative;width:40px;height:40px;flex:none;display:inline-flex;align-items:center;justify-content:center;}',
      '.btpro-hold-badge svg{position:absolute;inset:0;width:40px;height:40px;transform:rotate(-90deg);}',
      '.btpro-hold-heart{position:relative;font-size:16px;color:#ffd97a;text-shadow:0 0 8px rgba(255,205,90,.9);}',
      '.btpro-whisper{margin-top:8px;font-size:17px;font-weight:700;color:#ffe7a8;min-height:26px;text-align:center;font-family:"Songti SC","STSong",serif;text-shadow:0 0 16px rgba(255,210,110,.5);animation:btproBigPop .25s ease;}',
      '.btpro-thread-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;}',
      '.btpro-thread-title{font-size:16px;font-weight:800;color:#ffe7ad;}',
      '.btpro-thread-sub{font-size:12px;color:rgba(240,232,210,.72);text-align:center;margin-top:8px;}',
      '.btpro-flash{position:absolute;inset:0;background:#fff7df;opacity:0;pointer-events:none;z-index:60;}',
      '.btpro-root.btpro-shake{animation:btproShake .42s linear;}',
      '.btpro-root.btpro-shake-strong{animation:btproShakeStrong .62s cubic-bezier(.36,.07,.19,.97);}',
      '@keyframes btproShake{0%,100%{transform:translate(0,0);}20%{transform:translate(-7px,4px) rotate(-.4deg);}40%{transform:translate(6px,-4px) rotate(.4deg);}60%{transform:translate(-5px,3px);}80%{transform:translate(4px,-2px);}}',
      '@keyframes btproShakeStrong{10%,90%{transform:translate3d(-12px,6px,0);}20%,80%{transform:translate3d(14px,-8px,0);}30%,50%,70%{transform:translate3d(-16px,8px,0) rotate(-.5deg);}40%,60%{transform:translate3d(16px,-7px,0) rotate(.5deg);}100%{transform:translate3d(0,0,0);}}',
      '@media (max-width:480px){.btpro-card{padding:14px 14px 14px;border-radius:19px;}.btpro-text{font-size:14px;line-height:1.62;margin-bottom:12px;}.btpro-tag-pill{font-size:11px;padding:5px 9px;}.btpro-skip-btn{padding:6px 12px;font-size:12px;}}',
      '.btpro-replay-card{margin-top:14px;}'
    ].join('\n');
    document.head.appendChild(style);
  }

  var current = null;

  function createInstance(opts) {
    ensureStyle();
    mergeExtraDict();

    var isReplay = !!opts.isReplay;
    var st = {
      opts: opts || {},
      isReplay: isReplay,
      closed: false,
      beatIndex: 0,
      root: null,
      bgFront: 0,
      frontBgName: BEATS[0].bg,
      bgLayers: [],
      refs: {},
      timers: [],
      intervals: [],
      rafs: [],
      activeDrag: null,
      montageStep: 0,
      qteSolved: false,
      qteStartX: 0,
      qteStartY: 0,
      qtePoints: [],
      holdProgress: 0,
      holding: false,
      holdCompleted: false,
      holdRaf: null,
      seedPlanted: false,
      seedWatering: false,
      seedWatered: false,
      threadTouches: 0,
      soulWhisper: '',
      choiceMade: 0
    };

    function later(fn, ms) {
      var id = setTimeout(function () {
        var idx = st.timers.indexOf(id);
        if (idx >= 0) st.timers.splice(idx, 1);
        if (!st.closed) fn();
      }, ms);
      st.timers.push(id);
      return id;
    }

    function rafTick(fn) {
      st.holdRaf = (window.requestAnimationFrame || function (cb) { return setTimeout(function () { cb(performance.now()); }, 16); })(fn);
      return st.holdRaf;
    }

    function cancelRaf(id) {
      if (id == null) return;
      if (window.cancelAnimationFrame) window.cancelAnimationFrame(id);
      else clearTimeout(id);
    }

    function clearBeatTimers() {
      st.timers.forEach(function (id) { clearTimeout(id); });
      st.timers = [];
      st.intervals.forEach(function (id) { clearInterval(id); });
      st.intervals = [];
      if (st.holdRaf != null) cancelRaf(st.holdRaf);
      st.holdRaf = null;
      st.holding = false;
      st.activeDrag = null;
    }

    function flash(peak, fadeMs) {
      var el = st.refs.flash;
      if (!el) return;
      el.style.transition = 'none';
      el.style.opacity = String(peak);
      void el.offsetWidth;
      el.style.transition = 'opacity ' + (fadeMs || 250) + 'ms ease-out';
      el.style.opacity = '0';
    }

    function shake(strong) {
      var root = st.root;
      if (!root) return;
      root.classList.remove('btpro-shake', 'btpro-shake-strong');
      void root.offsetWidth;
      root.classList.add(strong ? 'btpro-shake-strong' : 'btpro-shake');
      later(function () {
        root.classList.remove('btpro-shake', 'btpro-shake-strong');
      }, strong ? 650 : 450);
    }

    function setBackground(bgName, posY, immediate) {
      if (!st.bgLayers.length) return;
      var url = 'url("' + imgUrl(bgName) + '")';
      if (immediate) {
        var front = st.bgLayers[st.bgFront];
        front.classList.add('is-hardcut');
        front.style.backgroundImage = url;
        front.style.backgroundPosition = 'center ' + posY;
        void front.offsetWidth;
        front.classList.remove('is-hardcut');
        st.frontBgName = bgName;
        return;
      }
      if (st.frontBgName === bgName) {
        st.bgLayers[st.bgFront].style.backgroundPosition = 'center ' + posY;
        return;
      }
      var nextIdx = 1 - st.bgFront;
      var nextEl = st.bgLayers[nextIdx];
      var prevEl = st.bgLayers[st.bgFront];
      nextEl.style.backgroundImage = url;
      nextEl.style.backgroundPosition = 'center ' + posY;
      nextEl.classList.remove('is-push', 'is-punch');
      void nextEl.offsetWidth;
      nextEl.classList.add('is-push');
      nextEl.classList.add('is-front');
      prevEl.classList.remove('is-front');
      st.bgFront = nextIdx;
      st.frontBgName = bgName;
    }

    function renderTop() {
      var b = BEATS[st.beatIndex];
      if (st.refs.tag) st.refs.tag.textContent = L(b.tag);
      if (st.refs.count) st.refs.count.textContent = (st.beatIndex + 1) + '/' + BEATS.length;
      if (st.refs.fill) st.refs.fill.style.width = (((st.beatIndex + 1) / BEATS.length) * 100).toFixed(1) + '%';
      if (st.refs.skip) {
        st.refs.skip.textContent = L('跳过');
        st.refs.skip.setAttribute('aria-label', L('跳过序章'));
      }
      if (st.refs.langBtn) st.refs.langBtn.textContent = lang() === 'en' ? '中' : 'EN';
    }

    function renderParticles() {
      var box = st.refs.particles;
      if (!box) return;
      var b = BEATS[st.beatIndex];
      var violet = b.id === 'omen' || b.id === 'alarm' || b.id === 'shield' || b.id === 'extraction' || b.id === 'qte';
      var html = '';
      for (var i = 0; i < 18; i++) {
        var left = ((i * 53 + 17) % 97);
        var top = ((i * 37 + 11) % 92);
        var dur = 5.5 + (i % 5) * 1.1;
        var delay = -((i * 0.73) % 6);
        html += '<i class="btpro-mote' + (violet ? ' is-violet' : '') + '" style="left:' + left + '%;top:' + top + '%;--dur:' + dur.toFixed(2) + 's;--delay:' + delay.toFixed(2) + 's"></i>';
      }
      box.innerHTML = html;
    }

    function stageHtml() {
      var b = BEATS[st.beatIndex];
      switch (b.id) {
        case 'extraction':
          return '';
        case 'qte': {
          var slashSvg = st.qteSolved
            ? '<path class="btpro-slash-path is-draw" d="M 860 400 Q 460 530 100 560" fill="none" stroke="#fffbe8" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
              '<path d="M 860 400 Q 460 530 100 560" fill="none" stroke="rgba(255,196,90,.45)" stroke-width="28" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'
            : '';
          return '<div class="btpro-qte-hit" data-btpro-qte-hit></div>' +
            '<svg class="btpro-qte-svg" viewBox="0 0 1000 1000" preserveAspectRatio="none">' +
            (st.qteSolved ? '' :
              '<path d="M 860 400 Q 460 530 100 560" fill="none" stroke="rgba(255,196,90,.28)" stroke-width="11" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
              '<path class="btpro-arc-flow" d="M 860 400 Q 460 530 100 560" fill="none" stroke="#ffe59e" stroke-width="3.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
              '<polygon points="0,-12 26,0 0,12" fill="#ffe59e" transform="translate(118,559) rotate(175)"/>') +
            slashSvg +
            '<path data-btpro-trail d="" fill="none" stroke="rgba(255,240,195,.92)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' +
            '</svg>' +
            '<div data-btpro-slash-layer>' +
            (st.qteSolved ? '<div class="btpro-burst"></div><div class="btpro-streak is-on"></div>' : '') +
            '</div>' +
            '<div class="btpro-qte-hint">' +
            '<div class="btpro-qte-hint-main" data-zh="向左挥动手指，斩断花冠">' + esc(L('向左挥动手指，斩断花冠')) + '</div>' +
            '<div class="btpro-qte-hint-sub" data-zh="沿金色弧线一划，让刀光斩碎花冠">' + esc(L('沿金色弧线一划，让刀光斩碎花冠')) + '</div>' +
            '</div>';
        }
        case 'cradle': {
          return '<div class="btpro-gold-thread" style="left:calc(50% - 34px);transform:rotate(14deg);"></div>' +
            '<div class="btpro-gold-thread" style="left:50%;animation-delay:-.45s;"></div>' +
            '<div class="btpro-gold-thread" style="left:calc(50% + 34px);transform:rotate(-14deg);animation-delay:-.9s;"></div>' +
            '<div class="btpro-cradle-fx' + (st.holdCompleted ? ' is-done' : '') + '" data-btpro-cradle-fx>' +
            '<div class="btpro-halo-glow"></div>' +
            '<div class="btpro-halo-ring" style="--d:2.4s;--delay:0s;"></div>' +
            '<div class="btpro-halo-ring" style="--d:2.4s;--delay:-.8s;"></div>' +
            '<div class="btpro-halo-ring" style="--d:2.4s;--delay:-1.6s;"></div>' +
            '</div>' +
            '<div class="btpro-hold-area" data-btpro-hold-area></div>';
        }
        case 'plantSeed': {
          var seedCls = st.seedPlanted ? ' is-planted' : '';
          var seedStyle = st.seedPlanted ? 'top:55.5%;transform:translateY(0) scale(.5);' : '';
          return '<div class="btpro-soil-glow" data-btpro-soil-glow></div>' +
            '<div class="btpro-ripple' + (st.seedPlanted ? ' is-on' : '') + '" data-btpro-ripple></div>' +
            (st.seedPlanted ? '<div data-btpro-sprout>' + sproutSvg() + '</div>' : '') +
            '<div class="btpro-drag-seed' + seedCls + '" data-btpro-drag-seed style="' + seedStyle + '" role="button" aria-label="' + esc(L('亲手种下原种')) + '">' +
            '<svg viewBox="0 0 40 40" width="38" height="38" fill="none"><path d="M20 33V17" stroke="#6a4a12" stroke-width="2.6" stroke-linecap="round"/><path d="M20 20C11 20 8 12 9 8c7-1 13 4 11 12Z" fill="#7ec86b"/><path d="M20 18c2-8 9-11 13-10 1 6-4 12-13 10Z" fill="#9de084"/></svg>' +
            '</div>' +
            (st.seedPlanted ? '' : '<div class="btpro-seed-hint" data-zh="向下拖动种子放入土中">' + esc(L('向下拖动种子放入土中')) + '</div>');
        }
        case 'waterSeed': {
          var waterFx = '';
          if (st.seedWatering && !st.seedWatered) {
            waterFx = '<div class="btpro-water-fx">' +
              '<div class="btpro-water-ripple"></div><div class="btpro-water-ripple" style="animation-delay:-.4s;"></div><div class="btpro-water-ripple" style="animation-delay:-.8s;"></div>';
            for (var i = 0; i < 18; i++) {
              var xOff = ((i * 29) % 90) - 45;
              var d = -((i * 0.09) % 1.1);
              waterFx += '<i class="btpro-drop" style="left:calc(50% + ' + xOff + 'px);--delay:' + d.toFixed(2) + 's;"></i>';
            }
            waterFx += '</div>';
          }
          var softGlow = st.seedWatered ? '<div class="btpro-soft-glow"></div>' : '';
          return waterFx + softGlow;
        }
        case 'touchSoul':
          return '<div class="btpro-soft-glow"></div><div data-btpro-thread-layer>' + threadButtonHtml() + '</div>';
        case 'soulWords': {
          return '<div class="btpro-soft-glow"></div>';
        }
        default:
          return '';
      }
    }

    function threadButtonHtml() {
      var topPct = (56 - st.threadTouches * 2.5).toFixed(2);
      var rings = '';
      for (var r = 0; r < Math.max(0, 3 - st.threadTouches); r++) {
        rings += '<span class="btpro-thread-ring" style="width:' + (52 + r * 22) + 'px;height:' + (52 + r * 22) + 'px;--rd:' + (1.6 + r * 0.35) + 's;"></span>';
      }
      return '<button type="button" class="btpro-thread-btn" data-btpro-action="touch-thread" data-btpro-thread-btn style="top:' + topPct + '%;" aria-label="' + esc(L('轻触光丝')) + '">' +
        rings +
        '<span class="btpro-thread-orb"></span>' +
        '<span class="btpro-thread-label" data-zh="轻触光丝">' + esc(L('轻触光丝')) + '</span>' +
        '</button>';
    }

    function sproutSvg() {
      return '<div class="btpro-plant-sprout" data-btpro-sprout-svg><svg viewBox="0 0 120 120" width="120" height="120" fill="none">' +
        '<ellipse cx="60" cy="106" rx="44" ry="12" fill="rgba(255,214,110,.55)"/>' +
        '<path d="M60 104 C60 82 60 64 61 42" stroke="#ffe39c" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M60 70 C38 68 28 50 30 40 C50 40 62 52 60 70Z" fill="#ffe08a"/>' +
        '<path d="M61 58 C70 40 88 34 96 36 C94 52 78 62 61 58Z" fill="#fff0b8"/>' +
        '</svg></div>';
    }

    function bottomHtml() {
      var b = BEATS[st.beatIndex];
      var countTxt = (st.beatIndex + 1) + '/' + BEATS.length;
      switch (b.id) {
        case 'morning':
          return '<div class="btpro-card">' +
            speakerRowHtml('阿屿', '花屿 · 阿屿', 'yu', countTxt) +
            '<p class="btpro-text">' + esc(L('这粒新品种我调了四十一次色。名字留给你——等你亲手种开花的那天，你来起。别皱眉头了，岛北的灰眠病，我会想出办法的。')) + '</p>' +
            '<button type="button" class="btpro-btn" data-btpro-action="next">' + esc(L('接过花种')) + '</button>' +
            '</div>';
        case 'omen':
          return '<div class="btpro-card">' +
            speakerRowHtml('我（内心）', '花屿 · 我的心声', 'leaf', countTxt) +
            '<p class="btpro-text">' + esc(L('给灰眠病找解法的三个月，他总把自己关在温室最里层。今晚玻璃舱里那株紫花苞安静得反常——仪器上的“星蚀因子”红光刚闪过去，花冠底下就裂开了一道细缝。')) + '</p>' +
            '<button type="button" class="btpro-btn" data-btpro-action="next">' + esc(L('推门进去看看')) + '</button>' +
            '</div>';
        case 'alarm':
          return '<div class="btpro-card is-caption">' +
            '<div class="btpro-big btpro-big-red">' + esc(L('快跑！')) + '</div>' +
            '<p class="btpro-line">' + esc(L('刚推开温室的门，玻璃就在紫光里炸开。巨型花冠撑破穹顶，他一把将我护到身后。')) + '</p>' +
            '<button type="button" class="btpro-btn" data-btpro-action="next">' + esc(L('小心！')) + '</button>' +
            '</div>';
        case 'shield':
          return '<div class="btpro-card is-caption">' +
            '<div class="btpro-big btpro-big-red">' + esc(L('别过来！')) + '</div>' +
            '<p class="btpro-line">' + esc(L('他反手把我往门外推，紫色藤蔓却卷住了他的手腕。他还在朝我摇头让我走——我凭什么走。')) + '</p>' +
            '<button type="button" class="btpro-btn" data-btpro-action="next">' + esc(L('我不会丢下你')) + '</button>' +
            '</div>';
        case 'extraction': {
          var f = MONTAGE_FRAMES[st.montageStep] || MONTAGE_FRAMES[0];
          return '<div class="btpro-card is-caption" style="max-width:580px;">' +
            '<div class="btpro-big" data-btpro-montage-big>' + esc(L(f.big)) + '</div>' +
            '<p class="btpro-line" data-btpro-montage-line style="margin-bottom:16px;">' + esc(L(f.line)) + '</p>' +
            '<button type="button" class="btpro-btn btpro-btn-battle" data-btpro-action="extraction-cta">' + esc(L('抓起斧头，冲进去！')) + '</button>' +
            '</div>';
        }
        case 'qte':
          return '<div class="btpro-card" style="max-width:480px;padding:12px 14px;">' +
            '<button type="button" class="btpro-btn" data-btpro-action="slash"' + (st.qteSolved ? ' disabled' : '') + '>' + esc(L(st.qteSolved ? '花冠斩裂！' : '挥斧斩花！')) + '</button>' +
            '</div>';
        case 'cradle': {
          var offset = (parseFloat(RING_C) * (1 - st.holdProgress)).toFixed(2);
          return '<div class="btpro-card">' +
            '<div class="btpro-cradle-title">' +
            '<span class="btpro-hold-badge"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="3.5"/><circle data-btpro-hold-ring cx="20" cy="20" r="17" fill="none" stroke="#ffe08a" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="' + RING_C + '" stroke-dashoffset="' + offset + '" style="transition:stroke-dashoffset .08s linear;"/></svg><span class="btpro-hold-heart">♥</span></span>' +
            '<span>' + esc(L('长按画面，接住这粒种子')) + '</span>' +
            '</div>' +
            '<p class="btpro-text" style="text-align:center;">' + esc(L('花冠斩裂，他的魂光顺着金丝落进琥珀。长按双手，把他接住。')) + '</p>' +
            '<button type="button" class="btpro-btn" data-btpro-action="cradle-fallback"' + (st.holdCompleted ? ' disabled' : '') + '>' + esc(L(st.holdCompleted ? '他在回应你……' : '捧起种子')) + '</button>' +
            '</div>';
        }
        case 'vesper':
          return '<div class="btpro-card">' +
            speakerRowHtml('晚星', '花屿 · 守园花灵', 'vesper', countTxt) +
            '<p class="btpro-text">' + esc(L('你已经接住他了——种子在认你的手。我是晚星，守园的花灵。花息法则会让深缘之人的灵魂退回最珍视的种子：普通的花养魂，新花色重塑肉身。把他种下吧，我只能护到这里了……')) + '</p>' +
            '<button type="button" class="btpro-btn" data-btpro-action="next">' + esc(L('听她的，种下种子')) + '</button>' +
            '</div>';
        case 'plantSeed':
          return '<div class="btpro-card">' +
            speakerRowHtml('我（内心）', '花屿 · 我的心声', 'leaf', countTxt) +
            '<p class="btpro-text">' + esc(L('晚星说，你会回到最珍视的种子。既然它的名字留给了我——阿屿，这一次换我把你亲手种开花。')) + '</p>' +
            '<button type="button" class="btpro-btn" data-btpro-action="plant-seed"' + (st.seedPlanted ? ' disabled' : '') + '>' + esc(L('亲手种下原种')) + '</button>' +
            '</div>';
        case 'waterSeed':
          return '<div class="btpro-card">' +
            speakerRowHtml('我（内心）', '花屿 · 我的心声', 'leaf', countTxt) +
            '<p class="btpro-text">' + esc(L(st.seedWatered ? '嫩芽破土了……土里升起一缕好暖的光。' : '别怕。这一次，换我把你种进春天里。')) + '</p>' +
            '<button type="button" class="btpro-btn" data-btpro-action="water-seed"' + ((st.seedWatering || st.seedWatered) ? ' disabled' : '') + '>' + esc(L(st.seedWatering || st.seedWatered ? '他在等我……' : '浇一点水')) + '</button>' +
            '</div>';
        case 'touchSoul': {
          var contBtn = st.threadTouches >= 3
            ? '<button type="button" class="btpro-btn" data-btpro-action="next" style="margin-top:10px;">' + esc(L('继续')) + '</button>'
            : '';
          var whisperHtml = st.soulWhisper
            ? '<div class="btpro-whisper" data-btpro-whisper>「' + esc(L(st.soulWhisper)) + '」</div>'
            : '<div class="btpro-whisper" data-btpro-whisper style="opacity:.35;font-size:13px;min-height:24px;">' + esc(L('点得越近，他就听得越清楚')) + '</div>';
          return '<div class="btpro-card">' +
            '<div class="btpro-thread-row"><span class="btpro-thread-title">' + esc(L('轻触光丝 3 次')) + '</span><span class="btpro-count-chip" data-btpro-thread-count>' + st.threadTouches + ' / 3</span></div>' +
            whisperHtml +
            '<div class="btpro-thread-sub">' + esc(L('轻触嫩芽上的金色光丝，告诉他你在这里')) + '</div>' +
            contBtn +
            '</div>';
        }
        case 'soulWords': {
          var choiceHtml = '';
          var replyHtml = '';
          if (!st.choiceMade) {
            choiceHtml = '<div class="btpro-choices">' +
              '<button type="button" class="btpro-choice" data-btpro-choice="1" id="prologue-choiceA">' + esc(L('傻瓜，我当然在。怎么才能把你变回来？')) + '</button>' +
              '<button type="button" class="btpro-choice" data-btpro-choice="2" id="prologue-choiceB">' + esc(L('下次再敢一个人逞强，我就不给你浇水了。')) + '</button>' +
              '</div>';
          } else {
            var reply = st.choiceMade === 1
              ? '……我就知道。晚星把花息法则都告诉你了吧？普通的花养我的魂，新花替我重塑肉身。别怕，这次换我教你——先种出我们的第一朵花吧。'
              : '……好，以后都听你的。晚星说的没错，普通的花养魂，新花能重塑我的肉身。来，陪我种下我们的第一朵花。';
            replyHtml = '<div class="btpro-reply" data-btpro-reply>' + esc(L(reply)) + '</div>' +
              '<button type="button" class="btpro-btn" data-btpro-action="finish">' + esc(L('和他一起，回到花园')) + '</button>';
          }
          return '<div class="btpro-card">' +
            speakerRowHtml('阿屿（灵魂）', '花屿 · 阿屿', 'yu', countTxt) +
            '<p class="btpro-text" style="font-family:\"Songti SC\",\"STSong\",serif;font-size:16px;">' + esc(L('……水，好像还不错。你一直都在这里，对不对？')) + '</p>' +
            choiceHtml +
            replyHtml +
            '</div>';
        }
        default:
          return '';
      }
    }

    function renderBottom() {
      if (!st.refs.bottom) return;
      st.refs.bottom.innerHTML = bottomHtml();
      updateHoldUI();
    }

    function renderStage() {
      if (!st.refs.stage) return;
      st.refs.stage.innerHTML = stageHtml();
      bindStagePointerEvents();
    }

    function bgConfigForCurrentBeat() {
      var b = BEATS[st.beatIndex];
      if (b.id === 'extraction') {
        var f = MONTAGE_FRAMES[st.montageStep] || MONTAGE_FRAMES[0];
        return { bg: f.img, posY: b.posY };
      }
      if (b.id === 'waterSeed' && st.seedWatered) {
        return { bg: 'AY05_SproutSoul', posY: '56%' };
      }
      return { bg: b.bg, posY: b.posY };
    }

    function applyBeatVisualChrome(isFirst) {
      var b = BEATS[st.beatIndex];
      if (st.root) st.root.setAttribute('data-beat', b.id);
      if (st.refs.bgWrap) st.refs.bgWrap.classList.toggle('is-vesper', b.id === 'vesper');
      var cfg = bgConfigForCurrentBeat();
      setBackground(cfg.bg, cfg.posY, !!isFirst);
    }

    function enterBeat(index, isFirst) {
      if (st.closed) return;
      clearBeatTimers();
      var idx = Math.max(0, Math.min(BEATS.length - 1, Number(index) || 0));
      st.beatIndex = idx;
      st.montageStep = 0;
      st.qteSolved = false;
      st.qtePoints = [];
      st.holdProgress = 0;
      st.holding = false;
      st.holdCompleted = false;
      st.holdRaf = null;
      st.seedPlanted = false;
      st.seedWatering = false;
      st.seedWatered = false;
      st.threadTouches = 0;
      st.soulWhisper = '';
      st.choiceMade = 0;

      if (!st.isReplay) saveCheckpoint(idx);

      applyBeatVisualChrome(isFirst);
      renderTop();
      renderParticles();
      renderStage();
      renderBottom();
      startBeatTimers();
    }

    function startBeatTimers() {
      var id = BEATS[st.beatIndex].id;
      if (id === 'extraction') {
        scheduleMontageStep(1, 700);
      } else if (id === 'alarm') {
        shake(false);
      }
    }

    function scheduleMontageStep(step, delay) {
      later(function () {
        if (st.beatIndex !== 4 || st.closed) return;
        advanceMontage(step);
        if (step < 2) scheduleMontageStep(step + 1, 700);
      }, delay);
    }

    function advanceMontage(step) {
      st.montageStep = step;
      var f = MONTAGE_FRAMES[step];
      var front = st.bgLayers[st.bgFront];
      if (front) {
        front.classList.add('is-hardcut');
        front.classList.remove('is-push', 'is-punch');
        front.style.backgroundImage = 'url("' + imgUrl(f.img) + '")';
        void front.offsetWidth;
        front.classList.remove('is-hardcut');
        front.classList.add('is-punch');
      }
      if (st.refs.bottom) {
        var big = st.refs.bottom.querySelector('[data-btpro-montage-big]');
        var line = st.refs.bottom.querySelector('[data-btpro-montage-line]');
        if (big) {
          big.textContent = L(f.big);
          big.style.animation = 'none';
          void big.offsetWidth;
          big.style.animation = '';
        }
        if (line) line.textContent = L(f.line);
      }
      flash(step === 2 ? 0.42 : 0.32, 250);
      shake(false);
      tone('water');
    }

    function triggerSlash() {
      if (st.closed || st.beatIndex !== 5 || st.qteSolved) return;
      st.qteSolved = true;
      st.activeDrag = null;
      st.qtePoints = [];
      tone('impact');
      haptic(35);
      flash(0.95, 550);
      shake(true);
      renderStage();
      var slashPath = st.refs.stage.querySelector('.btpro-slash-path');
      if (slashPath) {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { slashPath.classList.add('is-draw'); });
        });
      }
      renderBottom();
      later(function () {
        if (st.beatIndex === 5 && !st.closed) goBeat(st.beatIndex + 1);
      }, 1300);
    }

    function updateHoldUI() {
      if (st.beatIndex !== 6) return;
      if (st.refs.bottom) {
        var ring = st.refs.bottom.querySelector('[data-btpro-hold-ring]');
        if (ring) ring.style.strokeDashoffset = (parseFloat(RING_C) * (1 - st.holdProgress)).toFixed(2);
      }
      if (st.refs.stage) {
        var fx = st.refs.stage.querySelector('[data-btpro-cradle-fx]');
        if (fx) fx.classList.toggle('is-done', st.holdCompleted);
      }
    }

    function startHold() {
      if (st.closed || st.beatIndex !== 6 || st.holdCompleted || st.holding) return;
      st.holding = true;
      st.activeDrag = 'hold';
      var baseProgress = st.holdProgress;
      var startAt = performance.now();
      function tick(now) {
        if (!st.holding || st.holdCompleted || st.closed || st.beatIndex !== 6) return;
        var p = baseProgress + (now - startAt) / 1150;
        st.holdProgress = Math.min(1, Math.max(0, p));
        updateHoldUI();
        if (st.holdProgress >= 1) {
          completeCradle();
          return;
        }
        st.holdRaf = rafTick(tick);
      }
      st.holdRaf = rafTick(tick);
    }

    function stopHold() {
      if (!st.holding) return;
      st.holding = false;
      if (st.activeDrag === 'hold') st.activeDrag = null;
      if (st.holdRaf != null) {
        cancelRaf(st.holdRaf);
        st.holdRaf = null;
      }
      if (st.holdCompleted || st.closed || st.beatIndex !== 6) return;
      // 松手未完成平滑回退
      var from = st.holdProgress;
      var started = performance.now();
      function decay(now) {
        if (st.holding || st.holdCompleted || st.closed || st.beatIndex !== 6) return;
        var t = Math.min(1, (now - started) / 380);
        st.holdProgress = from * (1 - t);
        updateHoldUI();
        if (t < 1) st.holdRaf = rafTick(decay);
      }
      st.holdRaf = rafTick(decay);
    }

    function completeCradle() {
      if (st.closed || st.beatIndex !== 6 || st.holdCompleted) return;
      st.holdCompleted = true;
      st.holding = false;
      st.activeDrag = null;
      st.holdProgress = 1;
      if (st.holdRaf != null) {
        cancelRaf(st.holdRaf);
        st.holdRaf = null;
      }
      updateHoldUI();
      renderBottom();
      tone('chime');
      haptic(24);
      flash(0.24, 420);
      later(function () {
        if (st.beatIndex === 6 && !st.closed) goBeat(st.beatIndex + 1);
      }, 1000);
    }

    function performPlantSeed() {
      if (st.closed || st.beatIndex !== 8 || st.seedPlanted) return;
      st.seedPlanted = true;
      st.activeDrag = null;
      tone('chime');
      haptic(20);
      if (st.refs.stage) {
        var seedEl = st.refs.stage.querySelector('[data-btpro-drag-seed]');
        if (seedEl) {
          seedEl.classList.add('is-planted');
          seedEl.style.top = '55.5%';
          seedEl.style.transform = 'translateY(0) scale(.45)';
        }
        var hint = st.refs.stage.querySelector('.btpro-seed-hint');
        if (hint) hint.style.display = 'none';
        var ripple = st.refs.stage.querySelector('[data-btpro-ripple]');
        if (ripple) ripple.classList.add('is-on');
        var sproutHost = document.createElement('div');
        sproutHost.innerHTML = sproutSvg();
        st.refs.stage.appendChild(sproutHost.firstChild);
      }
      renderBottom();
      flash(0.2, 420);
      later(function () {
        if (st.beatIndex === 8 && !st.closed) goBeat(st.beatIndex + 1);
      }, 1000);
    }

    function performWaterSeed() {
      if (st.closed || st.beatIndex !== 9 || st.seedWatering || st.seedWatered) return;
      st.seedWatering = true;
      tone('water');
      renderStage();
      renderBottom();
      later(function () {
        if (st.beatIndex !== 9 || st.closed) return;
        st.seedWatering = false;
        st.seedWatered = true;
        tone('chime');
        setBackground('AY05_SproutSoul', '56%', false);
        renderStage();
        renderBottom();
        flash(0.18, 500);
        later(function () {
          if (st.beatIndex === 9 && !st.closed) goBeat(st.beatIndex + 1);
        }, 1200);
      }, 1400);
    }

    function touchThread() {
      if (st.closed || st.beatIndex !== 10 || st.threadTouches >= 3) return;
      st.threadTouches += 1;
      st.soulWhisper = THREAD_WHISPERS[st.threadTouches - 1] || THREAD_WHISPERS[0];
      tone('chime');
      haptic(18);
      flash(0.09, 300);
      if (st.refs.stage) {
        var layer = st.refs.stage.querySelector('[data-btpro-thread-layer]');
        if (layer) layer.innerHTML = threadButtonHtml();
        var topPct = (56 - st.threadTouches * 2.5).toFixed(2);
        var pulse = document.createElement('span');
        pulse.className = 'btpro-thread-pulse';
        pulse.style.top = topPct + '%';
        pulse.style.left = '50%';
        pulse.style.position = 'absolute';
        st.refs.stage.appendChild(pulse);
        later(function () { if (pulse.parentNode) pulse.parentNode.removeChild(pulse); }, 650);
      }
      renderBottom();
      if (st.threadTouches >= 3) {
        later(function () {
          if (st.beatIndex === 10 && !st.closed) goBeat(st.beatIndex + 1);
        }, 500);
      }
    }

    function chooseReply(n) {
      if (st.closed || st.beatIndex !== 11 || st.choiceMade) return;
      st.choiceMade = Number(n) === 2 ? 2 : 1;
      tone('chime');
      renderBottom();
    }

    function goBeat(indexOrId) {
      if (st.closed) return;
      var idx = typeof indexOrId === 'string'
        ? BEATS.findIndex(function (b) { return b.id === indexOrId; })
        : Number(indexOrId);
      if (isNaN(idx) || idx < 0 || idx >= BEATS.length) return;
      enterBeat(idx);
    }

    function cleanupDom() {
      clearBeatTimers();
      window.removeEventListener('pointermove', onWindowPointerMove, true);
      window.removeEventListener('pointerup', onWindowPointerUp, true);
      window.removeEventListener('pointercancel', onWindowPointerUp, true);
      window.removeEventListener('bloom-lang-change', onLangChange);
      if (st.root && st.root.parentNode) st.root.parentNode.removeChild(st.root);
      if (current === api) current = null;
    }

    function notifyResult(result) {
      try {
        if (typeof st.opts.onFinish === 'function') st.opts.onFinish(result);
        else if (result.skipped && typeof st.opts.onSkip === 'function') st.opts.onSkip(result);
      } catch (e) {}
    }

    function finish(isSkipped) {
      if (st.closed) return;
      st.closed = true;
      var skipped = !!isSkipped;
      clearCheckpoint();
      cleanupDom();

      var result = {
        isReplay: st.isReplay,
        skipped: skipped,
        completed: !skipped,
        epilogueSeen: !skipped,
        phase: 'plant'
      };

      if (st.isReplay) {
        notifyResult(result);
        return;
      }

      // 非重温首次序章：写入本地引导 'plant'，严禁变成 'completed'
      var key = guideStoryKey();
      var prev = readJSON(key, null) || {};
      var next = Object.assign({}, prev, {
        phase: 'plant',
        plotIndex: null,
        watered: false,
        fertilized: false,
        epilogueSeen: !skipped,
        seen: true,
        prologueDoneAt: Date.now(),
        pendingSync: true
      });
      writeJSON(key, next);

      // 游客温和冷却，避免刚看完序章就弹注册墙
      writeJSON('bloom.guestNudgeUntil', Date.now() + 30 * 60 * 1000);

      // 幂等上报服务端（保留本地 plant phase）
      try {
        if (window.BloomOpeningSync && typeof window.BloomOpeningSync.complete === 'function') {
          window.BloomOpeningSync.complete({
            keepLocalPhase: true,
            skipped: skipped,
            completed: !skipped,
            epilogueSeen: !skipped
          });
        } else if (typeof apiAdapter !== 'undefined' && apiAdapter && typeof apiAdapter.request === 'function') {
          apiAdapter.request('POST', '/story/opening/complete', {}).then(function () {
            var cur = readJSON(key, null);
            if (cur) { cur.pendingSync = false; writeJSON(key, cur); }
          }).catch(function () {});
        }
      } catch (e) {}

      // 切换至花园并触发引导 reconcile
      try {
        if (window.BT && window.BT.Guide && typeof window.BT.Guide.markDone === 'function') window.BT.Guide.markDone();
        if (window.BTGuide && typeof window.BTGuide.markDone === 'function') window.BTGuide.markDone();
        if (window.BTGuide && typeof window.BTGuide.closeGuide === 'function') window.BTGuide.closeGuide();
      } catch (e) {}
      try {
        window.selectedPlotIndex = null;
        window.pendingSpot = null;
        if (window.BT && window.BT.state) window.BT.state.selectedPlotIndex = null;
      } catch (e) {}
      try {
        if (window.BT && typeof window.BT.go === 'function') {
          window.BT.go('garden');
        } else {
          try { if (typeof activeTab !== 'undefined') activeTab = 'garden'; } catch (e2) {}
          if (typeof window.render === 'function') window.render();
          else if (typeof renderContent === 'function') renderContent();
        }
      } catch (e) {
        try { if (typeof activeTab !== 'undefined') activeTab = 'garden'; } catch (e2) {}
      }
      try {
        if (window.BloomGuides && typeof window.BloomGuides.onRender === 'function') window.BloomGuides.onRender();
      } catch (e) {}

      notifyResult(result);
    }

    function close() {
      if (st.closed) return;
      st.closed = true;
      if (!st.isReplay) clearCheckpoint();
      cleanupDom();
      if (st.isReplay) {
        notifyResult({ isReplay: true, skipped: false, completed: false, closedOnly: true });
      } else if (typeof st.opts.onClose === 'function') {
        try { st.opts.onClose({ isReplay: false, closedOnly: true }); } catch (e) {}
      }
    }

    function onWindowPointerMove(e) {
      if (st.closed || st.activeDrag === 'hold') return;
      if (st.activeDrag === 'qte') {
        if (st.qteSolved) return;
        var x = e.clientX;
        var y = e.clientY;
        var pts = st.qtePoints;
        var last = pts[pts.length - 1];
        if (last && Math.hypot(x - last[0], y - last[1]) < 2) return;
        pts.push([x, y]);
        if (pts.length > 60) pts.shift();
        var dx = x - st.qteStartX;
        var totalDist = 0;
        for (var i = 1; i < pts.length; i++) {
          totalDist += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        }
        if (st.refs.stage) {
          var trail = st.refs.stage.querySelector('[data-btpro-trail]');
          if (trail && pts.length >= 2) {
            var w = st.root.clientWidth || window.innerWidth || 1;
            var h = st.root.clientHeight || window.innerHeight || 1;
            var d = pts.map(function (p, i) {
              return (i === 0 ? 'M ' : ' L ') + ((p[0] / w) * 1000).toFixed(1) + ' ' + ((p[1] / h) * 1000).toFixed(1);
            }).join('');
            trail.setAttribute('d', d);
          }
        }
        if (dx <= -110 || (totalDist >= 145 && dx < -45)) triggerSlash();
      } else if (st.activeDrag === 'seed') {
        if (st.seedPlanted) return;
        var dy = e.clientY - st.seedStartY;
        if (st.refs.stage) {
          var seedEl = st.refs.stage.querySelector('[data-btpro-drag-seed]');
          if (seedEl) {
            var clamped = Math.max(-36, Math.min(140, dy));
            seedEl.style.transition = 'none';
            seedEl.style.transform = 'translateY(' + clamped.toFixed(1) + 'px)';
          }
        }
        if (dy > 50) performPlantSeed();
      }
    }

    function onWindowPointerUp(e) {
      if (st.closed) return;
      if (st.activeDrag === 'qte') {
        if (!st.qteSolved) {
          var endX = e && typeof e.clientX === 'number' ? e.clientX : st.qteStartX;
          if (st.qteStartX - endX >= 110) triggerSlash();
          if (!st.qteSolved && st.refs.stage) {
            var trail = st.refs.stage.querySelector('[data-btpro-trail]');
            if (trail) trail.setAttribute('d', '');
          }
        }
        st.qtePoints = [];
        if (!st.qteSolved) st.activeDrag = null;
      } else if (st.activeDrag === 'hold') {
        stopHold();
      } else if (st.activeDrag === 'seed') {
        st.activeDrag = null;
        if (!st.seedPlanted && st.refs.stage) {
          var seedEl = st.refs.stage.querySelector('[data-btpro-drag-seed]');
          if (seedEl) {
            seedEl.style.transition = '';
            seedEl.style.transform = 'translateY(0)';
          }
        }
      }
    }

    function bindStagePointerEvents() {
      if (!st.refs.stage) return;
      var qteArea = st.refs.stage.querySelector('[data-btpro-qte-hit]');
      if (qteArea) {
        qteArea.addEventListener('pointerdown', function (e) {
          if (st.closed || st.beatIndex !== 5 || st.qteSolved) return;
          if (e.button !== undefined && e.button !== 0) return;
          e.preventDefault();
          st.activeDrag = 'qte';
          st.qteStartX = e.clientX;
          st.qteStartY = e.clientY;
          st.qtePoints = [[e.clientX, e.clientY]];
          try { qteArea.setPointerCapture(e.pointerId); } catch (err) {}
        });
      }
      var holdArea = st.refs.stage.querySelector('[data-btpro-hold-area]');
      if (holdArea) {
        holdArea.addEventListener('pointerdown', function (e) {
          if (st.closed || st.beatIndex !== 6 || st.holdCompleted) return;
          if (e.button !== undefined && e.button !== 0) return;
          e.preventDefault();
          try { holdArea.setPointerCapture(e.pointerId); } catch (err) {}
          startHold();
        });
      }
      var seedEl = st.refs.stage.querySelector('[data-btpro-drag-seed]');
      if (seedEl) {
        seedEl.addEventListener('pointerdown', function (e) {
          if (st.closed || st.beatIndex !== 8 || st.seedPlanted) return;
          if (e.button !== undefined && e.button !== 0) return;
          e.preventDefault();
          e.stopPropagation();
          st.activeDrag = 'seed';
          st.seedStartY = e.clientY;
          try { seedEl.setPointerCapture(e.pointerId); } catch (err) {}
        });
      }
    }

    function onRootClick(e) {
      if (st.closed) return;
      var target = e.target && e.target.closest ? e.target : null;
      if (!target) return;
      var choiceEl = target.closest('[data-btpro-choice]');
      if (choiceEl && st.root.contains(choiceEl)) {
        chooseReply(Number(choiceEl.getAttribute('data-btpro-choice')));
        return;
      }
      var actEl = target.closest('[data-btpro-action]');
      if (!actEl || !st.root.contains(actEl)) return;
      if (actEl.disabled) return;
      var act = actEl.getAttribute('data-btpro-action');
      switch (act) {
        case 'next':
          if (st.beatIndex < BEATS.length - 1) goBeat(st.beatIndex + 1);
          break;
        case 'skip':
          finish(true);
          break;
        case 'lang':
          try {
            if (window.BloomI18n && typeof window.BloomI18n.setLang === 'function') {
              window.BloomI18n.setLang(lang() === 'en' ? 'zh' : 'en');
            }
          } catch (err) {}
          onLangChange();
          break;
        case 'extraction-cta':
          clearBeatTimers();
          goBeat(st.beatIndex + 1);
          break;
        case 'slash':
          triggerSlash();
          break;
        case 'cradle-fallback':
          completeCradle();
          break;
        case 'plant-seed':
          performPlantSeed();
          break;
        case 'water-seed':
          performWaterSeed();
          break;
        case 'touch-thread':
          touchThread();
          break;
        case 'finish':
          finish(false);
          break;
        default:
          break;
      }
    }

    function onLangChange() {
      if (st.closed) return;
      renderTop();
      if (st.refs.stage) {
        renderStage();
      }
      renderBottom();
    }

    var initialBeat = 0;
    if (typeof st.opts.beat === 'number') initialBeat = st.opts.beat;
    else if (!isReplay && st.opts.resume !== false) {
      var saved = loadCheckpoint();
      if (saved !== null) initialBeat = saved;
    }
    initialBeat = Math.max(0, Math.min(BEATS.length - 1, Number(initialBeat) || 0));
    st.frontBgName = BEATS[initialBeat].bg;

    var root = document.createElement('div');
    root.className = 'cine btpro-root';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('data-is-replay', isReplay ? '1' : '0');
    root.innerHTML =
      '<div class="btpro-bg-wrap" data-btpro-bg-wrap><div class="btpro-bg is-front is-push" style="background-image:url(\'' + imgUrl(BEATS[initialBeat].bg) + '\');background-position:center ' + BEATS[initialBeat].posY + ';"></div><div class="btpro-bg"></div></div>' +
      '<div class="btpro-grade"></div>' +
      '<div class="btpro-particles" data-btpro-particles></div>' +
      '<div class="btpro-stage" data-btpro-stage></div>' +
      '<div class="btpro-bottom" data-btpro-bottom></div>' +
      '<div class="btpro-progress-track"><div class="btpro-progress-fill" data-btpro-fill></div></div>' +
      '<div class="btpro-top">' +
      '<div class="btpro-top-left"><span class="btpro-tag-pill"><span class="btpro-dot"></span><span data-btpro-tag></span></span><span class="btpro-count-top" data-btpro-count>1/12</span></div>' +
      '<div class="btpro-top-right">' +
      '<button type="button" class="btpro-lang-btn" data-btpro-action="lang" aria-label="' + esc(L('切换语言')) + '">' + (lang() === 'en' ? '中' : 'EN') + '</button>' +
      '<button type="button" class="btpro-skip-btn" data-btpro-action="skip">' + esc(L('跳过')) + '</button>' +
      '</div></div>' +
      '<div class="btpro-flash" data-btpro-flash></div>';

    document.body.appendChild(root);
    st.root = root;
    st.bgLayers = Array.prototype.slice.call(root.querySelectorAll('.btpro-bg'));
    st.refs = {
      bgWrap: root.querySelector('[data-btpro-bg-wrap]'),
      particles: root.querySelector('[data-btpro-particles]'),
      stage: root.querySelector('[data-btpro-stage]'),
      bottom: root.querySelector('[data-btpro-bottom]'),
      tag: root.querySelector('[data-btpro-tag]'),
      count: root.querySelector('[data-btpro-count]'),
      fill: root.querySelector('[data-btpro-fill]'),
      skip: root.querySelector('[data-btpro-action="skip"]'),
      langBtn: root.querySelector('[data-btpro-action="lang"]'),
      flash: root.querySelector('[data-btpro-flash]')
    };

    root.addEventListener('click', onRootClick);
    window.addEventListener('pointermove', onWindowPointerMove, true);
    window.addEventListener('pointerup', onWindowPointerUp, true);
    window.addEventListener('pointercancel', onWindowPointerUp, true);
    window.addEventListener('bloom-lang-change', onLangChange);

    var api = {
      el: root,
      get closed() { return st.closed; },
      goBeat: goBeat,
      finish: finish,
      close: close
    };

    enterBeat(initialBeat, true);

    function launchFinish(autoSkipped) {
      if (st.closed) return;
      if (autoSkipped) {
        st.closed = true;
        cleanupDom();
        clearCheckpoint();
        try {
          if (window.BloomOpeningSync && typeof window.BloomOpeningSync.applyServerSeen === 'function') {
            window.BloomOpeningSync.applyServerSeen({ openingSeen: true });
          }
        } catch (e) {}
        notifyResult({ isReplay: false, autoSkipped: true, skipped: true, completed: false });
        return;
      }
      current = api;
      // 若自动恢复时已经停在非首拍，直接渲染当前拍即可（enterBeat 已执行）
    }

    // 自动弹出且非强制 open 时，若服务端已 openingSeen=true 则不自动弹
    if (st.opts.auto && !st.opts.force && typeof apiAdapter !== 'undefined' && apiAdapter && apiAdapter.token) {
      var preflightDone = false;
      var preflightTimer = setTimeout(function () {
        if (!preflightDone) { preflightDone = true; launchFinish(false); }
      }, 1400);
      try {
        apiAdapter.getOpening().then(function (res) {
          if (preflightDone || st.closed) return;
          preflightDone = true;
          clearTimeout(preflightTimer);
          if (res && res.openingSeen === true) launchFinish(true);
          else launchFinish(false);
        }).catch(function () {
          if (!preflightDone) { preflightDone = true; clearTimeout(preflightTimer); launchFinish(false); }
        });
      } catch (e) {
        if (!preflightDone) { preflightDone = true; clearTimeout(preflightTimer); launchFinish(false); }
      }
    } else {
      launchFinish(false);
    }

    return api;
  }

  function open(opts) {
    opts = opts || {};
    mergeExtraDict();
    if (current && !current.closed) {
      // 防止重复叠加多个全屏序章
      return current;
    }
    try {
      current = createInstance(opts);
      return current;
    } catch (e) {
      current = null;
      throw e;
    }
  }

  function closeAll() {
    if (current && !current.closed) current.close();
  }

  function mount(host, opts) {
    // 兼容旧版 guides.js 的 mount(host, { onFinish, onStart, onSkip })：以全屏覆盖层打开
    return open(opts || {});
  }

  function prologueReplayCardHtml() {
    var art = imgUrl('AY04A_SeedBirth');
    return '<section class="bt-card bt-card-pad btpro-replay-card" data-btpro-replay-card="1" style="margin-top:14px;border-color:rgba(232,199,120,.35);">' +
      '<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;">' +
      '<div style="width:86px;height:106px;border-radius:14px;flex:none;background:url(\'' + art + '\') center 60%/cover;border:1px solid rgba(232,199,120,.45);box-shadow:0 8px 22px rgba(0,0,0,.25);"></div>' +
      '<div style="flex:1;min-width:200px;">' +
      '<div style="font-family:var(--bt-serif,serif);font-size:18px;font-weight:700;color:var(--bt-gold-bright,#e8c778);margin-bottom:6px;">' + esc(L('序章 · 生命种子的约定')) + '</div>' +
      '<div class="bt-muted" style="font-size:13px;line-height:1.6;margin-bottom:12px;">' + esc(L('重温温室异变、斩断花冠与接住生命种子的完整记忆。重温不会改变你的花园进度。')) + '</div>' +
      '<button type="button" class="bt-btn bt-btn-primary" data-ga="bt-replay-prologue">' + esc(L('重温序章')) + '</button>' +
      '</div></div></section>';
  }

  function ensureStoryReplayWrap() {
    try {
      var BT = window.BT;
      if (!BT || !BT.pages || typeof BT.pages.story !== 'function') return false;
      var cur = BT.pages.story;
      if (cur.__prologueWrapped) return true;
      var prev = cur;
      var wrapped = function () {
        var html = '';
        try { html = prev.apply(this, arguments) || ''; } catch (e) { html = ''; }
        var out = String(html);
        if (out.indexOf('data-ga="bt-replay-prologue"') !== -1) return out;
        return out + prologueReplayCardHtml();
      };
      wrapped.__prologueWrapped = true;
      wrapped.__prologuePrev = prev;
      BT.pages.story = wrapped;
      return true;
    } catch (e) {
      return false;
    }
  }

  document.addEventListener('click', function (ev) {
    try {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-ga="bt-replay-prologue"]') : null;
      if (!el) return;
      ev.preventDefault();
      ev.stopPropagation();
      open({ isReplay: true });
    } catch (e) {}
  }, true);

  // 监听语言变化时也同步 story 页按钮文案（下次渲染自然生效），并保证 BT 定义完成后完成包装
  var wrapAttempts = 0;
  var wrapTimer = setInterval(function () {
    wrapAttempts += 1;
    if (ensureStoryReplayWrap() || wrapAttempts >= 100) clearInterval(wrapTimer);
  }, 200);
  setTimeout(ensureStoryReplayWrap, 0);

  mergeExtraDict();

  window.BloomCinematic = {
    open: open,
    mount: mount,
    close: closeAll,
    destroy: closeAll,
    finish: function (skipped) { if (current && !current.closed) current.finish(!!skipped); },
    isOpen: function () { return !!(current && !current.closed); },
    BEATS: BEATS,
    EN_MAP: EN_MAP,
    ensureStoryReplayWrap: ensureStoryReplayWrap
  };
})();
