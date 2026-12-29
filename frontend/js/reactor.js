/* The thinking wheel. The phase names are a display while the model works, not its real internal steps. */
const Reactor = (() => {
  'use strict';
  const PHASES = ['Thinking', 'Sifting', 'Analysing', 'Strategising', 'Forging'];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const live = new Set(); // every wheel on screen

  function build(svgNode) {
    const svg = d3.select(svgNode);
    const gear = (teeth, outer, inner) => d3.lineRadial()(d3.range(teeth * 4).map(i =>
      [i / (teeth * 4) * 2 * Math.PI, i % 4 < 2 ? outer : inner])) + 'Z';
    const layer = (speed) => ({ speed, angle: 0, g: svg.append('g') });
    const layers = [layer(1), layer(-1.7), layer(2.8), layer(-4)];
    layers[0].g.append('path').attr('d', gear(28, 104, 94)).attr('fill', 'none').attr('stroke', '#ff2e3f').attr('stroke-width', 3);
    const arc = d3.arc().innerRadius(72).outerRadius(86).cornerRadius(2);
    layers[1].g.selectAll('path').data(d3.range(6)).join('path')
      .attr('d', i => arc({ startAngle: i * Math.PI / 3, endAngle: i * Math.PI / 3 + .75 })).attr('fill', i => i % 2 ? '#a3121f' : '#ff2e3f');
    layers[2].g.append('path').attr('d', gear(12, 62, 50)).attr('fill', '#1c080c').attr('stroke', '#ff6b76').attr('stroke-width', 2.5);
    layers[3].g.selectAll('line').data(d3.range(3)).join('line').attr('y2', -44).attr('transform', i => `rotate(${i * 120})`).attr('stroke', '#fff').attr('stroke-width', 5);
    const core = svg.append('circle').attr('r', 16).attr('fill', '#ff2e3f');
    const wheel = { svgNode, layers, core, busy: false };
    live.add(wheel);
    return wheel;
  }

  let last = 0;
  d3.timer(t => {
    const dt = Math.min(60, t - last) / 1000; last = t;
    live.forEach(w => {
      if (!w.svgNode.isConnected) return void live.delete(w);
      if (still) return;
      w.layers.forEach(l => { l.angle += dt * l.speed * (w.busy ? 55 : 7); l.g.attr('transform', `rotate(${l.angle})`); });
      w.core.attr('r', w.busy ? 16 + Math.sin(t / 110) * 5 : 15 + Math.sin(t / 700) * 2);
    });
  });

  const main = build(document.getElementById('wheel'));
  const list = document.getElementById('phases');
  list.replaceChildren(...[...PHASES, 'Transmitting'].map(p => Object.assign(document.createElement('li'), { textContent: p })));
  let clock, inline = null, started = 0, writing = false;

  function show(name) {
    document.getElementById('phase').textContent = name;
    [...list.children].forEach(li => li.classList.toggle('on', li.textContent === name));
    if (inline?.label.isConnected) inline.label.textContent = name + '…';
  }
  const seconds = () => ((performance.now() - started) / 1000).toFixed(1);

  return {
    /* Start thinking. `host` is the reply bubble that gets its own small wheel. */
    start(host) {
      started = performance.now(); writing = false; main.busy = true;
      const box = document.createElement('div'), label = document.createElement('span');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '-110 -110 220 220'); svg.setAttribute('aria-hidden', 'true');
      box.className = 'thinking'; box.append(svg, label); host.replaceChildren(box);
      const small = build(svg); small.busy = true;
      inline = { label, small };
      show(PHASES[0]);
      clearInterval(clock);
      clock = setInterval(() => {
        document.getElementById('timer').textContent = seconds() + ' s';
        if (!writing) show(PHASES[Math.floor((performance.now() - started) / 1600) % PHASES.length]);
      }, 100);
    },
    writing() { if (!writing) { writing = true; show('Transmitting'); } },
    /* Stop and return how long it took. */
    stop() {
      clearInterval(clock); main.busy = false; inline = null;
      show('Standing by');
      return seconds();
    }
  };
})();
