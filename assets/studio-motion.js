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

const productLink = document.querySelector(".sediments-link");
const page = document.documentElement;

if (productLink) {
  productLink.addEventListener("click", (event) => {
    if (!motion.matches || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    if (page.classList.contains("studio-leaving")) {
      event.preventDefault();
      return;
    }
    try {
      sessionStorage.setItem("studio-sediments-arrival", String(Date.now()));
    } catch {
      return;
    }

    event.preventDefault();
    page.classList.add("studio-leaving");
    window.setTimeout(() => window.location.assign(productLink.href), 200);
    window.setTimeout(() => page.classList.remove("studio-leaving"), 1600);
  });

  window.addEventListener("pageshow", () => page.classList.remove("studio-leaving"));
}
