// Terminal de Transbank: dibuja el POS, sus teclas y sus pantallas.
// Cada caso le pasa qué hacer con cada tecla y programa solo su flujo.

import { $, pointTo } from './estudio.js';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#', 'no', 'del', 'ok'];
const LABEL = { no: 'Rojo: cancelar', del: 'Amarillo: borrar', ok: 'Verde: aceptar', '*': 'Asterisco', '#': 'Numeral' };
const ICON = {
  no: '<path d="M6 6l12 12M18 6L6 18"/>',
  del: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
  ok: '<path d="M19 6v7H6M11 8l-5 5 5 5"/>',
};
const TAP = '<svg class="screen__tap" viewBox="0 0 48 32" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><ellipse cx="24" cy="16" rx="22" ry="14"/><path d="M16 12q2.500 4 0 8M22 10q4 6 0 12M28 8q5.500 8 0 16"/></svg>';

export const money = (n) => '$' + n.toLocaleString('es-CL');

const SHELL = `<svg class="pos__shell" viewBox="0 0 320 582" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="g-body"><stop offset="0" stop-color="#1c2022"/><stop offset=".025" stop-color="#7b8484"/><stop offset=".06" stop-color="#4a5153"/><stop offset=".1" stop-color="#2e3335"/><stop offset=".9" stop-color="#2e3335"/><stop offset=".95" stop-color="#565e60"/><stop offset="1" stop-color="#1a1d1f"/></linearGradient>
    <linearGradient id="g-side"><stop offset="0" stop-color="#121416"/><stop offset=".6" stop-color="#3c4244"/><stop offset="1" stop-color="#191c1e"/></linearGradient>
    <linearGradient id="g-panel" x2="0" y2="1"><stop offset="0" stop-color="#17191b"/><stop offset=".5" stop-color="#24282a"/><stop offset="1" stop-color="#1a1d1f"/></linearGradient>
    <linearGradient id="g-cover" x2="0" y2="1"><stop offset="0" stop-color="#2d394c"/><stop offset=".35" stop-color="#52637f"/><stop offset=".7" stop-color="#3a475d"/><stop offset="1" stop-color="#232b38"/></linearGradient>
    <linearGradient id="g-label" x2="0" y2="1"><stop offset="0" stop-color="#d9dbda"/><stop offset=".5" stop-color="#c6c9c8"/><stop offset="1" stop-color="#b3b7b6"/></linearGradient>
    <linearGradient id="g-face" x2=".5" y2="1"><stop offset="0" stop-color="#c9cccb"/><stop offset=".5" stop-color="#b9bdbb"/><stop offset="1" stop-color="#979c9a"/></linearGradient>
    <linearGradient id="g-metal" x2=".7" y2="1"><stop offset="0" stop-color="#8e9290"/><stop offset=".35" stop-color="#5f6462"/><stop offset=".6" stop-color="#a7aba9"/><stop offset="1" stop-color="#4b4f4e"/></linearGradient>
    <linearGradient id="g-pearl" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9cdcc"/></linearGradient>
    <linearGradient id="g-oval" x2="1"><stop offset="0" stop-color="#8f9593"/><stop offset=".5" stop-color="#747a78"/><stop offset="1" stop-color="#4d5251"/></linearGradient>
  </defs>

  <path d="M284 138l16 14q6 7 6 20l4 322q-2 32-18 34h-22z" fill="url(#g-side)"/>
  <path d="M35 5Q15 10 13 42L10 118Q8 206 17 330L29 538Q33 572 64 577H250Q281 572 285 538L297 330Q306 206 304 118L301 42Q299 10 279 5Z" fill="url(#g-body)"/>
  <path d="M28 236H286L275 532Q271 561 245 564H69Q43 561 39 532Z" fill="url(#g-panel)"/>
  <path d="M39 532Q43 561 69 564H245Q271 561 275 532" fill="none" stroke="#5c6466" stroke-width="1.200" opacity=".7"/>

  <g fill="none" stroke="#dfe3e2" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round">
    <rect x="290.500" y="340" width="10" height="26" rx="2" fill="#24282a"/>
    <path d="M291 373l5 4 5-4M291 380l5 4 5-4"/>
  </g>

  <path d="M37 4Q22 6 20 28L15 78H299L294 28Q292 6 277 4Z" fill="url(#g-cover)"/>
  <path d="M40 8H274Q286 9 289 24L290 31H24L25 24Q28 9 40 8Z" fill="#9fb0cb" opacity=".22"/>
  <path d="M58 6H128L98 34H40Z" fill="#ffffff" opacity=".16"/>
  <path d="M42 9Q158 4 272 9" fill="none" stroke="#dbe4f2" stroke-width="1.200" opacity=".6"/>
  <path d="M42 38Q157 33 272 38L284 75H30Z" fill="url(#g-label)"/>
  <path d="M42 38Q157 33 272 38" fill="none" stroke="#ffffff" stroke-width="1.200"/>
  <text x="157" y="58" text-anchor="middle" class="pos__brand">transbank<tspan fill="#3f67c9">.</tspan></text>
  <path d="M104 65.500H210M88 70.500H226" stroke="#6d7371" stroke-width="1.700" stroke-dasharray="7 1.500 3 1.500 10 1.500" opacity=".5"/>
  <path d="M18 81H296" stroke="#15181a" stroke-width="4"/>
  <path d="M30 80.500H284" stroke="#b9bfbd" stroke-width="2" stroke-dasharray="1.600 1.600"/>

  <path d="M20 84H294L285 268Q283 289 259 294Q224 299 199 309H115Q90 299 55 294Q31 289 29 268Z" fill="url(#g-face)"/>
  <path d="M21 85H293" stroke="#eef0ef" stroke-width="1.500"/>
  <path d="M285 268Q283 289 259 294Q224 299 199 309H115Q90 299 55 294Q31 289 29 268" fill="none" stroke="#e8ebea" stroke-width="1.200" opacity=".75"/>

  <g>
    <rect x="93" y="94" width="23" height="15" rx="2" fill="#f7f7f5"/><path d="M93 98h23" stroke="#2b4a9b" stroke-width="3"/>
    <rect x="120" y="94" width="23" height="15" rx="2" fill="#33373a"/><path d="M124 104h9" stroke="#e8c66a" stroke-width="3"/>
    <rect x="147" y="94" width="23" height="15" rx="2" fill="#c93a52"/><path d="M151 104h15" stroke="#ffffff" stroke-width="1.500"/>
    <rect x="174" y="94" width="23" height="15" rx="2" fill="#4a9ad0"/><path d="M178 99h9" stroke="#ffffff" stroke-width="1.500"/>
  </g>
  <g fill="none" stroke="#33383a" stroke-width="1.700" stroke-linecap="round">
    <ellipse cx="246" cy="102" rx="19" ry="11"/>
    <path d="M237 99q2 3 0 6M242 97q3 5 0 10M247 95q4.500 7 0 14M252 93.500q6 8.500 0 17"/>
  </g>

  <g stroke="#0c0e0f" stroke-width="1.200">
    <rect x="126" y="296" width="62" height="45" rx="9" fill="url(#g-metal)"/>
    <rect x="131" y="301" width="52" height="35" rx="7" fill="url(#g-metal)" stroke="#3a3e3d"/>
    <rect x="142" y="310" width="30" height="16" rx="3" fill="url(#g-pearl)"/>
  </g>
  <g fill="#d8dcdb"><circle cx="157" cy="305" r="1.300"/><circle cx="157" cy="331.500" r="1.300"/><circle cx="136.500" cy="318" r="1.300"/><circle cx="177.500" cy="318" r="1.300"/></g>
  <g fill="url(#g-oval)" stroke="#0c0e0f" stroke-width="1.200">
    <rect x="62" y="303" width="17" height="29" rx="8.500" transform="rotate(4 70 317)"/>
    <rect x="95" y="309" width="17" height="29" rx="8.500" transform="rotate(3 103 323)"/>
    <rect x="202" y="309" width="17" height="29" rx="8.500" transform="rotate(-3 210 323)"/>
    <rect x="235" y="303" width="17" height="29" rx="8.500" transform="rotate(-4 243 317)"/>
  </g>
</svg>`;

