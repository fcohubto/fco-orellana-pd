// Oliva Pedidos: un pedido avanza por el panel hasta quedar terminado.
import { $, renderSteps, onStep, say, pointTo } from './estudio.js';

const DAY = 864e5;
const TRACK = ['Llegó el pedido', 'OC o factura', 'Material', 'Producción', 'Cobro y despacho'];
const GROUPS = { 1: 'Falta OC o factura', 2: 'Falta material', 3: 'En producción', 4: 'Por cobrar o despachar' };

// stage: paso que falta hacer, de 1 (OC o factura) a 4 (cobro y despacho); 5 es terminado.
const ORDERS = [
  { id: 48, client: 'Maestranza Los Aromos', what: 'Fresa de micrograno de 12 mm, 4 filos', qty: '20 unidades', days: 12, from: 'WhatsApp', oc: '4521', bill: '1052', stage: 1 },
  { id: 47, client: 'Envases del Maipo', what: 'Afilado de cuchillas de 250 mm', qty: '6 unidades', days: 0, from: 'Teléfono', oc: '318', bill: '1053', stage: 1 },
  { id: 46, client: 'Tornería San Gabriel', what: 'Brocas de 8 mm', days: 8, stage: 2 },
  { id: 44, client: 'Metalúrgica Andes', what: 'Discos de sierra HSS', days: 5, stage: 3 },
  { id: 43, client: 'Forjados Norte', what: 'Escariador helicoidal', days: 3, stage: 4 },
];
const NOTES = [['Envases del Maipo', 'afilado 6 cuchillas'], ['Maestranza Los Aromos', '20 fresas de 12 mm'], ['Tornería San Gabriel', '4 brocas de 8 mm'], ['Metalúrgica Andes', '10 discos de sierra']];

const panel = $('panel');
const date = (days = 0) => new Date(Date.now() + days * DAY).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit' });
const number = (id) => `N° ${String(id).padStart(4, '0')}`;


/* ── Estado ── */

let turn = 0;
let s;
const fresh = () => ({ view: 'list', stage: 1, oc: null, material: '', billed: false, paid: false, sent: false });
const order = () => ORDERS[turn % 2];

const ACTIONS = {
  list() { s.view = 'list'; },
  open() { s.view = 'order'; },
  oc() { s.oc = true; s.stage = 2; },
  noOc() { s.oc = false; s.stage = 2; },
  stock() { s.material = 'stock'; s.stage = 3; },
  buy() { s.material = 'buying'; },
  arrived() { s.material = 'bought'; s.stage = 3; },
  made() { s.stage = 4; },
  bill() { s.billed = true; },
  paid() { s.paid = true; },
  sent() { s.sent = true; },
};

function act(name) {
  ACTIONS[name]();
  if (s.paid && s.sent) s.stage = 5;
  update();
}

function goBack(step) {
  const { oc, material } = s;
  s = fresh();
  if (step > 0) Object.assign(s, { view: 'order', stage: step });
  if (step > 1) s.oc = oc;
  if (step > 2) s.material = material;
  update();
}

function restart() {
  turn += 1;
  s = fresh();
  update();
}


/* ── Piezas del panel ── */

const action = (name, label, main) => `<button class="action ${main ? 'action--main' : ''}" type="button" data-act="${name}">${label}</button>`;
const check = (label) => `<span class="next__check"><span aria-hidden="true">✓</span>${label}</span>`;
const next = (tag, title, text, actions) => `<section class="next"><${tag} class="next__title" ${tag === 'h2' ? 'tabindex="-1" data-focus' : ''}>${title}</${tag}><p>${text}</p><div class="next__actions">${actions}</div></section>`;

function row(o, tag) {
  const mine = tag === 'button' && o === order();
  const due = o.days ? `<span class="row__due row__due--set">Vence en ${o.days} días</span>` : '<span class="row__due">Sin plazo</span>';
  return `<${tag} class="row ${mine ? 'row--next' : ''}" ${tag === 'button' ? `type="button" data-order="${o.id}"` : ''}><span class="row__num">${number(o.id)}</span><span class="row__client">${o.client}</span><span class="row__what">${o.what}</span>${due}</${tag}>`;
}
const rows = (orders, tag) => `<ul class="rows">${orders.map((o) => `<li class="rows__item">${row(o, tag)}</li>`).join('')}</ul>`;


