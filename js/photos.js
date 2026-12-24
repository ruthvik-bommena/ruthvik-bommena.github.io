{
  // balanced justified rows: every photo keeps its full frame and every row fills the width
  const grids = document.querySelectorAll('.pg');
  const ratio = t => parseFloat(t.style.getPropertyValue('--r'));
  const lay = g => {
    // fractional width, less a pixel, so rounding never pushes the last photo of a row onto a new line
    const W = g.getBoundingClientRect().width - 1;
    if (W <= 0) return;
    const gap = parseFloat(getComputedStyle(g).columnGap) || 10;
    const H = W < 640 ? 200 : W < 1000 ? 280 : 380;
    g.querySelectorAll('.br').forEach(x => x.remove());
    const tiles = [...g.children].filter(t => t.matches('a, .pv'));
    // number of rows from the total width the photos need at the target height, so a long or wide set
    // gets two or more rows instead of one strip of small photos. When rows differ in size the shorter
    // (bigger) rows come first, so the first photos posted, the best ones, are shown largest
    const n = tiles.length;
    const total = tiles.reduce((s, t) => s + ratio(t), 0);
    const cap = 1.2 * H;
    let counts;
    // a section can fix its own rows (data-rows, e.g. "2,3") on screens wider than a phone
    if (g.dataset.rows && W >= 640) {
      counts = g.dataset.rows.split(',').map(Number);
    } else {
      // number of rows from the total width the photos need at the target height, never more than five
      // photos a row on a wide screen, four on a medium one, three on a phone, and at least two a row.
      // When rows differ in size the shorter (bigger) rows come first, so the first photos posted,
      // the best ones, are shown largest
      const most = W < 640 ? 3 : W < 1000 ? 4 : 5;
      const k = Math.min(Math.max(1, Math.floor(n / 2)), Math.max(Math.ceil(n / most), Math.round(total * H / W)));
      const base = Math.floor(n / k), extra = n % k;
      counts = Array.from({ length: k }, (_, j) => base + (j >= k - extra ? 1 : 0));
    }
    const rows = [];
    let at = 0;
    for (const c of counts) { rows.push(tiles.slice(at, at + c)); at += c; }
    // the height that makes each row span the width
    const fill = rows.map(row => (W - gap * (row.length - 1)) / row.reduce((s, t) => s + ratio(t), 0));
    let hs;
    if (g.dataset.rows && W >= 640 && 'same' in g.dataset) {
      // every photo the same size
      const h = Math.min(cap, ...fill);
      hs = rows.map(() => h);
    } else if (g.dataset.rows && W >= 640 && g.dataset.first) {
      // first row a set step bigger than the rows below it
      hs = fill.map(f => Math.min(f, cap));
      hs[0] = Math.min(fill[0], Math.min(...hs.slice(1)) * parseFloat(g.dataset.first));
    } else {
      // fill the width, but no row grows past 1.2x the target height; a capped row sits centered
      hs = fill.map(f => Math.min(f, cap));
    }
    rows.forEach((row, j) => {
      const h = Math.floor(hs[j] * 100) / 100;
      for (const t of row) {
        t.style.flex = 'none';
        t.style.width = Math.floor(ratio(t) * h * 100) / 100 + 'px';
        t.style.height = h + 'px';
      }
      // hard line break so a row that is narrower than the page never pulls photos up from the next row
      if (j < rows.length - 1) {
        const br = document.createElement('i');
        br.className = 'br';
        br.setAttribute('aria-hidden', 'true');
        row[row.length - 1].after(br);
      }
    });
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
  // full screen viewer for the photo pages and the JPL photos on the research page; without JS each tile still links to the original file
  const lb = document.querySelector('.lb');
  const img = lb.querySelector('img');
  const cap = lb.querySelector('.cap');
  const full = lb.querySelector('.full');
  let set = [], i = 0, last = null;

  const show = () => {
    const a = set[i];
    const g = a.closest('.pg, .jg');
    img.src = a.getAttribute('href');
    img.alt = a.querySelector('img').alt;
    full.href = a.getAttribute('href');
    cap.textContent = (g.dataset.cap || a.closest('.ps').querySelector('h2').textContent) + '  ·  ' + (i + 1) + ' / ' + set.length;
    // warm the neighbours
    for (const d of [1, -1]) {
      const n = set[(i + d + set.length) % set.length];
      if (n) new Image().src = n.getAttribute('href');
    }
  };
  const open = a => {
    last = a;
    set = [...a.closest('.pg, .jg').querySelectorAll('a')];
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

  for (const a of document.querySelectorAll('.pg > a, .jg > a')) {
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
