// Wissenschaftlicher Taschenrechner als verschiebbares Pop-up (am Handy als Bogen von unten)

import { einlesen, auswerten, anzeige, RechenFehler } from '../core/rechenwerk.js';
import { formel } from './formel.js';

const VAR = ['A', 'B', 'C', 'D', 'E', 'F', 'M', 'x', 'y'];
const WINKEL = ['deg', 'rad', 'gra'];
const WINKEL_NAME = { deg: 'DEG', rad: 'RAD', gra: 'GRA' };

// Tasten: l = Beschriftung, ins = Einfügetext, s/insS = Zweitbelegung (SHIFT), hyp = mit hyp-Taste abwandelbar
const T = (l, ins, s, insS, extra = {}) => ({ l, ins, s, insS, ...extra });
const TASTEN = [
  { a: 'shift', l: 'SHIFT', k: 'shift' }, { a: 'alpha', l: 'ALPHA', k: 'alpha' }, { a: 'links', l: '◀', k: 'pfeil' }, { a: 'rechts', l: '▶', k: 'pfeil' }, { a: 'modus', l: 'DEG', k: 'modus' },
  T('Abs', 'abs(', 'ggT', 'ggT(', { k: 'fn' }), T('√', '√(', '∛', '∛(', { k: 'fn' }), T('x²', '^2', 'x³', '^3', { k: 'fn' }), T('xʸ', '^', 'ʸ√x', 'wurzel(', { k: 'fn' }), T('log', 'log(', '10ˣ', '10^', { k: 'fn' }),
  T('ln', 'ln(', 'eˣ', 'e^', { k: 'fn' }), T('x⁻¹', '⁻¹', 'x!', '!', { k: 'fn' }), T('(', '(', 'kgV', 'kgV(', { k: 'fn' }), T(')', ')', ';', ';', { k: 'fn' }), { a: 'sd', l: 'S⇌D', s: 'Ran#', ins: 'zufall()', k: 'fn' },
  T('sin', 'sin(', 'sin⁻¹', 'sin⁻¹(', { k: 'fn', hyp: true }), T('cos', 'cos(', 'cos⁻¹', 'cos⁻¹(', { k: 'fn', hyp: true }), T('tan', 'tan(', 'tan⁻¹', 'tan⁻¹(', { k: 'fn', hyp: true }), { a: 'hyp', l: 'hyp', k: 'fn' }, T('(−)', '-', '%', '%', { k: 'fn' }),
  T('d/dx', 'ableit(', '', '', { k: 'fn' }), T('∫', 'integral(', '', '', { k: 'fn' }), T('Σ', 'summe(', 'Π', 'produkt(', { k: 'fn' }), T('SOLVE', 'solve(', '', '', { k: 'fn' }), T('x', 'x', 'y', 'y', { k: 'fn' }),
  { a: 'sto', l: 'STO', k: 'fn' }, { a: 'rcl', l: 'RCL', k: 'fn' }, T('π', 'π', 'e', 'e', { k: 'fn' }), T('nCr', 'nCr(', 'nPr', 'nPr(', { k: 'fn' }), { a: 'mplus', l: 'M+', s: 'M−', k: 'fn' },
  T('7', '7', '', '', { k: 'zahl' }), T('8', '8', '', '', { k: 'zahl' }), T('9', '9', '', '', { k: 'zahl' }), { a: 'del', l: 'DEL', k: 'del' }, { a: 'ac', l: 'AC', s: 'OFF', k: 'ac' },
  T('4', '4', '', '', { k: 'zahl' }), T('5', '5', '', '', { k: 'zahl' }), T('6', '6', '', '', { k: 'zahl' }), T('×', '×', '', '', { k: 'op' }), T('÷', '÷', 'mod', 'mod(', { k: 'op' }),
  T('1', '1', '', '', { k: 'zahl' }), T('2', '2', '', '', { k: 'zahl' }), T('3', '3', '', '', { k: 'zahl' }), T('+', '+', '', '', { k: 'op' }), T('−', '−', '', '', { k: 'op' }),
  T('0', '0', '', '', { k: 'zahl' }), T(',', ',', '', '', { k: 'zahl' }), T('×10ˣ', '×10^', '', '', { k: 'op' }), { a: 'ans', l: 'Ans', k: 'op' }, { a: 'gleich', l: '=', k: 'gleich' },
];

