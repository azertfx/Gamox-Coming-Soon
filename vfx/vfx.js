/* VFX page: arena player, six-principle lenses, process case study, cursor sparks. No framework. */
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

  /* ---------- six principles: lens viewer ---------- */
  const PR = [
    { t: 'Gameplay', rule: 'Effects exist to tell the player something. Beauty comes second.', how: ['Visual footprint = hitbox', 'The wind-up reads before the hit', 'Damage, heal, control: one signature each'], fx: 2, mode: 'svg', base: 'lens/gameplay.webp', tag: 'Footprint' },
    { t: 'Shape', rule: 'One readable silhouette, built from big, medium and small shapes.', how: ['Primary shape reads in one frame', 'Secondary shapes support, never compete', 'Every end tapers; no twins, no even spacing'], fx: 0, mode: 'wipe', base: 'lens/shape.webp', lens: 'lens/shape_sil.webp', tag: 'Silhouette · primary + secondary' },
    { t: 'Value', rule: 'The world sits in the mid values. The effect owns the extremes.', how: ['Brightest and darkest values only on the power', 'Dark core + bright rim hold on a bright sky', 'Checked in greyscale before colour'], fx: 12, mode: 'wipe', base: 'lens/value.webp', lens: 'lens/value_post.webp', tag: 'Greyscale read' },
    { t: 'Colour', rule: 'Hot core, saturated body, darker edge. Colour says what it is.', how: ['Saturation spent on the power, not the world', 'One accent hue: cosmic purple against fire', 'Alpha body, no bloom crutch on bright skies'], fx: 7, mode: 'wipe', base: 'lens/colour.webp', lens: 'lens/colour_cut.webp', tag: 'Colour on the power only' },
    { t: 'Timing', rule: 'Fast in, short hold, slow and uneven out.', how: ['Anticipation tells the player it is coming', 'The peak snaps, then holds a few frames', 'Energy leaves first, residue lingers'], fx: 19, mode: 'chart', tag: 'Energy over time' },
    { t: 'Composition', rule: 'Lead the eye. Never bury the characters.', how: ['Eye path: caster → sky → target', 'Focus off-centre, on the target side', 'Faces stay clear of the brightest layer'], fx: 1, mode: 'svg', base: 'lens/composition.webp', tag: 'Eye path' },
  ];
  const stage = $('#lensStage'), lBase = $('#lensBase'), lLayer = $('#lensLayer'), lImg = $('#lensImg'), lSvg = $('#lensSvg'), lChart = $('#lensChart');
  const lRange = $('#lensRange'), lHandle = $('#lensHandle'), tabs = $('#lensTabs');
  let LD = null, prCur = 0, prAuto = true, prTimer = 0, wipeAnim = 0;
  fetch('lens/lens.json').then(r => r.json()).then(d => { LD = d; showPr(prCur); }).catch(() => {});
  PR.forEach((p, k) => {
    const li = el('li', '', `<button role="tab"><span class="lt-n">0${k + 1}</span><b>${p.t}</b><i></i></button>`);
    li.querySelector('button').addEventListener('click', () => { prAuto = false; showPr(k); });
    tabs.appendChild(li);
  });
  function setWipe(v) { lLayer.style.clipPath = `inset(0 0 0 ${v}%)`; lHandle.style.left = v + '%'; lRange.value = v; }
  lRange.addEventListener('input', () => { prAuto = false; cancelAnimationFrame(wipeAnim); setWipe(+lRange.value); });
  const svgNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, txt) { const e = document.createElementNS(svgNS, tag); for (const a in attrs) e.setAttribute(a, attrs[a]); if (txt) e.textContent = txt; lSvg.appendChild(e); return e; }
  function label(x, y, txt, anchor) { svgEl('text', { x, y, class: 'sv-lab', 'text-anchor': anchor || 'middle' }, txt); }
  function drawSvg(k) {
    lSvg.innerHTML = '<defs><marker id="arw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#fff"/></marker></defs>';
    if (k === 0 && LD) {
      const [x0, y0, x1, y1] = LD.gameplay.bbox, W = 960, H = 540;
      const cx = (x0 + x1) / 2 * W, rx = (x1 - x0) / 2 * W, gy = y1 * H - 12;
      svgEl('ellipse', { cx, cy: gy, rx, ry: 34, class: 'sv-zone' });
      svgEl('rect', { x: x0 * W, y: y0 * H, width: (x1 - x0) * W, height: (y1 - y0) * H, rx: 14, class: 'sv-box' });
      label(cx, y0 * H - 14, 'Visual = hit area');
      svgEl('path', { d: `M210,${gy - 90} Q ${(210 + x0 * W) / 2},${gy - 210} ${x0 * W - 18},${gy - 110}`, class: 'sv-path', 'marker-end': 'url(#arw)' });
      label((210 + x0 * W) / 2, gy - 178, 'Cast reads first');
    }
    if (k === 5 && LD) {
      const [fx, fy] = LD.composition.focal, X = fx * 960, Y = fy * 540;
      [320, 640].forEach(x => svgEl('line', { x1: x, y1: 0, x2: x, y2: 540, class: 'sv-grid' }));
      [180, 360].forEach(y => svgEl('line', { x1: 0, y1: y, x2: 960, y2: y, class: 'sv-grid' }));
      svgEl('path', { d: `M175,300 Q 360,40 ${X - 20},48`, class: 'sv-path', 'marker-end': 'url(#arw)' });
      svgEl('path', { d: `M${X},70 L ${X},${Y - 70}`, class: 'sv-path', 'marker-end': 'url(#arw)' });
      svgEl('circle', { cx: X, cy: Y, r: 62, class: 'sv-focus' });
      svgEl('circle', { cx: 160, cy: 330, r: 70, class: 'sv-safe' });
      label(160, 430, '1 · Caster stays clear'); label(X - 120, 36, '2 · Sky beat', 'end'); label(X, Y + 98, '3 · Impact focus');
    }
  }
  let tcAnim = 0;
  function drawChart() {
    // an idealised energy curve, not data: ease in, snap to the peak, short hold, long uneven ease out
    const D = 'M60,432 C170,432 250,424 300,388 C328,368 338,150 362,122 C378,104 404,106 428,124 C470,156 520,330 600,384 C690,430 800,432 900,434';
    lChart.innerHTML = `<svg viewBox="0 0 960 540" class="tc-svg" aria-label="Energy over time: anticipation, impact, dissipation">
      <defs><linearGradient id="tcg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff6b4a" stop-opacity=".45"/><stop offset="1" stop-color="#ff6b4a" stop-opacity="0"/></linearGradient></defs>
      <rect x="300" y="70" width="128" height="372" class="tc-hit"/>
      <line x1="60" y1="442" x2="908" y2="442" class="tc-axis"/>
      <path d="M60,432 L362,122 L900,434" class="tc-lin"/>
      <text x="700" y="250" class="tc-note">Linear reads weak</text>
      <path d="${D} L900,442 L60,442 Z" fill="url(#tcg)"/>
      <path d="${D}" class="tc-line" id="tcPath"/>
      <line id="tcHead" x1="60" x2="60" y1="70" y2="442" class="tc-head"/>
      <circle id="tcDot" r="9" class="tc-dot"/>
      <text x="180" y="482" class="tc-ph">Anticipation</text><text x="180" y="506" class="tc-ez">ease in</text>
      <text x="364" y="482" class="tc-ph hot">Impact</text><text x="364" y="506" class="tc-ez">snap + hold</text>
      <text x="664" y="482" class="tc-ph">Dissipation</text><text x="664" y="506" class="tc-ez">long, uneven ease out</text>
      <text x="908" y="462" class="tc-ax" text-anchor="end">time →</text>
    </svg>`;
    const path = lChart.querySelector('#tcPath'), dot = lChart.querySelector('#tcDot'), head = lChart.querySelector('#tcHead');
    const L = path.getTotalLength(), lut = [];
    for (let s = 0; s <= 400; s++) { const p = path.getPointAtLength(L * s / 400); lut.push([p.x, p.y]); }
    const yAt = x => { let k = 1; while (k < lut.length - 1 && lut[k][0] < x) k++; const [x0, y0] = lut[k - 1], [x1, y1] = lut[k]; return y0 + (y1 - y0) * ((x - x0) / ((x1 - x0) || 1)); };
    cancelAnimationFrame(tcAnim); const t0 = performance.now();
    const go = now => {
      if (stage.dataset.mode !== 'chart') return;
      const u = ((now - t0) / 3200) % 1, x = 60 + 840 * u, y = yAt(x);
      dot.setAttribute('cx', x); dot.setAttribute('cy', y); head.setAttribute('x1', x); head.setAttribute('x2', x);
      tcAnim = requestAnimationFrame(go);
    };
    tcAnim = requestAnimationFrame(go);
  }
  function showPr(k) {
    prCur = k; const p = PR[k], f = FX[p.fx];
    tabs.querySelectorAll('li').forEach((li, j) => { li.classList.toggle('active', j === k); li.querySelector('button').setAttribute('aria-selected', j === k); });
    stage.dataset.mode = p.mode;
    $('#lensRule').textContent = p.rule;
    $('#lensHow').innerHTML = p.how.map(h => `<li>${h}</li>`).join('');
    $('#lensFx span').textContent = `${f.t} in the arena`;
    $('#lensTagR').textContent = p.tag;
    const sw = $('#lensSwatches');
    if (k === 3 && LD) {
      const fire = LD.colour.filter(c => c.role !== 'accent'), acc = LD.colour.filter(c => c.role === 'accent');
      sw.innerHTML = '<span class="sw-cap">Sampled from the effect · core → edge + accent</span><div class="sw-row">' + fire.map(c => `<i style="background:${c.hex}" title="${c.hex}"></i>`).join('') + '<b class="sw-gap"></b>' + acc.map(c => `<i style="background:${c.hex}" title="${c.hex} · accent"></i>`).join('') + '</div>';
    } else sw.innerHTML = `<span class="sw-cap">Example</span><b class="sw-fx">${f.n} · ${f.t}</b>`;
    if (p.mode === 'chart') { drawChart(); lSvg.innerHTML = ''; }
    else {
      lBase.src = p.base;
      if (p.mode === 'wipe') {
        lImg.src = p.lens; lSvg.innerHTML = ''; cancelAnimationFrame(wipeAnim);
        const t0 = performance.now(); setWipe(100);
        const go = now => { const a = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - a, 3); setWipe(100 - 50 * e); if (a < 1) wipeAnim = requestAnimationFrame(go); };
        setTimeout(() => { wipeAnim = requestAnimationFrame(go); }, 350);
      } else drawSvg(k);
    }
    clearTimeout(prTimer);
    if (prAuto) prTimer = setTimeout(() => { if (prAuto && inViewLoose(stage)) showPr((prCur + 1) % PR.length); else if (prAuto) showPr(prCur); }, 8000);
  }
  function inViewLoose(n) { const r = n.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
  $('#lensFx').addEventListener('click', () => goArena(PR[prCur].fx));
  stage.addEventListener('pointerdown', () => { prAuto = false; clearTimeout(prTimer); });
  showPr(0);

  /* ---------- process: Volcano Eruption case study ---------- */
  const RAMP = ['#fff3c4', '#ffc24a', '#ff7a22', '#a8261c', '#3b3636'];
  const GANTT = [['Crater glow', [[0.03, 0.5]]], ['Lava column', [[0.3, 0.8]]], ['Eruption smoke', [[0.32, 1.22]]], ['Bombs up', [[0.36, 0.86]]],
    ['Bomb falls', [[0.63, 0.85], [0.83, 1.05], [1.08, 1.3]]], ['Blasts + flash', [[0.85, 1.27], [1.05, 1.47], [1.3, 1.9]]], ['Ground cracks', [[0.85, 2.8]]], ['Finisher smoke', [[1.35, 2.8]]]];
  const gantt = () => '<div class="gantt">' + GANTT.map(([n, segs]) => `<div class="g-row"><span>${n}</span><div class="g-track">${segs.map(([a, b], k) => `<i class="${n.startsWith('Blasts') && k === 2 ? 'big' : ''}" style="left:${a / 2.8 * 100}%;width:${(b - a) / 2.8 * 100}%"></i>`).join('')}</div></div>`).join('')
    + `<div class="g-row g-axis"><span></span><div class="g-track">${[0.85, 1.05, 1.3].map(h => `<em style="left:${h / 2.8 * 100}%">${h}s</em>`).join('')}</div></div></div>`;
  const ba = (k, cap) => `<figure class="ba"><div class="ba-box"><img src="process/after_${k}.webp" alt="After"><div class="ba-before"><img src="process/before_${k}.webp" alt="Before"></div><input type="range" min="0" max="100" value="50" aria-label="Before and after"><span class="ba-h"></span><em class="ba-l">Before</em><em class="ba-r">After</em></div><figcaption>${cap}</figcaption></figure>`;
  const STEPS = [
    { t: 'Brief', lead: 'What does the player need to know?', list: ['Ultimate · fire / earth · 3 hits, the last one biggest', 'Footprint: the target + a splash around it', 'Phone camera, side view, read at a glance', 'Budget: ≤ 16 draw calls, ≤ 160 particles'], with: ['Game designer', 'Art director'],
      art: () => `<div class="brief"><div class="bf-top"><span>ABILITY BRIEF</span><b>VFX-20</b></div><h4>Volcano Eruption</h4><dl><dt>Type</dt><dd>Ultimate · barrage + finisher</dd><dt>Element</dt><dd>Fire / earth</dd><dt>Hits</dt><dd>3 · small, small, BIG</dd><dt>Footprint</dt><dd>Single target + splash</dd><dt>Status</dt><dd>Burn, 1 s</dd><dt>Camera</dt><dd>Side view · mobile</dd><dt>Budget</dt><dd>16 draws · 160 particles</dd></dl><p class="bf-q">Intent: the shell is the volcano. The finisher should feel like the ground gives way.</p></div>` },
    { t: 'Story & sketch', lead: 'Write it as a story, then thumbnail it in pencil. Effect only.', list: ['1 Anticipation: the crater glows', '2 Launch: lava column, three bombs arc out', '3 Hits: small, small', '4 Finisher: BIG blast, shock ring, cooling crack'], with: ['Animator', 'Game designer'],
      art: () => `<figure class="sketch"><img src="process/storyboard.webp" alt="Pencil storyboard of the eruption in four panels"><span class="sk sk1">1 · Anticipation</span><span class="sk sk2">2 · Launch</span><span class="sk sk3">3 · Hits</span><span class="sk sk4">4 · Finisher</span></figure>` },
    { t: 'Plan the six', lead: 'Every principle gets a decision before any particle exists.', list: ['Timings in frames, not feelings', 'One ramp for the whole effect', 'Value budget: white only at impacts'], with: ['Art director', 'Lead VFX'],
      art: () => `<div class="plan">${[['Gameplay', '3 hits; the finisher owns the frame'], ['Shape', 'Vertical column · round blasts · flat crack'], ['Value', 'White-yellow only at the three impacts'], ['Colour', `<span class="ramp">${RAMP.map(c => `<i style="background:${c}"></i>`).join('')}</span>`], ['Timing', '@60 fps: 51 · 63 · 78 · hit stop 6 f'], ['Composition', 'Crab → sky → target; crab never covered']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>` },
    { t: 'Shapes & textures', lead: 'Design the shapes, then paint them into flipbooks.', list: ['Explosion silhouettes: small, medium, big', '2×2 painted atlases, 1024 px', 'Dissolve masks: grow from the ground, erode to smoke'], with: ['Concept artist', 'Technical artist'],
      art: () => `<div class="shapes"><img class="sh-main" src="process/shapes.webp" alt="Pencil shape and colour exploration"><div class="sh-atl"><figure><img src="process/atlas_erupt.webp" alt=""><figcaption>T_FB_Erupt</figcaption></figure><figure><img src="process/atlas_erupt2.webp" alt=""><figcaption>T_FB_Erupt2</figcaption></figure></div></div>` },
    { t: 'Build in layers', lead: 'Blockout the primary shape and timing first, then layer.', list: ['25 emitters, all generated by a C# builder', 'World reacts: hit stop 0.1 s, shake, burn status', 'Every layer enters and leaves through the shader'], with: ['Technical artist', 'Animator', 'Gameplay programmer'],
      art: () => `<div class="build"><p class="art-cap">Layer timing (s) · markers = hits</p>${gantt()}</div>` },
    { t: 'Review & iterate', lead: 'Capture in slow motion from the game camera. Fix the biggest gap.', list: ['Stills + motion around every hit', 'Column too thin, off the crater → wider, centred in the hole', 'Smoke drifted off as a dark blob → kept low and slow'], with: ['Art director', 'VFX team'],
      art: () => `<div class="iter">${ba(1, 'Lava column · 0.5 s')}${ba(2, 'Crater smoke · 0.8 s')}</div>` },
    { t: 'Optimise & ship', lead: 'Keep the look, cut the cost. Then hand it to the game.', list: ['6 materials from 2 painted atlases', 'Peak 16 draw calls: on budget, flagged if it grows', 'Pooled prefab, triggered by the ability event'], with: ['Gameplay programmer', 'QA'],
      art: () => `<div class="ship"><video src="clips/20.mp4" poster="posters/20.webp" autoplay muted loop playsinline></video><div class="ship-cells"><div><b>16</b><span>peak draws</span></div><div><b>93</b><span>peak particles</span></div><div><b>6</b><span>materials</span></div><div><b>25</b><span>emitters</span></div></div><p class="perf-note">Unity editor audit, not yet profiled on a device.</p></div>` },
  ];
  const ps = $('#procSteps'); let pCur = 0;
  STEPS.forEach((s, k) => { const li = el('li', '', `<button><span>${String(k + 1).padStart(2, '0')}</span>${s.t}</button>`); li.querySelector('button').addEventListener('click', () => showStep(k)); ps.appendChild(li); });
  function showStep(k) {
    pCur = (k + STEPS.length) % STEPS.length; const s = STEPS[pCur];
    ps.querySelectorAll('li').forEach((li, j) => { li.classList.toggle('active', j === pCur); li.classList.toggle('done', j < pCur); });
    ps.style.setProperty('--p', pCur / (STEPS.length - 1));
    $('#procN').textContent = `Step ${pCur + 1} of ${STEPS.length}`;
    $('#procT').textContent = s.t; $('#procLead').textContent = s.lead;
    $('#procList').innerHTML = s.list.map(x => `<li>${x}</li>`).join('');
    $('#procWith').innerHTML = s.with.map(x => `<span>${x}</span>`).join('');
    const art = $('#procArt'); art.classList.remove('show'); art.innerHTML = s.art(); void art.offsetWidth; art.classList.add('show');
    art.querySelectorAll('.ba-box').forEach(b => { const r = b.querySelector('input'), f = () => { b.style.setProperty('--x', r.value + '%'); }; r.addEventListener('input', f); f(); });
  }
  $('#procPrev').addEventListener('click', () => showStep(pCur - 1));
  $('#procNext').addEventListener('click', () => showStep(pCur + 1));
  showStep(0);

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

// Puzzle style study: play the phone clips only while they are on screen.
(() => {
  const vids = [...document.querySelectorAll('.pz-phone video, .st-reel video')].filter(v => !v.closest('.sync'));
  if (!vids.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { threshold: .35 });
  vids.forEach(v => io.observe(v));
})();

// How it works: one arrow escape at 60 fps, eight beats.
(() => {
  const film = document.getElementById('film');
  if (!film) return;
  const beats = [
    ['0f', 'Tap', 'press squash'], ['5f', 'Anticipation', 'pull back'], ['12f', 'Launch', 'stretch'], ['20f', 'Footprints', 'light squares fade'],
    ['26f', 'Colour shift', 'palette runs'], ['32f', 'Edge burst', 'ring · chips · +40'], ['46f', 'Coins pop', 'streak word'], ['80f', 'Coins → UI', 'counter punch']
  ];
  film.innerHTML = beats.map((b, i) => `<li><span class="f-n">${b[0]}</span><img src="casual/film-${i + 1}.webp" alt="${b[1]}" loading="lazy" width="360" height="480"><span class="f-t">${b[1]}<small>${b[2]}</small></span></li>`).join('');
})();

// Synced sets (Draw Reveal before/after, juice comparison): all start together, restart when the longest ends.
document.querySelectorAll('.sync').forEach(set => {
  if (!('IntersectionObserver' in window)) return;
  const vs = [...set.querySelectorAll('video')];
  vs.forEach(v => { v.loop = false; });
  let done = 0;
  const restart = () => { done = 0; vs.forEach(v => { v.currentTime = 0; v.play().catch(() => {}); }); };
  vs.forEach(v => v.addEventListener('ended', () => { if (++done >= vs.length) restart(); }));
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { vs.forEach(v => v.preload = 'auto'); restart(); } else vs.forEach(v => v.pause());
  }), { threshold: .3 }).observe(set);
});
