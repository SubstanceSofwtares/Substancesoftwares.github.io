const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");

if (motion.matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("motion-entered");
      observer.unobserve(target);
    }
  }, { threshold: .12 });

  document.querySelectorAll("[data-enter]").forEach((item) => observer.observe(item));
}

const card = document.querySelector(".sediments-card");
if (card && motion.matches && window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches) {
  card.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--light-x", `${event.clientX - rect.left}px`);
    card.style.setProperty("--light-y", `${event.clientY - rect.top}px`);
  });
  card.addEventListener("pointerleave", () => {
    card.style.removeProperty("--light-x");
    card.style.removeProperty("--light-y");
  });
}
