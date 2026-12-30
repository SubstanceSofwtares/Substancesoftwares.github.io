(() => {
  const get = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const time = m => [Math.floor(m/60),m%60].map(n => String(n).padStart(2,'0')).join(':');

  // A sample day. Rewinding changes only this demonstration.
  const hour = get('hour');
  const track = hour.parentElement;
  // Session endpoints are minutes after midnight. Width encodes time spent.
  const videoEnd = Number(hour.defaultValue);
  const videoStart = videoEnd - 30;
  const sessions = [
    ['Mail', '#789681', [[484,503],[511,530]]],
    ['Safari', '#a69bf4', [[612,631],[642,657]]],
    ['Documents', '#e9a945', [[663,707]]],
    ['YouTube', '#fa524a', [[videoStart,videoEnd]]],
    ['Calendar', '#69bf7a', [[930,950]]]
  ].map(([name,color,intervals]) => {
    const row = document.createElement('div');
    const icon = get('day-icons').content.querySelector('[data-app="' + name + '"]').cloneNode();
    const count = document.createElement('span');
    row.append(icon,name,count);
    get('day-apps').append(row);
    const marker = icon.cloneNode();
    const [start,end] = intervals[0];
    marker.style.left = (start+end)/28.8+'%';
    const lane = track.querySelector('.session-lane');
    lane.append(marker);
    const bars = intervals.map(([a,b]) => {
      const bar = document.createElement('i');
      bar.style.left = a/14.4+'%';
      bar.style.width = (b-a)/14.4+'%';
      bar.style.background = color;
      lane.append(bar);
      return {a,b,bar};
    });
    return {name,row,count,marker,bars};
  });
  const label = track.querySelector('.time-label');
  function show(minute) {
    hour.value = minute;
    track.style.setProperty('--cursor',minute/14.4+'%');
    label.textContent = time(minute);
    let total = 0, current = '';
    for (const {name,row,count,marker,bars} of sessions) {
      let used = 0;
      for (const {a,b,bar} of bars) {
        const elapsed = Math.max(0,Math.min(minute,b)-a);
        if (elapsed && minute>=a && minute<b) current = name;
        bar.style.transform = 'scaleX('+elapsed/(b-a)+')';
        used += elapsed;
      }
      total += used;
      marker.hidden = row.hidden = !used;
      count.textContent = used+' min';
    }
    hour.setAttribute('aria-valuetext',time(minute)+' '+current+' · '+total+' min total');
  }
  let frame;
  function travel(from,to,ms,done) {
    cancelAnimationFrame(frame);
    const start = performance.now();
    function draw(t) {
      const f = reduced.matches ? 1 : Math.min(1,(t-start)/ms);
      show(Math.round(from+(to-from)*(1-Math.cos(Math.PI*f))/2));
      if (f<1) frame = requestAnimationFrame(draw);
      else done?.();
    }
    draw(start);
  }
  // Keep the full session visible until the visitor actually scrubs.
  show(videoEnd);
  hour.oninput = () => {interrupt();show(+hour.value);};

  // A new gesture must be able to interrupt the trip back to the phone.
  let seeking = false;
  function interrupt() {
    if (seeking) {
      cancelAnimationFrame(frame);
      seeking = false;
    }
  }
  for (const event of ['pointerdown','wheel','keydown','hashchange']) {
    window.addEventListener(event,interrupt,{passive:true});
  }
  get('rewind').onclick = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    interrupt();
    seeking = true;
    const rewind = () => travel(videoEnd,videoStart,850,() => {
      seeking = false;
      location.hash='recover';
      guideToPhone();
    });
    if (+hour.value !== videoEnd) travel(+hour.value,videoEnd,550,rewind);
    else rewind();
  };

  const phone = document.querySelector('.handset');
  const intro = get('recover').querySelector('h2');
  const prompt = get('recover').querySelector('p');
  const startTitle = intro.innerHTML, startCopy = prompt.textContent;

  // Carry the playhead light to the YouTube icon during native scrolling.
  function guideToPhone() {
    if (phone.querySelector('.homescreen').hidden) setPhone(false);
    if (matchMedia('(max-width: 850px)').matches) {
      phone.scrollIntoView({block:'center'});
    }
    if (reduced.matches) return setPhone(true);
    const cancel = () => {
      light.remove();
      controller.abort();
    };
    const controller = new AbortController();
    for (const event of ['pointerdown','wheel','keydown']) {
      window.addEventListener(event,cancel,{passive:true,signal:controller.signal});
    }
    const source = track.getBoundingClientRect();
    const x = source.left + source.width * videoStart/1440;
    const y = Math.min(innerHeight-12,Math.max(12,source.bottom));
    const light = document.createElement('span');
    light.className = 'guide-light';
    light.setAttribute('aria-hidden','true');
    document.body.append(light);
    const start = performance.now();
    function move(now) {
      if (controller.signal.aborted) return;
      const t = Math.min(1,(now-start)/930);
      if (t===1 || reduced.matches || location.hash!=='#recover') {
        cancel();
        if (location.hash==='#recover') setPhone(true);
        return;
      }
      const target = get('open-video').getBoundingClientRect();
      if (!target.width) return cancel();
      const f = t*t*(3-2*t);
      const left = x + (target.left+target.width/2-x)*f;
      const top = y + (target.top+target.width*.35-y)*f;
      light.style.transform = 'translate3d('+left+'px,'+top+'px,0)';
      light.style.opacity = Math.min(1,t*8,(1-t)*6);
      requestAnimationFrame(move);
    }
    requestAnimationFrame(move);
  }
  new IntersectionObserver(([entry]) => {
    phone.classList.toggle('invite',entry.intersectionRatio>=.45);
  },{threshold:[0,.45]}).observe(phone);

  function setPhone(blocked) {
    phone.querySelector('.homescreen').hidden = blocked;
    phone.querySelector('.shield').hidden = !blocked;
    get(blocked?'close-video':'open-video').focus({preventScroll:true});
    intro.innerHTML = blocked ? 'Keep those<br><em>30 minutes.</em>' : startTitle;
    prompt.textContent = blocked ?
      'BlackScreen blocks YouTube at 2 PM. Those next 30 minutes are yours to spend another way.' : startCopy;
    if (!reduced.matches) intro.animate([{opacity:.3,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:380,easing:'ease-out'});
  }
  get('open-video').onclick = () => setPhone(true);
  get('close-video').onclick = () => setPhone(false);
  phone.onkeydown = e => { if (e.key==='Escape') setPhone(false); };

  const choices = document.querySelectorAll('.choices button');
  choices.forEach(button => button.onclick = () => {
    const previous = document.querySelector('.choices [aria-pressed=true]');
    if (previous===button) return;
    const before = previous.getBoundingClientRect();
    for (const choice of choices) {
      choice.setAttribute('aria-pressed',choice===button);
      get(choice.getAttribute('aria-controls')).hidden = choice!==button;
    }
    if (reduced.matches) return;
    const after = button.getBoundingClientRect();
    const panel = get(button.getAttribute('aria-controls'));
    const direction = Math.sign(after.top-before.top || after.left-before.left);
    panel.animate([
      {opacity:.25,translate:'0 '+direction*16+'px'},
      {opacity:1,translate:'0 0'}
    ],{duration:430,easing:'cubic-bezier(.16,.84,.24,1)'});
    button.animate([
      {transform:'translate('+(before.left-after.left)+'px,'+(before.top-after.top)+'px)'},
      {transform:'translate(0,0)'}
    ],{pseudoElement:'::after',duration:430,easing:'cubic-bezier(.16,.84,.24,1)'});
  });
  function status(id,blocked,message) {
    const group = get(id).querySelector('.status');
    group.classList.toggle('blocked',blocked);
    group.querySelector('output').textContent = message+(blocked?'Blocked':'Unlocked');
  }
  const work = get('work-hour');
  work.oninput = () => {
    const m = +work.value;
    work.parentElement.style.setProperty('--pos',(m-420)/7.2+'%');
    work.setAttribute('aria-valuetext',time(m));
    status('period',m>=540 && m<1020,time(m)+' · ');
  };
  const spent = get('spent');
  spent.oninput = () => {
    const m = +spent.value;
    const [a,b] = get('shared').querySelectorAll('b');
    a.textContent = Math.min(40,m)+' min';
    b.textContent = Math.max(0,m-40)+' min';
    spent.parentElement.style.setProperty('--pos',m/60*100+'%');
    spent.parentElement.style.setProperty('--spent',m/60*100+'%');
    status('shared',m===60,m===60?'':(60-m)+' min left · ');
  };
  work.oninput();
  spent.oninput();
  const goals = [...get('first').querySelectorAll('button')];
  goals.forEach(button => button.onclick = () => {
    button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true');
    const n = goals.filter(b=>b.getAttribute('aria-pressed')==='true').length;
    status('first',n<3,n+' of 3 · ');
  });
  status('first',true,'2 of 3 · ');

  for (const link of document.querySelectorAll('.tour-actions a')) {
    link.onpointermove = event => {
      if (reduced.matches || event.pointerType!=='mouse') return;
      const box = link.getBoundingClientRect();
      link.style.translate = (event.clientX-box.left-box.width/2)*.07+'px '+(event.clientY-box.top-box.height/2)*.12+'px';
    };
    link.onpointerleave = () => link.style.removeProperty('translate');
  }
  const hero = get('hero');
  hero.onpointermove = e => {
    if (reduced.matches || e.pointerType!=='mouse') return;
    const r = hero.getBoundingClientRect();
    const face = hero.querySelector('.screen').getBoundingClientRect();
    hero.style.setProperty('--light-x',(e.clientX-face.left)/face.width*100+'%');
    hero.style.setProperty('--light-y',(e.clientY-face.top)/face.height*100+'%');
    hero.style.setProperty('--tilt',((e.clientX-r.left)/r.width-.5)*12+'deg');
    hero.style.setProperty('--pitch',(.5-(e.clientY-r.top)/r.height)*10+'deg');
  };
  hero.onpointerleave = () => ['--tilt','--pitch','--light-x','--light-y'].forEach(k=>hero.style.removeProperty(k));
})();

