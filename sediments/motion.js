const safety = document.querySelector("[data-safety-controls]");
const safetyText = {
  cache: "Eligible for Trash. The app can recreate this cache. Sediments asks you to confirm.",
  folder: "Blocked. This project folder contains personal files."
};
safety.addEventListener("click", (event) => {
  const button = event.target.closest("[data-safety-item]");
  if (!button) return;
  for (const item of safety.querySelectorAll("button")) {
    item.setAttribute("aria-pressed", String(item === button));
  }
  safety.dataset.safetyOutcome = button.dataset.safetyItem;
  safety.querySelector('[role="status"]').textContent = safetyText[button.dataset.safetyItem];
});
safety.hidden = false;

const path = document.querySelector("[data-cleanup-path]");
const sections = ["titre", "exemple", "fonctionnalites"].map((id) => document.getElementById(id));
const steps = [...path.children];
let activeStep = -1;
let scheduled = 0;
function markStep() {
  scheduled = 0;
  const guide = innerHeight * .58;
  const index = sections.reduce((current, section, position) =>
    section.getBoundingClientRect().top <= guide ? position : current, 0);
  if (index === activeStep) return;
  steps[activeStep]?.removeAttribute("aria-current");
  steps[index].setAttribute("aria-current", "step");
  activeStep = index;
}
function scheduleStep() {
  if (!scheduled) scheduled = requestAnimationFrame(markStep);
}
window.addEventListener("scroll", scheduleStep, { passive: true });
window.addEventListener("resize", scheduleStep, { passive: true });
window.addEventListener("pageshow", scheduleStep);
markStep();

const demo = document.querySelector("[data-layer-demo]");
const stage = document.querySelector("[data-layer-stage]");
const canvas = stage.querySelector("canvas");
const composite = stage.querySelector(".layer-composite");
const poster = stage.querySelector("img");
const controls = demo.querySelector("[data-layer-controls]");
const slider = demo.querySelector('input[type="range"]');
const sliderLabel = slider.closest("label");
const status = demo.querySelector('[role="status"]');
const presets = [...demo.querySelectorAll("[data-layer-pose]")];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const poses = {
  0: { image: "sediments-m09-closed.webp", text: "Layers stacked." },
  100: { image: "sediments-m09-open.webp", text: "Layers separated. The base stays in place." },
};
// Cropped bounds in the same 768 px Blender frame. Travel is relative to that frame.
const layerFrame = 768;
const layerPlacements = {
  bottom: { left: 77, top: 476, width: 584, height: 264, x: 0, y: 0 },
  middle: { left: 77, top: 323, width: 584, height: 260, x: 5.65, y: -6.32 },
  top: { left: 77, top: 168, width: 583, height: 259, x: 0, y: -15.03 }
};
let viewer;
let layerImages;
let loadingViewer;
let loadingLayers;
let graphicsUnavailable = false;
let layersUnavailable = false;
let hasInteracted = false;

