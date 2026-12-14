/* 轻量图表库：纯 SVG + CSS 动画，无外部依赖，支持 file:// 直接打开 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const PALETTE = { primary: '#1668DC', info: '#0EA5E9', violet: '#8B5CF6', muted: '#98A2B3', danger: '#F04438', warning: '#F79009', success: '#12B76A' };
  function cssVar(name, fallback) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }
  function color(key) {
    if (PALETTE[key]) return PALETTE[key];
    return cssVar('--' + key, '#1668DC');
  }
  function mk(tag, attrs) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function niceMax(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const n = v / p;
    const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
    return step * p;
  }
  function fmt(v, digits) {
    if (v >= 10000) return (v / 10000).toFixed(1) + '万';
    return (+v).toFixed(digits == null ? 1 : digits).replace(/\.0$/, '');
  }
  function tooltip(host) {
    let t = host.querySelector('.chart-tip');
    if (!t) { t = document.createElement('div'); t.className = 'chart-tip'; host.appendChild(t); }
    return t;
  }
  function placeTip(host, tip, x, y) {
    const w = host.clientWidth, tw = tip.offsetWidth;
    let left = x + 14;
    if (left + tw > w - 4) left = x - tw - 14;
    tip.style.left = left + 'px';
    tip.style.top = Math.max(4, y - 10) + 'px';
  }
  function clear(host) { host.innerHTML = ''; }

  /* 折线 / 面积图 */
  function line(host, cfg) {
    host.classList.add('chart');
    host._cfg = cfg;
    draw();
    let last = host.clientWidth;
    if (!host._ro) {
      host._ro = new ResizeObserver(() => {
        if (Math.abs(host.clientWidth - last) < 2) return;
        last = host.clientWidth; draw();
      });
      host._ro.observe(host);
    }
    function draw() {
      const w = Math.max(host.clientWidth, 280), h = cfg.height || 236;
      const pad = { l: 42, r: 14, t: 14, b: 26 };
      const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
      const labels = cfg.labels, series = cfg.series;
      const max = niceMax(Math.max(...series.flatMap(s => s.data)) * 1.12);
      const x = i => pad.l + (labels.length === 1 ? iw / 2 : (i / (labels.length - 1)) * iw);
      const y = v => pad.t + ih - (v / max) * ih;
      clear(host);
      const svg = mk('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}`, class: 'chart-svg' });
      svg.style.overflow = 'visible';
      // grid + y labels
      for (let i = 0; i <= 4; i++) {
        const gy = pad.t + (ih / 4) * i;
        svg.appendChild(mk('line', { x1: pad.l, y1: gy, x2: w - pad.r, y2: gy, class: 'chart-grid' }));
        const t = mk('text', { x: pad.l - 8, y: gy + 4, class: 'chart-axis', 'text-anchor': 'end' });
        t.textContent = fmt(max - (max / 4) * i);
        svg.appendChild(t);
      }
      labels.forEach((lb, i) => {
        const t = mk('text', { x: x(i), y: h - 8, class: 'chart-axis', 'text-anchor': 'middle' });
        t.textContent = lb;
        svg.appendChild(t);
      });
      // area gradient for first series
      const defs = mk('defs', {});
      const gid = 'grad' + Math.random().toString(36).slice(2, 7);
      const g = mk('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 });
      const s1 = mk('stop', { offset: '0%', 'stop-color': color(series[0].color), 'stop-opacity': 0.18 });
      const s2 = mk('stop', { offset: '100%', 'stop-color': color(series[0].color), 'stop-opacity': 0 });
      g.appendChild(s1); g.appendChild(s2); defs.appendChild(g); svg.appendChild(defs);
      series.forEach((s, si) => {
        const pts = s.data.map((v, i) => [x(i), y(v)]);
        if (si === 0) {
          const d = 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L') + ` L${pts[pts.length - 1][0]},${pad.t + ih} L${pts[0][0]},${pad.t + ih} Z`;
          svg.appendChild(mk('path', { d, fill: `url(#${gid})`, class: 'chart-area' }));
        }
        let d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1], p1 = pts[i];
          const cx = (p0[0] + p1[0]) / 2;
          d += ` C${cx.toFixed(1)},${p0[1].toFixed(1)} ${cx.toFixed(1)},${p1[1].toFixed(1)} ${p1[0].toFixed(1)},${p1[1].toFixed(1)}`;
        }
        const path = mk('path', { d, fill: 'none', stroke: color(s.color), 'stroke-width': si === 0 ? 2.4 : 1.8, 'stroke-linecap': 'round', class: 'chart-line' });
        svg.appendChild(path);
        const len = path.getTotalLength();
        path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
        path.getBoundingClientRect();
        path.style.transition = 'stroke-dashoffset .9s cubic-bezier(.22,.61,.36,1)';
        path.style.strokeDashoffset = 0;
        pts.forEach((p, i) => {
          const c = mk('circle', { cx: p[0], cy: p[1], r: si === 0 ? 3 : 2.4, fill: '#fff', stroke: color(s.color), 'stroke-width': 2, class: 'chart-dot' });
          svg.appendChild(c);
        });
      });
      // hover layer
      const guide = mk('line', { x1: 0, y1: pad.t, x2: 0, y2: pad.t + ih, class: 'chart-guide' });
      guide.style.display = 'none';
      svg.appendChild(guide);
      const hoverDots = series.map(s => {
        const c = mk('circle', { r: 5, fill: '#fff', stroke: color(s.color), 'stroke-width': 2.5, class: 'chart-hoverdot' });
        c.style.display = 'none'; svg.appendChild(c); return c;
      });
      const overlay = mk('rect', { x: pad.l, y: pad.t, width: iw, height: ih, fill: 'transparent', class: 'chart-overlay' });
      svg.appendChild(overlay);
      const tip = tooltip(host);
      overlay.addEventListener('mousemove', e => {
        const rect = host.getBoundingClientRect();
        const px = e.clientX - rect.left;
        let idx = Math.round(((px - pad.l) / iw) * (labels.length - 1));
        idx = Math.max(0, Math.min(labels.length - 1, idx));
        guide.style.display = '';
        guide.setAttribute('x1', x(idx)); guide.setAttribute('x2', x(idx));
        hoverDots.forEach((c, i) => {
          c.style.display = ''; c.setAttribute('cx', x(idx)); c.setAttribute('cy', y(series[i].data[idx]));
        });
        tip.innerHTML = `<div class="tip-title">${labels[idx]}</div>` + series.map(s =>
          `<div class="tip-row"><i style="background:${color(s.color)}"></i><span>${s.name}</span><b>${fmt(s.data[idx])}${s.unit || ''}</b></div>`).join('');
        tip.classList.add('show');
        placeTip(host, tip, x(idx), y(series[0].data[idx]));
      });
      overlay.addEventListener('mouseleave', () => {
        tip.classList.remove('show'); guide.style.display = 'none';
        hoverDots.forEach(c => c.style.display = 'none');
      });
      host.appendChild(svg);
    }
  }

  /* 环形图 */
  function donut(host, cfg) {
    host.classList.add('chart');
    const data = cfg.data, size = cfg.size || 168, th = cfg.thickness || 18;
    const total = data.reduce((a, b) => a + b.value, 0);
    const r = (size - th * 2) / 2, c = size / 2, circ = 2 * Math.PI * r;
    let acc = 0;
    const gap = 3.2;
    clear(host);
    const svg = mk('svg', { width: size, height: size, viewBox: `0 0 ${size} ${size}`, class: 'donut-svg' });
    data.forEach((d, i) => {
      const frac = d.value / total;
      const len = Math.max(0, circ * frac - gap);
      const off = circ - (circ * acc) - gap / 2;
      const circle = mk('circle', {
        cx: c, cy: c, r, fill: 'none', stroke: color(d.color), 'stroke-width': th,
        'stroke-dasharray': `${len} ${circ - len}`, 'stroke-dashoffset': off,
        transform: `rotate(-90 ${c} ${c})`, class: 'donut-seg', 'data-i': i, 'stroke-linecap': 'butt'
      });
      circle.style.transition = 'stroke-width .18s ease, opacity .18s ease';
      svg.appendChild(circle);
      acc += frac;
    });
    const center = document.createElement('div');
    center.className = 'donut-center';
    center.innerHTML = `<b>${cfg.centerValue || total}</b><span>${cfg.centerLabel || '来源'}</span>`;
    const wrap = document.createElement('div');
    wrap.className = 'donut-wrap';
    wrap.appendChild(svg); wrap.appendChild(center);
    host.appendChild(wrap);
    const tip = tooltip(host);
    svg.querySelectorAll('.donut-seg').forEach(seg => {
      const d = data[+seg.dataset.i];
      seg.addEventListener('mousemove', e => {
        svg.querySelectorAll('.donut-seg').forEach(s => s.style.opacity = s === seg ? 1 : .32);
        seg.setAttribute('stroke-width', th + 4);
        center.innerHTML = `<b>${d.value}%</b><span>${d.name}</span>`;
        tip.innerHTML = `<div class="tip-title">${d.name}</div><div class="tip-row"><i style="background:${color(d.color)}"></i><span>占比</span><b>${d.value}%</b></div>`;
        tip.classList.add('show');
        const rect = host.getBoundingClientRect();
        placeTip(host, tip, e.clientX - rect.left, e.clientY - rect.top);
      });
      seg.addEventListener('mouseleave', () => {
        svg.querySelectorAll('.donut-seg').forEach(s => s.style.opacity = 1);
        seg.setAttribute('stroke-width', th);
        center.innerHTML = `<b>${cfg.centerValue || total}</b><span>${cfg.centerLabel || '来源'}</span>`;
        tip.classList.remove('show');
      });
    });
    if (cfg.legend !== false) {
      const lg = document.createElement('div');
      lg.className = 'donut-legend';
      lg.innerHTML = data.map(d => `<div class="lg-item"><i style="background:${color(d.color)}"></i><span>${d.name}</span><b>${d.value}%</b></div>`).join('');
      host.appendChild(lg);
    }
  }

  /* 横向条形图 */
  function hbars(host, cfg) {
    host.classList.add('chart');
    const max = cfg.max || Math.max(...cfg.data.map(d => d.value));
    clear(host);
    cfg.data.forEach((d, i) => {
      const row = document.createElement('div');
      row.className = 'hbar' + (cfg.onclick ? ' clickable' : '');
      row.innerHTML = `<div class="hbar-top"><span class="hbar-name">${d.name}</span><span class="hbar-val">${cfg.fmt ? cfg.fmt(d.value) : d.value}${cfg.unit ? cfg.unit : ''}</span></div>
        <div class="hbar-track"><div class="hbar-fill" style="width:0;background:${color(d.color)};transition-delay:${i * 70}ms"></div></div>`;
      host.appendChild(row);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        row.querySelector('.hbar-fill').style.width = Math.max(3, (d.value / max) * 100) + '%';
      }));
      if (cfg.onclick) row.addEventListener('click', () => cfg.onclick(d, i));
    });
  }

  /* 迷你趋势线 */
  function spark(host, data, colorKey) {
    host.classList.add('spark');
    const w = 108, h = 34, pad = 3;
    const max = Math.max(...data), min = Math.min(...data);
    const pts = data.map((v, i) => [pad + (i / (data.length - 1)) * (w - pad * 2), h - pad - ((v - min) / (max - min || 1)) * (h - pad * 2)]);
    const d = 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L');
    const svg = mk('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}` });
    const grad = mk('defs', {});
    const gid = 'sp' + Math.random().toString(36).slice(2, 7);
    const g = mk('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 });
    g.appendChild(mk('stop', { offset: '0%', 'stop-color': color(colorKey), 'stop-opacity': .18 }));
    g.appendChild(mk('stop', { offset: '100%', 'stop-color': color(colorKey), 'stop-opacity': 0 }));
    grad.appendChild(g); svg.appendChild(grad);
    svg.appendChild(mk('path', { d: d + ` L${pts[pts.length - 1][0]},${h} L${pts[0][0]},${h} Z`, fill: `url(#${gid})` }));
    svg.appendChild(mk('path', { d, fill: 'none', stroke: color(colorKey), 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    host.appendChild(svg);
  }

  window.Charts = { line, donut, hbars, spark, color };
})();
