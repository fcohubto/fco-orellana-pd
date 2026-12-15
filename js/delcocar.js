// Delcocar: de una publicación de Instagram a la cotización por WhatsApp.
import { $, renderSteps, onStep, say, pointTo } from './estudio.js';

const IMG = '../media/delcocar/';
const MESSAGE = 'Hola Delcocar, quiero cotizar';

const SLIDES = [
  ['post-1', 'Un Nissan Tiida negro con el frente destrozado y el texto: ¿Tu auto tiene un golpe así?'],
  ['post-2', 'Así llegó: el Tiida con el capó doblado y el parachoques desarmado.'],
  ['post-3', 'Así quedó: el mismo auto reparado y pintado.'],
  ['post-4', 'Ahora, cotiza el tuyo: un teléfono con un mensaje de WhatsApp.'],
];
const REPAIRED = 2;

const CARS = [
  { id: 'versa', name: 'Nissan Versa', damage: 'Golpe frontal: tapabarro y parachoques', focus: '60% 50%' },
  { id: 'duster', name: 'Renault Duster', damage: 'Golpe lateral: puerta y tapabarro traseros', focus: '35% 50%' },
];

const SAVED = [['cotiza', 'Cotiza'], ['garantia', 'Garantía'], ['ubicacion', 'Ubicación']];

const ORIGIN = {
  post: 'Publicación real. El auto lo reparó Delcocar.',
  profile: 'Perfil recreado, con sus enlaces reales.',
  site: 'Sitio recreado. Sus imágenes se hicieron con IA, mientras llegan fotos reales.',
  chat: 'Simulación: no se envía ningún mensaje.',
};
const STEP = { post: 0, profile: 0, site: 1, chat: 2 };

const screen = $('screen');
const icon = (path) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const ICONS = {
  heart: icon('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 0 0 0-7.8z"/>'),
  comment: icon('<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.7A8.4 8.4 0 1 1 21 11.5z"/>'),
  share: icon('<path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4z"/>'),
  next: icon('<path d="m9 18 6-6-6-6"/>'),
  back: icon('<path d="m15 18-6-6 6-6"/>'),
  link: icon('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7L12 5"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 19"/>'),
  drag: icon('<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="M3 12h18"/>'),
  menu: icon('<path d="M4 7h16M4 12h16M4 17h16"/>'),
};


/* ── Estado ── */

let turn = 0;
let s;
const fresh = () => ({ view: 'post', slide: 0, compared: false, direct: false, sent: false });
const car = () => CARS[turn % CARS.length];

function go(view) {
  s.view = view;
  if (view !== 'chat') s.sent = false;
  render();
  screen.querySelector('[data-focus]').focus({ preventScroll: true });
}

const ACTIONS = {
  next() { slideTo(s.slide + 1); },
  prev() { slideTo(s.slide - 1); },
  post() { s.slide = 0; go('post'); },
  profile() { go('profile'); },
  site() { s.compared = false; go('site'); },
  direct() { s.direct = true; go('chat'); },
  quote() { s.direct = false; go('chat'); },
  send() { s.sent = true; go('chat'); },
};

function goBack(step) {
  ACTIONS[step === 0 ? 'post' : 'site']();
}

function restart() {
  turn += 1;
  s = fresh();
  go('post');
}


/* ── Pantallas ── */

const logo = (size) => `<img class="logo-mark logo-mark--${size}" src="${IMG}logo.webp" width="160" height="160" alt="">`;
const title = 'tabindex="-1" data-focus';

