// El POS del primer proyecto divide una cuenta de $100.000 entre cuatro personas.
// Corre solo mientras se ve, se puede pausar y queda fijo si se pidió menos movimiento.
(() => {
  const pos = document.getElementById('posScreen');
  const button = document.getElementById('posPause');
  const payers = [...document.querySelectorAll('.payer')].sort((a, b) => a.dataset.turn - b.dataset.turn);
  const amounts = payers.map((p) => Number(p.dataset.amount));
  const money = (n) => '$' + n.toLocaleString('es-CL');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let step = 2;
  let timer;
  let visible = false;
  let paused = still;

  function draw() {
    const turn = Math.floor(step / 2);
    const approved = step % 2 === 1;
    const done = turn === payers.length;
    const left = amounts.slice(turn + 1).reduce((a, b) => a + b, 0);
    let view = [`PAGO ${turn + 1} DE 4`, `INGRESE MONTO:\n${money(amounts[turn] || 0)}\nRESTANTE: ${money(left)}`, 'ROJO: NO\tVERDE: SI'];
    if (approved) view = ['VENTA CREDITO', 'APROBADO (00)', 'ENTREGUE EQUIPO\nAL COMERCIO'];
    if (done) view = ['TRANSBANK', 'INGRESE MONTO\n$0', '0. MENU-OTRAS VENTAS'];
    pos.replaceChildren(...view.map((text, i) => {
      const el = document.createElement('div');
      el.className = i === 1 ? 'pos__body' : 'pos__bar';
      if (text.includes('\t')) {
        el.classList.add('pos__bar--split');
        el.append(...text.split('\t').map((t) => Object.assign(document.createElement('span'), { textContent: t })));
      } else el.textContent = text;
      return el;
    }));
    payers.forEach((p, i) => {
      p.classList.toggle('payer--now', !done && i === turn);
      p.classList.toggle('payer--paid', i < turn || (i === turn && approved));
    });
  }

  function tick() {
    step = step === payers.length * 2 ? 0 : step + 1;
    draw();
    run();
  }

  function run() {
    clearTimeout(timer);
    if (visible && !paused) timer = setTimeout(tick, step === payers.length * 2 ? 2600 : step % 2 ? 1100 : 1700);
  }

  button.hidden = still;
  button.addEventListener('click', () => {
    paused = !paused;
    button.setAttribute('aria-pressed', paused);
    run();
  });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }, { threshold: 0.2 }).observe(pos);
  draw();
})();
