(() => {
  const stage = document.querySelector('.hero-photo');
  const canvas = stage.querySelector('.fabric');
  const context = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!context) return;

  // Gather the fabric at one point, leaving a trailing scalloped hem.
  function draw(progress, width, height) {
    context.clearRect(0, 0, width, height);
    const lift = progress * progress * (3 - 2 * progress);
    const rows = 24;
    const columns = 64;
    const row = index => {
      const depth = index / rows;
      const spread = 1 - lift * (.93 - .29 * depth);
      const points = [];
      for (let i = 0; i <= columns; i++) {
        const u = i / columns;
        const phase = u * 31 + depth * 1.6 + Math.sin(u * 9 - depth * 2) * 1.7;
        const fold = Math.sin(phase) + .32 * Math.sin(phase * 2 + .7);
        const x = width * (.63 + (u - .63) * spread * 1.12);
        const y = height * (-.12 + depth * 1.23 - lift * 1.38 +
          lift * depth * (.24 * Math.abs(u - .63) + .085 * fold));
        points.push({x, y, fold});
      }
      return points;
    };
    let top = row(0);
    for (let j = 1; j <= rows; j++) {
      const bottom = row(j);
      for (let i = 0; i < columns; i++) {
        const a = top[i], b = top[i + 1], c = bottom[i + 1], d = bottom[i];
        const light = 86 + (b.fold - a.fold) * (9 + lift * 14) + j / rows * 3;
        context.fillStyle = 'hsl(29 17% ' + light + '%)';
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x + .8, b.y);
        context.lineTo(c.x + .8, c.y + .7);
        context.lineTo(d.x, d.y + .7);
        context.closePath();
        context.fill();
      }
      top = bottom;
    }
  }

  let frame;
  function clear() {
    cancelAnimationFrame(frame);
    context.clearRect(0, 0, canvas.width, canvas.height);
  }
  function play() {
    clear();
    if (reduced.matches) return;
    const width = canvas.width = Math.min(stage.clientWidth, 760);
    const height = canvas.height = Math.round(width * stage.clientHeight / stage.clientWidth);
    const start = performance.now();
    function animate(now) {
      const progress = Math.min(1, (now - start) / 1450);
      if (progress >= 1 || document.hidden) return clear();
      draw(progress, width, height);
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }
  stage.classList.add('motion-ready');
  stage.querySelector('.replay').addEventListener('click', play);
  reduced.addEventListener('change', clear);
  play();
})();
