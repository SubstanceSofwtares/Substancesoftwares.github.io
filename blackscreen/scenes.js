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
    document.querySelectorAll(".lab,.lake,.settings").forEach(scene => {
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
    updateExample();
    if (!icons.length) get("selection").textContent = "Select apps";
  }
  get('social').onchange = event => {
    updateGroup();
    const icon = event.target.nextElementSibling;
    if (event.target.checked) trace(icon, get('selection'));
    else trace(get('selection'), icon);
  };
  // UsageQuotaPicker and UsageQuota (BlackScreen 5dffc80).
  const duration = m => [m >= 60 && Math.floor(m/60) + ' h', (m%60 || !m) && m%60 + ' min'].filter(Boolean).join(' ');
  let allowance = 60;
  function updateExample() {
    const names = [...get("social").querySelectorAll("input:checked")].map(input => input.parentElement.textContent);
    const used = Math.round(allowance * .75);
    const bar = get('allowance-bar');
    bar.replaceChildren();
    get('quota-example').textContent = names.length ? duration(allowance) + (names.length > 1 ? " shared per day" : " per day") : "Choose at least one app to set a limit.";
    const portions = names.map((name,i) => {
      const minutes = Math.floor(used/names.length) + (i < used%names.length ? 1 : 0);
      const segment = document.createElement('i');
      segment.style.width = minutes/allowance*100+'%';
      bar.append(segment);
      return name + ' ' + duration(minutes);
    });
    get('used-time').textContent = names.length ? 'Example · ' + portions.join(' + ') + ' · ' + duration(allowance-used) + ' left' : '';
  }
  function setAllowance(next) {
    const before = allowance;
    allowance = Math.max(5, Math.min(720, next));
    const label = get('limit');
    label.textContent = duration(allowance);
    updateExample();
    if (!reduced.matches && before !== allowance) {
      label.getAnimations().forEach(a => a.cancel());
      label.animate([{opacity:0,translate:'0 ' + (before < allowance ? '35%' : '-35%')},{opacity:1,translate:'0 0'}],
        {duration:500,easing:'cubic-bezier(.2,.85,.25,1.05)'});
    }
    get('less').disabled = allowance === 5;
    get('more').disabled = allowance === 720;
    for (const button of get('presets').children) button.setAttribute('aria-pressed', Number(button.value) === allowance);
  }
  for (const m of [15,30,60,90,120,180]) {
    const button = document.createElement('button');
    button.value = m;
    button.textContent = duration(m);
    button.onclick = () => setAllowance(m);
    get('presets').append(button);
  }
  get('less').onclick = () => setAllowance(allowance - (allowance <= 60 ? 5 : 15));
  get('more').onclick = () => setAllowance(allowance + (allowance < 60 ? 5 : 15));
  setAllowance(60);
  updateGroup();

  // SleepProtectionWindow and SleepBlockingStop, using the example work night.
  const clock = m => String(Math.floor(m/60)).padStart(2,'0') + ':' + String(m%60).padStart(2,'0');
  for (const m of [10,15,30,45,60,90,120]) get('bed').add(new Option(m+' min before',m,false,m===30));
  for (const m of [30,60,90,120,180,240]) get('after-bed').add(new Option(duration(m),m,false,m===60));
  // SleepNeedEstimator permits 5–11 h in 15-minute steps. This is a
  // user-selected example, never an estimate inferred from visitor data.
  let target = 510;
  get('shorter').onclick = () => {target -= 15; updateSleep();};
  get('longer').onclick = () => {target += 15; updateSleep();};
  function updateSleep() {
    const mode = get('stop-mode').value;
    get('stop-time').hidden = mode !== 'clock';
    get('after-bed').hidden = mode !== 'after';
    const wake = 7*60;
    const bedtime = (wake-target+1440)%1440;
    get('shorter').disabled = target <= 300;
    get('longer').disabled = target >= 660;
    get('sleep-time').textContent = duration(target);
    get('lead-time').textContent = get('bed').value;
    get('lights-out').textContent = clock(bedtime);
    const start = (bedtime - Number(get('bed').value)+1440)%1440;
    get('wind').textContent = clock(start);
    if (!reduced.matches && get('wind').closest('.arrived')) {
      get('wind').animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
    }
    const stop = mode === 'after' ? (bedtime + Number(get('after-bed').value))%1440 :
      mode === 'clock' ? get('stop-time').valueAsNumber/60000 : wake;
    const offset = (stop-start+1440)%1440;
    const valid = offset > 0 && offset < (wake-start+1440)%1440;
    const end = valid ? stop : wake;
    get('window').textContent = clock(start)+' → '+clock(end)+' · Blocked '+duration((end-start+1440)%1440)
      + (!valid && mode !== 'wake' ? ' (until wake-up)' : '');
  }
  get('stop-mode').onchange = () => {
    get('stop-time').value = '02:00';
    get('after-bed').value = '60';
    updateSleep();
  };
  for (const id of ['bed','stop-time','after-bed']) get(id).oninput = updateSleep;
  updateSleep();

  // FocusDurationDial: one revolution is two hours, with fine steps below 10 min.
  const dial = get('dial');
  const start = get('start');
  let minutes = 25, launchFrame, focusTimer, progress = 25/120;
  let player, model;
  function paint(value) {
    progress = value;
    dial.style.setProperty('--angle', value * 360 + 'deg');
    document.querySelector('.mini').style.setProperty('--arc', value * 360 + 'deg');
    if (model) model.number('progress').value = value;
  }
  function bindRing() {
    if (!model) return;
    model.enum('phase').value = dial.classList.contains('running') ? 'running' : 'setting';
    model.boolean('isDragging').value = dial.classList.contains('dragging');
    model.number('progress').value = progress;
  }
  // Load the app's original Rive state machine only near the Focus chapter.
  const canvas = dial.querySelector('canvas');
  new ResizeObserver(() => {
    dial.querySelector('circle').setAttribute('r',Math.max(1,dial.clientWidth/2-36));
    if (model && dial.classList.contains("loaded")) player.resizeDrawingSurfaceToCanvas();
  }).observe(dial);
  let requested = false;
  function loadRing() {
    if (requested || reduced.matches) return;
    requested = true;
    const script = document.createElement('script');
    script.src = 'rive/rive.js';
    script.onload = () => {
      rive.RuntimeLoader.setWasmUrl(new URL('rive/rive.wasm', document.baseURI).href);
      canvas.width = dial.clientWidth * devicePixelRatio;
      canvas.height = dial.clientHeight * devicePixelRatio;
      player = new rive.Rive({
        src:'rive/focus.riv', canvas, autoplay:true, autoBind:true, enableSettling:false,
        artboard:'FocusRing', stateMachine:'FocusRingSM', shouldDisableRiveListeners:true,
        onLoad() {
          model = player.viewModelInstance;
          if (!model) return;

          bindRing();
          dial.classList.add('loading-ring');
          // The bundled file plays a two-second Rive intro before the ring.
          // A slow frame or a background tab can extend the artboard intro.
          // Keep the CSS ring usable until the animated canvas is transparent.
          const context = canvas.getContext('2d');
          function revealRing() {
            if (context.getImageData(0,0,1,1).data[3] !== 0) {
              setTimeout(revealRing, 150);
              return;
            }
            dial.classList.remove('loading-ring');
            dial.classList.add('loaded');
            if (canvas.width !== Math.round(dial.clientWidth * devicePixelRatio)) {
              player.resizeDrawingSurfaceToCanvas();
            }
            updatePlayback();
          }
          setTimeout(revealRing, 2100);
          updatePlayback();
        }
      });
    };
    document.head.append(script);
  }
  function updatePlayback() {
    const rect = dial.getBoundingClientRect();
    const visible = !reduced.matches && rect.top < innerHeight + 2200 && rect.bottom > -2200;
    if (visible) loadRing();
    if (model && dial.classList.contains('loaded')) visible ? player.play() : player.pause();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(updatePlayback, {rootMargin:'2200px'}).observe(dial);
  } else loadRing();
  reduced.addEventListener('change', updatePlayback);
  function showDuration(text) {
    dial.querySelector('strong').textContent = text;
    get('remaining').textContent = text;
    get('menu-time').textContent = text.includes(':') ? text : String(minutes).padStart(2,'0') + ':00';
  }
  function setDial(value) {
    minutes = Math.max(1, Math.min(120, value));
    dial.setAttribute('aria-valuenow',minutes);
    paint(minutes/120);
    showDuration(duration(minutes));
  }
  function turn(event) {
    const rect = dial.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const raw = ((Math.atan2(x,-y) / (2*Math.PI)+1)%1)*120;
    let next = raw < 9.5 ? Math.round(raw) : Math.round(raw/5)*5;
    if (minutes >= 90 && next <= 30) next = 120;
    else if (minutes <= 30 && next >= 90) next = 1;
    setDial(next);
  }
  dial.onpointerdown = event => {
    if (dial.ariaDisabled === 'true' || event.button || !event.isPrimary) return;
    const rect = dial.getBoundingClientRect();
    const radius = Math.hypot(event.clientX-rect.x-rect.width/2,event.clientY-rect.y-rect.height/2);
    if (Math.abs(radius - (rect.width/2-36)) > 32) return;
    dial.setPointerCapture(event.pointerId);
    dial.classList.add('dragging');
    bindRing();
    turn(event);
  };
  dial.onpointermove = event => {
    if (dial.hasPointerCapture(event.pointerId) && dial.ariaDisabled !== 'true') turn(event);
  };
  dial.onlostpointercapture = () => { dial.classList.remove('dragging'); bindRing(); };
  dial.onkeydown = event => {
    const up = minutes + (minutes < 10 ? 1 : 5);
    const down = minutes - (minutes <= 10 ? 1 : 5);
    const keys = {ArrowLeft:down,ArrowDown:down,ArrowRight:up,ArrowUp:up,Home:1,End:120};
    if (!(event.key in keys) || dial.ariaDisabled === 'true') return;
    event.preventDefault();
    setDial(keys[event.key]);
  };
  setDial(minutes);
  function stopFocus() {
    clearInterval(focusTimer);
    cancelAnimationFrame(launchFrame);
    dial.removeAttribute('aria-disabled');
    dial.classList.remove('running');
    dial.classList.add('idle');
    start.textContent = 'Start preview';
    setDial(minutes);
    bindRing();
  }
  start.onclick = () => {
    if (dial.ariaDisabled === 'true') return stopFocus();
    const from = progress, began = performance.now(), launch = reduced.matches ? 200 : 1200;
    const seconds = minutes * 60;
    const end = began + launch + seconds*1000;
    start.textContent = 'Stop preview';
    dial.setAttribute('aria-disabled','true');
    dial.classList.remove('idle');
    dial.classList.add('running');
    bindRing();
    function tick() {
      const left = Math.min(seconds,Math.ceil((end - performance.now()) / 1000));
      if (left <= 0) {
        model?.trigger('sessionCompleted').trigger();
        return stopFocus();
      }
      showDuration(String(Math.floor(left/60)).padStart(2,'0') + ':' + String(left%60).padStart(2,'0'));
      paint(left/seconds);
    }
    function sweep(now) {
      const t = Math.max(0, Math.min(1,(now-began)/launch));
      const eased = t < .5 ? 4*t*t*t : 1-(-2*t+2)**3/2;
      if (!reduced.matches) paint(from+(1-from)*eased);
      if (t < 1) launchFrame = requestAnimationFrame(sweep);
      else {tick(); focusTimer = setInterval(tick,1000);}
    }
    showDuration(String(minutes).padStart(2,'0') + ':00');
    launchFrame = requestAnimationFrame(sweep);
  };

  // MindfulBreakPreferences. Preview the first pause and show the progression.
  const breaks = {threshold:15,first:30,extra:15,reset:2};
  function showSequence() {
    const times = [0,1,2].map(n => Math.min(600,breaks.first+n*breaks.extra)+' s');
    get('sequence').textContent = 'Every '+breaks.threshold+' min · '+times.join(' → ')+
      ' · Resets after '+breaks.reset+' h away';
    get('take').textContent = 'Preview a '+breaks.first+'-second break';
  }
  for (const [key,label,choices] of [
    ['threshold','Pause after (min)',[5,10,15,20,30,45]],
    ['first','First break (s)',[30,60,120]],
    ['extra','Add each time (s)',[0,15,30,60]],
    ['reset','Reset after (h)',[1,2,3,4]]
  ]) {
    const group = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = label;
    group.append(legend);
    for (const value of choices) {
      const button = document.createElement('button');
      button.textContent = value;
      button.setAttribute('aria-pressed',breaks[key] === value);
      button.onclick = () => {
        group.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
        button.setAttribute('aria-pressed','true');
        breaks[key] = value;
        showSequence();
      };
      group.append(button);
    }
    get('timing').append(group);
  }
  showSequence();
  let pauseTimer;
  const rest = document.querySelector('.rest-ring');
  get('take').onclick = function () {
    const panel = this.closest('.settings');
    const title = get('break-title');
    const stop = () => {
      panel.classList.remove('resting');
      rest.hidden = true;
      title.textContent = 'Long-session breaks';
      clearInterval(pauseTimer);
      pauseTimer = null;
      showSequence();
    };
    if (pauseTimer) return stop();
    const began = performance.now();
    panel.classList.add('resting');
    rest.hidden = false;
    title.textContent = 'Take a break';
    this.textContent = 'Close preview';
    function beat() {
      const elapsed = (performance.now()-began)/1000;
      if (elapsed >= breaks.first) return stop();
      rest.querySelector('strong').textContent = ['Breathe in','Hold','Breathe out','Hold'][Math.floor(elapsed/5)%4];
      rest.querySelector('span').textContent = Math.floor(Math.ceil(breaks.first-elapsed)/60) + ':' + String(Math.ceil(breaks.first-elapsed)%60).padStart(2,'0');
      rest.style.setProperty('--left', (1-elapsed/breaks.first)*360+'deg');
    }
    beat();
    pauseTimer = setInterval(beat,500);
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
      bar.style.width = 'max(1.7cqw,' + (end-start)/14.4 + '%)';
      events.append(bar);
      return bar;
    });
  });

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
    document.querySelectorAll('.report').forEach(el => scenes.observe(el));
  }
  // TodayUsageTimelineCanvas: the playhead stays put while inspecting sessions.
  const hour = get('hour');
  const track = hour.parentElement;
  const bubble = track.querySelector('output');
  const now = 1350;
  showUsage(now);
  hour.value = now;
  function clearSelection() {
    bubble.hidden = true;
    track.classList.remove('inspecting');
    hour.value = now;
    hour.setAttribute('aria-valuetext',clock(now));
  }
  function inspect(minute, x) {
    let description = clock(minute);
    for (const app of apps) {
      const index = app.sessions.findIndex(([a,b],i) => {
        if (x == null) return minute >= a && minute < b;
        const rect = app.bars[i].getBoundingClientRect();
        return x >= rect.left && x <= rect.right;
      });
      if (index < 0) continue;
      const [a,b] = app.sessions[index];
      if (x != null) minute = (a+b)/2;
      description = app.name + ' · ' + (b-a) + ' min · ' + clock(a) + ' – ' + clock(b);
      break;
    }
    hour.value = Math.floor(minute);
    hour.setAttribute('aria-valuetext',description);
    track.style.setProperty('--cursor',minute/14.4+'%');
    bubble.textContent = description;
    bubble.hidden = false;
    track.classList.add('inspecting');
  }
  function selectX(x) {
    const rect = track.getBoundingClientRect();
    inspect(Math.max(0,Math.min(1439,Math.floor((x-rect.left)/rect.width*1440))),x);
  }
  let hold, origin, scrubbing = false;
  function cancelHold() {
    clearTimeout(hold);
    origin = null;
    scrubbing = false;
  }
  hour.onpointerdown = e => {
    e.preventDefault();
    if (!e.isPrimary || e.pointerType === 'mouse') return;
    origin = e;
    hold = setTimeout(() => { scrubbing = true; selectX(e.clientX); },250);
  };
  hour.onpointermove = e => {
    if (e.pointerType === 'mouse' || scrubbing) selectX(e.clientX);
    else if (origin && Math.hypot(e.clientX-origin.clientX,e.clientY-origin.clientY)>12) cancelHold();
  };
  hour.onpointerup = e => {
    if (origin && !scrubbing) bubble.hidden ? selectX(e.clientX) : clearSelection();
    cancelHold();
  };
  hour.onpointercancel = cancelHold;
  hour.onpointerleave = e => { if (e.pointerType === 'mouse') clearSelection(); };
  hour.oninput = () => inspect(Number(hour.value));
  hour.onblur = clearSelection;
  hour.onkeydown = e => {if (e.key === 'Escape') clearSelection();};
  clearSelection();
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
