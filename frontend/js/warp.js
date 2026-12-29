/* Page transfer: any link between the dashboard and the chat shows the glowing crest for 3 seconds. */
(() => {
  'use strict';
  const DURATION = 3000;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer, overlay;

  function go(url, title) {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'warp';
    overlay.setAttribute('role', 'status');
    overlay.innerHTML = `<div class="warp-core"><svg viewBox="-100 -100 200 200" aria-hidden="true"></svg><img src="assets/images/cinema/crest.webp" alt=""></div>
      <h2></h2><p>Stand by, Lord Frank White</p><div class="warp-bar"><i></i></div>`;
    overlay.querySelector('h2').textContent = title;
    document.body.append(overlay);

    const svg = d3.select(overlay).select('svg');
    const rings = [[92, '2 6', 1], [84, '40 14', -1.6], [76, '1 3', 2.4]].map(([r, dash, speed]) => ({
      speed, node: svg.append('circle').attr('r', r).attr('fill', 'none').attr('stroke', '#ff2e3f').attr('stroke-width', 1.2).attr('stroke-dasharray', dash)
    }));
    const arc = d3.arc().innerRadius(97).outerRadius(100).startAngle(0);
    const sweep = svg.append('path').attr('fill', '#ff6b76');
    const bar = overlay.querySelector('.warp-bar i');
    const start = performance.now();
    const tick = d3.timer(() => {
      const p = Math.min(1, (performance.now() - start) / DURATION);
      if (!still) rings.forEach(r => r.node.attr('transform', `rotate(${p * 180 * r.speed})`));
      sweep.attr('d', arc({ endAngle: p * 2 * Math.PI }));
      bar.style.width = p * 100 + '%';
      if (p === 1) tick.stop();
    });
    timer = setTimeout(() => {
      try { sessionStorage.setItem('adx-arrived', '1'); } catch { /* storage blocked */ }
      location.assign(url);
    }, DURATION);
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-warp], a[href="chat.html"]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(a.getAttribute('href'), a.dataset.warp || 'Entering VQPULA chat');
  });
  // Browser "back" can restore this page from cache with the overlay still on it.
  addEventListener('pageshow', e => { if (e.persisted) { clearTimeout(timer); overlay?.remove(); overlay = null; } });

  /* ---------- The animated, draggable chat button ---------- */
  const button = document.querySelector('.launch');
  if (!button) return;
  const body = d3.select(button).select('.launch-body');
  const svg = body.select('svg').attr('viewBox', '0 0 320 62').attr('preserveAspectRatio', 'none');
  const plate = 'M18 4H302L318 31L302 58H18L2 31Z';
  svg.append('path').attr('d', plate).attr('fill', '#4a0911').attr('stroke', '#ff2e3f').attr('stroke-width', 2);
  const runner = svg.append('path').attr('d', plate).attr('fill', 'none').attr('stroke', '#fff').attr('stroke-width', 2.5).attr('stroke-dasharray', '50 640');
  const chevrons = svg.selectAll('.chev').data([26, 40, 54, 266, 280, 294]).join('path')
    .attr('d', x => x < 160 ? `M${x} 22l8 9l-8 9` : `M${x} 22l-8 9l8 9`).attr('fill', 'none').attr('stroke', '#ff6b76').attr('stroke-width', 3);
  const sparks = svg.selectAll('circle').data(d3.range(14)).join('circle').attr('r', i => 1 + i % 3 * .6).attr('fill', '#ffb3ba');

  const pos = { x: 0, y: 0 };
  let dragging = false;
  d3.select(button).call(d3.drag().container(() => document.body).clickDistance(6)
    .on('start', () => { dragging = true; body.interrupt(); })
    .on('drag', e => { pos.x += e.dx; pos.y += e.dy; })
    .on('end', () => {
      dragging = false;
      const from = { ...pos };
      body.transition().duration(900).ease(d3.easeElasticOut).tween('home', () => t => { pos.x = from.x * (1 - t); pos.y = from.y * (1 - t); });
    }));

  d3.timer(t => {
    const calm = still || document.documentElement.classList.contains('reduced-motion');
    body.style('transform', `translate(${pos.x}px,${pos.y + (calm || dragging ? 0 : Math.sin(t / 480) * 4)}px)`);
    if (calm) return;
    runner.attr('stroke-dashoffset', -t / 4);
    chevrons.attr('opacity', (x, i) => .25 + .75 * Math.max(0, Math.sin(t / 180 - (i < 3 ? i : 5 - i))));
    sparks.attr('cx', i => 160 + Math.cos(t / 1100 + i * .45) * 170).attr('cy', i => 31 + Math.sin(t / 1100 + i * .45) * 38)
      .attr('opacity', i => (i + 1) / 14);
  });
})();
