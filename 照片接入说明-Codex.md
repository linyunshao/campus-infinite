# 给 Codex：8 张照片接入说明

> 项目：`campus-infinite`  
> 目标：把 8 张真实照片接入当前全屏叙事 + 手机弹层版本。  
> 原则：**只接图，不改剧情结构、不改 UI 布局。**

---

## 0. 先记住一件事

`story.js` 的 `photos` 只是“定义照片”。
照片要真正出现在游戏里，必须满足下面任意一条：

1. 某个 Beat 的 `messages` 里有：

```js
{ t: "image", photo: "corridor", caption: "走廊尽头" }
```

2. 结局的 `art` 指向这张照片（通过 `S.photos` 解析）。

只改 `photos.corridor.art` 而不加 `image` 消息，玩家在主线里是看不到图的，只能在相册/查看器里看到。

---

## 1. 文件放置

把所有照片放到：

```text
campus-infinite/
└── assets/
    ├── photo-01-307door.jpg
    ├── photo-02-notebook.jpg
    ├── photo-03-door-glass.jpg
    ├── photo-04-309seat.jpg
    ├── photo-05-307inside.jpg
    ├── photo-06-mirror.jpg
    ├── photo-07-dutyphone.jpg
    └── photo-08-rain-gate.jpg
```

代码里的路径统一写：

```text
assets/photo-xx-xxx.jpg
```

---

## 2. 修改 `story.js` 的 `photos`

当前 `photos` 已有：

```text
corridor / notebook / outside / classroom / photo307 / linwan / rain
```

缺少：

```text
mirror / dutyphone
```

### 2.1 推荐方案：`art` 保留 SVG，`src` 使用照片

这样图片没齐时不会出现破图，全部齐了之后再删 `art` 也行。

```js
photos: {
  corridor: {
    art: "photoDoor307",                       // 原 SVG fallback
    src: "assets/photo-01-307door.jpg",
    title: "307 的门",
    caption: "走廊尽头多了一扇门。门牌：307。那是地图上曾被删掉的门。",
    stamp: "22:07"
  },
  notebook: {
    art: "notebook",
    src: "assets/photo-02-notebook.jpg",
    title: "靠窗的约定",
    caption: "「结果出来那天，309，靠窗最后一排。谁先到谁占位。材料带上，没过也带上。」",
    stamp: "309"
  },
  outside: {
    art: "mirror",
    src: "assets/photo-03-door-glass.jpg",
    title: "门外的人",
    caption: "门玻璃里，林晚在整理材料，玻璃上映着一个人。",
    stamp: "三年前"
  },
  classroom: {
    art: "classroom",
    src: "assets/photo-04-309seat.jpg",
    title: "309 自习室",
    caption: "最后一排靠窗，椅脚垫着一张旧申请纸。",
    stamp: "22:12"
  },
  photo307: {
    art: "photo307",
    src: "assets/photo-05-307inside.jpg",
    title: "307 档案层",
    caption: "四教没有 B1 档案层，307 却出现在这里。",
    stamp: "22:30"
  },
  mirror: {
    art: "mirror",
    src: "assets/photo-06-mirror.jpg",
    title: "四楼消防镜",
    caption: "镜子里的人比我先眨了眼。",
    stamp: "22:18"
  },
  dutyphone: {
    art: "mirror",
    src: "assets/photo-07-dutyphone.jpg",
    title: "旧值班电话",
    caption: "听筒是温的。",
    stamp: "22:29"
  },
  rain: {
    art: "rain",
    src: "assets/photo-08-rain-gate.jpg",
    title: "雨里的四教",
    caption: "门推开一点，雨声就进来了。",
    stamp: "22:31"
  },

  // 保留现有辅助照片，不要动
  linwan: { /* 原样保留 */ }
}
```

> 如果所有图都齐了，也可以直接把 `art` 改成 `assets/...` 路径，不再需要 `src`。

### 2.2 `game.js` 增加统一取图函数

在 `artUrl` 旁边加：

