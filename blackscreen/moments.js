(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const film = one('.film');
  const play = one('#play-film');
  const frames = all('.steps span');
  const air = one('.air');
  let timer, elapsed = 0, started;

  function choose(buttons, selected) {
    for (const button of buttons) button.setAttribute('aria-pressed', button === selected);
  }
  function frame(index) {
    film.dataset.frame = index;
    for (const step of frames) step.removeAttribute('aria-current');
    frames[index].setAttribute('aria-current', 'step');
    air.textContent = index === 2 ? '0:00' : '0:30';
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    film.classList.remove('playing');
    play.hidden = true;
    play.classList.remove('paused');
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
    clearInterval(timer);
    started = performance.now() - (resume ? elapsed : 0);
    film.classList.add('playing');
    play.hidden = false;
    play.classList.remove('paused');
    play.setAttribute('aria-label','Pause preview');
    timer = setInterval(tick, 50);
    tick();
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    play.classList.add('paused');
    play.setAttribute('aria-label','Continue preview');
    film.classList.remove('playing');
  }
  play.onclick = () => timer ? pause() : run(true);
  const modes = all('button[data-scene]');
  modes.forEach(button => button.onclick = () => {
    if (film.dataset.scene === button.dataset.scene) return;
    stop();
    choose(modes,button);
    film.dataset.scene = button.dataset.scene;
    if (motion.matches) frame(1);
    else run();
  });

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

  // Re-arm only on full exit. Crossing the entry threshold a second time
  // while a scene remains on screen must not restart it.
  if (!('IntersectionObserver' in window)) return;
  const computer = one('.computer');
  const sync = one('.sync-stage');
  const report = one('.report');
  const active = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const el = entry.target;
      if (!entry.isIntersecting) {
        active.delete(el);
        el.classList.remove('arrived','sync-playing','in-view');
        if (el === sync) el.classList.add('sync-waiting');
        if (el === computer) {
          stop();
          frame(0);
        }
        continue;
      }
      const threshold = el === computer ? .55 : el === sync ? .45 : .35;
      const visibleHeight = Math.min(entry.boundingClientRect.height,entry.rootBounds?.height ?? innerHeight);
      if (active.has(el) || entry.intersectionRect.height < visibleHeight * threshold) continue;
      active.add(el);
      if (el === computer) {
        if (!timer && !play.classList.contains('paused')) run();
      } else if (el === sync) {
        el.classList.remove('sync-waiting');
        el.classList.add('sync-playing');
      } else {
        el.classList.add(el === report ? 'in-view' : 'arrived');
      }
    }
  }, {threshold:[0,.1,.2,.3,.35,.45,.55]});

  // Keep the page readable if scripting is delayed or unavailable. Entrance
  // effects never leave a focus target hidden or change its layout position.
  const entrances = new Map();
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const el = entry.target;
      if (!entry.isIntersecting) {
        entrances.get(el)?.cancel();
        entrances.delete(el);
      } else if (el.animate && !el.matches(':focus-within') && !entrances.has(el)) {
        const delay = el.matches('p,.rule-nav,.usage,.companion .widget') ? 95 : 0;
        const effect = el.animate([
          {opacity:0,translate:'0 22px'},
          {opacity:1,translate:'0 0'}
        ], {duration:680,delay,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
        entrances.set(el,effect);
      }
    }
  });
  document.addEventListener('focusin',event => {
    for (const [el,effect] of entrances) {
      if (el.contains(event.target)) effect.cancel();
    }
  });
  function configureMotion() {
    observer.disconnect();
    reveal.disconnect();
    active.clear();
    for (const effect of entrances.values()) effect.cancel();
    entrances.clear();
    stop();
    frame(motion.matches ? 1 : 0);
    for (const el of all('.computer,.night-view,.arrival,.routine,.sync-stage,.report')) {
      el.classList.remove('arrived','in-view','sync-playing','sync-waiting');
      if (!motion.matches) observer.observe(el);
    }
    if (motion.matches) return;
    all([
      '#sync > div','.lead > h2','.lead > p','.rule-nav','.film',
      '#moments > h2','#moments > p','#pick','.evening','.office-life',
      '#limits > h2','#limits > p','#limits .duo','.sharing-demo','.garden',
      '#focus','.companion > div','.companion .widget','#timeline h2',
      '#timeline > p','.day-scene','.usage','.guide-title','.guide-body > details'
    ].join(',')).forEach(el => reveal.observe(el));
  }
  motion.addEventListener('change',configureMotion);
  configureMotion();
})();