// WidgetKit previews share the same four views across device layouts.
(() => {
  const section = document.querySelector('#widgets');
  const stage = section.querySelector('.showroom');
  const device = stage.querySelector('.glass-device');
  const tiles = [...stage.querySelectorAll('.tile')];
  const choices = [...stage.querySelectorAll('.tile-choices button')];
  const platforms = section.querySelectorAll('button[data-surface]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const names = {ios:'iOS · Home Screen',mac:'macOS · Desktop & menu bar',lock:'iOS · Lock Screen'};
  const details = {
    rules:['Active rules','See when your work rule ends and which rule comes next.'],
    focus:['Focus','Start a session from the widget. Change the timer in the Focus preview above to see it here.'],
    goals:['Today’s goals','Two goals down, one to go. See what’s left before your apps unlock.'],
    day:['Your day','Check today’s screen time and see which app took the most time on this device.']
  };
  const labels = {
    rules:'Check which rule is active and when it ends without unlocking your iPhone.',
    focus:'Glance at your Focus timer without leaving the Lock Screen.',
    goals:'See the next goal in your routine right on the Lock Screen.'
  };
  let selected = 'rules';
  const ease = 'cubic-bezier(.16,.84,.24,1)';
  const running = new Map();
  function animate(node,frames,duration,delay=0) {
    if (reduced.matches || !node.animate) return;
    running.get(node)?.cancel();
    running.set(node,node.animate(frames,{duration,delay,easing:ease,fill:'backwards'}));
  }
  function select(key,pulse=true) {
    selected = key;
    const platform = stage.dataset.surface;
    const title = section.querySelector('#tile-title');
    const text = section.querySelector('#tile-copy');
    title.textContent = details[key][0];
    text.textContent = platform==='lock' ? labels[key] :
      platform==='mac' && key==='focus' ? 'Keep your timer on the desktop or follow the countdown in the Mac menu bar.' : details[key][1];
    choices.forEach(button => {
      button.hidden = platform==='lock' && button.dataset.tile==='day';
      button.setAttribute('aria-pressed',button.dataset.tile===key);
    });
    tiles.forEach(tile => {
      const match = tile.dataset.tile===key;
      tile.classList.toggle('active',match);
      tile.setAttribute('aria-pressed',match);
      if (pulse && match) animate(tile,[{scale:'.97'},{scale:'1.045',offset:.5},{scale:'1'}],500);
    });
    for (const node of [title,text]) animate(node,[{opacity:.25,translate:'0 10px'},{opacity:1,translate:'0 0'}],410);
  }
  for (const button of [...tiles,...choices]) {
    button.onclick = () => { stopTour(); select(button.dataset.tile); };
  }
  platforms.forEach(button => button.onclick = () => {
    stopTour();
    moveTo(button.dataset.surface,selected);
  });
  function moveTo(next,key) {
    if (stage.dataset.surface===next) return select(key);
    const before = tiles.map(tile=>tile.getBoundingClientRect());
    running.forEach(anim=>anim.cancel());
    platforms.forEach(b=>b.setAttribute('aria-pressed',b.dataset.surface===next));
    stage.dataset.surface = next;
    section.querySelector('#surface-name').textContent = names[next];
    select(next==='lock' && key==='day' ? 'rules' : key,false);
    const after = tiles.map(tile=>tile.getBoundingClientRect());
    tiles.forEach((tile,i)=>{
      const a = before[i], b = after[i];
      if (!b.width) return;
      const dx = a.left+a.width/2-b.left-b.width/2;
      const dy = a.top+a.height/2-b.top-b.height/2;
      animate(tile,[a.width ? {transform:'translate('+dx+'px,'+dy+'px) scale('+a.width/b.width+','+a.height/b.height+')'} : {opacity:0,scale:'.85'}, {transform:'none',opacity:1,scale:'1'}],640,i*38);
    });
  }

  // The guided pass yields to manual exploration. Never redirect keyboard focus.
  const tour = section.querySelector('.tour-toggle');
  const shots = [['ios','rules'],['ios','focus'],['mac','day'],['lock','goals']];
  let timer, shot = 0, visible = false, manual = false;
  function stopTour() {
    clearTimeout(timer);
    manual = true;
    tour.textContent = 'Continue tour';
    stage.classList.remove('touring');
  }
  function schedule() {
    clearTimeout(timer);
    if (!visible || reduced.matches || manual || document.hidden || shot>=shots.length-1) return;
    tour.hidden = false;
    tour.textContent = 'Pause tour';
    stage.classList.add('touring');
    timer = setTimeout(() => {
      shot++;
      moveTo(...shots[shot]);
      if (shot===shots.length-1) {
        stopTour();
        tour.hidden = true;
      } else schedule();
    },3900);
  }
  tour.onclick = () => {
    if (!manual) return stopTour();
    manual = false;
    schedule();
  };
  section.addEventListener('focusin',event=>{
    if (event.target!==tour) stopTour();
  });
  const scene = new IntersectionObserver(([entry])=>{
    visible = entry.intersectionRatio>=.36;
    if (!visible) {
      clearTimeout(timer);
      if (!entry.isIntersecting && !section.matches(':focus-within')) {
        manual = false;
        shot = 0;
      }
      return;
    }
    if (reduced.matches || manual) return;
    if (shot===0) moveTo(...shots[0]);
    animate(device,[{transform:'perspective(1200px) rotateY(-12deg) translateY(28px) scale(.93)'},{transform:'none'}],1250);
    tiles.forEach((tile,i)=>animate(tile,[{opacity:0,translate:'0 22px',scale:'.91'},{opacity:1,translate:'0 0'}],730,240+i*270));
    schedule();
  },{threshold:[0,.36]});
  scene.observe(stage);
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',()=>{
    running.forEach(anim=>anim.cancel());
    clearTimeout(timer);
    tour.hidden = true;
    stage.classList.remove('touring');
  });
})();
