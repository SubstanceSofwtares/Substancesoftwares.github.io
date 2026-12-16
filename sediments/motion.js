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

const film = document.querySelector("[data-sediments-film]");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let filmInView = false;

function syncFilm() {
  if (reducedMotion.matches || navigator.connection?.saveData) {
    if (film.hasAttribute("src")) {
      film.removeAttribute("src");
      film.load();
    }
    return;
  }
  if (!filmInView || document.hidden) {
    film.pause();
    return;
  }
  if (film.ended) return;
  if (!film.hasAttribute("src")) film.src = film.dataset.src;
  film.play().catch(() => {
    // Autoplay may be disabled by the browser. The poster is available.
  });
}
const filmObserver = new IntersectionObserver(([entry]) => {
  filmInView = entry.intersectionRatio >= .55;
  syncFilm();
}, { threshold: .55 });
filmObserver.observe(film);
reducedMotion.addEventListener("change", syncFilm);
document.addEventListener("visibilitychange", syncFilm);
window.addEventListener("pagehide", () => film.pause());
window.addEventListener("pageshow", syncFilm);