/* ── Pantallas ── */

const bar = `<div class="panel__bar"><span class="panel__brand">Creacort</span><span class="panel__tab panel__tab--on">Pedidos</span><span class="panel__tab">Facturas</span><span class="panel__tab">Avisos</span><span class="panel__user">Dueño</span></div>`;

function listView() {
  const groups = Object.entries(GROUPS).map(([stage, name]) => ({
    name,
    orders: ORDERS.filter((o) => (o === order() ? s.stage : o.stage) === Number(stage)),
  }));
  const tally = groups.map((g) => `<div class="tally__item"><span class="tally__num">${g.orders.length}</span>${g.name}</div>`).join('');
  const lists = groups.filter((g) => g.orders.length).map((g) => `<section class="group"><h3 class="group__title">${g.name}</h3>${rows(g.orders, 'button')}</section>`).join('');
  return `<h2 class="panel__title" tabindex="-1" data-focus>Pedidos</h2><div class="tally">${tally}</div>${lists}`;
}

function orderView() {
  const o = order();
  const facts = [
    o.from,
    s.oc ? `OC ${o.oc}` : 'Sin OC',
    { stock: 'Hay stock', bought: 'Comprado' }[s.material],
    'Pega terminada',
    'Terminado',
  ];
  const track = TRACK.map((name, i) => {
    const state = i < s.stage ? 'done' : i === s.stage ? 'now' : 'todo';
    const fact = { done: facts[i], now: 'Paso actual', todo: '' }[state];
    return `<li class="track__step track__step--${state}" ${state === 'now' ? 'aria-current="step"' : ''}><span class="track__num"><b>${i + 1}</b></span><span class="track__name">${name}</span><span class="track__fact">${fact}</span></li>`;
  }).join('');
  const { title, text, actions } = todo();
  return `<button class="panel__back" type="button" data-act="list">← Todos los pedidos</button>
    <div class="panel__head"><h2 class="panel__title">${o.client}</h2><p>${number(o.id)}</p></div>
    <dl class="facts"><div class="facts__item"><dt>Qué se pide</dt><dd>${o.what}</dd></div><div class="facts__item"><dt>Cantidad</dt><dd>${o.qty}</dd></div><div class="facts__item"><dt>Plazo</dt><dd>${o.days ? `${date(o.days)}, en ${o.days} días` : 'Sin plazo'}</dd></div></dl>
    <ol class="track" aria-label="Avance del pedido">${track}</ol>
    ${next('h2', title, text, actions)}`;
}

// Lo que falta en el pedido: título, texto, botones e instrucción de la demo.
function todo() {
  const { bill } = order();
  if (s.stage === 1) return {
    title: 'Siguiente paso: OC o factura',
    text: '¿Llegó la orden de compra del cliente?',
    actions: action('oc', 'Llegó la OC del cliente', true) + action('noOc', 'Sin OC: se factura directo'),
    hint: 'El respaldo del pedido: elige cuál llegó',
  };
  if (s.stage === 2 && s.material === 'buying') return {
    title: 'Siguiente paso: que llegue el material',
    text: 'Compra registrada. Cuando llegue, pasa a producción.',
    actions: action('arrived', 'Llegó el material', true),
    hint: 'La compra viene en camino: márcala cuando llegue',
  };
  if (s.stage === 2) return {
    title: 'Siguiente paso: material',
    text: '¿Hay stock para hacer el pedido o hay que comprar?',
    actions: action('stock', 'Hay stock', true) + action('buy', 'Hay que comprar'),
    hint: 'Lo que se necesita para fabricar: revisa si hay',
  };
  if (s.stage === 3) return {
    title: 'Siguiente paso: hacer la pega',
    text: `Material ${s.material === 'bought' ? 'comprado' : 'desde stock'}. Cuando el trabajo esté listo, márcalo.`,
    actions: action('made', 'Pega terminada', true),
    hint: 'El trabajo en el taller: márcalo al terminar',
  };
  if (s.stage === 5) return {
    title: 'Pedido terminado',
    text: `Cobrado y despachado el ${date()}.`,
    actions: check('Cobrado') + check('Despachado'),
    hint: 'Pedido listo, sin buscar en el cuaderno',
    link: '<a class="hint__link" href="#proceso">Ver cómo se hizo</a>',
  };
  const pay = s.billed ? action('paid', `Marcar cobrada la factura N°\u00a0${bill}`, true) : action('bill', 'Facturar', true);
  let hint = 'El cierre: despacha y cobra';
  if (s.paid) hint = 'Ya está cobrado: falta despacharlo';
  else if (s.billed) hint = 'La factura: márcala cuando la paguen';
  else if (s.sent) hint = 'Ya salió: falta facturarlo';
  return {
    title: 'Siguiente paso: despachar y cobrar',
    text: 'Pueden ir en cualquier orden.',
    actions: (s.paid ? check('Cobrado') : pay) + (s.sent ? check('Despachado') : action('sent', 'Marcar despachado', true)),
    hint,
  };
}

