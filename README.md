# 四教 · 无限自习室

一个**全屏叙事 + 手机弹层 + 图文互动 + 无限流**的校园后室互动小说 Demo。
对应赛题：**校园后室：熟悉空间的异常循环**。

> **设定版本（2026-11-28）**：当前设定为 **307 教室 / B1 档案层**。  
> 台本以 `../四教无限自习室-后室扩展台本.md` 为准，本 README 里的旧示例仅作历史参考。

**在线体验**：<https://linyunshao.github.io/campus-infinite/>
**单文件版**：<https://linyunshao.github.io/campus-infinite/campus-infinite.html>
**代码仓库**：<https://github.com/linyunshao/campus-infinite>

> 晚自习结束后，你从 309 出来。手机停在 22:07。
> 林晚说她在 307 等你。
> 可四教的楼层图上，307 长期锁着。

---

## 现在就能玩

```powershell
# 本地（推荐）
py -m http.server 8080 --directory "D:\deepseek工作\contest-2026-11-28\campus-infinite"
# 浏览器打开 http://127.0.0.1:8080

# 也可以直接双击 index.html（完全离线、无外部依赖）
```

手机端：用手机浏览器打开电脑局域网地址即可；界面本身就是手机 UI，桌面端会居中显示一台手机。

**演示动线（约 3 分钟）**：解锁 → 打开消息 → 回复林晚 → 打开相机拍走廊 → 接起来电 → 选「去一楼大厅」→「把没说完的话说完」。

---

## 已实现

| 模块 | 内容 |
|---|---|
| 手机 UI | 锁屏 / 桌面 / 消息 / 相册 / 备忘录 / 任务 / 相机 / 来电 / 结局 |
| 新手引导 | **初次进入不显示循环计数、也没有备忘录**；第一次循环后才出现 LOOP；主角意识到要记录时，备忘录才解锁 |
| 桌面侧栏 | 网页右侧常驻「随身记录」：内心独白 / 异常记录 / 当前目标；手机内的备忘录仍可查看 |
| 图文互动 | 6 张内联 SVG 场景插画（走廊、309、楼梯、消防镜、大厅、雨） |
| 壁纸 | 默认使用一张正常风景壁纸；可在 `story.js` 的 `meta.wallpaper` 换成本地图片路径 |
| 动画 | 消息逐条弹出、打字指示、壁纸呼吸、循环闪屏、相机快门、来电脉冲、照片查看 |
| 点击推进 | 普通聊天一次发完；规则/照片/线索等信息会停住，必须点「继续」/屏幕/Enter；来电台词自动滚动，每句约 2 秒、最多显示 4 句 |
| 无限流框架 | 循环计数、循环重置（规则/照片/消息保留）、多周目入口、4 个结局 |
| 叙事形式 | 聊天对话 + 系统提示 + 图片消息 + 来电对白 + 相机探索 + 内心独白 |
| 数据驱动 | 剧情全部在 `story.js`，引擎在 `game.js`，插画在 `art.js` |
| 零依赖 | 无 npm、无 CDN、断网可玩；可打包成单个 HTML |

**4 个结局**：把话说完（真相） / 关掉手机（离开） / 最后一排（留下） / 留在循环。

---

## 扩展文档

- **[照片需求清单.md](照片需求清单.md)**：所有照片的用途、画面、比例、优先级、搜索关键词与生图提示词。
- **[剧情扩展指南.md](剧情扩展指南.md)**：`story.js` 完整数据格式、新增 Beat/照片/循环/结局的方法、给 GPT 的约束提示词。
- **[assets/](assets/)**：真实照片放这里；替换后自动生效。

## 文件结构

```text
campus-infinite/
├── index.html              # 手机外壳 + 状态栏 + 挂载点
├── styles.css              # 手机 UI / 动画 / 响应式
├── art.js                  # 6 张内联 SVG 插画
├── story.js                # ★ 剧情数据：规则/照片/联系人/来电/剧情节点/结局
├── game.js                 # 引擎：渲染 + 消息队列 + 相机 + 来电 + 循环
├── build-single-file.js    # 打包成单个 HTML（提交备用）
├── campus-infinite.html    # 打包产物（可直接提交/打开）
├── preview-*.png           # 界面截图
└── README.md
```

---

## 怎么改剧情（你的无限流大纲）

### 0. 换手机壁纸 / 换照片

**壁纸**：默认用一张自绘的风景壁纸（`art.js` 里的 `ART.wallpaper`）。想换成你提供的照片：

1. 把图片放进项目目录，例如 `assets/wallpaper.jpg`；
2. 在 `story.js` 的 `meta` 里写：

```js
wallpaper: "assets/wallpaper.jpg"
```

锁屏和桌面都会使用它。留空则继续用默认壁纸。

**拍照得到的照片**：`story.js` 的 `photos` 支持直接引用本地图片：

```js
photos: {
  corridor: {
    art: "assets/307door.jpg",   // 也可以是 https 外链
    title: "307 的门",
    caption: "照片里，走廊尽头多了一扇门。门牌：307。"
  }
}
```

