/* VFX page: arena player, principles, budgets chart, library, roster, cursor sparks. No framework. */
(() => {
  const FPS = 30, PRE = 0.3, TAIL = 0.35;
  const DRAW_BUDGET = 16, PART_BUDGET = 160;
  // audit numbers: GamoxVfxStudio.AuditPrefab in the Unity editor (emitters, cap sum, peak live caps, materials, peak draws)
  const FX = [
    { t: 'Tidal Lance', tags: 'Water · Projectile + impact', cat: 'attack', cr: 'water', life: 2.0, hit: .70, em: 21, cap: 123, peak: 99, mats: 8, draws: 14,
      intent: 'A water spear gathers, flies and bursts into a splash crown with spray and a wet mark.', pr: 'Projectile anatomy: charge, travel, impact, residue.' },
    { t: 'Holy Judgement', tags: 'Light · Sky strike · Ultimate', cat: 'ult', cr: 'light', life: 2.3, hit: .68, em: 21, cap: 128, peak: 125, mats: 10, draws: 19,
      intent: 'Runes lock on from the sky, then one massive beam slams down and scorches the ground.', pr: 'Anticipation sells the ultimate before it lands.' },
    { t: 'Venom Cloud', tags: 'Poison · Area over time', cat: 'attack', cr: 'poison', life: 3.6, hit: .75, em: 17, cap: 145, peak: 110, mats: 6, draws: 12,
      intent: 'A toxic cloud fills the target zone, ticks pulse, then it erodes away slowly.', pr: 'The cloud fills the gameplay footprint, no more, no less.' },
    { t: 'Gale Slash', tags: 'Wind · Blade + double cut', cat: 'attack', cr: 'wind', life: 1.8, hit: .60, em: 19, cap: 103, peak: 85, mats: 8, draws: 13,
      intent: 'Air is invisible, so it is shown by its shapes and what it carries: crescents, leaves, dust.', pr: 'Sharp and fast while the energy is high, soft as it dies.' },
    { t: 'Sprint Dash', tags: 'Melee rush · Guard break', cat: 'attack', cr: 'fire', life: 2.0, hit: .54, em: 23, cap: 102, peak: 81, mats: 7, draws: 20,
      intent: 'Crouch, rush with speed trails, crash through the raised guard with hit stop.', pr: 'The world reacts: hit stop, shake, guard shatter.' },
    { t: 'Crystal Ice Barrier', tags: 'Ice · Defence / block', cat: 'support', cr: 'ice', life: 2.4, hit: 1.0, em: 19, cap: 72, peak: 65, mats: 7, draws: 17,
      intent: 'An ice wall grows, takes the hit, cracks and melts away through the shader.', pr: 'Matter is lit, not glowing: ice stays ice.' },
    { t: 'Thunder Chain', tags: 'Lightning · Bolt + stun', cat: 'attack', cr: 'storm', life: 2.6, hit: .42, em: 31, cap: 130, peak: 46, mats: 6, draws: 12,
      intent: 'The bolt lands in a few frames, chains bind the target, the stun lingers.', pr: 'Fast arrival, short hold, uneven dissipation.' },
    { t: 'Meteor Fall', tags: 'Cosmic · Summon + AoE', cat: 'ult', cr: 'cosmic', life: 2.4, hit: .73, em: 20, cap: 132, peak: 114, mats: 7, draws: 15,
      intent: 'A rift opens, a burning rock falls, crater, shockwave and debris.', pr: 'Weight comes from size and contrast, not duration.' },
    { t: 'Healing Bloom', tags: 'Nature · Self heal', cat: 'support', cr: 'nature', life: 2.4, hit: .40, em: 19, cap: 78, peak: 62, mats: 6, draws: 15,
      intent: 'A flower blooms under the caster, petals and light rise, heal numbers pop.', pr: 'Support reads soft and upward, never like damage.' },
    { t: 'Battle Start', tags: 'UI · Screen transition', cat: 'ui', cr: null, life: 2.25, hit: .45, em: 15, cap: 96, peak: 91, mats: 4, draws: 11,
      intent: 'Painted clouds sweep in, then dissolve out slowly through noise.', pr: 'Shader in, shader out: no flat alpha fades.' },
    { t: 'Portal Summon', tags: 'Arcane · Summon / arrival', cat: 'ui', cr: 'arcane', life: 2.3, hit: .90, em: 12, cap: 76, peak: 76, mats: 6, draws: 12,
      intent: 'A portal tears open, a pillar of light, and the creature steps out.', pr: 'One primary shape carries the event.' },
    { t: 'Power Up', tags: 'Buff · Attack up', cat: 'support', cr: 'brawl', life: 2.6, hit: .40, em: 17, cap: 99, peak: 93, mats: 6, draws: 13,
      intent: 'An aura bursts, chevrons rise above the head, a stat badge confirms it.', pr: 'Never hide the creature: the face stays clear.' },
    { t: 'Black Hole', tags: 'Void · Pull + collapse · Ultimate', cat: 'ult', cr: 'umbra', life: 2.8, hit: 1.8, em: 20, cap: 134, peak: 84, mats: 7, draws: 10,
      intent: 'Three pulls drag the target in, then the hole collapses and booms.', pr: 'Readable in one frame, even at phone size.' },
    { t: 'Loot Drop', tags: 'Reward · Chest + pickups', cat: 'ui', cr: 'hoard', life: 2.8, hit: .90, em: 18, cap: 112, peak: 72, mats: 6, draws: 11,
      intent: 'A chest lands, opens with god rays, coins bounce out and fly to the player.', pr: 'Rewards feel generous: bounce, sparkle, collect.' },
    { t: 'Level Up', tags: 'Progression · Celebration', cat: 'ui', cr: 'cheer', life: 2.7, hit: .85, em: 15, cap: 100, peak: 97, mats: 7, draws: 13,
      intent: 'A laurel sigil, halo rings, a winged star and confetti.', pr: 'Celebration without washing out the character.' },
    { t: 'Card Reveal', tags: 'UI · New creature unlock', cat: 'ui', cr: 'crest', life: 3.3, hit: 1.03, em: 22, cap: 120, peak: 63, mats: 4, draws: 10,
      intent: 'Rarity build-up, a card flip, a shine sweep, then it flies to the slot as the creature.', pr: 'Anticipation, payoff, then hand it to the game.' },
    { t: 'Barrier Break', tags: 'Sonic · Shield break + defense down', cat: 'attack', cr: 'echo', life: 2.8, hit: 1.4, em: 26, cap: 82, peak: 51, mats: 6, draws: 9,
      intent: 'Three sonic blasts: crack, crack wider, SHATTER, then a defense-down icon.', pr: 'Escalating beats: the damage accumulates visibly.' },
    { t: 'Cyclone', tags: 'Wind · Control zone + knockback', cat: 'attack', cr: 'zeph', life: 2.8, hit: 1.55, em: 19, cap: 84, peak: 74, mats: 6, draws: 13,
      intent: 'A funnel grows around the target, spins leaves and rocks, then blows out.', pr: 'A process with a payoff: hold, then release.' },
    { t: 'Evolution', tags: 'Meta · Creature evolution', cat: 'ui', cr: 'scallo', life: 2.8, hit: 1.3, em: 15, cap: 99, peak: 93, mats: 5, draws: 12,
      intent: 'Light gathers, a cocoon hides the swap, it bursts and the bigger form stands.', pr: 'The cocoon hides the swap: never show the seam.' },
    { t: 'Volcano Eruption', tags: 'Fire / earth · Barrage + finisher · Ultimate', cat: 'ult', cr: 'magmoll', life: 2.8, hit: 1.3, em: 25, cap: 107, peak: 93, mats: 6, draws: 16,
      intent: 'The shell erupts, two bombs land, then a big finisher and a cooling crack.', pr: 'Small, small, BIG: rhythm builds the payoff.' },
  ];
  FX.forEach((f, i) => {
    f.n = String(i + 1).padStart(2, '0');
    f.dur = Math.ceil((PRE + Math.max(1.2, f.life) + TAIL) * FPS) / FPS;
    f.hitT = PRE + f.hit;
    f.clip = `clips/${f.n}.mp4`;
    f.poster = `posters/${f.n}.webp`;
    f.icon = f.cr ? `creatures/${f.cr}.webp` : f.poster;
  });
  window.VFX_DATA = FX;

  const $ = s => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* ---------- arena ---------- */
  const video = $('#arenaVideo'), screen = $('#screen'), flash = $('#screenFlash');
  const btnPlay = $('#btnPlay'), speedBadge = $('#speedBadge');
  let cur = 0, rate = 1, lastT = 0;
  const bar = $('#abilityBar');
  FX.forEach((f, i) => {
    const b = el('button', 'ab', `<span class="ab-n">${f.n}</span><img src="${f.icon}" alt="" loading="lazy">`);
    b.title = f.t; b.setAttribute('aria-label', f.t);
    b.addEventListener('click', e => { select(i, true); burstAt(e.clientX, e.clientY); });
    bar.appendChild(b);
  });

  function setText(id, v) { $(id).textContent = v; }
  function select(i, play) {
    cur = (i + FX.length) % FX.length;
    const f = FX[cur];
    [...bar.children].forEach((b, k) => b.classList.toggle('active', k === cur));
    video.src = f.clip; video.poster = f.poster; video.loop = true; video.playbackRate = rate;
    lastT = 0;
    setText('#hudTitle', f.t.toUpperCase()); setText('#hudNum', `${f.n} / ${String(FX.length).padStart(2, '0')}`);
    setText('#bdTags', f.tags); setText('#bdTitle', f.t); setText('#bdIntent', f.intent); setText('#bdPrinciple', f.pr);
    setText('#pfDraws', f.draws); setText('#pfParts', f.peak);
    setText('#pfEmit', f.em); setText('#pfMats', f.mats); setText('#pfLife', f.life.toFixed(1) + ' s'); setText('#pfHit', f.hit.toFixed(2) + ' s');
    const md = $('#mtDraws'), mp = $('#mtParts');
    md.style.width = Math.min(100, f.draws / DRAW_BUDGET * 80) + '%'; md.classList.toggle('over', f.draws > DRAW_BUDGET);
    mp.style.width = Math.min(100, f.peak / PART_BUDGET * 75) + '%'; mp.classList.toggle('over', f.peak > PART_BUDGET);
    const h = f.hitT / f.dur * 100;
    $('#tlAnt').style.width = h + '%';
    $('#tlDis').style.left = h + '%'; $('#tlDis').style.width = (100 - h) + '%';
    $('#tlHit').style.left = `calc(${h}% - 1px)`;
    if (play) { const p = video.play(); if (p) p.catch(() => {}); }
    updatePlayBtn();
  }
  const IC_PLAY = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>';
  const IC_PAUSE = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" rx="1" fill="currentColor"/><rect x="9.5" y="2.5" width="3" height="11" rx="1" fill="currentColor"/></svg>';
  function updatePlayBtn() { btnPlay.innerHTML = video.paused ? IC_PLAY : IC_PAUSE; }
  function impact() {
    flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on');
    setTimeout(() => flash.classList.remove('on'), 60);
    screen.classList.remove('shake'); void screen.offsetWidth; screen.classList.add('shake');
  }
  function tick() {
    const f = FX[cur];
    if (video.duration) {
      const t = video.currentTime;
      $('#tlHead').style.left = (t / video.duration * 100) + '%';
      if (!video.paused && lastT < f.hitT && t >= f.hitT) impact();
      lastT = t;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  video.addEventListener('play', updatePlayBtn); video.addEventListener('pause', updatePlayBtn);
  btnPlay.addEventListener('click', () => { video.paused ? video.play() : video.pause(); });
  $('#btnPrev').addEventListener('click', () => select(cur - 1, true));
  $('#btnNext').addEventListener('click', () => select(cur + 1, true));
  const step = d => { video.pause(); video.currentTime = Math.max(0, Math.min(video.duration || 0, video.currentTime + d / FPS)); };
  $('#btnBack').addEventListener('click', () => step(-1));
  $('#btnFwd').addEventListener('click', () => step(1));
  document.querySelectorAll('.spd').forEach(b => b.addEventListener('click', () => {
    rate = parseFloat(b.dataset.rate); video.playbackRate = rate;
    document.querySelectorAll('.spd').forEach(x => x.classList.toggle('active', x === b));
    speedBadge.textContent = b.textContent; speedBadge.classList.toggle('on', rate < 1);
  }));
  $('#timeline').addEventListener('click', e => {
    const r = e.currentTarget.getBoundingClientRect();
    if (video.duration) { video.currentTime = (e.clientX - r.left) / r.width * video.duration; lastT = video.currentTime; }
  });
  document.addEventListener('keydown', e => {
    if (!inView($('#arena'))) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); e.shiftKey ? step(1) : select(cur + 1, true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); e.shiftKey ? step(-1) : select(cur - 1, true); }
    else if (e.key === ' ') { e.preventDefault(); video.paused ? video.play() : video.pause(); }
  });
  function inView(node) { const r = node.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; }
  select(0, false);
  // start the arena when it scrolls into view
  new IntersectionObserver((es, ob) => { es.forEach(e => { if (e.isIntersecting) { video.play().catch(() => {}); ob.disconnect(); } }); }, { threshold: .4 }).observe(screen);
  function goArena(i) { select(i, true); $('#arena').scrollIntoView({ behavior: 'smooth' }); }

  /* ---------- principles ---------- */
  const PR = [
    { t: 'Read in one frame', p: 'One primary shape at phone size. Detail supports it, never replaces it.', fx: 12 },
    { t: 'Anticipation → impact → dissipation', p: 'Fast arrival, a short hold, an uneven fade. Timing with contrast.', fx: 1 },
    { t: 'Show the footprint', p: 'The visual fills the gameplay area, so players know if they were hit.', fx: 2 },
    { t: 'The world reacts', p: 'Hit stop, shake, flinch, ground marks, light on the target.', fx: 7 },
    { t: 'Shader in, shader out', p: 'Elements reveal and erode through dissolve masks. Never a flat alpha fade.', fx: 9 },
    { t: 'Each material behaves', p: 'Energy glows. Matter is lit: ice stays ice, dust falls, leaves drift.', fx: 5 },
  ];
  const pg = $('#principlesGrid');
  PR.forEach((p, k) => {
    const f = FX[p.fx];
    const c = el('article', 'pr reveal', `<img src="${f.poster}" alt="" loading="lazy"><video muted loop playsinline preload="none" src="${f.clip}"></video>
      <div class="pr-body"><span class="pr-num">0${k + 1}</span><h3>${p.t}</h3><p>${p.p}</p><span class="pr-fx">▶ ${f.t}</span></div>`);
    const v = c.querySelector('video'), img = c.querySelector('img');
    v.style.opacity = 0;
    const on = () => { v.currentTime = Math.max(0, f.hitT - .5); v.play().then(() => { v.style.opacity = 1; img.style.opacity = 0; }).catch(() => {}); };
    const off = () => { v.pause(); v.style.opacity = 0; img.style.opacity = 1; };
    c.addEventListener('mouseenter', on); c.addEventListener('mouseleave', off);
    c.addEventListener('click', () => goArena(p.fx));
    pg.appendChild(c);
  });

  /* ---------- draw-call chart ---------- */
  const bars = $('#drawBars'), maxD = 22;
  bars.style.setProperty('--n', FX.length);
  const budget = el('div', 'budget', `<span>budget ${DRAW_BUDGET}</span>`); budget.style.bottom = `calc(21px + (100% - 41px) * ${DRAW_BUDGET / maxD})`;
  bars.appendChild(budget);
  FX.forEach((f, i) => {
    const b = el('div', 'bar' + (f.draws > DRAW_BUDGET ? ' over' : ''), `<b>${f.draws}</b><i data-h="${f.draws / maxD}"></i><small>${f.n}</small>`);
    b.title = `${f.t}: ${f.draws} draw calls`;
    b.addEventListener('click', () => goArena(i));
    bars.appendChild(b);
  });
  new IntersectionObserver((es, ob) => { es.forEach(e => { if (e.isIntersecting) { bars.querySelectorAll('i').forEach(i => i.style.height = `calc((100% - 41px) * ${i.dataset.h})`); ob.disconnect(); } }); }, { threshold: .3 }).observe(bars);

  /* ---------- library cards ---------- */
  const cards = $('#cards');
  FX.forEach((f, i) => {
    const c = el('article', 'card reveal', `<div class="thumb"><img src="${f.poster}" alt="${f.t}" loading="lazy"><video muted loop playsinline preload="none"></video><span class="num">${f.n}</span></div>
      <div class="meta"><h3>${f.t}</h3><p>${f.tags}</p></div>`);
    c.dataset.cat = f.cat;
    const v = c.querySelector('video');
    c.addEventListener('mouseenter', () => { if (!v.src) v.src = f.clip; v.play().then(() => v.classList.add('ready')).catch(() => {}); });
    c.addEventListener('mouseleave', () => { v.pause(); v.classList.remove('ready'); });
    c.addEventListener('click', () => goArena(i));
    cards.appendChild(c);
  });
  document.querySelectorAll('.flt').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.flt').forEach(x => x.classList.toggle('active', x === b));
    const f = b.dataset.f;
    cards.querySelectorAll('.card').forEach(c => c.classList.toggle('hide', f !== 'all' && c.dataset.cat !== f));
  }));

  /* ---------- roster ---------- */
  const roster = $('#roster');
  FX.forEach((f, i) => {
    if (!f.cr || f.cr === 'fire') return;
    const c = el('div', 'cr reveal', `<div class="pose"><img class="idle" src="creatures/${f.cr}.webp" alt="" loading="lazy"><img class="cast" src="creatures/${f.cr}_cast.webp" alt="" loading="lazy" onerror="this.remove()"></div><span>${f.t}</span>`);
    c.title = 'Hover: cast pose · Click: play the power';
    c.addEventListener('click', () => goArena(i));
    roster.appendChild(c);
  });

  /* ---------- reveal on scroll ---------- */
  const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(n => ro.observe(n));

  /* ---------- cursor sparks (canvas, additive, tiny budget) ---------- */
  const cv = $('#sparks'), ctx = cv.getContext('2d');
  const P = [], MAX = 90; let W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1);
  const resize = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  resize(); addEventListener('resize', resize);
  const COLS = ['111,227,255', '198,179,255', '255,107,74', '244,196,138'];
  function spawn(x, y, n, spd) {
    for (let k = 0; k < n && P.length < MAX; k++) {
      const a = Math.random() * Math.PI * 2, s = spd * (.3 + Math.random());
      P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - spd * .2, life: 0, max: .45 + Math.random() * .4, r: 1.2 + Math.random() * 2.2, c: COLS[(Math.random() * COLS.length) | 0] });
    }
  }
  let mx = -1, my = -1;
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (mx >= 0) spawn(e.clientX, e.clientY, Math.min(3, Math.hypot(e.clientX - mx, e.clientY - my) / 14) | 0, 40); mx = e.clientX; my = e.clientY; }, { passive: true });
  function burstAt(x, y) { spawn(x, y, 26, 260); }
  addEventListener('click', e => { if (e.target.closest('.btn,.flt,.spd,.ctl')) burstAt(e.clientX, e.clientY); });
  let last = performance.now();
  (function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (let k = P.length - 1; k >= 0; k--) {
      const p = P[k]; p.life += dt;
      if (p.life >= p.max) { P.splice(k, 1); continue; }
      p.vx *= .92; p.vy = p.vy * .92 + 30 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const u = p.life / p.max, a = u < .15 ? u / .15 : 1 - (u - .15) / .85;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.25, `rgba(${p.c},${a * .8})`); g.addColorStop(1, `rgba(${p.c},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(loop);
  })(last);
})();
