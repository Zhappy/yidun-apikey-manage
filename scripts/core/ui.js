/* 基础交互层：图标 / 轻提示 / 弹窗 / 抽屉 / 长按 / 骨架屏 / 导出 */
(function () {
  const ICONS = {
    dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
    terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
    boxes: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    chevron: '<polyline points="6 9 12 15 18 9"/>',
    'chevron-right': '<polyline points="9 18 15 12 9 6"/>',
    'chevron-left': '<polyline points="15 18 9 12 15 6"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    warning: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    command: '<path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
    'arrow-up': '<line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>',
    'arrow-down': '<line x1="7" y1="7" x2="17" y2="17"/><polyline points="17 7 17 17 7 17"/>',
    'arrow-left': '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
    play: '<polygon points="5 3 19 12 5 21 5 3"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    menu: '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>',
    panel: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/>',
    pin: '<line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14l-2-5V7a5 5 0 0 0-10 0v5z"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    key: '<path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>',
    server: '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/>',
    globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>',
    grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
    sparkles: '<path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    'check-circle': '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    'x-circle': '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>',
    'trending-up': '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>'
  };
  function icon(name, size) {
    const p = ICONS[name] || ICONS.info;
    return `<svg class="ico" width="${size || 16}" height="${size || 16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function toast(msg, type) {
    let wrap = document.querySelector('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
    const t = document.createElement('div');
    t.className = 'toast ' + (type || 'success');
    t.innerHTML = icon(type === 'error' ? 'x-circle' : type === 'warning' ? 'warning' : type === 'info' ? 'info' : 'check-circle', 16) + `<span>${esc(msg)}</span>`;
    wrap.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 260); }, 2600);
  }
  function closeTop() { closeModal(); closeDrawer(); }
  function onEsc(fn) { document.addEventListener('keydown', e => { if (e.key === 'Escape') fn(); }); }

  var DRAWER_SIZES = { sm: 400, md: 520, lg: 680, xl: 880, full: 'min(1200px, 92vw)' };
  var MODAL_SIZES = { sm: 420, md: 560, lg: 720, xl: 880, full: 'min(1200px, 92vw)' };
  function sizeOf(v, def, map) {
    if (typeof v === 'string' && map[v] != null) return map[v];
    return v || def;
  }
  function cssSize(v) { return typeof v === 'number' ? v + 'px' : v; }
  function upgradeBtn(u) {
    const label = (u && u.label) || '打开完整详情';
    const href = (u && u.href) || '#';
    return `<a class="drawer-upgrade" href="${href}">${label}${icon('external', 13)}</a>`;
  }

  function modal(cfg) {
    closeModal();
    const ov = document.createElement('div');
    ov.className = 'overlay modal-overlay';
    const mSize = cssSize(sizeOf(cfg.width, 560, MODAL_SIZES));
    const mFull = /min\(/.test(mSize) ? ' modal-full' : '';
    ov.innerHTML = `<div class="modal${mFull}" role="dialog" aria-modal="true" style="width:${mSize}">
      <div class="modal-h"><div class="modal-title">${cfg.title}</div><button class="icon-btn" data-close aria-label="关闭">${icon('x', 18)}</button></div>
      <div class="modal-b">${cfg.body || ''}</div>
      ${cfg.footer === null ? '' : `<div class="modal-f">${cfg.footer || `<button class="btn" data-close>取消</button><button class="btn primary" data-ok>${cfg.okText || '确定'}</button>`}</div>`}
    </div>`;
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add('show'));
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-close]')) closeModal(); });
    const ok = ov.querySelector('[data-ok]');
    if (ok && cfg.onOk) ok.addEventListener('click', () => cfg.onOk(ov, ok));
    document.body.style.overflow = 'hidden';
    if (cfg.onMount) cfg.onMount(ov);
    return ov;
  }
  function closeModal() {
    const ov = document.querySelector('.modal-overlay');
    if (!ov) return;
    ov.classList.remove('show');
    setTimeout(() => ov.remove(), 180);
    if (!document.querySelector('.drawer-overlay')) document.body.style.overflow = '';
  }

  function confirm(cfg) {
    const ov = document.createElement('div');
    ov.className = 'overlay modal-overlay';
    const hold = !!cfg.hold;
    ov.innerHTML = `<div class="modal confirm" role="alertdialog" style="width:${cfg.width || 420}px">
      <div class="confirm-icon ${cfg.danger ? 'danger' : ''}">${icon(cfg.danger ? 'warning' : 'help', 22)}</div>
      <div class="confirm-body"><div class="confirm-title">${cfg.title}</div><div class="confirm-text">${cfg.body || ''}</div></div>
      <div class="modal-f">${cfg.cancelText ? `<button class="btn" data-close>${cfg.cancelText}</button>` : ''}
        <button class="btn ${cfg.danger ? 'danger' : 'primary'} ${hold ? 'hold' : ''}" data-ok>${cfg.okText || '确认'}</button></div>
    </div>`;
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add('show'));
    document.body.style.overflow = 'hidden';
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-close]')) close(); });
    const ok = ov.querySelector('[data-ok]');
    function close() { ov.classList.remove('show'); setTimeout(() => ov.remove(), 180); document.body.style.overflow = ''; }
    ok.addEventListener('click', () => {
      if (hold) { ok._hold(cb); return; }
      cb();
    });
    function cb() { close(); if (cfg.onOk) cfg.onOk(); }
    return ov;
  }

  function hold(btn, done) {
    let raf, start;
    const bar = document.createElement('span'); bar.className = 'hold-bar';
    btn.appendChild(bar);
    function step(ts) {
      if (!start) start = ts;
      const p = Math.min(1, (ts - start) / 1400);
      bar.style.width = (p * 100) + '%';
      if (p < 1) raf = requestAnimationFrame(step);
      else { bar.remove(); btn._holding = false; done(); }
    }
    btn._holding = true;
    raf = requestAnimationFrame(step);
    const cancel = () => { if (!btn._holding) return; cancelAnimationFrame(raf); bar.remove(); btn._holding = false; };
    btn.addEventListener('pointerup', cancel, { once: true });
    btn.addEventListener('pointerleave', cancel, { once: true });
  }
  function attachHold(btn, done) {
    if (!btn || btn._holdBound) return;
    btn._holdBound = true;
    btn.addEventListener('click', e => { e.preventDefault(); hold(btn, done); });
  }

  function drawer(cfg) {
    const inspector = document.getElementById('inspector');
    const body = document.body;
    if (inspector && body.classList.contains('scheme-canvas')) {
      inspector.style.width = cfg.width ? cssSize(sizeOf(cfg.width, 520, DRAWER_SIZES)) : '';
      inspector.innerHTML = `<div class="inspector-h">
          <div><div class="inspector-kicker">${cfg.kicker || '详情'}</div><div class="inspector-title">${cfg.title}</div></div>
          <div class="drawer-ha">${cfg.upgrade ? upgradeBtn(cfg.upgrade) : ''}<button class="icon-btn" data-close aria-label="收起">${icon('x', 18)}</button></div></div>
        <div class="inspector-b">${cfg.body || ''}</div>
        ${cfg.footer ? `<div class="inspector-f">${cfg.footer}</div>` : ''}`;
      body.classList.add('inspector-open');
      inspector.querySelector('[data-close]').addEventListener('click', closeDrawer);
      if (cfg.onMount) cfg.onMount(inspector);
      setTimeout(() => UI.emitResize(), 40);
      return { close: closeDrawer, el: inspector };
    }
    closeDrawer();
    const ov = document.createElement('div');
    ov.className = 'overlay drawer-overlay';
    const size = cssSize(sizeOf(cfg.width, body.classList.contains('scheme-b') ? 680 : 520, DRAWER_SIZES));
    ov.innerHTML = `<aside class="drawer${/min\(/.test(size) ? ' drawer-full' : ''}" style="width:${size}">
      <div class="drawer-h"><div class="drawer-ht"><div class="drawer-kicker">${cfg.kicker || '详情'}</div><div class="drawer-title">${cfg.title}</div></div>
        <div class="drawer-ha">${cfg.upgrade ? upgradeBtn(cfg.upgrade) : ''}<button class="icon-btn" data-close aria-label="关闭">${icon('x', 18)}</button></div></div>
      <div class="drawer-b">${cfg.body || ''}</div>
      ${cfg.footer ? `<div class="drawer-f">${cfg.footer}</div>` : ''}</aside>`;
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add('show'));
    document.body.style.overflow = 'hidden';
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-close]')) closeDrawer(); });
    if (cfg.onMount) cfg.onMount(ov);
    return { close: closeDrawer, el: ov };
  }
  function closeDrawer() {
    const ov = document.querySelector('.drawer-overlay');
    if (ov) { ov.classList.remove('show'); setTimeout(() => ov.remove(), 200); document.body.style.overflow = ''; }
    const ins = document.getElementById('inspector');
    if (ins) document.body.classList.remove('inspector-open');
  }

  function copy(text) {
    const done = () => toast('已复制到剪贴板');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallback());
    } else fallback();
    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('复制失败，请手动选择', 'error'); }
      ta.remove();
    }
  }
  function download(name, content, mime) {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 300);
  }
  function csv(rows, name) {
    const body = rows.map(r => r.map(c => {
      const s = String(c == null ? '' : c);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(',')).join('\n');
    download(name, '\ufeff' + body, 'text/csv;charset=utf-8');
    toast('导出任务已开始，完成后可在通知中心下载');
  }

  function skeleton(page) {
    if (page === 'overview') {
      return `<div class="sk-row">${'<div class="sk sk-kpi"></div>'.repeat(4)}</div>
        <div class="sk-row"><div class="sk sk-chart" style="flex:2"></div><div class="sk sk-chart" style="flex:1"></div></div>
        <div class="sk sk-table"></div>`;
    }
    if (page === 'api' || page === 'logs') return `<div class="sk sk-filter"></div><div class="sk sk-table"></div>`;
    return `<div class="sk sk-banner"></div><div class="sk sk-table"></div>`;
  }
  function boot(host) {
    if (!host) return;
    const old = host.querySelector('.boot-mask');
    if (old) old.remove();
    const mask = document.createElement('div');
    mask.className = 'boot-mask';
    mask.innerHTML = skeleton(document.body.dataset.page);
    host.appendChild(mask);
    setTimeout(() => {
      mask.classList.add('leave');
      setTimeout(() => mask.remove(), 340);
    }, 620);
  }
  function replayBoot() {
    const host = document.getElementById('page-host');
    if (host) { boot(host); toast('已重放首屏加载（约 620ms）', 'info'); }
  }

  function statusTag(s) {
    const map = { '已发布': 'green', '测试': 'orange', '草稿': 'gray', '已下架': 'red', '已归档': 'gray', '启用': 'green', '停用': 'red', '未登记': 'red', '正常': 'green', '失败': 'red', '成功': 'green', '通过': 'green', '不通过': 'red' };
    return `<span class="tag ${map[s] || 'gray'}">${esc(s)}</span>`;
  }
  function empty(title, desc, action) {
    return `<div class="empty"><div class="empty-art"><span></span><span></span><span></span></div>
      <div class="empty-title">${title}</div><div class="empty-desc">${desc || ''}</div>${action || ''}</div>`;
  }
  function errorState(title, desc, retry) {
    return `<div class="error-state"><div class="error-ico">${icon('warning', 20)}</div><div><div class="error-title">${title}</div><div class="error-desc">${desc || ''}</div></div>${retry ? `<button class="btn small" data-retry>${icon('refresh', 14)} 重试</button>` : ''}</div>`;
  }
  function md(text) {
    const lines = esc(text).split('\n');
    let html = '', inList = false;
    lines.forEach(l => {
      if (/^###\s/.test(l)) { html += `<h4>${l.slice(4)}</h4>`; return; }
      if (/^##\s/.test(l)) { html += `<h3>${l.slice(3)}</h3>`; return; }
      if (/^#\s/.test(l)) { html += `<h2>${l.slice(2)}</h2>`; return; }
      if (/^-\s/.test(l)) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${l.slice(2)}</li>`; return; }
      if (inList) { html += '</ul>'; inList = false; }
      if (l.trim()) html += `<p>${l}</p>`;
    });
    if (inList) html += '</ul>';
    return html;
  }
  function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }

  window.UI = {
    icon, toast, modal, closeModal, confirm, drawer, closeDrawer, closeTop, hold, attachHold,
    copy, download, csv, boot, replayBoot, statusTag, empty, errorState, md, el, esc
  };
  window.UI.emitResize = () => window.dispatchEvent(new Event('resize'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeDrawer(); } });
})();
