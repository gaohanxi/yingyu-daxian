/* 初一英语 · 43 天音标 + 词块系统（每天 25 词）
   纯前端，无依赖：localStorage 存进度，Web Speech API 发音。 */

(function () {
  "use strict";

  /* ================= 存储 ================= */
  const KEY = "en7_v1";
  const DEFAULT = {
    start: null,          // 开始日期 yyyy-mm-dd
    day: 1,               // 当前第几天
    records: {},          // 词块 en -> {box,due,right,wrong,intro}
    history: {},          // yyyy-mm-dd -> {newN, reviewN, done}
    lastActive: null,
    xp: 0,                // 累计经验值
    combo: 0,             // 当前连对
    bestCombo: 0,         // 最高连对
    artDone: [],               // 读过的短文 id（累计）
    dictMode: "word",          // 听写模式：word / phrase
    accent: "gb",              // 口音：gb 英音（与音标一致）/ us 美音
    unit: "all",          // 当前选中的单元筛选
    duel: null,           // 擂台配置
    duelWin: 0, duelStreak: 0, duelBest: 0, duelNoHit: 0,
    custom: [],           // 自己导入的词表 [{en, zh, u:"MY"}]
    pron: {},             // 跟读打勾记录 {word: {ok, tries}}
    speed: "normal"       // 老师语速 slow | normal | fast
  };

  /* ================= 单元清单 ================= */
  const UNIT_NAME = {
    S1: "Starter 1", S2: "Starter 2", S3: "Starter 3",
    U1: "Unit 1", U2: "Unit 2", U3: "Unit 3", U4: "Unit 4",
    U5: "Unit 5", U6: "Unit 6", U7: "Unit 7",
    PRI: "小学词汇", MY: "我的词表"
  };
  const UNIT_TOPIC = {
    S1: "问候与自我介绍", S2: "文具与方位", S3: "颜色与物品",
    U1: "You and Me", U2: "We're Family", U3: "My School",
    U4: "My Favourite Subject", U5: "Fun Clubs",
    U6: "A Day in the Life", U7: "Happy Birthday"
  };
  let UNITS = [];
  function computeUnits() {
    const seen = [];
    CARDS.forEach(c => { if (seen.indexOf(c.u) < 0) seen.push(c.u); });
    const order = ["S1", "S2", "S3", "U1", "U2", "U3", "U4", "U5", "U6", "U7", "PRI", "MY"];
    seen.sort((a, b) => {
      const ia = order.indexOf(a), ib = order.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    UNITS = seen;
    return UNITS;
  }
  computeUnits();

  /* ================= 工具（必须先定义，load 会用到） ================= */
  const $ = id => document.getElementById(id);
  const pad = n => (n < 10 ? "0" + n : "" + n);
  const todayStr = () => {
    const d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  };
  const daysBetween = (a, b) =>
    Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000);
  const addDays = (s, n) => {
    const d = new Date(s + "T00:00:00");
    d.setDate(d.getDate() + n);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return Object.assign({}, DEFAULT, { start: todayStr() });
      const o = JSON.parse(raw);
      return Object.assign({}, DEFAULT, o);
    } catch (e) {
      return Object.assign({}, DEFAULT, { start: todayStr() });
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }

  let S = load();

  /* 把用户导入的词表并入 CARDS：这样单元筛选、到期复习、擂台、听写全都自动支持 */
  (function applyCustom() {
    const list = Array.isArray(S.custom) ? S.custom : [];
    if (!list.length) return;
    const seen = {};
    CARDS.forEach(c => { seen[String(c.en).toLowerCase()] = 1; });
    list.forEach(c => {
      const k = String(c.en || "").toLowerCase();
      if (!k || seen[k]) return;
      seen[k] = 1;
      CARDS.push({ en: c.en, zh: c.zh, ipa: "", pos: "自导入", sy: "", ex: "", u: "MY", g: "" });
    });
    computeUnits();
  })();

  /* 间隔：盒子 n -> 下次间隔天数 */
  const GAP = { 1: 1, 2: 3, 3: 7, 4: 15, 5: 30 };
  const BOXNAME = { 1: "第1盒 · 明天", 2: "第2盒 · 3天", 3: "第3盒 · 7天", 4: "第4盒 · 15天", 5: "第5盒 · 已掌握" };

  let toastTimer = null;
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
  }

  /* ================= 游戏化：经验 / 等级 / 连对 / 彩带 ================= */
  const PER_LV = 120;

  function levelOf(xp) { return Math.floor((xp || 0) / PER_LV) + 1; }

  function renderLevel() {
    const xp = S.xp || 0;
    const lv = levelOf(xp);
    const inLv = xp % PER_LV;
    $("lvNum").textContent = lv;
    $("lvBar").style.width = Math.round((inLv / PER_LV) * 100) + "%";
    $("lvTxt").textContent = inLv + " / " + PER_LV + " XP";
  }

  function renderCombo() {
    const tag = $("comboTag");
    const c = S.combo || 0;
    if (c >= 3) {
      tag.classList.add("on");
      tag.textContent = "🔥 连对 " + c;
    } else {
      tag.classList.remove("on");
    }
  }

  function flyXp(text, el) {
    const d = document.createElement("div");
    d.className = "xpfly";
    d.textContent = text;
    let x = window.innerWidth / 2, y = window.innerHeight / 2;
    if (el && el.getBoundingClientRect) {
      const r = el.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    d.style.left = x + "px";
    d.style.top = y + "px";
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 1000);
  }

  function addXp(n, el) {
    if (!n) return;
    S.xp = (S.xp || 0) + n;
    const before = levelOf(S.xp - n);
    const after = levelOf(S.xp);
    flyXp("+" + n + " XP", el);
    if (after > before) {
      setTimeout(() => {
        toast("🎊 升级啦！Lv." + after);
        confetti(46);
      }, 260);
    }
    renderLevel();
  }

  /* 轻量彩带：不引第三方库 */
  let cvs = null, ctx = null, parts = [], rafId = null;
  function initConfetti() {
    cvs = $("confetti");
    if (!cvs) return;
    ctx = cvs.getContext("2d");
    const fit = () => {
      cvs.width = window.innerWidth * (window.devicePixelRatio || 1);
      cvs.height = window.innerHeight * (window.devicePixelRatio || 1);
      cvs.style.width = window.innerWidth + "px";
      cvs.style.height = window.innerHeight + "px";
      if (ctx) ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);
    };
    fit();
    window.addEventListener("resize", fit);
  }

  const CONF_COLORS = ["#ff8a3d", "#ff5d8f", "#7c5cff", "#38bdf8", "#ffc93c", "#19c37d"];

  function confetti(n) {
    if (!ctx) return;
    n = n || 26;
    for (let i = 0; i < n; i++) {
      parts.push({
        x: window.innerWidth / 2 + (Math.random() - 0.5) * 140,
        y: window.innerHeight * 0.42 + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 12 - 4,
        g: 0.42 + Math.random() * 0.2,
        w: 5 + Math.random() * 7,
        h: 5 + Math.random() * 9,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.35,
        c: CONF_COLORS[(Math.random() * CONF_COLORS.length) | 0],
        life: 1
      });
    }
    if (!rafId) rafId = requestAnimationFrame(tickConfetti);
  }

  function tickConfetti() {
    rafId = null;
    if (!ctx) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    parts = parts.filter(p => p.life > 0 && p.y < window.innerHeight + 60);
    parts.forEach(p => {
      p.vy += p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.vx *= 0.995;
      p.life -= 0.006;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (parts.length) rafId = requestAnimationFrame(tickConfetti);
    else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  /* 成就徽章 */
  const BADGES = [
    { id: "first", ico: "🌱", name: "初次见面", desc: "学完第 1 张卡", test: () => Object.keys(S.records).length >= 1 },
    { id: "ten", ico: "🔟", name: "十全十美", desc: "学过 10 个词块", test: () => Object.keys(S.records).length >= 10 },
    { id: "fifty", ico: "🚀", name: "半程冲刺", desc: "学过 150 个词块", test: () => Object.keys(S.records).length >= 150 },
    { id: "all", ico: "👑", name: "全册通关", desc: "全册词块都学过一遍", test: () => Object.keys(S.records).length >= CARDS.length },
    { id: "combo5", ico: "🔥", name: "手感火热", desc: "连对 5 个", test: () => (S.bestCombo || 0) >= 5 },
    { id: "combo10", ico: "⚡", name: "势不可挡", desc: "连对 10 个", test: () => (S.bestCombo || 0) >= 10 },
    { id: "master3", ico: "💎", name: "小有成就", desc: "3 个词进第 5 盒", test: () => Object.values(S.records).filter(r => r.box >= 5).length >= 3 },
    { id: "master20", ico: "🏆", name: "词汇大师", desc: "20 个词进第 5 盒", test: () => Object.values(S.records).filter(r => r.box >= 5).length >= 20 },
    { id: "streak3", ico: "📅", name: "三天不辍", desc: "连续 3 天练习", test: () => streak() >= 3 },
    { id: "streak7", ico: "🌟", name: "一周坚持", desc: "连续 7 天练习", test: () => streak() >= 7 },
    { id: "dict", ico: "✍️", name: "听写高手", desc: "听写全对一次", test: () => (S.dictPerfect || 0) >= 1 },
    { id: "artall", ico: "📚", name: "读完全部", desc: "10 篇都读过", test: () => (S.artDone || []).length >= 10 },
    { id: "duelwin", ico: "⚔️", name: "擂台首胜", desc: "赢下第一局", test: () => (S.duelWin || 0) >= 1 },
    { id: "duel3", ico: "🥇", name: "三连胜", desc: "连续赢三局", test: () => (S.duelBest || 0) >= 3 },
    { id: "duelnohit", ico: "💎", name: "零封", desc: "一局里一滴血没掉", test: () => (S.duelNoHit || 0) >= 1 },
    { id: "pron10", ico: "🎤", name: "敢开口", desc: "10 个词跟读打勾", test: () => Object.keys(S.pron || {}).length >= 10 },
    { id: "pron40", ico: "🗣️", name: "嘴熟了", desc: "40 个词跟读打勾", test: () => Object.keys(S.pron || {}).length >= 40 },
    { id: "lv5", ico: "🎖️", name: "五级勇士", desc: "达到 Lv.5", test: () => levelOf(S.xp || 0) >= 5 }
  ];

  function renderBadges() {
    const g = $("badgeGrid");
    if (!g) return;
    g.innerHTML = "";
    BADGES.forEach(b => {
      let ok = false;
      try { ok = b.test(); } catch (e) { ok = false; }
      const d = document.createElement("div");
      d.className = "badge" + (ok ? " got" : "");
      d.innerHTML =
        '<div class="bico">' + b.ico + "</div>" +
        '<div class="bname">' + b.name + "</div>" +
        '<div class="bdesc">' + b.desc + "</div>";
      g.appendChild(d);
    });
  }

  /* ================= 发音：真人录音 + 神经语音 ================= */
  /* 优先级：
     1. audio/tts/manifest.js 里的 en-US 神经语音（Aria），每个条目有「正常 / 慢速」两版
     2. audio/ 下按有道词典切好的单词录音（老数据，兜底用）
     3. 浏览器语音合成（最后兜底，音质差，会提示） */
  const TTS = (typeof window !== "undefined" && window.TTS) ? window.TTS : {};
  const TTS_LOWER = {};
  Object.keys(TTS).forEach(k => { TTS_LOWER[k.toLowerCase().replace(/\s+/g, " ").trim()] = TTS[k]; });

  /* 英音（en-GB）语料：与人教版教材的音标一致；没有对应条目时自动退回美音 */
  const TTS_GB = (typeof window !== "undefined" && window.TTS_GB) ? window.TTS_GB : {};
  const TTS_GB_LOWER = {};
  Object.keys(TTS_GB).forEach(k => { TTS_GB_LOWER[k.toLowerCase().replace(/\s+/g, " ").trim()] = TTS_GB[k]; });

  const AUDIO_MAP = (typeof window !== "undefined" && window.AUDIO_MAP) ? window.AUDIO_MAP : {};
  const AUDIO_LOWER = {};
  Object.keys(AUDIO_MAP).forEach(k => { AUDIO_LOWER[k.toLowerCase()] = AUDIO_MAP[k]; });

  // 图片统一走这里：优先用内联的 base64（img/data-uris.js），
  // 万一那个文件没加载，再退回原始相对路径，两种方式都不会白框。
  function imgSrc(p) {
    if (!p) return "";
    if (typeof IMG_DATA !== "undefined" && IMG_DATA && IMG_DATA[p]) return IMG_DATA[p];
    return p;
  }

  function normText(t) {
    return String(t || "").toLowerCase().replace(/\s+/g, " ").trim();
  }

  /* 返回 {normal, slow} 或 null */
  function ttsOf(text) {
    if (!text) return null;
    const t = String(text).trim();
    const wantGb = (typeof S !== "undefined" && S && S.accent === "gb");
    if (wantGb) {
      const g = TTS_GB[t] || TTS_GB_LOWER[normText(t)];
      if (g) return g;
    }
    if (TTS[t]) return TTS[t];
    const hit = TTS_LOWER[normText(t)];
    return hit || null;
  }

  function audioOf(text) {
    if (!text) return null;
    const t = String(text).trim();
    return AUDIO_MAP[t] || AUDIO_LOWER[t.toLowerCase()] || null;
  }

  /* 卡片要读什么：优先 au（"Is this your ...?" 这类句型用具体例句录音） */
  function cardSay(c) {
    return (c && (c.au || c.en)) || "";
  }

  let curAudio = null;
  let audioEndCb = null;

  function stopSpeak() {
    if (curAudio) {
      try { curAudio.pause(); curAudio.currentTime = 0; } catch (e) {}
      audioEndCb = null;
    }
    if (SS) { try { SS.cancel(); } catch (e) {} }
  }

  function ttsFallback(text) {
    if (!HAS_TTS) {
      toast("这句还没有录音");
      return;
    }
    try {
      SS.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.9;
      const v = pickVoice();
      if (v) u.voice = v;
      SS.speak(u);
    } catch (e) {}
  }

  /**
   * 朗读一段英文。
   * @param {string} text 内容
   * @param {object|number} opt {slow:true} 或旧的数字 rate
   * @param {function} onEnd 播完回调
   */
  function speak(text, opt, onEnd) {
    let slow = false;
    let forceRate = 1;
    if (typeof opt === "number") slow = opt < 0.95;
    else if (opt && typeof opt === "object") slow = !!opt.slow;
    if (typeof opt === "function") { onEnd = opt; slow = false; }

    /* 没显式要求慢速时，跟随全局「老师语速」档 */
    const spd = S && S.speed ? S.speed : "normal";
    if (!slow && spd === "slow") slow = true;
    if (!slow && spd === "fast") forceRate = 1.15;

    const entry = ttsOf(text);
    let src = null;
    if (entry) src = (slow && entry.slow) ? entry.slow : entry.s;
    if (!src) {
      const a = audioOf(text);
      if (a) src = a;
    }
    if (!src) { ttsFallback(text); if (onEnd) setTimeout(onEnd, 900); return; }

    if (!curAudio) {
      curAudio = new Audio();
      curAudio.preload = "auto";
    }
    try {
      curAudio.onended = null;
      curAudio.pause();
      curAudio.src = src;
      curAudio.currentTime = 0;
      curAudio.playbackRate = forceRate;   /* 慢速走独立录音；「快」用 1.15 倍播正常音 */
      audioEndCb = onEnd || null;
      curAudio.onended = () => {
        const cb = audioEndCb;
        audioEndCb = null;
        if (cb) cb();
      };
      const p = curAudio.play();
      if (p && p.catch) {
        p.catch(() => { ttsFallback(text); if (onEnd) onEnd(); });
      }
    } catch (e) {
      ttsFallback(text);
      if (onEnd) onEnd();
    }
  }

  /* 慢速读（听不清时点） */
  function speakSlow(text, onEnd) {
    speak(text, { slow: true }, onEnd);
  }

  /* 浏览器语音合成，仅兜底 */
  const SS = (typeof window !== "undefined" && window.speechSynthesis) ? window.speechSynthesis : null;
  const HAS_TTS = !!SS && typeof SpeechSynthesisUtterance !== "undefined";
  let voices = [];
  function loadVoices() {
    if (!SS) return;
    try { voices = SS.getVoices() || []; } catch (e) { voices = []; }
  }
  if (SS) {
    loadVoices();
    SS.onvoiceschanged = loadVoices;
  }
  function pickVoice() {
    if (!SS) return null;
    if (!voices.length) loadVoices();
    const en = voices.filter(v => /^en(-|_)?/i.test(v.lang));
    if (!en.length) return null;
    return (
      en.find(v => /en[-_]US/i.test(v.lang) && /Samantha|Google US English|Zira|Aria|Jenny/i.test(v.name)) ||
      en.find(v => /en[-_]US/i.test(v.lang)) ||
      en.find(v => /en[-_]GB/i.test(v.lang)) ||
      en[0]
    );
  }

  /* ================= 今日 ================= */
  function currentDay() {
    if (!S.start) S.start = todayStr();
    const diff = daysBetween(S.start, todayStr());
    return Math.min(21, Math.max(1, diff + 1));
  }

  function dueCards() {
    const t = todayStr();
    return CARDS.filter(c => {
      const r = S.records[c.en];
      return r && r.due && r.due <= t;
    });
  }

  function newCardsOfDay(day) {
    // 每天 8 张，从第 8 天开始推进
    const idx = Math.max(0, (day - 8) * 8);
    return CARDS.slice(idx, idx + 8);
  }

  function renderToday() {
    const day = currentDay();
    S.day = day;
    save();
    const plan = PLAN.find(p => p.d === day) || PLAN[PLAN.length - 1];

    $("dayBadge").textContent = "第 " + day + " 天 / " + PLAN.length;
    $("todayTitle").textContent = plan.title;
    $("phasePill").textContent = plan.phase === "音标" ? "音标阶段" : plan.phase === "总测" ? "总验收" : "词块阶段";

    const due = dueCards().length;
    $("nextReviewPill").textContent = "今日待复习 " + due + " 张";

    let sub = "";
    if (plan.phase === "音标") sub = "先解决“不会读”，拼写会跟着声音自己长出来。";
    else if (plan.phase === "词块") sub = "今天练「" + (UNIT_NAME[plan.unit] || "本单元") + "」，只求全对，不求多。";
    else sub = "把全册的东西连起来测一遍，错了就回错词本。";
    $("todaySub").textContent = sub;

    // 计划排到哪个单元，就自动把单元条切过去（每天只切一次，孩子手动改过就不再干扰）
    if (plan.unit && S.autoUnit !== day) {
      S.autoUnit = day;
      S.unit = plan.unit;
      save();
      if (typeof renderUnitBars === "function") renderUnitBars();
      if (typeof renderUnitProgress === "function") renderUnitProgress();
    }

    // 今日读背按钮上直接写篇名，省得孩子去列表里找
    const a = (plan.unit && ARTICLES.filter(x => artUnit(x) === plan.unit)[0]) || articleOfDay(day);
    const ab = $("todayArtBtn");
    if (ab) ab.textContent = a ? "📖 读背：" + a.u + " " + a.title : "📖 今日读背";

    const ul = $("taskList");
    ul.innerHTML = "";
    const doneMap = (S.history[todayStr()] && S.history[todayStr()].tasks) || [];
    plan.tasks.forEach((t, i) => {
      const li = document.createElement("li");
      if (doneMap.indexOf(i) >= 0) li.className = "ok";
      li.innerHTML = '<span class="chk">' + (doneMap.indexOf(i) >= 0 ? "✓" : "") + "</span><span>" + t + "</span>";
      li.onclick = () => toggleTask(i);
      ul.appendChild(li);
    });

    // 统计
    const recs = Object.values(S.records);
    $("sToday").textContent = recs.filter(r => r.intro === todayStr()).length;
    $("sDue").textContent = due;
    $("sMastered").textContent = recs.filter(r => r.box >= 5).length;
    const st = streak();
    $("sStreak").textContent = st;

    // 连续天数小徽章
    if ($("startBtn")) {
      const isPh = plan.phase === "音标";
      const est = isPh ? 25 : Math.round(roundSize() * 1.15) + 14;
      $("startBtn").textContent = "🚀 出发！今天大约 " + est + " 分钟";
    }

    if ($("btnStartStudy")) {
      const left = Math.max(0, roundSize() - ((S.history[todayStr()] && S.history[todayStr()].newN) || 0));
      const n = Math.min(roundSize(), left || roundSize());
      $("btnStartStudy").textContent = "🎴 开始学 " + n + " 张新词";
    }

    const sp = $("streakPill");
    if (st >= 2) {
      sp.style.display = "inline-block";
      sp.textContent = "🔥 连续 " + st + " 天";
    } else {
      sp.style.display = "none";
    }

    // 今日完成度圆环
    const total = plan.tasks.length || 1;
    const doneN = doneMap.length;
    const pct = Math.round((doneN / total) * 100);
    const ring = $("ringArc");
    const C = 2 * Math.PI * 46;
    ring.setAttribute("stroke-dasharray", C.toFixed(1));
    ring.setAttribute("stroke-dashoffset", (C * (1 - doneN / total)).toFixed(1));
    $("ringPct").textContent = pct + "%";

    // 鼓励语
    const cheers = [
      "今天还没开始，点下面的按钮出发 🚀",
      "开头最难，你已经动起来了 💪",
      "一半了，稳住这个节奏 ⭐",
      "就差一点点，冲 🌈",
      "今天收官！明天再来 🎉"
    ];
    let ci = 0;
    if (pct >= 100) ci = 4;
    else if (pct >= 66) ci = 3;
    else if (pct >= 34) ci = 2;
    else if (pct > 0) ci = 1;
    let cheer = cheers[ci];
    if ((S.history[todayStr()] || {}).done) cheer = "今天已收工！明天见 👋";
    $("cheerTxt").innerHTML = cheer;

    renderLevel();
    renderCombo();
  }

  function toggleTask(i) {
    const t = todayStr();
    S.history[t] = S.history[t] || { tasks: [] };
    S.history[t].tasks = S.history[t].tasks || [];
    const arr = S.history[t].tasks;
    const k = arr.indexOf(i);
    if (k >= 0) arr.splice(k, 1);
    else arr.push(i);
    save();
    renderToday();
  }

  function streak() {
    let n = 0;
    let d = todayStr();
    for (let i = 0; i < 90; i++) {
      const h = S.history[d];
      const active =
        (h && ((h.tasks && h.tasks.length) || h.newN || h.reviewN)) ||
        Object.values(S.records).some(r => r.last === d);
      if (active) n++;
      else if (i > 0) break;
      d = addDays(d, -1);
    }
    return n;
  }

  /* ================= 音标页 ================= */
  function renderPhonics() {
    const box = $("ipaGroups");
    box.innerHTML = "";
    PHONEMES.forEach((g, gi) => {
      const card = document.createElement("div");
      card.className = "card ipagroup" + (gi === 0 ? " open" : "");
      card.id = "ipa-g" + gi;
      const head = document.createElement("div");
      head.className = "ghead gtoggle";
      head.innerHTML = '<h3>' + g.g + '</h3><span class="muted">' + g.note + "</span>";
      head.onclick = function () { card.classList.toggle("open"); };
      card.appendChild(head);
      const body = document.createElement("div");
      body.className = "gbody";

      const pi = (typeof PHON_IMG !== "undefined") && PHON_IMG[g.g];
      if (pi) {
        const im = document.createElement("img");
        im.className = "mouth";
        im.src = imgSrc(pi);
        im.alt = g.g + " 口型示意";
        im.loading = "eager";
        body.appendChild(im);
      }

      const grid = document.createElement("div");
      grid.className = "ipagrid";
      g.items.forEach(it => {
        const cell = document.createElement("div");
        cell.className = "ipacell";
        const words = it.words
          .map(w => '<button class="chip" data-w="' + w + '">' + w + "</button>")
          .join("");
        cell.innerHTML =
          '<div class="sym">' + it.s + "</div>" +
          '<div class="tip">' + it.tip + "</div>" +
          '<div class="words">' + words + "</div>";
        grid.appendChild(cell);
      });
      body.appendChild(grid);
      card.appendChild(body);
      box.appendChild(card);
    });

    document.querySelectorAll(".chip").forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        speak(btn.dataset.w, { slow: true });
        btn.classList.add("on");
        setTimeout(() => btn.classList.remove("on"), 600);
      };
    });

    // 最小对立对
    const pg = $("pairGrid");
    pg.innerHTML = "";
    MINIMAL_PAIRS.forEach(([a, b]) => {
      const d = document.createElement("div");
      d.className = "pairitem";
      d.innerHTML =
        '<button class="chip" data-w="' + a + '">' + a + "</button>" +
        '<span class="vs">vs</span>' +
        '<button class="chip" data-w="' + b + '">' + b + "</button>";
      pg.appendChild(d);
    });
    pg.querySelectorAll(".chip").forEach(btn => {
      btn.onclick = () => speak(btn.dataset.w, { slow: true });
    });

    // 拼读规则
    renderPhonicsRules();
    renderFamilies();
  }

  /* ============ 自然拼读表 ============ */
  function wordsHtml(arr) {
    if (!arr || !arr.length) return "";
    return '<div class="phwords">' +
      arr.map(w => '<button class="chip" data-w="' + w + '">' + w + "</button>").join("") +
      "</div>";
  }

  function renderPhonicsRules() {
    const box = $("phonicsGroups");
    if (!box) return;
    box.innerHTML = "";
    PHONICS.forEach((g, gi) => {
      const d = document.createElement("div");
      d.className = "card phgroup";
      let h = '<div class="phhead"><h3>' + g.g + "</h3>" +
        '<p class="muted small">' + g.note + "</p></div>";
      h += '<div class="phlist">';
      g.items.forEach((it, ii) => {
        h += '<div class="phitem">' +
          '<div class="phpat"><b>' + it.p + "</b>" +
          (it.ipa ? '<i class="ipa">' + it.ipa + "</i>" : "") + "</div>" +
          '<div class="phbody">' +
            (it.tip ? '<div class="phtip">' + it.tip + "</div>" : "") +
            wordsHtml(it.words) +
          "</div></div>";
      });
      h += "</div>";
      d.innerHTML = h;
      box.appendChild(d);
    });
    bindChips(box);
  }

  /* ============ 关联记忆：词族 ============ */
  function renderFamilies() {
    const box = $("familyGroups");
    if (!box) return;
    box.innerHTML = "";
    WORD_FAMILIES.forEach(g => {
      const d = document.createElement("div");
      d.className = "card famgroup";
      let h = '<div class="fambanner">' +
        '<span class="fambig">' + (g.ico || "🧠") + "</span>" +
        '<div class="fambtext"><b>' + g.g + "</b>" +
        (g.metaphor ? "<p>" + g.metaphor + "</p>" : "") +
        (g.note ? "<em>" + g.note + "</em>" : "") +
        "</div></div>";
      h += '<div class="famlist">';
      g.items.forEach(it => {
        h += '<div class="famcard">';
        h += '<div class="famtrunk">' +
          '<button class="trunkbtn" data-w="' + it.root + '">' +
            '<span class="temoji">' + (it.e || "🔊") + "</span>" +
            "<b>" + it.root + "</b>" +
            (it.ipa ? '<i class="ipa">' + it.ipa + "</i>" : "") +
          "</button>" +
          (it.zh ? '<span class="famzh">' + it.zh + "</span>" : "") +
          "</div>";
        if (it.scene) h += '<p class="famscene">' + it.scene + "</p>";
        if (it.tip) h += '<div class="famtip">' + it.tip + "</div>";
        if (it.words && it.words.length) {
          h += '<div class="famtree">';
          it.words.forEach(w => {
            h += '<div class="fbranch">' +
              '<span class="bemoji">' + (w.e || "") + "</span>" +
              '<button class="bw" data-w="' + w.w + '">' + w.w + "</button>" +
              "<em>" + w.zh + "</em>" +
              (w.ipa ? '<i class="ipa">' + w.ipa + "</i>" : "") +
              "</div>";
          });
          h += "</div>";
        }
        h += "</div>";
      });
      h += "</div>";
      d.innerHTML = h;
      box.appendChild(d);
    });
    bindChips(box);
  }

  function bindChips(scope) {
    scope.querySelectorAll(".chip, .trunkbtn, .bw").forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        speak(btn.dataset.w, null);
        btn.classList.add("on");
        setTimeout(() => btn.classList.remove("on"), 600);
      };
    });
  }

  /* ============ 音标页三段子导航 ============ */
  function switchPhonicsSub(name) {
    document.querySelectorAll("#phSubnav .subtab").forEach(b => {
      b.classList.toggle("on", b.dataset.sub === name);
    });
    document.querySelectorAll("#panel-phonics .subpanel").forEach(p => {
      p.classList.toggle("on", p.id === "sub-" + name);
    });
    if (name === "phonics") renderPhonicsRules();
    if (name === "family") renderFamilies();
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) {}
  }

  let speakQueue = [];
  let speakStop = false;
  function speakAll() {
    speakStop = false;
    speakQueue = [];
    PHONEMES.forEach(g => g.items.forEach(it => speakQueue.push(it.words[0])));
    let i = 0;
    const tick = () => {
      if (speakStop || i >= speakQueue.length) {
        if (!speakStop) toast("48 个音读完了");
        return;
      }
      const w = speakQueue[i];
      i++;
      speak(w, null, () => setTimeout(tick, 340));
    };
    tick();
    toast("开始逐个朗读，约 50 秒");
  }

  /* ================= 单元筛选 ================= */
  function unitOk(c) {
    return S.unit === "all" || c.u === S.unit;
  }
  function unitCards() {
    return CARDS.filter(unitOk);
  }
  // 短文里的 u 是 "Starter 1" / "Unit 3"，词块里是 "S1" / "U3"，统一成短键
  function artUnit(a) {
    const m = String((a && a.u) || "").match(/^(Starter|Unit)\s*(\d+)$/);
    return m ? (m[1] === "Starter" ? "S" : "U") + m[2] : String(a && a.u);
  }

  function unitName() {
    return S.unit === "all" ? "全部单元" : (UNIT_NAME[S.unit] || S.unit);
  }
  function unitStatText() {
    const list = unitCards();
    const mastered = list.filter(c => (S.records[c.en] || {}).box >= 4).length;
    return unitName() + " " + list.length + " 词 · 已掌握 " + mastered;
  }

  function renderUnitBars() {
    const bars = [$("unitbarCards"), $("unitbarArt"), $("unitbarDict")];
    bars.forEach(bar => {
      if (!bar) return;
      let h = '<button class="uchip' + (S.unit === "all" ? " on" : "") + '" data-u="all">全部</button>';
      UNITS.forEach(u => {
        h += '<button class="uchip' + (S.unit === u ? " on" : "") + '" data-u="' + u + '">' +
             (UNIT_NAME[u] || u).replace("Starter ", "S").replace("Unit ", "U") +
             '<em>' + CARDS.filter(c => c.u === u).length + "</em></button>";
      });
      bar.innerHTML = h;
      bar.querySelectorAll(".uchip").forEach(b => {
        b.onclick = () => setUnit(b.dataset.u);
      });
    });
    const st = $("unitStat");
    if (st) st.textContent = unitStatText();
  }

  function setUnit(u) {
    S.unit = u;
    save();
    renderUnitBars();
    renderUnitProgress();
    renderArticles();
    if (queue.length && qIndex < queue.length) {
      toast("已切到「" + unitName() + "」，这一轮先做完，下一轮生效");
    } else {
      toast("已切到「" + unitName() + "」");
    }
  }

  function renderUnitProgress() {
    const box = $("unitProgress");
    if (!box) return;
    let h = "";
    UNITS.forEach(u => {
      const list = CARDS.filter(c => c.u === u);
      const learned = list.filter(c => S.records[c.en]).length;
      const mastered = list.filter(c => (S.records[c.en] || {}).box >= 4).length;
      const pct = Math.round((learned / list.length) * 100);
      const mpct = Math.round((mastered / list.length) * 100);
      h += '<button class="uprog" data-u="' + u + '">' +
        '<span class="uname">' + (UNIT_NAME[u] || u) + "</span>" +
        '<span class="utopic">' + (UNIT_TOPIC[u] || "") + "</span>" +
        '<span class="ubar"><i style="width:' + pct + '%"></i>' +
          '<b style="width:' + mpct + '%"></b></span>' +
        '<span class="unum">' + learned + "/" + list.length +
          (mastered ? ' · <b>' + mastered + " 会了</b>" : "") + "</span>" +
        "</button>";
    });
    box.innerHTML = h;
    box.querySelectorAll(".uprog").forEach(b => {
      b.onclick = () => {
        setUnit(b.dataset.u);
        switchTab("cards");
      };
    });
  }

  /* ================= 词块学习 ================= */
  function roundSize() {          // 今天该学几个新词：跟着计划的每日词量走（前两周 15，之后 25）
    const p = PLAN[currentDay() - 1];
    return (p && p.size) ? p.size : 25;
  }
  let queue = [];
  let qIndex = 0;
  let flipped = false;
  let mode = "new"; // new | review
  let roundRight = 0;
  let roundWrong = 0;

  function startStudy(kind) {
    mode = kind;
    if (kind === "new") {
      const t = todayStr();
      const todayNew = (S.history[t] && S.history[t].newN) || 0;
      if (todayNew >= roundSize()) {
        toast("今天新词已经学满 " + roundSize() + " 个，剩下时间做复习更划算");
        startStudy("review");
        return;
      }
      // 按教材顺序推进：优先还没进入第 2 盒的词
      const pool = unitCards();
      const pending = pool.filter(c => {
        const r = S.records[c.en];
        return !r || ((r.box || 1) <= 1 && (r.right || 0) === 0);
      });
      const remain = Math.max(1, roundSize() - todayNew);   // 今天还能学几个，续学不会超量
      queue = (pending.length ? pending : pool.filter(c => !S.records[c.en])).slice(0, remain);
      if (!queue.length) {
        const due = dueCards();
        if (due.length) {
          toast("新词都学过了，转到复习");
          startStudy("review");
          return;
        }
        toast("「" + unitName() + "」已全部学过，去「成就」看掌握情况");
        return;
      }
      $("sessLabel").textContent = "今日新词 · " + unitName();
    } else {
      const due = dueCards();
      if (!due.length) {
        toast("暂时没有到期的卡片，明天再来");
        return;
      }
      queue = due.slice(0, 20);
      $("sessLabel").textContent = "到期复习";
    }

    qIndex = 0;
    roundRight = 0;
    roundWrong = 0;
    $("startStudyRow").style.display = "none";
    $("studyActions").style.display = "flex";
    $("cardDoneCard").style.display = "none";
    showCard();
  }

  function showCard() {
    if (qIndex >= queue.length) return finishRound();
    const c = queue[qIndex];
    flipped = false;
    $("flipCard").classList.remove("on");
    $("fZh").textContent = c.zh;
    $("fHint").textContent = "先在心里想英文，想好了点卡片翻面";
    $("bEn").textContent = c.en;
    $("bIpa").textContent = c.ipa || "";
    $("bMeta").textContent = (c.g ? c.g + "　·　" : "") + c.pos + (c.sy && c.sy !== "—" ? "　·　音节 " + c.sy : "");
    $("bEx").textContent = c.ex && c.ex !== "—" ? c.ex : "";

    $("sessCount").textContent = (qIndex + 1) + " / " + queue.length;
    $("sessBar").style.width = Math.round((qIndex / queue.length) * 100) + "%";
  }

  function flip() {
    flipped = !flipped;
    $("flipCard").classList.toggle("on", flipped);
    if (flipped) speak(cardSay(queue[qIndex]), null);
  }

  function answer(ok, el) {
    if (qIndex >= queue.length) return;
    const c = queue[qIndex];
    const key = c.en;
    const r = S.records[key] || { box: 1, right: 0, wrong: 0, intro: todayStr() };
    if (ok) {
      r.right = (r.right || 0) + 1;
      r.box = Math.min(5, (r.box || 1) + 1);
      roundRight++;
      S.combo = (S.combo || 0) + 1;
      if (S.combo > (S.bestCombo || 0)) S.bestCombo = S.combo;
      if (S.combo === 10) {
        toast("🔥 连对 " + S.combo + " 个！");
        confetti(24);
      }
    } else {
      r.wrong = (r.wrong || 0) + 1;
      r.box = 1;
      roundWrong++;
      S.combo = 0;
    }
    r.due = addDays(todayStr(), GAP[r.box] || 1);
    r.last = todayStr();
    if (!r.intro) r.intro = todayStr();
    S.records[key] = r;

    const h = S.history[todayStr()] || { tasks: [] };
    if (mode === "new") h.newN = (h.newN || 0) + 1;
    else h.reviewN = (h.reviewN || 0) + 1;
    S.history[todayStr()] = h;
    save();
    renderCombo();

    qIndex++;
    showCard();
  }

  function finishRound() {
    $("studyActions").style.display = "none";
    $("startStudyRow").style.display = "flex";
    $("sessBar").style.width = "100%";
    $("sessCount").textContent = queue.length + " / " + queue.length;
    $("cardDoneCard").style.display = "block";
    const total = roundRight + roundWrong;
    const allRight = total > 0 && roundWrong === 0;
    addXp(roundRight * 5 + (allRight ? 25 : 0), null);   // 一轮一结，不每题飘字
    $("roundSummary").innerHTML =
      (mode === "new" ? "新词" : "复习") + " " + total + " 张：记住 <b>" + roundRight +
      "</b>，没想起来 " + roundWrong +
      "。没想起来的已退回第 1 盒，明天会优先出现。" +
      (allRight ? "<br>🌟 全对！额外 +30 XP" : "");
    if (allRight) {
      toast("🌟 全对！这轮很稳");
      confetti(50);
    }
    renderToday();
    renderProgress();
  }

  /* ================= 导入自己的词表 ================= */

  function parseWordLines(text) {
    const out = [];
    String(text || "").split(/\r?\n/).forEach(function (raw) {
      let line = raw.replace(/^\s*(\d+[.)、]?|[①-⑳])\s*/, "").trim();
      if (!line) return;
      // 用「第一个中文字符」切分：左边英文、右边中文
      const m = line.match(/^([^\u4e00-\u9fa5]+?)[\s,，\t;；\|·:：]+([\u4e00-\u9fa5][\s\S]*)$/);
      let en, zh;
      if (m) {
        en = m[1].replace(/[\s,，;；\t\|·]+$/, "").trim();
        zh = m[2].trim();
      } else {
        const m2 = line.match(/^([\u4e00-\u9fa5][\s\S]*?)[\s,，\t]+([A-Za-z][A-Za-z\s'\-]*)$/);
        if (m2) { zh = m2[1].trim(); en = m2[2].trim(); }
        else return;
      }
      if (!en || !zh) return;
      if (!/[A-Za-z]/.test(en)) return;
      out.push({ en: en, zh: zh });
    });
    return out;
  }

  function renderImportCount() {
    const n = (S.custom || []).length;
    const el = $("importCount");
    if (!el) return;
    el.textContent = n
      ? "已导入 " + n + " 个词。回到上面选「我的词表」就能开始练。"
      : "还没有导入任何词。";
  }

  function importWords() {
    const ta = $("importText");
    const list = parseWordLines(ta ? ta.value : "");
    if (!list.length) {
      toast("没认出词来。试试每行写成「英文 中文」");
      return;
    }
    S.custom = S.custom || [];
    const have = {};
    CARDS.forEach(c => { have[String(c.en).toLowerCase()] = 1; });
    let added = 0, dup = 0;
    list.forEach(function (w) {
      const k = w.en.toLowerCase();
      if (have[k]) { dup++; return; }
      have[k] = 1;
      S.custom.push(w);
      CARDS.push({ en: w.en, zh: w.zh, ipa: "", pos: "自导入", sy: "", ex: "", u: "MY", g: "" });
      added++;
    });
    save();
    computeUnits();
    renderImportCount();
    renderUnitBars();
    renderUnitProgress();
    if (ta) ta.value = "";
    if (added) {
      setUnit("MY");
      toast("导入 " + added + " 个词" + (dup ? "，" + dup + " 个重复已跳过" : "") + " ✓");
    } else {
      toast("这些词都已经有了（跳过 " + dup + " 个）");
    }
  }

  function clearCustom() {
    const n = (S.custom || []).length;
    if (!n) { toast("本来就是空的"); return; }
    for (let i = CARDS.length - 1; i >= 0; i--) if (CARDS[i].u === "MY") CARDS.splice(i, 1);
    S.custom = [];
    S.unit = "all";
    save();
    computeUnits();
    renderImportCount();
    renderUnitBars();
    renderUnitProgress();
    toast("已清空 " + n + " 个自导入的词");
  }

  /* ================= 跟读对比（录音 + 波形 + A/B） ================= */

  const PRON = {
    group: "全部", list: [], idx: 0,
    ctx: null, stream: null, rec: null, chunks: [],
    mineUrl: null, mineAudio: null, mineEnv: null, mineDur: 0,
    stdEnv: null, stdDur: 0, stdCache: {},
    recording: false, autoStop: 0, abTimer: null, lastBlob: null
  };

  function AC() {
    if (!PRON.ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      PRON.ctx = new C();
    }
    if (PRON.ctx.state === "suspended") PRON.ctx.resume();
    return PRON.ctx;
  }

  function waveEnv(buf, n) {
    const d = buf.getChannelData(0);
    const step = Math.max(1, Math.floor(d.length / n));
    const out = [];
    let max = 0;
    for (let i = 0; i < n; i++) {
      let s = 0, c = 0;
      for (let j = i * step; j < (i + 1) * step && j < d.length; j++) { s += d[j] * d[j]; c++; }
      const v = Math.sqrt(s / (c || 1));
      out.push(v);
      if (v > max) max = v;
    }
    return out.map(v => (max ? v / max : 0));
  }

  function drawWave(cv, env, c1, c2) {
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    if (!env || !env.length) {
      ctx.fillStyle = "#e8edf8";
      ctx.fillRect(0, H / 2 - 1, W, 2);
      return;
    }
    const n = env.length;
    const bw = W / n;
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    for (let i = 0; i < n; i++) {
      const h = Math.max(2, env[i] * (H - 6));
      const x = i * bw + bw * 0.18;
      const w = Math.max(1.4, bw * 0.64);
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, (H - h) / 2, w, h, w / 2);
      else ctx.rect(x, (H - h) / 2, w, h);
      ctx.fill();
    }
  }

  function ipaOfWord(w) {
    for (let i = 0; i < PHONEMES.length; i++) {
      const items = PHONEMES[i].items || [];
      for (let k = 0; k < items.length; k++) {
        if ((items[k].words || []).indexOf(w) >= 0) return items[k].s;
      }
    }
    const c = CARDS.filter(x => x.en === w)[0];
    return c ? (c.ipa || "") : "";
  }

  function pronSources() {
    const out = [];
    PHONEMES.forEach(function (g) {
      (g.items || []).forEach(function (it) {
        (it.words || []).forEach(function (w) {
          if (!out.some(x => x.w === w)) out.push({ w: w, g: g.g, ipa: it.s });
        });
      });
    });
    return out;
  }

  function pronListNow() {
    const all = pronSources();
    return PRON.group === "全部" ? all : all.filter(x => x.g === PRON.group);
  }

  function renderPronPicker() {
    const gs = $("pronGroups");
    if (gs) {
      const groups = ["全部"].concat(PHONEMES.map(p => p.g));
      gs.innerHTML = "";
      groups.forEach(function (g) {
        const b = document.createElement("button");
        b.className = "subtab" + (g === PRON.group ? " on" : "");
        b.textContent = g;
        b.onclick = function () {
          PRON.group = g;
          renderPronPicker();
        };
        gs.appendChild(b);
      });
    }

    const box = $("pronWords");
    if (!box) return;
    PRON.list = pronListNow();
    box.innerHTML = "";
    PRON.list.forEach(function (item, i) {
      const rec = (S.pron || {})[item.w] || {};
      const b = document.createElement("button");
      b.className = "pchip" + (item.w === PRON.word ? " on" : "");
      b.innerHTML = item.w + (rec.ok ? '<span class="pok">✓</span>' : "");
      b.onclick = function () { setPronWord(item.w); };
      box.appendChild(b);
    });
  }

  function setPronWord(w) {
    if (!w) return;
    PRON.word = w;
    const i = PRON.list.findIndex(x => x.w === w);
    if (i >= 0) PRON.idx = i;
    PRON.mineEnv = null; PRON.mineDur = 0; PRON.stdEnv = null; PRON.stdDur = 0;
    if ($("pWord")) $("pWord").textContent = w;
    if ($("pIpa")) $("pIpa").textContent = ipaOfWord(w) || "";
    if ($("pCount")) {
      const tot = PRON.list.length || 1;
      $("pCount").textContent = (PRON.idx + 1) + " / " + tot + "　已打勾 " + Object.keys(S.pron || {}).length;
    }
    if ($("pMeta")) $("pMeta").textContent = "还没有录音。按住上面的按钮说一遍。";
    drawWave($("waveStd"), null);
    drawWave($("waveMine"), null);
    renderPronPicker();
    loadStdWave();
  }

  function loadStdWave() {
    const w = PRON.word;
    if (!w) return;
    if (PRON.stdCache[w]) {
      PRON.stdEnv = PRON.stdCache[w].env;
      PRON.stdDur = PRON.stdCache[w].dur;
      drawWave($("waveStd"), PRON.stdEnv, "#bfe0ff", "#7cc4ff");
      updatePronMeta();
      return;
    }
    const t = ttsOf(w);
    const url = (t && t.normal) || audioOf(w) || "";
    const ctx = AC();
    if (!url || !ctx) return;
    fetch(url).then(r => r.arrayBuffer()).then(ab => ctx.decodeAudioData(ab)).then(function (buf) {
      const o = { env: waveEnv(buf, 56), dur: buf.duration };
      PRON.stdCache[w] = o;
      if (PRON.word !== w) return;
      PRON.stdEnv = o.env; PRON.stdDur = o.dur;
      drawWave($("waveStd"), PRON.stdEnv, "#bfe0ff", "#7cc4ff");
      updatePronMeta();
    }).catch(function () { /* 解不出来就只显示空的 */ });
  }

  function updatePronMeta() {
    const el = $("pMeta");
    if (!el) return;
    if (!PRON.mineDur) {
      el.textContent = PRON.stdDur
        ? "标准音 " + PRON.stdDur.toFixed(2) + " 秒。按住按钮说一遍，就能对比了。"
        : "还没有录音。按住上面的按钮说一遍。";
      return;
    }
    const ratio = PRON.stdDur ? PRON.mineDur / PRON.stdDur : 1;
    let judge;
    if (!PRON.stdDur) judge = "";
    else if (ratio > 1.4) judge = "　·　你说得比标准慢不少（" + ratio.toFixed(1) + " 倍），可能拖了";
    else if (ratio < 0.68) judge = "　·　你说得比标准快不少（" + ratio.toFixed(1) + " 倍），可能吞音了";
    else judge = "　·　长度差不多";
    el.innerHTML = "标准 <b>" + PRON.stdDur.toFixed(2) + "s</b>　｜　你的 <b>" + PRON.mineDur.toFixed(2) + "s</b>" + judge;
  }

  async function pronStart() {
    if (PRON.recording) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      toast("这个浏览器不支持录音，换 Chrome 或 Edge 试试");
      return;
    }
    try {
      if (!PRON.stream) PRON.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      toast("麦克风没开。地址栏左边那个锁，把「麦克风」设成允许");
      return;
    }
    let mr;
    try { mr = new MediaRecorder(PRON.stream); }
    catch (e) { mr = null; }
    if (!mr) { toast("这台设备录不了音"); return; }

    PRON.chunks = [];
    mr.ondataavailable = function (e) { if (e.data && e.data.size) PRON.chunks.push(e.data); };
    mr.onstop = function () { pronAfterRecord(mr.mimeType); };
    mr.start();
    PRON.rec = mr;
    PRON.recording = true;

    const btn = $("pRec");
    if (btn) { btn.classList.add("rec"); btn.textContent = "🔴 在听…松手结束"; }
    PRON.autoStop = setTimeout(pronStop, 5000);
  }

  function pronStop() {
    if (!PRON.recording) return;
    PRON.recording = false;
    clearTimeout(PRON.autoStop);
    const btn = $("pRec");
    if (btn) { btn.classList.remove("rec"); btn.textContent = "🎤 按住说"; }
    try { if (PRON.rec && PRON.rec.state !== "inactive") PRON.rec.stop(); } catch (e) {}
  }

  function pronAfterRecord(mime) {
    const blob = new Blob(PRON.chunks, { type: mime || "audio/webm" });
    if (!blob.size) { toast("没录到声音，再试一次"); return; }
    PRON.lastBlob = blob;
    if (PRON.mineUrl) URL.revokeObjectURL(PRON.mineUrl);
    PRON.mineUrl = URL.createObjectURL(blob);
    PRON.mineAudio = new Audio(PRON.mineUrl);

    const ctx = AC();
    if (ctx) {
      blob.arrayBuffer().then(ab => ctx.decodeAudioData(ab)).then(function (buf) {
        PRON.mineEnv = waveEnv(buf, 56);
        PRON.mineDur = buf.duration;
        drawWave($("waveMine"), PRON.mineEnv, "#c9bfff", "#7c5cff");
        updatePronMeta();
      }).catch(function () {
        if ($("pMeta")) $("pMeta").textContent = "录到了，但解不开波形（换个浏览器试试）。可以直接听。";
      });
    }
    drawWave($("waveMine"), null);
    if ($("pMeta")) $("pMeta").textContent = "录好了，正在回放…";
    try { PRON.mineAudio.play(); } catch (e) {}
  }

  function pronPlayStd(cb) {
    const t = ttsOf(PRON.word);
    const url = (t && t.normal) || audioOf(PRON.word) || "";
    if (!url) { if (cb) cb(); return; }
    const a = new Audio(url);
    a.onended = function () { if (cb) cb(); };
    a.onerror = function () { if (cb) cb(); };
    a.play().catch(function () { if (cb) cb(); });
  }

  function pronAB() {
    if (!PRON.mineAudio) { toast("先录一遍"); return; }
    if ($("pMeta")) $("pMeta").textContent = "先放标准音…";
    pronPlayStd(function () {
      if ($("pMeta")) $("pMeta").textContent = "现在放你的…";
      PRON.mineAudio.currentTime = 0;
      PRON.mineAudio.play().catch(function () {});
      PRON.mineAudio.onended = function () { updatePronMeta(); };
    });
  }

  function pronJudge(ok) {
    if (!PRON.word) return;
    S.pron = S.pron || {};
    const r = S.pron[PRON.word] || { ok: 0, tries: 0 };
    r.tries = (r.tries || 0) + 1;
    if (ok) { r.ok = (r.ok || 0) + 1; addXp(6); }
    S.pron[PRON.word] = r;
    save();
    renderPronPicker();
    renderBadges();
    if (ok) {
      toast("✓ 记下了。这条打勾了 " + Object.keys(S.pron).length + " 个词");
      const i = PRON.list.findIndex(x => x.w === PRON.word);
      if (i >= 0 && i < PRON.list.length - 1) setTimeout(function () { setPronWord(PRON.list[i + 1].w); }, 420);
    } else {
      toast("再听一遍标准音，注意是哪个音不对");
    }
  }

  function pronStep(dir) {
    if (!PRON.list.length) return;
    let i = PRON.idx + dir;
    if (i < 0) i = PRON.list.length - 1;
    if (i >= PRON.list.length) i = 0;
    setPronWord(PRON.list[i].w);
  }

  function bindPron() {
    const rec = $("pRec");
    if (rec) {
      rec.addEventListener("pointerdown", function (e) { e.preventDefault(); pronStart(); });
      rec.addEventListener("pointerup", function (e) { e.preventDefault(); pronStop(); });
      rec.addEventListener("pointercancel", function () { pronStop(); });
      rec.addEventListener("pointerleave", function () { pronStop(); });
    }
    if ($("pListen")) $("pListen").onclick = function () { speak(PRON.word); };
    if ($("pSlow")) $("pSlow").onclick = function () { speak(PRON.word, { slow: true }); };
    if ($("pMine")) $("pMine").onclick = function () {
      if (!PRON.mineAudio) { toast("先录一遍"); return; }
      PRON.mineAudio.currentTime = 0;
      PRON.mineAudio.play().catch(function () {});
    };
    if ($("pAB")) $("pAB").onclick = pronAB;
    if ($("pLike")) $("pLike").onclick = function () { pronJudge(true); };
    if ($("pRetry")) $("pRetry").onclick = function () { pronJudge(false); };
    if ($("pPrev")) $("pPrev").onclick = function () { pronStep(-1); };
    if ($("pNext")) $("pNext").onclick = function () { pronStep(1); };
  }

  /* ---------- 老师语速 ---------- */
  const SPEED_NAME = { slow: "🐢 慢速", normal: "🚶 标准", fast: "🐇 快速" };

  function renderAccent() {
    const box = $("accentChips");
    if (!box) return;
    [].forEach.call(box.children, b =>
      b.classList.toggle("on", b.getAttribute("data-ac") === (S.accent || "gb")));
  }

  function setAccent(v) {
    S.accent = v;
    save();
    renderAccent();
    toast(v === "gb" ? "已换成英音 🇬🇧" : "已换成美音 🇺🇸");
    if (PRON.list.length) setPronWord(PRON.list[PRON.idx] ? PRON.list[PRON.idx].w : "");
  }

  function bindAccent() {
    const box = $("accentChips");
    if (!box) return;
    [].forEach.call(box.children, b => {
      b.onclick = () => setAccent(b.getAttribute("data-ac"));
    });
  }

  function renderSpeed() {
    const box = $("speedChips");
    if (!box) return;
    const cur = S.speed || "normal";
    box.querySelectorAll(".spdchip").forEach(function (b) {
      b.classList.toggle("on", b.dataset.spd === cur);
    });
  }

  function setSpeed(v) {
    S.speed = v;
    save();
    renderSpeed();
    toast("老师语速：" + (SPEED_NAME[v] || v));
    lookDemo(v);
  }

  function lookDemo(v) {
    const w = (S.unit && S.unit !== "all" && unitCards().length) ? unitCards()[0].en : "hello";
    speak(w, v === "slow" ? { slow: true } : null);
  }

  function bindSpeed() {
    const box = $("speedChips");
    if (!box) return;
    box.querySelectorAll(".spdchip").forEach(function (b) {
      b.onclick = function () { setSpeed(b.dataset.spd); };
    });
  }

  /* ================= 读背短文 ================= */
  let artCur = null;      // 当前文章对象
  let artLine = 0;        // 正在读的行
  let artStop = false;    // 连读中断标志
  let artHideZh = false;
  let artBlank = false;

  function artOf(id) {
    if (typeof ARTICLES === "undefined") return null;
    return ARTICLES.find(a => a.id === id) || null;
  }

  function renderArticles() {
    const grid = $("artGrid");
    if (!grid) return;
    grid.innerHTML = "";
    if (typeof ARTICLES === "undefined") return;
    const list = ARTICLES.filter(a => S.unit === "all" || artUnit(a) === S.unit);
    if (!list.length) {
      grid.innerHTML = '<p class="muted small" style="padding:10px 2px">这个单元还没有短文。</p>';
      return;
    }
    list.forEach(a => {
      const d = document.createElement("div");
      d.className = "artitem";
      d.setAttribute("data-id", a.id);
      d.innerHTML =
        '<img src="' + imgSrc(a.img) + '" alt="' + a.u + '">' +
        '<div class="ameta">' +
        '<div class="au">' + a.u + "</div>" +
        '<div class="at">' + a.title + "</div>" +
        '<div class="ath">' + a.theme + " · " + a.lines.length + " 句</div>" +
        "</div>";
      d.onclick = () => openArticle(a.id);
      grid.appendChild(d);
    });
    renderArtDone();
  }

  function renderArtDone() {
    if (typeof ARTICLES === "undefined") return;
    const done = S.artDone || [];
    const nodes = document.querySelectorAll(".artitem");
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      const aid = el.getAttribute("data-id");
      const a = ARTICLES.filter(x => x.id === aid)[0];
      if (!a) continue;
      const old = el.querySelector(".adone");
      if (old) old.parentNode.removeChild(old);
      if (done.indexOf(a.id) >= 0) {
        const sp = document.createElement("span");
        sp.className = "adone";
        sp.textContent = "✓ 读过";
        el.appendChild(sp);
      }
    }
  }

  function openArticle(id) {
    const a = artOf(id);
    if (!a) return;
    artCur = a;
    artLine = 0;
    stopSpeak();
    $("artIndex").style.display = "none";
    $("artDetail").style.display = "block";
    $("artImg").src = imgSrc(a.img);
    $("artImg").alt = a.title;
    $("artTitle").textContent = a.title;
    $("artTheme").textContent = a.u + " · " + a.theme;
    artHideZh = false;
    artBlank = false;
    $("artToggleZh").textContent = "👀 遮住中文";
    $("artToggleBlank").textContent = "✍️ 挖空背";
    $("artLines").className = "artlines";
    renderArtLines();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeArticle() {
    artStop = true;
    stopSpeak();
    artCur = null;
    $("artDetail").style.display = "none";
    $("artIndex").style.display = "block";
    renderArticles();
  }

  /* 把一句里的关键词换成空白 */
  function blankLine(en) {
    const parts = en.split(/(\s+)/);
    let best = -1, bestLen = 0;
    parts.forEach(function (w, i) {
      const core = w.replace(/[^a-zA-Z]/g, "");
      if (core.length >= 3 && core.length > bestLen) { best = i; bestLen = core.length; }
    });
    if (best < 0) return en;
    return parts.map(function (w, i) {
      return i === best ? '<span class="blank">' + w + "</span>" : w;
    }).join("");
  }

  function renderArtLines() {
    const box = $("artLines");
    if (!box || !artCur) return;
    box.innerHTML = "";
    artCur.lines.forEach((ln, i) => {
      const li = document.createElement("li");
      if (i === artLine) li.className = "now";
      const shownEn = artBlank ? blankLine(ln.en) : ln.en;
      li.innerHTML =
        '<span class="an">' + (i + 1) + "</span>" +
        '<div class="txt"><div class="en">' + shownEn + "</div>" +
        '<div class="zh">' + ln.zh + "</div></div>" +
        '<button class="sbtn" data-i="' + i + '" title="听这一句">🔊</button>';
      li.querySelector(".en").onclick = () => {
        li.classList.add("tapped");
        if (artBlank) {
          artBlank = false;
          renderArtLines();
        }
      };
      li.querySelector(".sbtn").onclick = e => {
        e.stopPropagation();
        artStop = true;
        artLine = i;
        speakLine(i, false);
        renderArtLines();
      };
      box.appendChild(li);
    });
    if (artHideZh) box.classList.add("hidezh");
    else box.classList.remove("hidezh");
  }

  function speakLine(i, slow) {
    if (!artCur || !artCur.lines[i]) return;
    speak(artCur.lines[i].en, slow ? { slow: true } : null);
  }

  /* 整篇连读：一句一句串起来，读完自动跳到下一句高亮 */
  function playArticle(slow) {
    if (!artCur) return;
    artStop = false;
    let i = 0;
    const step = () => {
      if (artStop || !artCur || i >= artCur.lines.length) {
        if (!artStop && artCur) {
          toast("这一篇读完了，试着自己说一遍 🎉");
          markArtDone(artCur.id);
        }
        return;
      }
      artLine = i;
      renderArtLines();
      const txt = artCur.lines[i].en;
      i++;
      speak(txt, slow ? { slow: true } : null, () => setTimeout(step, slow ? 620 : 420));
    };
    step();
  }

  function markArtDone(id) {
    if (!S.artDone) S.artDone = [];
    if (S.artDone.indexOf(id) < 0) {
      S.artDone.push(id);
      addXp(15);
      toast("📖 这篇读过了，+15 XP");
      save();
      // 顺手把今天的「读背」任务打上勾
      const t = todayStr();
      const plan = PLAN.find(p => p.d === currentDay());
      if (plan) {
        const idx = plan.tasks.findIndex(x => x.indexOf("读背") >= 0);
        if (idx >= 0) {
          S.history[t] = S.history[t] || { tasks: [] };
          const tk = S.history[t].tasks || (S.history[t].tasks = []);
          if (tk.indexOf(idx) < 0) { tk.push(idx); save(); }
          renderToday();
        }
      }
    }
    renderArtDone();
  }


  let dictQueue = [];
  let dictIdx = 0;
  let dictRight = 0;

  function renderDictMode() {
    const box = $("dictModeChips");
    if (box) [].forEach.call(box.children, b =>
      b.classList.toggle("on", b.getAttribute("data-dm") === (S.dictMode || "word")));
    const tip = $("dictModeTip");
    if (tip) tip.textContent = (S.dictMode === "phrase")
      ? "听一句短语（如 be good at），整个写下来。大小写和标点不计入对错。"
      : "听一个词，写这个词。答完对答案，错的自动回第一盒。";
    const btn = $("dictStart");
    if (btn) btn.textContent = (S.dictMode === "phrase") ? "▶ 开始听写（5 个短语）" : "▶ 开始听写（5 个）";
  }

  function dictNorm(t) {
    return String(t || "").toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[.,!?;:"\u201c\u201d]/g, "")
      .replace(/\s+/g, " ").trim();
  }

  function startDictation() {
    const isPh = S.dictMode === "phrase";
    const scope = CARDS.filter(c => unitOk(c));
    // 单词模式只取「纯字母」；短语模式取「含空格」的多词块
    const pool0 = scope.filter(c => isPh ? /\s/.test(c.en) : /^[a-zA-Z]+$/.test(c.en));
    const learned = pool0.filter(c => S.records[c.en]);
    if (!learned.length) {
      toast(isPh
        ? "「" + unitName() + "」里还没学过短语。先去「词块」把这些短语过一遍，再来听写"
        : "先把「" + unitName() + "」的词块学一遍，学过的词才会拿来听写");
      switchTab("cards");
      return;
    }
    const pool = learned;
    $("dictHint").textContent = isPh ? "听发音，写出英文短语（大小写、标点不计）" : "听发音，写出英文单词";
    dictQueue = shuffle(pool.slice()).slice(0, 5);
    dictIdx = 0;
    dictRight = 0;
    $("dictBox").style.display = "block";
    $("dictResult").style.display = "none";
    $("dictInput").value = "";
    nextDict();
  }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function nextDict() {
    if (dictIdx >= dictQueue.length) {
      $("dictLabel").textContent = "完成";
      $("dictScore").textContent = "正确 " + dictRight + " / " + dictQueue.length;
      $("dictBar").style.width = "100%";
      $("dictResult").style.display = "block";
      const allRight = dictRight === dictQueue.length;
      $("dictResult").className = "result " + (allRight ? "ok" : "no");
      $("dictResult").innerHTML =
        '<span class="big">' + (allRight ? "🎉 全对！" : "听写完成") + "</span>正确 " +
        dictRight + " / " + dictQueue.length + "。" +
        (allRight ? "太稳了，明天继续。" : "错的词已经进错词本，明天再来一遍。");
      if (allRight) {
        S.dictPerfect = (S.dictPerfect || 0) + 1;
        addXp(40, null);
        save();
        toast("🎉 听写全对！+40 XP");
        confetti(56);
      } else {
        addXp(dictRight * 6, null);
      }
      renderBadges();
      return;
    }
    const c = dictQueue[dictIdx];
    $("dictLabel").textContent = "第 " + (dictIdx + 1) + " / " + dictQueue.length;
    $("dictScore").textContent = "正确 " + dictRight;
    $("dictBar").style.width = Math.round((dictIdx / dictQueue.length) * 100) + "%";
    $("dictHint").textContent = "提示：" + c.zh + "（" + c.pos + "）";
    $("dictInput").value = "";
    $("dictInput").disabled = false;
    $("dictResult").style.display = "none";
    $("dictInput").focus();
    speak(cardSay(c), 0.8);
  }

  function checkDict() {
    if (dictIdx >= dictQueue.length) return;
    const c = dictQueue[dictIdx];
    const val = dictNorm($("dictInput").value);
    const ans = dictNorm(c.en);
    const r = $("dictResult");
    r.style.display = "block";
    if (val === ans) {
      dictRight++;
      r.className = "result ok";
      r.innerHTML = '<span class="big">✓ 对了</span>' + c.en + "　" + (c.ipa || "");
      addXp(10, null);
      const rec = S.records[c.en] || { box: 1, right: 0, wrong: 0, intro: todayStr() };
      rec.right = (rec.right || 0) + 1;
      rec.box = Math.min(5, (rec.box || 1) + 1);
      rec.due = addDays(todayStr(), GAP[rec.box] || 1);
      rec.last = todayStr();
      S.records[c.en] = rec;
      save();
    } else {
      r.className = "result no";
      r.innerHTML =
        '<span class="big">✗ 再记一次</span>你写的：' + (val || "（空）") +
        "<br>正确：" + c.en + "　" + (c.ipa || "") +
        "<br>音节：" + (c.sy || "—");
      const rec = S.records[c.en] || { box: 1, right: 0, wrong: 0, intro: todayStr() };
      rec.wrong = (rec.wrong || 0) + 1;
      rec.box = 1;
      rec.due = addDays(todayStr(), 1);
      rec.last = todayStr();
      S.records[c.en] = rec;
      save();
    }
    dictIdx++;
    setTimeout(() => {
      if (dictIdx < dictQueue.length) nextDict();
      else nextDict();
    }, val === ans ? 700 : 2200);
  }

  /* ================= 进度页 ================= */
  function renderProgress() {
    renderBadges();
    renderUnitBars();
    renderUnitProgress();

    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    Object.values(S.records).forEach(r => {
      const b = Math.min(5, Math.max(1, r.box || 1));
      counts[b]++;
    });
    const maxN = Math.max(1, ...Object.values(counts));
    const bb = $("boxBars");
    bb.innerHTML = "";
    [1, 2, 3, 4, 5].forEach(b => {
      const row = document.createElement("div");
      row.className = "boxrow";
      row.innerHTML =
        '<span class="name">' + BOXNAME[b].split(" · ")[0] + '</span>' +
        '<span class="bar"><i style="width:' + Math.round((counts[b] / maxN) * 100) + '%"></i></span>' +
        '<span class="num">' + counts[b] + "</span>";
      bb.appendChild(row);
    });

    const wrongs = Object.keys(S.records)
      .filter(k => (S.records[k].wrong || 0) >= 2)
      .map(k => ({ k, r: S.records[k] }))
      .sort((a, b) => b.r.wrong - a.r.wrong)
      .slice(0, 30);
    const wl = $("wrongList");
    wl.innerHTML = "";
    if (!wrongs.length) {
      wl.innerHTML = '<li style="cursor:default"><span style="color:#6b7787">还没有错词，很好。</span></li>';
    }
    wrongs.forEach(({ k, r }) => {
      const li = document.createElement("li");
      li.innerHTML = "<b>" + k + "</b><span>错 " + r.wrong + " 次 · " + BOXNAME[r.box] + "</span>";
      li.onclick = () => speak(k, null);
      wl.appendChild(li);
    });

    const pl = $("planList");
    pl.innerHTML = "";
    const cur = currentDay();
    PLAN.forEach(p => {
      const li = document.createElement("li");
      if (p.d === cur) li.className = "cur";
      li.innerHTML =
        '<span class="d">D' + p.d + "</span>" +
        '<span class="ph">' + p.phase + "</span>" +
        "<span>" + p.title + "</span>";
      pl.appendChild(li);
    });
  }

  /* ================= Tab ================= */
  function switchTab(name) {
    document.querySelectorAll(".tab").forEach(t =>
      t.classList.toggle("active", t.dataset.tab === name)
    );
    document.querySelectorAll(".panel").forEach(p =>
      p.classList.toggle("active", p.id === "panel-" + name)
    );
    if (name === "progress") renderProgress();
    if (name === "articles") renderArticles();
    if (name === "duel") renderDuelTab();
    if (name === "dictation") renderDictMode();
    if (name !== "duel" && D && !D.over) duelQuit();
    stopSpeak();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ================= 单词擂台 ================= */
  const DCFG = { mode: "bot", diff: 2, quiz: "zh2en", len: 180, perQ: 8, hero: "fire" };
  let D = null; // 当前对局

  function duelCfg() {
    if (!S.duel) S.duel = JSON.parse(JSON.stringify(DCFG));
    Object.keys(DCFG).forEach(k => { if (S.duel[k] === undefined) S.duel[k] = DCFG[k]; });
    return S.duel;
  }

  function duelPool() {
    const planU = (PLAN[currentDay() - 1] || {}).unit;
    let all = unitCards();
    if (S.unit === "all" && !planU) {
      /* 音标阶段还没定单元：只在「起始单元」或「学过的词」里出题，别从 498 个词里乱抽 */
      const learnedAll = all.filter(c => S.records[c.en]);
      all = learnedAll.length >= 8 ? learnedAll : CARDS.filter(c => c.u === "S1");
    }
    const learned = all.filter(c => S.records[c.en]);
    return { all: all, use: learned.length >= 8 ? learned : all };
  }

  function setChipGroup(el, val) {
    if (!el) return;
    [].forEach.call(el.children, b => b.classList.toggle("on", b.getAttribute("data-v") === String(val)));
  }

  function renderDuelHome() {
    const cfg = duelCfg();

    // 难度
    const diffBox = $("duelDiff");
    if (diffBox && !diffBox.children.length) {
      DUEL_DIFFS.forEach((d, i) => {
        const b = document.createElement("button");
        b.className = "dopt";
        b.setAttribute("data-v", String(i));
        b.textContent = d.av + " " + d.k;
        b.onclick = () => { cfg.diff = i; save(); renderDuelHome(); };
        diffBox.appendChild(b);
      });
    }
    setChipGroup(diffBox, cfg.diff);
    setChipGroup($("duelMode"), cfg.mode);
    setChipGroup($("duelQuiz"), cfg.quiz);
    setChipGroup($("duelLen"), cfg.len);
    setChipGroup($("duelPerQ"), cfg.perQ);

    const ds = $("duelDiffSec");
    if (ds) ds.style.display = cfg.mode === "bot" ? "block" : "none";

    // 英雄
    const hs = $("duelHeroes");
    if (hs && !hs.children.length) {
      DUEL_HEROES.forEach(h => {
        const b = document.createElement("button");
        b.className = "heroitem";
        b.setAttribute("data-v", h.id);
        b.innerHTML = '<span class="hav">' + h.av + '</span>' +
          '<b>' + h.name + "</b><em>" + h.title + "</em>";
        b.onclick = () => { cfg.hero = h.id; save(); renderDuelHome(); };
        hs.appendChild(b);
      });
    }
    if (hs) {
      [].forEach.call(hs.children, b =>
        b.classList.toggle("on", b.getAttribute("data-v") === cfg.hero));
    }

    // 词池说明
    const p = duelPool();
    const el = $("duelPool");
    if (el) {
      const learnedN = p.all.filter(c => S.records[c.en]).length;
      el.textContent = "词源：" + unitName() + " · " + p.all.length + " 个词块（已学过 " +
        learnedN + " 个）· 这局用 " + p.use.length + " 个";
    }
  }

  function duelShow(which) {
    $("duelHome").style.display = which === "home" ? "block" : "none";
    $("duelArena").style.display = which === "arena" ? "block" : "none";
    $("duelEnd").style.display = which === "end" ? "block" : "none";
  }

  function shuffleA(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function makeQuestion() {
    const cfg = duelCfg();
    const pool = D.pool;
    const card = pool[Math.floor(Math.random() * pool.length)];
    const kind = cfg.quiz === "mix" ? (Math.random() < 0.5 ? "zh2en" : "en2zh") : cfg.quiz;

    const others = pool.filter(c => c.en !== card.en);
    const distract = shuffleA(others.slice()).slice(0, 3);
    while (distract.length < 3) distract.push({ en: "??", zh: "??", ipa: "" });

    const opts = [{ card: card, ok: true }].concat(distract.map(c => ({ card: c, ok: false })));
    shuffleA(opts);

    return {
      card: card,
      kind: kind,
      prompt: kind === "zh2en" ? card.zh : card.en,
      sub: kind === "zh2en" ? "选出对应的英文" : card.ipa || "选出对应的中文",
      opts: opts.map(o => ({
        ok: o.ok,
        text: kind === "zh2en" ? o.card.en : o.card.zh
      })),
      spoken: kind === "en2zh"
    };
  }

  function D_hero(idx) {
    const cfg = duelCfg();
    if (idx === 0) return DUEL_HEROES.filter(h => h.id === cfg.hero)[0] || DUEL_HEROES[0];
    if (cfg.mode === "bot") {
      const d = DUEL_DIFFS[cfg.diff];
      return { av: d.av, name: d.k, title: "电脑对手", line: "", ult: "全力一击" };
    }
    return DUEL_HEROES.filter(h => h.id === cfg.hero2)[0] || DUEL_HEROES[1];
  }

  function duelStart() {
    const p = duelPool();
    if (p.use.length < 4) {
      toast("这个词太少，先多学几张卡再来打");
      return;
    }
    const cfg = duelCfg();
    D = {
      pool: p.use,
      hp: [100, 100],
      combo: [0, 0],
      eng: [0, 0],
      maxCombo: [0, 0],
      right: [0, 0],
      wrong: [0, 0],
      wrongWords: [],
      turn: 0,
      q: null,
      leftMs: cfg.len > 0 ? cfg.len * 1000 : 0,
      startedAt: Date.now(),
      over: false,
      botTimer: null,
      qTimer: null,
      tick: null,
      locked: false
    };

    $("favA").textContent = D_hero(0).av;
    $("fnA").textContent = cfg.mode === "pvp" ? "玩家一" : "你";
    $("favB").textContent = D_hero(1).av;
    $("fnB").textContent = cfg.mode === "pvp" ? "玩家二" : "电脑";

    duelShow("arena");
    renderDuelHud();
    startDuelClock();
    duelAsk();
  }

  function renderDuelHud() {
    if (!D) return;
    [0, 1].forEach(i => {
      const k = i === 0 ? "A" : "B";
      const hp = Math.max(0, Math.round(D.hp[i]));
      const bar = $("hp" + k);
      if (bar) bar.style.width = hp + "%";
      const t = $("hpTxt" + k);
      if (t) t.textContent = hp;
      const st = $("fst" + k);
      if (st) st.textContent = "连击 " + D.combo[i];
      const en = $("eng" + k);
      if (en) en.style.width = (D.eng[i] / 5 * 100) + "%";
      const f = $("f" + k);
      if (f) f.classList.toggle("acting", D.turn === i && !D.over);
    });
  }

  function startDuelClock() {
    stopDuelTimers();
    D.tick = setInterval(() => {
      if (!D || D.over) return;
      if (D.leftMs > 0) {
        D.leftMs -= 200;
        const s = Math.max(0, Math.ceil(D.leftMs / 1000));
        const el = $("duelLeft");
        if (el) el.textContent = "剩余 " + Math.floor(s / 60) + ":" + pad(s % 60);
        if (D.leftMs <= 0) {
          stopDuelTimers();
          duelFinish();
        }
      }
    }, 200);
  }

  function stopDuelTimers() {
    if (!D) return;
    if (D.tick) clearInterval(D.tick);
    if (D.qTimer) clearInterval(D.qTimer);
    if (D.botTimer) clearTimeout(D.botTimer);
    D.tick = D.qTimer = D.botTimer = null;
  }

  function duelAsk() {
    if (!D || D.over) return;
    D.locked = false;
    D.q = makeQuestion();

    const cfg = duelCfg();
    const who = D.turn;
    const turnEl = $("duelTurn");
    if (turnEl) {
      turnEl.textContent = cfg.mode === "pvp"
        ? (who === 0 ? "⬅️ 玩家一 出手" : "玩家二 出手 ➡️")
        : (who === 0 ? "你的回合" : "电脑回合…");
    }

    const pr = $("qPrompt");
    if (pr) {
      pr.textContent = D.q.prompt;
    }
    const sub = $("qSub");
    if (sub) {
      sub.textContent = D.q.kind === "zh2en"
        ? "选出 " + D.q.card.en.split(" ").length + " 个词的那句英文"
        : (D.q.card.ipa || "");
    }
    const pp = $("qPrompt");
    if (pp) {
      pp.classList.remove("pulse");
      void pp.offsetWidth;
      pp.classList.add("pulse");
    }
    const sp = $("qSpeak");
    if (sp) sp.style.display = D.q.spoken ? "inline-flex" : "none";
    renderDuelHud();

    const box = $("qOpts");
    if (box) {
      box.innerHTML = "";
      box.className = "opts" + (cfg.mode === "pvp" && who === 1 ? " rightside" : "");
      D.q.opts.forEach((o, i) => {
        const b = document.createElement("button");
        b.className = "opt";
        b.setAttribute("data-i", String(i));
        b.textContent = o.text;
        b.onclick = () => duelChoose(i, b);
        box.appendChild(b);
      });
    }

    // 计时
    const bar = $("qTimerBar");
    if (bar) bar.style.width = "100%";
    if (D.qTimer) clearInterval(D.qTimer);
    if (cfg.perQ > 0) {
      let left = cfg.perQ * 1000;
      const total = left;
      D.qTimer = setInterval(() => {
        if (!D || D.over || D.locked) return;
        left -= 100;
        if (bar) bar.style.width = Math.max(0, left / total * 100) + "%";
        if (left <= 0) {
          clearInterval(D.qTimer);
          D.qTimer = null;
          duelResolve(false, null, true);
        }
      }, 100);
    }

    if (who === 1) botThink();
  }

  function botThink() {
    const cfg = duelCfg();
    const d = DUEL_DIFFS[cfg.diff];
    const delay = Math.min(cfg.perQ > 0 ? cfg.perQ * 1000 - 500 : 99999, d.t);
    D.botTimer = setTimeout(() => {
      if (!D || D.over || D.locked) return;
      const good = Math.random() < d.acc;
      let idx = -1;
      for (let i = 0; i < D.q.opts.length; i++) {
        if (D.q.opts[i].ok === good) { idx = i; break; }
      }
      if (idx < 0) idx = 0;
      const btns = $("qOpts").children;
      duelResolve(D.q.opts[idx].ok, btns[idx] || null, false);
    }, delay);
  }

  function duelChoose(i, btn) {
    if (!D || D.over || D.locked) return;
    const cfg = duelCfg();
    if (D.turn === 1 && cfg.mode === "bot") return;
    duelResolve(D.q.opts[i].ok, btn, false);
  }

  function duelResolve(ok, btn, timeout) {
    if (!D || D.over || D.locked) return;
    D.locked = true;
    if (D.qTimer) { clearInterval(D.qTimer); D.qTimer = null; }
    if (D.botTimer) { clearTimeout(D.botTimer); D.botTimer = null; }

    const who = D.turn;
    const opp = 1 - who;
    const card = D.q.card;
    const hero = D_hero(who);

    // 标记选项
    const btns = $("qOpts").children;
    [].forEach.call(btns, (b, i) => {
      if (D.q.opts[i].ok) b.classList.add("ok");
    });
    if (btn && !ok) btn.classList.add("no");

    if (!timeout) {
      const r = S.records[card.en] || { box: 1, right: 0, wrong: 0, intro: todayStr() };
      if (ok) {
        r.right = (r.right || 0) + 1;
        r.box = Math.min(5, (r.box || 1) + 1);
        D.right[who]++;
        D.combo[who]++;
        if (D.combo[who] > D.maxCombo[who]) D.maxCombo[who] = D.combo[who];
        if (D.combo[who] > (S.bestCombo || 0)) S.bestCombo = D.combo[who];
        D.eng[who]++;
        S.combo = (S.combo || 0) + 1;
      } else {
        r.wrong = (r.wrong || 0) + 1;
        r.box = 1;
        D.wrong[who]++;
        D.combo[who] = 0;
        D.eng[who] = 0;
        S.combo = 0;
        if (D.wrongWords.indexOf(card.en) < 0) D.wrongWords.push(card.en);
      }
      r.due = addDays(todayStr(), GAP[r.box] || 1);
      r.last = todayStr();
      if (!r.intro) r.intro = todayStr();
      S.records[card.en] = r;
      save();
    } else {
      D.combo[who] = 0;
      D.eng[who] = 0;
      S.combo = 0;
      if (D.wrongWords.indexOf(card.en) < 0) D.wrongWords.push(card.en);
      const r = S.records[card.en] || { box: 1, right: 0, wrong: 0, intro: todayStr() };
      r.wrong = (r.wrong || 0) + 1;
      r.box = 1;
      r.due = addDays(todayStr(), 1);
      S.records[card.en] = r;
      D.wrong[who]++;
      save();
    }

    // 伤害
    if (ok) {
      let dmg = 10 + Math.min(D.combo[who] - 1, 4) * 4;
      let ult = false;
      if (D.eng[who] >= 5) {
        D.eng[who] = 0;
        dmg += 18;
        ult = true;
      }
      D.hp[opp] -= dmg;
      flyDamage(opp, "-" + dmg, ult);
      if (ult) {
        toast("💥 " + hero.name + " 放大招：" + hero.ult + "！");
        confetti(34);
      } else if (D.combo[who] >= 3) {
        toast("🔥 连对 " + D.combo[who] + "！伤害 " + dmg);
      }
    } else {
      const self = timeout ? 8 : 6;
      D.hp[who] -= self;
      flyDamage(who, "-" + self, false);
      if (timeout) toast("⏰ 超时！自己掉血");
    }

    renderDuelHud();
    const cmb = $("qCombo");
    if (cmb) cmb.textContent = D.combo[who] >= 2 ? "连击 ×" + D.combo[who] : "";

    if (ok && D.q.spoken === false) speak(D.q.card.en);

    setTimeout(() => {
      if (!D || D.over) return;
      if (D.hp[0] <= 0 || D.hp[1] <= 0) { duelFinish(); return; }
      D.turn = opp;
      duelAsk();
    }, ok ? 700 : 1100);
  }

  function flyDamage(idx, text, big) {
    const host = $("duelArena");
    if (!host) return;
    const d = document.createElement("div");
    d.className = "dmgpop" + (big ? " big" : "") + (idx === 1 ? " onb" : " ona");
    d.textContent = text;
    host.appendChild(d);
    setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 900);
  }

  function duelFinish() {
    if (!D || D.over) return;
    D.over = true;
    stopDuelTimers();
    const cfg = duelCfg();
    const hp = [Math.max(0, D.hp[0]), Math.max(0, D.hp[1])];
    let win;
    if (hp[0] === hp[1]) win = "draw";
    else win = hp[0] > hp[1] ? 0 : 1;

    const total = D.right[0] + D.wrong[0] + D.right[1] + D.wrong[1];
    const rightSum = D.right[0] + D.right[1];
    const dur = Math.round((Date.now() - D.startedAt) / 1000);

    const t = $("deTitle");
    if (t) {
      if (cfg.mode === "bot") {
        t.textContent = win === 0 ? "🏆 你赢了！" : win === 1 ? "😤 惜败" : "🤝 平局";
      } else {
        t.textContent = win === 0 ? "🏆 玩家一 获胜" : win === 1 ? "🏆 玩家二 获胜" : "🤝 平局";
      }
    }
    const sub = $("deSub");
    if (sub) {
      sub.textContent = win === 0
        ? "血量 " + hp[0] + " : " + hp[1] + "，再打一局试试更高难度。"
        : win === 1 ? "血量 " + hp[0] + " : " + hp[1] + "，输的这局也晋级了记忆。"
          : "血量打成平手，势均力敌。";
    }

    const st = $("deStats");
    if (st) {
      const rows = [
        ["答题数", total],
        ["正确率", total ? Math.round(rightSum / total * 100) + "%" : "0%"],
        ["最高连击", "×" + Math.max(D.maxCombo[0], D.maxCombo[1])],
        ["用时", Math.floor(dur / 60) + ":" + pad(dur % 60)],
        ["剩余血", hp[0] + " / " + hp[1]]
      ];
      st.innerHTML = rows.map(r =>
        '<div class="destat"><em>' + r[0] + "</em><b>" + r[1] + "</b></div>").join("");
    }

    const wl = $("deWrong");
    if (wl) {
      wl.innerHTML = "";
      if (!D.wrongWords.length) {
        wl.innerHTML = '<li class="muted small">这一局没打错，厉害。</li>';
      } else {
        D.wrongWords.forEach(en => {
          const c = CARDS.filter(x => x.en === en)[0] || { en: en, zh: "", ipa: "" };
          const li = document.createElement("li");
          li.innerHTML = "<b>" + c.en + "</b><span>" + c.zh + "</span><em>" + (c.ipa || "") + "</em>";
          li.onclick = () => speak(c.en);
          wl.appendChild(li);
        });
      }
    }

    addXp(rightSum * 4 + (win === 0 ? 20 : 0), null);
    if (win === 0) {
      confetti(60);
      S.duelWin = (S.duelWin || 0) + 1;
      S.duelStreak = (S.duelStreak || 0) + 1;
      if (S.duelStreak > (S.duelBest || 0)) S.duelBest = S.duelStreak;
      if (hp[0] === 100) S.duelNoHit = (S.duelNoHit || 0) + 1;
    } else {
      S.duelStreak = 0;
    }
    save();
    duelShow("end");
    toast(win === 0 ? "🎉 赢下这一局，+30 XP" : "这局错的词已经进错词本了");
    renderProgress();
  }

  function duelQuit() {
    if (!D) return;
    D.over = true;
    stopDuelTimers();
    D = null;
    duelShow("home");
    renderDuelHome();
    renderImportCount();
  }

  function duelAgain() {
    duelShow("home");
    duelStart();
  }

  function renderDuelTab() {
    if (!D || D.over) {
      duelShow("home");
      renderDuelHome();
    }
  }

  /* ================= 事件绑定 ================= */
  document.querySelectorAll(".tab").forEach(t => {
    t.onclick = () => switchTab(t.dataset.tab);
  });

  /* ---------- 擂台 ---------- */
  [["duelMode", "mode"], ["duelQuiz", "quiz"], ["duelLen", "len"], ["duelPerQ", "perQ"]].forEach(pair => {
    const box = $(pair[0]);
    if (!box) return;
    [].forEach.call(box.children, b => {
      b.onclick = () => {
        const cfg = duelCfg();
        const v = b.getAttribute("data-v");
        cfg[pair[1]] = isNaN(Number(v)) || v === "" ? v : Number(v);
        if (pair[1] === "mode" || pair[1] === "quiz" || pair[1] === "len" || pair[1] === "perQ") {
          cfg[pair[1]] = (pair[1] === "mode" || pair[1] === "quiz") ? v : Number(v);
        }
        save();
        renderDuelHome();
      };
    });
  });

  if ($("duelStart")) $("duelStart").onclick = duelStart;
  if ($("duelQuit")) $("duelQuit").onclick = duelQuit;
  if ($("duelAgain")) $("duelAgain").onclick = duelAgain;
  if ($("duelBackHome")) $("duelBackHome").onclick = () => { D = null; duelShow("home"); renderDuelHome(); };
  if ($("qSpeak")) $("qSpeak").onclick = () => { if (D && D.q) speak(D.q.card.en); };

  $("startBtn").onclick = () => {
    const day = currentDay();
    const plan = PLAN.find(p => p.d === day);
    switchTab(plan && plan.phase === "音标" ? "phonics" : "cards");
  };
  /* 今天该读哪一篇：音标 7 天按顺序走 S1-S3 + U1-U4，
     词块 13 天按 7 个单元轮一遍再复习一轮 */
  function articleOfDay(day) {
    if (typeof ARTICLES === "undefined" || !ARTICLES.length) return null;
    const map1 = ["S1", "S2", "S3", "U1", "U2", "U3", "U4"];
    if (day <= 7) return artOf(map1[day - 1]) || ARTICLES[0];
    if (day >= 21) return ARTICLES[ARTICLES.length - 1];
    const units = ["U1", "U2", "U3", "U4", "U5", "U6", "U7"];
    return artOf(units[(day - 8) % 7]) || ARTICLES[0];
  }

  $("markDoneBtn").onclick = () => {    const t = todayStr();
    S.history[t] = S.history[t] || { tasks: [] };
    S.history[t].done = true;
    save();
    toast("今天标记为完成 ✓");
    renderToday();
  };

  $("todayArtBtn").onclick = () => {
    const a = articleOfDay(currentDay());
    switchTab("articles");
    if (a) openArticle(a.id);
  };

  $("flipCard").onclick = flip;
  $("btnKnow").onclick = e => { e.stopPropagation(); answer(true, e.currentTarget); };
  $("btnForgot").onclick = e => { e.stopPropagation(); answer(false, e.currentTarget); };
  if ($("importToggle")) $("importToggle").onclick = function () {
    const body = $("importBody");
    const open = body.style.display === "none";
    body.style.display = open ? "block" : "none";
    this.classList.toggle("open", open);
  };
  if ($("importBtn")) $("importBtn").onclick = importWords;
  if ($("importClearBtn")) $("importClearBtn").onclick = clearCustom;

  $("btnStartStudy").onclick = () => startStudy("new");
  $("btnReview").onclick = () => startStudy("review");
  $("btnNextRound").onclick = () => startStudy("new");
  $("btnSpeakCard").onclick = () => {
    if (queue[qIndex]) speak(cardSay(queue[qIndex]), null);
  };

  $("speakAllIpa").onclick = speakAll;
  $("stopSpeak").onclick = () => {
    speakStop = true;
    speakQueue = [];
    stopSpeak();
    toast("已停止");
  };

  // 音标页三段子导航
  document.querySelectorAll("#phSubnav .subtab").forEach(b => {
    b.onclick = () => switchPhonicsSub(b.dataset.sub);
  });
  const expBtn = $("phExpandAll");
  if (expBtn) {
    expBtn.onclick = () => {
      const box = $("sub-phonics");
      const on = box.classList.toggle("quiz");
      expBtn.textContent = on ? "👀 显示口诀" : "🙈 遮住口诀，先自己猜";
      if (on) toast("口诀已遮住，先自己读，读不出再点开");
    };
  }

  const dmBox = $("dictModeChips");
  if (dmBox) {
    [].forEach.call(dmBox.children, b => {
      b.onclick = () => {
        S.dictMode = b.getAttribute("data-dm");
        save();
        renderDictMode();
      };
    });
  }

  $("dictStart").onclick = startDictation;
  $("dictReplay").onclick = () => {
    if (dictQueue[dictIdx]) speak(cardSay(dictQueue[dictIdx]), null);
  };
  $("dictCheck").onclick = checkDict;
  $("dictShow").onclick = () => {
    if (dictQueue[dictIdx]) {
      $("dictResult").style.display = "block";
      $("dictResult").className = "result no";
      $("dictResult").innerHTML =
        '<span class="big">答案</span>' + dictQueue[dictIdx].en + "　" + (dictQueue[dictIdx].ipa || "");
    }
  };
  $("dictInput").addEventListener("keydown", e => {
    if (e.key === "Enter") checkDict();
  });
  // 听写时允许直接重播
  $("dictReplay").disabled = false;

  /* ---- 读背事件 ---- */
  $("artBack").onclick = closeArticle;
  $("artPlayAll").onclick = () => playArticle(false);
  $("artPlaySlow").onclick = () => playArticle(true);
  $("artStop").onclick = () => {
    artStop = true;
    stopSpeak();
    toast("已停止");
  };
  $("artToggleZh").onclick = () => {
    artHideZh = !artHideZh;
    $("artToggleZh").textContent = artHideZh ? "👀 显示中文" : "👀 遮住中文";
    renderArtLines();
    if (artHideZh) toast("中文已遮住，先自己说一遍；想不起来点句子");
  };
  $("artToggleBlank").onclick = () => {
    artBlank = !artBlank;
    $("artToggleBlank").textContent = artBlank ? "✍️ 显示全文" : "✍️ 挖空背";
    renderArtLines();
    if (artBlank) toast("关键词已挖空，看着中文说英文");
  };

  $("btnExport").onclick = () => {    const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "英语学习记录-" + todayStr() + ".json";
    a.click();
    URL.revokeObjectURL(a.href);
    toast("已导出");
  };
  $("btnReset").onclick = () => {
    if (confirm("确定清空全部学习进度吗？此操作不可恢复。")) {
      localStorage.removeItem(KEY);
      S = Object.assign({}, DEFAULT, { start: todayStr() });
      save();
      renderToday();
      renderProgress();
      toast("已清空");
    }
  };

  /* 键盘：空格翻卡，1/2 判分 */
  document.addEventListener("keydown", e => {
    if (!document.getElementById("panel-cards").classList.contains("active")) return;
    if (e.target.tagName === "INPUT") return;
    if (e.code === "Space") {
      e.preventDefault();
      if ($("studyActions").style.display !== "none") flip();
    }
    if (e.key === "1" && $("studyActions").style.display !== "none") answer(false);
    if (e.key === "2" && $("studyActions").style.display !== "none") answer(true);
  });

  /* ================= 启动 ================= */
  renderToday();
  renderPhonics();
  renderUnitBars();
  renderUnitProgress();
  renderDuelHome();
  renderArticles();
  renderProgress();
  renderImportCount();
  renderSpeed();
  bindSpeed();
  renderAccent();
  bindAccent();
  renderDictMode();
  renderPronPicker();
  if (PRON.list.length) setPronWord(PRON.list[0].w);
  bindPron();
  $("dictReplay").disabled = false;

  // 跨天自动推进
  setInterval(() => {
    const d = currentDay();
    if (d !== S.day) {
      S.day = d;
      save();
      renderToday();
      renderProgress();
    }
  }, 60000);

  // 首次提示
  if (!localStorage.getItem(KEY + "_seeded")) {
    localStorage.setItem(KEY + "_seeded", "1");
    save();
  }
})();
