/* Topography v3: latar garis kontur sinematik interaktif */
(function () {
  const D = {
    color: '#f5b942',
    lineCount: 22,
    lineWidth: 1.15,
    elevation: 0.95,
    foreground: 0.18,
    tilt: 30,
    speed: 0.2,
    direction: 'forward',
    glow: 0.55,
    depthOfField: 0.45,
    fog: 0.4,
    hoverEffect: 'lift',
    clickEffect: 'pulse'
  };

  const rgb = h => {
    h = (h || '#f5b942').replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };

  const noise = (a, b, t) =>
    Math.sin(a * 0.011 + b * 0.9 + t * 0.3) * 0.58 +
    Math.sin(a * 0.023 - b * 1.7 + t * 0.2) * 0.28 +
    Math.sin(a * 0.047 + b * 2.3 - t * 0.4) * 0.14;

  function mount(host, opts) {
    const o = Object.assign({}, D, opts);
    const c = document.createElement('canvas');
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:.85';
    host.prepend(c);
    const x = c.getContext('2d');
    const baseCol = rgb(o.color);
    const curCol = baseCol.slice();
    let targetCol = baseCol.slice();
    const BG = '11,13,18';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, vis = true, t0 = performance.now(), pulses = [];
    const m = { x: -999, y: -999, tx: -999, ty: -999 };

    function setColor(hex) {
      if (!hex) { targetCol = baseCol.slice(); return; }
      targetCol = rgb(hex);
    }

    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const r = host.getBoundingClientRect();
      W = r.width; H = r.height;
      c.width = W * dpr; c.height = H * dpr;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function frame(now) {
      const t = (now - t0) / 1000, dir = o.direction === 'backward' ? -1 : 1;
      x.clearRect(0, 0, W, H);
      m.x += (m.tx - m.x) * 0.12;
      m.y += (m.ty - m.y) * 0.12;
      for (let i = 0; i < 3; i++) curCol[i] += (targetCol[i] - curCol[i]) * 0.04;
      const R = curCol[0] | 0, G = curCol[1] | 0, B = curCol[2] | 0;

      const n = o.lineCount, top = H * (0.5 - o.tilt / 100), bot = H * 1.04;
      const s = t * o.speed * dir, k = Math.floor(s), f = s - k;
      const amp = H * 0.1 * o.elevation, step = Math.max(8, W / 104);
      pulses = pulses.filter(p => now - p.t < 2400);

      for (let i = 0; i < n; i++) {
        const d = (i + f) / n;
        const yd = top + (bot - top) * Math.pow(d, 1.72);
        const r = i - k;
        const a = (1 - o.fog * Math.pow(1 - d, 1.3)) * (1 - o.depthOfField * 0.5 * (1 - d)) * Math.min(1, d * 12) * 0.68;
        const pts = [];
        for (let px = -step; px <= W + step; px += step) {
          let y = yd - noise(px, r, t) * amp * (0.3 + d * 0.9);
          if (o.hoverEffect === 'lift') {
            const dx = px - m.x, dy = yd - m.y;
            y -= 64 * Math.exp(-(dx * dx + dy * dy) / (2 * 145 * 145));
          }
          if (o.clickEffect === 'pulse') {
            for (const p of pulses) {
              const age = (now - p.t) / 1000;
              const rr = Math.hypot(px - p.x, yd - p.y);
              y -= 44 * Math.exp(-Math.pow(rr - age * 320, 2) / (2 * 44 * 44)) * Math.exp(-age * 1.4);
            }
          }
          pts.push(px, y);
        }
        x.beginPath();
        for (let j = 0; j < pts.length; j += 2) j ? x.lineTo(pts[j], pts[j + 1]) : x.moveTo(pts[j], pts[j + 1]);
        x.lineTo(W + step, H + 30); x.lineTo(-step, H + 30); x.closePath();
        x.fillStyle = 'rgba(' + BG + ',' + o.foreground + ')';
        x.fill();
        x.beginPath();
        for (let j = 0; j < pts.length; j += 2) j ? x.lineTo(pts[j], pts[j + 1]) : x.moveTo(pts[j], pts[j + 1]);
        x.strokeStyle = 'rgba(' + R + ',' + G + ',' + B + ',' + a.toFixed(3) + ')';
        x.lineWidth = o.lineWidth * (0.45 + d * 0.85);
        x.shadowColor = 'rgb(' + R + ',' + G + ',' + B + ')';
        x.shadowBlur = o.glow * 12 * d;
        x.stroke();
        x.shadowBlur = 0;
      }
    }

    function loop(now) { if (vis) frame(now); requestAnimationFrame(loop); }
    size();
    new ResizeObserver(() => { size(); if (reduce) frame(performance.now()); }).observe(host);
    new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(host);
    addEventListener('pointermove', e => {
      const r = host.getBoundingClientRect();
      m.tx = e.clientX - r.left;
      m.ty = e.clientY - r.top;
    });
    addEventListener('pointerdown', e => {
      const r = host.getBoundingClientRect();
      if (e.clientY >= r.top && e.clientY <= r.bottom) {
        pulses.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() });
      }
    });
    document.addEventListener('pointerleave', () => { m.tx = m.ty = -999; });
    if (reduce) frame(performance.now()); else requestAnimationFrame(loop);

    return { setColor, pulse: (px, py) => pulses.push({ x: px, y: py, t: performance.now() }) };
  }

  window.Topography = { mount };
  const go = () => {
    const h = document.getElementById('hero');
    if (h && !h.dataset.topo) {
      h.dataset.topo = 1;
      window.__topo = mount(h, {});
    }
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go();
})();
