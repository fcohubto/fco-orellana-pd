import { $, renderSteps, onStep, say } from './estudio.js';
import { money, mountTerminal, markKey, aimHint, screenHTML } from './terminal.js';

const AMOUNT = 5000;
const TIP = 500;
const NO_PIN = 20000;
const TIPS = [0, 10, 15];
const WAIT = 850;

const OLD_MENU = ['1.VISA-MC-AMEX-DINERS', '2.REDCOMPRA', '3.COMERCIO', '4.TECNICO'];
const HOME = { title: 'TRANSBANK', foot: ['0. MENU-OTRAS VENTAS'], lines: ['INGRESE MONTO', '$0'] };
const BUSY = 'El POS avanza solo: espera';

let s;
let timer;

const typed = () => Number(s.input || 0);
const tipList = (n) => TIPS.map((t, i) => `${i + 1}. ${t}% - ${money(Math.round(n * t / 100))}`);

/* Siguiente tecla para escribir n: sus dígitos en orden y después el botón verde. */
const nextDigit = (n) => (String(n).startsWith(s.input) && s.input !== String(n) ? String(n)[s.input.length] : 'ok');

/* Piezas que se repiten en las ventas. Cada una es una pantalla del POS. */
const wait = (screen) => ({ ...screen, hint: BUSY, wait: true });
const choose = (key, hint, screen) => ({ ...screen, hint, next: () => key, key: (k) => k === key && advance() });
const card = (screen) => ({ ...screen, card: true, tap: true, hint: 'Paga con crédito: toca la tarjeta' });
const amount = (title, label) => [
  {
    title, lines: () => [label, '$0'],
    hint: `Escribe el monto: ${money(AMOUNT)}`, next: () => nextDigit(AMOUNT),
    key(k) { if (/[1-9]/.test(k)) { advance(); s.input = k; render(); } },
  },
  {
    title, lines: () => [label, money(typed())], max: 5,
    hint: () => (nextDigit(AMOUNT) === 'ok' ? 'Monto listo: presiona el botón verde' : `Escribe el monto: ${money(AMOUNT)}`),
    next: () => nextDigit(AMOUNT),
    ok() {
      if (!typed()) return;
      if (typed() >= NO_PIN) { s.input = ''; render(`Venta sin clave: menos de ${money(NO_PIN)}`); return; }
      s.amount = typed();
      advance();
    },
  },
];

const BEFORE = [
  choose('1', 'Paga con crédito: presiona 1', { title: 'TRANSBANK', list: true, lines: OLD_MENU }),
  ...amount('VENTA CREDITO', 'INGRESE MONTO:'),
  {
    title: 'VENTA CREDITO', list: true, max: 5,
    lines: () => [['MONTO:', money(s.amount)], '&nbsp;', 'INGRESE PROPINA:', money(typed())],
    hint: () => (nextDigit(TIP) === 'ok' ? 'Propina lista: presiona el botón verde' : `Calcula el 10% y escríbelo: ${money(TIP)}`),
    next: () => nextDigit(TIP),
    ok() { s.tip = typed(); advance(); },
  },
  card({ lines: () => [money(s.amount + s.tip), 'OPERE TARJETA'] }),
  wait({ lines: ['VISA CREDITO'] }),
  wait({ lines: ['ENTREGUE EQUIPO', 'AL CLIENTE'] }),
  choose('1', 'Comprobante del cliente: presiona 1', { title: 'VENTA CREDITO', lines: ['¿DESEA IMPRIMIR', 'COMPROBANTE DE', 'VENTA CLIENTE?', ['1.SI', '2.NO']] }),
  wait({ title: 'VENTA CREDITO', lines: [], foot: ['CONECTANDO...'] }),
  wait({ title: 'VENTA CREDITO', lines: [], foot: ['ESPERANDO RESPUESTA...'] }),
  wait({ title: 'VENTA CREDITO', lines: ['APROBADO (00)'] }),
  wait({ title: 'VENTA CREDITO', lines: ['IMPRIMIENDO...'], slip: true }),
  wait({ lines: ['ENTREGUE EQUIPO AL', 'COMERCIO'], slip: true }),
  choose('1', 'Comprobante del comercio: presiona 1', { title: 'VENTA CREDITO', lines: ['¿DESEA IMPRIMIR', 'COMPROBANTE DE', 'VENTA COMERCIO?', ['1.SI', '2.NO']] }),
  wait({ title: 'VENTA CREDITO', lines: ['IMPRIMIENDO...'], slip: true }),
];

