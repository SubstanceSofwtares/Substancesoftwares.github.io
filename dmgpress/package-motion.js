import { easeBetween } from "./press-scene.js?v=20261214-packaging";

const phases = ["Application", "Installer layout", "Signing", "Notarization"];
const stills = [.08, .51, .77, 1];
const duration = 4800;
const playbackLabels = {
  play: "Play packaging",
  pause: "Pause packaging",
  replay: "Replay packaging",
  next: "Next stage"
};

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

export function setupPackaging(addScene) {
  const section = document.querySelector("[data-press]");
  if (!section) return;
  const stage = section.querySelector(".package-stage");
  const controls = section.querySelector(".package-controls");
  const slider = controls.querySelector("input");
  const play = controls.querySelector("button");
  const percent = controls.querySelector(".package-percent");
  const phaseLabel = stage.querySelector(".package-phase");
  const steps = [...section.querySelectorAll(".press-steps li")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 901px)");
  let progress;
  let active = -1;
  let manual = false;
  let playing = false;
  let started = false;
  let frame = 0;
  let lastTime;
  let resizeFrame = 0;

  function render(next) {
    if (next === progress) return;
    const value = Math.round(next * 100);
    const reachedEndpoint = (Math.round(progress * 100) === 100) !== (value === 100);
    progress = next;
    section.classList.toggle("show-scroll-cue", !manual && next < .12);
    const phase = paintPackage(stage, next, reduced.matches);
    if (Number(slider.value) !== value) slider.value = value;
    const valueText = `${phases[phase]}, ${value}%`;
    if (slider.getAttribute("aria-valuetext") !== valueText) {
      slider.setAttribute("aria-valuetext", valueText);
      percent.textContent = `${value}%`;
    }
    controls.style.setProperty("--package-progress", next);
    if (reachedEndpoint && !playing) syncPlayback();
    if (phase === active) return;
    if (active >= 0) steps[active].classList.remove("on");
    steps[phase].classList.add("on");
    phaseLabel.textContent = phases[phase];
    active = phase;
  }

  function syncPlayback() {
    const mode = reduced.matches ? "next" : playing ? "pause" : Number(slider.value) === 100 ? "replay" : "play";
    if (play.dataset.mode === mode) return;
    play.dataset.mode = mode;
    play.setAttribute("aria-label", playbackLabels[mode]);
    play.title = playbackLabels[mode];
  }

  function pause() {
    cancelAnimationFrame(frame);
    playing = false;
    lastTime = undefined;
    syncPlayback();
  }

  function tick(now) {
    if (lastTime !== undefined) render(Math.min(1, progress + (now - lastTime) / duration));
    lastTime = now;
    if (progress === 1) {
      pause();
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function scroll() {
    if (manual || !section.classList.contains("is-live")) return;
    const rect = section.getBoundingClientRect();
    render(Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height - innerHeight))));
  }

  function fit() {
    const canPin = wide.matches && !reduced.matches;
    section.classList.toggle("is-live", canPin);
    if (canPin && section.querySelector(".press-pin").offsetHeight > innerHeight) section.classList.remove("is-live");
    if (manual) return;
    if (section.classList.contains("is-live")) scroll();
    else render(.51);
  }

  controls.hidden = false;
  section.classList.add("has-package-controls");
  addScene(section, scroll);
  fit();
  slider.addEventListener("input", () => {
    manual = true;
    section.classList.remove("show-scroll-cue");
    started = true;
    pause();
    render(slider.valueAsNumber / 100);
  });
  play.addEventListener("click", () => {
    if (playing) {
      pause();
      return;
    }
    manual = true;
    section.classList.remove("show-scroll-cue");
    if (reduced.matches) {
      render(stills[(active + 1) % stills.length]);
      return;
    }
    if (!started || Number(slider.value) === 100) render(0);
    started = true;
    playing = true;
    syncPlayback();
    frame = requestAnimationFrame(tick);
  });
  function updatePreference() {
    pause();
    const previous = progress;
    progress = undefined;
    fit();
    if (manual) render(previous);
    syncPlayback();
  }
  reduced.addEventListener("change", updatePreference);
  syncPlayback();
  addEventListener("resize", () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(fit);
  }, { passive: true });
  const visibility = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && playing) pause();
  });
  visibility.observe(stage);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && playing) pause();
  });
}
