/* ============================================================
 * 四教 · 无限自习室 —— 手机界面 / 无限流框架
 * 依赖：art.js（插画） + story.js（剧情数据）
 * 引擎只负责：锁屏/桌面/消息/相册/备忘/任务/相机/来电/循环/结局
 * 剧情替换：只改 story.js，不需要动这个文件
 * ============================================================ */

window.__jsErrors = [];
window.addEventListener("error", function (e) {
  window.__jsErrors.push((e.message || "error") + " @" + (e.filename || "") + ":" + (e.lineno || ""));
  try {
    var pre = document.createElement("pre");
    pre.id = "jserr";
    pre.style.display = "none";
    pre.textContent = window.__jsErrors.join("\n");
    document.body.appendChild(pre);
  } catch (err) {}
});
window.addEventListener("unhandledrejection", function (e) {
  window.__jsErrors.push("promise: " + (e.reason && e.reason.message ? e.reason.message : e.reason));
});

(function () {
  "use strict";

  var S = window.STORY;
  var ART = window.ART || {};
  var ENDING_KEY = "campus-infinite-endings-v1";

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var artUrl = function (key) {
    if (!key) return "";
    // 允许 story.js 直接引用本地图片/外链，方便替换成真实照片
    if (/^(https?:|data:|assets\/|\.{1,2}\/)/i.test(key) || /\.(png|jpe?g|webp|gif)$/i.test(key)) return key;
    var svg = ART[key] || ART.corridor || "";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };
  var wallpaperUrl = function () {
    if (S.meta.wallpaper) return S.meta.wallpaper;
    return artUrl("wallpaper");
  };
  var loopPill = function () {
    return state.loopKnown ? '<span class="loop-pill">LOOP ' + state.loop + "</span>" : "";
  };
  var appName = function (id) {
    var app = (S.meta.apps || []).filter(function (a) { return a.id === id; })[0];
    return app ? app.name : id;
  };
  var sceneName = function (id) {
    var map = {
      corridor: "四教 · 2F 走廊",
      classroom: "四教 · 309 自习室",
      stairs: "四教 · 楼梯间",
      mirror: "四教 · 4F 消防镜",
      lobby: "四教 · 1F 大厅",
      rain: "四教 · 门外"
    };
    return map[id] || "四教 · 未知区域";
  };

  var ICONS = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5h16v10.8H9l-5 3.6z"/><path d="M8 9.2h8M8 12.4h5"/></svg>',
    photos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M4 17l5-5 4 4 3-3 4 4"/></svg>',
    notes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
    tasks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14v16H5z"/><path d="M8 9l2 2 3-3M8 15l2 2 3-3"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="3"/><circle cx="12" cy="12" r="4"/><path d="M8 6l1.5-2h5L16 6"/></svg>',
    about: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>'
  };

  function loadEndings() {
    try {
      var raw = localStorage.getItem(ENDING_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      return obj && typeof obj === "object" ? obj : {};
    } catch (e) { return {}; }
  }

  function saveEndings() {
    try { localStorage.setItem(ENDING_KEY, JSON.stringify(state.ended)); } catch (e) {}
  }

  var state = {
    locked: true,
    app: "home",
    thread: "linwan",
    scene: "corridor",
    loop: 1,
    time: S.meta.time || "22:07",
    battery: S.meta.battery || 12,
    flags: [],
    rules: [],
    photos: [],
    messages: {},
    unread: {},
    seen: { rules: 0, photos: 0, tasks: false },
    loopKnown: false,
    notesUnlocked: false,
    thoughts: [],
    currentThought: "",
    started: false,
    ending: null,
    ended: loadEndings(),
    beatId: null,
    beat: null,
    choices: [],
    busy: false,
    typing: false,
    waitingAdvance: false,
    queue: [],
    queueIndex: 0,
    beatToken: 0,
    pendingNext: null,
    cameraAction: null,
    cameraUsed: false,
    call: null,
    viewer: null,
    objective: "",
    hint: "",
    token: 0
  };

  Object.keys(S.threads || {}).forEach(function (id) {
    state.messages[id] = [];
    state.unread[id] = 0;
  });
  (S.meta.lockNotifications || []).forEach(function (n) {
    if (n.app === "messages" && n.thread && state.unread[n.thread] !== undefined) {
      state.unread[n.thread] += 1;
    }
  });

  /* ---------------- 小工具 ---------------- */

  function toast(text) {
    var el = $("phoneToast");
    if (!el) return;
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("show"); }, 2200);
  }

  function has(arr, v) { return arr.indexOf(v) !== -1; }

  function addRules(ids) {
    var added = false;
    (ids || []).forEach(function (id) {
      if (S.rules[id] && !has(state.rules, id)) { state.rules.push(id); added = true; }
    });
    if (added && !state.notesUnlocked) unlockNotes();
  }

  function unlockNotes() {
    if (state.notesUnlocked) return;
    state.notesUnlocked = true;
    state.seen.rules = state.rules.length;
    toast("手机里多了一个「备忘录」。");
    if (!state.currentThought) {
      showThought("这些东西不对劲。我得找个地方记下来——手机还能用。");
    }
    render();
  }

  function showThought(text) {
    if (!text) return;
    state.currentThought = text;
    state.thoughts.push(text);
    var card = $("thoughtCard");
    if (card) {
      var p = card.querySelector("p");
      if (p) p.textContent = text;
      card.classList.add("show");
      clearTimeout(showThought._timer);
      showThought._timer = setTimeout(function () { card.classList.remove("show"); }, 7000);
    }
    renderDeskPanel();
  }

  function addPhotos(ids) {
    (ids || []).forEach(function (id) {
      if (S.photos[id] && !has(state.photos, id)) state.photos.push(id);
    });
  }

  function addFlags(ids) {
    (ids || []).forEach(function (id) { if (!has(state.flags, id)) state.flags.push(id); });
  }

  function applyEffects(obj) {
    if (!obj) return;
    addRules(obj.addRules);
    addPhotos(obj.addPhotos);
    addFlags(obj.flags);
  }

  function updateStatus() {
    $("statusTime").textContent = state.time;
    $("signal").textContent = state.call && state.call.active ? "通话中" : "无服务";
    $("batteryLabel").textContent = state.battery + "%";
    $("batteryFill").style.width = Math.max(4, state.battery) + "%";
    $("batteryFill").classList.toggle("low", state.battery <= 15);
  }

  function scrollChat() {
    var body = $("chatBody");
    if (body) body.scrollTop = body.scrollHeight;
  }

  function renderDeskPanel() {
    var panel = $("deskPanel");
    if (!panel) return;
    var rulesHtml;
    if (!state.notesUnlocked) {
      rulesHtml = '<div class="desk-locked">手机备忘录还没有解锁。<br>当主角意识到“需要记下来”时，这里会出现规则。</div>';
    } else if (!state.rules.length) {
      rulesHtml = '<div class="desk-empty">还没有记下任何规则。</div>';
    } else {
      rulesHtml = state.rules.map(function (id) {
        var r = S.rules[id];
        if (!r) return "";
        return '<div class="desk-rule ' + (r.type === "black" ? "black" : "red") + '"><span>' +
          (r.type === "black" ? "黑笔" : "红笔") + "</span>" + esc(r.text) + "</div>";
      }).join("");
    }
    panel.innerHTML =
      '<div class="desk-head"><span>DESK / 随身记录</span><b>' +
      (state.loopKnown ? "第 " + state.loop + " 次晚自习" : "22:07 · 四教") + "</b></div>" +
      '<div class="desk-block desk-thought-block"><div class="desk-label"><span>内心独白</span><em>THOUGHTS</em></div>' +
      '<p class="desk-thought">' + esc(state.currentThought || "……") + "</p></div>" +
      '<div class="desk-block"><div class="desk-label"><span>异常记录</span><em>' +
      (state.notesUnlocked ? state.rules.length + " / 6" : "未解锁") + "</em></div>" + rulesHtml + "</div>" +
      '<div class="desk-block"><div class="desk-label"><span>当前目标</span><em>OBJECTIVE</em></div>' +
      '<p class="desk-objective">' + esc(state.objective || "先看看四周。") + "</p></div>" +
      (state.notesUnlocked ? '<button class="desk-open" data-act="open-app" data-app="notes">打开手机备忘录 →</button>' : "") +
      '<div class="desk-foot">桌上的记录，是主角心里“记下来”的东西。</div>';
  }

  /* ---------------- 主渲染 ---------------- */

  function render() {
    updateStatus();
    var app = $("app");
    if (!app) return;

    if (state.locked) {
      app.innerHTML = lockView();
      renderOverlay();
      renderDeskPanel();
      return;
    }

    if (state.app === "home") app.innerHTML = homeView();
    else if (state.app === "messages") app.innerHTML = messagesView();
    else if (state.app === "photos") app.innerHTML = photosView();
    else if (state.app === "notes") app.innerHTML = notesView();
    else if (state.app === "tasks") app.innerHTML = tasksView();
    else if (state.app === "camera") app.innerHTML = cameraView();
    else if (state.app === "about") app.innerHTML = aboutView();
    else app.innerHTML = homeView();

    renderOverlay();
    renderDeskPanel();
    if (state.app === "messages") scrollChat();
  }

  /* ---------------- 锁屏 / 桌面 ---------------- */

  function lockView() {
    var notifs = (S.meta.lockNotifications || []).map(function (n) {
      return '<button class="lock-notif" data-act="lock-open" data-app="' + esc(n.app) + '" data-thread="' + esc(n.thread || "") + '">' +
        '<span class="lock-notif-app">' + esc(appName(n.app)) + "</span>" +
        '<b>' + esc(n.title) + "</b>" +
        '<p>' + esc(n.text) + "</p>" +
        '<em>' + esc(n.time || "") + "</em></button>";
    }).join("");

    return '<div class="page lock-page">' +
      '<img class="wallpaper" alt="" src="' + wallpaperUrl() + '">' +
      '<div class="wall-shade"></div>' +
      '<div class="lock-top"><span>' + esc(S.meta.date) + "</span>" + loopPill() + "</div>" +
      '<div class="lock-clock"><b>' + esc(state.time) + "</b><span>" + esc(S.meta.tagline) + "</span></div>" +
      '<div class="lock-notifs">' + notifs + "</div>" +
      '<div class="lock-bottom"><button class="unlock-btn" data-act="unlock">轻触解锁</button><span class="lock-hint">↑ 上滑进入四教</span></div>' +
      "</div>";
  }

  function badgeFor(id) {
    if (id === "messages") {
      return Object.keys(state.unread).reduce(function (n, k) { return n + (state.unread[k] || 0); }, 0);
    }
    if (id === "photos") return Math.max(0, state.photos.length - state.seen.photos);
    if (id === "notes") return Math.max(0, state.rules.length - state.seen.rules);
    if (id === "tasks") return state.objective && !state.seen.tasks ? 1 : 0;
    if (id === "camera") return state.cameraAction ? 1 : 0;
    return 0;
  }

  function homeView() {
    var apps = (S.meta.apps || []).filter(function (app) {
      return !(app.id === "notes" && !state.notesUnlocked);
    }).map(function (app) {
      var count = badgeFor(app.id);
      return '<button class="home-app" data-act="open-app" data-app="' + esc(app.id) + '">' +
        '<span class="app-icon">' + (ICONS[app.icon] || ICONS.about) + "</span>" +
        '<span class="app-name">' + esc(app.name) + "</span>" +
        (count ? '<span class="app-badge">' + count + "</span>" : "") +
        "</button>";
    }).join("");

    return '<div class="page home-page">' +
      '<img class="wallpaper" alt="" src="' + wallpaperUrl() + '">' +
      '<div class="wall-shade"></div>' +
      '<div class="home-top"><span>' + esc(S.meta.date) + "</span>" + loopPill() + "</div>" +
      '<div class="home-clock"><b>' + esc(state.time) + "</b><span>" + esc(S.meta.tagline) + "</span></div>" +
      '<div class="app-grid">' + apps + "</div>" +
      '<div class="home-tip">' + (state.started ? "故事还在继续。" : "打开「消息」，看看谁在找你。") + "</div>" +
      '<div class="home-swipe">' + ICONS.chat + "</div>" +
      "</div>";
  }

  /* ---------------- 消息 ---------------- */

  function threadTabs() {
    var ids = Object.keys(S.threads || {}).filter(function (id) {
      return (state.messages[id] || []).length > 0;
    });
    if (ids.length < 2) return "";
    return '<div class="thread-tabs">' + ids.map(function (id) {
      var t = S.threads[id];
      var n = state.unread[id] || 0;
      return '<button class="thread-tab ' + (state.thread === id ? "active" : "") + '" data-act="thread" data-thread="' + esc(id) + '">' +
        esc(t.name) + (n ? '<i>' + n + "</i>" : "") + "</button>";
    }).join("") + "</div>";
  }

  function avatarHTML(threadId, small) {
    var t = S.threads[threadId] || { avatar: "?", color: "#b7ffcb" };
    return '<span class="avatar' + (small ? " sm" : "") + '" style="--avatar-color:' + esc(t.color || "#b7ffcb") + '">' +
      esc(t.avatar || "?") + "</span>";
  }

  function messageHTML(m, threadId, index, total) {
    if (!m) return "";
    var newClass = index === total - 1 && m.t !== "system" ? " new" : "";
    if (m.t === "system") {
      return '<div class="sys' + (index === total - 1 ? " new" : "") + '">' + esc(m.text) + "</div>";
    }
    if (m.t === "image") {
      var p = S.photos[m.photo];
      if (!p) return "";
      return '<div class="msg left' + newClass + '">' + avatarHTML(threadId, true) +
        '<button class="bubble image-bubble" data-act="open-photo" data-id="' + esc(m.photo) + '">' +
        '<img alt="" src="' + artUrl(p.art) + '"><span>' + esc(m.caption || p.title) + "</span></button></div>";
    }
    if (m.t === "me") {
      return '<div class="msg right' + newClass + '"><div class="bubble">' + esc(m.text) + "</div></div>";
    }
    return '<div class="msg left' + newClass + '">' + avatarHTML(threadId, true) +
      '<div class="bubble">' + esc(m.text) + "</div></div>";
  }

  function messagesView() {
    var t = S.threads[state.thread] || { name: "未知", avatar: "?", status: "", color: "#b7ffcb" };
    var msgs = state.messages[state.thread] || [];
    var body = msgs.map(function (m, i) { return messageHTML(m, state.thread, i, msgs.length); }).join("");
    var typing = state.typing ? '<div class="msg left typing-msg">' + avatarHTML(state.thread, true) +
      '<div class="bubble typing-bubble"><i></i><i></i><i></i></div></div>' : "";
    var reply = "";

    if (state.call || state.ending) {
      reply = '<div class="composer disabled">通话中…</div>';
    } else if (state.waitingAdvance) {
      reply = '<div class="reply-area advance-area"><button class="advance-btn" data-act="advance">' +
        '<span>继续</span><i></i><em>点击屏幕或按 Enter</em></button></div>';
    } else if (!state.busy && state.choices.length) {
      reply = '<div class="reply-area"><div class="reply-title">回复</div>' +
        state.choices.map(function (c, i) {
          return '<button class="reply-btn" data-act="choice" data-i="' + i + '"><span>' + (i + 1) + "</span>" + esc(c.label) + "</button>";
        }).join("") + "</div>";
    } else if (!state.busy && state.cameraAction) {
      reply = '<div class="reply-area"><button class="reply-btn camera-reply" data-act="open-app" data-app="camera"><span>◉</span>打开相机</button>' +
        '<div class="reply-tip">' + esc(state.hint || "拍下你看见的东西。") + "</div></div>";
    } else {
      reply = '<div class="composer disabled"><span class="composer-dot"></span>信号中断，只能选择回复…</div>';
    }

    return '<div class="page chat-page">' +
      '<div class="app-head">' +
      '<button class="icon-btn" data-act="home" aria-label="返回桌面">‹</button>' +
      '<div class="chat-person">' + avatarHTML(state.thread) +
      '<div><b>' + esc(t.name) + "</b><small>" + (state.typing ? "对方正在输入…" : esc(t.status)) + "</small></div></div>" +
      loopPill() + "</div>" +
      threadTabs() +
      '<div class="chat-body" id="chatBody" data-act="advance">' +
      '<div class="chat-date">' + esc(S.meta.date) + " · " + esc(state.time) + "</div>" +
      '<div class="scene-card"><img alt="" src="' + artUrl(state.scene) + '"><div><span>当前位置</span><b>' + esc(sceneName(state.scene)) + '</b></div><em>22:07</em></div>' +
      body + typing +
      (msgs.length === 0 && !state.typing ? '<div class="chat-empty">……</div>' : "") +
      "</div>" + reply +
      "</div>";
  }

  /* ---------------- 相册 / 备忘录 / 任务 ---------------- */

  function photosView() {
    var cards = Object.keys(S.photos).map(function (id) {
      var p = S.photos[id];
      var unlocked = has(state.photos, id);
      if (!unlocked) {
        return '<div class="photo-card locked"><span class="lock-icon">▢</span><b>未解锁</b><small>在故事里拍下它</small></div>';
      }
      return '<button class="photo-card" data-act="open-photo" data-id="' + esc(id) + '">' +
        '<img alt="" src="' + artUrl(p.art) + '"><span class="photo-stamp">' + esc(p.stamp || "") + "</span>" +
        '<b>' + esc(p.title) + "</b><small>" + esc(p.caption) + "</small></button>";
    }).join("");

    return '<div class="page app-page">' +
      '<div class="app-head"><button class="icon-btn" data-act="home">‹</button><div class="app-title"><b>相册</b><small>' +
      state.photos.length + " / " + Object.keys(S.photos).length + ' 张</small></div><span class="loop-pill">22:07</span></div>' +
      '<div class="app-scroll"><div class="photo-grid">' + cards + "</div>" +
      '<p class="app-note">有些照片，你根本没拍过。别删。</p></div></div>';
  }

  function notesView() {
    var list = state.rules.map(function (id) {
      var r = S.rules[id];
      if (!r) return "";
      return '<div class="note-item ' + (r.type === "black" ? "black" : "red") + '">' +
        '<span>' + (r.type === "black" ? "黑笔" : "红笔") + "</span>" + esc(r.text) + "</div>";
    }).join("");
    if (!list) list = '<div class="empty-block">还没有记下任何规则。<br>规则会自己出现在这里。</div>';

    return '<div class="page app-page">' +
      '<div class="app-head"><button class="icon-btn" data-act="home">‹</button><div class="app-title"><b>备忘录</b><small>' +
      state.rules.length + " 条规则 · " + state.photos.length + ' 张照片</small></div>' + loopPill() + "</div>" +
      '<div class="app-scroll"><div class="notes-head">异常记录</div>' + list +
      '<div class="notes-head">循环记忆</div><div class="note-memory">' +
      (state.loopKnown ? "第 " + state.loop + " 次晚自习。手机上的东西会留下来，但走廊不会。" : "手机里的东西会留下来。走廊不会。") +
      "</div></div></div>";
  }

  function tasksView() {
    var camera = state.cameraAction ?
      '<button class="task-camera" data-act="open-app" data-app="camera"><span>◉</span>打开相机 · 拍下异常</button>' : "";
    var taskLoop = state.loopKnown
      ? '<div class="task-loop"><span>当前循环</span><b>第 ' + state.loop + ' 次晚自习</b><small>' + esc(state.time) + " · 电量 " + state.battery + "%</small></div>"
      : '<div class="task-loop"><span>今晚</span><b>22:07 · 四教</b><small>先弄清楚走廊里发生了什么</small></div>';
    return '<div class="page app-page">' +
      '<div class="app-head"><button class="icon-btn" data-act="home">‹</button><div class="app-title"><b>任务</b><small>' +
      (state.loopKnown ? "第 " + state.loop + " 次循环" : "今晚") + '</small></div><span class="loop-pill">22:07</span></div>' +
      '<div class="app-scroll">' +
      taskLoop +
      '<div class="task-main"><span>主线任务</span><b>' + esc(state.objective || "等待下一步") + "</b>" +
      (state.hint ? "<small>" + esc(state.hint) + "</small>" : "") + "</div>" +
      '<div class="task-stats"><div><b>' + state.rules.length + "</b><span>规则</span></div><div><b>" + state.photos.length + "</b><span>照片</span></div><div><b>" +
      (state.loopKnown ? state.loop : "—") + "</b><span>循环</span></div></div>" +
      camera +
      '<div class="task-note">' + (state.loopKnown ? "循环不会重置手机。规则、照片和没发出去的话，都会留下。" : "手机里的东西会留下来。规则、照片，和没发出去的话。") + "</div>" +
      '<button class="task-back" data-act="open-app" data-app="messages">回到消息</button>' +
      "</div></div>";
  }

  /* ---------------- 相机 ---------------- */

  function cameraView() {
    var ready = !!state.cameraAction && !state.cameraUsed;
    return '<div class="page camera-page">' +
      '<img class="camera-art" alt="" src="' + artUrl(state.scene) + '">' +
      '<div class="camera-shade"></div>' +
      '<div class="cam-top"><button class="icon-btn light" data-act="home">‹</button><span>相机</span><span class="cam-mode">1×</span></div>' +
      '<div class="cam-frame"><i></i><i></i><i></i><i></i></div>' +
      '<div class="cam-readout">22:07 · ISO 1600 · 无服务</div>' +
      '<div class="cam-hint">' + esc(ready ? (state.hint || "按下快门。") : "取景框里只有走廊。") + "</div>" +
      '<div class="cam-bottom"><span class="cam-thumb">' + (state.photos.length ? "最近 1 张" : "相册") + "</span>" +
      '<button class="shutter' + (ready ? " ready" : "") + '" data-act="capture" aria-label="拍照"><span></span></button>' +
      '<span class="cam-switch">⟲</span></div>' +
      '<div class="camera-flash" id="cameraFlash"></div>' +
      "</div>";
  }

  function capture() {
    var flash = $("cameraFlash");
    if (flash) {
      flash.classList.add("fire");
      setTimeout(function () { flash.classList.remove("fire"); }, 320);
    }
    var action = state.cameraAction;
    if (action && !state.cameraUsed) {
      state.cameraUsed = true;
      applyEffects(action);
      if (action.thought) showThought(action.thought);
      if (action.toast) toast(action.toast);
      state.busy = true;
      state.typing = false;
      state.queue = [];
      state.queueIndex = 0;
      state.app = "messages";
      // 拍照结果是“必须点开看”的信息：图片/文字 + 继续
      var firstPhoto = action.addPhotos && action.addPhotos[0];
      if (firstPhoto && S.photos[firstPhoto]) {
        appendMessage(state.thread, { t: "image", photo: firstPhoto, caption: action.system || "你拍下了一张照片。" });
      } else if (action.system) {
        appendMessage(state.thread, { t: "system", text: action.system });
      }
      state.waitingAdvance = true;
      state.pendingNext = action.next || null;
      render();
      return;
    }
    toast("快门响了。取景框里什么也没有。");
  }

  /* ---------------- 关于 ---------------- */

  function aboutView() {
    return '<div class="page app-page">' +
      '<div class="app-head"><button class="icon-btn" data-act="home">‹</button><div class="app-title"><b>关于</b><small>v0.2</small></div><span class="loop-pill">22:07</span></div>' +
      '<div class="app-scroll about-body">' +
      '<h2>' + esc(S.meta.title) + "</h2>" +
      "<p>" + esc(S.meta.tagline) + "</p>" +
      '<p>一个关于四教 22:07 的校园怪谈。手机里的规则、照片和没发出去的话，也许能留下。</p>' +
      '<div class="about-row"><span>已收集结局</span><b>' + Object.keys(state.ended).length + " / 4</b></div>" +
      '<div class="about-row"><span>当前阶段</span><b>' + (state.loopKnown ? "第 " + state.loop + " 次" : "22:07") + "</b></div>" +
      '<p class="about-fine">故事、规则、照片都写在 story.js 里。替换它，就能换成你的无限流大纲。</p>' +
      '<button class="about-reset" data-act="reset-endings">清空结局记录</button>' +
      "</div></div>";
  }

  /* ---------------- 覆盖层：来电 / 结局 / 照片 ---------------- */

  function renderOverlay() {
    var overlay = $("overlay");
    if (!overlay) return;
    var html = "";
    if (state.ending) html = endingView();
    else if (state.call) html = callView();
    else if (state.viewer) html = viewerView();
    overlay.innerHTML = html;
    overlay.classList.toggle("show", !!html);
  }

  function callView() {
    var c = state.call;
    if (!c) return "";
    var data = c.data || {};
    if (!c.active) {
      return '<div class="call-screen incoming">' +
        '<div class="call-bg"></div>' +
        '<div class="call-person"><span class="call-avatar">' + esc(data.avatar || "?") + "</span>" +
        "<h2>" + esc(data.from || "未知号码") + '</h2><p>' + esc(data.note || "无服务 · 来电") + "</p></div>" +
        '<div class="call-actions"><button class="call-decline" data-act="call-decline">挂断</button>' +
        '<button class="call-accept" data-act="call-accept">接听</button></div></div>';
    }
    var lines = (c.shown || []).slice(-4).map(function (line) {
      return '<p class="call-line">「' + esc(line) + "」</p>";
    }).join("");
    var total = (data.lines || []).length;
    return '<div class="call-screen active">' +
      '<div class="call-status">通话中 · ' + Math.min(c.line + 1, total) + " / " + total + "</div>" +
      '<span class="call-avatar">' + esc(data.avatar || "?") + "</span>" +
      "<h2>" + esc(data.from || "未知号码") + "</h2>" +
      '<div class="call-subtitles">' + (lines || '<p class="call-line">……</p>') + "</div>" +
      '<button class="call-hangup" data-act="call-hangup">挂断</button></div>';
  }

  function endingView() {
    var e = S.endings[state.ending];
    if (!e) return "";
    return '<div class="ending-screen">' +
      '<img class="ending-art" alt="" src="' + artUrl(e.art || "rain") + '">' +
      '<div class="ending-shade"></div>' +
      '<div class="ending-copy">' +
      '<span class="ending-label">' + esc(e.label) + "</span>" +
      "<h2>" + esc(e.title) + "</h2>" +
      '<p class="ending-text">' + esc(e.text).replace(/\n/g, "<br>") + "</p>" +
      '<button class="ending-restart" data-act="reload">再走一次</button>' +
      '<small class="ending-count">已收集结局 ' + Object.keys(state.ended).length + " / 4</small>" +
      "</div></div>";
  }

  function viewerView() {
    var p = S.photos[state.viewer];
    if (!p) return "";
    return '<div class="viewer-screen">' +
      '<div class="viewer-top"><button class="icon-btn light" data-act="close-photo" aria-label="关闭">✕</button><span>' + esc(p.title) + "</span></div>" +
      '<div class="viewer-img"><img alt="" src="' + artUrl(p.art) + '"><span class="viewer-stamp">' + esc(p.stamp || "") + "</span></div>" +
      '<p class="viewer-caption">' + esc(p.caption) + "</p></div>";
  }

  /* ---------------- 剧情引擎 ---------------- */

  function appendMessage(thread, msg) {
    if (!state.messages[thread]) state.messages[thread] = [];
    if (msg.t === "image" && msg.photo) addPhotos([msg.photo]);
    state.messages[thread].push(msg);
    if (msg.t === "them" && (state.app !== "messages" || state.thread !== thread)) {
      state.unread[thread] = (state.unread[thread] || 0) + 1;
    }
  }

  function applyLoop(loop) {
    var first = !state.loopKnown;
    state.loop = loop;
    var cfg = S.loops[loop] || {};
    state.time = cfg.time || state.time;
    state.battery = Math.max(3, state.battery - 2);
    if (first) {
      state.loopKnown = true;
      setTimeout(function () {
        showThought("等等。我明明已经下过楼了……为什么又是 22:07？");
      }, 1800);
    }
  }

  function flashLoop(loop, done) {
    var el = $("loopFlash");
    if (!el) { if (done) done(); return; }
    el.innerHTML = '<div class="loop-card"><span>LOOP ' + loop + '</span><b>第 ' + loop + ' 次晚自习</b><em>22:07</em><small>规则与照片会保留</small></div>';
    el.classList.add("show");
    setTimeout(function () {
      el.classList.remove("show");
      if (done) done();
    }, 1600);
  }

  function playBeat(id) {
    var beat = S.beats[id];
    if (!beat) { console.warn("missing beat:", id); return; }
    var token = ++state.token;
    state.beatId = id;
    state.beat = beat;
    state.choices = [];
    state.busy = true;
    state.typing = false;
    state.waitingAdvance = false;
    state.cameraAction = null;
    state.pendingNext = null;
    state.cameraUsed = false;
    state.viewer = null;
    state.app = "messages";
    if (beat.thread) state.thread = beat.thread;
    if (beat.scene) state.scene = beat.scene;
    state.objective = beat.objective || state.objective;
    state.hint = beat.hint || "";
    state.seen.tasks = false;
    applyEffects(beat);
    if (beat.thought) showThought(beat.thought);

    var needLoop = beat.loop && beat.loop !== state.loop;
    if (needLoop) applyLoop(beat.loop);
    render();

    if (needLoop) {
      flashLoop(beat.loop, function () {
        if (token === state.token) runBeat(beat, token);
      });
    } else {
      setTimeout(function () {
        if (token === state.token) runBeat(beat, token);
      }, 280);
    }
  }

  function isInfoMessage(msg) {
    return msg.t === "system" || msg.t === "image" || msg.gate === true;
  }

  function runBeat(beat, token) {
    state.beatToken = token;
    state.queue = (beat.messages || []).slice();
    state.queueIndex = 0;
    state.waitingAdvance = false;
    state.typing = false;
    state.busy = true;
    setTimeout(function () {
      if (token === state.token) nextQueuedMessage(beat, token);
    }, 300);
  }

  function nextQueuedMessage(beat, token) {
    if (token !== state.token) return;
    if (state.queueIndex >= state.queue.length) { finishQueue(beat, token); return; }
    var current = state.queue[state.queueIndex];
    var info = isInfoMessage(current);
    state.typing = true;
    state.waitingAdvance = false;
    state.busy = true;
    render();
    setTimeout(function () {
      if (token !== state.token) return;
      state.typing = false;
      state.queueIndex += 1;
      appendMessage(state.thread, current);
      if (info) {
        // 规则、照片、线索：必须点一下继续，确保玩家看到了
        state.waitingAdvance = true;
        state.busy = true;
        render();
      } else {
        // 普通对话：一次发完，不必逐条点击
        state.waitingAdvance = false;
        render();
        setTimeout(function () {
          if (token === state.token) nextQueuedMessage(beat, token);
        }, 180);
      }
    }, info ? Math.min(current.delay || 620, 900) : Math.min(current.delay || 400, 420));
  }

  function advanceMessage() {
    if (!state.waitingAdvance) return;
    // 相机拍完后的“照片信息”页：点继续才进入下一节点
    if (state.pendingNext) {
      var next = state.pendingNext;
      state.pendingNext = null;
      state.waitingAdvance = false;
      state.busy = true;
      playBeat(next);
      return;
    }
    var beat = state.beat;
    var token = state.beatToken;
    if (!beat) return;
    if (!state.queue.length) { state.waitingAdvance = false; state.busy = false; render(); return; }
    state.waitingAdvance = false;
    nextQueuedMessage(beat, token);
  }

  function finishQueue(beat, token) {
    if (token !== state.token) return;
    state.waitingAdvance = false;
    state.busy = false;
    if (beat.call) { startCall(beat.call, token); return; }
    if (beat.cameraAction) { state.cameraAction = beat.cameraAction; render(); return; }
    state.choices = (beat.choices || []).filter(function (c) {
      return !c.show || c.show(state);
    });
    render();
  }

  function choose(index) {
    if (state.busy || state.call || state.ending) return;
    var c = state.choices[index];
    if (!c) return;
    state.choices = [];
    state.busy = true;
    appendMessage(state.thread, { t: "me", text: c.label });
    applyEffects(c);
    if (c.thought) showThought(c.thought);
    render();

    setTimeout(function () {
      if (c.ending) { showEnding(c.ending); return; }
      if (c.loop && c.loop !== state.loop) {
        applyLoop(c.loop);
        flashLoop(c.loop, function () { playBeat(c.to); });
        return;
      }
      if (c.to) { playBeat(c.to); return; }
      state.busy = false;
      render();
    }, 650);
  }

  function startCall(callId, token) {
    var data = S.calls[callId];
    if (!data) { state.busy = false; render(); return; }
    state.call = { id: callId, data: data, active: false, line: -1, shown: [], timer: null };
    state.busy = true;
    render();
  }

  function acceptCall() {
    if (!state.call || state.call.active) return;
    var call = state.call;
    var lines = call.data.lines || [];
    call.active = true;
    call.line = 0;
    call.shown = lines.length ? [lines[0].text] : [];
    renderOverlay();
    render();
    if (!lines.length) { setTimeout(function () { finishCall(true); }, 600); return; }
    scheduleCallLine(call, 2000);
  }

  function scheduleCallLine(call, wait) {
    call.timer = setTimeout(function () {
      if (!state.call || state.call !== call || !call.active) return;
      var lines = call.data.lines || [];
      if (call.line >= lines.length - 1) {
        // 最后一句停留 2 秒左右再挂断
        call.timer = setTimeout(function () { finishCall(true); }, 1800);
        return;
      }
      call.line += 1;
      call.shown.push(lines[call.line].text);
      renderOverlay();
      scheduleCallLine(call, 2000);
    }, wait);
  }

  function finishCall(accepted) {
    var call = state.call;
    if (!call) return;
    if (call.timer) clearTimeout(call.timer);
    var effects = accepted ? call.data.onAccept : call.data.onDecline;
    state.call = null;
    appendMessage(state.thread, { t: "system", text: "通话结束。" });
    applyEffects(effects);
    if (effects && effects.thought) showThought(effects.thought);
    render();
    if (effects && effects.next) {
      setTimeout(function () { playBeat(effects.next); }, 500);
    } else {
      state.busy = false;
      render();
    }
  }

  function showEnding(key) {
    if (!S.endings[key]) return;
    state.ending = key;
    state.ended[key] = true;
    saveEndings();
    state.busy = true;
    state.choices = [];
    render();
  }

  function openApp(id, thread) {
    if (state.locked) return;
    if (id === "notes" && !state.notesUnlocked) {
      toast("备忘录还没有解锁。先弄清楚发生了什么。");
      return;
    }
    markRunning();
    if (id === "messages" && thread) state.thread = thread;
    state.app = id;
    if (id === "messages") {
      if (thread) state.thread = thread;
      state.unread[state.thread] = 0;
      if (!state.started) {
        state.started = true;
        state.app = "messages";
        render();
        playBeat(S.meta.startBeat);
        return;
      }
    }
    if (id === "photos") state.seen.photos = state.photos.length;
    if (id === "notes") state.seen.rules = state.rules.length;
    if (id === "tasks") state.seen.tasks = true;
    render();
  }

  function unlock() {
    state.locked = false;
    state.app = "home";
    markRunning();
    render();
  }

  function markRunning() {
    document.body.classList.add("running");
    var hint = document.querySelector(".stage-hint");
    if (hint) hint.textContent = "故事进行中 · 22:07";
  }

  /* ---------------- 自检 ---------------- */

  function selfTest() {
    var issues = [];
    Object.keys(S.beats || {}).forEach(function (id) {
      var b = S.beats[id];
      (b.choices || []).forEach(function (c) {
        if (c.to && !S.beats[c.to]) issues.push(id + " -> missing beat " + c.to);
        if (c.ending && !S.endings[c.ending]) issues.push(id + " -> missing ending " + c.ending);
      });
      if (b.call && !S.calls[b.call]) issues.push(id + " -> missing call " + b.call);
      if (b.cameraAction && b.cameraAction.next && !S.beats[b.cameraAction.next]) issues.push(id + " -> camera next missing");
      (b.messages || []).forEach(function (m) {
        if (m.t === "image" && !S.photos[m.photo]) issues.push(id + " -> missing photo " + m.photo);
      });
    });
    (S.meta.apps || []).forEach(function (a) {
      if (!ICONS[a.icon]) issues.push("missing icon " + a.icon);
    });
    document.title = issues.length ? "SELFTEST-FAIL" : "SELFTEST-OK";
    var pre = document.createElement("pre");
    pre.id = "selftest";
    pre.style.display = "none";
    pre.textContent = (issues.length ? "SELFTEST-FAIL\n" : "SELFTEST-OK\n") + issues.join("\n");
    document.body.appendChild(pre);
  }

  /* ---------------- 事件 ---------------- */

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act]");
    if (!t) return;
    var act = t.getAttribute("data-act");
    if (act === "unlock") { unlock(); return; }
    if (act === "lock-open") {
      state.locked = false;
      openApp(t.getAttribute("data-app"), t.getAttribute("data-thread") || "");
      return;
    }
    if (act === "open-app") { openApp(t.getAttribute("data-app")); return; }
    if (act === "home") { closeOverlay(); state.app = "home"; render(); return; }
    if (act === "thread") {
      state.thread = t.getAttribute("data-thread");
      state.unread[state.thread] = 0;
      state.app = "messages";
      render();
      return;
    }
    if (act === "choice") { choose(parseInt(t.getAttribute("data-i"), 10)); return; }
    if (act === "advance") { advanceMessage(); return; }
    if (act === "open-photo") { state.viewer = t.getAttribute("data-id"); renderOverlay(); return; }
    if (act === "close-photo") { state.viewer = null; renderOverlay(); return; }
    if (act === "capture") { capture(); return; }
    if (act === "call-accept") { acceptCall(); return; }
    if (act === "call-decline") { finishCall(false); return; }
    if (act === "call-hangup") { finishCall(true); return; }
    if (act === "reload") { location.reload(); return; }
    if (act === "reset-endings") {
      state.ended = {};
      saveEndings();
      toast("结局记录已清空。");
      render();
      return;
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (state.viewer) { state.viewer = null; renderOverlay(); return; }
      if (!state.locked && state.app !== "home" && !state.call && !state.ending) {
        state.app = "home"; render();
      }
      return;
    }
    if ((e.key === "Enter" || e.key === " ") && !state.locked && state.app === "messages" && state.waitingAdvance) {
      e.preventDefault();
      advanceMessage();
      return;
    }
    if (state.locked || state.app !== "messages" || state.busy || state.call || state.ending) return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= state.choices.length) choose(n - 1);
  });

  function closeOverlay() {
    state.viewer = null;
    renderOverlay();
  }

  /* ---------------- 启动 ---------------- */

  function boot() {
    var params = new URLSearchParams(location.search);
    if (params.get("test") === "1") {
      selfTest();
      return;
    }
    render();

    if (params.get("ending")) {
      state.locked = false;
      state.app = "home";
      state.ending = params.get("ending");
      state.ended[state.ending] = true;
      saveEndings();
      render();
      return;
    }
    if (params.get("beat")) {
      state.locked = false;
      state.started = true;
      playBeat(params.get("beat"));
      return;
    }
    if (params.get("app")) {
      state.locked = false;
      openApp(params.get("app"));
      return;
    }
    if (params.get("photo")) {
      state.locked = false;
      state.app = "photos";
      var pid = params.get("photo");
      if (S.photos[pid] && !has(state.photos, pid)) state.photos.push(pid);
      state.viewer = S.photos[pid] ? pid : null;
      render();
      return;
    }
    if (params.get("unlock") === "1") {
      state.locked = false;
      state.app = "home";
      render();
      return;
    }

    window.__phone = {
      state: state,
      render: render,
      playBeat: playBeat,
      openApp: openApp,
      choose: choose,
      story: S
    };
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