```js
function photoSrc(p) {
  if (!p) return "";
  return p.src || artUrl(p.art);
}
```

然后替换这 3 个地方：

| 函数 | 原来 | 改成 |
|---|---|---|
| `renderStoryLog()` | `artUrl(p.art)` | `photoSrc(p)` |
| `viewerView()` | `artUrl(p.art)` | `photoSrc(p)` |
| `renderPhotoRail()` | `artUrl(p.art)` | `photoSrc(p)` |

`endingView()` 单独处理，见第 4 节。

---

## 3. 逐张插入位置

### ① `photo-01-307door.jpg` → key `corridor`

已经接好的位置：

- `r1_camera.cameraAction.addPhotos: ["corridor"]`
- `r1_photo.messages` 里已有：

```js
{ t: "image", photo: "corridor", caption: "走廊尽头 / 307" }
```

- `renderPhotoRail()` 的 `ids` 里已有 `"corridor"`
- 相机拍摄结果会使用 `photos.corridor`

**只改照片路径即可，不需要新增 Beat。**

---

### ② `photo-02-notebook.jpg` → key `notebook`

已经接好的位置：

- `r2_photo2.addPhotos: ["notebook"]`
- `r2_photo2.messages` 里已有：

```js
{ t: "image", photo: "notebook", caption: "同学录 / 309，靠窗最后一排" }
```

- `r3_verify` 的三照核验会检查 `notebook`
- `renderPhotoRail()` 的 `ids` 里已有 `"notebook"`

**只改照片路径即可。**

---

### ③ `photo-03-door-glass.jpg` → key `outside`

已经接好的位置：

- `r2_mirror.addPhotos: ["outside"]`
- `r2_mirror.messages` 里已有：

```js
{ t: "image", photo: "outside", caption: "门外的人" }
```

- `r2_4f` 的“走进监控室”选项用 `hasPhoto(s, "outside")`
- `t8_inspect` 触发条件用 `outside`
- `r3_verify` 三照核验检查 `outside`
- `renderPhotoRail()` 里已有 `"outside"`

顺手把相关文案里的 `17:09` 改成 `三年前傍晚`，不要再保留时间数字梗。

---

### ④ `photo-04-309seat.jpg` → key `classroom`

**新增展示位置，建议放 `r1_seatmap`：**

```js
r1_seatmap: {
  ...
  messages: [
    { t: "image", photo: "classroom", caption: "309 最后一排靠窗" },
    { t: "system", text: "座位牌上，你的名字已经干了。旁边还有一块空白，像给谁留的。" }
  ],
  ...
}
```

同时把 E3 结局的 `art` 改掉，见第 4 节。

---

### ⑤ `photo-05-307inside.jpg` → key `photo307`

**新增展示位置，建议放 `r2_307` 开头：**

```js
r2_307: {
  ...
  messages: [
    { t: "image", photo: "photo307", caption: "307 门后的档案层" },
    { t: "system", text: "凭镜照按一次 B1，电梯停在档案层。307 门后重现了那晚的 309。" },
    ...
  ],
  ...
}
```

E5 / E6 的结局图也用它。

---

### ⑥ `photo-06-mirror.jpg` → key `mirror`（新增）

**新增展示位置，建议放 `r2_4f` 开头：**

```js
r2_4f: {
  ...
  messages: [
    { t: "image", photo: "mirror", caption: "四楼消防镜" },
    { t: "system", text: "实验室里压着林晚的毕业设计手册……" },
    ...
  ],
  ...
}
```

同时用于 E4「留在循环」的结局图。

---

### ⑦ `photo-07-dutyphone.jpg` → key `dutyphone`（新增）

**新增展示位置，建议放 `t3_weakroom`：**

```js
t3_weakroom: {
  ...
  messages: [
    { t: "image", photo: "dutyphone", caption: "307 门边的旧值班电话" },
    { t: "system", text: "保洁阿姨坐在充电舱里……" },
    ...
  ],
  ...
}
```

可选：在 `t5_record` 的录音节点再展示一次。

---

