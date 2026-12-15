(() => {
  const TOTAL = 100000;
  const MAX = 6;
  const TIPS = [0, 10, 15];
  const NAMES = ['Ana', 'Pedro', 'Sofía', 'Luis', 'Eva', 'Tomás'];
  const TONES = ['a', 'b', 'c', 'd', 'a', 'b'];
  const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#', 'no', 'del', 'ok'];
  const LABEL = { no: 'Rojo: cancelar', del: 'Amarillo: borrar', ok: 'Verde: aceptar', '*': 'Asterisco', '#': 'Numeral' };
  const ICON = {
    no: '<path d="M6 6l12 12M18 6L6 18"/>',
    del: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
    ok: '<path d="M19 6v7H6M11 8l-5 5 5 5"/>',
  };
  const TAP = '<svg class="screen__tap" viewBox="0 0 48 32" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><ellipse cx="24" cy="16" rx="22" ry="14"/><path d="M16 12q2.500 4 0 8M22 10q4 6 0 12M28 8q5.500 8 0 16"/></svg>';

  const $ = (id) => document.getElementById(id);
  const money = (n) => '$' + n.toLocaleString('es-CL');
  const read = (v) => (typeof v === 'function' ? v() : v);

  let s;
  let timer;
  let printed = 0;

  const fresh = () => ({ view: 'total', total: 0, n: 0, input: '', mode: '', tip: 0, tipName: '', amount: 0, left: 0, paid: [], date: new Date().toLocaleString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', '') });
  const who = () => NAMES[s.paid.length];
  const isLast = () => s.paid.length + 1 === s.n;
  const typed = () => Number(s.input || 0);
  const base = () => (s.mode === 'specific' ? s.amount : s.total);
  const sum = () => s.paid.reduce((a, b) => a + b, 0);
  const payTitle = () => `PAGO ${s.paid.length + 1} DE ${s.n}`;
  const tipStep = () => (s.mode === 'equal' ? 3 : 4);

  function due() {
    if (s.mode === 'specific') return s.amount + s.tip;
    const all = s.total + s.tip;
    const part = Math.floor(all / s.n);
    return isLast() ? all - part * (s.n - 1) : part;
  }

  const VIEWS = {
    home: {
      step: 0, title: 'TRANSBANK', foot: ['0. MENU-OTRAS VENTAS'],
      body: () => ['INGRESE MONTO', '$0'],
      hint: 'Abre el menú: presiona 0',
      next: () => '0',
      key: (k) => k === '0' && go('menu'),
    },
    menu: {
      step: 0, title: 'TRANSBANK', list: true,
      body: () => ['1. VENTA FACTURA', '2. VENTA EXENTA', '3. COMERCIO', '4. TECNICO', '5. DIVISION DE CUENTA'],
      hint: 'División de cuenta: presiona 5',
      next: () => '5',
      key: (k) => k === '5' && go('total'),
    },
    total: {
      step: 0, title: 'DIVISION DE CUENTA', max: 7,
      body: () => ['INGRESE MONTO', 'TOTAL', money(typed())],
      hint: () => (typed() >= TOTAL ? 'Presiona el botón verde' : `Escribe el total: ${money(TOTAL)}`),
      next: () => (String(TOTAL).startsWith(s.input) && s.input.length < 6 ? String(TOTAL)[s.input.length] : 'ok'),
      ok() {
        if (typed() > 0) { s.total = s.left = typed(); go('count'); }
      },
    },
    count: {
      step: 1, title: 'DIVISION DE CUENTA', max: 1,
      body: () => ['INGRESE CANTIDAD', 'DE PAGOS:', s.input || '0'],
      hint: () => (s.input ? 'Presiona el botón verde' : 'Pagan 4 personas: marca el 4'),
      next: () => (s.input ? 'ok' : '4'),
      ok() {
        if (typed() < 2 || typed() > MAX) {
          s.input = '';
          render(`En esta demo pagan entre 2 y ${MAX} personas`);
          return;
        }
        s.n = typed();
        go('mode');
      },
    },
    mode: {
      step: 2, title: 'DIVISION DE CUENTA', list: true,
      body: () => ['1. MONTOS IGUALES', '2. MONTOS ESPECIFICOS'],
      hint: 'Partes iguales: presiona 1',
      next: () => '1',
      key(k) {
        if (k === '1') { s.mode = 'equal'; go('tip'); }
        if (k === '2') { s.mode = 'specific'; askAmount(); }
      },
    },
    amount: {
      step: 4, title: payTitle, max: 7, foot: ['ROJO: NO', 'VERDE: SI'],
      body: () => ['INGRESE MONTO:', money(typed()), `RESTANTE: ${money(Math.max(s.left - typed(), 0))}`, '¿CONTINUAR PAGO?'],
      hint() {
        if (isLast()) return `${who()} paga el resto: botón verde`;
        return typed() ? 'Presiona el botón verde' : `¿Cuánto paga ${who()}?`;
      },
      next: () => (typed() ? 'ok' : ''),
      ok() {
        const v = typed();
        if (!v) return;
        if (isLast() && v !== s.left) { render(`Faltan ${money(s.left)} para cerrar la cuenta`); return; }
        if (!isLast() && v >= s.left) { render(`Deja saldo para los demás: menos de ${money(s.left)}`); return; }
        s.amount = v;
        go('tip');
      },
    },
    tip: {
      step: tipStep, title: 'INGRESE PROPINA', list: true,
      body: () => [['MONTO:', money(base())], ...TIPS.map((t, i) => `${i + 1}. ${t}% - ${money(Math.round(base() * t / 100))}`), '4. OTRO MONTO'],
      hint: () => (s.mode === 'equal' ? '10% de propina: presiona 2' : `Propina de ${who()}: presiona 2`),
      next: () => '2',
      key(k) {
        if (k === '4') { go('tipOther'); return; }
        const t = TIPS[Number(k) - 1];
        if (t === undefined) return;
        s.tip = Math.round(base() * t / 100);
        s.tipName = `${t}%`;
        go('card');
      },
    },
    tipOther: {
      step: tipStep, title: 'INGRESE PROPINA', max: 6,
      body: () => ['INGRESE MONTO:', money(typed())],
      hint: 'Escribe la propina y presiona verde',
      next: () => (s.input ? 'ok' : ''),
      ok() { s.tip = typed(); s.tipName = money(s.tip); go('card'); },
    },
    card: {
      step: 4, title: payTitle, tap: true,
      body: () => [money(due()), 'OPERE TARJETA'],
      hint: () => `Paga ${who()}: toca su tarjeta`,
      next: () => '',
    },
    approved: {
      step: 4, title: 'VENTA CREDITO', foot: ['ENTREGUE EQUIPO', 'AL COMERCIO'], stack: true,
      body: () => ['APROBADO (00)'],
      hint: () => `${NAMES[s.paid.length - 1]} pagó. ${s.paid.length === s.n ? 'No falta nadie' : `Falta${s.n - s.paid.length > 1 ? 'n' : ''} ${s.n - s.paid.length}`}`,
      next: () => '',
    },
    end: {
      step: 5, title: 'TRANSBANK', foot: ['0. MENU-OTRAS VENTAS'],
      body: () => ['INGRESE MONTO', '$0'],
      hint: () => (s.mode === 'equal' ? `Cuenta dividida entre ${s.n}, sin calculadora` : 'Cada persona pagó lo suyo'),
      next: () => '',
    },
  };

  function go(view) {
    if (view === 'home' || view === 'menu') s = fresh();
    s.view = view;
    s.input = '';
    render();
  }

  function start() {
    clearTimeout(timer);
    s = fresh();
    render();
  }

  // Desde el cierre se prueba la otra forma de dividir, sin repetir monto ni personas.
  function startOther() {
    const mode = s.mode === 'equal' ? 'specific' : 'equal';
    clearTimeout(timer);
    s = { ...fresh(), total: TOTAL, left: TOTAL, n: 4, mode };
    if (mode === 'specific') askAmount();
    else go('tip');
  }

  function back(step) {
    clearTimeout(timer);
    Object.assign(s, { paid: [], left: s.total, tip: 0, tipName: '' });
    if (step === 0) start();
    if (step === 1) { s.n = 0; s.mode = ''; go('count'); }
    if (step === 2) { s.mode = ''; go('mode'); }
    if (step === 3) go('tip');
  }

  function askAmount() {
    go('amount');
    if (isLast()) { s.input = String(s.left); render(); }
  }

  function pay() {
    if (s.view !== 'card') return;
    s.paid.push(due());
    if (s.mode === 'specific') { s.left -= s.amount; s.tip = 0; }
    $('dock').querySelector('.card').classList.add('card--paying');
    go('approved');
    timer = setTimeout(() => {
      if (s.paid.length === s.n) go('end');
      else if (s.mode === 'specific') askAmount();
      else go('card');
    }, 950);
  }

  function press(k) {
    if (['approved', 'end', 'card'].includes(s.view)) return;
    const v = VIEWS[s.view];
    if (k === 'no') go('home');
    else if (k === 'del') { s.input = s.input.slice(0, -1); render(); }
    else if (k === 'ok') v.ok?.();
    else if (v.key) v.key(k);
    else if (v.max && /\d/.test(k)) {
      if (s.view === 'count') s.input = k;
      else if (s.input.length < v.max && !(s.input === '' && k === '0')) s.input += k;
      render();
    }
  }

  function screenHTML({ title, lines, foot, stack, list, tap, mark }) {
    const row = (l, i) => (Array.isArray(l) ? `<div class="screen__row ${mark === i ? 'screen__row--mark' : ''}"><span>${l[0]}</span><span>${l[1]}</span></div>` : `<div ${mark === i ? 'class="screen__row--mark"' : ''}>${l}</div>`);
    const center = foot && (foot.length === 1 || stack);
    const bar = foot
      ? `<div class="screen__bar ${center ? 'screen__bar--center' : ''}">${stack ? `<span>${foot.join('<br>')}</span>` : foot.map((f) => `<span>${f}</span>`).join('')}</div>`
      : '';
    return `<div class="screen__bar screen__bar--center ${mark === 'title' ? 'screen__bar--mark' : ''}">${title}</div><div class="screen__body ${list ? 'screen__body--list' : 'screen__body--center'}">${lines.map(row).join('')}${tap ? TAP : ''}</div>${bar}`;
  }

  function render(message) {
    const v = VIEWS[s.view];
    const spec = { ...v, title: read(v.title), lines: v.body() };
    document.body.dataset.view = s.view;
    $('screen').innerHTML = screenHTML(spec);
    $('screen').setAttribute('aria-label', [spec.title, ...spec.lines.flat(), ...(v.foot || [])].join('. '));
    const hint = $('hint');
    const text = message || read(v.hint);
    if (hint.textContent !== text) {
      hint.textContent = text;
      hint.classList.remove('hint--new');
      void hint.offsetWidth;
      hint.classList.add('hint--new');
    }
    const next = v.next();
    document.querySelectorAll('.key').forEach((b) => b.classList.toggle('key--next', b.dataset.key === next));
    renderSteps(read(v.step));
    renderDock();
    renderReceipt();
    placeHint();
    $('restart').disabled = s.view === 'total' && !s.input;
  }

  // El globo se alinea con lo que hay que tocar: la tecla guía, la tarjeta, la pantalla o el teclado.
  function placeHint() {
    const target = document.querySelector('.key--next')
      || (s.view === 'approved' ? $('screen') : $('keys'));
    const box = target.getBoundingClientRect();
    const pos = $('pos').getBoundingClientRect();
    $('hint').style.setProperty('--y', `${box.top + box.height / 2 - pos.top}px`);
  }

  function renderSteps(now) {
    const each = s.mode === 'specific';
    const steps = [
      ['Monto', s.total ? money(s.total) : ''],
      ['Personas', s.n ? `${s.n} pagan` : ''],
      ['División', { equal: 'Iguales', specific: 'Exactos' }[s.mode] || ''],
      ['Propina', each ? 'Varía' : now > 3 ? s.tipName : ''],
      ['Pagos', now >= 4 ? `${s.paid.length} de ${s.n}` : ''],
    ];
    $('steps').innerHTML = steps.map(([name, value], i) => {
      const state = i < now ? 'step--done' : i === now ? 'step--now' : '';
      const canGo = i < now && i < 4 && !(i === 3 && each) && s.view !== 'approved';
      const attrs = canGo ? `aria-label="Cambiar ${name.toLowerCase()}: ${value}"` : 'disabled';
      return `<li ${i === now ? 'aria-current="step"' : ''}><button class="step ${state}" type="button" data-i="${i}" ${i === now ? `style="--fill: ${i === 4 ? Math.max(s.paid.length / s.n, 0.08) : 0.5}"` : ''} ${attrs}><span class="step__name">${name}</span>${value ? `<b>${value}</b>` : ''}</button></li>`;
    }).join('');
  }

  function renderDock() {
    const dock = $('dock');
    const busy = ['card', 'approved', 'end'].includes(s.view);
    $('keys').inert = busy;
    dock.hidden = !busy;
    if (s.view === 'approved') return;
    if (s.view === 'card') {
      dock.innerHTML = `<button class="card" type="button" data-act="pay" style="--tone: var(--c-card-${TONES[s.paid.length]})"><span class="card__action">Pagar ${money(due())}</span><span class="card__name">${who()}</span></button>`;
    } else if (s.view === 'end') {
      const other = s.mode === 'equal' ? 'específicos' : 'iguales';
      dock.innerHTML = `<a class="dock__btn" href="#proceso">Ver cómo se hizo</a><button class="dock__btn dock__btn--second" type="button" data-act="other">Probar montos ${other}</button>`;
    } else {
      dock.innerHTML = '';
    }
  }

  function renderReceipt() {
    const equal = s.mode === 'equal';
    const tips = equal ? s.tip : s.view === 'end' ? sum() - s.total : 0;
    const left = equal ? s.total + s.tip - sum() : s.left;
    const row = (a, b, mod = '') => `<div class="receipt__row ${mod}">${a.toUpperCase().padEnd(8)}: ${b}</div>`;
    const done = s.view === 'end';
    $('receipt').innerHTML = [
      `<div class="receipt__head"><span class="receipt__store">RESTAURANTE</span><br>DIVISION DE CUENTA<br>MESA 12<br>${s.date}</div><div class="receipt__gap"></div>`,
      row('Cuenta', money(s.total || typed())),
      tips ? row('Propina', money(tips)) : '',
      ...s.paid.map((p, i) => row(NAMES[i], money(p), i >= printed ? 'receipt__row--new' : '')),
      s.total ? row(left ? 'Falta' : 'Total', money(left || sum()), 'receipt__row--sum') : '',
      done ? '<div class="receipt__foot">APROBADO<br>COPIA CLIENTE</div>' : '',
    ].join('');
    printed = s.paid.length;
  }

  // Pantallas fijas del relato
  const STILLS = {
    last: { title: 'PAGO 3 DE 3', tap: true, foot: ['0-OTRO MEDIO DE PAGO'], lines: ['$44.000', 'OPERE TARJETA'] },
    rejected: { title: 'VENTA CREDITO', foot: ['BOTON VERDE', 'PARA CONTINUAR'], stack: true, lines: ['RECHAZADO (XX)'] },
    other: { title: 'OTRO MEDIO DE PAGO', foot: ['ROJO: NO', 'VERDE: SI'], lines: ['MONTO: $44.000', '&nbsp;', '¿CONTINUAR PAGO?'] },
    limit: { title: 'PAGO 1 DE 4', foot: ['ROJO: NO', 'VERDE: SI'], lines: ['INGRESE MONTO:', '$2.500', 'RESTANTE: $97.500', '¿CONTINUAR PAGO?'] },
  };
  document.querySelectorAll('[data-screen]').forEach((el) => { el.innerHTML = screenHTML(STILLS[el.dataset.screen]); });

  $('keys').innerHTML = KEYS.map((k, i) => {
    const icon = ICON[k] && `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
    return `<button class="key ${icon ? `key--${k}` : ''}" type="button" style="--row: ${Math.floor(i / 3)}" data-key="${k}" ${LABEL[k] ? `aria-label="${LABEL[k]}"` : ''}>${icon || `<span>${k}</span>`}</button>`;
  }).join('');

  $('keys').addEventListener('click', (e) => {
    const b = e.target.closest('.key');
    if (b) press(b.dataset.key);
  });
  $('dock').addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act) ({ pay, other: startOther })[act]();
  });
  $('steps').addEventListener('click', (e) => {
    const b = e.target.closest('.step:enabled');
    if (b) back(Number(b.dataset.i));
  });
  $('restart').addEventListener('click', start);

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = /^\d$/.test(e.key) ? e.key : { Backspace: 'del', Escape: 'no', Enter: 'ok' }[e.key];
    if (!k || (k === 'ok' && e.target.closest('button, a'))) return;
    e.preventDefault();
    if (k === 'ok' && s.view === 'card') pay();
    else press(k);
  });

  start();
  window.addEventListener('resize', placeHint);
  document.fonts?.ready.then(placeHint);
})();
