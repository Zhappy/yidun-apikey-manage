/* 框架配置层：客户控制台 / 易盾管理后台 双端配置。改这里即可换菜单与产品信息，不动框架代码。 */
(function () {
  const CUSTOMER = {
    storageKey: 'yidun.apikey.customer',
    product: { name: '网易易盾', short: 'YIDUN', tagline: '智能风控', env: '生产环境' },
    user: { name: '陈子昂', role: '主账号', email: 'chenziang@xinghui.com', org: '深圳星辉互动娱乐' },
    modules: [],
    /* 原型演示栏：位于产品顶栏之上，承载原型标题说明、跨系统/跨视角切换与演示数据重置（不配则不显示） */
    demo: {
      title: '易盾CLI · 客户 API Key 管理',
      desc: '交互原型 v1.1 · 同一功能的双端演示，数据互通',
      views: [
        { app: 'customer', label: '客户控制台', href: 'index.html' },
        { app: 'admin', label: '易盾管理后台', href: 'views/admin.html' }
      ],
      reset: true
    },
    nav: [
      { title: '产品与服务', open: true, items: [
        { page: 'risk', label: '智能风控', icon: 'shield', href: 'index.html' }
      ]}
    ],
    /* 顶栏菜单：API Key 管理是顶栏入口，不挂在左侧菜单下；其余为控制台既有顶栏项（演示占位） */
    topMenus: [
      { label: 'API Key 管理', page: 'apikey', icon: 'key', href: 'index.html' },
      { label: '易盾 CLI', page: 'cli', icon: 'terminal', href: 'views/cli.html' },
      { label: 'Skill 管理' },
      { label: '消息' },
      { label: '工单' },
      { label: '费用中心' },
      { label: '文档' },
      { label: '中文', icon: 'globe', chevron: true }
    ],
    notifications: [
      { type: 'info', unread: true, title: 'API Key 即将到期', desc: 'Key「临时测试」将于 7 天后到期', time: '10 分钟前' },
      { type: 'success', unread: false, title: ' CLI 调用成功', desc: '王者荣耀 · 过检数据查询完成', time: '昨天 18:26' }
    ]
  };

  const ADMIN = {
    storageKey: 'yidun.apikey.admin',
    product: { name: '易盾管理后台', short: 'YIDUN ADMIN', tagline: '客户与运营管理', env: '生产环境' },
    user: { name: '李文博', role: '易盾运营', email: 'liwenbo@yidun.netease.com', org: '易盾产品运营部' },
    modules: [],
    /* 原型演示栏：位于产品顶栏之上，承载原型标题说明、跨系统/跨视角切换与演示数据重置（不配则不显示） */
    demo: {
      title: '易盾CLI · 客户 API Key 管理',
      desc: '交互原型 v1.1 · 同一功能的双端演示，数据互通',
      views: [
        { app: 'customer', label: '客户控制台', href: 'index.html' },
        { app: 'admin', label: '易盾管理后台', href: 'views/admin.html' }
      ],
      reset: true
    },
    nav: [
      { title: '客户管理', open: true, items: [
        { page: 'customers', label: '客户信息管理', icon: 'users', href: 'views/admin.html' },
        { page: 'accounts', label: '客户账号', icon: 'user', href: 'views/admin.html' }
      ]},
      { title: '运营管理', open: true, items: [
        { page: 'oplogs', label: '操作记录', icon: 'list', href: 'views/admin.html' }
      ]},
      { title: '系统设置', open: false, items: [
        { page: 'roles', label: '角色权限', icon: 'settings', href: 'views/admin.html' }
      ]}
    ],
    notifications: [
      { type: 'warning', unread: true, title: '客户 Key 异常调用', desc: '星辉互动「临时测试」近 1 小时调用 128 次', time: '26 分钟前' },
      { type: 'info', unread: false, title: '客户提交工单', desc: '星辉互动咨询 CLI 安装方式', time: '昨天 16:40' }
    ]
  };

  window.APP = document.body.dataset.app === 'admin' ? ADMIN : CUSTOMER;
})();
