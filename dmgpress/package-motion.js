import { easeBetween } from "./press-scene.js?v=20261214-packaging";

const phases = ["Application", "Installer layout", "Signing", "Notarization"];
const stills = [.08, .51, .77, 1];
const duration = 4800;
const chapterTimes = [0, 1150, 2940, 4070, duration];
const chapterFrames = [0, .18, .66, .87, 1];

function filmProgress(elapsed) {
  const end = chapterTimes.findIndex(time => time >= elapsed);
  if (end === 0) return 0;
  const start = end - 1;
  const position = (elapsed - chapterTimes[start]) / (chapterTimes[end] - chapterTimes[start]);
  return chapterFrames[start] + position * (chapterFrames[end] - chapterFrames[start]);
}
export function phaseAt(progress) {
  return progress < .18 ? 0 : progress < .66 ? 1 : progress < .87 ? 2 : 3;
}

export function paintPackage(stage, progress, staticPose = false) {
  const phase = phaseAt(progress);
  const p = staticPose ? stills[phase] : progress;
  const draw = easeBetween(p, .13, .43);
  const intake = easeBetween(p, .09, .31);
  const windowIn = easeBetween(p, .15, .31);
  const assemble = easeBetween(p, .29, .55);
  const close = easeBetween(p, .56, .73);
  const outputIn = easeBetween(p, .62, .76);
  const scan = easeBetween(p, .75, .86);
  const stamp = easeBetween(p, .875, .95);
  const settle = easeBetween(p, .93, 1);
  const impact = stamp - settle;
  const identity = easeBetween(p, .68, .74) - easeBetween(p, .845, .89);

  const values = {
    "--outline": 1 - draw,
    "--dieline-opacity": .15 + (draw - close) * .28,
    "--source-x": `-${66 - intake * 51}%`,
    "--source-scale": 1 - intake * .5,
    "--source-opacity": 1 - easeBetween(p, .15, .32),
    "--window-opacity": windowIn * (1 - close),
    "--window-x": "0%",
    "--window-rx": `${(1 - assemble) * 29 - close * 21}deg`,
    "--window-ry": `${(1 - assemble) * -19 + close * 23}deg`,
    "--window-scale": .87 + assemble * .13 - close * .6,
    "--window-width": .76 + easeBetween(p, .34, .49) * .24,
    "--background-reveal": easeBetween(p, .44, .57),
    "--target-x": `${(1 - assemble) * 24}%`,
    "--sheet-y": `${(1 - assemble) * 18}%`,
    "--sheet-z": `${(1 - assemble) * -34}px`,
    "--trim-y": `${(1 - assemble) * -19}%`,
    "--trim-z": `${1 + (1 - assemble) * 24}px`,
    "--contents-y": `${(1 - assemble) * -12}%`,
    "--contents-z": `${2 + (1 - assemble) * 58}px`,
    "--contents-opacity": easeBetween(p, .23, .42),
    "--app-x": `${(1 - assemble) * -35}%`,
    "--output-opacity": outputIn,
    "--output-x": `-${identity * 42}%`,
    "--intake-details": 1 - easeBetween(p, .14, .23),
    "--layout-details": easeBetween(p, .28, .4) - easeBetween(p, .59, .66),
    "--identity-details": identity,
    "--output-y": `${(1 - outputIn) * 25 + impact * 5}%`,
    "--output-scale": .55 + outputIn * .45 - impact * .035,
    "--scan-x": `${scan * 100}%`,
    "--scan-opacity": staticPose && phase === 2 ? .6 : Math.sin(scan * Math.PI) * .95,
    "--seal-y": `${(1 - stamp) * -95}%`,
    "--seal-turn": `${-8 - (1 - stamp) * 32}deg`,
    "--seal-size": 1 + (1 - stamp) * .64,
    "--seal-alpha": stamp
  };
  if (staticPose && phase === 2) values["--scan-x"] = "51%";
  for (const [property, value] of Object.entries(values)) stage.style.setProperty(property, value);
  return phase;
}

