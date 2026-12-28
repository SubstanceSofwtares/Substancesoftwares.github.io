import { readFileSync, accessSync } from "node:fs";
import assert from "node:assert/strict";

for (const file of ["index.html", "mobile.html", "style.css"]) {
  const source = readFileSync(new URL(file, import.meta.url), "utf8");
  assert(!/[ \t]+$/m.test(source));
  for (const [, path] of source.matchAll(/(?:src="|href="|url\()([^")]+)/g)) {
    if (path.startsWith("#")) assert(source.includes('id="' + path.slice(1) + '"'));
    else if (!path.startsWith("?")) accessSync(new URL(path, import.meta.url));
  }
}