function describe(progress) {
  if (progress === 0) return "Stacked";
  if (progress === 100) return "Separated";
  return `${progress}% separated`;
}
function allowsMotion() {
  return !reduce.matches && !navigator.connection?.saveData;
}
function updateLayers(progress) {
  for (const [image, { x, y, width, height }] of layerImages ?? []) {
    if (!x && !y) continue;
    const dx = x * progress * layerFrame / width;
    const dy = y * progress * layerFrame / height;
    image.style.transform = `translate3d(${dx}%, ${dy}%, 0)`;
  }
}
function showPose(progress, announce = false) {
  const state = poses[progress >= 50 ? 100 : 0];
  for (const button of presets) {
    button.setAttribute("aria-pressed", String(Number(button.dataset.layerPose) === progress));
  }
  slider.value = progress;
  slider.setAttribute("aria-valuetext", describe(progress));
  if (announce) status.textContent = state.text;
  viewer?.setProgress(progress / 100);
  if (!composite.hidden) updateLayers(progress / 100);
  if (hasInteracted) {
    poster.removeAttribute("srcset");
    const src = "assets/" + state.image;
    if (poster.getAttribute("src") !== src) poster.src = src;
  }
}
function setMode(mode, keepSlider = false) {
  const sliderVisible = mode !== "still" || keepSlider;
  if (!sliderVisible && document.activeElement === slider) {
    (demo.open ? presets[0] : demo.querySelector("summary")).focus();
  }
  sliderLabel.hidden = !sliderVisible;
  canvas.hidden = mode !== "3d";
  composite.hidden = mode !== "layers";
  stage.classList.toggle("has-3d", mode === "3d");
  stage.classList.toggle("has-layers", mode === "layers");
}
function useLayerFallback() {
  if (layerImages) {
    if (composite.hidden) status.textContent = "Lightweight view. Use the slider to separate the layers.";
    setMode("layers");
    updateLayers(Number(slider.value) / 100);
    return;
  }
  if (layersUnavailable) {
    setMode("still");
    showPose(Number(slider.value) >= 50 ? 100 : 0);
    status.textContent = "Two static views are available.";
    return;
  }
  if (loadingLayers) return;
  status.textContent = "Loading lightweight layers…";
  loadingLayers = Promise.all(Object.entries(layerPlacements).map(async ([name, placement]) => {
    const { left, top, width, height } = placement;
    const image = new Image(width, height);
    image.alt = "";
    image.style.left = `${left * 100 / layerFrame}%`;
    image.style.top = `${top * 100 / layerFrame}%`;
    image.style.width = `${width * 100 / layerFrame}%`;
    image.src = `assets/sediments-m09-layer-${name}.webp`;
    await image.decode();
    return [image, placement];
  })).then((images) => {
    layerImages = images;
    composite.replaceChildren(...images.map(([image]) => image));
  }).catch(() => {
    layersUnavailable = true;
  }).finally(() => {
    loadingLayers = undefined;
    syncViewer();
  });
}
function useFallback() {
  graphicsUnavailable = true;
  setMode("still", demo.open && allowsMotion() && !sliderLabel.hidden);
  viewer?.dispose();
  viewer = undefined;
  showPose(Number(slider.value));
  syncViewer();
}
function syncViewer() {
  if (!demo.open || !allowsMotion()) {
    setMode("still");
    viewer?.pause();
    if (demo.open) {
      showPose(Number(slider.value) >= 50 ? 100 : 0);
      status.textContent = "Choose either static view.";
    }
    return;
  }
  if (graphicsUnavailable) {
    useLayerFallback();
    return;
  }
  if (viewer) {
    setMode("3d");
    status.textContent = "Use the slider to separate the layers.";
    viewer.resume();
    return;
  }
  if (loadingViewer) return;
  status.textContent = "Loading interactive layers…";
  loadingViewer = import("./m09-viewer.js?v=5")
    .then(({ createLayerViewer }) => createLayerViewer(canvas, stage, useFallback))
    .then((ready) => {
      viewer = ready;
      viewer.setProgress(Number(slider.value) / 100);
      syncViewer();
    })
    .catch(useFallback)
    .finally(() => { loadingViewer = undefined; });
}
controls.hidden = false;
demo.querySelector(".layer-static-link").hidden = true;
demo.addEventListener("toggle", syncViewer);
reduce.addEventListener("change", syncViewer);
for (const button of presets) {
  button.addEventListener("click", () => {
    hasInteracted = true;
    showPose(Number(button.dataset.layerPose), true);
  });
}
slider.addEventListener("input", () => {
  hasInteracted = true;
  showPose(Number(slider.value));
});
window.addEventListener("pagehide", (event) => {
  if (event.persisted) {
    viewer?.pause();
    return;
  }
  viewer?.dispose();
});
window.addEventListener("pageshow", syncViewer);
