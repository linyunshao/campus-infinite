# assets/

把找好的照片放进这里，然后在 `story.js` 里把对应 `photos.*.art` 改成文件名。

例：

```js
photos: {
  corridor: {
    art: "assets/photo-01-307door.jpg",
    title: "307 的门",
    caption: "照片里，走廊尽头多了一扇门。门牌：307。"
  }
}
```

照片规格、清单、搜索关键词见上一级目录的 `照片需求清单.md`。

壁纸也放这里：

```js
meta: { wallpaper: "assets/wallpaper.jpg" }
```

> 建议文件名用英文/数字，避免空格和特殊符号；单张 < 2MB。

