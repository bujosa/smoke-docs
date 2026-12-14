// file:// blocks external JavaScript modules in many browsers. Embed the compiled
// assets (including client extern modules like the WASM runner) so local reading
// needs neither a server nor a CDN.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const read = name => readFileSync(new URL("../dist/web/" + name, import.meta.url), "utf8");
const html = read("index.html");
let js = read("app.js");
const css = read("styles.css");

// Inline dynamic `import("./extern/...")` calls so `leer.html` runs 100% offline via file://
js = js.replace(
  /import\(["'](\.\/extern\/[^"']+)["']\)/g,
  (_match, relPath) => {
    const abs = new URL("../dist/web/" + relPath.replace(/^\.\//, ""), import.meta.url);
    if (!existsSync(abs)) return _match;
    const rawSrc = readFileSync(abs, "utf8");
    const exportsList = [...rawSrc.matchAll(/\bexport\s+(?:async\s+)?(?:function|const|let)\s+(\w+)/g)].map(m => m[1]);
    const body = rawSrc.replace(/\bexport\s+(?=(?:async\s+)?function\b|const\b|let\b)/g, "");
    return `Promise.resolve((() => {\n${body}\nreturn { ${exportsList.join(", ")} };\n})())`;
  }
);

const script = '<script type="module" src="./app.js"></script>';
const style = '<link rel="stylesheet" href="./styles.css" />';
if (!html.includes(script) || !html.includes(style) || /<\/script/i.test(js) || /<\/style/i.test(css)) {
  throw Error("Unexpected web bundle, check the inline assets before packaging.");
}
const offline = html
  .replace(style, () => "<style>\n" + css + "\n</style>")
  .replace(script, () => '<script type="module">\n' + js + "\n</script>");
writeFileSync(new URL("../leer.html", import.meta.url), offline);
