// Índice fijo: marca el paso que se está leyendo y cuánto falta de él.
(() => {
  const chapters = [...document.querySelectorAll('.chapter')];
  const links = [...document.querySelectorAll('.index__link')];
  const now = document.getElementById('index-now');
  let queued = false;

  function update() {
    queued = false;
    const line = innerHeight * 0.4;
    const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const boxes = chapters.map((c) => c.getBoundingClientRect());
    let active = Math.max(0, boxes.findLastIndex((b) => b.top <= line));
    if (end) active = chapters.length - 1;
    links.forEach((a, i) => {
      const read = Math.min(1, Math.max(0, (line - boxes[i].top) / boxes[i].height));
      a.style.setProperty('--fill', i < active || end ? 1 : i === active ? Math.max(0.06, read) : 0);
      a.classList.toggle('index__link--now', i === active);
      if (i === active) a.setAttribute('aria-current', 'step');
      else a.removeAttribute('aria-current');
    });
    now.textContent = `Paso ${active + 1} de ${chapters.length}: ${chapters[active].dataset.step}`;
  }

  const queue = () => {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
})();
