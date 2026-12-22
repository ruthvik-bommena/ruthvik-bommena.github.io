{
  // mobile menu
  const btn = document.querySelector('.menu');
  const nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // every external link and every PDF opens in a new tab
  for (const a of document.querySelectorAll('a[href]')) {
    const h = a.getAttribute('href');
    const ext = /^https?:\/\//i.test(h) && !h.includes(location.host || '###');
    if (ext || /\.pdf($|[?#])/i.test(h)) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
  }

  // email links: the address is stored reversed and base64 encoded, and is only built on click
  for (const a of document.querySelectorAll('a.mail[data-m]')) {
    a.addEventListener('click', e => {
      e.preventDefault();
      const addr = atob(a.dataset.m).split('').reverse().join('');
      location.href = 'mailto:' + addr;
    });
  }

  // videos play only while on screen
  const vids = document.querySelectorAll('video[data-auto]');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (vids.length && 'IntersectionObserver' in window && !still) {
    const vio = new IntersectionObserver(es => {
      for (const e of es) {
        const v = e.target;
        if (e.isIntersecting) {
          if (v.preload === 'none') v.preload = 'auto';
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      }
    }, { threshold: 0.35 });
    vids.forEach(v => vio.observe(v));
  }

  // no download or save option on videos (the browser's right click menu offers "Save video as")
  for (const v of document.querySelectorAll('video')) {
    v.addEventListener('contextmenu', e => e.preventDefault());
  }

  // footer year
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
}
