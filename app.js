/* 江苏专转本·计算机大类 刷题与复习 —— 前端逻辑 */
(function () {
  "use strict";

  // ================= 常量与配置 =================
  var LS_KEY = "zzb-computer-v2"; // 沿用旧版 key，旧记录自动迁移
  var REVIEW_KEY = "zzb-review-cache-v1"; // 解析修改建议缓存区（待审核 / 已通过 / 已驳回）
  var OVERRIDE_KEY = "zzb-computer-overrides-v1"; // 已通过审核并生效的解析修订
  var DAY = 24 * 60 * 60 * 1000;
  var INTERVALS = [1, 2, 4, 7, 15, 30]; // 天：对应复习等级 L1 ~ L6

  // 线性矢量图标（Lucide 风格，ISC 许可路径，内联后离线可用）
  var ICONS = {
    "layout-dashboard": '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    "refresh-cw": '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    "circle-x": '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    "check-circle": '<path d="M21.801 10A10 10 0 1 1 17 3.335"/><path d="m9 11 3 3L22 4"/>',
    "graduation-cap": '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
    "shield-check": '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    "notebook-pen": '<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .855-.506z"/>',
    "bar-chart-3": '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    "map": '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
    "play": '<polygon points="6 3 20 12 6 21 6 3"/>',
    "clock": '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    "calendar-days": '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>',
    "flame": '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    "lightbulb": '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    "square-pen": '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/>',
    "skip-forward": '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>',
    "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    "arrow-left": '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    "check": '<path d="M20 6 9 17l-5-5"/>',
    "x": '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    "download": '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    "rotate-ccw": '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    "eraser": '<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
    "inbox": '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    "sparkles": '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>',
    "send": '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>'
  };

  var TOPIC_NAMES = {
    hw: "计算机硬件基础",
    os: "操作系统",
    lang: "程序设计语言基础",
    net: "计算机网络",
    mm: "多媒体技术",
    cloud: "云计算",
    bigdata: "大数据",
    ai: "人工智能",
    blockchain: "区块链",
    sec: "信息安全",
    algo: "数据结构与算法",
    sw: "软件工程",
    iot: "物联网",
    newtech: "新兴技术与信息技术",
    db: "数据库",
    "c-basic": "C语言基础语法",
    "c-ctrl": "C语言控制结构",
    "c-func": "C语言函数",
    "c-array": "C语言数组与指针",
    "db-basic": "数据库基本概念",
    "sql-crud": "SQL 增删改查",
    uml: "UML 建模",
    lan: "局域网搭建",
    win10: "Windows 10 配置管理",
    linux: "Linux（CentOS 7）配置管理"
  };

  var TYPE_NAMES = { single: "单选题", multi: "多选题", judge: "判断题", fill: "填空题" };
  var DIFF_NAMES = { easy: "简单", medium: "中等", hard: "困难" };

  var OUTLINE = [
    { title: "课程A：计算机应用基础", weight: "理论约60%", items: [
      ["计算机硬件基本原理与组成", "计算机系统组成与分类、数制转换与编码、CPU/存储器/输入输出设备、主板与总线"],
      ["操作系统基本功能与类型", "进程与线程、存储管理、文件系统、常见操作系统（Windows/Linux/移动 OS）"],
      ["程序设计语言基础", "语言分类与编译/解释、结构化程序设计三种控制结构、算法表示"],
      ["计算机网络基础", "网络体系结构、TCP/IP 协议、IP 地址与域名、网络设备与 Internet 应用"],
      ["多媒体技术", "文本/图形图像/音频/视频的数字化、常见文件格式与压缩编码"]
    ] },
    { title: "课程B：信息技术导论", weight: "理论约40%", items: [
      ["云计算", "云计算的概念、特征、服务模式（IaaS/PaaS/SaaS）与部署模式"],
      ["大数据", "大数据的 4V 特征、处理流程与关键技术"],
      ["人工智能", "人工智能的概念、研究领域、机器学习与典型应用"],
      ["区块链", "区块链的概念、特征、技术框架与典型应用"],
      ["新一代信息技术（拓展）", "物联网、5G、信息安全等真题常考知识点"]
    ] },
    { title: "技能一：程序设计（C语言）", weight: "40%", items: [
      ["C语言基本语法与数据类型", "标识符、常量与变量、运算符与表达式、类型转换"],
      ["控制结构", "顺序、选择（if/switch）、循环（for/while/do-while）"],
      ["函数", "函数定义与声明、参数传递、返回值、递归、作用域与存储类别"],
      ["数组与指针", "一维/二维数组、字符数组与字符串、指针与地址、指针与数组"]
    ] },
    { title: "技能二：数据库（MySQL）", weight: "20%", items: [
      ["数据库基本概念与操作", "数据库/表/记录/字段、数据类型、主键与外键、建库建表与修改"],
      ["SQL 增删改查", "SELECT 查询、INSERT、UPDATE、DELETE、条件与排序、聚合与分组、连接查询"]
    ] },
    { title: "技能三：UML建模", weight: "10%", items: [
      ["类图与用例图", "类、关系（关联/依赖/泛化/实现）、用例图参与者与用例"]
    ] },
    { title: "技能四：局域网搭建", weight: "10%", items: [
      ["局域网基本概念与组建", "拓扑结构、传输介质、IP 规划、交换机/路由器配置、资源共享与打印"]
    ] },
    { title: "技能五：操作系统配置与管理（Windows 10）", weight: "10%", items: [
      ["Windows 10 安装配置与系统管理", "用户与权限管理、文件与磁盘管理、网络配置、常用管理工具"]
    ] },
    { title: "技能六：Linux 配置管理（CentOS 7）", weight: "10%", items: [
      ["CentOS 7 安装配置与系统管理", "磁盘分区与挂载、用户/组与权限、软件包管理（yum/rpm）、常用命令、网络配置"]
    ] }
  ];

  var SOURCE_LINKS = [
    { name: "2025年专转本计算机大类考试大纲（新东方转载）", url: "https://zsb.xdf.cn/202503/14106911.html" },
    { name: "江苏省专转本计算机大类考试大纲（jseea 转载）", url: "http://www.jseea.com/show-676-14215-1.html" },
    { name: "计算机大类专业综合基础理论考试大纲（PDF）", url: "https://aimg8.dlssyht.cn/user_file/1089/2176063/2176063_210404999_8@6K6h566X5py657G7LnBkZg==.pdf" }
  ];

  // ================= 运行时数据 =================
  var ALL_QUESTIONS = [];
  var QUESTION_MAP = {};
  var STATE = { answers: {} };
  var REVIEW_CACHE = [];   // 解析修改建议缓存区
  var OVERRIDES = {};      // 审核通过后生效的解析修订：qid -> { explain, suggestionId, appliedAt }
  var quiz = null;         // 当前一轮：{questions, i, correct, wrong, skipped, results, answered, selected}
  var topicSel = "all";
  var loadNote = "";
  var adminFilter = "pending";
  var adminLastPage = "page-quiz";
  var toastTimer = null;

  // ================= 小型 DOM 工具 =================
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  function hydrateIcons(root) {
    try {
      var scope = root || document;
      var nodes = scope.querySelectorAll("[data-icon]");
      for (var i = 0; i < nodes.length; i++) {
        var name = nodes[i].dataset && nodes[i].dataset.icon;
        if (!name || !ICONS[name]) continue;
        nodes[i].innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
      }
    } catch (e) { /* 自测桩等无查询能力的环境忽略 */ }
  }
  function iconEl(name) {
    var s = el("span", "ic");
    s.dataset.icon = name;
    try {
      if (ICONS[name]) {
        s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
      }
    } catch (e) {}
    return s;
  }
  function showEmpty(box, iconName, text, ctaText, ctaFn) {
    clear(box);
    var wrap = el("div", "empty");
    var ico = el("div", "empty-ico");
    ico.appendChild(iconEl(iconName));
    wrap.appendChild(ico);
    wrap.appendChild(el("div", "", text));
    if (ctaText && ctaFn) {
      var row = el("div", "empty-cta");
      var b = el("button", "btn soft sm", ctaText);
      b.type = "button";
      b.addEventListener("click", ctaFn);
      row.appendChild(b);
      wrap.appendChild(row);
    }
    box.appendChild(wrap);
  }
  function showToast(msg, kind) {
    var t = $("toast");
    if (!t) { return; }
    t.textContent = msg;
    t.className = "toast show" + (kind ? " " + kind : "");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.className = "toast"; }, 2600);
  }

  // ================= 数据加载 =================
  function normalizeQuestion(raw) {
    var q = {};
    for (var k in raw) { if (Object.prototype.hasOwnProperty.call(raw, k)) q[k] = raw[k]; }
    q.type = q.type || "single";
    q.options = Array.isArray(q.options) ? q.options : [];
    q.difficulty = q.difficulty || "medium";
    q.source = q.source || "基础题库";
    q.topic = q.topic || "newtech";
    if (!Array.isArray(q.accept)) {
      q.accept = (q.type === "fill" && q.answer !== undefined && q.answer !== null && q.answer !== "") ? [String(q.answer)] : [];
    }
    return q;
  }

  function addQuestions(list) {
    var added = 0;
    (list || []).forEach(function (raw) {
      if (!raw || raw.id === undefined || raw.id === null) return;
      var q = normalizeQuestion(raw);
      if (!QUESTION_MAP[q.id]) {
        QUESTION_MAP[q.id] = q;
        ALL_QUESTIONS.push(q);
        added++;
      }
    });
    return added;
  }

  function loadBanks(cb) {
    var builtin = (typeof BUILTIN_QUESTIONS !== "undefined" && Array.isArray(BUILTIN_QUESTIONS)) ? BUILTIN_QUESTIONS : [];
    addQuestions(builtin);
    // banks.js 里预打包了全部外部题库（含 2022–2024 真题），双击 file:// 打开也能直接用
    var embedded = (typeof window !== "undefined" && Array.isArray(window.EXTERNAL_QUESTIONS)) ? window.EXTERNAL_QUESTIONS : [];
    if (embedded.length) addQuestions(embedded);
    var files = [];
    fetch("data/manifest.json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("manifest " + r.status); return r.json(); })
      .then(function (m) { files = Array.isArray(m) ? m : (m && Array.isArray(m.files) ? m.files : []); return Promise.all(files.map(function (f) {
        return fetch("data/" + f, { cache: "no-store" })
          .then(function (r) { if (!r.ok) throw new Error(f + " " + r.status); return r.json(); })
          .then(function (d) { return Array.isArray(d) ? d : (d && Array.isArray(d.questions) ? d.questions : []); })
          .catch(function () { return []; });
      })); })
      .then(function (lists) {
        var before = ALL_QUESTIONS.length;
        lists.forEach(function (l) { addQuestions(l); });
        if (!files.length) { if (!embedded.length) loadNote = "未找到外部题库清单，当前仅加载内置基础题。"; }
        else if (ALL_QUESTIONS.length === before && !embedded.length) loadNote = "外部题库未能加载（可能是直接双击 file:// 打开）。请用本地 HTTP 服务打开本页面，才能加载全部真题。";
      })
      .catch(function () {
        if (!embedded.length) loadNote = "外部题库未能加载（可能是直接双击 file:// 打开）。请用本地 HTTP 服务打开本页面，才能加载全部真题。";
      })
      .then(function () { if (cb) cb(); });
  }

  // ================= 本地存储（含旧数据迁移） =================
  function loadState() {
    var obj = { answers: {} };
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === "object") obj = p;
      }
    } catch (e) { /* 忽略损坏数据 */ }
    if (!obj.answers || typeof obj.answers !== "object") obj.answers = {};
    var now = Date.now();
    Object.keys(obj.answers).forEach(function (id) {
      var r = obj.answers[id];
      if (!r || typeof r !== "object") { delete obj.answers[id]; return; }
      if (typeof r.attempts !== "number") {
        var ok = !!r.correct;
        var ts = typeof r.ts === "number" ? r.ts : now;
        r = {
          correct: ok, ts: ts, right: ok ? 1 : 0, wrong: ok ? 0 : 1, attempts: 1,
          streak: ok ? 1 : 0, level: ok ? 1 : 0,
          due: ts + (ok ? INTERVALS[0] : 0) * DAY
        };
      }
      if (typeof r.level !== "number" || r.level < 0) r.level = 0;
      if (r.level > INTERVALS.length) r.level = INTERVALS.length;
      if (typeof r.due !== "number") r.due = now;
      if (typeof r.right !== "number") r.right = 0;
      if (typeof r.wrong !== "number") r.wrong = 0;
      if (typeof r.attempts !== "number") r.attempts = 0;
      if (typeof r.streak !== "number") r.streak = 0;
      // 旧版本把答错题排到第二天：统一迁移为「立刻进入今日复习」
      if (r.correct === false && r.due > now) r.due = now;
      obj.answers[id] = r;
    });
    STATE = obj;
    saveState(); // 把迁移后的数据写回，避免旧格式反复迁移
  }

  function saveState() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(STATE)); } catch (e) { /* 存储不可用时忽略 */ }
  }

  function loadReviewData() {
    try {
      var raw = localStorage.getItem(REVIEW_KEY);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          REVIEW_CACHE = arr.filter(function (x) { return x && typeof x === "object" && x.id; });
        }
      }
    } catch (e) { /* 忽略损坏缓存 */ }
    REVIEW_CACHE.forEach(function (s) {
      if (!s.status) s.status = "pending";
      if (!s.createdAt) s.createdAt = Date.now();
    });
    try {
      var raw2 = localStorage.getItem(OVERRIDE_KEY);
      if (raw2) {
        var obj = JSON.parse(raw2);
        if (obj && typeof obj === "object" && !Array.isArray(obj)) OVERRIDES = obj;
      }
    } catch (e) { OVERRIDES = {}; }
  }
  function saveReviewCache() {
    try { localStorage.setItem(REVIEW_KEY, JSON.stringify(REVIEW_CACHE)); } catch (e) {}
  }
  function saveOverrides() {
    try { localStorage.setItem(OVERRIDE_KEY, JSON.stringify(OVERRIDES)); } catch (e) {}
  }

  // 当前生效解析：审核通过的修订优先于题库原解析
  function currentExplain(q) {
    if (!q) return "";
    var ov = OVERRIDES[q.id];
    if (ov && typeof ov.explain === "string" && ov.explain !== "") return ov.explain;
    return q.explain || "";
  }
  function pendingFor(qid) {
    for (var i = REVIEW_CACHE.length - 1; i >= 0; i--) {
      if (REVIEW_CACHE[i].qid === qid && REVIEW_CACHE[i].status === "pending") return REVIEW_CACHE[i];
    }
    return null;
  }

  // 记录一次作答：更新统计 + 复习间隔
  // 答对：等级 +1，按 1/2/4/7/15/30 天延长；答错或跳过：等级归零，立刻进入今日复习
  function recordAnswer(q, correct, skipped) {
    var now = Date.now();
    var r = STATE.answers[q.id];
    if (!r) r = { right: 0, wrong: 0, attempts: 0, streak: 0, level: 0 };
    r.attempts++;
    r.ts = now;
    r.correct = !!correct;
    r.skipped = !!(skipped && !correct);
    if (correct) {
      r.right++;
      r.streak++;
      r.level = Math.min((r.level || 0) + 1, INTERVALS.length);
      r.due = now + INTERVALS[r.level - 1] * DAY;
    } else {
      r.wrong++;
      r.streak = 0;
      r.level = 0;
      r.due = now;
    }
    STATE.answers[q.id] = r;
    saveState();
  }

  // ================= 统计计算 =================
  function totalStats() {
    var answered = 0, attempts = 0, right = 0;
    Object.keys(STATE.answers).forEach(function (id) {
      var r = STATE.answers[id];
      if (r && r.attempts > 0) { answered++; attempts += r.attempts; right += r.right || 0; }
    });
    return { answered: answered, attempts: attempts, right: right, rate: attempts ? right / attempts : 0 };
  }

  function calcMastery(topic) {
    var tqs = ALL_QUESTIONS.filter(function (q) { return q.topic === topic; });
    var answered = 0, attempts = 0, right = 0;
    tqs.forEach(function (q) {
      var r = STATE.answers[q.id];
      if (r && r.attempts > 0) { answered++; attempts += r.attempts; right += r.right || 0; }
    });
    var rate = attempts ? right / attempts : 0;
    var covered = tqs.length ? answered / tqs.length : 0;
    var mastery = attempts ? Math.round((rate * 0.5 + covered * 0.5) * 100) : 0;
    return { topic: topic, total: tqs.length, answered: answered, attempts: attempts, right: right, rate: rate, covered: covered, mastery: mastery };
  }

  function masteryLevel(m) {
    if (!m.attempts) return { label: "未练", cls: "none" };
    if (m.mastery >= 85) return { label: "精通", cls: "high" };
    if (m.mastery >= 70) return { label: "良好", cls: "high" };
    if (m.mastery >= 50) return { label: "一般", cls: "mid" };
    return { label: "薄弱", cls: "low" };
  }

  function dueQuestions() {
    var now = Date.now();
    var out = [];
    ALL_QUESTIONS.forEach(function (q) {
      var r = STATE.answers[q.id];
      if (r && r.attempts > 0 && (r.due <= now || r.correct === false)) out.push({ q: q, r: r });
    });
    out.sort(function (a, b) { return a.r.due - b.r.due; });
    return out;
  }

  function wrongQuestions() {
    var out = [];
    ALL_QUESTIONS.forEach(function (q) {
      var r = STATE.answers[q.id];
      if (r && r.attempts > 0 && r.correct === false) out.push({ q: q, r: r });
    });
    return out;
  }

  function fmtDate(ts) {
    var d = new Date(ts);
    return (d.getMonth() + 1) + "月" + d.getDate() + "日";
  }
  function fmtTime(ts) {
    var d = new Date(ts || Date.now());
    function p(n) { return n < 10 ? "0" + n : String(n); }
    return (d.getMonth() + 1) + "-" + d.getDate() + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }

  // ================= 考试倒计时 & 学习仪表盘（常驻侧栏） =================
  var EXAM_MONTH = 2; // 3 月（0 起）
  var EXAM_DAY = 20;
  var dashTimer = null;

  function getExamInfo(now) {
    now = now || new Date();
    var y = now.getFullYear();
    var exam = new Date(y, EXAM_MONTH, EXAM_DAY, 0, 0, 0, 0);
    var endOfDay = new Date(y, EXAM_MONTH, EXAM_DAY, 23, 59, 59, 999);
    if (now.getTime() > endOfDay.getTime()) {
      y += 1;
      exam = new Date(y, EXAM_MONTH, EXAM_DAY, 0, 0, 0, 0);
    }
    var isToday = now.getFullYear() === y && now.getMonth() === EXAM_MONTH && now.getDate() === EXAM_DAY;
    var days = Math.max(0, Math.ceil((exam.getTime() - now.getTime()) / DAY));
    var week = "日一二三四五六".charAt(exam.getDay());
    return {
      year: y, date: exam, days: days, isToday: isToday,
      text: y + "年" + (EXAM_MONTH + 1) + "月" + EXAM_DAY + "日 · 周" + week
    };
  }

  function overallProgress() {
    var total = ALL_QUESTIONS.length;
    var ts = totalStats();
    var covered = total ? ts.answered / total : 0;
    var mastery = ts.attempts ? Math.round((ts.rate * 0.5 + covered * 0.5) * 100) : 0;
    var topics = Object.keys(TOPIC_NAMES).map(calcMastery).filter(function (m) { return m.total > 0; });
    var mastered = topics.filter(function (m) { return m.attempts > 0 && m.mastery >= 70; }).length;
    return {
      total: total, answered: ts.answered, attempts: ts.attempts, rate: ts.rate,
      covered: covered, mastery: mastery, topics: topics.length, mastered: mastered
    };
  }

  function setDashText(id, text) {
    var n = $(id);
    if (n) n.textContent = text;
  }

  function renderDashboard() {
    var ex = getExamInfo();
    setDashText("dashDays", ex.isToday ? "今天" : String(ex.days));
    setDashText("dashDaysUnit", ex.isToday ? "" : "天");
    setDashText("dashExamDate", ex.isToday ? "今天就是考试日，加油！" : ex.text);
    setDashText("dashToday", fmtDate(Date.now()));

    var o = overallProgress();
    setDashText("dashMastery", o.mastery + "%");
    setDashText("dashAnswered", o.answered);
    setDashText("dashTotalQ", o.total);
    setDashText("dashCover", Math.round(o.covered * 100) + "%");
    setDashText("dashRate", o.attempts ? Math.round(o.rate * 100) + "%" : "-");
    setDashText("dashAttempts", o.attempts);
    setDashText("dashDue", dueQuestions().length);
    setDashText("dashWrong", wrongQuestions().length);
    setDashText("dashMasteredT", o.mastered);
    setDashText("dashTopicCount", o.topics);

    var ring = $("dashRing");
    if (ring) ring.style.strokeDashoffset = String(100 - Math.min(100, Math.max(0, o.mastery)));
    var cb = $("dashCoverBar");
    if (cb) cb.style.width = (o.covered * 100) + "%";
    var tb = $("dashTopicBar");
    if (tb) tb.style.width = (o.topics ? (o.mastered / o.topics * 100) : 0) + "%";
  }

  function startDashTimer() {
    // 每 30 秒刷新一次倒计时（跨天、考试日自动切换年份）
    if (dashTimer || typeof setInterval !== "function") return;
    dashTimer = setInterval(renderDashboard, 30 * 1000);
  }

  // ================= 刷题设置页 =================
  function initFilters() {
    var sel = $("fltSource");
    var seen = {};
    ALL_QUESTIONS.forEach(function (q) { seen[q.source] = true; });
    Object.keys(seen).forEach(function (s) {
      var o = document.createElement("option");
      o.value = s; o.textContent = s;
      sel.appendChild(o);
    });
  }

  function renderTopicList() {
    var box = $("topicList");
    clear(box);
    Object.keys(TOPIC_NAMES).forEach(function (tid) {
      var count = ALL_QUESTIONS.filter(function (q) { return q.topic === tid; }).length;
      if (!count) return;
      var m = calcMastery(tid);
      var item = el("div", "topic-item" + (topicSel === tid ? " sel" : ""));
      item.dataset.topic = tid;
      item.setAttribute && item.setAttribute("role", "button");
      var dot = el("span", "dot" + (m.mastery >= 70 && m.attempts > 0 ? " ok" : ""));
      item.appendChild(dot);
      item.appendChild(el("span", "", TOPIC_NAMES[tid]));
      item.appendChild(el("span", "topic-count", count + " 题"));
      item.addEventListener("click", function () { setTopic(tid); });
      box.appendChild(item);
    });
    var all = $("topicAll");
    if (all) all.classList.toggle("sel", topicSel === "all");
    $("poolAllCount").textContent = "共 " + ALL_QUESTIONS.length + " 题";
  }

  function setTopic(tid) {
    topicSel = tid;
    renderTopicList();
    updatePoolInfo();
  }

  function currentPool() {
    var t = $("fltType").value;
    var d = $("fltDiff").value;
    var s = $("fltSource").value;
    return ALL_QUESTIONS.filter(function (q) {
      if (topicSel !== "all" && q.topic !== topicSel) return false;
      if (t !== "all" && q.type !== t) return false;
      if (d !== "all" && q.difficulty !== d) return false;
      if (s !== "all" && q.source !== s) return false;
      return true;
    });
  }

  function updatePoolInfo() {
    var pool = currentPool();
    var countSel = parseInt($("fltCount").value, 10) || 0;
    var n = countSel > 0 ? Math.min(countSel, pool.length) : pool.length;
    var info = "题池：" + pool.length + " 道，本轮将抽 " + n + " 道";
    if (loadNote) info += " ｜ " + loadNote;
    $("poolInfo").textContent = info;
    $("startQuiz").textContent = "开始刷题（" + n + "题）";
    $("startQuiz").disabled = pool.length === 0;
    refreshCounters();
  }

  function refreshCounters() {
    var dc = dueQuestions().length;
    var wc = wrongQuestions().length;
    if ($("dueCnt")) $("dueCnt").textContent = dc;
    if ($("wrongCnt")) $("wrongCnt").textContent = wc;
    renderDashboard();
  }

  function showView(view) {
    $("quiz-setup").style.display = view === "setup" ? "block" : "none";
    $("quiz-active").style.display = view === "active" ? "block" : "none";
    $("quiz-done").style.display = view === "done" ? "block" : "none";
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function startQuizQuestions(qs) {
    if (!qs || !qs.length) return;
    quiz = { questions: qs, i: 0, correct: 0, wrong: 0, skipped: 0, results: [], answered: false, selected: {} };
    // 从复习计划 / 错题集 / 仪表盘进入时，必须同步切回刷题页，否则答题卡片被隐藏，看起来像“点了没用”
    switchTab("quiz");
    showView("active");
    renderQuestion();
    window.scrollTo(0, 0);
  }

  function startNormalQuiz() {
    var pool = currentPool();
    if (!pool.length) { showToast("当前筛选条件下没有题目，请调整范围。", "warn"); return; }
    var countSel = parseInt($("fltCount").value, 10) || 0;
    var n = countSel > 0 ? Math.min(countSel, pool.length) : pool.length;
    startQuizQuestions(shuffle(pool).slice(0, n));
  }

  function startDueQuiz() {
    var list = dueQuestions().map(function (x) { return x.q; });
    if (!list.length) {
      showToast("今天没有待复习的题目。答错或跳过的题会立刻出现在这里～", "warn");
      if (document.querySelector && document.querySelector(".page.active") && document.querySelector(".page.active").id === "page-review") renderReview();
      return;
    }
    startQuizQuestions(list);
  }

  function startWrongQuiz() {
    var list = shuffle(wrongQuestions().map(function (x) { return x.q; }));
    if (!list.length) { showToast("错题集目前是空的，继续保持～", "ok"); return; }
    startQuizQuestions(list);
  }

  // ================= 答题流程 =================
  function optionLabel(i) { return String.fromCharCode(65 + i); }

  function answerText(q) {
    if (q.type === "single" || q.type === "judge") {
      if (q.options[q.answer] === undefined) return "(答案缺失)";
      return q.type === "judge" ? q.options[q.answer] : optionLabel(q.answer) + ". " + q.options[q.answer];
    }
    if (q.type === "multi") {
      if (!Array.isArray(q.answer)) return "(答案缺失)";
      return q.answer.slice().sort(function (a, b) { return a - b; }).map(function (i) {
        return optionLabel(i) + ". " + (q.options[i] === undefined ? "" : q.options[i]);
      }).join("；");
    }
    return String(q.answer);
  }

  function normalizeAnswer(s) {
    s = String(s === undefined || s === null ? "" : s);
    // 全角 ASCII → 半角
    s = s.replace(/[\uFF01-\uFF5E]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
    }).replace(/\u3000/g, " ");
    s = s.replace(/\s+/g, "").replace(/[。．.,，；;、]+$/g, "").toLowerCase();
    return s;
  }

  function scoreText() {
    var s = "✓" + quiz.correct + " ✗" + quiz.wrong;
    if (quiz.skipped) s += " ↷" + quiz.skipped;
    return s;
  }

  function updateExplainTag(q) {
    var tag = $("qExplainTag");
    if (!tag) return;
    if (OVERRIDES[q.id]) tag.style.display = "inline-flex";
    else tag.style.display = "none";
  }

  function updateSuggestUI(q) {
    var state = $("qSuggestState");
    var btnText = $("qSuggestBtnText");
    var pend = pendingFor(q.id);
    if (pend) {
      state.textContent = "已提交，等待审核";
      state.classList.add("show");
      state.style.display = "inline-flex";
      if (btnText) btnText.textContent = "修改我的建议";
    } else {
      state.textContent = "";
      state.classList.remove("show");
      state.style.display = "none";
      if (btnText) btnText.textContent = "申请修改解析";
    }
  }

  function resetSuggestForm(q) {
    var form = $("qSuggestForm");
    if (form) { form.classList.remove("show"); form.style.display = "none"; }
    if ($("qSuggestText")) $("qSuggestText").value = "";
    if ($("qSuggestReason")) $("qSuggestReason").value = "";
    if ($("qSuggestMsg")) { $("qSuggestMsg").textContent = ""; $("qSuggestMsg").className = "suggest-msg"; }
    if (q) updateSuggestUI(q);
  }

  function renderQuestion() {
    var q = quiz.questions[quiz.i];
    var total = quiz.questions.length;

    $("qNum").textContent = (quiz.i + 1) + " / " + total;
    $("qBar").style.width = (quiz.i / total * 100) + "%";
    $("qScore").textContent = scoreText();

    var meta = $("qMeta");
    clear(meta);
    meta.appendChild(el("span", "qtag topic", TOPIC_NAMES[q.topic] || q.topic));
    meta.appendChild(el("span", "qtag type", TYPE_NAMES[q.type] || q.type));
    meta.appendChild(el("span", "qtag", DIFF_NAMES[q.difficulty] || q.difficulty));
    meta.appendChild(el("span", "qtag src", q.source || ""));

    $("qStem").textContent = q.stem || "";

    var opts = $("qOptions");
    var fill = $("qFill");
    clear(opts);
    clear(fill);
    fill.style.display = "none";

    var ans = $("qAnswer");
    ans.textContent = "";
    ans.className = "answer-panel";
    $("qExplain").classList.remove("show");
    $("qExplainText").textContent = "";
    $("qExplainTag").style.display = "none";
    $("qHint").style.display = "none";

    $("qSubmit").style.display = "";
    $("qSubmit").disabled = true;
    $("qSubmit").textContent = "提交答案";
    $("qSkip").style.display = "";
    $("qSkip").disabled = false;
    $("qNext").style.display = "none";

    quiz.answered = false;
    quiz.selected = {};

    resetSuggestForm(q);

    if (q.type === "fill") {
      fill.style.display = "block";
      var input = el("input", "fill-input");
      input.type = "text";
      input.placeholder = "请输入答案后提交（Ctrl+Enter 提交）";
      input.autocomplete = "off";
      input.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") { ev.preventDefault(); submitAnswer(); }
      });
      fill.appendChild(input);
      $("qSubmit").disabled = false;
      setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);
    } else {
      var opts2 = Array.isArray(q.options) ? q.options : [];
      opts2.forEach(function (opt, idx) {
        var btn = el("button", "option-btn");
        btn.type = "button";
        btn.dataset.idx = idx;
        btn.appendChild(el("span", "opt-label", optionLabel(idx)));
        btn.appendChild(document.createTextNode(String(opt)));
        btn.addEventListener("click", function () { selectOption(idx); });
        opts.appendChild(btn);
      });
      if (q.type === "multi") {
        $("qHint").style.display = "block";
        $("qHint").textContent = "多选题：选出所有正确选项后提交；少选、多选均不得分，再点一次可取消选择。";
      }
    }
  }

  function selectOption(idx) {
    if (!quiz || quiz.answered) return;
    var q = quiz.questions[quiz.i];
    if (q.type === "multi") {
      if (quiz.selected[idx]) delete quiz.selected[idx];
      else quiz.selected[idx] = true;
    } else {
      quiz.selected = {};
      quiz.selected[idx] = true;
    }
    var btns = $("qOptions").querySelectorAll(".option-btn");
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle("sel", !!quiz.selected[i]);
    }
    $("qSubmit").disabled = Object.keys(quiz.selected).length === 0;
  }

  function revealQuestion(skipped, correct) {
    var q = quiz.questions[quiz.i];
    quiz.answered = true;
    var isLast = quiz.i === quiz.questions.length - 1;
    var ok = correct && !skipped;

    // 选项 / 输入框着色
    if (q.type !== "fill") {
      var correctSet = {};
      if (Array.isArray(q.answer)) q.answer.forEach(function (i) { correctSet[i] = true; });
      else correctSet[q.answer] = true;
      var btns = $("qOptions").querySelectorAll(".option-btn");
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.remove("sel");
        if (correctSet[i]) btns[i].classList.add("correct");
        else if (!skipped && quiz.selected[i]) btns[i].classList.add("wrong");
      }
    } else {
      var inp = $("qFill").querySelector("input");
      if (inp) {
        inp.disabled = true;
        if (skipped) inp.classList.add("skipped");
        else inp.classList.add(correct ? "correct" : "wrong");
      }
    }

    $("qSubmit").style.display = "none";
    $("qSkip").style.display = "none";

    // 答案提示条
    var ans = $("qAnswer");
    clear(ans);
    var iconName = ok ? "check-circle" : (skipped ? "skip-forward" : "x-circle");
    var msg = skipped ? "已跳过，本题已加入错题集" : (ok ? "回答正确" : "回答错误，已加入错题集");
    ans.appendChild(iconEl(iconName));
    ans.appendChild(el("span", "answer-text", msg + "　正确答案：" + answerText(q)));
    ans.className = "answer-panel show " + (ok ? "is-ok" : (skipped ? "is-skip" : "is-bad"));

    // 解析（审核通过的修订优先）
    var exp = currentExplain(q);
    $("qExplainText").textContent = exp || "暂无解析。";
    $("qExplain").classList.add("show");
    updateExplainTag(q);
    updateSuggestUI(q);

    // 下一题按钮
    var next = $("qNext");
    clear(next);
    next.appendChild(el("span", "", isLast ? "查看本轮结果" : "下一题"));
    next.appendChild(iconEl("arrow-right"));
    next.style.display = "flex";

    // 计分与入库
    if (skipped) quiz.skipped++;
    else if (correct) quiz.correct++;
    else quiz.wrong++;
    quiz.results.push({ id: q.id, correct: ok, skipped: !!skipped });

    $("qScore").textContent = scoreText();
    $("qBar").style.width = ((quiz.i + 1) / quiz.questions.length * 100) + "%";

    recordAnswer(q, ok, skipped);
    refreshCounters();
    if (typeof updateMasteryPreview === "function") updateMasteryPreview();
  }

  function submitAnswer() {
    if (!quiz || quiz.answered) return;
    var q = quiz.questions[quiz.i];
    var correct = false;
    var picked = Object.keys(quiz.selected).map(function (k) { return parseInt(k, 10); });

    if (q.type === "single" || q.type === "judge") {
      correct = picked.length === 1 && picked[0] === q.answer;
    } else if (q.type === "multi") {
      var ans = Array.isArray(q.answer) ? q.answer.slice().sort() : [];
      var sel = picked.slice().sort();
      correct = ans.length > 0 && ans.join(",") === sel.join(",");
    } else if (q.type === "fill") {
      var input = $("qFill").querySelector("input");
      var val = input ? input.value : "";
      var accepts = (q.accept && q.accept.length) ? q.accept : [String(q.answer)];
      var nv = normalizeAnswer(val);
      correct = nv !== "" && accepts.some(function (a) { return normalizeAnswer(a) === nv; });
    }
    revealQuestion(false, correct);
  }

  // 跳过：直接显示正确答案与解析，并按错题计入错题集 + 立刻进入今日复习
  function skipQuestion() {
    if (!quiz || quiz.answered) return;
    revealQuestion(true, false);
  }

  function nextQuestion() {
    if (!quiz) return;
    if (quiz.i < quiz.questions.length - 1) {
      quiz.i++;
      renderQuestion();
      window.scrollTo(0, 0);
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    var total = quiz.questions.length;
    var ok = quiz.correct;
    var skipped = quiz.skipped || 0;
    var wrongOnly = quiz.wrong || 0;
    var rate = total ? Math.round(ok / total * 100) : 0;
    $("doneScore").textContent = rate + "%";
    $("doneDetail").textContent = "本轮共 " + total + " 题：答对 " + ok + " 题，答错 " + wrongOnly + " 题" +
      (skipped ? "，跳过 " + skipped + " 题" : "") + "。错题与跳过题已进入错题集，可在「复习计划」里立刻重练。";
    var box = $("doneWrongList");
    clear(box);
    var missed = 0;
    quiz.results.forEach(function (res) {
      if (res.correct) return;
      missed++;
      var q = QUESTION_MAP[res.id];
      if (!q) return;
      var item = el("div", "feedback-item");
      item.appendChild(el("span", "fb-mark " + (res.skipped ? "skip" : "bad"), res.skipped ? "↷" : "✗"));
      var body = el("div", "");
      body.appendChild(el("div", "", (q.stem || "").slice(0, 70) + ((q.stem || "").length > 70 ? "…" : "")));
      var ansLine = el("div", "fb-answer", (res.skipped ? "跳过 · " : "") + "正确答案：" + answerText(q));
      body.appendChild(ansLine);
      item.appendChild(body);
      box.appendChild(item);
    });
    $("doneReviewWrong").style.display = missed > 0 ? "block" : "none";
    $("doneReviewWrong").textContent = "重练本轮错题（" + missed + "）";
    showView("done");
    window.scrollTo(0, 0);
    refreshCounters();
    if (typeof updateMasteryPreview === "function") updateMasteryPreview();
  }

  function exitQuiz() {
    quiz = null;
    showView("setup");
    renderTopicList();
    updatePoolInfo();
    window.scrollTo(0, 0);
  }

  // ================= 掌握度页 =================
  function renderMastery() {
    var box = $("masteryList");
    clear(box);
    var list = Object.keys(TOPIC_NAMES).map(calcMastery).filter(function (m) { return m.total > 0; });
    list.sort(function (a, b) {
      if (a.mastery !== b.mastery) return a.mastery - b.mastery;
      return b.total - a.total;
    });
    if (!list.length) showEmpty(box, "inbox", "暂无知识点数据");
    list.forEach(function (m) {
      var lv = masteryLevel(m);
      var item = el("div", "mastery-item");
      item.style.cursor = "pointer";
      item.title = "点击去练这个知识点";
      item.addEventListener("click", function () {
        topicSel = m.topic;
        switchTab("quiz");
        renderTopicList();
        updatePoolInfo();
      });
      var left = el("div", "name");
      left.appendChild(el("div", "", TOPIC_NAMES[m.topic]));
      left.appendChild(el("div", "stats", "已练 " + m.answered + "/" + m.total + " 题 · 答对 " + m.right + "/" + m.attempts + " 次"));
      item.appendChild(left);
      var barWrap = el("div", "bar-wrap");
      var bar = el("div", "bar-fill mastery-bar-fill " + (lv.cls === "none" ? "" : lv.cls));
      bar.style.width = m.mastery + "%";
      barWrap.appendChild(bar);
      item.appendChild(barWrap);
      item.appendChild(el("div", "pct", m.mastery + "%"));
      item.appendChild(el("div", "mastery-label " + (lv.cls === "none" ? "" : lv.cls), lv.label));
      box.appendChild(item);
    });
    var ts = totalStats();
    $("statTotal").textContent = ts.answered;
    $("statAttempts").textContent = ts.attempts;
    $("statRate").textContent = ts.attempts ? Math.round(ts.rate * 100) + "%" : "-";
    $("statDue").textContent = dueQuestions().length;
  }

  function updateMasteryPreview() {
    var active = document.querySelector(".page.active");
    if (!active) return;
    if (active.id === "page-mastery") renderMastery();
    if (active.id === "page-review") renderReview();
  }

  // ================= 复习页 =================
  function renderReviewList(item, x) {
    var q = x.q, r = x.r;
    var div = el("div", "review-item");
    div.style.cursor = "pointer";
    div.addEventListener("click", function () { startQuizQuestions([q]); });
    var due = el("div", "due-badge", "");
    var now = Date.now();
    if (r.correct === false) {
      due.textContent = r.skipped ? "上次跳过" : "答错待重练";
      due.className = "due-badge over";
    } else if (r.due <= now) {
      var overdueDays = Math.floor((now - r.due) / DAY);
      due.textContent = overdueDays >= 1 ? "已逾期 " + overdueDays + " 天" : "今天到期";
      due.className = "due-badge over";
    } else {
      due.textContent = fmtDate(r.due) + " 到期";
    }
    div.appendChild(due);
    div.appendChild(el("span", "topic-tag", TOPIC_NAMES[q.topic] || q.topic));
    div.appendChild(el("span", "due", "复习等级 L" + (r.level || 0) + " · 连对 " + (r.streak || 0)));
    div.appendChild(el("div", "stem-preview", (q.stem || "").slice(0, 90) + ((q.stem || "").length > 90 ? "…" : "")));
    return div;
  }

  function renderReviewStages() {
    var box = $("reviewStages");
    if (!box) return;
    clear(box);
    var counts = [0, 0, 0, 0, 0, 0, 0];
    ALL_QUESTIONS.forEach(function (q) {
      var r = STATE.answers[q.id];
      if (!r || !r.attempts) return;
      var lv = r.level || 0;
      if (lv < 0) lv = 0;
      if (lv > INTERVALS.length) lv = INTERVALS.length;
      counts[lv]++;
    });
    var labels = ["待巩固", "1天后", "2天后", "4天后", "7天后", "15天后", "30天后"];
    for (var i = 0; i < labels.length; i++) {
      var st = el("div", "stage" + (i === 0 && counts[i] > 0 ? " active" : ""));
      st.appendChild(el("b", "", counts[i]));
      st.appendChild(el("span", "", "L" + i + " · " + labels[i]));
      box.appendChild(st);
    }
  }

  function renderReview() {
    // 今日待复习（到期 + 答错 / 跳过）
    var due = dueQuestions();
    var box = $("reviewList");
    clear(box);
    if ($("reviewHeroCount")) $("reviewHeroCount").textContent = String(due.length);
    if ($("reviewTodayCount")) $("reviewTodayCount").textContent = due.length ? ("共 " + due.length + " 题 · 点击任意一题可单独练习") : "暂无待复习";
    if (!due.length) {
      showEmpty(box, "inbox", "今天没有待复习的题目。答错或跳过的题会立刻出现在这里；答对的题按间隔到期后提醒你复习。", "去刷题", function () { switchTab("quiz"); });
    } else {
      due.forEach(function (x) { box.appendChild(renderReviewList(null, x)); });
    }

    // 即将到期
    var up = [];
    ALL_QUESTIONS.forEach(function (q) {
      var r = STATE.answers[q.id];
      if (r && r.attempts > 0 && r.due > Date.now() && r.correct !== false) up.push({ q: q, r: r });
    });
    up.sort(function (a, b) { return a.r.due - b.r.due; });
    var ubox = $("upcomingList");
    clear(ubox);
    if (!up.length) {
      showEmpty(ubox, "calendar-days", "暂无即将到期的复习题。答对题目后，这里会按 1 → 2 → 4 → 7 → 15 → 30 天预告下一次复习。");
    } else {
      up.slice(0, 12).forEach(function (x) {
        var row = el("div", "review-item");
        row.style.cursor = "pointer";
        row.addEventListener("click", function () { startQuizQuestions([x.q]); });
        var badge = el("span", "due-badge", fmtDate(x.r.due));
        row.appendChild(badge);
        row.appendChild(el("span", "topic-tag", TOPIC_NAMES[x.q.topic] || x.q.topic));
        row.appendChild(el("span", "due", "L" + (x.r.level || 0)));
        row.appendChild(el("div", "stem-preview", (x.q.stem || "").slice(0, 70) + ((x.q.stem || "").length > 70 ? "…" : "")));
        ubox.appendChild(row);
      });
      if (up.length > 12) {
        var more = el("div", "pool-info", "还有 " + (up.length - 12) + " 题，仅显示最近的 12 题");
        ubox.appendChild(more);
      }
    }

    // 错题集
    var wrong = wrongQuestions();
    var wbox = $("wrongList");
    clear(wbox);
    if ($("wrongSummary")) $("wrongSummary").textContent = wrong.length ? ("共 " + wrong.length + " 题") : "";
    if (!wrong.length) {
      showEmpty(wbox, "check-circle", "错题集是空的，继续保持～答错或跳过的题会自动收入这里。");
    } else {
      var wb = el("div", "review-btns");
      var wbtn = el("button", "btn primary", "重练全部错题（" + wrong.length + "）");
      wbtn.type = "button";
      wbtn.addEventListener("click", startWrongQuiz);
      wb.appendChild(wbtn);
      wbox.appendChild(wb);
      wrong.forEach(function (x) {
        var div = el("div", "review-item");
        div.style.cursor = "pointer";
        div.addEventListener("click", function () { startQuizQuestions([x.q]); });
        div.appendChild(el("span", "topic-tag", TOPIC_NAMES[x.q.topic] || x.q.topic));
        div.appendChild(el("span", "due", "累计答对 " + x.r.right + " / 答错 " + x.r.wrong + (x.r.skipped ? " · 上次跳过" : "")));
        div.appendChild(el("div", "stem-preview", (x.q.stem || "").slice(0, 80) + ((x.q.stem || "").length > 80 ? "…" : "")));
        wbox.appendChild(div);
      });
    }

    // 薄弱知识点 TOP5
    var wl = Object.keys(TOPIC_NAMES).map(calcMastery).filter(function (m) { return m.attempts > 0 && m.total > 0; });
    wl.sort(function (a, b) { return a.mastery - b.mastery || b.total - a.total; });
    var weak = $("weakList");
    clear(weak);
    if (!wl.length) {
      showEmpty(weak, "flame", "暂无数据，先去练几道题。");
    } else {
      wl.slice(0, 5).forEach(function (m) {
        var lv = masteryLevel(m);
        var item = el("div", "mastery-item");
        item.style.cursor = "pointer";
        item.addEventListener("click", function () {
          topicSel = m.topic; switchTab("quiz"); renderTopicList(); updatePoolInfo();
        });
        var left = el("div", "name");
        left.appendChild(el("div", "", TOPIC_NAMES[m.topic]));
        left.appendChild(el("div", "stats", "已练 " + m.answered + "/" + m.total + " 题 · 正确率 " + Math.round(m.rate * 100) + "%"));
        item.appendChild(left);
        var barWrap = el("div", "bar-wrap");
        var bar = el("div", "bar-fill mastery-bar-fill " + (lv.cls === "none" ? "" : lv.cls));
        bar.style.width = m.mastery + "%";
        barWrap.appendChild(bar);
        item.appendChild(barWrap);
        item.appendChild(el("div", "pct", m.mastery + "%"));
        item.appendChild(el("div", "mastery-label " + (lv.cls === "none" ? "" : lv.cls), lv.label));
        weak.appendChild(item);
      });
    }
    renderReviewStages();
    refreshCounters();
  }

  // ================= 大纲页 =================
  function renderOutline() {
    var box = $("outlineContent");
    clear(box);
    OUTLINE.forEach(function (sec) {
      var wrap = el("div", "outline-section");
      var h = el("h4", "");
      h.appendChild(el("span", "", sec.title));
      h.appendChild(el("span", "weight-pill", sec.weight));
      wrap.appendChild(h);
      var ul = el("ul", "");
      sec.items.forEach(function (it) {
        var li = el("li", "");
        li.appendChild(el("div", "", it[0]));
        var d = el("div", "weight", it[1]);
        li.appendChild(d);
        ul.appendChild(li);
      });
      wrap.appendChild(ul);
      box.appendChild(wrap);
    });
    var info = el("p", "note", "考试形式参考：专业综合基础理论 150 分 / 100 分钟；专业综合操作技能 80 分 / 50 分钟。理论课程A约 60%、课程B约 40%；技能包含 C语言（40%）、MySQL（20%）、UML（10%）、局域网（10%）、Windows 10（10%）、Linux（10%）。");
    box.appendChild(info);

    var sbox = $("sourceLinks");
    clear(sbox);
    SOURCE_LINKS.forEach(function (s) {
      var a = el("a", "source-link", s.name);
      a.href = s.url; a.target = "_blank"; a.rel = "noopener";
      sbox.appendChild(a);
    });
  }

  // ================= 解析修改建议：缓存区与审核后台 =================
  function nextSuggestionId() {
    return "sg-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  function updateSuggestButtonOnly() {
    // 兼容无 quiz 时的占位
  }

  function openSuggestForm() {
    if (!quiz) return;
    var q = quiz.questions[quiz.i];
    var form = $("qSuggestForm");
    form.classList.add("show");
    form.style.display = "block";
    var pend = pendingFor(q.id);
    var text = $("qSuggestText");
    var reason = $("qSuggestReason");
    if (pend) {
      text.value = pend.newExplain || "";
      reason.value = pend.reason || "";
    } else if (!text.value) {
      text.value = currentExplain(q) || "";
    }
    $("qSuggestMsg").textContent = pend ? "你已提交过修改建议，可在此修改后重新提交到审核缓存区。" : "";
    $("qSuggestMsg").className = "suggest-msg";
    setTimeout(function () { try { text.focus(); } catch (e) {} }, 30);
  }

  function closeSuggestForm() {
    if (!quiz) return;
    var form = $("qSuggestForm");
    form.classList.remove("show");
    form.style.display = "none";
    if ($("qSuggestMsg")) { $("qSuggestMsg").textContent = ""; $("qSuggestMsg").className = "suggest-msg"; }
  }

  function submitSuggestion() {
    if (!quiz) return;
    var q = quiz.questions[quiz.i];
    var text = String($("qSuggestText").value || "").trim();
    var reason = String($("qSuggestReason").value || "").trim();
    var msg = $("qSuggestMsg");
    if (text.length < 4) {
      msg.textContent = "请填写至少 4 个字的修改建议。";
      msg.className = "suggest-msg err";
      return;
    }
    var cur = currentExplain(q).trim();
    if (text === cur) {
      msg.textContent = "建议内容与当前解析相同，无需提交。";
      msg.className = "suggest-msg err";
      return;
    }
    var now = Date.now();
    var pend = pendingFor(q.id);
    if (pend) {
      pend.newExplain = text;
      pend.reason = reason;
      pend.updatedAt = now;
      pend.stem = q.stem || pend.stem || "";
      pend.topic = q.topic;
      pend.type = q.type;
      pend.source = q.source || "";
    } else {
      REVIEW_CACHE.push({
        id: nextSuggestionId(),
        qid: q.id,
        stem: q.stem || "",
        topic: q.topic,
        type: q.type,
        source: q.source || "",
        oldExplain: cur || "（暂无解析）",
        newExplain: text,
        reason: reason,
        createdAt: now,
        updatedAt: 0,
        status: "pending",
        reviewNote: "",
        reviewedAt: 0
      });
    }
    saveReviewCache();
    refreshAdminBadge();
    resetSuggestForm(q);
    var state = $("qSuggestState");
    state.textContent = "已提交，等待审核";
    state.classList.add("show");
    state.style.display = "inline-flex";
    if ($("qSuggestBtnText")) $("qSuggestBtnText").textContent = "修改我的建议";
    showToast("已提交到审核缓存区，等待后台审核", "ok");
  }

  function refreshAdminBadge() {
    var n = 0;
    REVIEW_CACHE.forEach(function (s) { if (s.status === "pending") n++; });
    var badge = $("adminBadge");
    if (badge) {
      badge.textContent = String(n);
      badge.style.display = n > 0 ? "inline-flex" : "none";
    }
    var pc = $("adminPendingCount");
    if (pc) pc.textContent = String(n);
  }

  function renderAdmin() {
    var counts = { pending: 0, approved: 0, rejected: 0, all: REVIEW_CACHE.length };
    REVIEW_CACHE.forEach(function (s) { if (counts[s.status] !== undefined) counts[s.status]++; });
    refreshAdminBadge();

    var stats = $("adminStats");
    if (stats) {
      clear(stats);
      var defs = [["待审核", counts.pending, "pending"], ["已通过", counts.approved, "approved"], ["已驳回", counts.rejected, "rejected"], ["缓存总数", counts.all, ""]];
      defs.forEach(function (d) {
        var box = el("div", "stat-box " + d[2]);
        box.appendChild(el("div", "num", String(d[1])));
        box.appendChild(el("div", "label", d[0]));
        stats.appendChild(box);
      });
    }

    var filters = $("adminFilters");
    if (filters) {
      var chips = filters.querySelectorAll(".chip");
      for (var ci = 0; ci < chips.length; ci++) {
        chips[ci].classList.toggle("active", chips[ci].dataset.status === adminFilter);
      }
    }

    var list = $("adminList");
    if (!list) return;
    clear(list);
    var items = REVIEW_CACHE.filter(function (s) { return adminFilter === "all" || s.status === adminFilter; });
    items = items.slice().sort(function (a, b) {
      return (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0);
    });
    if (!items.length) {
      var msgMap = {
        pending: "审核缓存区里暂时没有待审核的修改建议。做题时点击解析下方的「申请修改解析」即可提交。",
        approved: "还没有已通过的修改建议。",
        rejected: "还没有被驳回的修改建议。",
        all: "缓存区还是空的。做题时点击解析下方的「申请修改解析」即可提交。"
      };
      showEmpty(list, "shield-check", msgMap[adminFilter] || msgMap.all);
      return;
    }

    items.forEach(function (s) {
      var q = QUESTION_MAP[s.qid];
      var stem = (q && q.stem) || s.stem || "（题目已不在当前题库）";
      var status = s.status || "pending";
      var statusText = status === "approved" ? "已通过" : (status === "rejected" ? "已驳回" : "待审核");
      var card = el("div", "admin-card status-" + status);

      var top = el("div", "admin-top");
      top.appendChild(el("span", "status-pill " + status, statusText));
      top.appendChild(el("span", "admin-id", "#" + s.id));
      card.appendChild(top);

      card.appendChild(el("div", "admin-stem", stem));

      var meta = el("div", "admin-meta");
      meta.appendChild(el("span", "", "题型：" + (TYPE_NAMES[s.type] || s.type || "-")));
      meta.appendChild(el("span", "", "知识点：" + (TOPIC_NAMES[s.topic] || s.topic || "-")));
      meta.appendChild(el("span", "", "来源：" + (s.source || "-")));
      meta.appendChild(el("span", "", "提交于 " + fmtTime(s.createdAt)));
      if (s.updatedAt) meta.appendChild(el("span", "", "更新于 " + fmtTime(s.updatedAt)));
      card.appendChild(meta);

      var cmp = el("div", "admin-compare");
      var curBox = el("div", "compare-box");
      curBox.appendChild(el("div", "cb-label", "当前解析"));
      curBox.appendChild(el("div", "", s.oldExplain || "（暂无解析）"));
      cmp.appendChild(curBox);
      var newBox = el("div", "compare-box new");
      newBox.appendChild(el("div", "cb-label", "建议解析"));
      newBox.appendChild(el("div", "", s.newExplain || ""));
      cmp.appendChild(newBox);
      card.appendChild(cmp);

      if (s.reason) {
        var rs = el("div", "admin-reason");
        rs.appendChild(el("b", "", "修改理由："));
        rs.appendChild(document.createTextNode(" " + s.reason));
        card.appendChild(rs);
      }

      if (status === "pending") {
        var acts = el("div", "admin-actions");
        var okBtn = el("button", "btn approve sm", "");
        okBtn.type = "button";
        okBtn.appendChild(iconEl("check"));
        okBtn.appendChild(el("span", "", "通过并应用解析"));
        (function (id) { okBtn.addEventListener("click", function () { decideSuggestion(id, true); }); })(s.id);
        var noBtn = el("button", "btn reject sm", "");
        noBtn.type = "button";
        noBtn.appendChild(iconEl("x"));
        noBtn.appendChild(el("span", "", "驳回"));
        (function (id) { noBtn.addEventListener("click", function () { decideSuggestion(id, false); }); })(s.id);
        acts.appendChild(okBtn);
        acts.appendChild(noBtn);
        card.appendChild(acts);
      } else if (s.reviewNote) {
        card.appendChild(el("div", "admin-note", "审核记录：" + s.reviewNote + (s.reviewedAt ? "（" + fmtTime(s.reviewedAt) + "）" : "")));
      }
      list.appendChild(card);
    });
  }

  function decideSuggestion(id, approve) {
    var target = null;
    REVIEW_CACHE.forEach(function (s) { if (s.id === id) target = s; });
    if (!target || target.status !== "pending") return;
    var now = Date.now();
    if (approve) {
      OVERRIDES[target.qid] = {
        explain: target.newExplain,
        suggestionId: target.id,
        appliedAt: now,
        oldExplain: target.oldExplain || ""
      };
      saveOverrides();
      target.status = "approved";
      target.reviewedAt = now;
      target.reviewNote = "审核通过，新解析已应用到做题页";
      // 同一题其他待审核建议自动关闭，避免旧建议覆盖新解析
      REVIEW_CACHE.forEach(function (s) {
        if (s.id !== target.id && s.qid === target.qid && s.status === "pending") {
          s.status = "rejected";
          s.reviewedAt = now;
          s.reviewNote = "同一题目已有更新的解析通过审核";
        }
      });
      if (quiz) {
        var cq = quiz.questions[quiz.i];
        if (cq && cq.id === target.qid && quiz.answered) {
          $("qExplainText").textContent = currentExplain(cq) || "暂无解析。";
          updateExplainTag(cq);
        }
      }
      showToast("已通过审核，解析已更新", "ok");
    } else {
      target.status = "rejected";
      target.reviewedAt = now;
      target.reviewNote = "审核未通过，保留原解析";
      showToast("已驳回该修改建议", "warn");
    }
    saveReviewCache();
    refreshAdminBadge();
    renderAdmin();
  }

  function showAdmin() {
    var active = document.querySelector(".page.active");
    if (active && active.id !== "page-admin") adminLastPage = active.id;
    var pages = document.querySelectorAll(".page");
    for (var i = 0; i < pages.length; i++) {
      pages[i].classList.toggle("active", pages[i].id === "page-admin");
    }
    var tabs = document.querySelectorAll(".tab-btn");
    for (var j = 0; j < tabs.length; j++) tabs[j].classList.remove("active");
    renderAdmin();
    window.scrollTo(0, 0);
  }

  function closeAdmin() {
    var page = (adminLastPage && adminLastPage.indexOf("page-") === 0) ? adminLastPage.slice(5) : "quiz";
    switchTab(page);
  }

  function exportReviewCache() {
    try {
      var payload = { exportedAt: new Date().toISOString(), suggestions: REVIEW_CACHE, overrides: OVERRIDES };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "zzb-review-cache-" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 1200);
      showToast("已导出审核缓存 JSON", "ok");
    } catch (e) {
      showToast("当前环境不支持导出，请检查浏览器权限", "bad");
    }
  }

  // ================= 页签切换 =================
  function switchTab(page) {
    var tabs = document.querySelectorAll(".tab-btn");
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle("active", tabs[i].dataset.page === page);
    }
    var pages = document.querySelectorAll(".page");
    for (var j = 0; j < pages.length; j++) {
      pages[j].classList.toggle("active", pages[j].id === "page-" + page);
    }
    if (page === "mastery") renderMastery();
    else if (page === "review") renderReview();
    else if (page === "outline") renderOutline();
    else if (page === "quiz") { renderTopicList(); updatePoolInfo(); }
    window.scrollTo(0, 0);
  }

  // ================= 初始化 =================
  function bindEvents() {
    var tabs = document.querySelectorAll(".tab-btn");
    for (var i = 0; i < tabs.length; i++) {
      (function (b) { b.addEventListener("click", function () { switchTab(b.dataset.page); }); })(tabs[i]);
    }
    $("topicAll").addEventListener("click", function () { setTopic("all"); });
    ["fltType", "fltDiff", "fltSource", "fltCount"].forEach(function (id) {
      $(id).addEventListener("change", function () {
        renderTopicList();
        updatePoolInfo();
      });
    });
    $("startQuiz").addEventListener("click", startNormalQuiz);
    $("quickReview").addEventListener("click", startDueQuiz);
    $("quickWrong").addEventListener("click", startWrongQuiz);
    $("qSubmit").addEventListener("click", submitAnswer);
    $("qSkip").addEventListener("click", skipQuestion);
    $("qNext").addEventListener("click", nextQuestion);
    $("qQuit").addEventListener("click", exitQuiz);
    $("qSuggestBtn").addEventListener("click", openSuggestForm);
    $("qSuggestCancel").addEventListener("click", closeSuggestForm);
    $("qSuggestSubmit").addEventListener("click", submitSuggestion);
    $("doneAgain").addEventListener("click", exitQuiz);
    $("doneReviewWrong").addEventListener("click", function () {
      if (!quiz) { exitQuiz(); return; }
      var wrongIds = quiz.results.filter(function (r) { return !r.correct; }).map(function (r) { return r.id; });
      var qs = wrongIds.map(function (id) { return QUESTION_MAP[id]; }).filter(Boolean);
      if (qs.length) startQuizQuestions(shuffle(qs));
      else exitQuiz();
    });
    $("reviewStart").addEventListener("click", startDueQuiz);
    $("reviewRefresh").addEventListener("click", function () {
      renderReview();
      renderTopicList();
      updatePoolInfo();
      showToast("复习计划已刷新", "ok");
    });
    $("adminOpen").addEventListener("click", showAdmin);
    $("adminBack").addEventListener("click", closeAdmin);
    $("adminExport").addEventListener("click", exportReviewCache);
    var chips = $("adminFilters").querySelectorAll(".chip");
    for (var c = 0; c < chips.length; c++) {
      (function (chip) {
        chip.addEventListener("click", function () {
          adminFilter = chip.dataset.status || "pending";
          renderAdmin();
        });
      })(chips[c]);
    }
    $("resetProgress").addEventListener("click", function () {
      if (!window.confirm("确定清空全部答题记录、掌握度与复习计划吗？此操作不可撤销。")) return;
      STATE = { answers: {} };
      saveState();
      quiz = null;
      showView("setup");
      renderTopicList();
      updatePoolInfo();
      renderMastery();
      renderReview();
      showToast("学习记录已清空", "ok");
    });
    if ($("dashReview")) $("dashReview").addEventListener("click", startDueQuiz);
    if ($("dashWrongBtn")) $("dashWrongBtn").addEventListener("click", startWrongQuiz);
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" && ev.ctrlKey && quiz && !quiz.answered) {
        ev.preventDefault();
        submitAnswer();
      }
      if (ev.key === "Escape" && quiz) {
        var form = $("qSuggestForm");
        if (form && form.classList.contains("show")) closeSuggestForm();
      }
    });
  }

  function init() {
    loadState();
    loadReviewData();
    hydrateIcons();
    renderDashboard();
    startDashTimer();
    loadBanks(function () {
      initFilters();
      bindEvents();
      hydrateIcons();
      renderTopicList();
      updatePoolInfo();
      renderOutline();
      refreshAdminBadge();
      var active = document.querySelector(".page.active");
      if (active && active.id === "page-mastery") renderMastery();
      if (active && active.id === "page-review") renderReview();
      if (typeof location !== "undefined" && /(^|#)admin$/.test(location.hash || "")) showAdmin();
      renderDashboard();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  // PWA：仅 https / localhost 下注册 service worker（iOS Safari「添加到主屏幕」后离线可用）；
  // Android WebView 的 file:// 环境没有 serviceWorker，自动跳过。
  try {
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator &&
        typeof window !== "undefined" && typeof window.addEventListener === "function" &&
        typeof location !== "undefined" && /^https?:$/.test(location.protocol)) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("./sw.js").catch(function () {});
      });
    }
  } catch (e) {}

  // 自测/调试用只读钩子，不影响正常使用
  if (typeof window !== "undefined") {
    window.ZZB_DEBUG = {
      getQuiz: function () { return quiz; },
      getQuestions: function () { return ALL_QUESTIONS; },
      getState: function () { return STATE; },
      getExamInfo: function (now) { return getExamInfo(now); },
      overallProgress: function () { return overallProgress(); },
      getReviewCache: function () { return REVIEW_CACHE; },
      getOverrides: function () { return OVERRIDES; },
      currentExplain: currentExplain
    };
  }
})();