把 `assets/307door.jpg` 放进去即可替换掉自绘的 307 门照片；其他照片同理。

### 1. 改规则 / 照片 / 联系人

```js
// story.js
rules: {
  r1: { type: "red", text: "22:30 之后，本楼只有四层……" },
  r6: { type: "black", text: "想离开，就一直按档案层。" }
},
photos: {
  corridor: { art: "corridor", title: "走廊尽头", caption: "……", stamp: "22:07" }
},
threads: {
  linwan: { name: "林晚", avatar: "晚", status: "在线", color: "#b7ffcb" }
}
```

### 2. 新增一个剧情节点（Beat）

```js
l1_new: {
  loop: 1,                          // 属于第几次循环；变化时自动播放循环过场
  thread: "linwan",                 // 在哪个聊天里
  scene: "corridor",                // 背景插画
  objective: "去 307",              // 任务页显示
  hint: "打开相机看看",              // 提示
  addRules: ["r4"],                 // 进入时自动记录规则
  addPhotos: ["mirror"],            // 进入时自动解锁照片
  messages: [
    { t: "them", text: "你来了。", delay: 900 },        // 对方消息
    { t: "me", text: "我来了。" },                       // 自己消息
    { t: "system", text: "第 2 次晚自习 · 22:07" },     // 系统消息
    { t: "image", photo: "photo307", caption: "307 的门" } // 图片消息
  ],
  choices: [
    { label: "推开 307 的门", to: "l2_307" },
    { label: "关掉手机", ending: "escape" }
  ]
}
```

### 3. 相机互动

```js
cameraAction: {
  addPhotos: ["corridor"],
  addRules: ["r1"],
  system: "照片里，走廊尽头多了一扇门。",
  toast: "相册已更新",
  next: "l1_camera_done"     // 拍完进入的节点
}
```

### 4. 来电

```js
calls: {
  unknown1: {
    from: "未知号码",
    lines: [{ text: "你已经不是第一次走到这里了。" }],
    onAccept: { addRules: ["r2"], next: "l1_after_call" },
    onDecline: { next: "l1_after_decline" }
  }
}
```

### 5. 新增循环 / 多周目

- 在 `loops` 加 `3: { time: "22:07", label: "第 3 次晚自习" }`
- 新增 Beat 时写 `loop: 3`
- 在上一循环的 choices 里写 `{ label: "继续", to: "l3_intro" }`
- 引擎会自动：切换循环、播放「第 N 次循环」过场、保留规则/照片/消息

### 6. 新增结局

```js
endings: {
  newEnd: { label: "结局 5 / 5", title: "标题", art: "rain", text: "……" }
}
// choices: { label: "……", ending: "newEnd" }
```

---

## 打包成单个 HTML（提交备用）

```powershell
node build-single-file.js
# 生成 campus-infinite.html，可直接双击/提交/上传
```

---

## 部署方案

### A. GitHub Pages（当前推荐，链接稳定）
已推送 `campus-infinite` 仓库并开启 Pages，链接见提交记录。更新方式：

```powershell
git add -A
git commit -m "update story"
git push
# Pages 会在 1 分钟内自动重新发布
```

### B. 腾讯云服务器（如果平台只收自己的链接）
```powershell
# 本地打包
scp -r .\* root@<服务器IP>:/opt/campus-infinite/
# 服务器上
cd /opt/campus-infinite
python3 -m http.server 8080 --bind 0.0.0.0
# 安全组/防火墙放行 8080，访问 http://<IP>:8080/
```
长期运行可用 systemd：
```ini
[Unit]
Description=Campus Infinite
[Service]
WorkingDirectory=/opt/campus-infinite
ExecStart=/usr/bin/python3 -m http.server 8080 --bind 0.0.0.0
Restart=always
[Install]
WantedBy=multi-user.target
```

### C. TRAE / TraeSite 一键部署
在 TRAE 中打开本目录，使用「一键部署 / 产物部署」发布为静态站，拿到链接即可。

> 注意：部署后请确认首页、消息、相机、图片都能打开（相对路径全部使用本地文件，不依赖外网）。

---

## 已验证

- `node --check` 全部通过
- 页面自检 `?test=1` → `SELFTEST-OK`（所有剧情跳转/结局/照片 id 可达）
- 自动走通「消息 → 相机 → 来电 → 一楼大厅 → 真相结局」
- 锁屏 / 桌面 / 聊天 / 相机 / 结局界面截图正常
- 纯静态、零外部依赖

---

## 接下来优先做（按性价比）

1. **把你的剧情大纲填进 `story.js`**：循环、规则、照片、来电、结局。
2. 增加 1–2 张关键插画（307 内部、教室最后一排、镜中人）。
3. 给结局加一张专属图 / 音效（WebAudio 合成即可）。
4. 增加“手机电量/信号”随剧情变化，增加紧张感。
5. 如果时间允许：加一个「AI 自由回复」入口（调用 OpenAI 兼容 API，断网回退预置），作为 AI 亮点。

