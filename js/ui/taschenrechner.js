// Wissenschaftlicher Taschenrechner als verschiebbares Pop-up (am Handy als Bogen von unten)
// Eingabe wird als Formel angezeigt (MATH), Brüche über eine eigene Taste mit Platzhaltern

import { einlesen, auswerten, anzeige, eingabeTex, RechenFehler } from '../core/rechenwerk.js';

const VAR = ['A', 'B', 'C', 'D', 'E', 'F', 'M', 'x', 'y'];
const WINKEL = ['deg', 'rad', 'gra'];
const WINKEL_NAME = { deg: 'DEG', rad: 'RAD', gra: 'GRA' };

// Tasten: l = Beschriftung, ins = Einfügetext, s/insS = Zweitbelegung (SHIFT), k = Art
const T = (l, ins, s = '', insS = '', extra = {}) => ({ l, ins, s, insS, k: 'fn', ...extra });
const Z = (l) => ({ l, ins: l, k: 'zahl' });
const FUNKTIONEN = [
  { a: 'shift', l: 'SHIFT', k: 'shift' }, { a: 'alpha', l: 'ALPHA', k: 'alpha' }, { a: 'links', l: '◀', k: 'nav' }, { a: 'rechts', l: '▶', k: 'nav' }, { a: 'modus', l: 'DEG', k: 'nav' },
  T('▭⁄▭', 'bruch(□;□)', 'Abs', 'abs('), T('√▭', '√(', '∛', '∛('), T('x²', '^2', 'x³', '^3'), T('xʸ', '^', 'ʸ√x', 'wurzel(□;□)'), T('log', 'log(', '10ˣ', '10^'),
  T('ln', 'ln(', 'eˣ', 'e^'), T('x⁻¹', '⁻¹', 'x!', '!'), T('(', '(', 'kgV', 'kgV(□;□)'), T(')', ')', ';', ';'), { a: 'sd', l: 'S⇔D', s: 'Ran#', k: 'fn' },
  T('sin', 'sin(', 'sin⁻¹', 'sin⁻¹(', { hyp: true }), T('cos', 'cos(', 'cos⁻¹', 'cos⁻¹(', { hyp: true }), T('tan', 'tan(', 'tan⁻¹', 'tan⁻¹(', { hyp: true }), { a: 'hyp', l: 'hyp', k: 'fn' }, T('(−)', '-', '%', '%'),
  T('d/dx', 'ableit(□;□)'), T('∫', 'integral(□;□;□)'), T('Σ', 'summe(□;k;□;□)', 'Π', 'produkt(□;k;□;□)'), T('SOLVE', 'solve(□;0)', 'ggT', 'ggT(□;□)'), T('x', 'x', 'y', 'y'),
  { a: 'sto', l: 'STO', k: 'fn' }, { a: 'rcl', l: 'RCL', k: 'fn' }, T('π', 'π', 'e', 'e'), T('nCr', 'nCr(□;□)', 'nPr', 'nPr(□;□)'), { a: 'mplus', l: 'M+', s: 'M−', k: 'fn' },
];
const ZAHLEN = [
  Z('7'), Z('8'), Z('9'), { a: 'del', l: 'DEL', k: 'rot' }, { a: 'ac', l: 'AC', s: 'OFF', k: 'rot' },
  Z('4'), Z('5'), Z('6'), T('×', '×', '', '', { k: 'op' }), T('÷', '÷', 'mod', 'mod(□;□)', { k: 'op' }),
  Z('1'), Z('2'), Z('3'), T('+', '+', '', '', { k: 'op' }), T('−', '−', '', '', { k: 'op' }),
  Z('0'), T(',', ',', '', '', { k: 'zahl' }), T('×10ˣ', '×10^', '', '', { k: 'op' }), { a: 'ans', l: 'Ans', k: 'op' }, { a: 'gleich', l: '=', k: 'gleich' },
];
const TASTEN = [...FUNKTIONEN, ...ZAHLEN];

