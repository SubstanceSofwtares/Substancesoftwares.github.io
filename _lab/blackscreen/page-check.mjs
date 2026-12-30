import { readFileSync, accessSync } from "node:fs";
import assert from "node:assert/strict";
const page = new URL("../../blackscreen/", import.meta.url);
const html = readFileSync(new URL("index.html", page), "utf8");
const css = ["style.css", "scenes.css", "presentation.css"].map(file => readFileSync(new URL(file, page), "utf8")).join("\n");
for (const [, path] of (html + css).matchAll(/(?:src="|href="|url\()([^")]+)/g)) {
  if (path.startsWith("#")) assert(html.includes('id="' + path.slice(1) + '"'));
  else accessSync(new URL(path, page));
}
assert.equal(html.match(/<details/g).length, 9);
assert.equal(html.match(/<input type="radio"/g).length, 3);
assert(!/pricing|subscription|student|[€$]|premium|plan\b/i.test(html));
assert(readFileSync(new URL("../index.html", page), "utf8").includes('href="./blackscreen/index.html?v=native4"'));
assert(html.includes('href="crt/intro.css?v=native4"') && html.indexOf('id="hero"') >= 0 && html.indexOf('id="hero"') < html.indexOf('id="sync"'));
assert(html.includes("Take your time.") && !html.includes("Read before you scroll"));
assert(html.indexOf('id="sync"') < html.indexOf('id="examples"'));
assert(html.includes("iOS") && html.includes("macOS"));
const tour = ['sync','examples','timeline','breaks','focus'];
let previous = -1;
for (const id of tour) {
  const section = html.indexOf('id="' + id + '"');
  assert(section > previous && html.includes('href="#' + id + '"'), id);
  previous = section;
}
assert(html.includes('id="work" checked'));
assert(html.includes('aria-valuenow="25"'));
assert(html.includes('aria-valuemin="1" aria-valuemax="120"'));
assert(!html.includes('type="range" id="limit"'));
for (const name of ["rive.js", "rive.wasm", "focus.riv", "LICENSE"]) {
  accessSync(new URL("rive/" + name, page));
}
assert.equal(readFileSync(new URL("rive/focus.riv",page)).subarray(0,4).toString(),"RIVE");
