(() => {
  const get = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if ("IntersectionObserver" in window && !reduced.matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove("scene-entering");
        reveal.unobserve(entry.target);
      }
    }, {rootMargin:"80px"});
    document.querySelectorAll(".lab,.lake,.extras,.settings").forEach(scene => {
      if (scene.getBoundingClientRect().top > innerHeight) scene.classList.add("scene-entering");
      reveal.observe(scene);
    });
  }
  function feedback(element) {
    if (!reduced.matches && element.animate) {
      element.animate([
        { transform: 'translateY(5px)', opacity: .5 },
        { transform: 'translateY(0)', opacity: 1 }
      ], {duration: 380, easing: 'ease-out'});
    }
  }

  // Trace the short handoff between related controls without moving either panel.
  function trace(from, to) {
    if (reduced.matches || !from.animate) return;
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const x = a.left + a.width / 2;
    const y = a.top + a.height / 2;
    const dx = b.left + b.width / 2 - x;
    const dy = b.top + b.height / 2 - y;
    for (let i = 0; i < 12; i++) {
      const mote = document.createElement('i');
      mote.className = 'trail';
      mote.setAttribute('aria-hidden', 'true');
      mote.style.left = (x + scrollX) + 'px';
      mote.style.top = (y + scrollY) + 'px';
      document.body.append(mote);
      const points = Array.from({length: 21}, (_, n) => {
        const t = n / 20;
        const arc = Math.sin(t * Math.PI);
        return {
          transform: 'translate(' + dx*t + 'px,' + (dy*t - arc*40) + 'px)',
          opacity: arc * (1 - i/16)
        };
      });
      const flight = mote.animate(points, {duration:530, delay:22*i, easing:'ease-in-out'});
      flight.onfinish = flight.oncancel = () => mote.remove();
    }
  }

  const stage = document.querySelector('.sync-stage');
  const replay = get('sync-demo');
  function playSync() {
    if (reduced.matches) return;
    stage.classList.remove('sync-playing', 'sync-waiting');
    void stage.offsetWidth; // Restart the CSS timeline even during a replay.
    stage.classList.add('sync-playing');
  }
  replay.onclick = playSync;
  function motionPreference() {
    replay.hidden = reduced.matches;
    if (reduced.matches) stage.classList.remove('sync-playing');
  }
  motionPreference();
  reduced.addEventListener('change', motionPreference);
  if ('IntersectionObserver' in window) {
    let ready = true;
    if (stage.getBoundingClientRect().top >= innerHeight) stage.classList.add('sync-waiting');
    const syncObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          ready = true;
          stage.classList.add('sync-waiting');
          stage.classList.remove('sync-playing');
        } else if (ready && entry.intersectionRatio >= 0.45) {
          ready = false;
          stage.classList.remove('sync-waiting');
          playSync();
        }
      }
    }, {threshold: [0, 0.45]});
    syncObserver.observe(stage);
  }

  function updateGroup() {
    const icons = Array.from(get('social').querySelectorAll('input:checked'), input => {
      const icon = input.nextElementSibling.cloneNode();
      icon.className = icon.src.includes('instagram') ? 'pink' : icon.src.includes('tiktok') ? 'black' : '';
      return icon;
    });
    get('selection').replaceChildren(...icons);
    get('limit').disabled = !icons.length;
    document.querySelector('[for="limit"] + output').textContent =
      icons.length ? get('limit').value + ' min' : 'Select apps';
  }
  get('social').onchange = event => {
    updateGroup();
    const icon = event.target.nextElementSibling;
    if (event.target.checked) trace(icon, get('selection'));
    else trace(get('selection'), icon);
  };
  get('limit').oninput = () => {
    document.querySelector('output[for=limit]').textContent = get('limit').value + ' min';
  };
  updateGroup();

  get('office').onclick = function () {
    const on = this.getAttribute('aria-pressed') !== 'true';
    this.setAttribute('aria-pressed', on);
    this.textContent = on ? 'Leave the office' : 'Return to the office';
    get('rule-state').textContent = on ? 'Active' : 'Away · Off';
  };
  get('bed').oninput = function () {
    const time = this.value === '24' ? '12 AM' : (Number(this.value) - 12) + ' PM';
    this.setAttribute('aria-valuetext',time);
    this.closest('.sleep').style.setProperty('--shift', (Number(this.value)-19)*5+'%');
    document.querySelector('output[for=bed]').textContent = time + ' – 7 AM';
  };
  get('bed').oninput();

  const dial = get('dial');
  const start = get('start');
  let minutes = 25;
  let focusTimer;
  function showDuration(text) {
    dial.querySelector('strong').textContent = text;
    get('remaining').textContent = text;
    get('menu-time').textContent = text.replace(' min', ':00');
    document.querySelector('.mini').style.setProperty('--arc', parseInt(text,10)*6 + 'deg');
  }
  function setDial(value) {
    minutes = Math.max(5, Math.min(60, Math.round(value / 5) * 5));
    dial.setAttribute('aria-valuenow',minutes);
    dial.style.setProperty('--angle',minutes * 6 + 'deg');
    showDuration(minutes + ' min');
  }
  function turn(event) {
    if (focusTimer) return;
    const rect = dial.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    if (Math.hypot(x,y) < rect.width * .16) return;
    const position = (Math.atan2(x,-y) / (2 * Math.PI) + 1) % 1;
    setDial(position < .04 ? 60 : position * 60);
  }
  dial.onpointerdown = event => {
    dial.setPointerCapture(event.pointerId);
    turn(event);
  };
  dial.onpointermove = event => {
    if (dial.hasPointerCapture(event.pointerId)) turn(event);
  };
  dial.onkeydown = event => {
    const keys = {ArrowLeft:minutes-5, ArrowDown:minutes-5, ArrowRight:minutes+5, ArrowUp:minutes+5, Home:5, End:60};
    if (!(event.key in keys) || focusTimer) return;
    event.preventDefault();
    setDial(keys[event.key]);
  };
  setDial(minutes);
  function stopFocus() {
    clearInterval(focusTimer);
    focusTimer = null;
    dial.removeAttribute('aria-disabled');
    start.textContent = 'Start preview';
    setDial(minutes);
  }
  start.onclick = () => {
    if (focusTimer) return stopFocus();
    const end = performance.now() + minutes * 60000;
    start.textContent = 'Stop preview';
    dial.setAttribute('aria-disabled','true');
    function tick() {
      const left = Math.ceil((end - performance.now()) / 1000);
      if (left <= 0) return stopFocus();
      showDuration(Math.floor(left / 60) + ':' + String(left % 60).padStart(2,'0'));
      dial.style.setProperty('--angle',left / 10 + 'deg');
    }
    focusTimer = setInterval(tick,1000);
    tick();
  };
  let pauseTimer;
  get('take').onclick = function () {
    const panel = this.closest('.settings');
    const title = get('break-title');
    const stop = () => {
      panel.classList.remove('resting');
      title.textContent = 'Long-session breaks';
      clearInterval(pauseTimer);
      pauseTimer = null;
      this.textContent = 'Try a 30-second break';
    };
    if (pauseTimer) {
      get('rest').value = 0;
      return stop();
    }
    const began = performance.now();
    get('rest').value = 0;
    panel.classList.add('resting');
    title.textContent = 'Take a break · 30 s';
    this.textContent = 'Resume';
    pauseTimer = setInterval(() => {
      get('rest').value = (performance.now() - began) / 1000;
      const remaining = Math.ceil(30 - get('rest').value);
      title.textContent = 'Take a break · ' + remaining + ' s';
      if (remaining <= 0) stop();
    },250);
  };
  get('goal').onclick = function () {
    const done = this.dataset.done !== 'yes';
    this.closest('.goals').classList.toggle('completed',done);
    this.dataset.done = done ? 'yes' : 'no';
    this.textContent = done ? 'Reset example' : 'Complete sample goal';
    get('minutes').textContent = done ? '4 / 4 min' : '0 / 4 min';
    get('unlock').textContent = done ? '✓ App unlocked' : 'App locked';
    if (done) trace(get('minutes'), get('unlock'));
    feedback(get('unlock'));
  };
  // Illustrative iPhone sessions, in minutes since midnight.
  const apps = [
    {name:'YouTube', color:'#bcd5be', sessions:[[405,430],[668,688],[810,830],[1110,1140]]},
    {name:'Instagram', color:'#c0b9ff', sessions:[[447,462],[600,610],[768,775],[1000,1020],[1280,1290]]},
    {name:'TikTok', color:'#ffc967', sessions:[[505,515],[713,735],[1160,1180]]}
  ];
  const events = document.querySelector('.events');
  apps.forEach(app => {
    const row = document.createElement('div');
    row.style.setProperty('--tone',app.color);
    row.innerHTML = '<img alt="" src="crt/icons/' + app.name.toLowerCase() + '.svg">' + app.name + '<b></b>';
    get('by-app').append(row);
    app.row = row;
    app.bars = app.sessions.map(([start,end]) => {
      const bar = document.createElement('i');
      bar.style.left = start/1440*100 + '%';
      bar.style.height = (4 + (end-start)/6) + 'cqw';
      bar.style.background = app.color;
      bar.style.animationDelay = start/1100 + 's';
      events.append(bar);
      return bar;
    });
  });
  const duration = m => (m >= 60 ? Math.floor(m/60) + ' h ' : '') + m%60 + ' min';
  function showUsage(value) {
    let total = 0;
    for (const app of apps) {
      let minutes = 0;
      app.sessions.forEach(([start,end],i) => {
        app.bars[i].style.opacity = start < value ? 1 : .16;
        minutes += Math.max(0, Math.min(value,end) - start);
      });
      app.row.querySelector('b').textContent = duration(minutes);
      app.row.style.setProperty('--amount',minutes/95);
      total += minutes;
    }
    get('total').textContent = duration(total);
    return duration(total);
  }
  if ('IntersectionObserver' in window) {
    const scenes = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) entry.target.classList.remove('in-view');
        else if (entry.intersectionRatio >= .35) entry.target.classList.add('in-view');
      }
    }, {threshold:[0,.35]});
    document.querySelectorAll('.work,.report,#dial,.settings').forEach(el => scenes.observe(el));
  }
  get('hour').oninput = function () {
    const value = Number(this.value);
    const daylight = Math.max(0, Math.min(1, (value-360)/120, (1200-value)/120));
    this.closest('.day-scene').style.setProperty('--darkness', 1-daylight);
    const two = n => String(n).padStart(2, '0');
    const time = two(Math.floor(value/60)) + ':' + two(value%60);
    this.setAttribute('aria-valuetext', time + ', ' + showUsage(value) + ' of screen time');
    this.parentNode.querySelector('output').textContent = time;
    this.parentNode.style.setProperty('--cursor', value / 1440 * 100 + '%');
  };
  get('hour').oninput();
  get('locked').onclick = () => {
    get('blocked').textContent = 'Blocked';
    feedback(document.querySelector('.strict > .padlock'));
    feedback(get('blocked'));
  };
  get('device').onclick = function () {
    const phone = this.closest('.widget').classList.toggle('phone');
    const name = phone ? 'iPhone' : 'MacBook';
    this.querySelector('span').textContent = name;
    this.setAttribute('aria-label','Switch device preview, currently ' + name);
    this.querySelector('rect').setAttribute('width', phone ? 10 : 18);
    this.querySelector('rect').setAttribute('x', phone ? 7 : 3);
    feedback(get('remaining'));
  };
})();