/* press recibe un dígito, *, #, o bien no, del y ok. Funciona también con el teclado del computador. */
export function mountTerminal(press) {
  $('pos').innerHTML = `<div class="pos__slip" aria-hidden="true"></div>${SHELL}<div class="screen" id="screen" role="img"></div><div class="pos__pad"><div class="pos__keys" id="keys">${KEYS.map(keyHTML).join('')}</div><div class="dock" id="dock" hidden></div></div>`;
  $('keys').addEventListener('click', (e) => {
    const b = e.target.closest('.key');
    if (b) press(b.dataset.key);
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = /^\d$/.test(e.key) ? e.key : { Backspace: 'del', Escape: 'no', Enter: 'ok' }[e.key];
    if (!k || (k === 'ok' && e.target.closest('button, a'))) return;
    e.preventDefault();
    press(k);
  });
}

function keyHTML(k, i) {
  const icon = ICON[k] && `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  return `<button class="key ${icon ? `key--${k}` : ''}" type="button" style="--row: ${Math.floor(i / 3)}" data-key="${k}" ${LABEL[k] ? `aria-label="${LABEL[k]}"` : ''}>${icon || `<span>${k}</span>`}</button>`;
}

export function markKey(next) {
  document.querySelectorAll('.key').forEach((b) => b.classList.toggle('key--next', b.dataset.key === next));
}

/* El globo queda a la izquierda del terminal, a la altura de la tecla que toca o de otro punto. */
export function aimHint(other = $('keys')) {
  const box = (document.querySelector('.key--next') || other).getBoundingClientRect();
  pointTo($('pos').getBoundingClientRect().left - 16, box.top + box.height / 2, 'left');
}

export function screenHTML({ title, lines, foot, stack, list, tap, mark }) {
  const row = (l, i) => (Array.isArray(l) ? `<div class="screen__row ${mark === i ? 'screen__row--mark' : ''}"><span>${l[0]}</span><span>${l[1]}</span></div>` : `<div ${mark === i ? 'class="screen__row--mark"' : ''}>${l}</div>`);
  const center = foot && (foot.length === 1 || stack);
  const bar = foot
    ? `<div class="screen__bar ${center ? 'screen__bar--center' : ''}">${stack ? `<span>${foot.join('<br>')}</span>` : foot.map((f) => `<span>${f}</span>`).join('')}</div>`
    : '';
  const head = title === undefined ? '' : `<div class="screen__bar screen__bar--center ${mark === 'title' ? 'screen__bar--mark' : ''}">${title}</div>`;
  return `${head}<div class="screen__body ${list ? 'screen__body--list' : 'screen__body--center'}">${lines.map(row).join('')}${tap ? TAP : ''}</div>${bar}`;
}