### ⑧ `photo-08-rain-gate.jpg` → key `rain`

**这是结局图，不放进三证据相册栏。**

当前 `truth / escape / archive` 的 `art: "rain"`，只要第 4 节的 `resolveEndingArt()` 能解析到 `S.photos.rain`，就会自动显示这张照片。

---

## 4. 结局图：加一个解析函数

当前 `endingView()` 里是：

```js
var e = S.endings[state.ending];
...
'<img class="ending-art" alt="" src="' + artUrl(e.art || "rain") + '">'
```

改成：

```js
function resolveEndingArt(key) {
  var p = S.photos[key];
  if (p) return photoSrc(p);
  return artUrl(key);
}

function endingView() {
  var e = S.endings[state.ending];
  if (!e) return "";
  return '<div class="ending-screen">' +
    '<img class="ending-art" alt="" src="' + resolveEndingArt(e.art || "rain") + '">' +
    ...
}
```

这样结局不需要写完整路径，继续写 key 即可。

### 结局 `art` 对应表

| 结局 | key | 照片 |
|---|---|---|
| E1 把话说完 | `rain` | `photo-08-rain-gate.jpg` |
| E2 校外接驳 | `rain` | `photo-08-rain-gate.jpg` |
| E3 最后一排 | `classroom` | `photo-04-309seat.jpg` |
| E4 留在循环 | `mirror` | `photo-06-mirror.jpg` |
| E5 替它值夜 | `photo307` | `photo-05-307inside.jpg` |
| E6 档案层 | `photo307` | `photo-05-307inside.jpg` |
| E7 借名 | `corridor` | `photo-01-307door.jpg` |
| E8 归档完成 | `rain` | `photo-08-rain-gate.jpg` |

> 当前代码里 E3 是 `art: "classroom"`，E4 是 `"mirror"`，E5/E6 是 `"mirror"`，E7 是 `"corridor"`。  
> 只需要把 E5/E6 改成 `"photo307"`，其余 key 保持不变即可。

---

## 5. 不要改的地方

这些是辅助图，继续用现有 SVG 占位，不要用这 8 张硬替换：

```text
twoshadow / crt / android / ledger / linwan
```

右侧照片栏 `renderPhotoRail()` 仍然只放三张证据照：

```js
var ids = ["corridor", "notebook", "outside"];
```

不要塞 8 张进去。

---

## 6. 单文件版注意

`build-single-file.js` 目前只内联 HTML/CSS/JS，**不会内联 `assets/` 图片**。

所以：

- 如果提交多文件包：保留 `assets/` 目录即可；
- 如果提交单个 `campus-infinite.html`：需要把 8 张图转成 base64 data URI，或者接受“单文件版没有真实照片、只有 SVG”；
- 不要只改 `story.js` 就认为单文件版可以离线显示照片。

---

## 7. Codex 验收清单

- [ ] 8 个文件都在 `assets/` 下
- [ ] `photos` 中 8 个 key 都能打开
- [ ] 相机拍完 307 门，能显示照片①
- [ ] 309 拍同学录，能显示照片②
- [ ] 四楼镜照，能显示照片③
- [ ] 309 座位牌节点，能显示照片④
- [ ] 307 门后节点，能显示照片⑤
- [ ] 四楼消防镜节点，能显示照片⑥
- [ ] 弱电间/值班电话节点，能显示照片⑦
- [ ] E1/E2/E8 结局背景是照片⑧
- [ ] `?test=1` 仍然 `SELFTEST-OK`
- [ ] 单文件版是否内联图片，已在 README 或交付说明里写清楚

---

## 8. 一句话总结给 Codex

> 保留现有 `corridor / notebook / outside / classroom / photo307 / rain` 六个 key，新增 `mirror / dutyphone`；照片用 `src` 字段接入并在 `photoSrc()` 里统一取；四张新增展示位分别插到 `r1_seatmap`、`r2_307`、`r2_4f`、`t3_weakroom`；结局用 `resolveEndingArt()` 解析 key；不要动 UI 和其他辅助照片。
