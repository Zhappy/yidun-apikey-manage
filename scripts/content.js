/* 页面内容层：客户控制台 API Key 管理 / 易盾管理后台 API Key 管理与操作日志 */
(function () {
  const esc = s => UI.esc(s == null ? '' : s);
  const icon = (n, s) => UI.icon(n, s);
  const S = () => Store.get();

  const ACTION = { create: '创建', update: '更新', enable: '启用', disable: '禁用', delete: '删除', copy: '复制' };
  const OP_CUSTOMER = { operator: '陈子昂', operatorType: 'customer', ip: '10.24.18.36' };
  const OP_ADMIN = { operator: '李文博', operatorType: 'admin', ip: '10.8.12.4' };

  /* 客户端 / 后台端各自的筛选状态 */
  const V = { q: '', product: '', status: '' };
  const A = { tab: 'list', q: '', who: '', op: '' };

  /* ---------- 通用片段 ---------- */
  function head(title, sub, actions) {
    return `<div class="page-head">
      <div class="page-head-l"><h1 class="page-title">${title}</h1>${sub ? `<p class="page-sub">${sub}</p>` : ''}</div>
      <div class="page-actions">${actions || ''}</div>
    </div>`;
  }
  function table(heads, rows) {
    return `<div class="table-wrap"><table class="table">
      <thead><tr>${heads.map(h => `<th${h.w ? ` style="width:${h.w}"` : ''}>${h.text}</th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody></table></div>`;
  }
  function foot(total) {
    return `<div class="table-foot"><span class="muted">共 ${total} 条记录</span>
      <div class="pager"><button class="pg" disabled>${icon('chevron-left', 14)}</button><button class="pg on">1</button>
      <button class="pg" disabled>${icon('chevron-right', 14)}</button></div></div>`;
  }
  function loading(btn, done, ms) {
    if (btn._loading) return;
    btn._loading = true;
    const old = btn.innerHTML;
    btn.classList.add('is-loading');
    btn.innerHTML = `<span class="spin"></span>查询中`;
    setTimeout(() => {
      btn._loading = false; btn.classList.remove('is-loading'); btn.innerHTML = old;
      done && done();
    }, ms == null ? 700 : ms);
  }
  function copyText(text, msg) {
    const done = () => UI.toast(msg || '已复制到剪贴板', 'success');
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { UI.toast('复制失败，请手动选择', 'error'); }
      ta.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else fallback();
  }
  function genKey() {
    const hex = '0123456789abcdef'; let s = '';
    for (let i = 0; i < 32; i++) s += hex[Math.floor(Math.random() * 16)];
    return 'ydcli_live_' + s;
  }
  const maskOf = full => full.slice(0, 11) + '••••••••';
  const statusTag = s => `<span class="tag ${s === 'enabled' ? 'green' : 'red'}">${s === 'enabled' ? '启用' : '禁用'}</span>`;
  const sourceTag = s => `<span class="tag ${s === 'admin' ? 'violet' : 'blue'}">${s === 'admin' ? '易盾创建' : '客户创建'}</span>`;
  const identityTag = t => `<span class="tag ${t === 'admin' ? 'violet' : 'blue'}">${t === 'admin' ? '易盾运营' : '客户'}</span>`;
  const isExpired = p => (window.MOCK.expiredProducts || []).includes(p);
  const productChips = ps => `<div class="chip-row">${ps.map(p => isExpired(p)
    ? `<span class="chip expired" title="产品已到期退订，该权限已失效">${esc(p)}<i>已失效</i></span>`
    : `<span class="chip blue">${esc(p)}</span>`).join('')}</div>`;
  function rerender() {
    window.Content.render(document.body.dataset.page, document.getElementById('page-host'));
  }
  function shot() { return new URLSearchParams(location.search).get('view'); }

  /* ---------- 客户控制台 ---------- */
  function apikeyPage() {
    const s = S();
    const keys = s.keys;
    const enabled = keys.filter(k => k.status === 'enabled').length;
    const lastUsed = keys.map(k => k.lastUsed).filter(Boolean).sort().pop() || '—';
    const list = keys.filter(k =>
      (!V.q || k.name.toLowerCase().includes(V.q.toLowerCase())) &&
      (!V.product || k.products.includes(V.product)) &&
      (!V.status || k.status === V.status));

    const rows = list.map(k => `<tr>
      <td><b>${esc(k.name)}</b></td>
      <td><span class="key-cell"><span class="mono key-mask">${esc(k.mask)}</span>
        <button class="icon-btn sm" data-copy="${k.id}" title="复制 API Key" aria-label="复制 API Key">${icon('copy', 14)}</button></span></td>
      <td>${productChips(k.products)}</td>
      <td>${statusTag(k.status)}</td>
      <td>${k.lastUsed ? `${esc(k.lastUsed)}<div class="muted small-ip">${esc(k.lastIp)}</div>` : '—'}</td>
      <td>${esc(k.createdAt)}</td>
      <td class="ops"><button class="link" data-edit="${k.id}">编辑</button>
        <button class="link" data-toggle="${k.id}">${k.status === 'enabled' ? '禁用' : '启用'}</button>
        <button class="link danger" data-del="${k.id}">删除</button></td>
    </tr>`).join('') || `<tr><td colspan="7">${UI.empty('没有符合条件的 API Key', '调整筛选条件，或创建一个新的 API Key')}</td></tr>`;

    return `${head('API Key 管理', `共 ${keys.length} 个 Key · 启用 ${enabled} 个 · 最近调用 ${lastUsed}`,
      `<button class="btn primary" data-act="create">${icon('plus', 15)} 创建 API Key</button>`)}
    <div class="content">
      <div class="alert info" data-span="12">${icon('warning', 16)}<div>API Key 管理仅主账号可用，子账号不可见。每个 Key 可绑定账号下已开通的产品，用于调用易盾 CLI。</div></div>
      <div class="card mini" data-span="3"><div class="mini-k">API Key 总数</div><div class="mini-k"><b>${keys.length}</b><small>个</small></div></div>
      <div class="card mini" data-span="3"><div class="mini-k">启用中</div><div class="mini-k"><b>${enabled}</b><small>个</small></div></div>
      <div class="card mini" data-span="3"><div class="mini-k">已禁用</div><div class="mini-k"><b>${keys.length - enabled}</b><small>个</small></div></div>
      <div class="card mini" data-span="3"><div class="mini-k">近 7 天调用</div><div class="mini-k"><b>1,284</b><small>次</small></div></div>
      <div class="card" data-span="12">
        <div class="card-head">
          <div><div class="card-title">API Key 列表</div><div class="card-sub">按名称、产品权限与状态筛选</div></div>
          <div class="filter-bar">
            <label class="field inline"><span>搜索</span><input id="f-q" placeholder="按名称搜索" value="${esc(V.q)}"></label>
            <select id="f-product"><option value="">全部产品</option>${Store.products.map(p => `<option${V.product === p ? ' selected' : ''}>${p}</option>`).join('')}</select>
            <select id="f-status"><option value="">全部状态</option><option value="enabled"${V.status === 'enabled' ? ' selected' : ''}>启用</option><option value="disabled"${V.status === 'disabled' ? ' selected' : ''}>禁用</option></select>
            <button class="btn small" data-act="query">查询</button>
            <button class="btn small ghost" data-act="reset">重置</button>
          </div>
        </div>
        <div class="card-body flush">${table([
          { text: '名称' }, { text: 'API Key' }, { text: '绑定产品权限' }, { text: '状态', w: '84px' },
          { text: '最近使用', w: '170px' }, { text: '创建时间', w: '150px' }, { text: '操作', w: '150px' }
        ], rows)}${foot(list.length)}</div>
      </div>
    </div>`;
  }

  function productPicker(id, bound) {
    return `<div class="chip-row" id="${id}">${Store.products.map(p => {
      if (isExpired(p)) {
        const keep = (bound || []).includes(p);
        return `<label class="chk chip-chk expired" title="产品已到期退订，该权限已失效"><input type="checkbox" value="${p}" disabled${keep ? ' checked' : ''}>${p}<i>已失效</i></label>`;
      }
      return `<label class="chk chip-chk"><input type="checkbox" value="${p}">${p}</label>`;
    }).join('')}</div>`;
  }
  function pickedProducts(host) {
    return Array.from(host.querySelectorAll('input[type=checkbox]:checked')).map(i => i.value);
  }
  function markErr(host, sel, msg) {
    const n = host.querySelector(sel);
    if (n) n.textContent = msg || '';
    return !msg;
  }

  function openCreate() {
    UI.modal({
      title: '创建 API Key', width: 'md', okText: '创建',
      body: `<div class="field"><span>名称 <i class="req">*</i></span>
        <input id="ck-name" maxlength="30" placeholder="例如：生产环境、Claude Code">
        <div class="field-err" id="ck-name-err"></div></div>
      <div class="field" style="margin-top:14px"><span>绑定产品权限 <i class="req">*</i></span>
        ${productPicker('ck-products')}
        <div class="field-err" id="ck-prod-err"></div></div>
      <div class="alert info" style="margin-top:16px">${icon('warning', 16)}<div>API Key 用于调用易盾 CLI，请妥善保管，避免泄露。创建后可随时在列表中复制或禁用。</div></div>`,
      onOk(ov) {
        const name = ov.querySelector('#ck-name').value.trim();
        const ps = pickedProducts(ov.querySelector('#ck-products'));
        const okName = markErr(ov, '#ck-name-err', name ? '' : '请输入 API Key 名称');
        const okProd = markErr(ov, '#ck-prod-err', ps.length ? '' : '请至少选择一个产品');
        if (!okName || !okProd) return;
        const s = S();
        const full = genKey();
        const k = { id: 'k_' + Date.now(), name, full, mask: maskOf(full), products: ps, status: 'enabled', source: 'customer', lastUsed: '', lastIp: '', createdAt: nowStr() };
        s.keys.unshift(k);
        Store.log(s, Object.assign({ action: 'create', target: name, content: `创建 API Key「${name}」，绑定产品：${ps.join('、')}` }, OP_CUSTOMER));
        UI.closeModal();
        openCreated(k);
        rerender();
      }
    });
  }

  function openCreated(k) {
    UI.modal({
      title: 'API Key 创建成功', width: 'md',
      body: `<div class="alert success">${icon('check', 16)}<div>请复制并妥善保管该 Key，可用于调用易盾 CLI。</div></div>
        <div class="field" style="margin-top:14px"><span>API Key</span>
          <div class="key-full"><code class="mono">${esc(k.full)}</code>
            <button class="btn small" data-copy-full="${esc(k.full)}">${icon('copy', 14)} 复制</button></div></div>
        <div class="field" style="margin-top:12px"><span>名称</span><b class="plain">${esc(k.name)}</b></div>
        <div class="field" style="margin-top:8px"><span>绑定产品权限</span>${productChips(k.products)}</div>
        <p class="muted" style="margin:14px 0 0">后续可在 API Key 列表中随时复制。</p>`,
      footer: `<button class="btn primary" data-close>完成</button>`,
      onMount(ov) {
        ov.querySelector('[data-copy-full]').addEventListener('click', e => {
          copyText(e.currentTarget.dataset.copyFull, 'API Key 已复制到剪贴板');
          const s = S();
          Store.log(s, Object.assign({ action: 'copy', target: k.name, content: `复制 API Key「${k.name}」` }, OP_CUSTOMER));
        });
      }
    });
  }

  function openEdit(k) {
    UI.drawer({
      title: '编辑 API Key', kicker: k.mask, width: 'md',
      body: `<div class="field"><span>名称 <i class="req">*</i></span>
        <input id="ed-name" maxlength="30" value="${esc(k.name)}"><div class="field-err" id="ed-name-err"></div></div>
      <div class="field" style="margin-top:14px"><span>绑定产品权限 <i class="req">*</i></span>
        <div class="chip-row" id="ed-products">${Store.products.map(p => {
          const bound = k.products.includes(p);
          if (isExpired(p)) return `<label class="chk chip-chk expired" title="产品已到期退订，该权限已失效"><input type="checkbox" value="${p}" disabled${bound ? ' checked' : ''}>${p}<i>已失效</i></label>`;
          return `<label class="chk chip-chk"><input type="checkbox" value="${p}"${bound ? ' checked' : ''}>${p}</label>`;
        }).join('')}</div>
        <div class="field-err" id="ed-prod-err"></div></div>
      <div class="alert info" style="margin-top:16px">${icon('warning', 16)}<div>调整产品权限后，该 Key 仅可调用所选产品的易盾 CLI 能力。</div></div>`,
      footer: `<button class="btn" data-close>取消</button><button class="btn primary" id="ed-save">保存</button>`,
      onMount(ov) {
        ov.querySelector('#ed-save').addEventListener('click', () => {
          const name = ov.querySelector('#ed-name').value.trim();
          const ps = pickedProducts(ov.querySelector('#ed-products'));
          const okName = markErr(ov, '#ed-name-err', name ? '' : '请输入 API Key 名称');
          const okProd = markErr(ov, '#ed-prod-err', ps.length ? '' : '请至少选择一个产品');
          if (!okName || !okProd) return;
          const s = S();
          const cur = s.keys.find(x => x.id === k.id);
          const changes = [];
          if (cur.name !== name) { changes.push(`名称「${cur.name}」改为「${name}」`); cur.name = name; }
          if (cur.products.join() !== ps.join()) { changes.push(`产品权限调整为：${ps.join('、')}`); cur.products = ps; }
          if (changes.length) {
            Store.log(s, Object.assign({ action: 'update', target: name, content: `更新 API Key「${name}」：${changes.join('；')}` }, OP_CUSTOMER));
            UI.toast('已保存', 'success');
          } else UI.toast('未做任何修改', 'info');
          UI.closeDrawer();
          rerender();
        });
      }
    });
  }

  function toggleKey(k) {
    const s = S();
    const cur = s.keys.find(x => x.id === k.id);
    const next = cur.status === 'enabled' ? 'disabled' : 'enabled';
    const act = next === 'enabled' ? 'enable' : 'disable';
    const run = () => {
      cur.status = next;
      Store.log(s, Object.assign({ action: act, target: cur.name, content: `${ACTION[act]} API Key「${cur.name}」` }, OP_CUSTOMER));
      UI.toast(`已${ACTION[act]}「${cur.name}」`, 'success');
      rerender();
    };
    if (act === 'disable') {
      UI.confirm({ title: '禁用 API Key', danger: true, okText: '确认禁用',
        body: `<p class="confirm-p">禁用后，使用「${esc(cur.name)}」的调用将立即失败。可随时重新启用。</p>`, onOk: run });
    } else {
      UI.confirm({ title: '启用 API Key', okText: '确认启用',
        body: `<p class="confirm-p">启用后，使用「${esc(cur.name)}」的调用将立即恢复，请确认其产品权限与使用方均已就绪。</p>`, onOk: run });
    }
  }

  function deleteKey(k) {
    UI.confirm({
      title: '删除 API Key', danger: true, okText: '确认删除',
      body: `<p class="confirm-p">删除后，「${esc(k.name)}」将永久失效且不可恢复，使用该 Key 的调用会立即失败。</p>`,
      onOk() {
        const s = S();
        s.keys = s.keys.filter(x => x.id !== k.id);
        Store.log(s, Object.assign({ action: 'delete', target: k.name, content: `删除 API Key「${k.name}」` }, OP_CUSTOMER));
        UI.toast('已删除', 'success');
        rerender();
      }
    });
  }

  function mountApikey(root) {
    root.querySelector('[data-act="create"]').addEventListener('click', openCreate);
    const q = root.querySelector('#f-q');
    q.addEventListener('input', () => { V.q = q.value.trim(); });
    root.querySelector('#f-product').addEventListener('change', e => { V.product = e.target.value; });
    root.querySelector('#f-status').addEventListener('change', e => { V.status = e.target.value; });
    root.querySelector('[data-act="query"]').addEventListener('click', e => loading(e.currentTarget, rerender, 650));
    root.querySelector('[data-act="reset"]').addEventListener('click', e => {
      V.q = ''; V.product = ''; V.status = '';
      loading(e.currentTarget, rerender, 500);
    });
    root.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => {
      const k = S().keys.find(x => x.id === b.dataset.copy);
      copyText(k.full, 'API Key 已复制到剪贴板');
      const s = S();
      Store.log(s, Object.assign({ action: 'copy', target: k.name, content: `复制 API Key「${k.name}」` }, OP_CUSTOMER));
    }));
    root.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => {
      const k = S().keys.find(x => x.id === b.dataset.edit);
      if (k) openEdit(k);
    }));
    root.querySelectorAll('[data-toggle]').forEach(b => b.addEventListener('click', () => {
      const k = S().keys.find(x => x.id === b.dataset.toggle);
      if (k) toggleKey(k);
    }));
    root.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      const k = S().keys.find(x => x.id === b.dataset.del);
      if (k) deleteKey(k);
    }));
    const v = shot();
    if (v === 'create') setTimeout(openCreate, 80);
    if (v === 'created') setTimeout(() => openCreated(S().keys[0]), 80);
  }

  /* ---------- 易盾管理后台 ---------- */
  function adminPage() {
    const s = S();
    const c = s.customer;
    const keys = s.keys;
    return `${head(c.name, `账号 ${c.account} · 账号ID ${c.accountId} · API Key ${keys.length} 个`,
      `<button class="btn" data-act="back">${icon('arrow-left', 15)} 返回客户列表</button>
       <button class="btn primary" data-act="admin-create">${icon('plus', 15)} 代创建 Key</button>`)}
    <div class="content">
      <div class="card" data-span="12">
        <div class="card-head"><div><div class="card-title">客户信息</div><div class="card-sub">最近更新 2026-12-11 10:42</div></div>
          <span class="tag green">服务中</span></div>
        <div class="card-body"><div class="kv">
          <div><span>客户名称</span><b class="plain">${esc(c.name)}</b></div>
          <div><span>主账号</span><b>${esc(c.owner)}</b></div>
          <div><span>登录账号</span><b>${esc(c.account)}</b></div>
          <div><span>账号 ID</span><b>${esc(c.accountId)}</b></div>
        </div></div>
      </div>
      <div class="card pad0" data-span="12">
        <div class="tabs" style="padding:0 20px">
          <button class="tab" data-outer="base">基本信息</button>
          <button class="tab" data-outer="product">产品开通</button>
          <button class="tab on" data-outer="apikey">API Key 管理</button>
          <button class="tab" data-outer="calllog">调用日志</button>
        </div>
        ${A.tab === 'logs' ? logsPanel() : listPanel()}
      </div>
    </div>`;
  }

  function listPanel() {
    const s = S();
    const list = s.keys.filter(k =>
      (!A.q || k.name.toLowerCase().includes(A.q.toLowerCase())) &&
      (!A.product || k.products.includes(A.product)));
    const rows = list.map(k => `<tr>
      <td><b>${esc(k.name)}</b></td>
      <td><span class="mono key-mask">${esc(k.mask)}</span></td>
      <td>${sourceTag(k.source)}</td>
      <td>${productChips(k.products)}</td>
      <td>${statusTag(k.status)}</td>
      <td>${k.lastUsed ? `${esc(k.lastUsed)}<div class="muted small-ip">${esc(k.lastIp)}</div>` : '—'}</td>
      <td>${esc(k.createdAt)}</td>
      <td class="ops"><button class="link" data-toggle="${k.id}">${k.status === 'enabled' ? '禁用' : '启用'}</button>
        <button class="link danger" data-del="${k.id}">删除</button></td>
    </tr>`).join('') || `<tr><td colspan="8">${UI.empty('没有符合条件的 API Key', '调整筛选条件，或为客户代创建一个 Key')}</td></tr>`;

    return `<div class="card-head" style="padding:14px 20px 0">
        <div class="tabs small" style="padding:0;border:0">
          <button class="tab${A.tab === 'list' ? ' on' : ''}" data-sub="list">API Key 列表</button>
          <button class="tab${A.tab === 'logs' ? ' on' : ''}" data-sub="logs">操作日志</button>
        </div>
        <div class="filter-bar">
          <label class="field inline"><span>搜索</span><input id="a-q" placeholder="按名称搜索" value="${esc(A.q)}"></label>
          <select id="a-product"><option value="">全部产品</option>${Store.products.map(p => `<option${A.product === p ? ' selected' : ''}>${p}</option>`).join('')}</select>
          <button class="btn small" data-act="a-query">查询</button>
          <button class="btn small ghost" data-act="a-reset">重置</button>
        </div>
      </div>
      <div class="card-body flush">${table([
        { text: '名称' }, { text: 'API Key' }, { text: '来源', w: '96px' }, { text: '绑定产品权限' },
        { text: '状态', w: '84px' }, { text: '最近使用', w: '170px' }, { text: '创建时间', w: '150px' }, { text: '操作', w: '120px' }
      ], rows)}${foot(list.length)}</div>`;
  }

  function logsPanel() {
    const s = S();
    const list = s.logs.filter(l =>
      (!A.q || (l.content + l.operator + l.target).toLowerCase().includes(A.q.toLowerCase())) &&
      (!A.who || l.operatorType === A.who) &&
      (!A.op || l.action === A.op));
    const rows = list.map(l => `<tr data-log="${l.id}">
      <td class="mono">${esc(l.time)}</td>
      <td>${esc(l.operator)}</td>
      <td>${identityTag(l.operatorType)}</td>
      <td>${esc(l.content)}</td>
      <td class="reason-cell">${l.reason ? esc(l.reason) : '<span class="muted">—</span>'}</td>
      <td class="mono">${esc(l.ip || '—')}</td>
    </tr>`).join('') || `<tr><td colspan="6">${UI.empty('没有符合条件的操作日志', '调整筛选条件后重试')}</td></tr>`;

    return `<div class="card-head" style="padding:14px 20px 0">
        <div class="tabs small" style="padding:0;border:0">
          <button class="tab${A.tab === 'list' ? ' on' : ''}" data-sub="list">API Key 列表</button>
          <button class="tab${A.tab === 'logs' ? ' on' : ''}" data-sub="logs">操作日志</button>
        </div>
        <div class="filter-bar">
          <label class="field inline"><span>搜索</span><input id="a-q" placeholder="搜索操作人 / 内容" value="${esc(A.q)}"></label>
          <select id="a-who"><option value="">全部身份</option><option value="customer"${A.who === 'customer' ? ' selected' : ''}>客户</option><option value="admin"${A.who === 'admin' ? ' selected' : ''}>易盾运营</option></select>
          <select id="a-op"><option value="">全部操作类型</option>${Object.keys(ACTION).map(a => `<option value="${a}"${A.op === a ? ' selected' : ''}>${ACTION[a]}</option>`).join('')}</select>
          <button class="btn small" data-act="a-query">查询</button>
          <button class="btn small ghost" data-act="a-reset">重置</button>
        </div>
      </div>
      <div class="card-body flush">${table([
        { text: '时间', w: '150px' }, { text: '操作人', w: '110px' }, { text: '身份', w: '96px' },
        { text: '操作内容' }, { text: '操作原因', w: '260px' }, { text: '来源 IP', w: '120px' }
      ], rows)}${foot(list.length)}</div>`;
  }

  /* 后台对客户 Key 的操作：统一二次确认（勾选已沟通 + 原因必填） */
  function adminConfirm(k, act) {
    const s = S();
    const cur = s.keys.find(x => x.id === k.id);
    const label = ACTION[act];
    const danger = act === 'delete' || act === 'disable';
    UI.modal({
      title: `${label} API Key`, width: 'lg', okText: `确认${label}`,
      body: `<div class="alert warning">${icon('warning', 16)}<div>你正在操作客户创建的 API Key，执行后客户的调用会立即受影响。请确认已与客户沟通一致。</div></div>
        <div class="dl" style="margin:14px 0">
          <span>API Key 名称</span><b>${esc(cur.name)}</b>
          <span>API Key</span><b class="mono">${esc(cur.mask)}</b>
          <span>绑定产品</span><b>${cur.products.map(esc).join('、')}</b>
          <span>当前状态</span><b>${cur.status === 'enabled' ? '启用' : '禁用'}</b>
        </div>
        <label class="chk"><input type="checkbox" id="cf-chk"> 我已与客户沟通一致，确认执行该操作</label>
        <div class="field-err" id="cf-chk-err"></div>
        <div class="field" style="margin-top:14px"><span>操作原因 <i class="req">*</i></span>
          <textarea id="cf-reason" rows="3" placeholder="请填写操作原因，将保存到操作日志"></textarea>
          <div class="field-err" id="cf-reason-err"></div></div>`,
      footer: `<button class="btn" data-close>取消</button><button class="btn ${danger ? 'danger' : 'primary'}" data-ok>确认${label}</button>`,
      onOk(ov) {
        const chk = ov.querySelector('#cf-chk').checked;
        const reason = ov.querySelector('#cf-reason').value.trim();
        const okChk = markErr(ov, '#cf-chk-err', chk ? '' : '请先确认已与客户沟通一致');
        const okReason = markErr(ov, '#cf-reason-err', reason ? '' : '请填写操作原因');
        if (!okChk || !okReason) return;
        if (act === 'delete') s.keys = s.keys.filter(x => x.id !== cur.id);
        else cur.status = act === 'disable' ? 'disabled' : 'enabled';
        Store.log(s, Object.assign({ action: act, target: cur.name, content: `${label} API Key「${cur.name}」`, reason }, OP_ADMIN));
        UI.closeModal();
        UI.toast(`已${label}「${cur.name}」`, 'success');
        rerender();
      }
    });
  }

  function openAdminCreate() {
    UI.modal({
      title: '代客户创建 API Key', width: 'md', okText: '创建',
      body: `<div class="alert info">${icon('warning', 16)}<div>将由易盾运营代客户创建 API Key，创建后客户可在官网控制台查看与管理。</div></div>
        <div class="field" style="margin-top:14px"><span>名称 <i class="req">*</i></span>
          <input id="ac-name" maxlength="30" placeholder="例如：内部联调"><div class="field-err" id="ac-name-err"></div></div>
        <div class="field" style="margin-top:14px"><span>绑定产品权限 <i class="req">*</i></span>
          ${productPicker('ac-products')}<div class="field-err" id="ac-prod-err"></div></div>
        <div class="field" style="margin-top:14px"><span>操作原因</span>
          <textarea id="ac-reason" rows="2" placeholder="选填，例如：工单 #20261211-036 代客户开通联调环境"></textarea></div>`,
      onOk(ov) {
        const name = ov.querySelector('#ac-name').value.trim();
        const ps = pickedProducts(ov.querySelector('#ac-products'));
        const reason = ov.querySelector('#ac-reason').value.trim();
        const okName = markErr(ov, '#ac-name-err', name ? '' : '请输入 API Key 名称');
        const okProd = markErr(ov, '#ac-prod-err', ps.length ? '' : '请至少选择一个产品');
        if (!okName || !okProd) return;
        const s = S();
        const full = genKey();
        s.keys.unshift({ id: 'k_' + Date.now(), name, full, mask: maskOf(full), products: ps, status: 'enabled', source: 'admin', lastUsed: '', lastIp: '', createdAt: nowStr() });
        Store.log(s, Object.assign({ action: 'create', target: name, content: `创建 API Key「${name}」，绑定产品：${ps.join('、')}`, reason }, OP_ADMIN));
        UI.closeModal();
        UI.toast('已为客户创建 API Key', 'success');
        rerender();
      }
    });
  }

  function openLog(l) {
    UI.drawer({
      title: '操作日志详情', kicker: l.id, width: 'md',
      body: `<div class="dl">
          <span>日志编号</span><b class="mono">${esc(l.id)}</b>
          <span>操作时间</span><b class="mono">${esc(l.time)}</b>
          <span>操作人账号</span><b>${esc(l.operator)}</b>
          <span>操作人身份</span><b>${identityTag(l.operatorType)}</b>
          <span>操作类型</span><b>${ACTION[l.action] || l.action}</b>
          <span>操作对象</span><b>${esc(l.target)}</b>
          <span>来源 IP</span><b class="mono">${esc(l.ip || '—')}</b>
        </div>
        <div class="field" style="margin-top:18px"><span>操作内容</span><div class="box">${esc(l.content)}</div></div>
        <div class="field" style="margin-top:12px"><span>操作原因</span><div class="box">${l.reason ? esc(l.reason) : '<span class="muted">未填写</span>'}</div></div>`,
      footer: `<button class="btn" data-close>关闭</button>`
    });
  }

  function mountAdmin(root) {
    root.querySelector('[data-act="back"]').addEventListener('click', () => UI.toast('演示占位：返回客户列表', 'info'));
    root.querySelector('[data-act="admin-create"]').addEventListener('click', openAdminCreate);
    root.querySelectorAll('[data-outer]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.outer !== 'apikey') UI.toast('演示占位：该页签不在本次原型范围', 'info');
    }));
    root.querySelectorAll('[data-sub]').forEach(b => b.addEventListener('click', () => {
      A.tab = b.dataset.sub; A.q = ''; A.who = ''; A.op = ''; A.product = '';
      rerender();
    }));
    const q = root.querySelector('#a-q');
    if (q) q.addEventListener('input', () => { A.q = q.value.trim(); });
    const prod = root.querySelector('#a-product');
    if (prod) prod.addEventListener('change', e => { A.product = e.target.value; });
    const who = root.querySelector('#a-who');
    if (who) who.addEventListener('change', e => { A.who = e.target.value; });
    const op = root.querySelector('#a-op');
    if (op) op.addEventListener('change', e => { A.op = e.target.value; });
    root.querySelectorAll('[data-act="a-query"]').forEach(b => b.addEventListener('click', e => loading(e.currentTarget, rerender, 650)));
    root.querySelectorAll('[data-act="a-reset"]').forEach(b => b.addEventListener('click', e => {
      A.q = ''; A.product = ''; A.who = ''; A.op = '';
      loading(e.currentTarget, rerender, 500);
    }));
    root.querySelectorAll('[data-toggle]').forEach(b => b.addEventListener('click', () => {
      const k = S().keys.find(x => x.id === b.dataset.toggle);
      if (k) adminConfirm(k, k.status === 'enabled' ? 'disable' : 'enable');
    }));
    root.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      const k = S().keys.find(x => x.id === b.dataset.del);
      if (k) adminConfirm(k, 'delete');
    }));
    root.querySelectorAll('[data-log]').forEach(tr => tr.addEventListener('click', () => {
      const l = S().logs.find(x => x.id === tr.dataset.log);
      if (l) openLog(l);
    }));
    const v = shot();
    if (v === 'logs' && A.tab !== 'logs') { A.tab = 'logs'; rerender(); }
    if (v === 'confirm') {
      const k = S().keys.find(x => x.id === 'k_002' && x.status === 'enabled') || S().keys[0];
      setTimeout(() => adminConfirm(k, 'disable'), 120);
    }
  }

  function nowStr() {
    const d = new Date(), p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }


  /* ---------- 客户控制台：易盾 CLI（落地介绍页，cl- 前缀与框架样式隔离） ---------- */
  const CLI_CMDS = {
    prompt: '帮我安装易盾CLI：https://open.dun.163.com/cli/install',
    shell: 'curl -fsSL https://open.dun.163.com/cli/install.sh | bash',
    brew: 'brew install yidun/tap/ydcli',
    win: 'irm https://open.dun.163.com/cli/install.ps1 | iex',
    version: 'ydcli --version',
    config: 'ydcli config set apikey <你的 API Key>',
    first: 'ydcli risk query --product 王者荣耀 --date 2026-12-13'
  };
  const CLI_TAB = { t: 'agent' };

  function cliPage() {
    const agents = ['Claude Code', 'Cursor', 'Codex', 'Trae', 'Qoder', '企业自研 Agent'];
    const copyBtn = t => `<button class="cl-copy" data-cli-copy="${esc(t)}" title="复制">${icon('copy', 13)}</button>`;
    const cmdRow = c => `<div class="cl-cmd"><code>${esc(c)}</code>${copyBtn(c)}</div>`;

    return `<div class="cl-root">
      <section class="cl-hero">
        <div class="cl-hero-l">
          <h1>一行命令<br>把<em>智能风控</em>带进你的 Agent</h1>
          <p class="cl-sub">易盾CLI 是网易易盾面向客户的统一命令行入口。在终端或 AI Agent 中即可查询过检数据、导出风险明细、生成风险报告——无需登录控制台。</p>
          <div class="cl-acts">
            <a class="cl-btn red" href="#cl-install" data-cli-scroll="#cl-install">立即安装</a>
            <button class="cl-btn line" data-cli-doc="使用指南">查看使用指南</button>
          </div>
          <div class="cl-meta"><span>macOS</span><span>Linux</span><span>Windows</span><span>支持范围：智能风控</span></div>
        </div>
        <div class="cl-term">
          <div class="cl-term-bar"><i></i><i></i><i></i><span>ydcli — zsh</span></div>
          <pre class="cl-term-body"><span class="p">$</span> <span class="hl">ydcli risk query</span> --product 王者荣耀 --date 2026-12-13
<span class="ok">✓ 鉴权成功</span> <span class="dim">· API Key「生产环境」</span>
<span class="ok">✓ 查询完成</span> <span class="dim">· 过检 12,842 条 / 命中 316 条</span>

<span class="p">$</span> <span class="hl">ydcli report daily</span> --date 2026-12-13
<span class="ok">✓ 风险报告已生成</span> <span class="dim">· risk-report-20261213.pdf</span>

<span class="p">$</span> <span class="hl">ydcli data export</span> --product 阴阳师 --type hit --date 2026-12-13
<span class="ok">✓ 导出任务已创建</span> <span class="dim">· 命中明细 1,024 条，完成后将通知下载</span>
<span class="cur">▍</span></pre>
        </div>
      </section>

      <section class="cl-sec" id="cl-install">
        <div class="cl-sec-head">
          <span class="cl-sec-tag">安装</span>
          <h2>两种安装方式，一分钟接入</h2>
          <p>把安装交给你的 Agent，或者自己动手——都可以</p>
        </div>
        <div class="cl-seg-wrap">
          <div class="cl-seg">
            <button class="${CLI_TAB.t === 'agent' ? 'on' : ''}" data-cli-tab="agent">通过 Agent 安装</button>
            <button class="${CLI_TAB.t === 'manual' ? 'on' : ''}" data-cli-tab="manual">手动安装</button>
          </div>
        </div>
        <div class="cl-card ${CLI_TAB.t === 'agent' ? '' : 'cl-hide'}">
          <div class="cl-cmd-label">复制以下命令到 AGENT 对话</div>
          ${cmdRow(CLI_CMDS.prompt)}
          <div class="cl-cmd-label">支持所有主流 AI AGENT 工具</div>
          <div class="cl-chips">${agents.map(a => `<span class="cl-chip">${a}</span>`).join('')}</div>
          <div class="cl-tip">${icon('info', 15)}<span>配置完成后，重启你的 Agent 客户端，即可用自然语言查询过检数据、导出明细、生成风险报告。</span></div>
        </div>
        <div class="cl-card ${CLI_TAB.t === 'manual' ? '' : 'cl-hide'}">
          <div class="cl-cmd-label">macOS / LINUX（一键脚本）</div>${cmdRow(CLI_CMDS.shell)}
          <div class="cl-cmd-label">macOS（HOMEBREW）</div>${cmdRow(CLI_CMDS.brew)}
          <div class="cl-cmd-label">WINDOWS（POWERSHELL）</div>${cmdRow(CLI_CMDS.win)}
          <div class="cl-cmd-label">验证安装</div>${cmdRow(CLI_CMDS.version)}
        </div>
      </section>

      <section class="cl-sec white">
        <div class="cl-sec-head">
          <span class="cl-sec-tag">能力</span>
          <h2>风控数据，开口即得</h2>
          <p>首期接入智能风控 SKU，其他 SKU 能力将陆续集成到同一 CLI</p>
        </div>
        <div class="cl-feat-grid">
          ${[['search', '过检数据查询', '按产品、时间范围查询智能风控过检与命中明细，支持分页拉取。'],
             ['download', '风险明细导出', '明细数据异步导出 CSV，任务制生成与下载。'],
             ['trending-up', 'T+1 统计', '按日聚合的过检、命中与拦截统计，快速掌握大盘。'],
             ['file', '风险报告生成', '一句话生成日 / 周风险分析报告，Agent 可直接调用。']]
            .map(f => `<div class="cl-feat"><span class="cl-ico">${icon(f[0], 18)}</span><b>${f[1]}</b><p>${f[2]}</p></div>`).join('')}
        </div>
        <p class="cl-feat-note">支持范围：<b>智能风控</b></p>
      </section>

      <section class="cl-sec dark">
        <div class="cl-sec-head">
          <span class="cl-sec-tag">快速上手</span>
          <h2>三步，完成首次调用</h2>
        </div>
        <div class="cl-steps">
          <div class="cl-step"><span class="cl-step-n">01</span><h4>创建 API Key</h4>
            <p>在顶栏「API Key 管理」创建 Key，并绑定已开通的产品权限。</p>
            <a href="index.html">前往 API Key 管理 →</a></div>
          <div class="cl-step"><span class="cl-step-n">02</span><h4>安装并配置</h4>
            <p>选择上方任一方式安装，然后写入调用凭证。</p>${cmdRow(CLI_CMDS.config)}</div>
          <div class="cl-step"><span class="cl-step-n">03</span><h4>运行第一个命令</h4>
            <p>验证连通性，返回过检与命中统计即接入成功。</p>${cmdRow(CLI_CMDS.first)}</div>
        </div>
      </section>

      <section class="cl-sec">
        <div class="cl-sec-head">
          <span class="cl-sec-tag">安全</span>
          <h2>企业级安全设计</h2>
        </div>
        <div class="cl-safe-grid">
          ${[['key', 'API Key 鉴权', '所有调用均需携带 API Key，Key 即调用凭证。'],
             ['shield', '产品级权限', '可调用范围不超过已开通产品，越权即拒。'],
             ['list', '全程可审计', '调用日志与操作日志完整留存，随时追溯。'],
             ['zap', '一键禁用', 'Key 泄露或停用即刻生效，损失止于当下。']]
            .map(x => `<div class="cl-safe"><span class="cl-ico round">${icon(x[0], 18)}</span><b>${x[1]}</b><p>${x[2]}</p></div>`).join('')}
        </div>
      </section>

      <section class="cl-sec" style="padding-top:0">
        <div class="cl-cta">
          <h2>现在开始，用一行命令接入易盾</h2>
          <p>使用指南 · 更新日志 · 常见问题 · 提交工单</p>
          <div class="cl-acts center">
            <a class="cl-btn white" href="#cl-install" data-cli-scroll="#cl-install">立即安装</a>
            ${['使用指南', '更新日志', '常见问题', '提交工单'].map(d => `<button class="cl-btn line-w" data-cli-doc="${d}">${d}</button>`).join('')}
          </div>
        </div>
      </section>
    </div>`;
  }

  function mountCli(root) {
    root.querySelectorAll('[data-cli-tab]').forEach(b => b.addEventListener('click', () => {
      CLI_TAB.t = b.dataset.cliTab;
      window.Content.render('cli', document.getElementById('page-host'));
    }));
    root.querySelectorAll('[data-cli-copy]').forEach(b => b.addEventListener('click', () =>
      copyText(b.dataset.cliCopy, '已复制到剪贴板')));
    root.querySelectorAll('[data-cli-doc]').forEach(b => b.addEventListener('click', () =>
      UI.toast(`「${b.dataset.cliDoc}」为演示占位入口`, 'info')));
    root.querySelectorAll('[data-cli-scroll]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      const el = root.querySelector(a.dataset.cliScroll);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
  }

  const PAGES = { apikey: apikeyPage, admin: adminPage, cli: cliPage };
  const MOUNTS = { apikey: mountApikey, admin: mountAdmin, cli: mountCli };

  window.Content = {
    render(page, host) {
      host.innerHTML = PAGES[page]();
      if (MOUNTS[page]) MOUNTS[page](host);
      window.dispatchEvent(new Event('resize'));
    }
  };

  /* 双端切换与重置演示数据已移至顶栏「原型演示」（见 scripts/core/shell.js） */
})();
