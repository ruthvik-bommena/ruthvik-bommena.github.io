{
  // balanced justified rows: every photo keeps its full frame and every row fills the width
  const grids = document.querySelectorAll('.pg');
  const ratio = t => parseFloat(t.style.getPropertyValue('--r'));
  const lay = g => {
    // fractional width, less a pixel, so rounding never pushes the last photo of a row onto a new line
    const W = g.getBoundingClientRect().width - 1;
    if (W <= 0) return;
    const gap = parseFloat(getComputedStyle(g).columnGap) || 10;
    const H = W < 640 ? 170 : W < 1000 ? 240 : 300;
    const tiles = [...g.children].filter(t => t.matches('a, .pv'));
    const total = tiles.reduce((s, t) => s + ratio(t), 0);
    const k = Math.min(tiles.length, Math.max(1, Math.round(total * H / W)));
    const rows = [[]];
    let acc = 0;
    for (const t of tiles) {
      const r = ratio(t);
      if (rows[rows.length - 1].length && rows.length < k && acc + r / 2 > total * rows.length / k) rows.push([]);
      rows[rows.length - 1].push(t);
      acc += r;
    }
    for (const row of rows) {
      const sum = row.reduce((s, t) => s + ratio(t), 0);
      // a short section (two or three photos) is capped so it doesn't grow taller than 1.6x the target
      const h = Math.floor(Math.min((W - gap * (row.length - 1)) / sum, 1.6 * H) * 100) / 100;
      for (const t of row) {
        t.style.flex = 'none';
        t.style.width = Math.floor(ratio(t) * h * 100) / 100 + 'px';
        t.style.height = h + 'px';
      }
    }
  };
  const all = () => grids.forEach(lay);
  all();
  if ('ResizeObserver' in window) {
    let w0 = 0;
    new ResizeObserver(() => {
      const w = document.documentElement.clientWidth;
      if (w !== w0) { w0 = w; all(); }
    }).observe(document.documentElement);
  } else {
    addEventListener('resize', all);
  }
}

{
  // full screen viewer for the photography page; without JS each tile still links to the original file
  const lb = document.querySelector('.lb');
  const img = lb.querySelector('img');
  const cap = lb.querySelector('.cap');
  const full = lb.querySelector('.full');
  let set = [], i = 0, last = null;

  const show = () => {
    const a = set[i];
    const sec = a.closest('.ps');
    img.src = a.getAttribute('href');
    img.alt = a.querySelector('img').alt;
    full.href = a.getAttribute('href');
    cap.textContent = sec.querySelector('h2').textContent + '  ·  ' + (i + 1) + ' / ' + set.length;
    // warm the neighbours
    for (const d of [1, -1]) {
      const n = set[(i + d + set.length) % set.length];
      if (n) new Image().src = n.getAttribute('href');
    }
  };
  const open = a => {
    last = a;
    set = [...a.closest('.pg').querySelectorAll('a')];
    i = set.indexOf(a);
    lb.classList.add('open');
    document.body.classList.add('lbo');
    show();
    lb.querySelector('.x').focus();
  };
  const close = () => {
    lb.classList.remove('open');
    document.body.classList.remove('lbo');
    img.removeAttribute('src');
    if (last) last.focus();
  };
  const step = d => { i = (i + d + set.length) % set.length; show(); };

  for (const a of document.querySelectorAll('.pg > a')) {
    a.addEventListener('click', e => { e.preventDefault(); open(a); });
  }
  lb.querySelector('.x').addEventListener('click', close);
  lb.querySelector('.pr').addEventListener('click', () => step(-1));
  lb.querySelector('.nx').addEventListener('click', () => step(1));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') close(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  });
  let x0 = null;
  lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    x0 = null;
  });
}
