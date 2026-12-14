import { easeBetween } from "./press-scene.js?v=20261214-packaging";

const phases = ["Application", "Installer layout", "Signing", "Notarization"];
const stills = [.08, .51, .77, 1];
const duration = 4800;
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
    "--sheet-y": `${(1 - assemble) * 18}%`,
    "--sheet-z": `${(1 - assemble) * -34}px`,
    "--trim-y": `${(1 - assemble) * -19}%`,
    "--trim-z": `${1 + (1 - assemble) * 24}px`,
    "--contents-y": `${(1 - assemble) * -12}%`,
    "--contents-z": `${2 + (1 - assemble) * 58}px`,
    "--contents-opacity": easeBetween(p, .23, .42),
    "--app-x": `${(1 - assemble) * -35}%`,
    "--output-opacity": outputIn,
    "--output-x": "0%",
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

export function setupPackaging() {
  const section = document.querySelector("[data-press]");
  if (!section) return;
  const stage = section.querySelector(".package-stage");
  const phaseLabel = stage.querySelector(".package-phase");
  const steps = [...section.querySelectorAll(".press-steps li")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let elapsed = 0;
  let frame = 0;
  let lastTime;
  let active = -1;

  function render(progress) {
    const phase = paintPackage(stage, progress);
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
    render(elapsed / duration);
    frame = elapsed < duration ? requestAnimationFrame(tick) : 0;
    if (elapsed === duration) {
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
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = undefined;
    if (reduced.matches && active >= 0) {
      stage.removeAttribute("style");
      section.classList.remove("is-animated");
      steps[active].classList.remove("on");
      phaseLabel.textContent = phases[1];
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
