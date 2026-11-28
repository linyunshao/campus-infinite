const fs = require("fs");
const path = require("path");

const dir = __dirname;
const read = (name) => fs.readFileSync(path.join(dir, name), "utf8");
const css = read("styles.css");
const art = read("art.js");
const story = read("story.js");
const game = read("game.js");

let html = read("index.html");
html = html.replace('<link rel="stylesheet" href="styles.css" />', "<style>\n" + css + "\n</style>");
html = html.replace('<script src="art.js"></script>', "<script>\n" + art + "\n</script>");
html = html.replace('<script src="story.js"></script>', "<script>\n" + story + "\n</script>");
html = html.replace('<script src="game.js"></script>', "<script>\n" + game + "\n</script>");

const out = path.join(dir, "campus-infinite.html");
fs.writeFileSync(out, html, "utf8");
console.log("built " + out);
console.log("size " + (fs.statSync(out).size / 1024).toFixed(1) + " KB");
