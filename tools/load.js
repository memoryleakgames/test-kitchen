// Loads the engine in Node, in the same order as index.html.
var fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
var html = fs.readFileSync(path.join(root, "index.html"), "utf8");
(html.match(/<script src="js\/(engine|content|rules)\/[^"]+/g) || []).forEach(function (s) { require(path.join(root, s.slice(13))); });
module.exports = globalThis.TK;