const OPERATOREN = new Set(['+', '−', '×', '÷', '^', '×10^', '^2', '^3', '⁻¹', '!', '%']);

export function taschenrechner({ speicher, sichern }) {
  const z = (speicher.taschenrechner ||= { verlauf: [], vars: {}, winkel: 'deg' });
  z.verlauf ||= []; z.vars ||= {}; z.winkel ||= 'deg';

  const huelle = document.createElement('div');
  huelle.className = 'tr-fenster';
  huelle.hidden = true;
  huelle.setAttribute('role', 'dialog');
  huelle.setAttribute('aria-label', 'Taschenrechner');
  huelle.innerHTML = `
    <div class="tr-kopf" id="trKopf"><span class="tr-griff" aria-hidden="true"></span><b>Taschenrechner</b>
      <button class="tr-ikon" id="trVerlaufKnopf" data-tip="Verlauf" aria-label="Verlauf"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg></button>
      <button class="tr-ikon" id="trZu" data-tip="Schließen" aria-label="Schließen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>
    <div class="tr-anzeige">
      <div class="tr-status" id="trStatus"></div>
      <input class="tr-eingabe" id="trEin" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Rechnung">
      <div class="tr-ergebnis" id="trErg"></div>
    </div>
    <div class="tr-vars" id="trVars" hidden></div>
    <div class="tr-tasten" id="trTasten">${TASTEN.map((t, i) => `<button class="tr-taste ${t.k}${t.a === 'gleich' ? ' gleich' : ''}" data-i="${i}">${t.s ? `<i>${t.s}</i>` : ''}<span>${t.l}</span></button>`).join('')}</div>
    <div class="tr-verlauf" id="trVerlauf" hidden></div>`;
  document.body.appendChild(huelle);

  const q = (s) => huelle.querySelector(s);
  const ein = q('#trEin'), erg = q('#trErg'), status = q('#trStatus'), varsZeile = q('#trVars'), verlaufBox = q('#trVerlauf');
  const zustand = { shift: false, alpha: false, hyp: false, ausstehend: null, letzt: null, bruch: true, nachErgebnis: false, fehler: null, verlaufPos: -1 };

  // ----- Hilfen -----
  const umgebung = () => {
    const env = { ...z.vars };
    if (z.ans) env.Ans = z.ans;
    return env;
  };
  const wertAus = (v) => (v ? { f: v.f, b: v.b ? { ...v.b } : null } : null);

  const statusZeichnen = () => {
    const teile = [];
    if (zustand.shift) teile.push('<b class="s">S</b>');
    if (zustand.alpha || zustand.ausstehend) teile.push(`<b class="a">${zustand.ausstehend === 'sto' ? 'STO' : zustand.ausstehend === 'rcl' ? 'RCL' : 'A'}</b>`);
    if (zustand.hyp) teile.push('<b>hyp</b>');
    teile.push(`<b>${WINKEL_NAME[z.winkel]}</b>`);
    if (z.vars.M !== undefined) teile.push('<b>M</b>');
    teile.push(`<b>${zustand.bruch ? 'MATH' : 'DEZ'}</b>`);
    status.innerHTML = teile.join('');
    q('[data-i="4"] span').textContent = WINKEL_NAME[z.winkel];
    huelle.querySelectorAll('.tr-taste.shift').forEach((b) => b.classList.toggle('an', zustand.shift));
    huelle.querySelectorAll('.tr-taste.alpha').forEach((b) => b.classList.toggle('an', zustand.alpha || !!zustand.ausstehend));
    TASTEN.forEach((t, i) => { if (t.a === 'hyp') huelle.querySelector(`[data-i="${i}"]`).classList.toggle('an', zustand.hyp); });
    huelle.querySelector('#trTasten').classList.toggle('mit-shift', zustand.shift);
    varsZeile.hidden = !(zustand.alpha || zustand.ausstehend);
  };

  const varsZeichnen = () => {
    varsZeile.innerHTML = `<span>${zustand.ausstehend === 'sto' ? 'Ergebnis speichern in' : zustand.ausstehend === 'rcl' ? 'Wert abrufen aus' : 'Variable einfügen'}</span>${VAR.map((v) => `<button data-v="${v}" title="${z.vars[v] !== undefined ? 'Wert: ' + anzeige(z.vars[v]).text : 'leer'}"${z.vars[v] !== undefined ? ' class="belegt"' : ''}>${v}</button>`).join('')}`;
  };

  const ergebnisZeichnen = (res, mitPi) => {
    if (!res) { erg.innerHTML = ''; return; }
    const a = anzeige(res, { bruch: zustand.bruch, mitPi });
    erg.innerHTML = `<span class="tr-gleich">=</span>${formel(a.tex)}`;
    erg.classList.remove('fehler');
  };
  const fehlerZeigen = (m) => { erg.classList.add('fehler'); erg.textContent = m; };

  // ----- Eingabe -----
  const einfuegen = (text) => {
    if (zustand.nachErgebnis) {
      // nach "=": Zahl beginnt neu, Operator rechnet mit Ans weiter
      if (OPERATOREN.has(text) && z.ans) ein.value = 'Ans';
      else if (!OPERATOREN.has(text)) ein.value = '';
      zustand.nachErgebnis = false; erg.innerHTML = '';
    }
    const a = ein.selectionStart ?? ein.value.length, b = ein.selectionEnd ?? a;
    ein.value = ein.value.slice(0, a) + text + ein.value.slice(b);
    const pos = a + text.length;
    ein.setSelectionRange(pos, pos);
    ein.focus({ preventScroll: true });
    zustand.fehler = null;
    vorschau();
  };

  // Rechnet nebenbei mit, solange der Ausdruck gültig ist (Vorschau der Zahl)
  const vorschau = () => {
    if (!ein.value.trim()) { erg.innerHTML = ''; return; }
    try {
      const r = auswerten(einlesen(ein.value), umgebung(), z.winkel);
      erg.classList.add('vorschau');
      ergebnisZeichnen(r, /π|pi/.test(ein.value));
    } catch { erg.classList.remove('vorschau'); erg.innerHTML = ''; }
  };

  const gleich = () => {
    const text = ein.value.trim();
    if (!text) return;
    erg.classList.remove('vorschau');
    try {
      const r = auswerten(einlesen(text), umgebung(), z.winkel);
      z.ans = wertAus(r);
      const mitPi = /π|pi/.test(text);
      const a = anzeige(r, { bruch: true, mitPi });
      z.verlauf.unshift({ a: text, e: a.text, w: r.f });
      if (z.verlauf.length > 50) z.verlauf.length = 50;
      zustand.nachErgebnis = true; zustand.letzt = { r, mitPi }; zustand.verlaufPos = -1;
      ergebnisZeichnen(r, mitPi);
      sichern();
    } catch (e) {
      fehlerZeigen(e instanceof RechenFehler ? e.message : 'Syntaxfehler');
      const pos = ein.value.length; ein.setSelectionRange(pos, pos);
    }
  };

  const aktion = (t) => {
    switch (t.a) {
      case 'shift': zustand.shift = !zustand.shift; zustand.alpha = false; break;
      case 'alpha': zustand.alpha = !zustand.alpha; zustand.ausstehend = null; zustand.shift = false; varsZeichnen(); break;
      case 'links': ein.setSelectionRange(Math.max(0, (ein.selectionStart ?? 0) - 1), Math.max(0, (ein.selectionStart ?? 0) - 1)); ein.focus({ preventScroll: true }); if (zustand.nachErgebnis) zustand.nachErgebnis = false; break;
      case 'rechts': ein.setSelectionRange((ein.selectionEnd ?? 0) + 1, (ein.selectionEnd ?? 0) + 1); ein.focus({ preventScroll: true }); break;
      case 'modus': z.winkel = WINKEL[(WINKEL.indexOf(z.winkel) + 1) % 3]; sichern(); vorschau(); if (zustand.nachErgebnis) neuBerechnen(); break;
      case 'hyp': zustand.hyp = !zustand.hyp; break;
      case 'sd': {
        if (zustand.shift) { einfuegen('zufall()'); zustand.shift = false; break; }
        zustand.bruch = !zustand.bruch;
        if (zustand.letzt) ergebnisZeichnen(zustand.letzt.r, zustand.letzt.mitPi); else vorschau();
        break;
      }
      case 'sto': zustand.ausstehend = z.ans ? 'sto' : null; zustand.alpha = false; zustand.shift = false; if (!z.ans) fehlerZeigen('Noch kein Ergebnis'); varsZeichnen(); break;
      case 'rcl': zustand.ausstehend = 'rcl'; zustand.alpha = false; zustand.shift = false; varsZeichnen(); break;
      case 'mplus': {
        const aus = zustand.shift;
        zustand.shift = false;
        let r;
        try { r = ein.value.trim() && !zustand.nachErgebnis ? auswerten(einlesen(ein.value), umgebung(), z.winkel) : z.ans; } catch { r = null; }
        if (!r) { fehlerZeigen('Noch kein Ergebnis'); break; }
        const m = z.vars.M ?? { f: 0, b: { z: 0, n: 1 } };
        z.vars.M = { f: m.f + (aus ? -r.f : r.f), b: null };
        sichern(); break;
      }
      case 'del': {
        if (zustand.nachErgebnis) { zustand.nachErgebnis = false; erg.innerHTML = ''; }
        const a = ein.selectionStart ?? 0, b = ein.selectionEnd ?? a;
        if (a !== b) { ein.value = ein.value.slice(0, a) + ein.value.slice(b); ein.setSelectionRange(a, a); }
        else if (a > 0) {
          // ganze Funktionsnamen wie "sin(" auf einmal löschen
          const m = /(?:a?(?:sin|cos|tan)h?⁻?¹?|ableit|integral|summe|produkt|solve|zufall|abs|ln|log|wurzel|ggT|kgV|nCr|nPr|mod|Ans)\($/.exec(ein.value.slice(0, a));
          const n = m ? m[0].length : 1;
          ein.value = ein.value.slice(0, a - n) + ein.value.slice(a);
          ein.setSelectionRange(a - n, a - n);
        }
        vorschau(); break;
      }
      case 'ac': {
        if (zustand.shift) { schliessen(); break; }
        ein.value = ''; erg.innerHTML = ''; erg.classList.remove('fehler', 'vorschau');
        zustand.nachErgebnis = false; zustand.letzt = null; zustand.ausstehend = null; zustand.alpha = false; zustand.shift = false; zustand.hyp = false;
        break;
      }
      case 'gleich': gleich(); break;
      case 'ans': einfuegen('Ans'); zustand.shift = false; break;
    }
    statusZeichnen();
  };

  const neuBerechnen = () => { if (ein.value.trim()) gleich(); };

  const druecke = (t) => {
    if (t.a) { aktion(t); return; }
    let text = zustand.shift && t.insS ? t.insS : t.ins;
    if (t.hyp && zustand.hyp) { const inv = text.includes('⁻¹'); text = `${inv ? 'a' : ''}${t.l}h(`; }
    zustand.shift = false; zustand.hyp = false;
    einfuegen(text);
    statusZeichnen();
  };

  q('#trTasten').addEventListener('click', (e) => {
    const b = e.target.closest('.tr-taste');
    if (b) druecke(TASTEN[+b.dataset.i]);
  });
  // Tasten sollen das Eingabefeld nicht verlassen (Cursor bleibt)
  q('#trTasten').addEventListener('pointerdown', (e) => { if (e.target.closest('.tr-taste')) e.preventDefault(); });

  varsZeile.addEventListener('click', (e) => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    const v = b.dataset.v;
    if (zustand.ausstehend === 'sto') {
      z.vars[v] = wertAus(z.ans); sichern();
      zustand.ausstehend = null; varsZeichnen();
    } else {
      zustand.ausstehend = null; zustand.alpha = false;
      einfuegen(v);
    }
    zustand.alpha = false; zustand.ausstehend = null;
    statusZeichnen();
  });
  varsZeile.addEventListener('pointerdown', (e) => e.preventDefault());

  // Physische Tastatur
  ein.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); gleich(); return; }
    if (e.key === 'Escape') { e.stopPropagation(); schliessen(); return; }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const d = e.key === 'ArrowUp' ? 1 : -1;
      const n = Math.max(-1, Math.min(z.verlauf.length - 1, zustand.verlaufPos + d));
      zustand.verlaufPos = n;
      ein.value = n < 0 ? '' : z.verlauf[n].a;
      zustand.nachErgebnis = false; vorschau();
      return;
    }
    if (zustand.nachErgebnis && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      // direkt weitertippen nach "="
      e.preventDefault();
      const m = { '*': '×', '/': '÷', '-': '−' }[e.key] || e.key;
      einfuegen(m);
    }
  });
  ein.addEventListener('input', () => { zustand.nachErgebnis = false; vorschau(); });
  ein.addEventListener('keydown', (e) => e.stopPropagation());
  huelle.addEventListener('keydown', (e) => e.stopPropagation());

  // ----- Verlauf -----
  const verlaufZeichnen = () => {
    verlaufBox.innerHTML = `<div class="tr-vl-kopf"><b>Verlauf</b><button id="trVlLeer" ${z.verlauf.length ? '' : 'disabled'}>Leeren</button><button id="trVlZu" aria-label="Zurück">Zurück</button></div>
      <div class="tr-vl-liste">${z.verlauf.length ? z.verlauf.map((v, i) => `<div class="tr-vl-eintrag"><button data-a="${i}" class="tr-vl-a">${v.a.replace(/</g, '&lt;')}</button><button data-e="${i}" class="tr-vl-e">= ${v.e}</button></div>`).join('') : '<p class="tr-vl-leer">Noch nichts gerechnet.</p>'}</div>`;
  };
  q('#trVerlaufKnopf').onclick = () => { verlaufBox.hidden = !verlaufBox.hidden; if (!verlaufBox.hidden) verlaufZeichnen(); };
  verlaufBox.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]'), r = e.target.closest('[data-e]');
    if (e.target.closest('#trVlZu')) { verlaufBox.hidden = true; return; }
    if (e.target.closest('#trVlLeer')) { z.verlauf = []; sichern(); verlaufZeichnen(); return; }
    if (a) { ein.value = z.verlauf[+a.dataset.a].a; zustand.nachErgebnis = false; verlaufBox.hidden = true; vorschau(); ein.focus({ preventScroll: true }); }
    if (r) { const v = z.verlauf[+r.dataset.e]; verlaufBox.hidden = true; einfuegen(v.e.replace(/,/g, ',').replace(/−/g, '−')); }
  });

  // ----- Öffnen, Schließen, Verschieben -----
  const handy = () => window.matchMedia('(max-width: 700px)').matches;
  const begrenzen = () => {
    if (handy()) { huelle.style.left = huelle.style.top = ''; return; }
    const b = huelle.getBoundingClientRect();
    const x = Math.min(Math.max(0, z.x ?? 0), Math.max(0, innerWidth - b.width));
    const y = Math.min(Math.max(0, z.y ?? 0), Math.max(0, innerHeight - 48));
    huelle.style.left = `${x}px`; huelle.style.top = `${y}px`;
  };
  const platzieren = () => {
    if (z.x === undefined || z.y === undefined) {
      const kopf = document.getElementById('kopf');
      z.x = Math.max(8, innerWidth - 392);
      z.y = (kopf ? kopf.offsetHeight : 60) + 12;
    }
    begrenzen();
  };

  let ziehen = null;
  q('#trKopf').addEventListener('pointerdown', (e) => {
    if (handy() || e.target.closest('button')) return;
    const b = huelle.getBoundingClientRect();
    ziehen = { dx: e.clientX - b.left, dy: e.clientY - b.top, id: e.pointerId };
    q('#trKopf').setPointerCapture(e.pointerId);
    huelle.classList.add('zieht');
  });
  q('#trKopf').addEventListener('pointermove', (e) => {
    if (!ziehen) return;
    z.x = e.clientX - ziehen.dx; z.y = e.clientY - ziehen.dy;
    begrenzen();
    z.x = parseFloat(huelle.style.left); z.y = parseFloat(huelle.style.top);
  });
  const ziehEnde = () => { if (ziehen) { ziehen = null; huelle.classList.remove('zieht'); sichern(); } };
  q('#trKopf').addEventListener('pointerup', ziehEnde);
  q('#trKopf').addEventListener('pointercancel', ziehEnde);
  window.addEventListener('resize', () => { if (!huelle.hidden) begrenzen(); });

  const oeffnen = () => {
    huelle.hidden = false;
    platzieren(); statusZeichnen(); varsZeichnen();
    if (!handy()) ein.focus({ preventScroll: true });
    document.documentElement.classList.add('tr-offen');
    document.dispatchEvent(new CustomEvent('taschenrechner', { detail: true }));
  };
  const schliessen = () => {
    huelle.hidden = true;
    document.documentElement.classList.remove('tr-offen');
    document.dispatchEvent(new CustomEvent('taschenrechner', { detail: false }));
  };
  q('#trZu').onclick = schliessen;
  const umschalten = () => (huelle.hidden ? oeffnen() : schliessen());

  statusZeichnen();
  return { oeffnen, schliessen, umschalten, istOffen: () => !huelle.hidden };
}
