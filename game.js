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
  var ARCHIVE_KEY = "campus-infinite-exploration-v1";

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  function highlight(text) {
    return esc(text)
      .replace(/(22:07|22:29|22:30|22:31|307|309|B1|值守-07|V-07|回声-00|未离楼|已离楼|不要回答|没有镜照时不要按第二次|不要说自己的名字|请离楼)/g, '<strong class="story-key">$1</strong>')
      .replace(/(「[^「」]+」)/g, '<span class="dialogue-quote">$1</span>');
  }
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var artUrl = function (key) {
    if (!key) return "";
    // 允许 story.js 直接引用本地图片/外链，方便替换成真实照片
    if (/^(https?:|data:|assets\/|\.{1,2}\/)/i.test(key) || /\.(png|jpe?g|webp|gif)$/i.test(key)) return key;
    var svg = ART[key] || ART.corridor || "";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };
  function photoImage(p, className) {
    var source = p.src || artUrl(p.art);
    var fallback = p.src ? ' data-photo-fallback="' + esc(p.art || "") + '"' : "";
    var cssClass = className ? ' class="' + esc(className) + '"' : "";
    return '<img' + cssClass + ' alt="" src="' + esc(source) + '"' + fallback + '>';
  }
  document.addEventListener("error", function (event) {
    var img = event.target;
    if (!img || img.tagName !== "IMG" || !img.hasAttribute("data-photo-fallback")) return;
    var fallback = img.getAttribute("data-photo-fallback");
    img.removeAttribute("data-photo-fallback");
    img.src = artUrl(fallback);
  }, true);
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
    log: [],
    phoneChat: null,
    peek: null,
    peekTimer: null,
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

  var timeline = [];
  var archive;
  try {
    archive = JSON.parse(localStorage.getItem(ARCHIVE_KEY) || "null");
  } catch (e) { archive = null; }
  if (!archive || typeof archive !== "object" || !archive.nodes || !archive.rules || !archive.photos) {
    archive = { nodes: {}, rules: {}, photos: {} };
  }
  if (!Array.isArray(archive.edges)) archive.edges = [];
  if (!Array.isArray(archive.endingEdges)) archive.endingEdges = [];
  if (!Array.isArray(archive.legacyNodes)) archive.legacyNodes = Object.keys(archive.nodes);
  var pendingTransition = null;
  var clueFlags = ["explore_map", "explore_notice", "explore_room", "card", "read_note", "compare12", "archive", "broadcast_key", "monitor_seen", "android_log", "android_listened", "tape", "saw_android", "counted3", "call_checked", "recorded_call", "heard_last", "ledger_seen", "ledger_photo", "inside_ledger", "phone_closed"];
  var consequenceFlags = ["name_stolen", "name_signed", "name_erased", "name_cut", "android_erased", "signed_handover"];

  function unionInto(target, values) {
    (values || []).forEach(function (value) { if (target.indexOf(value) === -1) target.push(value); });
  }

  function rememberEntry(node) {
    var entry = {
      loop: state.loop, time: state.time, battery: state.battery,
      loopKnown: state.loopKnown, notesUnlocked: state.notesUnlocked,
      thread: state.thread, scene: state.scene, objective: state.objective, hint: state.hint,
      flags: state.flags.slice(), rules: state.rules.slice(), photos: state.photos.slice()
    };
    var score = function (item) { return consequenceFlags.filter(function (flag) { return item.flags.indexOf(flag) !== -1; }).length; };
    if (!node.entry || score(entry) < score(node.entry)) node.entry = entry;
    if (!node.clues) node.clues = { flags: [], rules: [], photos: [] };
    unionInto(node.clues.flags, entry.flags.filter(function (flag) { return clueFlags.indexOf(flag) !== -1; }));
    unionInto(node.clues.rules, entry.rules);
    unionInto(node.clues.photos, entry.photos);
  }

  function rememberEdge(from, to, label) {
    if (!from || !to || !S.beats[from] || !S.beats[to]) return;
    var exists = archive.edges.some(function (edge) { return edge.from === from && edge.to === to && edge.label === label; });
    if (!exists) archive.edges.push({ from: from, to: to, label: label || "继续" });
  }

  function exploredEdges() {
    var edges = archive.edges.slice();
    function add(from, to, label) {
      if (!archive.nodes[to] || !S.beats[to]) return;
      if (!edges.some(function (e) { return e.from === from && e.to === to && e.label === label; })) {
        edges.push({ from: from, to: to, label: label });
      }
    }
    Object.keys(archive.nodes).forEach(function (id) {
      if (archive.legacyNodes.indexOf(id) === -1) return;
      var beat = S.beats[id];
      if (!beat) return;
      var lines = archive.nodes[id].lines || [];
      var choices = beat.choices || [];
      if (id === "r3_more") choices = S.beats.r3_decide.choices.concat([{ label: "返回上一组选项", to: "r3_decide" }]);
      if (id === "r3_decide") choices = choices.concat([{ label: "查看更多选择或回大厅", to: "r3_more" }]);
      choices.forEach(function (c) { if (c.to && lines.indexOf("选择：" + c.label) !== -1) add(id, c.to, c.label); });
      if (id === "t7_photo" && lines.indexOf("选择：合上名字簿") !== -1) add(id, "t7_ledger", "合上名字簿");
      if (beat.cameraAction && beat.cameraAction.next && lines.some(function (line) { return line.indexOf("照片：") === 0; })) add(id, beat.cameraAction.next, "拍照后");
      if (beat.call && S.calls[beat.call]) {
        ["onAccept", "onDecline"].forEach(function (key) {
          var effect = S.calls[beat.call][key];
          if (effect && effect.next && lines.indexOf("通话结束。") !== -1) add(id, effect.next, key === "onAccept" ? "接听后" : "挂断后");
        });
      }
    });
    return edges;
  }

  // 旧版只保存了已选的文字。沿这些记录重建实际可达的状态，不从全局相册倒灌未来线索。
  function recoverLegacyEntry(target, edges) {
    var initial = { loop: 1, time: S.meta.time || "22:07", battery: S.meta.battery || 12, loopKnown: false, notesUnlocked: false, flags: [], rules: [], photos: [] };
    var queue = [{ id: S.meta.startBeat, data: initial }], seen = {}, cursor = 0, found = null;
    var clues = { flags: [], rules: [], photos: [] };
    function apply(data, effect) {
      if (!effect) return;
      unionInto(data.flags, effect.flags);
      unionInto(data.rules, effect.addRules);
      unionInto(data.photos, effect.addPhotos);
      if (data.rules.length) data.notesUnlocked = true;
    }
    while (cursor < queue.length && cursor < 12000) {
      var item = queue[cursor++], beat = S.beats[item.id];
      if (!beat || !archive.nodes[item.id]) continue;
      var data = JSON.parse(JSON.stringify(item.data));
      var key = item.id + ":" + data.loop + ":" + [data.flags, data.rules, data.photos].map(function (a) { return a.slice().sort().join(","); }).join("|");
      if (seen[key]) continue;
      seen[key] = true;
      if (item.id === target) {
        var score = function (entry) { return consequenceFlags.filter(function (flag) { return entry.flags.indexOf(flag) !== -1; }).length; };
        if (!found || score(data) < score(found)) found = data;
        unionInto(clues.flags, data.flags.filter(function (flag) { return clueFlags.indexOf(flag) !== -1; }));
        unionInto(clues.rules, data.rules);
        unionInto(clues.photos, data.photos);
      }
      if (beat.loop && beat.loop !== data.loop) { data.loop = beat.loop; data.loopKnown = true; data.battery = Math.max(3, data.battery - 2); }
      apply(data, beat);
      (beat.messages || []).forEach(function (m) { if (m.t === "image" && m.photo) unionInto(data.photos, [m.photo]); });
      edges.filter(function (edge) { return edge.from === item.id; }).forEach(function (edge) {
        var next = JSON.parse(JSON.stringify(data));
        var choices = item.id === "r3_more" ? S.beats.r3_decide.choices : (beat.choices || []);
        var c = choices.filter(function (option) { return option.to === edge.to && option.label === edge.label; })[0];
        if (c) {
          if (c.show && !c.show(next)) return;
          apply(next, c);
        } else if (item.id === "t7_photo" && edge.to === "t7_ledger" && edge.label === "合上名字簿") {
          // 兼容旧版名字簿的返回按钮。
        } else if (beat.cameraAction && beat.cameraAction.next === edge.to) apply(next, beat.cameraAction);
        else if (beat.call) {
          var call = S.calls[beat.call];
          var effect = edge.label === "挂断后" ? call.onDecline : call.onAccept;
          if (!effect || effect.next !== edge.to) return;
          apply(next, effect);
        } else if (edge.to !== "r3_more" && item.id !== "r3_more") return;
        queue.push({ id: edge.to, data: next });
      });
    }
    if (found) {
      unionInto(found.flags, clues.flags);
      unionInto(found.rules, clues.rules);
      unionInto(found.photos, clues.photos);
      found.notesUnlocked = found.notesUnlocked || found.rules.length > 0;
    }
    return found;
  }

  function priorClues(id, legacy) {
    var node = archive.nodes[id], clues = { flags: [], rules: [], photos: [] };
    if (node && node.clues) {
      unionInto(clues.flags, node.clues.flags);
      unionInto(clues.rules, node.clues.rules);
      unionInto(clues.photos, node.clues.photos);
    }
    if (legacy) {
      unionInto(clues.flags, legacy.flags.filter(function (flag) { return clueFlags.indexOf(flag) !== -1; }));
      unionInto(clues.rules, legacy.rules);
      unionInto(clues.photos, legacy.photos);
    }
    return clues;
  }

  function saveArchive() {
    try { localStorage.setItem(ARCHIVE_KEY, JSON.stringify(archive)); } catch (e) {}
  }

  function rememberNode() {
    if (!state.started || !state.beatId || !state.beat) return null;
    if (!archive.nodes[state.beatId]) {
      archive.nodes[state.beatId] = {
        title: state.beat.objective || sceneName(state.scene),
        scene: sceneName(state.scene),
        lines: []
      };
    }
    return archive.nodes[state.beatId];
  }

  function rememberLine(text) {
    if (!text) return;
    var node = rememberNode();
    if (node && node.lines.indexOf(text) === -1) {
      node.lines.push(text);
      saveArchive();
    }
  }

  function rememberAssets() {
    if (!state.started) return;
    state.rules.forEach(function (id) { if (S.rules[id]) archive.rules[id] = true; });
    state.photos.forEach(function (id) { if (S.photos[id]) archive.photos[id] = true; });
    saveArchive();
  }

  var snapshotFields = ["thread", "scene", "loop", "time", "battery", "flags", "rules", "photos", "messages", "unread", "seen", "loopKnown", "notesUnlocked", "thoughts", "currentThought", "log", "objective", "hint"];

  function saveCheckpoint() {
    if (!state.choices.length || state.ending) return;
    var snapshot = {};
    snapshotFields.forEach(function (key) { snapshot[key] = JSON.parse(JSON.stringify(state[key])); });
    timeline.push({ id: state.beatId, title: state.objective || sceneName(state.scene), loop: state.loop, snapshot: snapshot, choices: state.choices.slice() });
  }

  function rewindTo(index) {
    var point = timeline[index];
    if (!point) return;
    state.token += 1;
    pendingTransition = null;
    if (state.call && state.call.timer) clearTimeout(state.call.timer);
    if (state.peekTimer) clearTimeout(state.peekTimer);
    clearTimeout(showThought._timer);
    snapshotFields.forEach(function (key) { state[key] = JSON.parse(JSON.stringify(point.snapshot[key])); });
    state.beatId = point.id;
    state.beat = S.beats[point.id];
    state.choices = point.choices.slice();
    state.busy = false;
    state.typing = false;
    state.waitingAdvance = false;
    state.queue = [];
    state.queueIndex = 0;
    state.pendingNext = null;
    state.cameraAction = null;
    state.cameraUsed = false;
    state.call = null;
    state.viewer = null;
    state.phoneChat = null;
    state.peek = null;
    state.ending = null;
    state.app = "story";
    var node = archive.nodes[point.id];
    if (node) {
      var legacy = archive.legacyNodes.indexOf(point.id) !== -1 ? recoverLegacyEntry(point.id, exploredEdges()) : null;
      var clues = priorClues(point.id, legacy);
      unionInto(state.flags, clues.flags);
      unionInto(state.rules, clues.rules);
      unionInto(state.photos, clues.photos);
      state.notesUnlocked = state.notesUnlocked || state.rules.length > 0;
      state.choices = choicesForBeat(state.beat, point.id);
    }
    timeline = timeline.slice(0, index + 1);
    $("loopFlash").classList.remove("show");
    if ($("thoughtCard")) $("thoughtCard").classList.remove("show");
    closeRecord();
    render();
  }

  function enterExploredNode(id) {
    if (!archive.nodes[id] || !S.beats[id]) return;
    var last = -1;
    if (state.started) timeline.forEach(function (point, index) { if (point.id === id) last = index; });
    if (last >= 0) { rewindTo(last); return; }
    var node = archive.nodes[id];
    var legacy = archive.legacyNodes.indexOf(id) !== -1 ? recoverLegacyEntry(id, exploredEdges()) : null;
    var entry = node.entry ? JSON.parse(JSON.stringify(node.entry)) : legacy;
    if (!entry) {
      $("recordDescription").textContent = "旧记录缺少通往此节点的完整选择记录。请再游玩到这里一次，之后即可直接进入。";
      return;
    }
    var clues = priorClues(id, legacy);
    unionInto(entry.flags, clues.flags);
    unionInto(entry.rules, clues.rules);
    unionInto(entry.photos, clues.photos);
    entry.notesUnlocked = entry.notesUnlocked || entry.rules.length > 0;
    state.token += 1;
    if (state.call && state.call.timer) clearTimeout(state.call.timer);
    if (state.peekTimer) clearTimeout(state.peekTimer);
    clearTimeout(showThought._timer);
    ["loop", "time", "battery", "loopKnown", "notesUnlocked", "flags", "rules", "photos"].forEach(function (key) { state[key] = entry[key]; });
    state.thread = entry.thread || "linwan";
    state.scene = entry.scene || "corridor";
    state.objective = entry.objective || "";
    state.hint = entry.hint || "";
    state.messages = {};
    state.unread = {};
    Object.keys(S.threads || {}).forEach(function (key) { state.messages[key] = []; state.unread[key] = 0; });
    state.seen = { rules: 0, photos: 0, tasks: false };
    state.log = [];
    state.thoughts = [];
    state.currentThought = "";
    state.call = null;
    state.viewer = null;
    state.phoneChat = null;
    state.peek = null;
    state.ending = null;
    state.started = true;
    state.locked = false;
    state.app = "story";
    timeline = [];
    pendingTransition = null;
    $("intro").classList.add("hide");
    $("loopFlash").classList.remove("show");
    if ($("thoughtCard")) $("thoughtCard").classList.remove("show");
    closeRecord();
    markRunning();
    playBeat(id);
  }

  function renderStoryTree() {
    var edges = exploredEdges(), seen = {}, ids = Object.keys(archive.nodes).filter(function (id) { return !!S.beats[id]; });
    function branch(id, label, depth) {
      if (id.indexOf("ending:") === 0) {
        var key = id.slice(7), ending = S.endings[key];
        return ending && state.ended[key] ? '<li><div class="tree-node"><span class="tree-edge">' + esc(label) + '</span><button class="tree-enter" data-act="tree-ending" data-id="' + esc(key) + '">结局 · ' + esc(ending.title) + '</button></div></li>' : '';
      }
      var node = archive.nodes[id];
      if (!node) return "";
      var repeated = !!seen[id];
      if (!repeated) seen[id] = true;
      var children = repeated ? [] : edges.filter(function (edge) { return edge.from === id && archive.nodes[edge.to] && S.beats[edge.to]; }).concat(archive.endingEdges.filter(function (edge) { return edge.from === id && state.ended[edge.to.slice(7)]; }));
      var detail = '<div class="tree-node"><span class="tree-edge">' + esc(label || "故事开始") + '</span><button class="tree-enter" data-act="tree-enter" data-id="' + esc(id) + '">' + esc(node.title || id) + (repeated ? ' ↩' : '') + '<small>进入此处 →</small></button><details class="tree-reading"><summary>查看已读内容</summary>' + (node.lines || []).map(function (line) { return '<p>' + highlight(line) + '</p>'; }).join('') + '</details></div>';
      if (!children.length) return '<li>' + detail + '</li>';
      return '<li><details class="tree-branch"' + (depth < 2 ? ' open' : '') + '><summary>展开 ' + children.length + ' 条去向</summary>' + detail + '<ul' + (depth >= 3 ? ' class="tree-flat"' : '') + '>' + children.map(function (edge) { return branch(edge.to, edge.label, depth + 1); }).join('') + '</ul></details></li>';
    }
    if (!ids.length) return '<p class="record-empty">开始探索后，已到达的剧情会显示在这里。</p>';
    var html = '<ul class="story-tree">';
    if (archive.nodes[S.meta.startBeat]) html += branch(S.meta.startBeat, "故事开始", 0);
    ids.forEach(function (id) { if (!seen[id]) html += branch(id, "其他已探索节点", 0); });
    return html + '</ul>';
  }

  function closeRecord() { $("recordModal").hidden = true; }

  function openRecord(kind) {
    if (kind === "clues") {
      $("recordTitle").textContent = "本次的线索与照片";
      $("recordDescription").textContent = "这里显示当前路线持有的记录。";
      var currentRules = state.rules.filter(function (id) { return S.rules[id]; });
      var currentPhotos = state.photos.filter(function (id) { return S.photos[id]; });
      var content = '<h3>规则</h3>' + (currentRules.length ? currentRules.map(function (id) {
        return '<p class="record-clue">' + highlight(S.rules[id].text) + '</p>';
      }).join('') : '<p class="record-empty">尚未发现规则。</p>');
      content += '<h3>照片</h3>' + (currentPhotos.length ? currentPhotos.map(function (id) {
        var p = S.photos[id];
        return '<button class="record-point" data-act="open-photo" data-id="' + esc(id) + '"><b>' + esc(p.title) + '</b><small>' + esc(p.caption || '') + '</small></button>';
      }).join('') : '<p class="record-empty">尚未发现照片。</p>');
      $("recordContent").innerHTML = content;
      $("recordModal").hidden = false;
      return;
    }
    var isHistory = kind === "history";
    $("recordTitle").textContent = isHistory ? "剧情树 · 回溯" : "探索记录 · 剧情树";
    $("recordDescription").textContent = isHistory
      ? "展开分支，点击已探索节点进入。线索来自实际到达该节点的路线。"
      : "展开分支并点击节点，即可进入游戏。汇合节点会合并已探索路线此前获得的线索。";
    var html = "";
    if (isHistory) {
      html = renderStoryTree();
    } else {
      html = '<h3>已探索的剧情</h3>' + renderStoryTree();
      var ruleIds = Object.keys(archive.rules).filter(function (id) { return S.rules[id]; });
      var photoIds = Object.keys(archive.photos).filter(function (id) { return S.photos[id]; });
      var endingIds = Object.keys(state.ended).filter(function (id) { return S.endings[id]; });
      html += '<h3>已发现的规则</h3>' + (ruleIds.length ? ruleIds.map(function (id) { return '<p class="record-clue">' + highlight(S.rules[id].text) + '</p>'; }).join('') : '<p class="record-empty">尚未发现规则。</p>');
      html += '<h3>已发现的照片</h3>' + (photoIds.length ? photoIds.map(function (id) { var p = S.photos[id]; return '<details class="record-entry"><summary>' + esc(p.title) + '</summary>' + photoImage(p) + '<p>' + esc(p.caption || '') + '</p></details>'; }).join('') : '<p class="record-empty">尚未发现照片。</p>');
      html += '<h3>已解锁的结局</h3>' + (endingIds.length ? endingIds.map(function (id) { var e = S.endings[id]; return '<details class="record-entry"><summary>' + esc(e.title) + '</summary><p>' + esc(e.text).replace(/\n/g, '<br>') + '</p></details>'; }).join('') : '<p class="record-empty">尚未解锁结局。</p>');
    }
    $("recordContent").innerHTML = html;
    $("recordModal").hidden = false;
  }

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
    if (added) rememberAssets();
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
    if (state.started) state.log.push({ kind: "thought", text: text });
    rememberLine(text);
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
    if (ids && ids.length) rememberAssets();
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
    var timeEl = $("statusTime");
    var signalEl = $("signal");
    var batteryEl = $("batteryLabel");
    var fillEl = $("batteryFill");
    if (timeEl) timeEl.textContent = state.time;
    if (signalEl) signalEl.textContent = state.call && state.call.active ? "通话中" : "无服务";
    if (batteryEl) batteryEl.textContent = state.battery + "%";
    if (fillEl) {
      fillEl.style.width = Math.max(4, state.battery) + "%";
      fillEl.classList.toggle("low", state.battery <= 15);
    }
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

  /* ---------------- 全屏叙事主界面 ---------------- */

  function setText(id, text) {
    var el = $(id);
    if (el) el.textContent = text;
  }

  function threadName(id) {
    var t = S.threads && S.threads[id];
    return t ? t.name : "对方";
  }

  function sceneTitle(scene) {
    var map = {
      corridor: "走廊尽头",
      classroom: "309 自习室",
      lobby: "一楼大厅",
      mirror: "四楼 · 消防镜",
      stairs: "楼梯间",
      rain: "雨里的校门"
    };
    return map[scene] || "四教";
  }

  function sceneEn(scene) {
    var map = {
      corridor: "THE FOURTH BUILDING / 2F",
      classroom: "ROOM 309",
      lobby: "LOBBY / 1F",
      mirror: "FOURTH FLOOR / MIRROR",
      stairs: "STAIRS",
      rain: "OUTSIDE / RAIN"
    };
    return map[scene] || "THE FOURTH BUILDING";
  }

  function showPeek(thread, msg) {
    if (!state.started || !msg || msg.t !== "them" || state.call || state.ending || (msg.meta || "").indexOf("记忆回放") !== -1) return;
    state.peek = { thread: thread, msg: msg };
    clearTimeout(state.peekTimer);
    state.peekTimer = setTimeout(function () {
      state.peek = null;
      renderPhonePeek();
    }, 5200);
  }

  function renderPhonePeek() {
    var el = $("phonePeek");
    if (!el) return;
    if (!state.peek) { el.classList.remove("show"); el.innerHTML = ""; return; }
    var t = S.threads[state.peek.thread] || { name: "消息" };
    var m = state.peek.msg;
    el.innerHTML = '<div class="peek-app"><span>消息 · 刚刚</span><em>' + esc(t.name) + "</em></div>" +
      "<b>" + esc(m.meta || "剧情记录") + "</b>" +
      "<p>" + esc(m.text || "") + "</p>";
    el.classList.add("show");
  }

  function renderStoryLog() {
    var el = $("storyText");
    if (!el) return;
    var list = state.log.slice(-90);
    var html = list.map(function (entry) {
      if (entry.kind === "thought") {
        return '<div class="story-thought">' + highlight(entry.text) + "</div>";
      }
      var m = entry.msg || {};
      if (m.t === "system") {
        return '<div class="story-sys">' + highlight(m.text) + "</div>";
      }
      if (m.t === "image") {
        var p = S.photos[m.photo];
        if (!p) return "";
        return '<button class="story-photo" data-act="open-photo" data-id="' + esc(m.photo) + '">' +
          photoImage(p) + '<span>' + esc(m.caption || p.title) + "</span></button>";
      }
      var me = m.t === "me";
      var name = me ? "我" : threadName(entry.thread);
      var meta = m.meta ? '<em class="line-meta">' + esc(m.meta) + "</em>" : "";
      return '<div class="story-line ' + (me ? "me" : "them") + '">' +
        '<span class="speaker">' + esc(name) + '</span>' +
        "<p>" + highlight(m.text || "") + meta + "</p></div>";
    }).join("");
    if (!html) html = '<div class="story-sys">22:07 · 走廊的灯亮着。</div>';
    if (el._renderedStory !== html) {
      el.innerHTML = html;
      el._renderedStory = html;
      el.scrollTop = el.scrollHeight;
    }
  }

  function renderRulesSide() {
    var el = $("rulesList");
    if (!el) return;
    setText("ruleCount", state.rules.length + " / " + Object.keys(S.rules).length);
    if (!state.notesUnlocked) {
      el.innerHTML = '<div class="notes-empty">还没有开始记录。<br>当许照意识到“需要记下来”时，这里会出现规则。</div>';
      return;
    }
    if (!state.rules.length) {
      el.innerHTML = '<div class="notes-empty">还没有记下任何规则。</div>';
      return;
    }
    el.innerHTML = state.rules.map(function (id) {
      var r = S.rules[id];
      if (!r) return "";
      return '<div class="rule ' + (r.type === "black" ? "black" : "red") + '">' +
        "<span>" + (r.type === "black" ? "黑笔" : "红笔") + "</span>" + esc(r.text) + "</div>";
    }).join("");
  }

  function renderPhotoRail() {
    var el = $("photoRail");
    if (!el) return;
    var ids = ["corridor", "notebook", "outside"];
    var got = state.photos.filter(function (id) { return ids.indexOf(id) !== -1; }).length;
    setText("photoCount", got + " / 3");
    el.innerHTML = ids.map(function (id, i) {
      var p = S.photos[id];
      if (!p) return "";
      if (!has(state.photos, id)) {
        return '<div class="photo-chip locked">' + ["①", "②", "③"][i] + "<br>未获得</div>";
      }
      return '<button class="photo-chip" data-act="open-photo" data-id="' + esc(id) + '">' +
        photoImage(p) + '<b>' + ["①", "②", "③"][i] + "</b></button>";
    }).join("");
  }

  function renderChoices() {
    var wrap = $("advanceWrap");
    var box = $("choices");
    if (!wrap || !box) return;
    wrap.innerHTML = "";
    box.innerHTML = "";
    if (state.call || state.ending) return;

    if (state.waitingAdvance) {
      wrap.innerHTML = '<button class="advance-btn" data-act="advance"><span>继续</span><i></i><em>点击查看下一条信息</em></button>';
      return;
    }
    if (state.cameraAction) {
      box.innerHTML = '<button class="choice" data-act="open-camera"><span class="num">◉</span>打开相机 · 拍下异常<span class="arrow">→</span></button>';
      return;
    }
    if (!state.busy && state.choices.length) {
      box.innerHTML = state.choices.map(function (c, i) {
        return '<button class="choice" data-act="choice" data-i="' + i + '">' +
          '<span class="num">' + (i + 1) + "</span>" + esc(c.label) + '<span class="arrow">→</span></button>';
      }).join("");
      return;
    }
    if (state.busy) {
      wrap.innerHTML = '<div class="story-sys">正在输入…</div>';
    }
  }

  function renderStoryPage() {
    var b = state.beat || {};
    var scene = b.scene || "corridor";
    setText("loopLabel", state.loopKnown ? "第 " + state.loop + " 次晚自习" : "晚自习之后");
    setText("clock", state.time);
    setText("clueNum", state.rules.length);
    setText("photoNum", state.photos.length);
    setText("endingNum", Object.keys(state.ended).length + " / " + Object.keys(S.endings).length);
    setText("place", sceneName(scene));
    setText("placeEn", sceneEn(scene));
    setText("sceneTitle", sceneTitle(scene));
    setText("loopHint", state.loopKnown ? "LOOP " + state.loop : "");
    setText("objective", state.objective || "先看看四周。");
    setText("footerStatus", state.time + " / " + sceneTitle(scene) + (state.loopKnown ? " / LOOP " + state.loop : ""));
    renderStoryLog();
    renderChoices();
    renderRulesSide();
    renderPhotoRail();
    renderPhonePeek();
  }

  function render() {
    updateStatus();
    if (!state.started) return;
    if (!state.ending) renderStoryPage();
    renderOverlay();
    if (state.ending) {
      var intro = $("intro");
      if (intro) intro.classList.add("hide");
    }
  }

  /* ---------------- 旧手机界面（保留给相机/来电/照片弹层） ---------------- */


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
    var meta = m.meta ? '<span class="msg-meta">' + esc(m.meta) + "</span>" : "";
    if (m.t === "system") {
      return '<div class="sys' + (index === total - 1 ? " new" : "") + '">' + esc(m.text) + "</div>";
    }
    if (m.t === "image") {
      var p = S.photos[m.photo];
      if (!p) return "";
      return '<div class="msg left' + newClass + '">' + avatarHTML(threadId, true) +
        '<button class="bubble image-bubble" data-act="open-photo" data-id="' + esc(m.photo) + '">' +
        photoImage(p) + '<span>' + esc(m.caption || p.title) + "</span>" +
        meta + "</button></div>";
    }
    if (m.t === "me") {
      return '<div class="msg right' + newClass + '"><div class="bubble">' + esc(m.text) + meta + "</div></div>";
    }
    return '<div class="msg left' + newClass + '">' + avatarHTML(threadId, true) +
      '<div class="bubble">' + esc(m.text) + meta + "</div></div>";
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
        photoImage(p) + '<span class="photo-stamp">' + esc(p.stamp || "") + "</span>" +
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
      state.app = "story";
      var firstPhoto = action.addPhotos && action.addPhotos[0];
      if (firstPhoto && S.photos[firstPhoto]) {
        appendMessage(state.thread, { t: "image", photo: firstPhoto, caption: action.system || "你拍下了一张照片。" });
      } else if (action.system) {
        appendMessage(state.thread, { t: "system", text: action.system });
      }
      var token = state.token;
      var cameraSource = state.beatId;
      render();
      setTimeout(function () {
        if (token !== state.token) return;
        if (action.next) {
          pendingTransition = { from: cameraSource, to: action.next, label: "拍照后" };
          playBeat(action.next);
        }
        else { state.busy = false; render(); }
      }, 1200);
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
      '<div class="about-row"><span>已收集结局</span><b>' + Object.keys(state.ended).length + " / " + Object.keys(S.endings).length + "</b></div>" +
      '<div class="about-row"><span>当前阶段</span><b>' + (state.loopKnown ? "第 " + state.loop + " 次" : "22:07") + "</b></div>" +
      '<p class="about-fine">故事、规则、照片都写在 story.js 里。替换它，就能换成你的无限流大纲。</p>' +
      '<button class="about-reset" data-act="reset-endings">清空结局记录</button>' +
      "</div></div>";
  }

  /* ---------------- 覆盖层：来电 / 结局 / 照片 ---------------- */

  function phoneChatView() {
    var id = state.phoneChat;
    if (!id) return "";
    var t = S.threads[id] || { name: "消息", status: "" };
    var msgs = (state.messages[id] || []).slice(-30);
    var body = msgs.map(function (m) {
      if (m.t === "system") return '<div class="phone-chat-line sys">' + esc(m.text) + "</div>";
      if (m.t === "image") {
        var p = S.photos[m.photo];
        return p ? '<div class="phone-chat-line">[照片] ' + esc(m.caption || p.title) + "</div>" : "";
      }
      var me = m.t === "me";
      return '<div class="phone-chat-line ' + (me ? "me" : "") + '">' + esc(m.text || "") +
        (m.meta ? "<em>" + esc(m.meta) + "</em>" : "") + "</div>";
    }).join("");
    return '<div class="phone-chat">' +
      '<div class="phone-chat-head"><div><b>' + esc(t.name) + "</b><small>" + esc(t.status || "") + '</small></div><span class="mono">22:07</span></div>' +
      '<div class="phone-chat-body">' + (body || '<div class="phone-chat-line sys">暂无消息</div>') + "</div>" +
      '<div class="phone-chat-foot">空心发送 · 只有手机里的东西会留下来</div></div>';
  }

  function renderOverlay() {
    var modal = $("phoneModal");
    var overlay = $("overlay");
    var end = $("endingWrap");
    if (!overlay) return;

    if (state.ending) {
      if (end) {
        end.innerHTML = endingView();
        end.classList.add("show");
      }
      if (modal) modal.classList.remove("show");
      return;
    }
    if (end) { end.classList.remove("show"); end.innerHTML = ""; }

    var html = "";
    if (state.call) html = callView();
    else if (state.viewer) html = viewerView();
    else if (state.phoneChat) html = phoneChatView();
    else if (state.app === "camera") html = cameraView();

    if (overlay._renderedOverlay !== html) {
      overlay.innerHTML = html;
      overlay._renderedOverlay = html;
    }
    overlay.classList.toggle("show", !!html);
    if (modal) modal.classList.toggle("show", !!html);
    var close = document.querySelector(".phone-close");
    if (close) close.style.display = state.call ? "none" : "block";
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
      photoImage(S.photos[e.art || "rain"] || { art: e.art || "rain" }, "ending-art") +
      '<div class="ending-shade"></div>' +
      '<div class="ending-copy">' +
      '<span class="ending-label">' + esc(e.label) + "</span>" +
      "<h2>" + esc(e.title) + "</h2>" +
      '<p class="ending-text">' + esc(e.text).replace(/\n/g, "<br>") + "</p>" +
      '<button class="ending-restart" data-act="reload">再走一次</button>' +
      '<button class="ending-restart" data-act="open-history">回到之前的选择</button>' +
      '<small class="ending-count">已收集结局 ' + Object.keys(state.ended).length + " / " + Object.keys(S.endings).length + "</small>" +
      "</div></div>";
  }

  function viewerView() {
    var p = S.photos[state.viewer];
    if (!p) return "";
    return '<div class="viewer-screen">' +
      '<div class="viewer-top"><button class="icon-btn light" data-act="close-photo" aria-label="关闭">✕</button><span>' + esc(p.title) + "</span></div>" +
      '<div class="viewer-img">' + photoImage(p) + '<span class="viewer-stamp">' + esc(p.stamp || "") + "</span></div>" +
      '<p class="viewer-caption">' + esc(p.caption) + "</p></div>";
  }

  /* ---------------- 剧情引擎 ---------------- */

  function appendMessage(thread, msg) {
    if (!state.messages[thread]) state.messages[thread] = [];
    if (msg.t === "image" && msg.photo) addPhotos([msg.photo]);
    state.messages[thread].push(msg);
    if (state.started) {
      state.log.push({ kind: "msg", thread: thread, msg: msg });
      rememberLine(msg.t === "image" ? "照片：" + (msg.caption || (S.photos[msg.photo] || {}).title || "") : (msg.t === "them" ? threadName(thread) + "：" : msg.t === "me" ? "我：" : "") + (msg.text || ""));
      if (msg.t === "them") showPeek(thread, msg);
    }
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
      var loopToken = state.token;
      setTimeout(function () {
        if (loopToken === state.token) showThought("等等。我明明已经下过楼了……为什么又是 22:07？");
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
    var node = rememberNode();
    if (pendingTransition && pendingTransition.to === id) rememberEdge(pendingTransition.from, id, pendingTransition.label);
    pendingTransition = null;
    if (node) rememberEntry(node);
    saveArchive();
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
      runBeat(beat, token);
    }
  }

  function runBeat(beat, token) {
    state.beatToken = token;
    state.queue = (beat.messages || []).slice();
    state.queueIndex = 0;
    state.waitingAdvance = false;
    state.typing = false;
    state.busy = true;
    if (!state.queue.length) {
      finishQueue(beat, token);
      return;
    }
    setTimeout(function () {
      if (token === state.token) nextQueuedMessage(beat, token);
    }, 70);
  }

  function nextQueuedMessage(beat, token) {
    if (token !== state.token) return;
    if (state.queueIndex >= state.queue.length) { finishQueue(beat, token); return; }
    var current = state.queue[state.queueIndex];
    state.typing = true;
    state.waitingAdvance = false;
    state.busy = true;
    render();
    setTimeout(function () {
      if (token !== state.token) return;
      state.typing = false;
      state.queueIndex += 1;
      appendMessage(state.thread, current);
      state.waitingAdvance = false;
      render();
      setTimeout(function () {
        if (token === state.token) nextQueuedMessage(beat, token);
      }, 1000);
    }, 150);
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

  function choicesForBeat(beat, id) {
    var availableChoices = (id === "r3_more" ? S.beats.r3_decide.choices : (beat.choices || [])).filter(function (c) {
      return !c.show || c.show(state);
    });
    if (id === "r3_more") return availableChoices.slice(2).concat([{ label: "返回上一组选项", to: "r3_decide" }]);
    if (id === "r3_decide" && availableChoices.length > 3) return availableChoices.slice(0, 2).concat([{ label: "查看更多选择或回大厅", to: "r3_more" }]);
    return availableChoices;
  }

  function finishQueue(beat, token) {
    if (token !== state.token) return;
    state.waitingAdvance = false;
    state.busy = false;
    if (beat.call) { startCall(beat.call, token); return; }
    if (beat.cameraAction) { state.cameraAction = beat.cameraAction; render(); return; }
    state.choices = choicesForBeat(beat, state.beatId);
    saveCheckpoint();
    render();
  }

  function choose(index) {
    if (state.busy || state.call || state.ending) return;
    var c = state.choices[index];
    if (!c) return;
    rememberLine("选择：" + c.label);
    state.choices = [];
    state.busy = true;
    if (c.say) appendMessage(state.thread, { t: "me", text: c.say });
    applyEffects(c);
    if (c.thought) showThought(c.thought);
    render();

    var choiceToken = state.token;
    setTimeout(function () {
      if (choiceToken !== state.token) return;
      if (c.ending) { showEnding(c.ending, c.label); return; }
      if (c.loop && c.loop !== state.loop) {
        pendingTransition = { from: state.beatId, to: c.to, label: c.label };
        applyLoop(c.loop);
        flashLoop(c.loop, function () { if (choiceToken === state.token) playBeat(c.to); });
        return;
      }
      if (c.to) { pendingTransition = { from: state.beatId, to: c.to, label: c.label }; playBeat(c.to); return; }
      state.busy = false;
      render();
    }, 180);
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
      var callToken = state.token;
      var callSource = state.beatId;
      setTimeout(function () {
        if (callToken === state.token) {
          pendingTransition = { from: callSource, to: effects.next, label: accepted ? "接听后" : "挂断后" };
          playBeat(effects.next);
        }
      }, 500);
    } else {
      state.busy = false;
      render();
    }
  }

  function showEnding(key, choiceLabel) {
    if (has(state.flags, "name_stolen") || has(state.flags, "name_signed") || has(state.flags, "name_erased")) key = "borrowed";
    if (!S.endings[key]) return;
    if (state.beatId && !archive.endingEdges.some(function (edge) { return edge.from === state.beatId && edge.to === "ending:" + key && edge.label === choiceLabel; })) {
      archive.endingEdges.push({ from: state.beatId, to: "ending:" + key, label: choiceLabel || "进入结局" });
      saveArchive();
    }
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

  var bgm = null;

  function initBgm() {
    if (bgm) return bgm;
    bgm = $("bgm");
    if (!bgm) return null;
    bgm.volume = 0.28;
    bgm.addEventListener("play", updateBgmButton);
    bgm.addEventListener("pause", updateBgmButton);
    updateBgmButton();
    return bgm;
  }

  function updateBgmButton() {
    var btn = $("musicBtn");
    if (!btn) return;
    var on = !!(bgm && !bgm.paused);
    btn.textContent = on ? "♪ 音乐 开" : "♪ 音乐 关";
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  }

  function startBgm() {
    var audio = initBgm();
    if (!audio) return;
    var result = audio.play();
    if (result && result.catch) result.catch(function () { updateBgmButton(); });
  }

  function toggleBgm() {
    var audio = initBgm();
    if (!audio) return;
    if (audio.paused) startBgm();
    else audio.pause();
  }

  function startGame(beatId) {
    state.started = true;
    state.locked = false;
    state.app = "story";
    initBgm();
    startBgm();
    var intro = $("intro");
    if (intro) intro.classList.add("hide");
    markRunning();
    var id = beatId || (S.meta && S.meta.startBeat);
    if (id) playBeat(id);
    render();
  }

  function unlock() {
    startGame();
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
    if (act === "start") { startGame(); return; }
    if (act === "toggle-music") { toggleBgm(); return; }
    if (act === "open-history") { openRecord("history"); return; }
    if (act === "open-archive") { openRecord("archive"); return; }
    if (act === "open-clues") { openRecord("clues"); return; }
    if (act === "close-record") { closeRecord(); return; }
    if (act === "rewind") { rewindTo(parseInt(t.getAttribute("data-i"), 10)); return; }
    if (act === "tree-enter") { enterExploredNode(t.getAttribute("data-id")); return; }
    if (act === "tree-ending") {
      var endingId = t.getAttribute("data-id");
      if (!state.ended[endingId] || !S.endings[endingId]) return;
      state.token += 1;
      if (state.call && state.call.timer) clearTimeout(state.call.timer);
      state.call = null;
      state.started = true;
      state.ending = endingId;
      state.choices = [];
      state.busy = true;
      $("intro").classList.add("hide");
      closeRecord();
      render();
      return;
    }
    if (act === "open-camera") { state.app = "camera"; renderOverlay(); return; }
    if (act === "open-peek") {
      if (state.peek) {
        state.viewer = null;
        state.phoneChat = state.peek.thread;
        renderOverlay();
      }
      return;
    }
    if (act === "close-phone") {
      state.viewer = null;
      state.phoneChat = null;
      if (state.app === "camera") state.app = "story";
      renderOverlay();
      return;
    }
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
    if (act === "open-photo") { if (!$("recordModal").hidden) closeRecord(); state.viewer = t.getAttribute("data-id"); renderOverlay(); return; }
    if (act === "close-photo") { state.viewer = null; renderOverlay(); return; }
    if (act === "capture") { capture(); return; }
    if (act === "call-accept") { acceptCall(); return; }
    if (act === "call-decline") { finishCall(false); return; }
    if (act === "call-hangup") { finishCall(true); return; }
    if (act === "reload") { location.reload(); return; }
    if (act === "restart") { location.reload(); return; }
    if (act === "reset-endings") {
      state.ended = {};
      saveEndings();
      toast("结局记录已清空。");
      render();
      return;
    }
  });

  document.addEventListener("keydown", function (e) {
    if (!$("recordModal").hidden && e.key !== "Escape") return;
    if (e.key === "Escape") {
      if (!$("recordModal").hidden) { closeRecord(); return; }
      if (state.viewer) { state.viewer = null; renderOverlay(); return; }
      if (state.phoneChat) { state.phoneChat = null; renderOverlay(); return; }
      if (state.app === "camera") { state.app = "story"; renderOverlay(); return; }
      return;
    }
    if ((e.key === "Enter" || e.key === " ") && state.started && state.waitingAdvance && !state.call) {
      e.preventDefault();
      advanceMessage();
      return;
    }
    if (!state.started || state.busy || state.call || state.ending) return;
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

    var intro = $("intro");
    function hideIntro() { if (intro) intro.classList.add("hide"); }

    window.__phone = {
      state: state,
      render: render,
      playBeat: playBeat,
      choose: choose,
      startGame: startGame,
      story: S
    };

    if (params.get("ending")) {
      state.started = true;
      state.locked = false;
      state.ending = params.get("ending");
      state.ended[state.ending] = true;
      saveEndings();
      hideIntro();
      render();
      return;
    }
    if (params.get("beat")) {
      startGame(params.get("beat"));
      return;
    }
    if (params.get("photo")) {
      state.started = true;
      state.locked = false;
      var pid = params.get("photo");
      if (S.photos[pid] && !has(state.photos, pid)) state.photos.push(pid);
      state.viewer = S.photos[pid] ? pid : null;
      hideIntro();
      render();
      return;
    }
    if (params.get("unlock") === "1" || params.get("app")) {
      startGame();
      return;
    }

    // 默认停留在开场页
    render();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
