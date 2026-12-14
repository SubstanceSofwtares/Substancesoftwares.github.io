import { easeBetween } from "./press-scene.js?v=20261214-packaging";
import { setupPackaging } from "./package-motion.js?v=20261214-player-build-paths";

// DMG Press page motion (Motion & Asset Contract M1–M5). Progressive enhancement:
// the page is complete without this file; every effect is skipped under reduced motion.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
const root = document.documentElement;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Scroll-driven scenes share one rAF and only run while visible.
const scenes = new Map();
let frame = 0;
const visible = new Set();
const visibility = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) isIntersecting ? visible.add(target) : visible.delete(target);
  requestTick();
}, { rootMargin: "120px 0px" });
function requestTick() { if (!frame) frame = requestAnimationFrame(tick); }
function tick() { frame = 0; for (const [el, update] of scenes) if (visible.has(el)) update(); }
function addScene(el, update) {
  scenes.set(el, update);
  visibility.observe(el);
  return () => {
    scenes.delete(el);
    visible.delete(el);
    visibility.unobserve(el);
  };
}

function setupStage() { // M2
  const win = document.querySelector("[data-stage]");
  if (!win) return () => {};
  const glow = document.querySelector(".showcase-glow");
  const update = () => {
    const r = win.getBoundingClientRect();
    const t = easeBetween(clamp((innerHeight - r.top) / (innerHeight * .8), 0, 1), 0, 1);
    win.style.setProperty("--rx", `${7 * (1 - t)}deg`);
    win.style.setProperty("--sc", String(.98 + .02 * t));
    glow?.style.setProperty("--glow", String(.55 + .35 * t));
  };
  const spot = (e) => {
    if (!finePointer.matches) return;
    const r = win.getBoundingClientRect();
    win.style.setProperty("--mx", `${e.clientX - r.left}px`);
    win.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  win.addEventListener("pointermove", spot, { passive: true });
  const removeScene = addScene(win, update);
  update();
  return () => {
    removeScene();
    win.removeEventListener("pointermove", spot);
    ["--rx", "--sc", "--mx", "--my"].forEach((p) => win.style.removeProperty(p)); glow?.style.removeProperty("--glow");
  };
}

function setupDepth() { // M3
  const hero = document.querySelector("[data-depth]");
  if (!hero) return () => {};
  const layers = [...hero.querySelectorAll("[data-d]")];
  let x = 0, y = 0, pending = 0;
  const paint = () => { pending = 0; layers.forEach((l) => { l.style.transform = `translate(${x * l.dataset.d}px, ${y * l.dataset.d}px)`; }); };
  const move = (e) => {
    if (!finePointer.matches || e.pointerType === "touch") return;
    const r = hero.getBoundingClientRect();
    x = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1);
    y = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1);
    if (!pending) pending = requestAnimationFrame(paint);
  };
  const leave = () => { x = y = 0; if (!pending) pending = requestAnimationFrame(paint); };
  hero.addEventListener("pointermove", move, { passive: true });
  hero.addEventListener("pointerleave", leave);
  return () => {
    hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave);
    cancelAnimationFrame(pending); pending = 0; layers.forEach((l) => { l.style.transform = ""; });
  };
}

function setupChapters() { // M5
  const chapters = [...document.querySelectorAll("[data-chapter]")];
  root.classList.add("motion");
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }, { threshold: .2 });
  chapters.forEach((c) => io.observe(c));
  return () => { io.disconnect(); root.classList.remove("motion"); chapters.forEach((c) => c.classList.add("in")); };
}

function setupTabPill() { // M4 (sliding pill behind the selected feature tab)
  const tabs = document.querySelector("[data-feature-tabs]");
  if (!tabs) return () => {};
  const pill = document.createElement("span");
  pill.className = "tab-pill";
  pill.setAttribute("aria-hidden", "true");
  tabs.prepend(pill);
  tabs.classList.add("has-pill");
  const place = () => {
    const tab = tabs.querySelector('[aria-selected="true"]');
    if (!tab) return;
    Object.assign(pill.style, { left: `${tab.offsetLeft}px`, top: `${tab.offsetTop}px`, width: `${tab.offsetWidth}px`, height: `${tab.offsetHeight}px` });
  };
  const mo = new MutationObserver(place);
  mo.observe(tabs, { attributes: true, subtree: true, attributeFilter: ["aria-selected"] });
  const ro = new ResizeObserver(place);
  ro.observe(tabs);
  place();
  return () => { mo.disconnect(); ro.disconnect(); pill.remove(); tabs.classList.remove("has-pill"); };
}

let teardown = [];
function start() {
  if (reduced.matches) return;
  teardown = [setupChapters(), setupStage(), setupDepth(), setupTabPill()];
}
function stop() { teardown.forEach((fn) => fn()); teardown = []; }

addEventListener("scroll", requestTick, { passive: true });
let resizeTimer = 0;
let lastSize = `${innerWidth}x${innerHeight}`;
addEventListener("resize", () => {
  requestTick();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const size = `${innerWidth}x${innerHeight}`;
    if (size === lastSize) return;
    lastSize = size;
    stop();
    start();
    requestTick();
  }, 250);
}, { passive: true });
reduced.addEventListener("change", () => { stop(); start(); requestTick(); });
setupPackaging(addScene);
start();
