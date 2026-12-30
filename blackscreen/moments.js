(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const film = one('.film');
  const play = one('#play-film');
  const frames = all('.steps span');
  const warning = one('.warning');
  const countdown = one('.warning b');
  const room = one('.interlude');
  const shade = one('.blackout');
  const beam = one('.blackout i');
  const air = one('.air');
  const breath = one('.air b');
  const clock = one('.air span');
  const resume = one('#resume-app');
  const close = one('#leave-app');
  const closed = one('.closed');
  let timer, elapsed = 0, started;

  function choose(buttons, selected) {
    for (const button of buttons) button.setAttribute('aria-pressed', button === selected);
  }
  function frame(index) {
    film.dataset.frame = index;
    for (const step of frames) step.removeAttribute('aria-current');
    frames[index].setAttribute('aria-current', 'step');
  }
  function stop() {
    cancelAnimationFrame(timer);
    timer = null;
    film.classList.remove('playing');
    play.hidden = true;
    play.classList.remove('paused');
  }
  function resetPreview() {
    frame(0);
    elapsed = 0;
    warning.hidden = room.hidden = shade.hidden = closed.hidden = true;
    resume.disabled = close.disabled = true;
    const desk = film.dataset.scene === 'desk';
    frames[0].textContent = desk ? '20 min' : '30 min';
    one('.cue span').textContent = desk ? 'Blink and look into the distance.' : 'Take three deep breaths.';
  }
  const fraction = x => Math.max(0, Math.min(1, x));
  const ease = x => (1 - Math.cos(Math.PI * fraction(x))) / 2;

  // ScreenTurnOff.frame: the shutter covers the app, never the breathing scene.
  // Read the same curve backwards only after the visitor chooses Resume.
  const closeMs = 340, shrinkMs = 300, crtMs = closeMs + shrinkMs;
  function shutter(ms) {
    const collapse = fraction(ms / closeMs);
    const width = (1 - fraction((ms-closeMs)/shrinkMs)) ** 2.2;
    shade.hidden = false;
    shade.style.opacity = 1;
    shade.classList.toggle('beam-only', collapse >= 1);
    beam.style.opacity = 1;
    if (collapse < 1) {
      beam.style.width = '100%';
      beam.style.height = 'max(3px,' + 100*(1-collapse)**2.6 + '%)';
      beam.style.background = 'rgba(255,255,255,' + (ms > 0 ? .15+.85*collapse**2 : 0) + ')';
    } else {
      beam.style.background = 'white';
      beam.style.width = 'max(9px,' + width*100 + '%)';
      beam.style.height = 9-6*width+'px';
    }
  }
  function showBreak(ms, seconds) {
    room.hidden = false;
    room.style.setProperty('--room',ease(ms/3400));
    room.style.setProperty('--words',ease((ms-400)/1400));
    room.style.setProperty('--ring',ease(ms/1400));
    const remaining = Math.ceil(30-seconds);
    const phase = Math.floor(seconds/5)%4;
    const swell = ease(seconds%5/5);
    const expansion = [swell,1,1-swell,0][phase];
    air.style.setProperty('--breath',motion.matches ? .65 : .5+.3*expansion);
    air.style.setProperty('--left',remaining ? (1-seconds/30)*360+'deg' : '360deg');
    breath.textContent = remaining ? ['Breathe in','Hold','Breathe out','Hold'][phase] : 'Done';
    clock.textContent = '0:'+String(remaining).padStart(2,'0');
    close.disabled = ms < 1000;
    resume.disabled = remaining > 0;
  }
  function still() {
    resetPreview();
    frame(1);
    showBreak(3400,30);
  }

  // MacBreakAnnouncement: 5 s warning, switch off, then ScreenRelight.
  // Only the sample 30-second breathing exercise is time-compressed.
  const offAt = 2200 + 5000;
  const lightAt = offAt + crtMs + 800;
  const finishAt = lightAt + 9000;
  function tick() {
    elapsed = performance.now()-started;
    if (elapsed < offAt) {
      const left = offAt-elapsed;
      warning.hidden = left > 5000;
      if (!warning.hidden) {
        countdown.textContent = Math.ceil(left/1000);
        warning.style.setProperty('--dim',1-left/5000);
      }
    } else if (elapsed < lightAt) {
      warning.hidden = true;
      shutter(elapsed-offAt);
    } else {
      if (film.dataset.frame !== '1') frame(1);
      const ms = elapsed-lightAt;
      shade.hidden = ms >= 980;
      shade.style.opacity = 1-ease(ms/980);
      showBreak(ms,30*fraction(ms/9000));
      if (elapsed >= finishAt) return stop();
    }
    timer = requestAnimationFrame(tick);
  }
  function run(continuing = false) {
    cancelAnimationFrame(timer);
    if (!continuing) resetPreview();
    started = performance.now() - elapsed;
    film.classList.add('playing');
    play.hidden = false;
    play.classList.remove('paused');
    play.setAttribute('aria-label','Pause preview');
    tick();
  }
  function pause() {
    cancelAnimationFrame(timer);
    timer = null;
    play.classList.add('paused');
    play.setAttribute('aria-label','Continue preview');
    film.classList.remove('playing');
  }
  play.onclick = () => timer ? pause() : run(true);
  close.onclick = () => {
    stop();
    room.hidden = shade.hidden = true;
    closed.hidden = false;
  };
  resume.onclick = () => {
    stop();
    frame(2);
    resume.disabled = close.disabled = true;
    const began = performance.now();
    function returnToApp() {
      const ms = performance.now()-began;
      if (motion.matches || ms >= 650+crtMs) {
        room.hidden = shade.hidden = true;
        return stop();
      }
      if (ms < 650) {
        shutter(crtMs);
        beam.style.opacity = 0;
        shade.style.opacity = fraction(ms/450);
      } else {
        room.hidden = true;
        shutter(crtMs-(ms-650));
      }
      timer = requestAnimationFrame(returnToApp);
    }
    returnToApp();
  };
  const modes = all('button[data-scene]');
  modes.forEach(button => button.onclick = () => {
    if (film.dataset.scene === button.dataset.scene) return;
    stop();
    choose(modes,button);
    film.dataset.scene = button.dataset.scene;
    if (motion.matches) still();
    else run();
  });

  document.addEventListener('visibilitychange', () => {if (timer && !play.hidden && document.hidden) pause();});
  one('#breaks details').ontoggle = event => {
    if (event.target.open && timer && !play.hidden) pause();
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
          resetPreview();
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
          {opacity:0,translate:'0 22px',filter:el.matches('h2')?'blur(5px)':'none'},
          {opacity:1,translate:'0 0',filter:'none'}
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
    if (motion.matches) still();
    else resetPreview();
    for (const el of all('.computer,.night-view,.arrival,.routine,.sync-stage,.report')) {
      el.classList.remove('arrived','in-view','sync-playing','sync-waiting');
      if (!motion.matches) observer.observe(el);
    }
    if (motion.matches) return;
    all([
      '#recover > div','#rules-title','.choices','.cases','.signature','#sync > div','.lead > h2','.lead > p','.rule-nav','.film',
      '#moments > h2','#moments > p','#pick','.evening','.office-life',
      '#limits > h2','#limits > p','#limits .duo','.sharing-demo','.garden',
      '#focus','.eye-rest','.showroom','#timeline h2',
      '#timeline > p','.day-scene','.usage','.guide-title','.guide-body > details'
    ].join(',')).forEach(el => reveal.observe(el));
  }
  motion.addEventListener('change',configureMotion);
  configureMotion();
})();
