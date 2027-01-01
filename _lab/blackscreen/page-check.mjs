import { readFileSync, accessSync } from "node:fs";
import assert from "node:assert/strict";
const page = new URL("../../blackscreen/", import.meta.url);
const html = readFileSync(new URL("index.html", page), "utf8");
const css = ["style.css", "scenes.css", "presentation.css", "moments.css", "story.css"].map(file => readFileSync(new URL(file, page), "utf8")).join("\n");
for (const [, path] of (html + css).matchAll(/(?:src="|href="|url\()([^")]+)/g)) {
  if (path.startsWith("#")) assert(html.includes('id="' + path.slice(1) + '"'));
  else if (!path.startsWith("https://")) accessSync(new URL(path, page));
}
assert.match(css, /@media\s*\(prefers-reduced-motion:\s*no-preference\)[^{]*\{[^@]*html\s*\{\s*scroll-behavior:\s*smooth/);
assert.equal(html.match(/<details/g).length, 13);
assert(!/pricing|subscription|student|[€$]|premium|plan\b/i.test(html));
assert(readFileSync(new URL("../index.html", page), "utf8").includes('href="./blackscreen/index.html?v=sage16"'));
assert(html.includes('href="crt/intro.css?v=sage16"') && html.indexOf('id="hero"') >= 0 && html.indexOf('id="hero"') < html.indexOf('id="sync"'));
assert(!html.includes("See the timeline on Mac"));
assert.match(html, /id="hour"[^>]+value="870"/);
assert.match(html, /id="rewind" href="#recover"/);
assert(html.includes("Take your time.") && !html.includes("Read before you scroll"));
assert(html.indexOf('id="examples"') < html.indexOf('id="sync"'));
assert(html.includes("iOS") && html.includes("macOS"));
const tour = ["timeline","recover","examples","sync","breaks","focus","moments","limits","goals"];
let previous = -1;
for (const id of tour) {
  const section = html.indexOf('id="' + id + '"');
  assert(section > previous && html.includes('href="#' + id + '"'), id);
  previous = section;
}
assert(html.includes('aria-valuenow="25"'));
assert(html.includes('aria-valuemin="1" aria-valuemax="120"'));
assert(!html.includes('type="range" id="limit"'));
for (const name of ["rive.js", "rive.wasm", "focus.riv", "LICENSE"]) {
  accessSync(new URL("rive/" + name, page));
}
assert.equal(readFileSync(new URL("rive/focus.riv",page)).subarray(0,4).toString(),"RIVE");
assert(!/replay|sync-demo|↻/i.test(html));
assert(html.includes('id="play-film" aria-label="Pause preview" hidden'));
assert(!html.includes('Ready when you are'));
assert(html.includes('id="resume-app" disabled'));
assert(html.includes('id="leave-app"'));
for (const type of ['rules','focus','goals','day']) {
  assert.equal(html.split('data-tile="' + type + '"').length - 1, 2, type);
}
for (const surface of ['ios','mac','lock']) {
  assert(html.includes('<button data-surface="' + surface + '"'));
}
assert(html.includes('10.1371/journal.pone.0272460'));
assert(html.includes('10.1016/j.clae.2022.101744'));
assert(html.includes('w:be0e3489-ae5a-464f-a3be-052a9b10b2c9'));
assert(html.includes('w:af575097-2083-45fd-bba9-bbeb25748e6f'));