const AFTER = [
  ...amount('TRANSBANK', 'INGRESE MONTO'),
  {
    title: 'INGRESE PROPINA', list: true,
    lines: () => [['MONTO:', money(s.amount)], ...tipList(s.amount), '4. OTRO MONTO'],
    hint: '10% de propina: presiona 2', next: () => '2',
    key(k) {
      const t = TIPS[Number(k) - 1];
      if (t === undefined) return;
      s.tip = Math.round(s.amount * t / 100);
      advance();
    },
  },
  card({ title: 'TRANSBANK', lines: () => [money(s.amount + s.tip), 'OPERE TARJETA'] }),
  choose('1', 'Reconoció el crédito: presiona 1', { title: 'VENTA CREDITO', lines: ['¿DESEA IMPRIMIR', 'COMPROBANTE DE', 'VENTA?'], foot: ['1.SI', '2.NO'] }),
  wait({ title: 'VENTA CREDITO', lines: ['CONECTANDO...'] }),
  wait({ title: 'VENTA CREDITO', lines: ['ESPERANDO', 'RESPUESTA...'] }),
  wait({ title: 'VENTA CREDITO', lines: ['APROBADO', 'IMPRIMIENDO'], slip: true }),
  wait({ title: 'VENTA CREDITO', lines: ['APROBADO'], foot: ['ENTREGUE EQUIPO', 'AL COMERCIO'], stack: true, slip: true }),
  choose('ok', 'Lo dice la pantalla: presiona el botón verde', { title: 'VENTA CREDITO', lines: ['APROBADO'], foot: ['BOTON VERDE', 'PARA CONTINUAR'], stack: true }),
  choose('1', 'Comprobante del comercio: presiona 1', { title: 'VENTA CREDITO', lines: ['¿DESEA IMPRIMIR', 'COMPROBANTE DE', 'VENTA COMERCIO?'], foot: ['1.SI', '2.NO'] }),
  wait({ title: 'VENTA CREDITO', lines: ['IMPRIMIENDO'], slip: true }),
];

const BACKUP = [
  { ...card({ title: 'TRANSBANK', lines: [money(AMOUNT + TIP), 'OPERE TARJETA'] }), hint: 'Esta tarjeta va a fallar: tócala igual' },
  choose('1', 'No la reconoció: elige crédito con el 1', { title: 'TRANSBANK', list: true, lines: OLD_MENU, old: true }),
];

const SALES = [
  { name: 'POS de antes', scenes: BEFORE, old: true, end: { title: 'TRANSBANK', list: true, lines: OLD_MENU }, done: () => `Venta lista: ${BEFORE.length} pantallas` },
  { name: 'POS nuevo', scenes: AFTER, end: HOME, done: () => `La misma venta: ${AFTER.length} pantallas` },
  { name: 'Si falla', scenes: BACKUP, view: 'pause', end: { title: 'VENTA CREDITO', tap: true, lines: [money(AMOUNT + TIP), 'OPERE TARJETA'] }, done: () => 'La venta sigue: mismo monto' },
];

const DOCK = [
  '<button class="dock__btn" type="button" data-sale="1">Repetirla en el POS nuevo</button>',
  '<button class="dock__btn" type="button" data-sale="2">Ver qué pasa si no la reconoce</button><a class="dock__btn dock__btn--second" href="#proceso">Ver cómo se hizo</a>',
  '<a class="dock__btn" href="#proceso">Ver cómo se hizo</a><button class="dock__btn dock__btn--second" type="button" data-sale="0">Volver al POS de antes</button>',
];

const sale = () => SALES[s.sale];
const scene = () => sale().scenes[s.at];
const ended = () => s.at === sale().scenes.length;
const read = (v) => (typeof v === 'function' ? v() : v);

function start(n = 0) {
  clearTimeout(timer);
  s = { sale: n, at: 0, input: '', amount: 0, tip: 0 };
  render();
}

function advance() {
  clearTimeout(timer);
  s.at += 1;
  s.input = '';
  render();
  if (!ended() && scene().wait) timer = setTimeout(advance, WAIT);
}

function tapCard() {
  if (ended() || !scene().card) return;
  $('dock').querySelector('.card').classList.add('card--paying');
  clearTimeout(timer);
  timer = setTimeout(advance, 450);
}

