// Gemeinsame Helfer für alle Trainer

import { Bruch } from '../core/bruch.js';
import { leseZahl, gleicheZahl, gleichwertig, vergleicheMengen } from '../core/vergleich.js';

export const zufall = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const wahl = (l) => l[Math.floor(Math.random() * l.length)];
export const nichtNull = (a, b) => { let z; do z = zufall(a, b); while (z === 0); return z; };
export const mischen = (l) => l.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

export const T = (b) => Bruch.von(b).tex();
export const dezTex = (v, n = 2) => String(+(+v).toFixed(n)).replace('.', '{,}').replace(/^-/, '-');
export const dezText = (v, n = 2) => String(+(+v).toFixed(n)).replace('.', ',').replace('-', '−');

export const zahlWert = (e) => { const r = leseZahl(e); return r.fehler ? NaN : r.wert; };
export const zahlGleich = (e, soll, tol) => { const v = zahlWert(e); return Number.isFinite(v) && gleicheZahl(v, typeof soll === 'number' ? soll : Bruch.von(soll).wert, tol); };
export const zahlNahe = (e, soll, abs) => { const v = zahlWert(e); return Number.isFinite(v) && Math.abs(v - soll) <= abs; };

export function termGleich(eingabe, soll, vars = ['x']) {
  try { return gleichwertig(eingabe, soll, vars); } catch { return false; }
}

export const mengeTex = (l) => (l.length ? `\\(\\mathbb{L} = \\{${l.map((z) => z.tex()).join(';\\ ')}\\}\\)` : '\\(\\mathbb{L} = \\{\\,\\}\\)');

// Lösungsmenge prüfen (Eingabe aus der Mengen-Eingabe)
export function pruefeMenge(antwort, loes, extra = () => null) {
  if (antwort.keine) return loes.length ? { ok: false, hinweis: 'Es gibt Lösungen – schau noch einmal nach.' } : { ok: true };
  if (!loes.length) return { ok: false, hinweis: 'Hier gibt es keine Lösung.' };
  const e = extra(antwort.werte);
  if (e) return { ok: false, hinweis: e };
  const r = vergleicheMengen(antwort.werte, loes);
  if (r.ok) return { ok: true, hinweis: r.gerundet ? `Gerundet richtig. Exakt: ${mengeTex(loes)}` : null };
  return r;
}

// Punkte prüfen: soll = [{x, y, xTex, yTex}], antwort = { keine, punkte: [{x:'…', y:'…'}] }
export function pruefePunkte(antwort, soll, name = 'Punkt') {
  if (antwort.keine) return soll.length ? { ok: false, hinweis: `Es gibt ${soll.length === 1 ? 'einen' : 'mehrere'} ${name}.` } : { ok: true };
  if (!soll.length) return { ok: false, hinweis: `Hier gibt es keinen ${name}.` };
  const ist = antwort.punkte.map((p) => ({ x: zahlWert(p.x), y: zahlWert(p.y) }));
  if (ist.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))) return { ok: false, hinweis: 'Bitte bei jedem Punkt x und y als Zahl eintragen.' };
  const nah = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) || (Math.abs(a - b) < 0.006);
  const passt = soll.map((s) => ist.findIndex((p) => nah(p.x, s.x) && nah(p.y, s.y)));
  const xRichtig = soll.filter((s) => ist.some((p) => nah(p.x, s.x) && !nah(p.y, s.y)));
  if (passt.every((i) => i >= 0) && ist.length === soll.length) return { ok: true };
  if (xRichtig.length) return { ok: false, hinweis: 'Die x-Werte stimmen. Setze sie in \\(f\\) ein, um y zu berechnen.' };
  const gefunden = passt.filter((i) => i >= 0).length;
  if (gefunden && gefunden < soll.length) return { ok: false, hinweis: `${gefunden} von ${soll.length} stimmen – es fehlt noch einer.` };
  if (ist.length > soll.length && gefunden === soll.length) return { ok: false, hinweis: 'Mindestens ein Punkt ist zu viel.' };
  return { ok: false, hinweis: 'Das stimmt noch nicht.' };
}

export const punktTex = (n, p) => `${n}\\left(${p.xTex} \\mid ${p.yTex}\\right)`;
