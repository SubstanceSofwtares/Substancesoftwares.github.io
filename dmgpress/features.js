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
  select(indexForHash());
  window.addEventListener("hashchange", () => {
    const index = tabs.findIndex((tab) => tab.hash === location.hash);
    if (index < 0) return;
    const wasHidden = panels[index].hidden;
    select(index);
    // A native fragment jump can't position a panel that was hidden.
    if (wasHidden) panels[index].scrollIntoView();
  });
}
