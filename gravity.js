(() => {
  // Figure-eight initial conditions. G = m = 1, state = [x, y, vx, vy].
  const bodies = [
    [0.97000436, -0.24308753, 0.466203685, 0.43236573],
    [-0.97000436, 0.24308753, 0.466203685, 0.43236573],
    [0, 0, -0.93240737, -0.86473146]
  ];
  const period = 6.32591398;
  const steps = 6000;
  const dt = period / steps;

  function kick() {
    for (let i = 0; i < 3; i++) {
      for (let j = i + 1; j < 3; j++) {
        const a = bodies[i], b = bodies[j];
        const x = b[0] - a[0], y = b[1] - a[1];
        const k = dt / (2 * (x*x + y*y) ** 1.5);
        a[2] += k*x; a[3] += k*y;
        b[2] -= k*x; b[3] -= k*y;
      }
    }
  }

  function step() {
    kick();
    for (const body of bodies) {
      body[0] += dt * body[2];
      body[1] += dt * body[3];
    }
    kick();
  }

  const point = ([x,y]) => [224*x, -224*y];
  const track = [];
  for (let i = 0; i < steps; i++) {
    if (i % 12 === 0) track.push(point(bodies[0]).map(n => n.toFixed(2)));
    step();
  }
  document.querySelector('#orbit').setAttribute('d', 'M' + track.join('L') + 'Z');
  const suns = document.querySelectorAll('.sun');
  const lenses = document.querySelectorAll('.lenses button');
  const caption = document.querySelector('.orrery figcaption');
  const notes = [caption.textContent, '用 Python 找出相似的句子，再回到原文，看看差异藏在哪里。', '把招牌放回街道上看。它写给谁看，路过的人有几秒钟读完它？'];
  function select(index) {
    lenses.forEach((button, i) => {
      button.setAttribute('aria-pressed', i === index);
      suns[i].classList.toggle('selected', i === index);
    });
    caption.textContent = notes[index];
  }
  lenses.forEach((button, i) => {
    button.onclick = suns[i].onclick = () => select(i);
  });
  select(0);

  function draw() {
    suns.forEach((sun, i) => sun.setAttribute('transform', 'translate(' + point(bodies[i]) + ')'));
  }
  draw();
  const toggle = document.querySelector('#orbit-toggle');
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false, last = 0, remaining = 0, frame;
  function animate(now) {
    if (last) remaining += Math.min(now - last, 100) * steps / 26000;
    last = now;
    while (remaining >= 1) {
      step();
      remaining--;
    }
    draw();
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    toggle.textContent = paused ? '继续运动' : '暂停运动';
    if (visible && !paused) frame = requestAnimationFrame(animate);
  }
  toggle.onclick = () => { paused = !paused; sync(); };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(document.querySelector('#sky'));
})();
