{
  // Animated ISAM scene: a service vehicle, servicing agents and a telescope under assembly.
  const host = document.getElementById('scene');
  if (host) {
    const NS = 'http://www.w3.org/2000/svg';
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const f = n => n.toFixed(1);

    // stars
    let stars = '';
    for (let i = 0; i < 260; i++) {
      const x = rnd() * 1440, y = rnd() * 900, r = rnd() < 0.08 ? 1.7 : 0.4 + rnd() * 0.9;
      const tw = rnd() < 0.18 ? ` class="tw" style="animation-delay:${f(rnd() * 6)}s"` : '';
      stars += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#dfe6ff" opacity="${f(0.25 + rnd() * 0.6)}"${tw}/>`;
    }

    // telescope mirror: 19 hexagons, three outer ones arrive with the agents
    const hx = (cx, cy, s) => {
      let p = '';
      for (let k = 0; k < 6; k++) {
        const a = Math.PI / 180 * (60 * k);
        p += `${f(cx + s * Math.cos(a))},${f(cy + s * Math.sin(a))} `;
      }
      return p;
    };
    const mx = 1185, my = 455, s = 31, w = s * 1.5, h = s * Math.sqrt(3);
    const cells = [[0, 0]];
    const dirs = [[1, -0.5], [1, 0.5], [0, 1], [-1, 0.5], [-1, -0.5], [0, -1]];
    for (const d of dirs) cells.push(d);
    const ring2 = [[2, -1], [2, 0], [2, 1], [1, 1.5], [0, 2], [-1, 1.5], [-2, 1], [-2, 0], [-2, -1], [-1, -1.5], [0, -2], [1, -1.5]];
    cells.push(...ring2);
    const late = { '-2,0': 'a1', '-2,1': 'a2', '-1,1.5': 'a3' };
    let mirror = '';
    for (const [i, j] of cells) {
      const cx = mx + i * w, cy = my + j * h;
      const key = `${i},${j}`;
      if (i === 0 && j === 0) {
        mirror += `<polygon points="${hx(cx, cy, s - 2)}" fill="#2a2f3f" stroke="#1b1f2b" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="11" fill="#3a3f52"/>`;
      } else if (late[key]) {
        mirror += `<polygon points="${hx(cx, cy, s - 2)}" fill="none" stroke="#f4b942" stroke-width="2" stroke-dasharray="6 5" opacity=".7"/>`;
        mirror += `<polygon class="seg ${late[key]}" points="${hx(cx, cy, s - 2)}" fill="#e8b74a" stroke="#8a6414" stroke-width="2"/>`;
      } else {
        const shade = (i + j) % 2 ? '#e3b046' : '#efc25a';
        mirror += `<polygon points="${hx(cx, cy, s - 2)}" fill="${shade}" stroke="#8a6414" stroke-width="2"/>`;
      }
    }

    // a servicing agent drawn around its own origin, facing +x
    const agent = (id, payload) => `
      <g id="${id}">
        <polygon points="-34,0 -14,-6 -14,6" fill="#ff9a3c"/><polygon points="-24,0 -14,-3 -14,3" fill="#ffe29a"/>
        <rect x="-5" y="-50" width="14" height="30" rx="2" fill="#2c4f9a" stroke="#6f93e6" stroke-width="1.2"/>
        <rect x="-5" y="20" width="14" height="30" rx="2" fill="#2c4f9a" stroke="#6f93e6" stroke-width="1.2"/>
        <line x1="2" y1="-20" x2="2" y2="-14" stroke="#9aa6c0" stroke-width="2"/><line x1="2" y1="14" x2="2" y2="20" stroke="#9aa6c0" stroke-width="2"/>
        <polygon points="-14,-8 4,-16 22,-8 4,0" fill="#eef1f6"/>
        <polygon points="-14,-8 4,0 4,18 -14,10" fill="#c4cad6"/>
        <polygon points="4,0 22,-8 22,10 4,18" fill="#9aa2b3"/>
        ${payload ? '<polygon points="24,1 30,-9 42,-9 48,1 42,11 30,11" fill="#e8b74a" stroke="#8a6414" stroke-width="1.5"/>' : ''}
      </g>`;

    const svg = `
<svg xmlns="${NS}" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Animated illustration of servicing spacecraft carrying mirror segments from a service vehicle to a space telescope under assembly">
  <defs>
    <radialGradient id="glow" cx="78%" cy="18%" r="70%"><stop offset="0" stop-color="#1d2b55"/><stop offset="1" stop-color="#0a1124"/></radialGradient>
    <radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe08a"/><stop offset=".55" stop-color="#f4b942"/><stop offset="1" stop-color="#d99016"/></radialGradient>
    <linearGradient id="hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f6"/><stop offset=".55" stop-color="#c3c9d5"/><stop offset="1" stop-color="#8f97a8"/></linearGradient>
    <linearGradient id="shield" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6e7f7"/><stop offset="1" stop-color="#bcbbe6"/></linearGradient>
    <pattern id="cells" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#27478f"/><path d="M16 0H0V16" fill="none" stroke="#5f84d6" stroke-width="1.2"/></pattern>
    <path id="p1" d="M 735 505 C 800 330, 960 250, 1088 390"/>
    <path id="p2" d="M 735 560 C 860 590, 960 560, 1082 488"/>
    <path id="p3" d="M 735 600 C 850 690, 1000 640, 1124 535"/>
    <path id="p4" d="M 1088 390 C 1000 425, 870 445, 750 488"/>
  </defs>
  <rect width="1440" height="900" fill="url(#glow)"/>
  <g>${stars}</g>
  <g transform="translate(330 70) scale(.78)">

  <!-- Sun and keep-out cone -->
  <polygon points="1360,112 1090,330 1230,420" fill="#f4b942" opacity=".07"/>
  <line x1="1360" y1="112" x2="1090" y2="330" stroke="#f4b942" stroke-width="2" stroke-dasharray="9 7" opacity=".7"/>
  <line x1="1360" y1="112" x2="1230" y2="420" stroke="#f4b942" stroke-width="2" stroke-dasharray="9 7" opacity=".7"/>
  <circle cx="1360" cy="112" r="78" fill="#f4b942" opacity=".12"/>
  <circle cx="1360" cy="112" r="54" fill="#f4b942" opacity=".22"/>
  <circle cx="1360" cy="112" r="38" fill="url(#sun)"/>

  <!-- service vehicle -->
  <g transform="translate(610 560)">
    <rect x="-8" y="-150" width="110" height="90" rx="3" fill="url(#cells)" stroke="#6f93e6" stroke-width="2"/>
    <rect x="-8" y="60" width="110" height="90" rx="3" fill="url(#cells)" stroke="#6f93e6" stroke-width="2"/>
    <line x1="47" y1="-60" x2="47" y2="-32" stroke="#9aa6c0" stroke-width="3"/><line x1="47" y1="32" x2="47" y2="60" stroke="#9aa6c0" stroke-width="3"/>
    <polygon points="-92,-18 -70,-26 -70,-8" fill="#5b6273"/><polygon points="-92,18 -70,8 -70,26" fill="#5b6273"/>
    <rect x="-72" y="-34" width="190" height="68" rx="30" fill="url(#hull)" stroke="#7d8597" stroke-width="2"/>
    <rect x="-60" y="-34" width="46" height="68" rx="10" fill="#d6a948" stroke="#8a6414" stroke-width="1.5"/>
    <rect x="12" y="-20" width="40" height="40" rx="2" fill="#f7f8fb" stroke="#8d95a6"/>
    <rect x="80" y="-20" width="14" height="40" rx="4" fill="#2b303d"/>
  </g>
  <text x="610" y="740" text-anchor="middle" class="lbl">Service vehicle</text>

  <!-- telescope under assembly -->
  <polygon points="1000,640 1220,560 1400,690 1180,780" fill="#6f63c9" opacity=".55" transform="translate(0 10)"/>
  <polygon points="1000,640 1220,560 1400,690 1180,780" fill="url(#shield)" stroke="#8f84e6" stroke-width="2"/>
  <line x1="1185" y1="520" x2="1185" y2="640" stroke="#2b303d" stroke-width="10"/>
  <ellipse cx="1185" cy="642" rx="34" ry="10" fill="#2b303d"/>
  <g>${mirror}</g>
  <line x1="1185" y1="455" x2="1110" y2="560" stroke="#2b303d" stroke-width="3" opacity=".8"/>
  <line x1="1185" y1="455" x2="1262" y2="560" stroke="#2b303d" stroke-width="3" opacity=".8"/>
  <g class="beacons">
    <circle cx="1060" cy="628" r="7"/><circle cx="1215" cy="580" r="7" style="animation-delay:.7s"/><circle cx="1350" cy="668" r="7" style="animation-delay:1.4s"/>
    <circle cx="1185" cy="755" r="7" style="animation-delay:2.1s"/><circle cx="1290" cy="720" r="7" style="animation-delay:2.8s"/>
  </g>
  <text x="1200" y="830" text-anchor="middle" class="lbl">Telescope under assembly</text>

  <!-- trajectories -->
  <use href="#p1" id="t1" class="trail teal"/>
  <use href="#p2" id="t2" class="trail coral"/>
  <use href="#p3" id="t3" class="trail coral"/>
  <use href="#p4" id="t4" class="trail lav"/>
  <text x="905" y="268" text-anchor="middle" class="lbl">Servicing agents</text>

  <g id="sig2" opacity="0"><line stroke="#cfc6ff" stroke-width="3" stroke-dasharray="6 7" stroke-linecap="round"/><circle r="7" fill="none" stroke="#7d6cf0" stroke-width="3"/></g>
  <g id="sig3" opacity="0"><line stroke="#cfc6ff" stroke-width="3" stroke-dasharray="6 7" stroke-linecap="round"/><circle r="7" fill="none" stroke="#7d6cf0" stroke-width="3"/></g>
  ${agent('ag1', true)}${agent('ag2', true)}${agent('ag3', true)}${agent('ag4', false)}
  <circle id="ko2" r="46" fill="#ff7a6b" fill-opacity=".08" stroke="#ff7a6b" stroke-width="1.6" stroke-dasharray="6 5"/>
  <circle id="ko3" r="46" fill="#ff7a6b" fill-opacity=".08" stroke="#ff7a6b" stroke-width="1.6" stroke-dasharray="6 5"/>
  </g>
</svg>`;
    host.innerHTML = svg;
    const root = host.querySelector('svg');
    const fit = () => root.setAttribute('viewBox', innerWidth < 900 ? '620 50 820 720' : '0 0 1440 900');
    fit();
    addEventListener('resize', fit);

    // move agents along their paths, in sync with the mirror segments they deliver.
    // Agent 4 is an empty agent flying back to the service vehicle after the first delivery.
    const P = [1, 2, 3, 4].map(i => host.querySelector('#p' + i));
    const A = [1, 2, 3, 4].map(i => host.querySelector('#ag' + i));
    const R = [1, 2, 3, 4].map(i => host.querySelector('#t' + i));
    const K = [null, host.querySelector('#ko2'), host.querySelector('#ko3'), null];
    const S = ['a1', 'a2', 'a3'].map(c => host.querySelector('.seg.' + c));
    const L = P.map(p => p.getTotalLength());
    R.forEach((r, k) => r.style.strokeDasharray = `${f(L[k])} ${f(L[k] + 10)}`);
    const T = 10000, lag = [0, 1800, 3400, 3800];
    // beacon ranging: two short signal bursts between a telescope beacon and agents 2 and 3 on approach
    const G = [null, host.querySelector('#sig2'), host.querySelector('#sig3'), null];
    const B = [null, [1060, 628], [1215, 580], null];
    G.forEach((g, k) => {
      if (!g) return;
      const c = g.querySelector('circle');
      c.setAttribute('cx', B[k][0]); c.setAttribute('cy', B[k][1]);
      g.querySelector('line').setAttribute('x1', B[k][0]); g.querySelector('line').setAttribute('y1', B[k][1]);
    });
    const bursts = [[0.26, 0.36], [0.42, 0.52]];
    const ease = u => u < 0.5 ? 2 * u * u : 1 - ((-2 * u + 2) ** 2) / 2;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const frame = t => {
      for (let k = 0; k < 4; k++) {
        const ph = ((t + lag[k]) % T) / T;         // 0..1 over one cycle
        const go = Math.min(ph / 0.62, 1);          // travel during the first 62 percent
        const d = ease(go) * L[k];
        const pt = P[k].getPointAtLength(d);
        const fade = ph < 0.05 ? ph / 0.05 : ph > 0.92 ? (1 - ph) / 0.08 : 1;
        A[k].setAttribute('transform', `translate(${f(pt.x)} ${f(pt.y)}) scale(${k === 3 ? '-.9 .9' : '.9'})`);
        // the trail grows behind the agent and fades out near the end of the cycle
        R[k].style.strokeDashoffset = f(L[k] - d);
        R[k].setAttribute('opacity', f(0.9 * (ph > 0.88 ? Math.max(0, (1 - ph) / 0.12) : 1)));
        A[k].setAttribute('opacity', f(go >= 1 ? Math.max(0, 1 - (ph - 0.62) / 0.12) : fade));
        if (K[k]) {
          K[k].setAttribute('cx', f(pt.x)); K[k].setAttribute('cy', f(pt.y));
          K[k].setAttribute('opacity', A[k].getAttribute('opacity'));
        }
        if (G[k]) {
          let on = 0, u = 0;
          for (const [a, b] of bursts) if (ph >= a && ph <= b) { u = (ph - a) / (b - a); on = Math.sin(Math.PI * u); }
          G[k].setAttribute('opacity', f(on));
          if (on > 0) {
            const ln = G[k].querySelector('line'), c = G[k].querySelector('circle');
            ln.setAttribute('x2', f(pt.x)); ln.setAttribute('y2', f(pt.y));
            ln.style.strokeDashoffset = f(-((t / 25) % 13));
            c.setAttribute('r', f(7 + 30 * u));
            c.setAttribute('opacity', f(1 - u));
          }
        }
        if (k === 3) continue;
        // the segment appears when the agent arrives and stays until the cycle restarts
        const on = ph >= 0.6 ? Math.min(1, (ph - 0.6) / 0.06) * (ph > 0.95 ? (1 - ph) / 0.05 : 1) : 0;
        S[k].setAttribute('opacity', f(on));
      }
    };

    if (still) {
      frame(T * 0.45);
    } else {
      let run = true;
      const loop = t => { if (run) frame(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
      const vis = new IntersectionObserver(es => { run = es[0].isIntersecting; });
      vis.observe(host);
    }
  }
}
