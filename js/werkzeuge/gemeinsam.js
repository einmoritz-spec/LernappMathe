// Gemeinsame Bausteine der Rechner-Werkzeuge (Eingabe lesen, Zahlen setzen, Rechenweg anzeigen)

import { Bruch } from '../core/bruch.js';
import { formel, mitFormeln } from '../ui/formel.js';

// "3", "-1,5", "2/3", "-4/6", "30%" → Bruch (leer = 0, ungültig = null)
export function lies(t) {
  let s = String(t).trim().replace(/\s/g, '').replace('−', '-').replace(',', '.');
  if (!s || s === '+') return new Bruch(0);
  if (s === '-') return new Bruch(-1);
  let teiler = 1;
  if (s.endsWith('%')) { s = s.slice(0, -1); teiler = 100; }
  const m = /^([+-]?\d*\.?\d+)(?:\/(\d*\.?\d+))?$/.exec(s);
  if (!m) return null;
  let z = Bruch.ausDezimal(parseFloat(m[1]));
  if (m[2]) z = z.div(Bruch.ausDezimal(parseFloat(m[2])));
  return teiler === 1 ? z : z.div(new Bruch(teiler));
}

// Dezimalzahl, deutsch gesetzt (für TeX bzw. Text), mit fester Stellenzahl
export const dezTex = (x, st = 2) => {
  const r = Math.round(x * 10 ** st) / 10 ** st;
  return (Object.is(r, -0) ? 0 : r).toFixed(st).replace(/\.?0+$/, '').replace('.', '{,}');
};
export const dezText = (x, st = 2) => dezTex(x, st).replace('{,}', ',').replace('-', '−');

// Wahrscheinlichkeit mit 4 gültigen Stellen (sehr kleine als Zehnerpotenz)
export function wahrTex(x) {
  if (x === 0) return '0';
  if (x >= 0.001) return String(Number(x.toPrecision(4))).replace('.', '{,}');
  const [m, e] = x.toExponential(3).split('e');
  return `${String(Number(m)).replace('.', '{,}')} \\cdot 10^{${parseInt(e, 10)}}`;
}

// Klammer um negative Zahlen: 3 → "3", -3 → "(-3)"
export const kl = (b) => (b.vz < 0 ? `(${b.tex()})` : b.tex());

// Ganzzahl-Wurzel: √(z) = k·√m mit quadratfreiem m
export function wurzelZerlegen(z) {
  let k = 1, m = z;
  for (let i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; k *= i; }
  return { k, m };
}

// Rechenweg als nummerierte Karten
export function schritteHtml(schritte, start = 1) {
  return `<ol class="rw-schritte">${schritte.map((s, i) => `<li><div class="rw-s-kopf"><span class="schritt-nr">${i + start}</span><b>${s.titel}</b></div>${s.text ? `<p>${mitFormeln(s.text)}</p>` : ''}${s.tex ? `<div class="rw-tex">${formel(s.tex, { block: true })}</div>` : ''}</li>`).join('')}</ol>`;
}

export const ergebnisHtml = (art, titel, tex) => `<div class="rw-ergebnis ${art}"><span>${titel}</span>${formel(tex, { block: true })}</div>`;

// Schöne Achsenschritte (1, 2, 5, 10 …)
export function achsenSchritt(spanne, ziel = 6) {
  const roh = spanne / ziel, p = 10 ** Math.floor(Math.log10(roh)), f = roh / p;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
}