const OPERATOREN = new Set(['+', '−', '×', '÷', '^', '×10^', '^2', '^3', '⁻¹', '!', '%']);
// ganze Funktionsnamen auf einmal löschen
const NAME_VOR_CURSOR = /(?:(?:sin|cos|tan)h?(?:⁻¹)?|ableit|integral|summe|produkt|solve|zufall|abs|ln|log|wurzel|bruch|ggT|kgV|nCr|nPr|mod|√|∛)\($|(?:Ans|×10\^)$/;

function katex(tex, block = false) {
  try {
    return window.katex.renderToString(tex, { displayMode: block, throwOnError: false, strict: false, trust: (c) => c.command === '\\htmlClass' });
  } catch { return ''; }
}

export function taschenrechner({ speicher, sichern }) {
  const z = (speicher.taschenrechner ||= { verlauf: [], vars: {}, winkel: 'deg' });
  z.verlauf ||= []; z.vars ||= {}; z.winkel ||= 'deg';

  const LABEL = { '▭⁄▭': '<span class="tr-ik-bruch" aria-label="Bruch"><i></i><b></b><i></i></span>', '√▭': '<span class="tr-ik-wurzel">√<i></i></span>' };
  const taste = (t, i) => `<div class="tr-zelle"><i>${t.s || ''}</i><button class="tr-taste ${t.k}${t.a ? ` a-${t.a}` : ''}" data-i="${i}"${t.l === '▭⁄▭' ? ' aria-label="Bruch"' : ''}>${LABEL[t.l] || t.l}</button></div>`;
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
    <div class="tr-anzeige" id="trAnzeige">
      <div class="tr-status" id="trStatus"></div>
      <div class="tr-formel" id="trFormel"></div>
      <input class="tr-roh" id="trEin" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Rechnung">
      <div class="tr-ergebnis" id="trErg"></div>
      <div class="tr-vars" id="trVars" hidden></div>
    </div>
    <div class="tr-tasten tr-fn" id="trFn">${FUNKTIONEN.map((t, i) => taste(t, i)).join('')}</div>
    <div class="tr-tasten tr-zahlen" id="trZahlen">${ZAHLEN.map((t, i) => taste(t, i + FUNKTIONEN.length)).join('')}</div>
    <div class="tr-verlauf" id="trVerlauf" hidden></div>`;
  document.body.appendChild(huelle);

  const q = (s) => huelle.querySelector(s);
  const ein = q('#trEin'), formelEl = q('#trFormel'), erg = q('#trErg'), status = q('#trStatus'), varsZeile = q('#trVars'), verlaufBox = q('#trVerlauf');
  const zustand = { shift: false, alpha: false, hyp: false, ausstehend: null, letzt: null, bruch: true, nachErgebnis: false, verlaufPos: -1 };

  const umgebung = () => { const env = { ...z.vars }; if (z.ans) env.Ans = z.ans; return env; };
  const wertAus = (v) => (v ? { f: v.f, b: v.b ? { z: v.b.z, n: v.b.n } : null } : null);

  // ----- Anzeige -----
  const formelZeichnen = () => {
    const t = ein.value;
    if (!t) { formelEl.innerHTML = katex('\\htmlClass{tr-cursor}{\\vphantom{X}}'); return; }
    const tex = eingabeTex(t, zustand.nachErgebnis ? null : (ein.selectionStart ?? t.length));
    formelEl.innerHTML = tex ? katex(tex) : `<span class="tr-rohtext">${t.replace(/</g, '&lt;')}</span>`;
    const c = formelEl.querySelector('.tr-cursor');
    if (c) { const fr = formelEl.getBoundingClientRect(), cr = c.getBoundingClientRect(); if (cr.right > fr.right - 8 || cr.left < fr.left + 8) formelEl.scrollLeft += cr.left - fr.left - fr.width / 2; }
    else formelEl.scrollLeft = formelEl.scrollWidth;
  };

  const ergebnisZeichnen = (res, mitPi, vorschau = false) => {
    erg.classList.toggle('vorschau', vorschau);
    erg.classList.remove('fehler');
    if (!res) { erg.innerHTML = ''; return; }
    const a = anzeige(res, { bruch: zustand.bruch, mitPi });
    const dez = a.symbolisch && zustand.bruch && !vorschau ? `<span class="tr-dez">${res.b && res.b.istDezimal?.() ? '=' : '≈'} ${a.dezText}</span>` : '';
    erg.innerHTML = `${dez}<span class="tr-haupt">${katex(`${vorschau ? '' : '=' }${a.tex}`)}</span>`;
  };
  const fehlerZeigen = (m) => { erg.classList.add('fehler'); erg.classList.remove('vorschau'); erg.textContent = m; };

  const statusZeichnen = () => {
    const teile = [];
    if (zustand.shift) teile.push('<b class="s">SHIFT</b>');
    if (zustand.alpha || zustand.ausstehend) teile.push(`<b class="a">${zustand.ausstehend === 'sto' ? 'STO' : zustand.ausstehend === 'rcl' ? 'RCL' : 'ALPHA'}</b>`);
    if (zustand.hyp) teile.push('<b class="h">hyp</b>');
    teile.push(`<span>${WINKEL_NAME[z.winkel]}</span>`);
    if (z.vars.M !== undefined && z.vars.M.f !== 0) teile.push('<span>M</span>');
    teile.push(`<span>${zustand.bruch ? 'Bruch' : 'Dezimal'}</span>`);
    status.innerHTML = teile.join('');
    q('.a-modus').textContent = WINKEL_NAME[z.winkel];
    q('.a-shift').classList.toggle('an', zustand.shift);
    q('.a-alpha').classList.toggle('an', zustand.alpha || !!zustand.ausstehend);
    q('.a-hyp').classList.toggle('an', zustand.hyp);
    huelle.classList.toggle('mit-shift', zustand.shift);
    varsZeile.hidden = !(zustand.alpha || zustand.ausstehend);
  };
  const varsZeichnen = () => {
    varsZeile.innerHTML = `<span>${zustand.ausstehend === 'sto' ? 'Speichern in' : zustand.ausstehend === 'rcl' ? 'Abrufen aus' : 'Variable'}</span>${VAR.map((v) => `<button data-v="${v}" title="${z.vars[v] !== undefined ? 'Wert: ' + anzeige(z.vars[v]).text : 'leer'}"${z.vars[v] !== undefined ? ' class="belegt"' : ''}>${v}</button>`).join('')}`;
  };

  // ----- Eingabe -----
  const auswahl = (a, b = a) => { ein.setSelectionRange(a, b); };
  const einfuegen = (text) => {
    if (zustand.nachErgebnis) {
      ein.value = OPERATOREN.has(text) && z.ans ? 'Ans' : '';
      zustand.nachErgebnis = false;
      auswahl(ein.value.length);
    }
    const a = ein.selectionStart ?? ein.value.length, b = ein.selectionEnd ?? a;
    ein.value = ein.value.slice(0, a) + text + ein.value.slice(b);
    const platz = text.indexOf('□');
    if (platz >= 0) auswahl(a + platz, a + platz + 1); else auswahl(a + text.length);
    if (!handy()) ein.focus({ preventScroll: true });
    vorschau();
  };

  const vorschau = () => {
    formelZeichnen();
    if (!ein.value.trim() || ein.value.includes('□')) { ergebnisZeichnen(null); return; }
    try { const r = auswerten(einlesen(ein.value), umgebung(), z.winkel); ergebnisZeichnen(r, /π/.test(ein.value), true); } catch { ergebnisZeichnen(null); }
  };

  const gleich = () => {
    const text = ein.value.trim();
    if (!text) return;
    if (text.includes('□')) { fehlerZeigen('Nicht alle Felder sind ausgefüllt'); return; }
    try {
      const r = auswerten(einlesen(text), umgebung(), z.winkel);
      z.ans = wertAus(r);
      const mitPi = /π/.test(text);
      const a = anzeige(r, { bruch: true, mitPi });
      z.verlauf.unshift({ a: text, e: a.text, t: a.tex });
      if (z.verlauf.length > 50) z.verlauf.length = 50;
      Object.assign(zustand, { nachErgebnis: true, letzt: { r, mitPi }, verlaufPos: -1 });
      formelZeichnen();
      ergebnisZeichnen(r, mitPi);
      sichern();
    } catch (e) {
      fehlerZeigen(e instanceof RechenFehler ? e.message : 'Syntaxfehler');
    }
  };

  // ◀ ▶ springen zum nächsten freien Feld, sonst ein Zeichen weiter
  const springe = (richtung) => {
    const t = ein.value, a = ein.selectionStart ?? 0, b = ein.selectionEnd ?? a;
    if (zustand.nachErgebnis) { zustand.nachErgebnis = false; auswahl(t.length); formelZeichnen(); return; }
    if (richtung > 0) {
      const n = t.indexOf('□', b);
      if (n >= 0) auswahl(n, n + 1); else auswahl(Math.min(t.length, b + (a === b ? 1 : 0)));
    } else {
      const n = t.lastIndexOf('□', a - 1);
      if (n >= 0 && n < a) auswahl(n, n + 1); else auswahl(Math.max(0, a - (a === b ? 1 : 0)));
    }
    formelZeichnen();
  };

  const aktion = (t) => {
    switch (t.a) {
      case 'shift': zustand.shift = !zustand.shift; zustand.alpha = false; break;
      case 'alpha': zustand.alpha = !zustand.alpha; zustand.ausstehend = null; zustand.shift = false; varsZeichnen(); break;
      case 'links': springe(-1); break;
      case 'rechts': springe(1); break;
      case 'modus': z.winkel = WINKEL[(WINKEL.indexOf(z.winkel) + 1) % 3]; sichern(); if (zustand.nachErgebnis) gleich(); else vorschau(); break;
      case 'hyp': zustand.hyp = !zustand.hyp; break;
      case 'sd': {
        if (zustand.shift) { zustand.shift = false; einfuegen('zufall()'); break; }
        zustand.bruch = !zustand.bruch;
        if (zustand.nachErgebnis && zustand.letzt) ergebnisZeichnen(zustand.letzt.r, zustand.letzt.mitPi); else vorschau();
        break;
      }
      case 'sto': zustand.shift = false; zustand.alpha = false; if (!z.ans) { fehlerZeigen('Noch kein Ergebnis'); zustand.ausstehend = null; } else zustand.ausstehend = 'sto'; varsZeichnen(); break;
      case 'rcl': zustand.shift = false; zustand.alpha = false; zustand.ausstehend = 'rcl'; varsZeichnen(); break;
      case 'mplus': {
        const minus = zustand.shift; zustand.shift = false;
        let r;
        try { r = ein.value.trim() && !zustand.nachErgebnis ? auswerten(einlesen(ein.value), umgebung(), z.winkel) : z.ans; } catch { r = null; }
        if (!r) { fehlerZeigen('Noch kein Ergebnis'); break; }
        const m = z.vars.M ?? { f: 0, b: null };
        z.vars.M = { f: m.f + (minus ? -r.f : r.f), b: null };
        sichern(); break;
      }
      case 'del': {
        if (zustand.nachErgebnis) { zustand.nachErgebnis = false; auswahl(ein.value.length); }
        const a = ein.selectionStart ?? 0, b = ein.selectionEnd ?? a;
        if (a > 0) {
          const m = NAME_VOR_CURSOR.exec(ein.value.slice(0, a));
          const n = m ? m[0].length : 1;
          ein.value = ein.value.slice(0, a - n) + ein.value.slice(a);
          if (a !== b) auswahl(a - n, a - n + (b - a)); else auswahl(a - n);
        }
        vorschau(); break;
      }
      case 'ac': {
        if (zustand.shift) { schliessen(); zustand.shift = false; break; }
        ein.value = ''; erg.innerHTML = ''; erg.classList.remove('fehler', 'vorschau');
        Object.assign(zustand, { nachErgebnis: false, letzt: null, ausstehend: null, alpha: false, shift: false, hyp: false });
        formelZeichnen(); break;
      }
      case 'gleich': gleich(); break;
      case 'ans': zustand.shift = false; einfuegen('Ans'); break;
    }
    statusZeichnen();
  };

  const druecke = (t) => {
    if (t.a) { aktion(t); return; }
    let text = zustand.shift && t.insS ? t.insS : t.ins;
    if (t.hyp && zustand.hyp) text = `${zustand.shift ? 'a' : ''}${t.l}h(`;
    zustand.shift = false; zustand.hyp = false;
    einfuegen(text);
    statusZeichnen();
  };

  huelle.addEventListener('click', (e) => { const b = e.target.closest('.tr-taste'); if (b) druecke(TASTEN[+b.dataset.i]); });
  huelle.addEventListener('pointerdown', (e) => { if (e.target.closest('.tr-taste, .tr-vars button')) e.preventDefault(); });
  formelEl.addEventListener('click', () => { if (!handy()) { ein.focus({ preventScroll: true }); auswahl(ein.value.length); formelZeichnen(); } });

  varsZeile.addEventListener('click', (e) => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    const v = b.dataset.v;
    if (zustand.ausstehend === 'sto') { z.vars[v] = wertAus(z.ans); sichern(); }
    else einfuegen(v);
    zustand.alpha = false; zustand.ausstehend = null;
    varsZeichnen(); statusZeichnen();
  });

  // physische Tastatur
  ein.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); gleich(); return; }
    if (e.key === 'Escape') { schliessen(); return; }
    if (e.key === 'Tab') { e.preventDefault(); springe(e.shiftKey ? -1 : 1); return; }
    if (e.key === 'Backspace') { e.preventDefault(); aktion({ a: 'del' }); return; }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const n = Math.max(-1, Math.min(z.verlauf.length - 1, zustand.verlaufPos + (e.key === 'ArrowUp' ? 1 : -1)));
      zustand.verlaufPos = n;
      ein.value = n < 0 ? '' : z.verlauf[n].a;
      zustand.nachErgebnis = false; auswahl(ein.value.length); vorschau();
      return;
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      if (e.key === '/') { einfuegen('÷'); return; }
      einfuegen({ '*': '×', '-': '−' }[e.key] || e.key);
    }
  });
  ein.addEventListener('input', () => { zustand.nachErgebnis = false; vorschau(); });
  ein.addEventListener('keyup', (e) => { if (e.key.startsWith('Arrow') || e.key === 'Home' || e.key === 'End') formelZeichnen(); });
  huelle.addEventListener('keydown', (e) => e.stopPropagation());

  // ----- Verlauf -----
  const verlaufZeichnen = () => {
    verlaufBox.innerHTML = `<div class="tr-vl-kopf"><b>Verlauf</b><button id="trVlLeer" ${z.verlauf.length ? '' : 'disabled'}>Leeren</button><button id="trVlZu">Zurück</button></div>
      <div class="tr-vl-liste">${z.verlauf.length ? z.verlauf.map((v, i) => `<div class="tr-vl-eintrag"><button data-a="${i}" class="tr-vl-a">${katex(eingabeTex(v.a) || v.a)}</button><button data-e="${i}" class="tr-vl-e">${katex(`= ${v.t || v.e}`)}</button></div>`).join('') : '<p class="tr-vl-leer">Noch nichts gerechnet.</p>'}</div>`;
  };
  q('#trVerlaufKnopf').onclick = () => { verlaufBox.hidden = !verlaufBox.hidden; if (!verlaufBox.hidden) verlaufZeichnen(); };
  verlaufBox.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]'), r = e.target.closest('[data-e]');
    if (e.target.closest('#trVlZu')) { verlaufBox.hidden = true; return; }
    if (e.target.closest('#trVlLeer')) { z.verlauf = []; sichern(); verlaufZeichnen(); return; }
    if (a) { ein.value = z.verlauf[+a.dataset.a].a; zustand.nachErgebnis = false; verlaufBox.hidden = true; auswahl(ein.value.length); vorschau(); }
    if (r) { verlaufBox.hidden = true; einfuegen(`(${z.verlauf[+r.dataset.e].a})`); }
  });

  // ----- Öffnen, Schließen, Verschieben -----
  function handy() { return window.matchMedia('(max-width: 700px)').matches; }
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
      z.x = Math.max(8, innerWidth - 400);
      z.y = (kopf ? kopf.offsetHeight : 60) + 12;
    }
    begrenzen();
  };
  let ziehen = null;
  q('#trKopf').addEventListener('pointerdown', (e) => {
    if (handy() || e.target.closest('button')) return;
    const b = huelle.getBoundingClientRect();
    ziehen = { dx: e.clientX - b.left, dy: e.clientY - b.top };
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
    platzieren(); statusZeichnen(); varsZeichnen(); formelZeichnen();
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
