// Eingabefelder für Terme und Zahlen: Vorschau als Formel, Symbolleiste fürs Tablet.

import { einlesen, tex } from '../core/ausdruck.js';
import { formel } from './formel.js';

const SYMBOLE = [
  { z: '²', t: 'x^{2}', ein: '^2' },
  { z: '^', t: 'x^{n}', ein: '^' },
  { z: '√', t: '\\sqrt{\\,}', ein: '√(' },
  { z: '/', t: '\\tfrac{a}{b}', ein: '/' },
  { z: 'π', t: '\\pi', ein: 'π' },
  { z: 'e', t: '\\mathrm{e}', ein: 'e' },
  { z: 'ln', t: '\\ln', ein: 'ln(' },
  { z: '(', t: '(', ein: '(' },
  { z: ')', t: ')', ein: ')' },
];

let leiste = null, aktiv = null;

function symbolleiste() {
  if (leiste) return leiste;
  leiste = document.createElement('div');
  leiste.className = 'symbolleiste';
  leiste.innerHTML = SYMBOLE.map((s) => `<button type="button" data-ein="${s.ein}" tabindex="-1">${formel(s.t)}</button>`).join('');
  leiste.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-ein]');
    if (!b || !aktiv) return;
    e.preventDefault();
    const { selectionStart: a, selectionEnd: z, value } = aktiv;
    const ein = b.dataset.ein;
    aktiv.value = value.slice(0, a) + ein + value.slice(z);
    aktiv.setSelectionRange(a + ein.length, a + ein.length);
    aktiv.dispatchEvent(new Event('input', { bubbles: true }));
  });
  document.body.append(leiste);
  return leiste;
}

// Ein Feld: <label> = <input> [Vorschau]
export function feld({ name, label = '', nach = '', platzhalter = '', breit = false, vorschau = true }) {
  const el = document.createElement('label');
  el.className = 'feld' + (breit ? ' breit' : '');
  el.innerHTML = `${label ? `<span class="feld-label">${formel(label)}</span>` : ''}
    <input type="text" name="${name}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text" placeholder="${platzhalter}">
    ${nach ? `<span class="feld-label">${formel(nach)}</span>` : ''}
    ${vorschau ? '<span class="feld-vorschau"></span>' : ''}`;
  const input = el.querySelector('input');
  const vs = el.querySelector('.feld-vorschau');
  input.addEventListener('input', () => {
    el.classList.remove('falsch', 'richtig');
    if (!vs) return;
    const v = input.value.trim();
    if (!v) { vs.innerHTML = ''; return; }
    try {
      const t = tex(einlesen(v));
      // nur zeigen, wenn die Vorschau mehr verrät als die Eingabe selbst
      vs.innerHTML = /[\\^{}]/.test(t) || /[\/√]/.test(v) ? formel(t) : '';
      vs.classList.remove('fehler');
    } catch {
      vs.innerHTML = '';
    }
  });
  if (matchMedia('(pointer: coarse)').matches) {
    input.addEventListener('focus', () => { aktiv = input; symbolleiste().classList.add('an'); });
    input.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== input) { leiste?.classList.remove('an'); } }, 50));
  }
  return el;
}
