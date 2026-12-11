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

// Satz für Gleichungsfelder (Löser): alles, was die Handytastatur schlecht liefert
export const GLEICHUNG_SYMBOLE = [
  { z: 'x', t: 'x', ein: 'x' },
  { z: '²', t: 'x^{2}', ein: '^2' },
  { z: '^', t: 'x^{n}', ein: '^' },
  { z: '/', t: '\\tfrac{a}{b}', ein: '/' },
  { z: '√', t: '\\sqrt{\\,}', ein: 'sqrt(' },
  { z: '(', t: '(', ein: '(' },
  { z: ')', t: ')', ein: ')' },
  { z: '=', t: '=', ein: ' = ' },
  { z: ';', t: ';', ein: '; ' },
  { z: 'π', t: '\\pi', ein: 'pi' },
];

let leiste = null, aktiv = null, satzNr = null;

function symbolleiste(satz = SYMBOLE) {
  if (!leiste) {
    leiste = document.createElement('div');
    leiste.className = 'symbolleiste';
    leiste.addEventListener('pointerdown', klick);
    document.body.append(leiste);
  }
  if (satzNr !== satz) {
    satzNr = satz;
    leiste.innerHTML = satz.map((s) => `<button type="button" data-ein="${s.ein}" tabindex="-1">${formel(s.t)}</button>`).join('');
  }
  return leiste;
}
function klick(e) {
  {
    const b = e.target.closest('[data-ein]');
    if (!b || !aktiv) return;
    e.preventDefault();
    const { selectionStart: a, selectionEnd: z, value } = aktiv;
    const ein = b.dataset.ein;
    aktiv.value = value.slice(0, a) + ein + value.slice(z);
    aktiv.setSelectionRange(a + ein.length, a + ein.length);
    aktiv.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

// Symbolleiste an ein beliebiges Eingabefeld hängen (nur Touchgeräte)
export function symbolleisteFuer(input, satz = SYMBOLE) {
  if (!matchMedia('(pointer: coarse)').matches) return;
  input.addEventListener('focus', () => { aktiv = input; symbolleiste(satz).classList.add('an'); });
  input.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== input && document.activeElement?.tagName !== 'INPUT') leiste?.classList.remove('an'); }, 60));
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
  symbolleisteFuer(input);
  return el;
}
