const fs = require("fs");
const path = require("path");

const dir = __dirname;
const read = (name) => fs.readFileSync(path.join(dir, name), "utf8");
const css = read("styles.css");
const storyCss = read("story-ui.css");
const art = read("art.js");
const story = read("story.js").replace(/src:\s*"(assets\/photo-0[1-8]-[a-z0-9-]+\.jpg)"/g, (_match, asset) => {
  const image = fs.readFileSync(path.join(dir, asset));
  return 'src: "data:image/jpeg;base64,' + image.toString("base64") + '"';
});
const game = read("game.js");
const audioPath = path.join(dir, "assets/music-box-in-the-dark.mp3");
let audioData = "";
if (fs.existsSync(audioPath)) {
  audioData = "data:audio/mpeg;base64," + fs.readFileSync(audioPath).toString("base64");
}

let html = read("index.html");
html = html.replace('src="assets/music-box-in-the-dark.mp3"', 'src="' + audioData + '"');
html = html.replace('<link rel="stylesheet" href="styles.css" />', "<style>\n" + css + "\n</style>");
html = html.replace('<link rel="stylesheet" href="story-ui.css" />', "<style>\n" + storyCss + "\n</style>");
html = html.replace('<script src="art.js"></script>', "<script>\n" + art + "\n</script>");
html = html.replace('<script src="story.js"></script>', "<script>\n" + story + "\n</script>");
html = html.replace('<script src="game.js"></script>', "<script>\n" + game + "\n</script>");

const out = path.join(dir, "campus-infinite.html");
fs.writeFileSync(out, html, "utf8");
console.log("built " + out);
console.log("size " + (fs.statSync(out).size / 1024).toFixed(1) + " KB");