function listHint() {
  const { client } = order();
  return s.stage === 1 ? `Preguntan por ${client}: abre su pedido` : `${client} está aquí: ábrelo para seguir`;
}

function steps() {
  const closing = s.paid + s.sent;
  return [
    { name: 'Buscar', value: number(order().id) },
    { name: 'Orden', value: s.oc ? `OC ${order().oc}` : 'Sin OC' },
    { name: 'Material', value: s.material === 'bought' ? 'Compra' : 'Stock' },
    { name: 'Taller', value: 'Listo' },
    { name: 'Cierre', value: `${closing} de 2`, fill: closing / 2 },
  ].map((step, i) => ({ ...step, back: true, value: i < s.stage && (i || s.view === 'order' || s.stage > 1) || (i === 4 && s.stage === 4) ? step.value : '' }));
}


/* ── Dibujo ── */

function render() {
  const list = s.view === 'list';
  const now = list && s.stage === 1 ? 0 : s.stage;
  panel.innerHTML = `${bar}<div class="panel__main">${list ? listView() : orderView()}</div>`;
  showTarget();
  renderSteps(steps(), now);
  $('restart').disabled = now === 0;
  if (list) say(listHint());
  else say(todo().hint, todo().link);
  placeHint();
}

// Al rehacer la pantalla, el foco pasa al título para poder seguir con teclado.
function update() {
  render();
  panel.querySelector('[data-focus]').focus({ preventScroll: true });
}

function showTarget() {
  const target = panel.querySelector('.row--next, .next');
  panel.scrollTop = 0;
  panel.scrollTop = Math.max(0, target.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom + 20);
}

// En la lista el globo va sobre la fila; en el pedido, a la derecha de los botones.
function placeHint() {
  const view = panel.getBoundingClientRect();
  const list = s.view === 'list';
  const box = panel.querySelector(list ? '.row--next' : '.next__actions').getBoundingClientRect();
  if (list) pointTo(box.right - 16, box.top - 10, 'top');
  else pointTo(box.right + 20, box.top + box.height / 2, 'right');
  $('hint').classList.toggle('hint--away', box.bottom < view.top + 8 || box.top > view.bottom - 8);
}


/* ── Piezas fijas ── */

$('sheet').innerHTML = `<p class="sheet__head"><span>Trabajos</span><span>${date()}</span></p>${NOTES.map(([client, what]) => `<p class="sheet__note"><span>${client}</span><span>${what}</span></p>`).join('')}`;

const STILLS = {
  pega: next('h4', 'Siguiente paso: hacer la pega', 'Material desde stock. Cuando el trabajo esté listo, márcalo.', '<span class="action action--main">Pega terminada</span>'),
  plazo: rows([ORDERS[1], ORDERS[0]], 'div'),
};
document.querySelectorAll('[data-still]').forEach((el) => { el.innerHTML = STILLS[el.dataset.still]; });


/* ── Eventos ── */

panel.addEventListener('click', (e) => {
  const button = e.target.closest('[data-act]');
  const picked = e.target.closest('[data-order]');
  if (button) act(button.dataset.act);
  else if (picked && Number(picked.dataset.order) === order().id) act('open');
  else if (picked) say(`Ese es otro cliente: busca ${order().client}`);
});
panel.addEventListener('scroll', placeHint, { passive: true });
onStep(goBack);
$('restart').addEventListener('click', restart);
addEventListener('resize', placeHint);

s = fresh();
render();
document.fonts.ready.then(render);
