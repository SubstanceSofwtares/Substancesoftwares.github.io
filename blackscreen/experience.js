(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  // Replay only after the entire icon has scrolled above the viewport.
  const art = document.querySelector(".crt .art");
  const screen = art?.querySelector(".screen");
  const replayButton = document.querySelector('#replay');
  function replay() {
    if (reduced.matches) return;
    for (const layer of art.getAnimations({subtree:true})) {
      layer.currentTime = 0;
      layer.play();
    }
  }
  function updateReplay() {
    replayButton.hidden = reduced.matches || !art?.getAnimations;
  }
  replayButton.addEventListener('click', replay);
  reduced.addEventListener('change', updateReplay);
  updateReplay();

  if (screen && art.getAnimations && "IntersectionObserver" in window) {
    const resetAfter = 4000;
    let leftAt = null;
    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          leftAt = entry.boundingClientRect.bottom <= 0 ? entry.time : null;
          continue;
        }
        if (leftAt !== null && entry.time - leftAt >= resetAfter && !reduced.matches) {
          replay();
        }
        leftAt = null;
      }
    });
    visibility.observe(screen);
  }

  const examples = document.querySelector("#examples");
  const ring = examples.querySelector(".orb");
  const phase = examples.querySelector(".breathing strong");
  const timer = ring.querySelector("span");
  const button = ring.querySelector("button");
  const phases = ["Breathe in", "Hold", "Breathe out", "Hold"];
  const initial = button.getAttribute("aria-label");
  let interval;

  function reset(completed = false) {
    clearInterval(interval);
    interval = undefined;
    delete ring.dataset.step;
    ring.style.removeProperty("--turn");
    phase.textContent = completed ? "Well done" : phases[0];
    timer.textContent = completed ? "0:00" : "0:20";
    button.setAttribute("aria-label", completed ? "Try again" : initial);
  }

  button.hidden = false;
  button.addEventListener("click", () => {
    if (interval !== undefined) return reset();
    const start = performance.now();
    button.setAttribute("aria-label","Stop the pause");
    function tick() {
      const elapsed = Math.floor((performance.now() - start) / 1000);
      if (elapsed >= 20) return reset(true);
      const step = Math.floor(elapsed / 5);
      if (ring.dataset.step !== String(step)) {
        ring.dataset.step = step;

        phase.textContent = phases[step];
      }
      if (!reduced.matches) ring.style.setProperty("--turn", elapsed * 18 + "deg");
      timer.textContent = "0:" + String(20 - elapsed).padStart(2, "0");
    }
    interval = setInterval(tick, 250);
    tick();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && interval !== undefined) reset();
  });
  const active = new Set();
  function reveal(scene) {
    if (reduced.matches || !Element.prototype.animate) return;
    const items = scene.querySelectorAll("article > div, .settings > div, .gallery .rule, .day-scene");
    [...items].filter(item => item.offsetWidth).forEach((item, index) => {
      const effect = item.animate([
        { opacity: .3, transform: "translateY(14px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 480, delay: index * 75, fill: "backwards", easing: "cubic-bezier(.22,1,.36,1)" });
      active.add(effect);
      effect.oncancel = effect.onfinish = () => active.delete(effect);
    });
  }
  reduced.addEventListener("change", () => active.forEach(effect => effect.cancel()));
  examples.addEventListener("change", event => {
    if (event.target.name !== "moment") return;
    reset();
    reveal(examples);
  });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveal(entry.target);
        observer.unobserve(entry.target);
      }
    });
    document.querySelectorAll("#examples, #breaks, .gallery").forEach(scene => observer.observe(scene));
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && interval !== undefined) reset();
    }).observe(ring);
  }
})();
