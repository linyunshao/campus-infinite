/* ============================================================
 * story.js —— 示例剧情（之后替换成你的无限流大纲即可）
 * 结构说明见 README.md
 * 消息类型：them / me / system / image
 * 事件字段：cameraAction / call / choices
 * ============================================================ */

window.STORY = {
  meta: {
    title: "四教 · 无限自习室",
    tagline: "晚自习结束之后",
    date: "11 月 28 日 · 星期六",
    time: "22:07",
    battery: 12,
    wallpaper: "", // 留空使用 art.js 里的正常壁纸；也可以填自己的图片路径，如 "assets/wallpaper.jpg"
    startBeat: "l1_intro",
    lockNotifications: [
      { app: "messages", thread: "linwan", title: "林晚", text: "你还在四教吗？", time: "刚刚" },
      { app: "messages", thread: "unknown", title: "未知号码", text: "别去五楼。", time: "1 分钟前" }
    ],
    apps: [
      { id: "messages", name: "消息", icon: "chat" },
      { id: "photos", name: "相册", icon: "photos" },
      { id: "notes", name: "备忘录", icon: "notes" },
      { id: "tasks", name: "任务", icon: "tasks" },
      { id: "camera", name: "相机", icon: "camera" },
      { id: "about", name: "关于", icon: "about" }
    ]
  },

  loops: {
    1: { time: "22:07", label: "第 1 次晚自习" },
    2: { time: "22:07", label: "第 2 次晚自习" },
    3: { time: "22:07", label: "第 3 次晚自习" }
  },

  rules: {
    r1: { type: "red", text: "22:30 之后，本楼只有四层。看见「5」，不要按第二次。" },
    r2: { type: "red", text: "309 的灯每闪一次，就会有一个座位变成「已占」。不要坐贴着你名字的座位。" },
    r3: { type: "red", text: "听见有人叫你名字，先数三秒再回头；声音来自楼上，就往楼下走。" },
    r4: { type: "red", text: "消防镜里的你，不会和你同时眨眼。它先眨了，闭上眼数到七。" },
    r5: { type: "red", text: "在循环里，只有红笔写的规则可信；黑笔写的，是「它」加的。" },
    r6: { type: "black", text: "想离开，就一直按五楼。" }
  },

  photos: {
    corridor: { art: "photoDoor509", title: "509 的门", caption: "照片里，走廊尽头多了一扇门。门牌：509。玻璃反光里，好像多了一个冒号。", stamp: "22:07 · 2F" },
    classroom: { art: "classroom", title: "309 自习室", caption: "灯灭之前，最后一排靠窗的位置上，坐着一个和你一模一样的人。", stamp: "22:12" },
    photo509: { art: "photo509", title: "509", caption: "四教没有五楼。可门牌是真的。门缝里有光。", stamp: "22:30" },
    mirror: { art: "mirror", title: "消防镜", caption: "镜子里的人比你慢半拍。你先眨眼，它才眨。", stamp: "22:19" },
    linwan: { art: "photoLinwan", title: "雨夜·22:30", caption: "照片背面写着一行字：如果有一天你忘了，就来 509 找我。", stamp: "旧照片" },
    rain: { art: "rain", title: "雨里的四教", caption: "你第一次觉得，走出这扇门，需要一点勇气。", stamp: "22:30" }
  },

  threads: {
    linwan: { name: "林晚", avatar: "晚", status: "在线", color: "#b7ffcb" },
    unknown: { name: "未知号码", avatar: "?", status: "无服务", color: "#ff5b6a" },
    self: { name: "另一个你", avatar: "你", status: "未知", color: "#ffd08a" }
  },

  calls: {
    unknown1: {
      from: "未知号码",
      avatar: "?",
      note: "无服务 · 来电",
      lines: [
        { text: "你已经不是第一次走到这里了。" },
        { text: "记住：22:30 后，本楼只有四层。" },
        { text: "看见「5」，不要按第二次。" },
        { text: "还有，别坐最后一排靠窗。" },
        { text: "去吧。这次别又忘了。" }
      ],
      onAccept: { addRules: ["r2", "r3", "r5"], flags: ["called"], next: "l1_after_call", thought: "他的声音……不像第一次打这个电话。" },
      onDecline: { flags: ["declined"], next: "l1_after_decline" }
    }
  },

  beats: {
    /* ---------- 第 1 次循环 ---------- */
    l1_intro: {
      loop: 1,
      thread: "linwan",
      scene: "corridor",
      objective: "弄清林晚为什么说她在 509",
      hint: "回复林晚",
      messages: [
        { t: "system", text: "22:07 · 四教 2F 走廊" },
        { t: "them", text: "你还在四教吗？", delay: 900 },
        { t: "them", text: "我在 509 等你。", delay: 1000 },
        { t: "them", text: "别坐最后一排靠窗。", delay: 1100 }
      ],
      choices: [
        { label: "我在 309。你在哪？", to: "l1_ask" },
        { label: "四教没有五楼。", to: "l1_deny" },
        { label: "你是谁？", to: "l1_who" }
      ]
    },

    l1_ask: {
      thread: "linwan",
      scene: "corridor",
      objective: "打开「相机」，拍下走廊尽头",
      hint: "取景框里，走廊比平时长。",
      messages: [
        { t: "them", text: "你抬头看看走廊尽头。", delay: 700 },
        { t: "them", text: "那里是不是多了一扇门？", delay: 900 },
        { t: "them", text: "门牌上写着 509。", delay: 900 },
        { t: "system", text: "任务：打开「相机」，拍下走廊尽头。" }
      ],
      cameraAction: {
        addPhotos: ["corridor"],
        addRules: ["r1", "r4"],
        system: "照片里，走廊尽头多了一扇门。门牌：509。",
        toast: "相册已更新：走廊尽头",
        thought: "这些规则……我得记下来。要是再忘，就真的走不出去了。",
        next: "l1_camera_done"
      }
    },

    l1_deny: {
      thread: "linwan",
      scene: "corridor",
      objective: "打开「相机」，拍下走廊尽头",
      messages: [
        { t: "them", text: "你果然也这么说。", delay: 700 },
        { t: "them", text: "那你抬头看看。", delay: 1000 }
      ],
      choices: [{ label: "……", to: "l1_ask" }]
    },

    l1_who: {
      thread: "linwan",
      scene: "corridor",
      objective: "打开「相机」，拍下走廊尽头",
      messages: [
        { t: "them", text: "你连我都忘了？", delay: 700 },
        { t: "them", text: "没关系。我在 509。", delay: 1000 },
        { t: "image", photo: "photo509", caption: "509 的门", delay: 1200 }
      ],
      choices: [{ label: "……", to: "l1_ask" }]
    },

    l1_camera_done: {
      thread: "unknown",
      scene: "corridor",
      objective: "接起那通电话",
      addRules: ["r6"],
      messages: [
        { t: "system", text: "相册已更新：走廊尽头。" },
        { t: "system", text: "备忘录里多了一条不是你的字迹的规则。" },
        { t: "them", text: "别去五楼。", delay: 900 },
        { t: "them", text: "你已经不是第一次走到这里了。", delay: 1200 }
      ],
      call: "unknown1"
    },

    l1_after_call: {
      thread: "unknown",
      scene: "stairs",
      objective: "选择下一次循环的入口",
      hint: "按电梯去五楼，或去一楼大厅",
      messages: [
        { t: "system", text: "备忘录又多了几条规则。" },
        { t: "them", text: "现在，选一次。", delay: 800 }
      ],
      choices: [
        { label: "按电梯去五楼", to: "l2_intro", loop: 2, addPhotos: ["mirror"] },
        { label: "回 309，坐最后一排", ending: "stay" },
        { label: "去一楼大厅", to: "l1_lobby" }
      ]
    },

    l1_after_decline: {
      thread: "unknown",
      scene: "stairs",
      objective: "选择下一次循环的入口",
      messages: [
        { t: "system", text: "电话挂断了。" },
        { t: "them", text: "你会后悔的。", delay: 900 }
      ],
      choices: [
        { label: "按电梯去五楼", to: "l2_intro", loop: 2 },
        { label: "回 309，坐最后一排", ending: "stay" },
        { label: "去一楼大厅", to: "l1_lobby" }
      ]
    },

    l1_lobby: {
      thread: "linwan",
      scene: "lobby",
      objective: "决定要不要离开四教",
      addPhotos: ["classroom", "linwan"],
      messages: [
        { t: "them", text: "你终于肯下楼了。", delay: 800 },
        { t: "them", text: "记录本上有一条规则，你看见了吗？", delay: 1000 },
        { t: "them", text: "这一次，别再逃了。", delay: 1000 }
      ],
      choices: [
        { label: "把没说完的话说完", ending: "truth" },
        { label: "关掉手机，走出四教", ending: "escape" },
        { label: "坐回 309 最后一排", ending: "stay" }
      ]
    },

    /* ---------- 第 2 次循环 ---------- */
    l2_intro: {
      loop: 2,
      thread: "self",
      scene: "stairs",
      objective: "在 22:30 前把话说完",
      hint: "去 509",
      messages: [
        { t: "system", text: "第 2 次晚自习 · 22:07" },
        { t: "them", text: "你又来了。", delay: 900 },
        { t: "them", text: "这次，别按第二次五楼。", delay: 1000 },
        { t: "them", text: "去 509。她在等你。", delay: 1100 }
      ],
      choices: [
        { label: "去 509", to: "l2_509" },
        { label: "关掉手机", ending: "escape" },
        { label: "坐最后一排", ending: "stay" }
      ]
    },

    l2_509: {
      thread: "linwan",
      scene: "mirror",
      objective: "把没说完的话说完",
      hint: "509 的门开着",
      messages: [
        { t: "system", text: "509 的门开着。" },
        { t: "them", text: "你来了。", delay: 800 },
        { t: "them", text: "这次，别再说对不起了。", delay: 1000 },
        { t: "image", photo: "photo509", caption: "509 的门牌", delay: 1200 }
      ],
      choices: [
        { label: "对不起，那天我没去。", ending: "truth" },
        { label: "林晚，明天中午老地方见。", ending: "truth" },
        { label: "沉默", ending: "lost" }
      ]
    }
  },

  endings: {
    truth: {
      label: "结局 1 / 4",
      title: "把话说完",
      art: "rain",
      text:
        "你说完那句话的时候，走廊尽头的灯忽然全亮了。\n\n" +
        "509 的门慢慢合上。门牌上的数字褪成了空白。\n\n" +
        "你从保安室侧门走出去。雨落在脸上，手机重新有了信号。\n\n" +
        "林晚没有再出现。\n\n" +
        "但你知道，这一次，她听见了。"
    },
    escape: {
      label: "结局 2 / 4",
      title: "关掉手机",
      art: "rain",
      text:
        "你按灭屏幕，把手机塞进口袋。\n\n" +
        "世界一下子安静了。\n\n" +
        "你走出四教，雨下得很大。身后的灯一盏一盏熄灭，像有人在替你关掉一栋不属于你的楼。\n\n" +
        "第二天，你路过四教。\n\n" +
        "它只有四层。你告诉自己，昨晚什么都没有发生。"
    },
    stay: {
      label: "结局 3 / 4",
      title: "最后一排",
      art: "classroom",
      text:
        "你走回 309，坐进最后一排靠窗的位置。\n\n" +
        "灯闪了一下。座位表上，你的名字旁边多了一行红字：\n\n" +
        "「已占。」\n\n" +
        "第二天，又有一个学生走进四教。\n\n" +
        "他看见你坐在角落里，想问你怎么出去。\n\n" +
        "你抬起头，用很轻的声音说：\n\n" +
        "「你也在等谁吗？」"
    },
    lost: {
      label: "结局 4 / 4",
      title: "留在循环",
      art: "corridor",
      text:
        "你没有说话。\n\n" +
        "灯灭了。再亮起来时，走廊回到了 22:07。\n\n" +
        "你低头看手机。相册里多了一张照片：你坐在 509 的门口，低着头，看不清脸。\n\n" +
        "照片下面自动生成了一行字：\n\n" +
        "「第 3 次晚自习。」"
    }
  }
};
