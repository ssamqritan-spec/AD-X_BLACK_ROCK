/* Grand opening: a time-travel briefing built from the commander's own photos. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root.classList.contains('intro-on')) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IMG = 'assets/images/cinema/';
  const SCENES = [
    { img: 'tunnel', ms: 3600, hud: 'Temporal drive engaged', kicker: 'Chrono jump in progress', title: 'Crossing the timeline', warp: 1 },
    { img: 'eye', ms: 3000, hud: 'Identity scan', kicker: 'Retinal signature confirmed', title: 'One master detected', warp: .25 },
    { img: 'hands', ms: 3000, hud: 'Neural link', kicker: 'Man and machine', title: 'One will. One command.', warp: .15 },
    { img: 'robot', ms: 3000, hud: 'Commander online', kicker: 'Commander VQPULA', title: 'I recognise my master', warp: .15 },
    { img: 'seal', ms: 5000, hud: 'Origin record', kicker: 'This command centre was built by', title: 'Lord Frank White I', warp: .5, contain: true }
  ];

  const el = document.createElement('div');
  el.className = 'intro';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Introduction');
  el.innerHTML = SCENES.map(s => `<img class="intro-photo${s.contain ? ' contain' : ''}" src="${IMG + s.img}.webp" alt="">`).join('') +
    `<div class="intro-shade"></div><canvas aria-hidden="true"></canvas>
     <div class="intro-hud"><span id="introHud"></span><span id="introYear"></span></div>
     <div class="intro-text" aria-live="polite"></div>
     <button class="intro-skip" type="button">Skip</button>`;
  document.body.append(el);

  const photos = el.querySelectorAll('.intro-photo');
  const text = el.querySelector('.intro-text');
  const canvas = el.querySelector('canvas'), ctx = canvas.getContext('2d');
  const size = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  size(); addEventListener('resize', size);

  // Star streaks flying out of the centre.
  const stars = d3.range(still ? 0 : 260).map(() => ({ a: Math.random() * 2 * Math.PI, r: Math.random(), v: .2 + Math.random() }));
  let speed = 1, last = 0;
  const flight = d3.timer(t => {
    const dt = Math.min(50, t - last) / 1000; last = t;
    const w = canvas.width, h = canvas.height, R = Math.hypot(w, h) / 2;
    ctx.clearRect(0, 0, w, h);
    stars.forEach(s => {
      const from = s.r;
      s.r += dt * s.v * speed * (s.r + .08) * 1.6;
      if (s.r > 1) { s.r = .02; return; }
      ctx.strokeStyle = `rgba(255,${90 + s.v * 100 | 0},110,${Math.min(1, s.r * 2)})`;
      ctx.lineWidth = s.r * 2.4;
      ctx.beginPath();
      ctx.moveTo(w / 2 + Math.cos(s.a) * from * R, h / 2 + Math.sin(s.a) * from * R);
      ctx.lineTo(w / 2 + Math.cos(s.a) * s.r * R, h / 2 + Math.sin(s.a) * s.r * R);
      ctx.stroke();
    });
    el.querySelector('#introYear').textContent = 'Year ' + (t < 3600 ? Math.floor(1000 + Math.random() * 8000) : new Date().getFullYear());
  });

  let timer, closed = false;
  function close() {
    if (closed) return;
    closed = true;
    clearTimeout(timer); flight.stop(); removeEventListener('resize', size); document.removeEventListener('keydown', key);
    root.classList.remove('intro-on');
    el.remove();
    dispatchEvent(new Event('resize'));
  }
  function play(i) {
    const s = SCENES[i];
    speed = s.warp;
    photos.forEach((p, n) => p.classList.toggle('on', n === i));
    el.querySelector('#introHud').textContent = s.hud;
    text.innerHTML = `<small>${s.kicker}</small><h2>${s.title}</h2>`;
    const final = i === SCENES.length - 1;
    if (final) {
      const enter = document.createElement('button');
      enter.type = 'button'; enter.className = 'intro-enter'; enter.textContent = 'Enter command centre';
      enter.onclick = close;
      el.append(enter); enter.focus();
      el.querySelector('.intro-skip').remove();
    }
    timer = setTimeout(() => (final ? close() : play(i + 1)), s.ms);
  }
  const key = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', key);
  el.querySelector('.intro-skip').onclick = close;
  play(0);
})();