function holdScroll(remaining) {
  const root = document.documentElement;
  const listeners = new AbortController();
  const { signal } = listeners;
  let touchY;

  function release() {
    root.classList.remove("is-packaging-held");
    listeners.abort();
    clearTimeout(deadline);
  }

  root.classList.add("is-packaging-held");
  // Release even if animation frames are delayed.
  const deadline = setTimeout(release, remaining + 200);
  document.addEventListener("wheel", event => {
    if (event.ctrlKey || event.deltaY < 0) release();
    else if (event.deltaY > 0) event.preventDefault();
  }, { signal, passive: false });
  document.addEventListener("touchstart", event => {
    touchY = event.touches[0]?.clientY;
  }, { signal, passive: true });
  document.addEventListener("touchmove", event => {
    const nextY = event.touches[0]?.clientY;
    if (event.touches.length !== 1 || (touchY !== undefined && nextY > touchY + 2)) {
      release();
      return;
    }
    touchY = nextY;
    if (event.cancelable) event.preventDefault();
  }, { signal, passive: false });
  document.addEventListener("keydown", event => {
    if (["Escape", "Tab", "ArrowUp", "PageUp", "Home"].includes(event.key) || (event.shiftKey && event.code === "Space")) {
      release();
    }
  }, { signal, capture: true });
  window.addEventListener("hashchange", release, { signal });
  return release;
}

export function setupPackaging() {
  const section = document.querySelector("[data-press]");
  if (!section) return;
  const stage = section.querySelector(".package-stage");
  const phaseLabel = stage.querySelector(".package-phase");
  const volume = stage.querySelector(".package-titlebar span:last-child");
  const steps = [...section.querySelectorAll(".press-steps li")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let elapsed = 0;
  let frame = 0;
  let lastTime;
  let active = -1;
  const intentListeners = new AbortController();
  const intentOptions = { signal: intentListeners.signal, passive: true };
  let lastScrollY = window.scrollY;
  let downAt = -Infinity;
  let touchY;
  let releaseHold;

  function onScroll() {
    const y = window.scrollY;
    if (y === lastScrollY) return;
    const descending = y > lastScrollY;
    lastScrollY = y;
    if (!descending || performance.now() - downAt > 650 || reduced.matches || document.hidden) return;
    const rect = stage.getBoundingClientRect();
    const viewport = window.innerHeight;
    const visibleHeight = Math.min(rect.bottom, viewport) - Math.max(0, rect.top);
    if (rect.height > viewport || visibleHeight < rect.height * .85 || elapsed >= duration) return;
    intentListeners.abort();
    const viewportInset = Math.min(12, (viewport - rect.height) / 2);
    const minCenter = rect.height / 2 + viewportInset;
    // Leave room above the film for the section title when the viewport allows it.
    const targetCenter = Math.min(viewport - minCenter, Math.max(minCenter, viewport * .59));
    const adjustment = rect.top + rect.height / 2 - targetCenter;
    if (adjustment) window.scrollBy({top: adjustment, behavior: "instant"});
    releaseHold = holdScroll(duration - elapsed);
  }

  window.addEventListener("scroll", onScroll, intentOptions);
  document.addEventListener("wheel", event => {
    if (!event.ctrlKey && event.deltaY > 0) downAt = performance.now();
  }, intentOptions);
  document.addEventListener("touchstart", event => {
    touchY = event.touches[0]?.clientY;
  }, intentOptions);
  document.addEventListener("touchmove", event => {
    const nextY = event.touches[0]?.clientY;
    if (event.touches.length === 1 && nextY < touchY) downAt = performance.now();
    touchY = nextY;
  }, intentOptions);
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || (event.target instanceof Element && event.target.closest("a, button, input, select, textarea, [contenteditable]"))) return;
    if (["ArrowDown", "PageDown", "End"].includes(event.key) || (event.code === "Space" && !event.shiftKey)) {
      downAt = performance.now();
    }
  }, intentOptions);

  function render(progress) {
    const phase = paintPackage(stage, progress);
    const volumeName = progress < .43 ? "Untitled" : "test";
    if (volume.textContent !== volumeName) volume.textContent = volumeName;
    if (phase === active) return;
    if (active >= 0) steps[active].classList.remove("on");
    steps[phase].classList.add("on");
    phaseLabel.textContent = phases[phase];
    active = phase;
  }

  function tick(now) {
    if (lastTime !== undefined) elapsed = Math.min(duration, elapsed + (now - lastTime));
    lastTime = now;
    section.classList.add("is-animated");
    render(filmProgress(elapsed));
    frame = elapsed < duration ? requestAnimationFrame(tick) : 0;
    if (elapsed === duration) {
      releaseHold?.();
      intentListeners.abort();
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    }
  }

  function sync() {
    if (visible && !document.hidden && !reduced.matches) {
      if (!frame) frame = requestAnimationFrame(tick);
      return;
    }
    releaseHold?.();
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = undefined;
    if (reduced.matches && active >= 0) {
      stage.removeAttribute("style");
      section.classList.remove("is-animated");
      steps[active].classList.remove("on");
      phaseLabel.textContent = phases[1];
      volume.textContent = "test";
      active = -1;
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .55;
    sync();
  }, { threshold: .55 });
  observer.observe(stage);
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
}
