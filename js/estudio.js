// Base común de los casos: pasos, instrucción e índice del relato.
// Cada caso importa lo que usa y solo programa su producto.

export const $ = (id) => document.getElementById(id);

/* Pasos. Cada uno: { name, value, fill, back }. "back" indica si se puede volver a él. */
export function renderSteps(steps, now) {
  $('steps').innerHTML = steps.map(({ name, value, fill = 0.5, back }, i) => {
    const state = i < now ? 'step--done' : i === now ? 'step--now' : '';
    const bar = i < now ? 1 : i === now ? Math.max(fill, 0.08) : 0;
    const access = i < now && back ? `aria-label="Cambiar ${name.toLowerCase()}: ${value}"` : 'disabled';
    return `<li ${i === now ? 'aria-current="step"' : ''}><button class="step ${state}" type="button" data-step="${i}" style="--fill: ${bar}" ${access}><span class="step__name">${name}</span>${value ? `<span class="step__value">${value}</span>` : ''}</button></li>`;
  }).join('');
}

export function onStep(goBack) {
  $('steps').addEventListener('click', (e) => {
    const step = e.target.closest('.step:enabled');
    if (step) goBack(Number(step.dataset.step));
  });
}

/* Instrucción con el patrón "qué es: qué haces". El contexto va suave y la acción, destacada.
   Sin dos puntos, todo es acción. Se anima solo cuando cambia. */
let said = '';
export function say(text, link = '') {
  if (text === said) return;
  said = text;
  const cut = text.indexOf(': ');
  const about = cut < 0 ? '' : `<span class="hint__about">${text.slice(0, cut)}</span>`;
  const hint = $('hint');
  hint.innerHTML = `${about}<span class="hint__act">${text.slice(cut < 0 ? 0 : cut + 2)}</span>${link}`;
  hint.classList.remove('hint--new');
  void hint.offsetWidth;
  hint.classList.add('hint--new');
}

/* Punta del globo, en coordenadas de la ventana. side: de qué lado del punto queda el globo. */
export function pointTo(x, y, side) {
  const hint = $('hint');
  const origin = hint.parentElement.getBoundingClientRect();
  hint.dataset.side = side;
  hint.style.setProperty('--x', `${x - origin.left}px`);
  hint.style.setProperty('--y', `${y - origin.top}px`);
}

/* Índice: marca el paso que se está leyendo y cuánto falta de él. */
const chapters = [...document.querySelectorAll('.chapter')];
const links = [...document.querySelectorAll('.index__link')];
let queued = false;

function updateIndex() {
  queued = false;
  const line = innerHeight * 0.4;
  const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  const boxes = chapters.map((c) => c.getBoundingClientRect());
  const active = end ? chapters.length - 1 : Math.max(0, boxes.findLastIndex((b) => b.top <= line));
  links.forEach((link, i) => {
    const read = Math.min(1, Math.max(0.06, (line - boxes[i].top) / boxes[i].height));
    link.style.setProperty('--fill', i < active || end ? 1 : i === active ? read : 0);
    link.classList.toggle('index__link--now', i === active);
    if (i === active) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  });
  $('index-now').textContent = `Paso ${active + 1} de ${chapters.length}: ${links[active].textContent.trim()}`;
}

function queueIndex() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(updateIndex);
}

addEventListener('scroll', queueIndex, { passive: true });
addEventListener('resize', queueIndex);
updateIndex();
