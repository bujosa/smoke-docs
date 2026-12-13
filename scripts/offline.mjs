// file:// blocks external JavaScript modules in many browsers. Embed the two
// compiler outputs verbatim so local reading needs neither a server nor a CDN.
import { readFileSync, writeFileSync } from "node:fs";

const read = name => readFileSync(new URL("../dist/web/" + name, import.meta.url), "utf8");
const html = read("index.html");
const js = read("app.js");
const css = read("styles.css");
const script = '<script type="module" src="./app.js"></script>';
const style = '<link rel="stylesheet" href="./styles.css" />';
if (!html.includes(script) || !html.includes(style) || /<\/script/i.test(js) || /<\/style/i.test(css)) {
  throw Error("Unexpected web bundle, check the inline assets before packaging.");
}
const offline = html
  .replace(style, () => "<style>\n" + css + "\n</style>")
  .replace(script, () => '<script type="module">\n' + js + "\n</script>");
writeFileSync(new URL("../leer.html", import.meta.url), offline);