const VIEWS = {
  post: () => `<div class="ig">
    <button class="ig__account" type="button" data-act="profile" data-focus aria-label="Ver el perfil de delcocar.cl">${logo('sm')}<span>delcocar.cl</span></button>
    <div class="ig__media">
      <ul class="ig__slides" id="slides" tabindex="0" aria-label="Publicación de cuatro imágenes">${SLIDES.map(([file, alt]) => `<li><img src="${IMG}${file}.webp" width="720" height="960" alt="${alt}"></li>`).join('')}</ul>
      <button class="ig__arrow ig__arrow--prev" type="button" data-act="prev" aria-label="Imagen anterior">${ICONS.back}</button>
      <button class="ig__arrow ig__arrow--next" type="button" data-act="next" aria-label="Imagen siguiente">${ICONS.next}</button>
    </div>
    <div class="ig__bar" aria-hidden="true">${ICONS.heart}${ICONS.comment}${ICONS.share}<span class="ig__dots">${SLIDES.map(() => '<i></i>').join('')}</span></div>
    <p class="ig__copy"><b>delcocar.cl</b> Este Nissan Tiida llegó con el frente hundido, el capó doblado y el parachoques fuera de su lugar.</p>
  </div>`,

  profile: () => `<div class="ig">
    <div class="ig__top"><button class="ig__back" type="button" data-act="post" aria-label="Volver a la publicación">${ICONS.back}</button><b>delcocar.cl</b></div>
    <div class="bio">${logo('lg')}<div><h2 class="bio__name" ${title}>Delcocar</h2><p class="bio__soft">Taller de reparación de vehículos</p></div></div>
    <p class="bio__text">Cotiza por WhatsApp 👇</p>
    <ul class="bio__links">
      <li><button class="bio__link" type="button" data-act="direct">${ICONS.link}delcocar.cl/whatsapp</button></li>
      <li><button class="bio__link" type="button" data-act="site">${ICONS.link}www.delcocar.cl</button></li>
    </ul>
    <ul class="bio__saved" aria-hidden="true">${SAVED.map(([file, name]) => `<li><img src="${IMG}destacada-${file}.webp" alt="">${name}</li>`).join('')}</ul>
    <ul class="bio__grid" aria-hidden="true">${['carrusel-7', 'carrusel-6', 'carrusel-1'].map((file) => `<li><img src="${IMG}${file}.webp" alt=""></li>`).join('')}</ul>
  </div>`,

  site: () => {
    const { id, name, damage, focus } = car();
    return `<div class="site">
    <header class="site__hero">
      <div class="site__nav" aria-hidden="true">${logo('md')}${ICONS.menu}</div>
      <h2 class="site__title" ${title}>Desabolladura y pintura automotriz</h2>
    </header>
    <section class="site__work">
      <h3 class="site__title site__title--dark">Antes y después</h3>
      <div class="compare" id="compare" style="--focus: ${focus}">
        <div class="compare__side"><img src="${IMG}${id}-antes.webp" width="800" height="447" alt="${name} con el golpe. Imagen hecha con IA."><span class="compare__tag">Antes</span></div>
        <div class="compare__side compare__side--after"><img src="${IMG}${id}-despues.webp" width="800" height="447" alt="El mismo ${name}, reparado. Imagen hecha con IA."><span class="compare__tag">Después</span></div>
        <span class="compare__handle" aria-hidden="true">${ICONS.drag}</span>
        <input class="compare__range" id="range" type="range" min="0" max="100" value="50" aria-label="Comparar el antes y el después del ${name}">
      </div>
      <p class="site__car">${name}</p>
      <p class="site__damage">${damage}</p>
      <button class="site__btn" type="button" data-act="quote">Cotizar por WhatsApp</button>
    </section>
  </div>`;
  },

  chat: () => `<div class="chat">
    <div class="chat__top">${logo('md')}<h2 class="chat__name" ${title}>Delcocar</h2></div>
    <div class="chat__body">${s.sent ? `<p class="chat__bubble">${MESSAGE}</p>` : ''}</div>
    <div class="chat__write">
      <p class="chat__field ${s.sent ? 'chat__field--empty' : ''}">${s.sent ? 'Mensaje' : MESSAGE}</p>
      <button class="chat__send" type="button" data-act="send" aria-label="Enviar el mensaje" ${s.sent ? 'disabled' : ''}>${ICONS.share}</button>
    </div>
  </div>`,
};


