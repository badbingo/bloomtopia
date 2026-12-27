// 序章电影感开场：星夜种子苏醒 → 光门走进花屿 → 晚星的记忆信笺 → 种下生命种子
// 中英文双语，纯 CSS + Canvas 动画，不依赖任何外部库
(function () {
  function lang() {
    return window.BloomI18n ? window.BloomI18n.getLang() : 'zh';
  }
  function pick(zh, en) {
    return lang() === 'en' ? en : zh;
  }

  const SCENES = [
    {
      icon: '✦',
      caption: ['星夜 · 种子苏醒', 'THE NIGHT · THE SEED WAKES'],
      bg: './assets/scenes/main_t1_night.jpg',
      bgB: './assets/scenes/main_t1_night.jpg',
      lines: [
        { who: ['旁白', 'Narrator'], zh: '星夜很静，花屿沉在很远很远的夜色里。', en: 'The night is still. Far away, Bloomtopia sleeps in the dark.' },
        { who: ['旁白', 'Narrator'], zh: '你轻轻点开了那粒种子——微光，忽然在掌心醒来。', en: 'You gently tap the seed—and a glimmer of light wakes in your palm.' },
        { who: ['晚星', 'Vesper'], zh: '你终于来了。', en: 'You’re finally here.' },
        { who: ['晚星', 'Vesper'], zh: '这一次，换我找到你。', en: 'This time, I found you.' },
      ],
      action: ['接住这粒种子', 'Catch the Seed'],
    },
    {
      icon: '⌂',
      caption: ['光门 · 走进花屿', 'THE DOOR OF LIGHT'],
      bg: './assets/scenes/greenhouse_t1_night.jpg',
      bgB: './assets/scenes/greenhouse_t1.jpg',
      lines: [
        { who: ['旁白', 'Narrator'], zh: '光从指缝漫开，星夜尽头，一扇门缓缓亮起。', en: 'Light spills through your fingers. At the edge of the starry night, a door slowly glows to life.' },
        { who: ['晚星', 'Vesper'], zh: '这里是花屿。你曾经守过的岛。', en: 'This is Bloomtopia—the island you once kept.' },
        { who: ['晚星', 'Vesper'], zh: '别怕，跟着光走。', en: 'Don’t be afraid. Follow the light.' },
        { who: ['旁白', 'Narrator'], zh: '门后是沉睡的温室，和一片等着被重新点亮的春天。', en: 'Beyond the door waits a sleeping greenhouse—and a spring waiting to be lit again.' },
      ],
      action: ['走进花屿', 'Enter Bloomtopia'],
    },
    {
      icon: '✉',
      caption: ['记忆 · 晚星来信', 'MEMORY · VESPER’S LETTER'],
      bg: './assets/scenes/greenhouse_t1_night.jpg',
      bgB: './assets/scenes/greenhouse_t1_night.jpg',
      letter: {
        title: ['给愿意为我停下脚步的人', 'To the One Who Stopped for Me'],
        sub: ['生命种子的记忆 · 一封来自花屿的信', 'Memories of the Living Seed · A Letter from Bloomtopia'],
        lines: [
          ['我叫晚星，是花屿的掌灯人。', 'My name is Vesper. I was the lamplighter of Bloomtopia.'],
          ['长夜降临时，我把心火封进这粒种子，在星海里找了你很久。', 'When the long night fell, I sealed my heartfire inside this seed and searched the stars for you.'],
          ['你不记得我没关系。先把我种进花圃吧——只要五分钟，我就会为你开出一朵花。', 'It’s okay if you don’t remember me yet. Plant me in the garden first—in just five minutes, I’ll bloom for you.'],
          ['每开一朵花，你就会想起我一点。等花屿重新亮起来，我会把我们的故事，全都讲给你听。', 'With every flower that opens, a little more of me comes back to you. Once Bloomtopia is alight again, I’ll tell you our whole story.'],
        ],
        sign: ['—— 在花屿等你的晚星', '— Vesper, waiting for you on Bloomtopia'],
        action: ['把记忆收进心里', 'Hold These Memories Close'],
      },
    },
    {
      icon: '✿',
      caption: ['重逢 · 种下春天', 'REUNION · PLANT THE SPRING'],
      bg: './assets/scenes/main_t1_night.jpg',
      bgB: './assets/scenes/main_t1_night.jpg',
      lines: [
        { who: ['旁白', 'Narrator'], zh: '你蹲下身，把掌心那粒发光的种子按进土里。', en: 'You kneel and press the glowing seed into the soil.' },
        { who: ['旁白', 'Narrator'], zh: '泥土轻轻颤动，一滴星光顺着根须，流进了沉睡的花屿。', en: 'The soil trembles. A drop of starlight runs down the roots and into the sleeping island.' },
      ],
      plantedLines: [
        { who: ['旁白', 'Narrator'], zh: '土壤轻轻动了一下，一粒微光从土里亮起来。', en: 'The soil stirs. A small light rises from the earth.' },
        { who: ['晚星', 'Vesper'], zh: '谢谢你。再等我五分钟，我就会开花。', en: 'Thank you. Give me five minutes, and I’ll bloom.' },
        { who: ['晚星', 'Vesper'], zh: '每开一朵花，你就会想起我一点。等你集齐满岛的花，就能在第七盏灯下，看见归途花开。', en: 'Each flower brings a piece of me back. Gather every flower on the island, and beneath the seventh lamp you’ll see the Homebound Flower bloom.' },
        { who: ['旁白', 'Narrator'], zh: '从这一刻起，花屿的春天，重新开始计时。', en: 'From this moment on, spring begins counting time again on Bloomtopia.' },
      ],
      action: ['把生命种子按进土里', 'Plant the Living Seed'],
      plantedAction: ['开始我的花园', 'Begin My Garden'],
    },
  ];

  function shellHtml() {
    const s0 = SCENES[0];
    return `
      <div class="cine" data-cine-root aria-label="${pick('序章 · 花屿未眠', 'Prologue · Bloomtopia Awakens')}">
        <div class="cine-bg" data-cine-bg style="background-image:url('${s0.bg}')"></div>
        <div class="cine-bg cine-bg-next" data-cine-bg-next style="background-image:url('${s0.bgB}')"></div>
        <div class="cine-nebula"><i></i><i></i><i></i></div>
        <canvas class="cine-canvas" data-cine-canvas></canvas>
        <div class="cine-vignette"></div>
        <div class="cine-grain"></div>

        <header class="cine-top">
          <div class="cine-pill"><span class="cine-spark">✦</span><span>${pick('序章 · 花屿未眠', 'Prologue · Bloomtopia Awakens')}</span></div>
          <div class="cine-top-actions">
            <button type="button" class="cine-chip" data-cine-lang>${pick('EN', '中文')}</button>
            <button type="button" class="cine-chip" data-cine-skip>${pick('跳过', 'Skip')}</button>
          </div>
        </header>

        <div class="cine-caption">
          <span class="cine-caption-icon" data-cine-cap-icon>${s0.icon}</span>
          <span data-cine-caption>${pick(s0.caption[0], s0.caption[1])}</span>
        </div>

        <div class="cine-stage">
          <div class="cine-visual" data-cine-visual="0">
            <div class="cine-rays"></div>
            <span class="cine-ring r1"></span>
            <span class="cine-ring r2"></span>
            <span class="cine-ring r3"></span>
            <div class="cine-orb-glow"></div>
            <div class="cine-orb"><img src="./assets/share/seed-invite.jpg?v=1" alt="" draggable="false" /></div>
            <span class="cine-orbit o1"></span><span class="cine-orbit o2"></span><span class="cine-orbit o3"></span>
            <span class="cine-orbit o4"></span><span class="cine-orbit o5"></span><span class="cine-orbit o6"></span>
          </div>

          <div class="cine-visual" data-cine-visual="1">
            <div class="cine-portal-rays"></div>
            <div class="cine-portal-glow"></div>
            <div class="cine-arch">
              <div class="cine-arch-inner"></div>
            </div>
            <span class="cine-mote m1"></span><span class="cine-mote m2"></span><span class="cine-mote m3"></span>
            <span class="cine-mote m4"></span><span class="cine-mote m5"></span><span class="cine-mote m6"></span>
            <span class="cine-mote m7"></span><span class="cine-mote m8"></span>
          </div>

          <div class="cine-visual" data-cine-visual="3">
            <div class="cine-bloom-rays"></div>
            <span class="cine-bloom-ring r1"></span>
            <span class="cine-bloom-ring r2"></span>
            <span class="cine-bloom-ring r3"></span>
            <div class="cine-bloom-glow"></div>
            <div class="cine-bloom-core">
              <img class="cine-bloom-seed" src="./assets/share/seed-invite.jpg?v=1" alt="" draggable="false" />
              <div class="cine-bloom-flower">${typeof flowerSvg === 'function' ? flowerSvg('stardust_pea', { stage: 'bloom' }) : ''}</div>
            </div>
            <span class="cine-sparkle s1">✦</span><span class="cine-sparkle s2">✧</span><span class="cine-sparkle s3">✦</span>
            <span class="cine-sparkle s4">✧</span><span class="cine-sparkle s5">✦</span><span class="cine-sparkle s6">✧</span>
            <span class="cine-sparkle s7">✦</span><span class="cine-sparkle s8">✧</span>
          </div>
        </div>

        <div class="cine-bottom">
          <div class="cine-dialogue" data-cine-dialogue>
            <div class="cine-dialogue-head">
              <span class="cine-speaker" data-cine-speaker></span>
              <span class="cine-hint">${pick('轻点继续', 'Tap to continue')}</span>
            </div>
            <p class="cine-text" data-cine-text></p>
            <button type="button" class="cine-action" data-cine-action></button>
          </div>

          <div class="cine-letter" data-cine-letter>
            <div class="cine-letter-head">
              <span class="cine-letter-avatar"><img src="./assets/share/seed-invite.jpg?v=1" alt="" draggable="false" /></span>
              <div class="cine-letter-titles">
                <h2 data-cine-letter-title>${pick(s0.letter ? s0.letter.title[0] : '', '')}</h2>
                <p data-cine-letter-sub></p>
              </div>
              <span class="cine-letter-seal">✦</span>
            </div>
            <div class="cine-letter-rule"></div>
            <div class="cine-letter-lines" data-cine-letter-lines></div>
            <div class="cine-letter-sign" data-cine-letter-sign></div>
            <button type="button" class="cine-action" data-cine-letter-action></button>
          </div>
        </div>

        <div class="cine-dots" data-cine-dots>
          <span class="active"></span><span></span><span></span><span></span>
        </div>
        <div class="cine-flash" data-cine-flash></div>
      </div>`;
  }

  // ---------- Canvas 粒子 ----------
  function startCanvas(cine, getState) {
    const canvas = cine.querySelector('[data-cine-canvas]');
    if (!canvas) return function () {};
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = true;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    function pseudo(i, salt) {
      const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
      return v - Math.floor(v);
    }

    function frame(now) {
      if (!running) return;
      const t = now / 1000;
      const st = getState();
      ctx.clearRect(0, 0, w, h);

      if (st.scene === 0) {
        // 繁星 + 流星
        for (let i = 0; i < 86; i++) {
          const x = pseudo(i, 1.3) * w;
          const y = pseudo(i, 2.7) * h * 0.82;
          const drift = Math.sin(t * (0.15 + pseudo(i, 3.1) * 0.25) + i) * 4;
          const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * (0.55 + pseudo(i, 4.2) * 1.2) + i * 1.7));
          const r = 0.7 + pseudo(i, 5.5) * 1.8;
          ctx.fillStyle = i % 5 === 0
            ? `rgba(255, 221, 150, ${tw * 0.95})`
            : `rgba(220, 236, 255, ${tw * 0.72})`;
          ctx.beginPath();
          ctx.arc(x + drift, y, r, 0, Math.PI * 2);
          ctx.fill();
          if (i % 13 === 0) {
            ctx.strokeStyle = `rgba(255, 240, 200, ${tw * 0.35})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(x - r * 3.4, y);
            ctx.lineTo(x + r * 3.4, y);
            ctx.moveTo(x, y - r * 3.4);
            ctx.lineTo(x, y + r * 3.4);
            ctx.stroke();
          }
        }
        const cyc = (t % 7.5) / 7.5;
        if (t % 7.5 < 1.15) {
          const p = (t % 7.5) / 1.15;
          const x = w * 0.82 - p * w * 0.55;
          const y = h * 0.14 + p * h * 0.18;
          const grad = ctx.createLinearGradient(x + 70, y - 24, x, y);
          grad.addColorStop(0, 'rgba(255,255,255,0)');
          grad.addColorStop(1, `rgba(255, 245, 205, ${Math.sin(p * Math.PI) * 0.85})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.moveTo(x + 70, y - 24);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
      } else if (st.scene === 1) {
        // 上升光尘
        for (let i = 0; i < 46; i++) {
          const speed = 0.045 + pseudo(i, 1.1) * 0.075;
          const p = (t * speed + pseudo(i, 2.3)) % 1;
          const x = pseudo(i, 3.4) * w + Math.sin(t * 0.5 + i) * 18;
          const y = h * (1.05 - p * 1.05);
          const r = 1.1 + pseudo(i, 4.9) * 2.4;
          const a = Math.sin(p * Math.PI) * (0.35 + pseudo(i, 6.2) * 0.48);
          ctx.fillStyle = `rgba(255, 231, 170, ${a})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (st.scene === 2 || st.scene === 3) {
        // 花瓣 / 光尘
        const count = st.scene === 2 ? 26 : 34;
        for (let i = 0; i < count; i++) {
          const speed = 0.035 + pseudo(i, 1.4) * 0.05;
          const p = (t * speed + pseudo(i, 2.1)) % 1;
          const x = pseudo(i, 3.8) * w + Math.sin(t * 0.4 + i) * 28;
          const y = st.scene === 2 ? p * (h + 80) - 40 : h * 0.9 - p * h * 0.75;
          const angle = t * (0.4 + pseudo(i, 4.6) * 0.5) + i;
          const rw = 4.5 + pseudo(i, 5.2) * 5;
          const rh = rw * 0.56;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle);
          ctx.fillStyle = st.scene === 2
            ? (i % 3 === 0 ? 'rgba(255, 205, 214, 0.42)' : 'rgba(255, 232, 178, 0.36)')
            : (i % 4 === 0 ? 'rgba(255, 205, 150, 0.5)' : 'rgba(255, 241, 190, 0.42)');
          ctx.beginPath();
          ctx.ellipse(0, 0, rw / 2, rh / 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (st.scene === 2) {
          for (let i = 0; i < 14; i++) {
            const x = pseudo(i, 7.3) * w;
            const y = pseudo(i, 8.1) * h * 0.85;
            const pulse = 0.55 + 0.45 * Math.sin(t * 0.8 + i * 1.4);
            const r = 8 + pseudo(i, 9.4) * 18;
            ctx.fillStyle = `rgba(255, 225, 155, ${0.06 * pulse})`;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    return function stop() {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }

  // ---------- 控制器 ----------
  function mount(host, opts) {
    if (!host || !window.BloomI18n) return;
    if (host._cineCleanup) {
      try { host._cineCleanup(); } catch (err) { /* 忽略 */ }
    }
    opts = opts || {};

    // 保留当前场景，便于切换语言时无缝重绘
    const prev = host._cineState || { scene: 0, line: 0, planted: false };
    const state = {
      scene: prev.scene || 0,
      line: 0,
      typed: 0,
      planted: !!prev.planted,
      doorOpen: false,
      typing: null,
      busy: false,
      letterReveal: 0,
      letterTimer: null,
    };

    host.innerHTML = shellHtml();
    const cine = host.querySelector('[data-cine-root]');
    if (!cine) return;

    const $ = (sel) => cine.querySelector(sel);
    const bg = $('[data-cine-bg]');
    const bgNext = $('[data-cine-bg-next]');
    const capIcon = $('[data-cine-cap-icon]');
    const capText = $('[data-cine-caption]');
    const speakerEl = $('[data-cine-speaker]');
    const textEl = $('[data-cine-text]');
    const actionEl = $('[data-cine-action]');
    const dialogueEl = $('[data-cine-dialogue]');
    const letterEl = $('[data-cine-letter]');
    const letterTitle = $('[data-cine-letter-title]');
    const letterSub = $('[data-cine-letter-sub]');
    const letterLines = $('[data-cine-letter-lines]');
    const letterSign = $('[data-cine-letter-sign]');
    const letterAction = $('[data-cine-letter-action]');
    const flashEl = $('[data-cine-flash]');
    const dots = Array.from(cine.querySelectorAll('[data-cine-dots] span'));
    const langBtn = cine.querySelector('[data-cine-lang]');
    const skipBtn = cine.querySelector('[data-cine-skip]');

    function currentLines() {
      const sc = SCENES[state.scene];
      if (state.scene === 3 && state.planted) return sc.plantedLines;
      return sc.lines || [];
    }

    function currentActionLabel() {
      const sc = SCENES[state.scene];
      if (state.scene === 3 && state.planted) return pick(sc.plantedAction[0], sc.plantedAction[1]);
      return pick(sc.action[0], sc.action[1]);
    }

    function stopTyping() {
      if (state.typing) {
        clearInterval(state.typing);
        state.typing = null;
      }
      if (state.letterTimer) {
        clearInterval(state.letterTimer);
        state.letterTimer = null;
      }
    }

    function applySceneVisual() {
      const sc = SCENES[state.scene];
      bg.style.backgroundImage = `url('${sc.bg}')`;
      bgNext.style.backgroundImage = `url('${sc.bgB}')`;
      capIcon.textContent = sc.icon;
      capText.textContent = pick(sc.caption[0], sc.caption[1]);
      cine.dataset.scene = String(state.scene);
      cine.classList.toggle('is-door-open', state.doorOpen);
      cine.classList.toggle('is-planted', state.planted);
      bgNext.classList.toggle('show', state.doorOpen);
      dots.forEach((d, i) => d.classList.toggle('active', i === state.scene));
      cine.querySelectorAll('[data-cine-visual]').forEach((el) => {
        el.classList.toggle('active', Number(el.dataset.cineVisual) === state.scene);
      });
      langBtn.textContent = pick('EN', '中文');
      skipBtn.textContent = pick('跳过', 'Skip');
      cine.querySelector('.cine-pill span:last-child').textContent = pick('序章 · 花屿未眠', 'Prologue · Bloomtopia Awakens');
      cine.querySelector('.cine-hint').textContent = pick('轻点继续', 'Tap to continue');
    }

    function showDialogue() {
      stopTyping();
      const lines = currentLines();
      if (!lines.length) return;
      const sc = SCENES[state.scene];
      const line = lines[Math.min(state.line, lines.length - 1)];
      const who = pick(line.who[0], line.who[1]);
      const full = pick(line.zh, line.en);
      speakerEl.textContent = who;
      textEl.textContent = '';
      actionEl.classList.remove('show');
      state.typed = 0;
      const step = full.length > 64 ? 2 : 1;
      state.typing = setInterval(() => {
        state.typed = Math.min(full.length, state.typed + step);
        textEl.textContent = full.slice(0, state.typed);
        if (state.typed >= full.length) {
          clearInterval(state.typing);
          state.typing = null;
        }
      }, 26);
      actionEl.textContent = `${currentActionLabel()} →`;
      if (state.line >= lines.length - 1) {
        // 最后一句打完后显示按钮
        const check = setInterval(() => {
          if (!state.typing) {
            clearInterval(check);
            actionEl.classList.add('show');
          }
        }, 80);
      }
      void sc;
    }

    function showLetter() {
      stopTyping();
      const letter = SCENES[2].letter;
      letterTitle.textContent = pick(letter.title[0], letter.title[1]);
      letterSub.textContent = pick(letter.sub[0], letter.sub[1]);
      letterLines.innerHTML = '';
      letterSign.textContent = '';
      letterSign.classList.remove('show');
      letterAction.classList.remove('show');
      letterAction.textContent = `${pick(letter.action[0], letter.action[1])} →`;
      state.letterReveal = 0;
      let lineIdx = 0;
      let charIdx = 0;
      let currentEl = null;
      const fullLines = letter.lines.map((l) => pick(l[0], l[1]));
      function nextChar() {
        if (lineIdx >= fullLines.length) {
          clearInterval(state.letterTimer);
          state.letterTimer = null;
          letterSign.textContent = pick(letter.sign[0], letter.sign[1]);
          letterSign.classList.add('show');
          letterAction.classList.add('show');
          return;
        }
        if (!currentEl) {
          currentEl = document.createElement('p');
          currentEl.className = 'cine-letter-line';
          letterLines.appendChild(currentEl);
          charIdx = 0;
        }
        const text = fullLines[lineIdx];
        charIdx = Math.min(text.length, charIdx + (text.length > 70 ? 2 : 1));
        currentEl.textContent = text.slice(0, charIdx);
        if (charIdx >= text.length) {
          lineIdx += 1;
          currentEl = null;
        }
      }
      state.letterTimer = setInterval(nextChar, 24);
    }

    function revealAllLetter() {
      if (state.letterTimer) {
        clearInterval(state.letterTimer);
        state.letterTimer = null;
      }
      const letter = SCENES[2].letter;
      letterLines.innerHTML = letter.lines
        .map((l) => `<p class="cine-letter-line">${pick(l[0], l[1])}</p>`)
        .join('');
      letterSign.textContent = pick(letter.sign[0], letter.sign[1]);
      letterSign.classList.add('show');
      letterAction.classList.add('show');
    }

    function renderBottom() {
      const isLetter = state.scene === 2;
      dialogueEl.classList.toggle('show', !isLetter);
      letterEl.classList.toggle('show', isLetter);
      if (isLetter) {
        showLetter();
      } else {
        showDialogue();
      }
    }

    function advanceDialogue() {
      if (state.busy) return;
      if (state.scene === 2) {
        if (state.letterTimer) revealAllLetter();
        return;
      }
      const lines = currentLines();
      const line = lines[Math.min(state.line, lines.length - 1)];
      const full = pick(line.zh, line.en);
      if (state.typed < full.length) {
        stopTyping();
        state.typed = full.length;
        textEl.textContent = full;
        if (state.line >= lines.length - 1) actionEl.classList.add('show');
        return;
      }
      if (state.line < lines.length - 1) {
        state.line += 1;
        showDialogue();
      }
    }

    function goScene(next) {
      state.scene = next;
      state.line = 0;
      state.typed = 0;
      state.planted = false;
      state.doorOpen = false;
      state.busy = false;
      applySceneVisual();
      renderBottom();
    }

    function flash(callback) {
      flashEl.classList.remove('go');
      void flashEl.offsetWidth;
      flashEl.classList.add('go');
      setTimeout(callback, 380);
    }

    function doAction() {
      if (state.busy) return;
      const sc = SCENES[state.scene];
      if (state.scene === 0) {
        flash(() => goScene(1));
        state.busy = true;
        setTimeout(() => { state.busy = false; }, 900);
        return;
      }
      if (state.scene === 1) {
        state.busy = true;
        state.doorOpen = true;
        applySceneVisual();
        flash(() => {
          setTimeout(() => goScene(2), 520);
        });
        return;
      }
      if (state.scene === 2) {
        flash(() => goScene(3));
        state.busy = true;
        setTimeout(() => { state.busy = false; }, 900);
        return;
      }
      if (state.scene === 3 && !state.planted) {
        state.busy = true;
        state.planted = true;
        cine.classList.add('is-planted');
        applySceneVisual();
        setTimeout(() => {
          state.busy = false;
          state.line = 0;
          renderBottom();
        }, 680);
        return;
      }
      if (typeof opts.onStart === 'function') opts.onStart();
    }

    function cleanup() {
      stopTyping();
      stopCanvas();
      window.removeEventListener('bloom-lang-change', onLang);
      window.removeEventListener('resize', onResize);
      host.removeEventListener('click', onCineClick);
    }
    let stopCanvas = function () {};

    function onLang() {
      // 保留进度重绘
      host._cineState = { scene: state.scene, line: state.line, planted: state.planted };
      cleanup();
      mount(host, opts);
    }

    function onResize() { /* canvas 自身处理 resize */ }

    function onCineClick(event) {
      if (event.target.closest('[data-cine-lang]')) {
        window.BloomI18n.toggle();
        return;
      }
      if (event.target.closest('[data-cine-skip]')) {
        cleanup();
        if (typeof opts.onSkip === 'function') opts.onSkip();
        return;
      }
      if (event.target.closest('[data-cine-action]') || event.target.closest('[data-cine-letter-action]')) {
        event.stopPropagation();
        if (event.target.closest('[data-cine-letter-action]') && state.letterTimer) {
          revealAllLetter();
          return;
        }
        doAction();
        return;
      }
      // 点击画面推进对白 / 展开信笺
      if (state.scene === 2 && !state.letterTimer && state.letterReveal === 0) {
        // 信笺动画可能已结束；如果按钮已显示，不要误触
      }
      if (state.scene === 2) {
        if (state.letterTimer) revealAllLetter();
        return;
      }
      advanceDialogue();
    }

    host.addEventListener('click', onCineClick);
    window.addEventListener('bloom-lang-change', onLang);
    window.addEventListener('resize', onResize);
    stopCanvas = startCanvas(cine, () => state);
    host._cineCleanup = cleanup;
    host._cineState = { scene: state.scene, line: state.line, planted: state.planted };

    applySceneVisual();
    if (state.scene === 2) {
      renderBottom();
    } else if (state.scene === 3 && state.planted) {
      // 语言切换后保持已种下状态
      state.line = 0;
      renderBottom();
    } else {
      renderBottom();
    }
  }

  window.BloomCinematic = { mount };
})();
