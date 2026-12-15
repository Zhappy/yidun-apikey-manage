/* 演示数据层：客户 / 易盾双端共用一份可变状态（localStorage），操作后双端同步。 */
(function () {
  const PRODUCTS = ['王者荣耀', '阴阳师', '梦幻西游'];

  const SEED = {
    customer: {
      name: '深圳星辉互动娱乐有限公司',
      account: 'xinghui_ops',
      accountId: '10086042',
      owner: '陈子昂',
      products: PRODUCTS.slice()
    },
    keys: [
      { id: 'k_001', name: '生产环境', full: 'ydcli_live_7f3a9c2e51b84d08a6f3e9d0c7b2a14e', mask: 'ydcli_7f3a••••••••', products: ['王者荣耀', '阴阳师'], status: 'enabled', source: 'customer', lastUsed: '2026-12-11 10:42', lastIp: '10.24.18.36', createdAt: '2026-12-08 11:20' },
      { id: 'k_002', name: 'Claude Code', full: 'ydcli_live_c91b4a7e02d64f0ab1c35d8e9f02a6d3', mask: 'ydcli_c91b••••••••', products: ['王者荣耀', '梦幻西游'], status: 'enabled', source: 'customer', lastUsed: '2026-12-11 09:17', lastIp: '10.24.18.36', createdAt: '2026-12-06 09:17' },
      { id: 'k_003', name: '临时测试', full: 'ydcli_live_42de88b1f30c47e5a9d6c1b2f7e30915', mask: 'ydcli_42de••••••••', products: ['阴阳师'], status: 'disabled', source: 'customer', lastUsed: '', lastIp: '', createdAt: '2026-12-05 14:03' },
      { id: 'k_004', name: '内部联调', full: 'ydcli_live_a8e2c40d91f54b7e8d2a6c5f1b3d7e09', mask: 'ydcli_a8e2••••••••', products: ['王者荣耀'], status: 'enabled', source: 'admin', lastUsed: '2026-12-10 18:26', lastIp: '10.8.12.4', createdAt: '2026-12-04 14:02' }
    ],
    logs: [
      { id: 'LOG-20261211-0042', time: '2026-12-11 10:42', operator: '陈子昂', operatorType: 'customer', action: 'copy', target: '生产环境', content: '复制 API Key「生产环境」', reason: '', ip: '10.24.18.36' },
      { id: 'LOG-20261210-0041', time: '2026-12-10 18:26', operator: '陈子昂', operatorType: 'customer', action: 'enable', target: '内部联调', content: '启用 API Key「内部联调」', reason: '', ip: '10.24.18.36' },
      { id: 'LOG-20261210-0040', time: '2026-12-10 15:03', operator: '李文博', operatorType: 'admin', action: 'disable', target: '内部联调', content: '禁用 API Key「内部联调」', reason: '客户反馈调用异常，排查期间临时停用', ip: '10.8.12.4' },
      { id: 'LOG-20261209-0039', time: '2026-12-09 15:03', operator: '陈子昂', operatorType: 'customer', action: 'disable', target: '临时测试', content: '禁用 API Key「临时测试」', reason: '', ip: '10.24.18.36' },
      { id: 'LOG-20261208-0038', time: '2026-12-08 11:20', operator: '陈子昂', operatorType: 'customer', action: 'create', target: '生产环境', content: '创建 API Key「生产环境」，绑定产品：王者荣耀、阴阳师', reason: '', ip: '10.24.18.36' },
      { id: 'LOG-20261206-0036', time: '2026-12-06 09:17', operator: '陈子昂', operatorType: 'customer', action: 'create', target: 'Claude Code', content: '创建 API Key「Claude Code」，绑定产品：王者荣耀、梦幻西游', reason: '', ip: '10.24.18.36' },
      { id: 'LOG-20261205-0035', time: '2026-12-05 16:48', operator: '王敏', operatorType: 'admin', action: 'delete', target: '活动压测', content: '删除 API Key「活动压测」', reason: '客户确认压测结束，要求清理临时 Key', ip: '10.8.12.7' },
      { id: 'LOG-20261204-0033', time: '2026-12-04 14:02', operator: '李文博', operatorType: 'admin', action: 'create', target: '内部联调', content: '创建 API Key「内部联调」，绑定产品：王者荣耀', reason: '工单 #20261204-021，为客户开通联调环境', ip: '10.8.12.4' },
      { id: 'LOG-20261202-0031', time: '2026-12-02 10:11', operator: '王敏', operatorType: 'admin', action: 'create', target: '活动压测', content: '创建 API Key「活动压测」，绑定产品：王者荣耀、阴阳师', reason: '客户申请大促压测，临时开通', ip: '10.8.12.7' }
    ],
    seq: 43
  };

  const KEY = 'yidun.apikey.store.v1';

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function now() {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  const Store = {
    products: PRODUCTS,
    get() {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      const s = clone(SEED);
      this.set(s);
      return s;
    },
    set(state) { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} },
    reset() { try { localStorage.removeItem(KEY); } catch (e) {} },
    /* 记录一条操作日志；action: create / update / enable / disable / delete / copy */
    log(state, e) {
      state.seq += 1;
      const d = new Date();
      state.logs.unshift({
        id: `LOG-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${String(state.seq).padStart(4, '0')}`,
        time: now(),
        operator: e.operator, operatorType: e.operatorType,
        action: e.action, target: e.target, content: e.content,
        reason: e.reason || '', ip: e.ip || ''
      });
      this.set(state);
    }
  };

  /* 已到期/退订的产品：历史绑定置灰展示，不可再勾选 */
  window.MOCK = { products: PRODUCTS, customer: SEED.customer, expiredProducts: ['梦幻西游'] };
  window.Store = Store;
})();