/* ── Guía: qué decir y qué señalar en cada momento ── */

function guide() {
  if (s.view === 'post' && s.slide < REPAIRED) return { text: 'La publicación: desliza para ver cómo quedó', target: '.ig__arrow--next' };
  if (s.view === 'post') return { text: '¿Y si fuera tu auto?: toca el nombre del taller', target: '.ig__account' };
  if (s.view === 'profile') return { text: 'Dos caminos: entra al sitio o escribe directo', target: '.bio__links' };
  if (s.view === 'site' && !s.compared) return { text: 'El comparador: arrastra para ver la reparación', target: '.compare' };
  if (s.view === 'site') return { text: 'Ya viste cómo queda: pide tu cotización', target: '.site__btn' };
  if (!s.sent) return { text: 'El mensaje ya está escrito: envíalo', target: '.chat__send' };
  return { text: 'Pediste tu cotización', target: '.chat__bubble', link: '<a class="hint__link" href="#proceso">Ver cómo se hizo</a>' };
}

function steps() {
  const now = STEP[s.view];
  return [
    { name: 'Instagram', value: now > 0 ? 'Nissan Tiida' : '', fill: s.view === 'profile' ? 0.8 : (s.slide + 1) / 6, back: true },
    { name: 'Sitio', value: now > 1 ? (s.direct ? 'Directo' : car().name) : '', fill: s.compared ? 0.7 : 0.3, back: true },
    { name: 'WhatsApp', value: s.sent ? 'Enviado' : '', fill: s.sent ? 1 : 0.5 },
  ];
}

function update() {
  const { text, link } = guide();
  renderSteps(steps(), STEP[s.view]);
  say(text, link);
  $('origin').textContent = ORIGIN[s.view];
  $('restart').disabled = STEP[s.view] === 0;
  placeHint();
}

function placeHint() {
  const view = screen.getBoundingClientRect();
  const box = screen.querySelector(guide().target).getBoundingClientRect();
  const y = box.top + box.height / 2;
  pointTo($('phone').getBoundingClientRect().right + 16, y, 'right');
  $('hint').classList.toggle('hint--away', y < view.top || y > view.bottom);
}

function render() {
  screen.innerHTML = VIEWS[s.view]();
  screen.scrollTop = 0;
  if (s.view === 'post') showSlide();
  update();
}


/* ── Carrusel ── */

function slideTo(index) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('slides').scrollTo({ left: index * $('slides').clientWidth, behavior: calm ? 'auto' : 'smooth' });
}

function showSlide() {
  screen.querySelector('.ig__arrow--prev').hidden = s.slide === 0;
  screen.querySelector('.ig__arrow--next').hidden = s.slide === SLIDES.length - 1;
  screen.querySelectorAll('.ig__dots i').forEach((dot, i) => dot.classList.toggle('is-on', i === s.slide));
}

// El evento "scroll" no burbujea: se escucha en la captura para no atarlo a cada pantalla nueva.
screen.addEventListener('scroll', (e) => {
  if (e.target.id !== 'slides') {
    placeHint();
    return;
  }
  const slide = Math.round(e.target.scrollLeft / e.target.clientWidth);
  if (slide === s.slide) return;
  s.slide = slide;
  showSlide();
  update();
}, { capture: true, passive: true });


/* ── Comparador ── */

screen.addEventListener('input', (e) => {
  if (e.target.id === 'range') $('compare').style.setProperty('--pos', `${e.target.value}%`);
});

screen.addEventListener('change', (e) => {
  if (e.target.id !== 'range' || s.compared) return;
  s.compared = true;
  screen.scrollTop = screen.scrollHeight;
  update();
});


/* ── Eventos ── */

screen.addEventListener('click', (e) => {
  const button = e.target.closest('[data-act]');
  if (button) ACTIONS[button.dataset.act]();
});
onStep(goBack);
$('restart').addEventListener('click', restart);
addEventListener('resize', placeHint);

s = fresh();
render();
document.fonts.ready.then(placeHint);
