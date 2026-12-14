const tablist = document.querySelector("[data-feature-tabs]");
if (tablist) {
  const tabs = [...tablist.querySelectorAll("a")];
  const panels = tabs.map((tab) => document.getElementById(tab.hash.slice(1)));

  function select(index, focus = false) {
    tabs.forEach((tab, position) => {
      const current = position === index;
      tab.setAttribute("aria-selected", String(current));
      tab.tabIndex = current ? 0 : -1;
      panels[position].hidden = !current;
    });
    if (focus) tabs[index].focus();
  }

  function indexForHash() {
    return Math.max(0, tabs.findIndex((tab) => tab.hash === location.hash));
  }

  tablist.setAttribute("role", "tablist");
  tabs.forEach((tab, index) => {
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panels[index].id);
    panels[index].setAttribute("role", "tabpanel");
    panels[index].setAttribute("aria-labelledby", tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(index);
      history.replaceState(null, "", tab.hash);
    });
    tab.addEventListener("keydown", (event) => {
      if (event.key === " ") {
        event.preventDefault();
        tab.click();
        return;
      }
      const targets = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      };
      if (!Object.hasOwn(targets, event.key)) return;
      event.preventDefault();
      select(targets[event.key], true);
      history.replaceState(null, "", tabs[targets[event.key]].hash);
    });
  });
  const demoStart = document.querySelector("[data-start-demo]");
  demoStart?.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    select(0);
  });

  select(indexForHash());
  window.addEventListener("hashchange", () => {
    const hash = location.hash;
    if (!hash || hash === demoStart?.hash || tabs.some((tab) => tab.hash === hash)) {
      select(indexForHash());
    }
  });
}

const cleanupDemo = document.querySelector("[data-cleanup-demo]");
if (cleanupDemo) {
  const options = [...cleanupDemo.querySelectorAll('input[type="checkbox"]')];
  const estimate = cleanupDemo.querySelector("output");
  const format = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });

  function updateEstimate() {
    const total = options.reduce((sum, option) => sum + (option.checked ? Number(option.value) : 0), 0);
    const size = total < 1000 ? `${format.format(total)} MB` : `${format.format(total / 1000)} GB`;
    estimate.value = `Estimated after emptying the Trash: ${size}.`;
  }

  updateEstimate();
  cleanupDemo.hidden = false;
  cleanupDemo.addEventListener("change", updateEstimate);
  window.addEventListener("pageshow", updateEstimate);
}
