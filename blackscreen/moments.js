(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const film = one('.film');
  const play = one('#play-film');
  const frames = all('.steps button');
  const air = one('.air');
  let timer, elapsed = 0, started, seen = false;

  function choose(buttons, selected) {
    for (const button of buttons) button.setAttribute('aria-pressed', button === selected);
  }
  function frame(index) {
    film.dataset.frame = index;
    choose(frames, frames[index]);
    air.textContent = index === 2 ? '0:00' : '0:30';
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    film.classList.remove('playing');
    play.textContent = '↻';
    play.setAttribute('aria-label','Replay preview');
  }
  function tick() {
    elapsed = performance.now() - started;
    const index = elapsed < 2800 ? 0 : elapsed < 8800 ? 1 : 2;
    if (Number(film.dataset.frame) !== index) frame(index);
    if (index === 1) {
      const remaining = Math.ceil((8800-elapsed)/200);
      air.textContent = '0:' + String(remaining).padStart(2,'0');
    }
    if (index === 2) stop();
  }
  function run(resume = false) {
    seen = true;
    started = performance.now() - (resume ? elapsed : 0);
    film.classList.add('playing');
    play.textContent = 'II';
    play.setAttribute('aria-label','Pause preview');
    timer = setInterval(tick, 50);
    tick();
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    play.textContent = '▶';
    play.setAttribute('aria-label','Continue preview');
    film.classList.remove('playing');
  }
  play.onclick = () => timer ? pause() : run(play.textContent === '▶');
  frames.forEach((button,index) => button.onclick = () => {
    seen = true;
    stop();
    frame(index);
  });
  const modes = all('button[data-scene]');
  modes.forEach(button => button.onclick = () => {
    stop();
    choose(modes,button);
    film.dataset.scene = button.dataset.scene;
    if (motion.matches) frame(1);
    else run();
  });
  motion.addEventListener('change', () => {stop();frame(1);});
  document.addEventListener('visibilitychange', () => {if (timer && document.hidden) pause();});
  one('#breaks details').ontoggle = event => {
    if (event.target.open && timer) pause();
    if (!event.target.open && one('.settings.resting')) one('#take').click();
  };

  const work = one('.office-life');
  const locations = all('button[data-place]');
  function renderApps() {
    const picked = all('#pick input:checked');
    for (const selection of all('.selection')) {
      const blocked = !work.contains(selection) || work.dataset.place === 'office';
      selection.replaceChildren();
      for (const input of picked) {
        const icon = input.nextElementSibling.cloneNode();
        icon.alt = input.value;
        selection.append(icon);
      }
      const state = document.createElement('b');
      state.textContent = picked.length ? (blocked ? 'Blocked' : 'Available') : 'No apps selected';
      selection.append(state);
    }
  }
  one('#pick').onchange = renderApps;
  renderApps();
  locations.forEach(button => button.onclick = () => {
    const place = button.dataset.place;
    work.dataset.place = place;
    choose(locations,button);
    one('#where').textContent = {office:'10:00 · At the office',away:'10:00 · Away from work',late:'17:05 · At the office'}[place];
    renderApps();
  });
  const routine = all('.routine button');
  routine.forEach(button => button.onclick = () => {
    button.setAttribute('aria-pressed',button.getAttribute('aria-pressed') !== 'true');
    const count = all('.routine [aria-pressed=true]').length;
    one('.garden').classList.toggle('complete',count === routine.length);
    one('#routine-result b').textContent = count === routine.length ? 'Unlocked' : 'Locked · '+count+'/'+routine.length;
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === one('.computer')) {
          if (entry.intersectionRatio >= .55 && !seen && !motion.matches) run();
          if (!entry.isIntersecting && timer) pause();
        } else if (entry.intersectionRatio >= .35) {
          entry.target.classList.add('arrived');
          observer.unobserve(entry.target);
        }
      }
    }, {threshold:[0,.35,.55]});
    all('.computer,.night-view,.arrival,.routine').forEach(el => observer.observe(el));
  }
})();