function press(k) {
  if (ended() || scene().wait) return;
  const now = scene();
  if (now.card) { if (k === 'ok') tapCard(); }
  else if (k === 'no') start(s.sale);
  else if (k === 'del') { s.input = s.input.slice(0, -1); render(); }
  else if (now.key) now.key(k);
  else if (k === 'ok') now.ok();
  else if (/\d/.test(k) && s.input.length < now.max && !(s.input === '' && k === '0')) { s.input += k; render(); }
}

function render(message) {
  const now = ended() ? sale().end : scene();
  const spec = { ...now, lines: read(now.lines) };
  document.body.dataset.view = ended() ? sale().view || 'end' : now.slip ? 'approved' : '';
  $('screen').classList.toggle('screen--old', Boolean(sale().old || now.old));
  $('screen').innerHTML = screenHTML(spec);
  $('screen').setAttribute('aria-label', [spec.title, ...spec.lines.flat(), ...(spec.foot || [])].filter((l) => l && l !== '&nbsp;').join('. '));
  say(message || (ended() ? sale().done() : read(now.hint)));
  markKey(ended() || !now.next ? '' : now.next());
  renderSteps(stepList(), s.sale);
  renderDock();
  renderTally();
  placeHint();
  $('restart').disabled = s.sale === 0 && s.at === 0;
}

/* Pantallas vistas de una venta: las anteriores quedan completas. */
function seen(n) {
  if (n !== s.sale) return n < s.sale ? SALES[n].scenes.length : 0;
  return Math.min(s.at + 1, sale().scenes.length);
}

function stepList() {
  return SALES.map(({ name, scenes }, n) => ({
    name,
    value: n < s.sale ? `${scenes.length} pantallas` : '',
    fill: n === s.sale ? s.at / scenes.length : 0,
    back: true,
  }));
}

function renderDock() {
  const dock = $('dock');
  const pays = !ended() && scene().card;
  $('keys').inert = ended() || pays || scene().wait === true;
  dock.hidden = !(ended() || pays);
  if (ended()) dock.innerHTML = DOCK[s.sale];
  else if (pays) dock.innerHTML = '<button class="card" type="button" data-act="pay"><span class="card__action">Acercar la tarjeta</span><span class="card__name">Crédito</span></button>';
  else dock.innerHTML = '';
}

function renderTally() {
  $('tally').innerHTML = SALES.slice(0, 2).map(({ name, scenes }, n) => {
    const count = seen(n);
    const tiles = scenes.map((_, i) => `<i class="tile ${n ? 'tile--alt' : ''} ${i < count ? '' : 'tile--off'}"></i>`).join('');
    return `<div class="tally__group"><p class="tally__name">${name}</p><p class="tally__count">${count === scenes.length ? count : `${count} de ${scenes.length}`} pantallas</p><div class="tally__tiles" aria-hidden="true">${tiles}</div></div>`;
  }).join('');
}

function placeHint() {
  aimHint(ended() || scene().wait ? $('screen') : $('keys'));
}

// Pantallas fijas del relato
const STILLS = {
  startOld: { title: 'TRANSBANK', list: true, lines: OLD_MENU },
  start: HOME,
  tipOld: { title: 'VENTA', list: true, lines: [['MONTO:', '$10.000'], '&nbsp;', 'INGRESE PROPINA:', '$1.000'] },
  tip: { title: 'VENTA', list: true, lines: [['MONTO:', '$10.000'], ...tipList(10000), '4. OTRO MONTO'] },
  feesOld: { title: '&nbsp;', list: true, lines: ['1.SIN CUOTAS', '2.CON CUOTAS'] },
  fees: { title: 'VENTA CREDITO', list: true, lines: ['1. SIN CUOTAS', '2. 3 CUOTAS', '3. 6 CUOTAS', '4. 12 CUOTAS', '5. OTRO'] },
  doneOld: { title: 'VENTA', lines: ['APROBADO'] },
  done: { title: 'VENTA', lines: ['APROBADO (00)', 'IMPRIMIENDO'], foot: ['ENTREGUE EQUIPO', 'AL COMERCIO'], stack: true },
};
document.querySelectorAll('[data-screen]').forEach((el) => { el.innerHTML = screenHTML(STILLS[el.dataset.screen]); });

mountTerminal(press);
$('dock').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act], [data-sale]');
  if (!b) return;
  if (b.dataset.act) tapCard();
  else start(Number(b.dataset.sale));
});
onStep(start);
$('restart').addEventListener('click', () => start());

start();
window.addEventListener('resize', placeHint);
document.fonts?.ready.then(placeHint);
