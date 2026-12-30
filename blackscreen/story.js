(() => {
  const get = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const time = m => [Math.floor(m/60),m%60].map(n => String(n).padStart(2,'0')).join(':');

  // A sample day. Rewinding changes only this demonstration.
  const hour = get('hour');
  const track = hour.parentElement;
  // Session endpoints are minutes after midnight. Width encodes time spent.
  const sessions = [
    ['Mail', '#789681', [[484,503],[511,530]]],
    ['Safari', '#a69bf4', [[612,631],[642,657]]],
    ['Documents', '#e9a945', [[663,707]]],
    ['YouTube', '#fa524a', [[840,870]]],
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
  show(840);
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) travel(470,840,2500);
    else cancelAnimationFrame(frame);
  },{threshold:.5});
  const report = document.querySelector('.report');
  observer.observe(report);
  function takeControl() {
    observer.unobserve(report);
    cancelAnimationFrame(frame);
  }
  hour.oninput = () => {takeControl();show(+hour.value);};
  hour.onpointerdown = takeControl;
  hour.onpointermove = e => {
    if (seeking || e.pointerType !== 'mouse' || e.buttons) return;
    takeControl();
    show(Math.round(1439*e.offsetX/hour.clientWidth));
  };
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
    takeControl();
    seeking = true;
    const rewind = () => travel(+hour.value,840,850,() => {
      seeking = false;
      location.hash='recover';
    });
    if (+hour.value < 870) travel(+hour.value,870,950,rewind);
    else rewind();
  };

  const phone = document.querySelector('.handset');
  function setPhone(blocked) {
    phone.querySelector('.homescreen').hidden = blocked;
    phone.querySelector('.shield').hidden = !blocked;
    get(blocked?'close-video':'open-video').focus({preventScroll:true});
    get('recover').querySelector('h2').innerHTML = blocked ?
      'Keep those<br><em>30 minutes.</em>' : 'Open YouTube.<br><em>It’s blocked.</em>';
    get('recover').querySelector('p').textContent = blocked ?
      'Your work rule is protecting this time. Close YouTube to return to the home screen.' :
      'It’s 2 PM again. This time, a work rule is active. Try opening YouTube on the phone.';
  }
  get('open-video').onclick = () => setPhone(true);
  get('close-video').onclick = () => setPhone(false);
  phone.onkeydown = e => { if (e.key==='Escape') setPhone(false); };

  const choices = document.querySelectorAll('.choices button');
  choices.forEach(button => button.onclick = () => {
    for (const choice of choices) {
      choice.setAttribute('aria-pressed',choice===button);
      get(choice.getAttribute('aria-controls')).hidden = choice!==button;
    }
  });
  function status(id,blocked,message) {
    const group = get(id).querySelector('.status');
    group.classList.toggle('blocked',blocked);
    group.querySelector('output').textContent = message+(blocked?'Blocked':'Unlocked');
  }
  const work = get('work-hour');
  work.oninput = () => {
    const m = +work.value;
    work.setAttribute('aria-valuetext',time(m));
    status('period',m>=540 && m<1020,time(m)+' · ');
  };
  const spent = get('spent');
  spent.oninput = () => {
    const m = +spent.value;
    const [a,b] = get('shared').querySelectorAll('b');
    a.textContent = Math.min(40,m)+' min';
    b.textContent = Math.max(0,m-40)+' min';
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

  const hero = get('hero');
  hero.onpointermove = e => {
    if (reduced.matches || e.pointerType!=='mouse') return;
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--tilt',((e.clientX-r.left)/r.width-.5)*12+'deg');
    hero.style.setProperty('--pitch',(.5-(e.clientY-r.top)/r.height)*10+'deg');
  };
  hero.onpointerleave = () => ['--tilt','--pitch'].forEach(k=>hero.style.removeProperty(k));
})();
