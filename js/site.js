// Portfolio interactions: menu, galleries, archive filters, project modal, reveal on scroll.
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  $('#year').textContent = new Date().getFullYear();

  // Mobile menu
  const nav = $('.nav'), toggle = $('#navToggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  $$('#navLinks a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  // Store images are hotlinked from Google Play, which sometimes refuses a request:
  // retry with other size suffixes, then hide the image rather than show it broken.
  $$('img[data-retry]').forEach(img => {
    const base = img.src.split('=')[0];
    const tries = ['=w720', '=w480', '', '=h960'];
    img.addEventListener('error', function next() {
      if (!tries.length) { img.style.display = 'none'; return; }
      img.src = base + tries.shift();
    });
    if (img.complete && img.naturalWidth === 0) img.dispatchEvent(new Event('error'));
  });

  // Featured galleries
  $$('[data-gallery]').forEach(g => {
    const main = $('.gallery-main img', g);
    $$('.gallery-thumbs button', g).forEach(b => b.addEventListener('click', () => {
      $$('.gallery-thumbs button', g).forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      main.style.opacity = 0;
      setTimeout(() => { main.src = b.dataset.src; main.alt = b.dataset.alt || ''; main.style.opacity = 1; }, 160);
    }));
  });

  // Archive
  const items = window.ARCHIVE || [];
  const grid = $('#archiveGrid');
  grid.innerHTML = items.map((p, i) => `
    <button class="card reveal" data-i="${i}" data-tags="${p.tags.join('|')}">
      <div class="card-img"><img loading="lazy" src="${p.cover}" alt="${p.title}"></div>
      <div class="card-body"><h4>${p.title}</h4><p>${p.year} · ${p.tags.filter(t => t !== 'Publisher' && t !== 'Client' && t !== '1337').join(' · ')}</p></div>
    </button>`).join('');

  const filterNames = ['All', '3D', '2D', 'Horror', 'Hyper-casual', 'Puzzle', 'Racing', 'Action', 'Publisher'];
  const filters = $('#filters');
  filters.innerHTML = filterNames.map((f, i) => {
    const n = f === 'All' ? items.length : items.filter(p => p.tags.includes(f)).length;
    return `<button role="tab" class="${i ? '' : 'active'}" data-f="${f}">${f}<small>${n}</small></button>`;
  }).join('');
  filters.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', filters).forEach(x => x.classList.toggle('active', x === b));
    const f = b.dataset.f;
    $$('.card', grid).forEach(c => c.classList.toggle('hide', f !== 'All' && !c.dataset.tags.split('|').includes(f)));
  });

  // Modal
  const modal = $('#modal'), stage = $('#modalStage');
  let cur = null, idx = 0;
  const show = () => {
    const src = cur.media[idx];
    stage.innerHTML = src.endsWith('.mp4')
      ? `<video src="${src}" controls autoplay muted playsinline></video>`
      : `<img src="${src}" alt="${cur.title}, image ${idx + 1}">`;
    $('#modalCount').textContent = `${idx + 1} / ${cur.media.length}`;
  };
  const open = p => {
    cur = p; idx = 0;
    $('#modalTitle').textContent = p.title;
    $('#modalMeta').innerHTML = `<span class="pill">${p.company || 'Gamox'}</span><span>${p.date || p.year}</span>`;
    $('#modalInfo').textContent = p.info;
    $('#modalTasks').innerHTML = p.tasks.map(t => `<li>${t}</li>`).join('');
    $('#modalTech').innerHTML = p.tech ? `<b>Tech:</b> ${p.tech}` : '';
    const l = $('#modalLink');
    if (p.link) { l.href = p.link; l.textContent = p.link.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''); l.hidden = false; } else l.hidden = true;
    show();
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.classList.add('locked');
    $('.modal-close', modal).focus();
  };
  const close = () => {
    modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); document.body.classList.remove('locked');
    stage.innerHTML = '';
  };
  const step = d => { idx = (idx + d + cur.media.length) % cur.media.length; show(); };
  grid.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) open(items[+c.dataset.i]); });
  $$('[data-close]', modal).forEach(x => x.addEventListener('click', close));
  $('#modalPrev').addEventListener('click', () => step(-1));
  $('#modalNext').addEventListener('click', () => step(1));
  document.addEventListener('keydown', e => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  // Reveal on scroll
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' }) : null;
  $$('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));
})();
