(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  // Replay only after the entire icon has scrolled above the viewport.
  const art = document.querySelector(".crt .art");
  const screen = art?.querySelector(".screen");
  function replay() {
    if (reduced.matches) return;
    for (const layer of art.getAnimations({subtree:true})) {
      layer.currentTime = 0;
      layer.play();
    }
  }

  if (screen && art.getAnimations && "IntersectionObserver" in window) {
    const resetAfter = 4000;
    let leftAt = null;
    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          leftAt = entry.boundingClientRect.bottom <= 0 ? entry.time : null;
          continue;
        }
        if (entry.intersectionRatio < .4) continue;
        if (leftAt !== null && entry.time - leftAt >= resetAfter && !reduced.matches) {
          replay();
        }
        leftAt = null;
      }
    }, {threshold:[0,.4]});
    visibility.observe(screen);
  }

  const examples = document.querySelector("#protection");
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
    button.setAttribute("aria-label", initial);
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
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && interval !== undefined) reset();
    }).observe(ring);
  }
})();

// A deep link into the guide should also reveal a previously closed answer.
(() => {
  function revealAnswer(hash) {
    const target = document.getElementById(hash.slice(1));
    for (let node = target; node; node = node.parentElement) {
      if (node.tagName === 'DETAILS') node.open = true;
    }
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || !link.hash) return;
    revealAnswer(link.hash);
    // Chromium can keep scrolling to the first anchor after a rapid second click.
    requestAnimationFrame(() => {
      if (location.hash === link.hash) {
        document.getElementById(link.hash.slice(1))?.scrollIntoView();
      }
    });
  });
  window.addEventListener('hashchange', () => revealAnswer(location.hash));
  revealAnswer(location.hash);
})();
