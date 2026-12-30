(() => {
  const get = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const time = m => [Math.floor(m/60),m%60].map(n => String(n).padStart(2,'0')).join(':');

  // A sample day. Rewinding changes only this demonstration.
  const hour = get('hour');
  const track = hour.parentElement;
  const sessions = [
    ['Mail',490,528,'#a8c9ab','✉'],
    ['Safari',600,625,'#aaa5ff','↗'],
    ['Documents',645,705,'#efb861','▤'],
    ['YouTube',840,870,'#ff5448','▶'],
    ['Calendar',930,950,'#71c883','▦']
  ].map(([name,start,end,color,icon]) => {
    const row = document.createElement('div');
    row.innerHTML = '<span>'+icon+'</span>'+name+'<b></b>';
    row.style.setProperty('--tone',color);
    get('by-app').append(row);
    const bar = document.createElement('i');
    bar.style.left = start/14.4+'%';
    bar.style.width = (end-start)/14.4+'%';
    bar.style.background = color;
    track.querySelector('.events').append(bar);
    return {start,end,name,row,bar};
  });
  function show(minute) {
    hour.value = minute;
    track.style.setProperty('--cursor',minute/14.4+'%');
    track.querySelector('.now').textContent = time(minute);
    let total = 0, current = '';
    for (const {start,end,row,bar,name} of sessions) {
      const used = Math.max(0,Math.min(end,minute)-start);
      total += used;
      if (minute>=start && minute<end) current = name;
      bar.style.opacity = used ? 1 : .13;
      bar.style.height = 15+used+'%';
      row.style.setProperty('--amount',used/60);
      row.querySelector('b').textContent = used+' min';
      row.classList.toggle('current',name===current);
    }
    get('total').textContent = (total>=60 ? Math.floor(total/60)+' h ' : '')+total%60+' min';
    hour.setAttribute('aria-valuetext',time(minute)+' '+current+' '+get('total').textContent);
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
  show(960);
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) travel(470,960,3300);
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
    travel(Math.max(870,+hour.value),840,850,() => {
      seeking = false;
      location.hash='recover';
    });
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
