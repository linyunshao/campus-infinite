/* ============================================================
 * 《四教 · 无限自习室》剧情数据
 * 依据《人物与抉择定稿》整理为可运行版本
 * 只改这个文件即可替换剧情；引擎在 game.js
 * ============================================================ */

(function () {
  "use strict";

  function hasPhoto(s, id) { return s.photos.indexOf(id) !== -1; }
  function hasRule(s, id) { return s.rules.indexOf(id) !== -1; }
  function hasFlag(s, id) { return s.flags.indexOf(id) !== -1; }
  function photosReady(s) {
    return hasPhoto(s, "corridor") && hasPhoto(s, "notebook") && hasPhoto(s, "outside");
  }

  window.STORY = {
    meta: {
      title: "四教 · 无限自习室",
      tagline: "晚自习结束之后",
      date: "11 月 28 日 · 星期六",
      time: "22:07",
      battery: 12,
      wallpaper: "",
      startBeat: "r1_intro",
      lockNotifications: [
        { app: "messages", thread: "linwan", title: "旧消息", text: "明天要交的资料，你有空看一下。", time: "21:54" }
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
      r1: { type: "red", text: "22:30 后，本楼只有四层。看见 B1，没有镜照时不要按第二次。" },
      r2: { type: "red", text: "309 的灯每闪一次，就有一个座位变成「已占」。不要坐贴着你名字的座位。" },
      r3: { type: "red", text: "听见有人叫你的名字，先数三秒再回头。声音来自楼上，就往楼下走。" },
      r4: { type: "red", text: "遇见保洁阿姨，回答「我马上走」。说「我住这里」会被她记住。" },
      r5: { type: "red", text: "消防镜里的你不会和你同时眨眼。它先眨了，闭眼数到七。" },
      r6: { type: "black", text: "想离开，就坐进 309 最后一排靠窗。" }
    },

    photos: {
      corridor: { art: "photoDoor307", src: "assets/photo-01-307door.jpg", title: "走廊尽头", caption: "照片里，走廊尽头多了一扇门。门牌：307。那是地图上曾被删掉的门。", stamp: "22:07" },
      notebook: { art: "notebook", src: "assets/photo-02-notebook.jpg", title: "靠窗的约定", caption: "「结果出来那天，309，靠窗最后一排。谁先到谁占位。材料带上，没过也带上。」", stamp: "309" },
      outside: { art: "mirror", src: "assets/photo-03-door-glass.jpg", title: "门外的人", caption: "门玻璃里，林晚在整理材料，玻璃上映着一个人。", stamp: "三年前" },
      classroom: { art: "classroom", src: "assets/photo-04-309seat.jpg", title: "309 自习室", caption: "最后一排靠窗，椅脚垫着一张旧申请纸。", stamp: "22:12" },
      photo307: { art: "photo307", src: "assets/photo-05-307inside.jpg", title: "307", caption: "四教没有地下档案层，307 却出现在这里。", stamp: "22:30" },
      mirror: { art: "mirror", src: "assets/photo-06-mirror.jpg", title: "四楼消防镜", caption: "镜子里的人比我先眨了眼。", stamp: "22:18" },
      dutyphone: { art: "mirror", src: "assets/photo-07-dutyphone.jpg", title: "旧值班电话", caption: "听筒是温的。", stamp: "22:29" },
      linwan: { art: "photoLinwan", title: "雨夜·22:30", caption: "照片背面写着：如果有一天你忘了，就来 307 找我。", stamp: "旧照片" },
      rain: { art: "rain", src: "assets/photo-08-rain-gate.jpg", title: "雨里的四教", caption: "门推开一点，雨声就进来了。", stamp: "22:31" }
    },

    threads: {
      linwan: { name: "林晚", avatar: "晚", status: "状态未知 · 无送达记录", color: "#b7ffcb" },
      unknown: { name: "未知号码", avatar: "?", status: "无服务", color: "#ff5b6a" },
      self: { name: "另一个你", avatar: "你", status: "未知", color: "#ffd08a" },
      auntie: { name: "保洁阿姨", avatar: "阿", status: "一楼登记台", color: "#ffd08a" }
    },

    calls: {
      unknown1: {
        from: "未知号码",
        avatar: "?",
        note: "无服务 · 来电",
        lines: [
          { text: "你已经走过这段路了。" },
          { text: "记住：22:30 后，本楼只有四层。看见 B1，没有镜照时不要按第二次。" },
          { text: "听见有人叫你的名字，先数三秒。" },
          { text: "还有，别坐最后一排靠窗。" }
        ],
        onAccept: {
          addRules: ["r2", "r3", "r4"],
          flags: ["called"],
          next: "r1_hub",
          thought: "他的声音像一段被剪过的录音。"
        },
        onDecline: { flags: ["declined"], next: "r1_hub" }
      }
    },

    beats: {
      /* ================= 第一轮：我以为她还在等我 ================= */

      r1_intro: {
        loop: 1,
        thread: "linwan",
        scene: "corridor",
        objective: "找回落在 309 的临时校园卡",
        messages: [
          { t: "system", text: "晚上 22:07。四教的晚自习刚结束，楼里只剩零星几盏灯。" },
          { t: "system", text: "我叫许照，三年前从这所学校毕业。四教下周要改造，今晚我回来找一份以前做过的校园地图，准备交给学校留档。" },
          { t: "system", text: "资料找到了，我却把借来的临时校园卡落在 309。没有它，明天还得再跑一趟。" },
          { t: "system", text: "走廊很安静。我以前总觉得四教的灯关得太早，现在却希望它能早点关门，催我赶紧回家。" }
        ],
        choices: [{ label: "沿走廊去找 309", to: "r1_explore" }]
      },

      r1_explore: {
        thread: "linwan",
        scene: "corridor",
        objective: "四处看看，找到校园卡",
        choices: [
          { label: "查看墙上的楼层图", to: "r1_explore_map", show: function (s) { return !hasFlag(s, "explore_map"); } },
          { label: "看看公告栏上的旧通知", to: "r1_explore_notice", show: function (s) { return !hasFlag(s, "explore_notice"); } },
          { label: "走进 309 寻找校园卡", to: "r1_explore_room", show: function (s) { return !hasFlag(s, "explore_room"); } },
          { label: "带着校园卡下楼", to: "r1_threshold", show: function (s) { return hasFlag(s, "explore_map") && hasFlag(s, "explore_notice") && hasFlag(s, "explore_room"); } }
        ]
      },

      r1_explore_map: {
        scene: "corridor", flags: ["explore_map"],
        messages: [
          { t: "system", text: "楼层图上，四教一共四层。309 在三楼，靠近西侧楼梯。" },
          { t: "system", text: "图上有一扇经常锁着的侧门。以前我画地图时把它删掉过，后来有人提醒我：门偶尔也会打开。" }
        ],
        choices: [{ label: "继续查看走廊", to: "r1_explore" }]
      },

      r1_explore_notice: {
        scene: "corridor", flags: ["explore_notice"],
        messages: [
          { t: "system", text: "公告栏贴着下周四教封闭改造的通知。角落里夹着一页旧清场登记，最后一行的时间是 22:07。" },
          { t: "system", text: "纸上的日期被水泡开了。登记人写了一句：东西收好，楼里别留人。" }
        ],
        choices: [{ label: "继续查看走廊", to: "r1_explore" }]
      },

      r1_explore_room: {
        scene: "classroom", flags: ["explore_room", "card"],
        messages: [
          { t: "system", text: "309 没锁。临时校园卡果然在讲台的失物篮里，旁边压着一张发黄的申请材料。" },
          { t: "system", text: "我以前常和同学在这里改材料。靠窗的椅子少了一块垫脚，坐下时总会晃。" },
          { t: "system", text: "我拿起卡，身后传来椅子轻轻晃动的声音。回头看，教室里只有我一个人。" }
        ],
        choices: [{ label: "拿着卡回走廊", to: "r1_explore" }]
      },

      r1_threshold: {
        scene: "corridor", objective: "查明走廊发生了什么",
        messages: [
          { t: "system", text: "我走下楼梯，数着台阶。一层、两层。推开防火门时，门外还是刚刚经过的三楼走廊。" },
          { t: "system", text: "我又试了一次。扶手上的划痕、门边翘起的通知，全都在原处。手机的信号消失了，时间停在 22:07。" },
          { t: "system", text: "我想拍下楼层图，手机却先亮起林晚的聊天框。林晚是三年前和我一起做地图、准备推免的好友，毕业后去了外地。" }
        ],
        choices: [{ label: "查看林晚的消息", to: "r1_reveal" }]
      },

      r1_reveal: {
        loop: 1,
        thread: "linwan",
        scene: "corridor",
        objective: "弄清林晚为什么说她在 307",
        hint: "先看有光的那页。",
        messages: [
          { t: "system", text: "21:54 · 现实里的最后一条消息（已送达）" },
          { t: "them", text: "明天学校要收我们以前的地图。图上有同学的名字，我想先把名字遮掉再交，可以吗？今晚不方便回的话，我就按这个版本交。", meta: "21:54 · 已送达" },
          { t: "system", text: "22:07 · 手机失去信号。走廊灯切换了一次。三条新消息没有经过信号，却已经躺在手机里。" },
          { t: "them", text: "你还在四教吗？", meta: "22:07 · 无送达记录" },
          { t: "them", text: "我在 307 等你。", meta: "22:07 · 无送达记录" },
          { t: "them", text: "先看有光的那页。你往走廊尽头看。", meta: "22:07 · 无送达记录" }
        ],
        choices: [
          { label: "先看 21:54 的现实消息", to: "r1_real" },
          { label: "试拨她的现实号码", to: "r1_callfail" },
          { label: "拿起相机，拍下走廊尽头", to: "r1_camera", show: function (s) { return !hasPhoto(s, "corridor"); } },
          { label: "去 309 拿临时校园卡", to: "r1_309" },
          { label: "去一楼大厅", to: "r1_lobby" },
          { label: "看楼层示意图", to: "r1_map" }
        ]
      },

      r1_hub: {
        thread: "linwan",
        scene: "corridor",
        objective: "弄清林晚为什么说她在 307",
        choices: [
          { label: "拿起相机，拍下走廊尽头", to: "r1_camera", show: function (s) { return !hasPhoto(s, "corridor"); } },
          { label: "翻看照片①", to: "r1_photo", show: function (s) { return hasPhoto(s, "corridor"); } },
          { label: "去 309", to: "r1_309" },
          { label: "去一楼大厅", to: "r1_lobby" },
          { label: "看公告栏", to: "r1_notice" },
          { label: "看楼层示意图", to: "r1_map" }
        ]
      },

      r1_real: {
        thread: "linwan",
        scene: "corridor",
        objective: "分清哪条是现实消息",
        messages: [
          { t: "system", text: "21:54 的消息有正常送达标记；22:07 的三条没有经过信号，也没有送达记录，小圈一直是空的。" },
          { t: "them", text: "明天学校要收我们以前的地图。图上有同学的名字，我想先把名字遮掉再交，可以吗？今晚不方便回的话，我就按这个版本交。", meta: "21:54 · 已送达" }
        ],
        choices: [{ label: "回走廊", to: "r1_hub" }]
      },

      r1_callfail: {
        thread: "linwan",
        scene: "corridor",
        objective: "试拨现实号码",
        messages: [
          { t: "system", text: "无信号。你拨不出去。" },
          { t: "system", text: "手机只显示一条旧通知：林晚曾发来一张照片，加载不出来。" }
        ],
        choices: [{ label: "回走廊", to: "r1_hub" }]
      },

      r1_map: {
        thread: "linwan",
        scene: "corridor",
        objective: "确认 307 是否存在",
        messages: [
          { t: "system", text: "楼层示意图：四教只有 1F—4F。没有地下档案层。三楼有一间长期锁着的 307。" },
          { t: "system", text: "走廊尽头只有一堵墙。但相机取景框里，好像多了一点暗色。" }
        ],
        choices: [{ label: "回走廊", to: "r1_hub" }]
      },

      r1_notice: {
        thread: "linwan",
        scene: "corridor",
        objective: "补全规则",
        addRules: ["r1", "r3", "r6"],
        messages: [
          { t: "system", text: "公告栏上贴着红笔写的避险规则；最下面有一行黑笔：想离开，就坐进 309 最后一排靠窗。" }
        ],
        choices: [{ label: "回走廊", to: "r1_hub" }]
      },

      r1_photo: {
        thread: "linwan",
        scene: "corridor",
        objective: "再看一眼照片①",
        messages: [
          { t: "image", photo: "corridor", caption: "走廊尽头 / 307" },
          { t: "system", text: "照片里的门牌是 307。门上的旧漆露出一道刮痕。" }
        ],
        choices: [{ label: "回走廊", to: "r1_hub" }]
      },

      r1_camera: {
        thread: "linwan",
        scene: "corridor",
        objective: "拍下走廊尽头",
        hint: "取景框里，走廊比平时长。",
        cameraAction: {
          addPhotos: ["corridor"],
          addRules: ["r1"],
          system: "照片里，走廊尽头多了一扇门。门牌：307。那是地图上曾被删掉的门。",
          toast: "相册已更新：走廊尽头",
          thought: "照片里多了一扇门。我记得那扇门长期锁着。",
          next: "r1_after_camera"
        }
      },

      r1_after_camera: {
        thread: "linwan",
        scene: "corridor",
        objective: "接起那通电话",
        messages: [
          { t: "system", text: "楼层示意图：四教只有四层。三楼那扇长期锁着的门出现在了照片里。" },
          { t: "system", text: "相册里多了一张照片。手机却开始震动。" }
        ],
        call: "unknown1"
      },

      r1_309: {
        thread: "linwan",
        scene: "classroom",
        objective: "拿回临时校园卡",
        messages: [
          { t: "system", text: "309 的灯还亮着一半。我摸了摸口袋，刚才拿到的临时校园卡还在。" },
          { t: "system", text: "最后一排靠窗的椅脚垫着一张旧申请纸。座位牌上写着你的名字。" }
        ],
        choices: [
          { label: "看看临时校园卡", to: "r1_card" },
          { label: "看椅脚的旧申请纸", to: "r1_note" },
          { label: "看座位牌", to: "r1_seatmap" },
          { label: "试坐靠窗座", to: "r1_seat_try", show: function (s) { return hasRule(s, "r6"); } },
          { label: "回走廊", to: "r1_hub" },
          { label: "去一楼大厅", to: "r1_lobby" }
        ]
      },

      r1_309_hub: {
        thread: "linwan",
        scene: "classroom",
        objective: "检查 309",
        choices: [
          { label: "看看临时校园卡", to: "r1_card" },
          { label: "看椅脚的旧申请纸", to: "r1_note" },
          { label: "看座位牌", to: "r1_seatmap" },
          { label: "试坐靠窗座", to: "r1_seat_try", show: function (s) { return hasRule(s, "r6"); } },
          { label: "回走廊", to: "r1_hub" },
          { label: "去一楼大厅", to: "r1_lobby" }
        ]
      },

      r1_card: {
        thread: "linwan",
        scene: "classroom",
        objective: "临时校园卡已拿到",
        flags: ["card"],
        messages: [
          { t: "system", text: "卡背面写着归还时间。今晚原本要做的事，其实已经完成了。" },
          { t: "system", text: "可你站在教室里，没有往门口走。" }
        ],
        choices: [{ label: "回 309", to: "r1_309_hub" }, { label: "去一楼大厅", to: "r1_lobby" }]
      },

      r1_note: {
        thread: "linwan",
        scene: "classroom",
        objective: "看旧申请纸",
        flags: ["read_note"],
        messages: [
          { t: "system", text: "纸上有半行评语：「你漏了一句自己真正做过的事。」是林晚的字。" },
          { t: "system", text: "纸角有被水泡过的痕。" }
        ],
        thought: "这句话我居然还记得。",
        choices: [{ label: "回 309", to: "r1_309_hub" }]
      },

      r1_seatmap: {
        thread: "linwan",
        scene: "classroom",
        objective: "看座位牌",
        addRules: ["r6"],
        messages: [
          { t: "image", photo: "classroom", caption: "309 最后一排靠窗" },
          { t: "system", text: "座位牌上，你的名字已经干了。旁边还有一块空白，像给谁留的。" },
          { t: "system", text: "黑板角落多了一行黑笔：想离开，就坐最后一排靠窗。" }
        ],
        choices: [{ label: "回 309", to: "r1_309_hub" }]
      },

      r1_seat_try: {
        thread: "linwan",
        scene: "classroom",
        objective: "试坐最后一排",
        messages: [
          { t: "system", text: "你坐下。椅子晃了一下。" },
          { t: "system", text: "对面的文件夹自己转了过来，像有人把它推到你面前。" },
          { t: "them", text: "先看有光的那页。", meta: "三年前傍晚 · 记忆回放" }
        ],
        choices: [
          { label: "认领这个位置：把这里留给我", ending: "stay" },
          { label: "起身，回 309", to: "r1_309_hub" }
        ]
      },

      r1_lobby: {
        thread: "auntie",
        scene: "lobby",
        objective: "确认四教的门还能不能开",
        messages: [
          { t: "them", text: "拿到卡就能走。外面雨大，门推开一点就行。" },
          { t: "me", text: "楼上有人等我。" },
          { t: "them", text: "那你先弄清楚她在哪儿。西边楼梯牌刚换过，楼层没多。" }
        ],
        choices: [
          { label: "按电梯 B1", to: "r2_intro" },
          { label: "回答：「我马上走。」", to: "r1_auntie_ok" },
          { label: "推门看看外面", to: "r1_door" },
          { label: "回 309", to: "r1_309" },
          { label: "回走廊", to: "r1_hub" },
          { label: "直接走出四教", ending: "escape" }
        ]
      },

      r1_lobby_hub: {
        thread: "auntie",
        scene: "lobby",
        objective: "确认出口",
        choices: [
          { label: "按电梯 B1", to: "r2_intro" },
          { label: "回答：「我马上走。」", to: "r1_auntie_ok" },
          { label: "推门看看外面", to: "r1_door" },
          { label: "回 309", to: "r1_309" },
          { label: "直接走出四教", ending: "escape" }
        ]
      },

      r1_auntie_ok: {
        thread: "auntie",
        scene: "lobby",
        objective: "查看巡楼本",
        addRules: ["r4"],
        messages: [
          { t: "them", text: "行。东西收好，楼里别留人。" },
          { t: "system", text: "巡楼本上最后一行写着：22:30 后，请勿锁门。等一个学生把话说完。" }
        ],
        choices: [{ label: "回大厅", to: "r1_lobby_hub" }]
      },

      r1_door: {
        thread: "auntie",
        scene: "lobby",
        objective: "看看门外",
        messages: [
          { t: "system", text: "门推开一点。雨声、车灯、湿地面都进来了。" },
          { t: "system", text: "门没有锁。你随时可以走。" }
        ],
        choices: [{ label: "退回大厅", to: "r1_lobby_hub" }]
      },

      r1_shutdown: {
        thread: "auntie",
        scene: "lobby",
        objective: "确认是否离开",
        messages: [
          { t: "system", text: "长按关机后，今晚就会结束。归档仍会按林晚的计划提交。" }
        ],
        choices: [
          { label: "确认关机，走进雨里", ending: "escape" },
          { label: "再想想", to: "r1_lobby_hub" }
        ]
      },

      /* ================= 第二轮：她在等的是那天的我 ================= */

      r2_intro: {
        loop: 2,
        thread: "linwan",
        scene: "corridor",
        objective: "寻找被删掉的门",
        messages: [
          { t: "system", text: "第 2 次晚自习 · 22:07" },
          { t: "system", text: "电梯门在原来的二楼打开。墙钟刚才走到了 22:30。" },
          { t: "them", text: "你终于上来了。", meta: "22:07 · 无送达记录" },
          { t: "them", text: "去 309，或者去四楼。", meta: "22:07 · 无送达记录" }
        ],
        thought: "我又回到了这里。规则、照片，都还在手机里。",
        choices: [
          { label: "去 309", to: "r2_309" },
          { label: "去四楼", to: "r2_4f" },
          { label: "去一楼大厅", to: "r2_lobby" }
        ]
      },

      r2_hub: {
        thread: "linwan",
        scene: "corridor",
        objective: "寻找被删掉的门",
        choices: [
          { label: "去 309", to: "r2_309" },
          { label: "去四楼", to: "r2_4f" },
          { label: "去一楼大厅", to: "r2_lobby" }
        ]
      },

      r2_309: {
        thread: "linwan",
        scene: "classroom",
        objective: "找 309 里的时间",
        messages: [
          { t: "system", text: "309 讲台抽屉松开了。里面有一本同学录。" },
          { t: "system", text: "折痕里写着：309，靠窗最后一排。没过也带上。" }
        ],
        choices: [
          { label: "拍下同学录", to: "r2_photo2", show: function (s) { return !hasPhoto(s, "notebook"); } },
          { label: "对照照片①与②", to: "r2_compare", show: function (s) { return hasPhoto(s, "corridor") && hasPhoto(s, "notebook"); } },
          { label: "看停电那晚的回忆", to: "r2_memory" },
          { label: "去四楼", to: "r2_4f" },
          { label: "去一楼大厅", to: "r2_lobby" },
          { label: "回走廊", to: "r2_hub" }
        ]
      },

      r2_309_hub: {
        thread: "linwan",
        scene: "classroom",
        objective: "找 309 里的时间",
        choices: [
          { label: "拍下同学录", to: "r2_photo2", show: function (s) { return !hasPhoto(s, "notebook"); } },
          { label: "对照照片①与②", to: "r2_compare", show: function (s) { return hasPhoto(s, "corridor") && hasPhoto(s, "notebook"); } },
          { label: "看停电那晚的回忆", to: "r2_memory" },
          { label: "去四楼", to: "r2_4f" },
          { label: "去一楼大厅", to: "r2_lobby" },
          { label: "回走廊", to: "r2_hub" }
        ]
      },

      r2_photo2: {
        thread: "linwan",
        scene: "classroom",
        objective: "照片②：靠窗的约定",
        addPhotos: ["notebook"],
        messages: [
          { t: "image", photo: "notebook", caption: "同学录 / 309，靠窗最后一排" },
          { t: "system", text: "照片②记着 309 的约定，林晚还在地图上补回了 307 的门。" }
        ],
        choices: [{ label: "回 309", to: "r2_309_hub" }]
      },

      r2_compare: {
        thread: "linwan",
        scene: "classroom",
        objective: "确认被删掉的门",
        flags: ["compare12"],
        messages: [
          { t: "system", text: "① 照片里的门牌是 307。旧地图上这里原本是一堵墙。" },
          { t: "system", text: "② 同学录记录的约定在 309。林晚曾把 307 的门补回地图。" }
        ],
        thought: "我删掉过这扇门，林晚又把它补了回来。",
        choices: [{ label: "回 309", to: "r2_309_hub" }]
      },

      r2_memory: {
        thread: "linwan",
        scene: "classroom",
        objective: "想起停电那晚",
        messages: [
          { t: "system", text: "大二停电，林晚用手机照着稿子：「先看有光的那页。」" },
          { t: "system", text: "那句话后来变成了她的暗号。她催你回消息时，也总在十秒后补一句：「你看得到吧。」" }
        ],
        choices: [{ label: "回 309", to: "r2_309_hub" }]
      },

      r2_4f: {
        thread: "linwan",
        scene: "mirror",
        objective: "检查镜照里的衣袖",
        messages: [
          { t: "image", photo: "mirror", caption: "四楼消防镜" },
          { t: "system", text: "实验室里压着林晚的毕业设计手册。待办最后一项字迹很轻：等不到就先回去。" },
          { t: "system", text: "四楼消防镜蒙着一层水汽。" }
        ],
        choices: [
          { label: "翻毕业设计手册", to: "r2_manual" },
          { label: "对消防镜闭眼数到七", to: "r2_mirror", show: function (s) { return !hasPhoto(s, "outside"); } },
          { label: "按 B1 前往档案层的 307", to: "r2_307", show: function (s) { return hasPhoto(s, "outside"); } },
          { label: "回二楼", to: "r2_hub" },
          { label: "去一楼大厅", to: "r2_lobby" }
        ]
      },

      r2_4f_hub: {
        thread: "linwan",
        scene: "mirror",
        objective: "检查镜照里的衣袖",
        choices: [
          { label: "翻毕业设计手册", to: "r2_manual" },
          { label: "对消防镜闭眼数到七", to: "r2_mirror", show: function (s) { return !hasPhoto(s, "outside"); } },
          { label: "按 B1 前往档案层的 307", to: "r2_307", show: function (s) { return hasPhoto(s, "outside"); } },
          { label: "回二楼", to: "r2_hub" },
          { label: "去一楼大厅", to: "r2_lobby" }
        ]
      },

      r2_manual: {
        thread: "linwan",
        scene: "mirror",
        objective: "看毕业设计手册",
        messages: [
          { t: "system", text: "手册第一页写着：给他看通过那页，等他先说自己的结果。" },
          { t: "system", text: "你翻到最后一页，发现她把「收两份材料」划掉了，改成「先问他还来不来」。" }
        ],
        choices: [{ label: "回四楼", to: "r2_4f_hub" }]
      },

      r2_mirror: {
        thread: "linwan",
        scene: "mirror",
        objective: "照片③：门外的人",
        addPhotos: ["outside"],
        addRules: ["r5"],
        messages: [
          { t: "image", photo: "outside", caption: "门外的人 / 三年前傍晚" },
          { t: "system", text: "镜照里是 309 的门玻璃。林晚在整理材料，玻璃上映着一个人。" },
          { t: "system", text: "那个人穿着林晚替你缝过袖口的外套。蓝线还在。", meta: "三年前傍晚" }
        ],
        thought: "我原来连门都没推。",
        choices: [{ label: "回四楼", to: "r2_4f_hub" }]
      },

      r2_307: {
        thread: "linwan",
        scene: "mirror",
        objective: "面对 307 里的林晚",
        messages: [
          { t: "image", photo: "photo307", caption: "307 门后的档案层" },
          { t: "system", text: "凭镜照按一次 B1，电梯停在档案层。307 门后重现了那晚的 309。" },
          { t: "them", text: "我听见你了。你在门外站了多久？", meta: "三年前傍晚 · 记忆回放" },
          { t: "them", text: "你推门进来吧。", meta: "三年前傍晚 · 记忆回放" },
          { t: "system", text: "门边还有一个你。他拿着手机，站在门外。" },
          { t: "them", text: "等她把通过那页收起来。", meta: "另一个你" }
        ],
        choices: [
          { label: "说：「对不起。」", to: "r2_apology" },
          { label: "说：「明天中午，老地方见。」", to: "r2_promise" },
          { label: "沉默，继续等", to: "r2_silence" },
          { label: "从消防门下楼", to: "r3_intro" }
        ]
      },

      r2_307_hub: {
        thread: "linwan",
        scene: "mirror",
        objective: "面对 307 里的林晚",
        choices: [
          { label: "说：「对不起。」", to: "r2_apology" },
          { label: "说：「明天中午，老地方见。」", to: "r2_promise" },
          { label: "沉默，继续等", to: "r2_silence" },
          { label: "从消防门下楼", to: "r3_intro" }
        ]
      },

      r2_apology: {
        thread: "linwan",
        scene: "mirror",
        objective: "回答她",
        messages: [
          { t: "them", text: "你为哪一件事道歉？", meta: "三年前傍晚 · 记忆回放" },
          { t: "system", text: "任务更新：她还缺一个完整的当晚经过。先回第三轮，核验照片。" }
        ],
        choices: [{ label: "回 307", to: "r2_307_hub" }]
      },

      r2_promise: {
        thread: "linwan",
        scene: "mirror",
        objective: "回答她",
        messages: [
          { t: "them", text: "你可以先把今天的事告诉我。", meta: "三年前傍晚 · 记忆回放" },
          { t: "system", text: "任务更新：她还缺一个完整的当晚经过。先回第三轮，核验照片。" }
        ],
        choices: [{ label: "回 307", to: "r2_307_hub" }]
      },

      r2_silence: {
        thread: "linwan",
        scene: "mirror",
        objective: "确认沉默",
        messages: [
          { t: "system", text: "林晚把文件夹排回原位，重复了一遍：「你来了。」" },
          { t: "system", text: "门边另一个你在等。只要不开口，这一刻就还没有结束。" }
        ],
        choices: [
          { label: "什么也不说，继续等", ending: "lost" },
          { label: "回 307", to: "r2_307_hub" }
        ]
      },

      r2_lobby: {
        thread: "auntie",
        scene: "lobby",
        objective: "第二轮的大厅",
        messages: [
          { t: "them", text: "你又来了。刚才不是问过一遍？" },
          { t: "them", text: "门一直能开。你要走，没人拦你。" }
        ],
        choices: [
          { label: "回 309", to: "r2_309" },
          { label: "去四楼", to: "r2_4f" },
          { label: "回走廊", to: "r2_hub" },
          { label: "直接走出四教", ending: "escape" }
        ]
      },

      r2_shutdown: {
        thread: "auntie",
        scene: "lobby",
        objective: "确认是否离开",
        messages: [{ t: "system", text: "长按关机，今晚就结束。现实里的归档仍会照她的计划提交。" }],
        choices: [
          { label: "确认关机，走进雨里", ending: "escape" },
          { label: "再想想", to: "r2_lobby" }
        ]
      },

      /* ================= 第三轮：她后来过得怎样 ================= */

      r3_intro: {
        loop: 3,
        thread: "linwan",
        scene: "corridor",
        objective: "核验三张照片，恢复归档聊天",
        messages: [
          { t: "system", text: "第 3 次晚自习 · 22:07" },
          { t: "system", text: "手机里多了一则尚未发送的草稿。" },
          { t: "them", text: "你还在吗？", meta: "22:07 · 无送达记录" }
        ],
        thought: "这次先把证据核完。",
        choices: [
          { label: "回 309 补拍同学录", to: "r3_notebook", show: function (s) { return !hasPhoto(s, "notebook"); } },
          { label: "补拍走廊尽头", to: "r3_camera", show: function (s) { return !hasPhoto(s, "corridor"); } },
          { label: "核验三张照片", to: "r3_verify", show: function (s) { return photosReady(s); } },
          { label: "去一楼大厅", to: "r3_lobby" },
          { label: "去 307", to: "r3_307" },
          { label: "看手机里的草稿", to: "r3_draft" }
        ]
      },

      r3_hub: {
        thread: "linwan",
        scene: "corridor",
        objective: "核验三张照片，恢复归档聊天",
        choices: [
          { label: "回 309 补拍同学录", to: "r3_notebook", show: function (s) { return !hasPhoto(s, "notebook"); } },
          { label: "补拍走廊尽头", to: "r3_camera", show: function (s) { return !hasPhoto(s, "corridor"); } },
          { label: "核验三张照片", to: "r3_verify", show: function (s) { return photosReady(s); } },
          { label: "去一楼大厅", to: "r3_lobby" },
          { label: "去 307", to: "r3_307" },
          { label: "看手机里的草稿", to: "r3_draft" }
        ]
      },

      r3_notebook: {
        thread: "linwan",
        scene: "classroom",
        objective: "补拍靠窗的约定",
        addPhotos: ["notebook"],
        messages: [
          { t: "system", text: "309 的抽屉仍留着那本同学录。折痕里写着：309，靠窗最后一排。没过也带上。" },
          { t: "image", photo: "notebook", caption: "同学录 / 309，靠窗最后一排" }
        ],
        choices: [{ label: "带着照片回走廊", to: "r3_hub" }]
      },

      r3_camera: {
        thread: "linwan",
        scene: "corridor",
        objective: "补拍走廊尽头",
        cameraAction: {
          addPhotos: ["corridor"],
          system: "照片里，走廊尽头多了一扇门。门牌：307。",
          toast: "相册已更新：走廊尽头",
          thought: "把最后一张补上。",
          next: "r3_hub"
        }
      },

      r3_draft: {
        thread: "linwan",
        scene: "corridor",
        objective: "看草稿",
        messages: [
          { t: "system", text: "草稿箱里只有一句：「其实那天我到了。」" },
          { t: "system", text: "发送键是灰的。你还缺一个能把它发出去的理由。" }
        ],
        choices: [{ label: "回走廊", to: "r3_hub" }]
      },

      r3_verify: {
        thread: "linwan",
        scene: "corridor",
        objective: "核验三张照片",
        messages: [
          { t: "system", text: "相册里三张照片：①走廊、②约定、③门外。" },
          { t: "system", text: "把它们放进回执夹，时间线开始对齐。" }
        ],
        choices: [
          { label: "核验照片①②③", to: "r3_archive", show: function (s) { return photosReady(s); } },
          { label: "回走廊", to: "r3_hub" }
        ]
      },

      r3_archive: {
        thread: "linwan",
        scene: "corridor",
        objective: "归档聊天已恢复",
        flags: ["archive"],
        addPhotos: ["rain"],
        messages: [
          { t: "them", text: "我在。", meta: "三年前傍晚" },
          { t: "me", text: "马上到。", meta: "三年前傍晚 · 已发送" },
          { t: "them", text: "我决定去了。你的材料放讲台了。", meta: "次日" },
          { t: "system", text: "聊天最下方，草稿箱里还留着：「其实那天我到了。」" }
        ],
        thought: "我原来连门都没推。可我还是发了一句「马上到」。",
        choices: [
          { label: "去 307", to: "r3_307" },
          { label: "去一楼大厅", to: "r3_lobby" },
          { label: "打开手机做决定", to: "r3_decide" }
        ]
      },

      r3_lobby: {
        thread: "auntie",
        scene: "lobby",
        objective: "核验证词",
        messages: [
          { t: "them", text: "你那天在玻璃外头站了挺久。" },
          { t: "them", text: "她问你是不是走了，我说是。她把你那份纸放好，关了灯，来还钥匙。" },
          { t: "them", text: "她说，这样就不用给她留门了。" }
        ],
        choices: [
          { label: "补拍走廊尽头", to: "r3_camera", show: function (s) { return !hasPhoto(s, "corridor"); } },
          { label: "核验三张照片", to: "r3_verify", show: function (s) { return photosReady(s); } },
          { label: "去 307", to: "r3_307" },
          { label: "打开手机做决定", to: "r3_decide", show: function (s) { return hasFlag(s, "archive"); } },
          { label: "回 309", to: "r3_seat", show: function (s) { return hasRule(s, "r6"); } },
          { label: "直接走出四教", ending: "escape" }
        ]
      },

      r3_307: {
        thread: "linwan",
        scene: "mirror",
        objective: "短暂成为门外的自己",
        messages: [
          { t: "system", text: "你点了一下 307 的门玻璃。" },
          { t: "system", text: "视角短暂切到三年前。门里，林晚把通过通知压到最下面，把你的材料挪近。" },
          { t: "system", text: "你握着门把。手机输入框里是删到一半的「我没过，我就在门口」。" },
          { t: "system", text: "你松开门把。那条「马上到」已经发出去了。" }
        ],
        choices: [
          { label: "按下旧值班电话的录音键", to: "r3_phone" },
          { label: "打开手机，做决定", to: "r3_decide", show: function (s) { return hasFlag(s, "archive"); } },
          { label: "回一楼大厅", to: "r3_lobby" },
          { label: "留在 307，等她先开口", to: "r3_e4" }
        ]
      },

      r3_307_hub: {
        thread: "linwan",
        scene: "mirror",
        objective: "在 307 做决定",
        choices: [
          { label: "按下旧值班电话的录音键", to: "r3_phone" },
          { label: "打开手机，做决定", to: "r3_decide", show: function (s) { return hasFlag(s, "archive"); } },
          { label: "回一楼大厅", to: "r3_lobby" },
          { label: "留在 307，等她先开口", to: "r3_e4" }
        ]
      },

      r3_phone: {
        thread: "linwan",
        scene: "mirror",
        objective: "回收未知来电",
        flags: ["phone_closed"],
        messages: [
          { t: "system", text: "旧电话回放了两声相同的铃声断点。" },
          { t: "system", text: "「别去地下档案层……别去找她要一个答案。先把你的那句听完。」" },
          { t: "system", text: "第一轮的未知来电，来自这里。电话身份闭合。" }
        ],
        choices: [{ label: "回 307", to: "r3_307_hub" }]
      },

      r3_decide: {
        thread: "linwan",
        scene: "mirror",
        objective: "决定要怎么结束今晚",
        messages: [
          { t: "system", text: "手机并排显示两个对话：今晚 21:54 的归档请求，和三年前的失约。" },
          { t: "system", text: "草稿里那句「其实那天我到了」还在。发送状态取决于我在楼里留下的记录。" }
        ],
        choices: [
          { label: "把事实、原因和迟到的祝贺发出去", ending: "truth", show: function (s) { return hasFlag(s, "archive") && !hasFlag(s, "name_stolen") && !hasFlag(s, "name_signed") && !hasFlag(s, "name_erased") && !hasFlag(s, "name_cut"); } },
          { label: "从大厅直接离开", ending: "escape" },
          { label: "回 309，认领那个位置", to: "r3_seat", show: function (s) { return hasRule(s, "r6"); } },
          { label: "留在 307，等她先开口", to: "r3_e4" },
          { label: "回大厅再看看证据", to: "r3_lobby" }
        ]
      },

      r3_shutdown: {
        thread: "auntie",
        scene: "lobby",
        objective: "确认是否离开",
        messages: [{ t: "system", text: "长按关机，今晚就结束。归档仍会按林晚的计划提交。" }],
        choices: [
          { label: "确认关机，走进雨里", ending: "escape" },
          { label: "再想想", to: "r3_decide" }
        ]
      },

      r3_seat: {
        thread: "linwan",
        scene: "classroom",
        objective: "认领靠窗座",
        messages: [
          { t: "system", text: "309 的靠窗座还在。座位牌上，你的名字已经干了。" },
          { t: "them", text: "先看有光的那页。", meta: "三年前傍晚 · 记忆回放" }
        ],
        choices: [
          { label: "坐下，把这个位置留给我", ending: "stay" },
          { label: "起身，回大厅", to: "r3_lobby" }
        ]
      },

      r3_e4: {
        thread: "linwan",
        scene: "mirror",
        objective: "确认是否继续等",
        messages: [
          { t: "system", text: "林晚把两份材料摆好，抬头看表。" },
          { t: "system", text: "只要还等她先开口，这一刻就还没有结束。" }
        ],
        choices: [
          { label: "确认：什么也不说，继续等", ending: "lost" },
          { label: "回 307", to: "r3_307_hub" }
        ]
      }
    },

    endings: {
      truth: {
        label: "结局 1 / 8",
        title: "把话说完",
        art: "rain",
        text:
          "我删掉了「我怕你不高兴」。三年前我一直拿这句话替自己解释。她那天本来就有一件可以高兴的事。\n\n" +
          "「地图上把名字遮掉就可以，你照原计划交。还有件事。那天我到 309 门口了。我看见你，我没过，也有点不想看你那么高兴。我发了马上到，其实下楼了。你等了那么久，该知道这句话。还有，恭喜你。那天就该说。」\n\n" +
          "发送出去后，我站了一会儿。大厅的钟跳到 22:31，广播说完了「请离楼」。\n\n" +
          "现实里的林晚晚些回了消息：「收到，地图明天交。那天我确实挺生气的。谢谢你现在告诉我。」\n\n" +
          "我读完，把手机放回口袋。她没有接着说。我也没再发「你还在吗」。"
      },
      escape: {
        label: "结局 2 / 8",
        title: "校外接驳",
        art: "rain",
        text:
          "我推门走进雨里。街对面有人抬起伞，伞沿的雨珠却停在了半空。便利店和车灯一排排熄灭，露出里世界叠在街道下面的布景，四教的侧面薄得像一张纸。\n\n" +
          "头顶响起校车到站的提示音。一艘飞碟无声降下，白光把我和旁边的共享单车一起提了起来。\n\n" +
          "广播说：「四教正门，末班接驳。许照，一位。」\n\n" +
          "阿姨站在门里挥手，袖口露出一圈刻度。「同学，临时卡上头也能还！」\n\n" +
          "手机恢复信号。林晚发来：「地图我先交了。你卡拿到了没？」我回复：「说了你可能不信，我上了一辆飞碟。」她回：「行。那你把定位发我。」\n\n" +
          "飞船广播：「刷卡成功。请坐稳。途中不停靠 307。」舷窗外，一个写着 307 的路牌掠了过去。\n\n" +
          "共享单车：您的车辆已驶出运营区。"
      },
      stay: {
        label: "结局 3 / 8",
        title: "最后一排",
        art: "classroom",
        text:
          "我坐下以后，椅子有一点晃。我把那张旧申请纸往椅脚底下再塞深一点。对面的文件夹还开着，林晚伸手把它转向我。\n\n" +
          "「先看有光的那页。」\n\n" +
          "我想告诉她我如今做的项目。桌上的手机亮起来，仍是三年前那个傍晚的两条结果通知。我又想，今天先不说也行，以后有的是时间。\n\n" +
          "灯亮到下一轮，有个学生进来问出口。他说他和朋友约好了一起走。我本来想指楼下，最后把靠窗那排的另一把椅子拖出来。\n\n" +
          "「他要是来了，你坐这儿一抬头就能看见。」\n\n" +
          "我从抽屉里拿起黑笔。手很熟，连座位牌上该给名字留多宽的空白都知道。"
      },
      lost: {
        label: "结局 4 / 8",
        title: "留在循环",
        art: "mirror",
        text:
          "林晚把两份材料摆好。我想等她先问我，当年走到哪儿了。她要是问，我就能答。她最好也先说一句，自己其实没怎么在意。\n\n" +
          "她抬手看表，灯灭了。\n\n" +
          "22:07。手机通知我又收到一张照片。标题都叫「第 3 次晚自习」。我往后滑，每一张里，她手腕抬起的高度都一样。\n\n" +
          "我在聊天框里打「我在门外」，又把这句话删掉。只要还没发，就还有机会换一句更合适的。\n\n" +
          "楼上传来半声铃。我等下一声，等她先喊我的名字。\n\n" +
          "手机亮起来。\n\n" +
          "「你还在四教吗？」"
      }
    }
  };

  // 后室扩展沿用主线的场景、照片与跨轮状态。
  var story = window.STORY;
  var beats = story.beats;
  function choice(label, to, show) { return { label: label, to: to, show: show }; }
  function flagged(flag) { return function (s) { return hasFlag(s, flag); }; }
  function notFlagged(flag) { return function (s) { return !hasFlag(s, flag); }; }
  function addChoice(ids, item) {
    ids.forEach(function (id) { beats[id].choices.unshift(item); });
  }
  function scene(thread, place, objective, lines, choices, effects) {
    var node = { thread: thread, scene: place, objective: objective, messages: lines.map(function (line) {
      return { t: "system", text: line };
    }), choices: choices };
    Object.assign(node, effects || {});
    return node;
  }
  function back(label, target) { return choice(label, target); }

  Object.assign(story.rules, {
    r7: { type: "black", text: "如果她先叫你的名字，不要回答。" },
    r8: { type: "red", text: "值守-07 不吃饭，不睡觉，不替人签名。看见蓝色电火花，先退三步。" },
    r9: { type: "red", text: "倒着的 307 不是门。数到五就回头。" },
    r10: { type: "black", text: "铃响完之前，不要说自己的名字。" }
  });
  Object.assign(story.photos, {
    twoshadow: { art: "mirror", title: "两道影子", caption: "背影穿着我的衣服，外套却是干的。", stamp: "22:07" },
    ledger: { art: "notebook", title: "名字簿", caption: "照片里的名单是一片空白。", stamp: "大厅" },
    crt: { art: "mirror", title: "监控画面", caption: "第九块屏幕里，我已经走进了门。", stamp: "22:31" },
    android: { art: "mirror", title: "反光中的工牌", caption: "保洁服上的工牌写着 V-07。", stamp: "三年前" }
  });

  story.calls.unknown1.onAccept.next = "t1_dark";
  story.calls.unknown1.onDecline.next = "t1_dark";
  beats.t1_dark = scene("linwan", "corridor", "灯灭后，声音叫了我的名字", [
    "灯从走廊尽头依次熄灭。手机亮起：聊天框里多出「别回头」，旁边的发送圈空着。",
    "黑暗里，有人轻声叫「许照」。第二声近了一点。"
  ], [choice("回答「我在这里」", "t1_answer"), choice("在心里数三秒", "t1_one"), choice("用相机闪光灯照过去", "t1_flash"), choice("转身跑", "t1_run")], { flags: ["t1_seen"] });
  beats.t1_answer = scene("self", "corridor", "有人借走了我的名字", [
    "手机黑了一瞬。再亮起时，通讯录里多了一个「许照」，头像是我的自拍。",
    "走廊尽头的人和我一样高。他说：「你答应了。」"
  ], [back("回走廊", "r1_hub")], { flags: ["name_stolen"] });
  beats.t1_one = scene("linwan", "corridor", "数三秒", ["一。声音停在原地。"], [back("数第二秒", "t1_two")]);
  beats.t1_two = scene("linwan", "corridor", "数三秒", ["二。手机屏幕映出身后没有人。"], [back("数第三秒", "t1_silent")]);
  beats.t1_silent = scene("linwan", "corridor", "数三秒", ["三。声音停了。地上有两道影子，另一道比我慢半拍。"], [back("回走廊", "r1_hub")], { flags: ["counted3"], addRules: ["r7"] });
  beats.t1_flash = scene("linwan", "corridor", "照向声音", ["闪光里空无一人。照片中却有一个穿着我衣服的人，外套是干的。"], [back("回走廊", "r1_hub")], { flags: ["saw_shadow"], addPhotos: ["twoshadow"] });
  beats.t1_run = scene("linwan", "corridor", "走廊没有尽头", ["我跑了十几步，抬头仍站在原地。手机步数显示零。"], [back("回走廊", "r1_hub")], { flags: ["corridor_loop"] });

  addChoice(["r1_lobby", "r1_lobby_hub", "r3_lobby"], choice("查看登记台下的名字簿", "t7_ledger"));
  beats.t7_ledger = scene("auntie", "lobby", "登记本只记名字", ["名字簿里反复写着「许照，未离楼」。最后一页却是「许照，已离楼，22:31」。"], [
    choice("签下「我会走」", "t7_sign"), choice("划掉自己的名字", "t7_erase"), choice("拍下名字簿", "t7_photo"), choice("问保洁阿姨", "t7_ask"), choice("回大厅", "t7_return")
  ]);
  beats.t7_sign = scene("auntie", "lobby", "名字簿", ["我写下的字慢慢变成另一种笔迹，像有人练习过我的签名。"], [back("合上名字簿", "t7_ledger")], { flags: ["name_signed"] });
  beats.t7_erase = scene("auntie", "lobby", "名字簿", ["名字划掉的一刻，手机通讯录少了一个人。我想不起少的是谁。"], [back("合上名字簿", "t7_ledger")], { flags: ["name_erased"] });
  beats.t7_photo = scene("auntie", "lobby", "名字簿", ["照片里的名字簿是空白的。抽屉深处还压着一把广播室钥匙。"], [back("回大厅", "t7_return"), back("继续查看名字簿", "t7_ledger")], { flags: ["ledger_photo", "broadcast_key"], addPhotos: ["ledger"] });
  beats.t7_ask = scene("auntie", "lobby", "名字簿", ["阿姨说：「登记本只记名字，不记人。」她停半拍，又说：「你去年也问过。哦，是上一轮。」"], [back("合上名字簿", "t7_ledger")], { flags: ["ledger_seen", "broadcast_key"] });
  beats.t7_return = scene("auntie", "lobby", "回到大厅", [], [
    choice("回第一轮大厅", "r1_lobby_hub", function (s) { return s.loop === 1; }),
    choice("回第二轮大厅", "r2_lobby", function (s) { return s.loop === 2; }),
    choice("回第三轮大厅", "r3_lobby", function (s) { return s.loop >= 3; })
  ]);

  addChoice(["r2_4f", "r2_4f_hub"], choice("走进亮着屏幕的监控室", "t2_monitor", function (s) { return hasPhoto(s, "outside"); }));
  beats.t2_monitor = scene("self", "mirror", "监控室", [
    "九块屏幕亮着，前八块都是 22:07 的走廊。第九块显示 22:31，一个与我长相一样的人已经站在 307 门里。",
    "屏幕角落：夜间值守 V-07，超期运行 1095 天。回声-00 同步率 97%。"
  ], [choice("看完录像", "t2_watch"), choice("翻维护日志", "t2_log"), choice("拔掉监控电源", "t2_off"), back("回四楼", "r2_4f_hub")], { addPhotos: ["crt"] });
  beats.t2_watch = scene("self", "mirror", "查看录像", ["每一轮我都站在同一个位置，只有第九块屏幕里的人走进了门。他抬头看向镜头。"], [back("去弱电间", "t3_weakroom"), back("回监控室", "t2_monitor")], { flags: ["monitor_seen", "broadcast_key"] });
  beats.t2_log = scene("self", "mirror", "维护日志", ["「值守-07 不得报废。等待最后一人签字。」日志后夹着广播室钥匙。"], [back("去弱电间", "t3_weakroom"), back("回监控室", "t2_monitor")], { flags: ["android_log", "broadcast_key"], addRules: ["r8"] });
  beats.t2_off = scene("self", "mirror", "关闭监控", ["黑屏映出我身后站着一个人。回头时空无一人，再转回来，屏幕上多了一个从里面拍出的手印。"], [back("回监控室", "t2_monitor")], { flags: ["monitor_off"] });

  beats.t3_weakroom = scene("auntie", "mirror", "弱电间", [
    "保洁阿姨坐在充电舱里。她先笑，过了半拍才发出声音：「同学，楼里不能留人。」",
    "胸牌写着「仿生夜间值守单元 V-07」。她说：「你去年也来过。哦，是上一轮。」",
    "「系统说要等最后一个人离开。你能不能替我签个字？」"
  ], [choice("听它说完", "t3_listen"), choice("帮它接好充电线", "t3_repair", notFlagged("android_erased")), choice("拔掉电池并格式化", "t3_erase", notFlagged("android_erased")), choice("查看并签署交接单", "t3_sign", notFlagged("signed_handover")), choice("问林晚在哪里", "t3_ask"), back("回四楼", "r2_4f_hub")]);
  beats.t3_weakroom.messages.unshift({ t: "image", photo: "dutyphone", caption: "旧值班电话" });
  beats.t3_listen = scene("auntie", "mirror", "听值守-07说完", ["它放出旧录音。林晚说：「不用留门，他可能不来了。」", "「她走时关了 309 的灯。我没有完成离楼确认，系统一直让我重新检查。」"], [back("回充电舱", "t3_weakroom")], { flags: ["android_listened", "broadcast_key", "tape"], addRules: ["r7", "r8"] });
  beats.t3_repair = scene("auntie", "mirror", "修好充电线", ["充电线被咬断了。我接好线，蓝色火花熄灭。它第一次对上我的眼睛。", "「谢谢。你三年前也说过谢谢。」"], [back("回充电舱", "t3_weakroom")], { flags: ["android_repaired", "broadcast_key"] });
  beats.t3_erase = scene("auntie", "mirror", "格式化值守-07", ["拔掉电池前，它的声音突然像一个真正的老人：「同学，记得带东西。」", "灯灭后再亮，充电舱里只剩一张工牌和一把广播室钥匙。"], [back("回充电舱", "t3_weakroom")], { flags: ["android_erased", "broadcast_key"] });
  beats.t3_sign = scene("auntie", "mirror", "交接单", ["交接单写着：本人自愿接替夜间值守，直至最后一人离楼。我签下名字，充电舱上的红灯熄了。"], [back("回充电舱", "t3_weakroom")], { flags: ["signed_handover"] });
  beats.t3_ask = scene("auntie", "mirror", "问林晚的去向", ["「门里。可门里的她，不是你的那个她。」它指向监控屏上的门缝。"], [back("回充电舱", "t3_weakroom")], { flags: ["android_log"] });
  addChoice(["r3_hub", "r3_lobby"], choice("去四楼弱电间找值守-07", "t3_weakroom", flagged("android_log")));
  beats.t3_weakroom.choices[beats.t3_weakroom.choices.length - 1] = back("离开弱电间", "t3_return");
  beats.t3_return = scene("self", "mirror", "离开弱电间", [], [
    choice("回第一轮大厅", "r1_lobby_hub", function (s) { return s.loop <= 1; }),
    choice("回第二轮四楼", "r2_4f_hub", function (s) { return s.loop === 2; }),
    choice("回第三轮走廊", "r3_hub", function (s) { return s.loop >= 3; })
  ]);
  beats.t3_offline = scene("self", "mirror", "空着的充电舱", ["值守-07 的电池已被拔掉。充电舱里只剩工牌，没人再回答。"], [back("离开弱电间", "t3_return")]);
  beats.t3_erase.choices = [back("查看空着的充电舱", "t3_offline")];
  ["t2_watch", "t2_log"].forEach(function (id) {
    beats[id].choices[0].show = notFlagged("android_erased");
    beats[id].choices.unshift(choice("查看空着的弱电间", "t3_offline", flagged("android_erased")));
  });
  ["r3_hub", "r3_lobby"].forEach(function (id) {
    var entrance = beats[id].choices.filter(function (c) { return c.to === "t3_weakroom"; })[0];
    entrance.show = function (s) { return hasFlag(s, "android_log") && !hasFlag(s, "android_erased"); };
    beats[id].choices.unshift(choice("查看空着的弱电间", "t3_offline", flagged("android_erased")));
  });

  addChoice(["r2_307", "r2_307_hub"], choice("跟着另一个我走进门缝", "t4_inside", function (s) { return hasFlag(s, "monitor_seen") || hasFlag(s, "android_log"); }));
  beats.t4_inside = scene("self", "mirror", "倒置的走廊", ["门后，灯装在地面，头顶是水磨石。教室里坐满没有脸的学生，他们同时抬头。", "一个学生问：「你也在等谁吗？」走廊尽头的 307 门牌倒着写。"], [choice("告诉他我的名字", "t4_name"), choice("不回答，走向倒写的门", "t4_reverse"), choice("查看里层监控室", "t4_monitor"), choice("走向靠窗的林晚", "t4_linwan"), choice("沿原路回去", "t4_return")], { flags: ["inside_entered"], addRules: ["r9"] });
  beats.t4_name = scene("self", "mirror", "无脸学生", ["我说出名字。他平滑的脸上慢慢长出我的五官。"], [back("退回走廊", "t4_inside")], { flags: ["name_stolen"] });
  beats.t4_monitor = scene("self", "mirror", "里层监控室", ["墙上贴满名字牌，全是许照。最下面一张写着「替补」。相机里，我的身体还站在原来的走廊。"], [back("回倒置走廊", "t4_inside")], { flags: ["inside_ledger"], addPhotos: ["ledger"] });
  beats.t4_reverse = scene("self", "mirror", "倒写的 307", ["猫眼里是 309。林晚坐在靠窗的位置。我敲三下，里面回了四下。"], [{ label: "继续敲，留在门内", ending: "fifth" }, back("后退", "t4_inside")]);
  beats.t4_linwan = scene("linwan", "mirror", "留在等待里", ["「你来了。先看有光的那页。」她微笑着说，「你手机里那个我，也会说这句话。」", "她只记得三年前的等待。现实里的林晚已经离开，正在外地生活。"], [{ label: "留下，关上门", ending: "fifth" }, back("打碎镜面，回去", "t4_return")]);
  beats.t4_return = scene("self", "mirror", "离开里世界", ["我沿倒写门牌回到入口，推开逆 307。镜面碎裂，走廊重新翻转。"], [back("回第三轮走廊", "r3_intro")], { flags: ["inside_entered"] });

  story.calls.call2229 = { from: "林晚", avatar: "晚", note: "22:29 · 信号异常", lines: [
    { text: "你到了吗？" }, { text: "你先别说话。你听。" }, { text: "听筒里传来另一个我在走廊喘气的声音。" }
  ], onAccept: { next: "t5_menu" }, onDecline: { flags: ["call_hung"], next: "r3_hub" } };
  addChoice(["r3_intro", "r3_hub", "r3_lobby"], choice("接听 22:29 的异常来电", "t5_call", notFlagged("call_seen")));
  beats.t5_call = scene("linwan", "corridor", "22:29 来电", ["手机显示林晚来电。信号格空着，声音却先从听筒里传出。"], [], { flags: ["call_seen"], call: "call2229" });
  beats.t5_menu = scene("linwan", "corridor", "通话后的回应", ["录音还在播放，声音慢了半拍。"], [choice("回答「我到了」", "t5_answer"), choice("先数三秒", "t5_count"), choice("保存通话录音", "t5_record"), back("挂断并回走廊", "r3_hub")]);
  beats.t5_answer = scene("self", "corridor", "门开了", ["电话那头笑了：「那你进来吧。」307 门里站着一个和我一样的人。"], [back("退回走廊", "r3_hub")], { flags: ["name_stolen"] });
  beats.t5_count = scene("auntie", "corridor", "数三秒", ["第三秒，声音变成值守-07：「演练未完成。」"], [back("回走廊", "r3_hub")], { flags: ["call_checked"], addRules: ["r7"] });
  beats.t5_record = scene("linwan", "corridor", "保存录音", ["录音里除了那个声音，还有我自己的呼吸。可我刚刚一直屏住了气。"], [back("回走廊", "r3_hub")], { flags: ["recorded_call"] });

  addChoice(["r3_hub", "r3_lobby"], choice("用钥匙打开广播室", "t6_broadcast", flagged("broadcast_key")));
  beats.t6_broadcast = scene("self", "mirror", "广播室", ["广播稿写着「晚自习结束，请同学们……」，后半句被划掉，改成「请离楼」。", "控制台上还有一行黑字：铃响完之前，不要说自己的名字。"], [
    choice("续播完整通知", "t6_bell"), choice("播放三年前录音", "t6_tape"), choice("剪掉广播稿上的名字", "t6_cut"), back("回大厅", "r3_lobby")
  ], { addRules: ["r10"] });
  beats.t6_bell = scene("self", "mirror", "续播清场铃", ["我对着麦克风说：「请同学们离楼。」整栋楼的灯亮了一秒，耳机里传来值守-07 的「谢谢」。"], [back("回广播室", "t6_broadcast")], { flags: ["bell_finished"] });
  beats.t6_tape = scene("self", "mirror", "三年前的录音", ["林晚说：「不用留门，他可能不来了。」随后有个很小的声音：「我马上到。」"], [back("回广播室", "t6_broadcast")], { flags: ["heard_last"] });
  beats.t6_cut = scene("self", "mirror", "剪掉名字", ["广播念到我的名字时卡住。控制台弹出删除回环记录的选项。"], [back("回广播室", "t6_broadcast")], { flags: ["name_cut", "tape_deleted"] });
  addChoice(["r3_hub", "r3_307", "r3_307_hub"], choice("放大照片③的玻璃反光", "t8_inspect", function (s) { return hasPhoto(s, "outside") && !hasFlag(s, "saw_android"); }));
  beats.t8_inspect = scene("self", "mirror", "照片里的第二个人", ["玻璃反光里，林晚身后站着穿保洁服的人。放大后，工牌上的字比脸清楚：V-07。", "再放大，那个人消失了，相册多了一张我站在监控室里的照片。"], [back("回第三轮走廊", "r3_hub")], { flags: ["saw_android", "android_log", "broadcast_key"], addPhotos: ["android", "crt"] });

  beats.r3_decide.choices = [
    { label: "回应那个使用我名字的人", ending: "borrowed", show: function (s) { return hasFlag(s, "name_stolen") || hasFlag(s, "name_signed") || hasFlag(s, "name_erased"); } },
    { label: "把事实和迟到的祝贺发给现实中的林晚", ending: "truth", show: function (s) { return hasFlag(s, "archive") && !hasFlag(s, "name_stolen") && !hasFlag(s, "name_signed") && !hasFlag(s, "name_erased") && !hasFlag(s, "name_cut"); } },
    { label: "留下，让值守-07离开", ending: "replace", show: function (s) { return !hasFlag(s, "android_erased") && (hasFlag(s, "android_repaired") || hasFlag(s, "signed_handover")); } },
    { label: "提交地图，删除回环记录", ending: "archive", show: function (s) { return hasFlag(s, "bell_finished") || hasFlag(s, "tape_deleted"); } },
    choice("回大厅，继续探索", "r3_lobby")
  ];
  beats.r3_more = scene("linwan", "mirror", "其他选择", [], []);
  addChoice(["r2_307", "r2_307_hub", "r3_307", "r3_307_hub"], { label: "留下，替值守-07值夜", ending: "replace", show: function (s) { return !hasFlag(s, "android_erased") && (hasFlag(s, "android_repaired") || hasFlag(s, "signed_handover")); } });
  Object.assign(story.endings, {
    replace: { label: "结局 5 / 8", title: "替它值夜", art: "mirror", text: "交接灯亮起。值守-07 的脸闪了一下，变成我的。\n\n「交接完成。」它用我的声音说。一个和我一样的人走进雨里，手机收到林晚的消息：「你到了吗？」他回：「到了。」\n\n我坐到监控室。下一轮的学生抬头看向镜头。我拿起红笔写下清场规则。广播说完「请离楼」。现在轮到我看门了。" },
    fifth: { label: "结局 6 / 8", title: "档案层", art: "mirror", text: "我推开倒写的 307，里面是那晚的 309。林晚问我要不要坐下。\n\n我关上门。外面有人敲三下，又敲四下。数到第五下时，镜子里多了一个穿校服的人。\n\n后来工人从墙里拆出一面旧镜子。镜子里有人坐在最后一排，手里拿着没有信号的手机。监控记录里，那间教室一直是空的。" },
    borrowed: { label: "结局 7 / 8", title: "借名", art: "corridor", text: "走廊尽头的人抬起头，穿过我。我的手机在他口袋里响。\n\n林晚发来：「你到了吗？」他回：「到了。」我张了张嘴，没有声音。我的名字从他嘴里说出来，很自然。\n\n他走进电梯。后来四教多了一个没有名字的学生，每天 22:07 站在走廊，小声数一、二、三。\n\n林晚问那个许照：「你那天是不是来了？」他回：「没有啊。」" },
    archive: { label: "结局 8 / 8", title: "归档完成", art: "rain", text: "我删除回环记录。广播终于念完：「请同学们离楼。」\n\n灯再亮时，我在四教门外。地图按时提交，名字都被遮住。林晚发来「收到，谢谢」，我回「不客气」。\n\n后来我删掉那张照片。照片里最后一排坐着一个人，脸看不清。手机显示满电，却没有信号。屏幕角落有一个很小的图标：「值守-07 正在运行。」" }
  });
  story.endings.replace.art = "photo307";
  story.endings.fifth.art = "photo307";
})();


