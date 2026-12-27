/* 江苏专转本·计算机大类 刷题与复习 —— 前端逻辑 */
(function () {
  "use strict";

  // ================= 常量与配置 =================
  var LS_KEY = "zzb-computer-v2"; // 沿用旧版 key，旧记录自动迁移
  var DAY = 24 * 60 * 60 * 1000;
  var INTERVALS = [1, 2, 4, 7, 15, 30]; // 天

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
  var quiz = null;          // 当前一轮：{questions, i, correct, wrong, results, answered, selected}
  var topicSel = "all";
  var loadNote = "";

  // ================= 小型 DOM 工具 =================
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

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
          due: ts + (ok ? INTERVALS[1] : INTERVALS[0]) * DAY
        };
      }
      if (typeof r.level !== "number") r.level = 0;
      if (typeof r.due !== "number") r.due = now;
      if (typeof r.right !== "number") r.right = 0;
      if (typeof r.wrong !== "number") r.wrong = 0;
      if (typeof r.attempts !== "number") r.attempts = 0;
      if (typeof r.streak !== "number") r.streak = 0;
      obj.answers[id] = r;
    });
    STATE = obj;
    saveState(); // 把迁移后的数据写回，避免旧格式反复迁移
  }

  function saveState() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(STATE)); } catch (e) { /* 存储不可用时忽略 */ }
  }

  // 记录一次作答：更新统计 + 复习间隔
  function recordAnswer(q, correct) {
    var now = Date.now();
    var r = STATE.answers[q.id];
    if (!r) r = { right: 0, wrong: 0, attempts: 0, streak: 0, level: 0 };
    r.attempts++;
    r.ts = now;
    r.correct = !!correct;
    if (correct) {
      r.right++;
      r.streak++;
      r.level = Math.min((r.level || 0) + 1, INTERVALS.length - 1);
    } else {
      r.wrong++;
      r.streak = 0;
      r.level = 0;
    }
    r.due = now + INTERVALS[r.level] * DAY;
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
      if (r && r.attempts > 0 && r.due <= now) out.push({ q: q, r: r });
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
      var dot = el("span", "dot" + (m.mastery >= 70 && m.attempts > 0 ? " ok" : ""));
      item.appendChild(dot);
      item.appendChild(el("span", "", TOPIC_NAMES[tid]));
      var cnt = el("span", "", count + " 题");
      cnt.style.cssText = "margin-left:auto;font-size:.8em;opacity:.8;flex-shrink:0";
      item.appendChild(cnt);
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
    quiz = { questions: qs, i: 0, correct: 0, wrong: 0, results: [], answered: false, selected: {} };
    showView("active");
    renderQuestion();
    window.scrollTo(0, 0);
  }

  function startNormalQuiz() {
    var pool = currentPool();
    if (!pool.length) { alert("当前筛选条件下没有题目，请调整范围。"); return; }
    var countSel = parseInt($("fltCount").value, 10) || 0;
    var n = countSel > 0 ? Math.min(countSel, pool.length) : pool.length;
    startQuizQuestions(shuffle(pool).slice(0, n));
  }

  function startDueQuiz() {
    var list = dueQuestions().map(function (x) { return x.q; });
    if (!list.length) { alert("今天没有到期的复习题，去刷点新题吧～"); return; }
    startQuizQuestions(list);
  }

  function startWrongQuiz() {
    var list = shuffle(wrongQuestions().map(function (x) { return x.q; }));
    if (!list.length) { alert("错题本目前是空的，继续保持～"); return; }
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

  function renderQuestion() {
    var q = quiz.questions[quiz.i];
    var total = quiz.questions.length;

    $("qNum").textContent = (quiz.i + 1) + " / " + total;
    $("qBar").style.width = (quiz.i / total * 100) + "%";
    $("qScore").textContent = "✓" + quiz.correct + " ✗" + quiz.wrong;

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

    $("qAnswer").textContent = "";
    $("qAnswer").classList.remove("show");
    $("qExplain").classList.remove("show");
    $("qExplainText").textContent = "";
    $("qHint").style.display = "none";

    $("qSubmit").style.display = "";
    $("qSubmit").disabled = true;
    $("qSubmit").textContent = "提交答案";
    $("qNext").style.display = "none";

    quiz.answered = false;
    quiz.selected = {};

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

    quiz.answered = true;
    var isLast = quiz.i === quiz.questions.length - 1;

    // 选项卡着色
    if (q.type !== "fill") {
      var correctSet = {};
      if (Array.isArray(q.answer)) q.answer.forEach(function (i) { correctSet[i] = true; });
      else correctSet[q.answer] = true;
      var btns = $("qOptions").querySelectorAll(".option-btn");
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.remove("sel");
        if (correctSet[i]) btns[i].classList.add("correct");
        else if (quiz.selected[i]) btns[i].classList.add("wrong");
      }
      $("qSubmit").style.display = "none";
    } else {
      var inp = $("qFill").querySelector("input");
      if (inp) { inp.disabled = true; inp.classList.add(correct ? "correct" : "wrong"); }
      $("qSubmit").style.display = "none";
    }

    $("qAnswer").textContent = (correct ? "✅ 回答正确！" : "❌ 回答错误") + "  正确答案：" + answerText(q);
    $("qAnswer").classList.add("show");

    if (q.explain) {
      $("qExplainText").textContent = q.explain;
    } else {
      $("qExplainText").textContent = "暂无解析。";
    }
    $("qExplain").classList.add("show");

    $("qNext").style.display = "block";
    $("qNext").textContent = isLast ? "查看本轮结果 →" : "下一题 →";

    if (correct) quiz.correct++; else quiz.wrong++;
    quiz.results.push({ id: q.id, correct: correct });
    $("qScore").textContent = "✓" + quiz.correct + " ✗" + quiz.wrong;
    $("qBar").style.width = ((quiz.i + 1) / quiz.questions.length * 100) + "%";

    recordAnswer(q, correct);
    refreshCounters();
    if (typeof updateMasteryPreview === "function") updateMasteryPreview();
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
    var rate = total ? Math.round(ok / total * 100) : 0;
    $("doneScore").textContent = rate + "%";
    $("doneDetail").textContent = "本轮共 " + total + " 题：答对 " + ok + " 题，答错 " + (total - ok) + " 题";
    var box = $("doneWrongList");
    clear(box);
    var wrongCount = 0;
    quiz.results.forEach(function (res) {
      if (res.correct) return;
      wrongCount++;
      var q = QUESTION_MAP[res.id];
      if (!q) return;
      var item = el("div", "feedback-item");
      item.appendChild(el("span", "fb-mark bad", "✗"));
      var body = el("div", "");
      body.appendChild(el("div", "", (q.stem || "").slice(0, 70) + ((q.stem || "").length > 70 ? "…" : "")));
      var ansLine = el("div", "", "正确答案：" + answerText(q));
      ansLine.style.color = "var(--ok)";
      ansLine.style.marginTop = "4px";
      body.appendChild(ansLine);
      item.appendChild(body);
      box.appendChild(item);
    });
    $("doneReviewWrong").style.display = wrongCount > 0 ? "block" : "none";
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
    if (!list.length) {
      box.appendChild(el("div", "empty", "暂无知识点数据"));
    }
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
    // 当前页签若是掌握度/复习页则即时刷新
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
    if (r.due <= now) {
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

  function renderReview() {
    // 待复习（到期）
    var due = dueQuestions();
    var box = $("reviewList");
    clear(box);
    if (!due.length) {
      box.appendChild(el("div", "empty", "今天没有到期的复习题。答过的题会在间隔期满后出现在这里。"));
    } else {
      var tip = el("p", "", "今日待复习 " + due.length + " 题（点击任意一题可单独练习）");
      tip.style.cssText = "font-size:.82em;color:var(--warn);margin-bottom:8px";
      box.appendChild(tip);
      due.forEach(function (x) { box.appendChild(renderReviewList(null, x)); });
    }

    // 即将到期
    var up = [];
    ALL_QUESTIONS.forEach(function (q) {
      var r = STATE.answers[q.id];
      if (r && r.attempts > 0 && r.due > Date.now()) up.push({ q: q, r: r });
    });
    up.sort(function (a, b) { return a.r.due - b.r.due; });
    var ubox = $("upcomingList");
    clear(ubox);
    if (!up.length) {
      ubox.appendChild(el("div", "empty", "暂无即将到期的复习题。"));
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

    // 错题本
    var wrong = wrongQuestions();
    var wbox = $("wrongList");
    clear(wbox);
    if (!wrong.length) {
      wbox.appendChild(el("div", "empty", "暂无错题，继续保持～"));
    } else {
      var wb = el("div", "review-btns");
      var wbtn = el("button", "submit-btn", "重练全部错题（" + wrong.length + "）");
      wbtn.style.cssText = "width:auto;flex:1;margin-top:0";
      wbtn.addEventListener("click", startWrongQuiz);
      wb.appendChild(wbtn);
      wbox.appendChild(wb);
      wrong.forEach(function (x) {
        var div = el("div", "review-item");
        div.style.cursor = "pointer";
        div.addEventListener("click", function () { startQuizQuestions([x.q]); });
        div.appendChild(el("span", "topic-tag", TOPIC_NAMES[x.q.topic] || x.q.topic));
        div.appendChild(el("span", "due", "累计答对 " + x.r.right + " / 答错 " + x.r.wrong));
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
      weak.appendChild(el("div", "empty", "暂无数据，先去练几道题。"));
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
    refreshCounters();
  }

  // ================= 大纲页 =================
  function renderOutline() {
    var box = $("outlineContent");
    clear(box);
    OUTLINE.forEach(function (sec) {
      var wrap = el("div", "outline-section");
      var h = el("h4", "", sec.title + "  ·  " + sec.weight);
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
        if (id === "fltCount") {
          // 题量只影响本轮抽取数量，不需要重建题池
        }
        renderTopicList();
        updatePoolInfo();
      });
    });
    $("startQuiz").addEventListener("click", startNormalQuiz);
    $("quickReview").addEventListener("click", startDueQuiz);
    $("quickWrong").addEventListener("click", startWrongQuiz);
    $("qSubmit").addEventListener("click", submitAnswer);
    $("qNext").addEventListener("click", nextQuestion);
    $("qQuit").addEventListener("click", exitQuiz);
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
    });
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
    });
    if ($("dashReview")) $("dashReview").addEventListener("click", startDueQuiz);
    if ($("dashWrongBtn")) $("dashWrongBtn").addEventListener("click", startWrongQuiz);
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" && ev.ctrlKey && quiz && !quiz.answered) {
        ev.preventDefault();
        submitAnswer();
      }
    });
  }

  function init() {
    loadState();
    renderDashboard();
    startDashTimer();
    loadBanks(function () {
      initFilters();
      bindEvents();
      renderTopicList();
      updatePoolInfo();
      renderOutline();
      var active = document.querySelector(".page.active");
      if (active && active.id === "page-mastery") renderMastery();
      if (active && active.id === "page-review") renderReview();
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
      overallProgress: function () { return overallProgress(); }
    };
  }
})();
