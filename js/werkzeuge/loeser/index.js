// Werkzeug: Gleichungen & Terme – ein Löser für alles, Schritt für Schritt

import { Polynom } from '../../core/polynom.js';
import { einlesen, normalisieren, tex, alsPoly, variablenVon, echteVariablen, nennerMitVariable, setzeDezimal, enthaelt, EingabeFehler } from '../../core/symbolik.js';
import { vereinfache } from './vereinfachen.js';
import { loeseGleichung, GRUNDMENGEN, standardZiel } from './gleichung.js';
import { vereinfacheBruchterm } from './bruchterm.js';
import { QUAD } from './polygleichung.js';
import { istTranszendent } from './transzendent.js';
import { faktorisiere, polynomdivision, horner } from '../terme/index.js';
import { MERK } from './merk.js';
import { BEISPIELE } from './beispiele.js';
import { graphHtml } from './graph.js';
import { pruefe, naechsterSchritt, umformung } from './versuch.js';
import { mitWarum } from './warum.js';
import { formel, mitFormeln } from '../../ui/formel.js';
import { icon } from '../../ui/icons.js';

const TERM_METHODEN = [['vereinfachen', 'Vereinfachen'], ['faktorisieren', 'Faktorisieren'], ['division', 'Division'], ['horner', 'Horner']];
const TYPEN = { linear: 'Lineare Gleichung', quadratisch: 'Quadratische Gleichung', nullprodukt: 'Produkt gleich null', bruchgleichung: 'Bruchgleichung', formel: 'Formel umstellen', aussage: 'Aussage', wurzelgleichung: 'Wurzelgleichung', betragsgleichung: 'Betragsgleichung', exponentialgleichung: 'Exponentialgleichung', logarithmusgleichung: 'Logarithmusgleichung', naeherung: 'Näherungslösung', trigonometrisch: 'Trigonometrische Gleichung', ungleichung: 'Ungleichung' };

// ---------- Analyse ----------
export function analysiere(text) {
  const baum = einlesen(text);
  const vars = echteVariablen(baum);
  const bruch = nennerMitVariable(baum).length > 0;
  if (baum.t === 'gl') {
    if (baum.rel) return { art: 'gleichung', baum, ungleichung: true, transzendent: true, trig: enthaelt(baum, (k) => k.t === 'fn' && ['sin', 'cos', 'tan'].includes(k.n)), vars, grad: null };
    if (istTranszendent(baum)) return { art: 'gleichung', baum, transzendent: true, trig: enthaelt(baum, (k) => k.t === 'fn' && ['sin', 'cos', 'tan'].includes(k.n)), vars, grad: null };
    if (vars.length >= 2 || (variablenVon(baum).has('π') && vars.length)) return { art: 'gleichung', baum, formel: true, vars, nach: standardZiel(baum) };
    if (bruch) return { art: 'gleichung', baum, bruch: true, vars, grad: null };
    const pl = alsPoly(baum.l), pr = alsPoly(baum.r);
    if (!pl || !pr) return { art: 'gleichung', baum, grad: null, vars };
    const d = pl.sub(pr), vs = d.variablen();
    return { art: 'gleichung', baum, grad: vs.length === 1 ? d.grad(vs[0]) : vs.length ? null : 0, vars };
  }
  return { art: 'term', baum, bruch, vars };
}

// Einzelvariable für die Polynom-Werkzeuge (die mit x rechnen)
function mitX(text, vars) {
  if (vars.length > 1) throw new EingabeFehler('Dafür darf nur eine Variable vorkommen.');
  const v = vars[0] || 'x';
  const roh = normalisieren(text);
  const ein = v === 'x' ? roh : roh.replace(new RegExp(v, 'g'), 'x');
  const zurueck = (t) => (v === 'x' ? t : t.replace(/(?<![a-zA-Z\\])x(?![a-zA-Z])/g, v));
  return { ein, zurueck, v };
}

const ausTerme = (r, zurueck) => ({
  schritte: r.schritte.map((s) => ({ titel: s.titel, zeilen: s.text ? [zurueck(s.text)] : [], tex: s.tex ? zurueck(s.tex) : undefined })),
  art: r.art, text: r.text, tex: zurueck(r.tex),
});

export function loese(z) {
  setzeDezimal(/\d[.,]\d/.test(z.eingabe));
  const a = analysiere(z.eingabe);
  if (a.art === 'gleichung') {
    const r = loeseGleichung(a.baum, { grund: z.grund, methode: z.methodeG, nach: z.nach, winkel: z.winkel, bereich: z.bereich });
    const typ = r.parameter ? 'Gleichung mit Parameter' : r.typ === 'hoeher' ? `Gleichung ${a.grad}. Grades` : TYPEN[r.typ] || 'Gleichung';
    if (r.parameter) r.merk = 'parameter';
    return { ...r, typ, merk: r.merk, analyse: a };
  }
  const m = a.bruch ? 'vereinfachen' : z.methodeT;
  if (a.bruch) {
    const r = vereinfacheBruchterm(a.baum);
    return { ...r, typ: 'Bruchterm', merk: 'bruchterm', analyse: a };
  }
  if (m === 'vereinfachen') {
    const { schritte, ergebnis } = vereinfache(a.baum);
    return {
      typ: 'Term', merk: 'vereinfachen', analyse: a,
      schritte: [{ titel: 'Term', tex: tex(a.baum) }, ...schritte],
      art: 'eindeutig', text: schritte.length ? 'Vereinfacht' : 'Schon vereinfacht', tex: tex(ergebnis),
    };
  }
  const { ein, zurueck, v } = mitX(z.eingabe, a.vars);
  if (m === 'faktorisieren') {
    const p = alsPoly(a.baum);
    if (!p) throw new EingabeFehler('Nur ganzrationale Terme lassen sich so faktorisieren.');
    const poly = new Polynom(Array.from({ length: Math.max(1, p.grad(v) + 1) }, (_, i) => p.koef(v, i)));
    const r = faktorisiere(poly);
    if (r.fehler) throw new EingabeFehler(r.fehler);
    return { typ: 'Term', merk: 'faktorisieren', analyse: a, ...ausTerme(r, zurueck) };
  }
  const zweit = normalisieren(m === 'division' ? z.divisor : z.stelle);
  if (!zweit) throw new EingabeFehler(m === 'division' ? 'Bitte einen Divisor eingeben.' : 'Bitte eine Stelle eingeben.');
  const r = m === 'division' ? polynomdivision(ein, v === 'x' ? zweit : zweit.replace(new RegExp(v, 'g'), 'x')) : horner(ein, zweit);
  return { typ: 'Term', merk: m, analyse: a, ...ausTerme(r, zurueck) };
}

// ---------- Darstellung ----------
function schritteHtml(schritte, lang) {
  return `<ol class="rw-schritte lo-schritte">${schritte.map((s, i) => `<li>
    <div class="rw-s-kopf"><span class="schritt-nr">${i + 1}</span><b>${s.titel}</b>${s.op ? `<span class="lo-op">${formel(`\\mid\\ ${s.op}`)}</span>` : ''}</div>
    ${lang && s.warum ? `<p class="lo-warum"><b class="lo-warum-l">Warum?</b>${mitFormeln(s.warum)}</p>` : ''}
    ${lang && s.zeilen?.length ? `<ul class="lo-zeilen">${s.zeilen.map((z) => `<li>${mitFormeln(z)}</li>`).join('')}</ul>` : ''}
    ${s.tex ? `<div class="rw-tex">${formel(s.tex, { block: true })}</div>` : ''}
  </li>`).join('')}</ol>`;
}

function merkHtml(key) {
  const m = MERK[key];
  if (!m) return '';
  return `<details class="lo-merk"><summary>${icon('buch')}So geht's: ${m.titel}</summary><ul>${m.punkte.map((p) => `<li>${mitFormeln(p)}</li>`).join('')}</ul><div class="lo-bsp"><span>Beispiel</span>${formel(m.beispiel, { block: true })}</div></details>`;
}

function probeHtml(probe, v) {
  if (!probe?.length) return '';
  return `<h2 class="rw-h2">Probe</h2><div class="lo-probe">${probe.map((p) => `<div class="lo-probe-k ${p.ok ? 'ok' : 'falsch'}">
    <span>${formel(`${v} = ${p.wertTex || p.wert.tex()}`)}</span>
    <div>${formel(`\\displaystyle \\text{links: }\\ ${p.links}`)}</div><div>${formel(`\\displaystyle \\text{rechts: }\\ ${p.rechts}`)}</div>
    <b>${p.ok ? '✓ Beide Seiten stimmen überein.' : '✗ Die Seiten sind verschieden.'}</b></div>`).join('')}</div>`;
}

// ---------- Werkzeug ----------
export function loeserWerkzeug(huelle, { speicher, sichern }) {
  const z = speicher.loeserZustand || (speicher.loeserZustand = {});
  Object.assign(z, { modus: 'loesen', eingabe: '3(x - 2) + 4 = 2x - 1', methodeT: 'vereinfachen', methodeG: 'passend', winkel: 'bogen', bereich: 'intervall', tiefe: 'lang', grund: 'R', divisor: 'x - 1', stelle: '2', ...z });

  huelle.innerHTML = `<section class="rw lo">
    <div class="rw-eingabe">
      <div class="rw-kopf"><h1>Gleichungen &amp; Terme</h1></div>
      <label class="rw-feld lo-haupt"><span>Term oder Gleichung</span><div><input id="loEin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="z. B. 3(x − 2) + 4 = 2x − 1"></div></label>
      <div class="lo-vorschau" id="loVorschau"></div>
      <div class="lo-optionen" id="loOpt"></div>
      <label class="rw-feld" id="loZweitW" hidden><span id="loZweitL"></span><div><input id="loZweit" autocomplete="off" spellcheck="false"></div></label>
      <div class="lo-leiste">
        <button class="rw-chip" id="loBspKnopf">${icon('tabelle')}Beispiele</button>
        <button class="rw-chip" id="loLeer">${icon('reset')}Leeren</button>
        <div class="segment lo-tiefe" id="loTiefe"><button data-t="lang">Ausführlich</button><button data-t="kurz">Kurz</button></div>
      </div>
      <div class="lo-bib" id="loBib" hidden>
        <div class="lo-bib-suche">${icon('suche')}<input id="loBibSuche" type="search" placeholder="Beispiele durchsuchen …" autocomplete="off"></div>
        <div class="lo-bib-liste" id="loBibListe"></div>
      </div>
    </div>
    <div class="rw-weg lo-rechts">
      <div class="segment lo-modus" id="loModus"><button data-m="loesen">Lösungsweg</button><button data-m="versuch">Selbst versuchen</button></div>
      <div id="loWeg"></div>
    </div>
  </section>`;

  const q = (s) => huelle.querySelector(s);
  const ein = q('#loEin'), vorschau = q('#loVorschau'), opt = q('#loOpt'), weg = q('#loWeg');
  const zweitW = q('#loZweitW'), zweit = q('#loZweit');

  const segment = (id, liste, aktiv) => `<div class="segment" id="${id}">${liste.map(([k, t]) => `<button data-k="${k}" class="${k === aktiv ? 'aktiv' : ''}">${t}</button>`).join('')}</div>`;

  const rechne = () => {
    q('#loTiefe').querySelectorAll('button').forEach((b) => b.classList.toggle('aktiv', b.dataset.t === z.tiefe));
    ein.classList.remove('fehler');
    let a = null;
    try {
      if (!z.eingabe.trim()) throw new EingabeFehler('');
      setzeDezimal(/\d[.,]\d/.test(z.eingabe));
      a = analysiere(z.eingabe);
      vorschau.innerHTML = formel(tex(a.baum), { block: true });
    } catch (e) {
      vorschau.innerHTML = e.message ? `<span class="lo-fehler">${e.message}</span>` : '';
      opt.innerHTML = ''; zweitW.hidden = true;
      weg.innerHTML = `<p class="rw-leer">${e.message ? 'Bitte die Eingabe prüfen.' : 'Gib einen Term oder eine Gleichung ein – oder wähle ein Beispiel.'}</p>`;
      if (e.message) ein.classList.add('fehler');
      sichern();
      return;
    }
    // Optionen
    let o = '';
    if (a.art === 'term') { if (!a.bruch) o += segment('loMT', TERM_METHODEN, z.methodeT); }
    else if (a.formel) {
      const nach = a.vars.includes(z.nach) ? z.nach : a.nach;
      o += `<div class="lo-grund"><span>Umstellen nach</span>${segment('loNach', a.vars.map((v) => [v, formel(v)]), nach)}</div>`;
    } else {
      if (a.grad >= 2) o += segment('loMG', QUAD, QUAD.some(([k]) => k === z.methodeG) ? z.methodeG : 'passend');
      if (a.trig) {
        o += `<div class="lo-grund"><span>Winkel</span>${segment('loW', [['bogen', 'Bogenmaß'], ['grad', 'Gradmaß']], z.winkel)}</div>`;
        if (!a.ungleichung) o += `<div class="lo-grund"><span>Lösungen</span>${segment('loB', [['intervall', z.winkel === 'grad' ? '0° bis 360°' : formel('[0;\\,2\\pi[')], ['alle', 'alle (mit k)']], z.bereich)}</div>`;
      }
      if (!a.transzendent && (a.vars?.length || a.grad === null)) o += `<div class="lo-grund"><span>Grundmenge</span>${segment('loG', Object.keys(GRUNDMENGEN).map((k) => [k, formel(GRUNDMENGEN[k])]), z.grund)}</div>`;
    }
    opt.innerHTML = o;
    const zw = a.art === 'term' && !a.bruch && (z.methodeT === 'division' || z.methodeT === 'horner');
    zweitW.hidden = !zw;
    if (zw) {
      q('#loZweitL').textContent = z.methodeT === 'division' ? 'Divisor' : `Stelle ${a.vars[0] || 'x'}₀`;
      const w = z.methodeT === 'division' ? z.divisor : z.stelle;
      if (zweit.value !== w) zweit.value = w;
    }
    q('#loModus').querySelectorAll('button').forEach((b) => b.classList.toggle('aktiv', b.dataset.m === z.modus));
    q('#loTiefe').hidden = z.modus === 'versuch';
    if (z.modus === 'versuch') { versuchZeichnen(a); sichern(); return; }
    try {
      const r = loese(z);
      const lang = z.tiefe === 'lang';
      const v = r.variable || r.analyse.vars?.[0] || 'x';
      mitWarum(r.schritte, v);
      weg.innerHTML = `<div class="lo-typ"><span class="lo-chip">${r.typ}</span>${merkHtml(r.merk)}</div>
        ${schritteHtml(r.schritte, lang)}
        <div class="rw-ergebnis ${r.art}"><span>${r.text}</span>${formel(r.tex, { block: true })}</div>
        ${graphHtml(r, r.analyse.baum, { grad: z.winkel === 'grad' })}
        ${probeHtml(r.probe, v)}`;
    } catch (e) {
      weg.innerHTML = `<p class="rw-leer">${e instanceof EingabeFehler || e.message ? e.message : 'Das kann der Löser noch nicht.'}</p>`;
    }
    sichern();
  };

  // Selbst versuchen
  const vopt = () => ({ grund: z.grund, winkel: z.winkel, bereich: 'intervall' });
  const versuchZeichnen = (a, fokus = false) => {
    if (a.formel || (a.art === 'term' && a.bruch)) { weg.innerHTML = `<p class="rw-leer">${a.formel ? 'Formeln stellst du am besten mit dem Lösungsweg um.' : 'Bruchterme gibt es hier nur als Lösungsweg.'}</p>`; return; }
    if (!z.versuch || z.versuch.aufgabe !== z.eingabe) z.versuch = { aufgabe: z.eingabe, schritte: [], fertig: false };
    const vs = z.versuch;
    const alle = [z.eingabe, ...vs.schritte];
    const opHtml = (o) => (o ? formel(`\\mid\\ ${o.op}`) : '');
    const zeilen = alle.map((t, i) => {
      let f = t; try { f = formel(t.split(/;|\boder\b/).map((s) => tex(einlesen(s))).join('\\quad\\text{oder}\\quad ')); } catch { /* roh */ }
      const letzte = i === alle.length - 1;
      const o = letzte ? null : umformung(t, alle[i + 1]);
      return `<li class="${i ? 'ok' : 'start'}"><span class="lo-v-nr">${i ? '✓' : ''}</span><span class="lo-v-f">${f}</span><span class="lo-v-op${letzte ? ' entwurf' : ''}"${letzte ? ' id="loVOp"' : ''}>${opHtml(o)}</span></li>`;
    }).join('');
    const ziel = a.art === 'term' ? 'Vereinfache Schritt für Schritt.' : a.ungleichung ? 'Forme um, bis die Variable allein steht (z. B. x < 3).' : 'Forme um, bis die Variable allein steht. Mehrere Lösungen mit „;“ trennen.';
    weg.innerHTML = `<div class="lo-versuch">
      <p class="lo-v-ziel">${ziel}</p>
      <ol class="lo-v-liste">${zeilen}</ol>
      ${vs.fertig ? `<div class="rw-ergebnis eindeutig"><span>Geschafft!</span><p class="lo-v-lob">Alles richtig umgeformt.</p></div><div class="lo-v-knoepfe"><button class="rw-chip" data-v="muster">${icon('buch')}Lösungsweg vergleichen</button><button class="rw-chip" data-v="neu">${icon('reset')}Neu beginnen</button></div>` : `
      <div class="lo-v-ein"><input id="loVEin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="nächster Schritt …" value="${(vs.entwurf || '').replace(/"/g, '&quot;')}"><button class="knopf haupt" data-v="pruefen">Prüfen</button></div>
      <div class="lo-v-vorschau" id="loVVor"></div>
      ${vs.meldung ? `<div class="lo-v-meldung ${vs.warnung ? 'warnung' : vs.meldungOk ? 'ok' : 'falsch'}">${mitFormeln(vs.meldung)}</div>` : ''}
      ${vs.tipp ? `<div class="lo-v-tipp">${mitFormeln(vs.tipp)}</div>` : ''}
      <div class="lo-v-knoepfe"><button class="rw-chip" data-v="tipp">${icon('tipp')}${vs.tippStufe ? 'Noch ein Tipp' : 'Tipp'}</button><button class="rw-chip" data-v="zeigen">${icon('pfeil')}Schritt zeigen</button>${vs.schritte.length ? `<button class="rw-chip" data-v="zurueck">${icon('undo')}Letzten Schritt löschen</button>` : ''}</div>`}
    </div>`;
    const vin = q('#loVEin');
    if (vin) {
      const vor = () => {
        vs.entwurf = vin.value;
        const opEl = q('#loVOp');
        if (opEl) { let o = null; try { if (vin.value.trim()) o = umformung(alle.at(-1), vin.value); } catch { o = null; } opEl.innerHTML = opHtml(o); }
        let h = ''; try { if (vin.value.trim()) h = formel(vin.value.split(/;|\boder\b/).filter((s) => s.trim()).map((s) => tex(einlesen(s))).join('\\quad\\text{oder}\\quad ')); } catch { h = ''; } q('#loVVor').innerHTML = h; };
      vin.addEventListener('input', () => { vor(); sichern(); });
      vin.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); versuchAktion('pruefen'); } });
      vor();
      if (fokus) vin.focus();
    }
  };
  const versuchAktion = (was) => {
    const vs = z.versuch, a = analysiere(z.eingabe);
    const vorher = vs.schritte.at(-1) || z.eingabe;
    if (was === 'muster') { z.modus = 'loesen'; rechne(); return; }
    if (was === 'neu') { z.versuch = null; rechne(); return; }
    if (was === 'zurueck') { vs.schritte.pop(); vs.meldung = vs.tipp = ''; vs.tippStufe = 0; }
    if (was === 'pruefen') {
      const t = (vs.entwurf || '').trim();
      if (!t) return;
      let res; try { res = pruefe(z.eingabe, vorher, t, vopt()); } catch (e) { res = { ok: false, meldung: e.message || 'Das kann ich nicht prüfen.' }; }
      vs.meldung = res.meldung; vs.meldungOk = res.ok; vs.warnung = !!res.warnung; vs.tipp = '';
      if (res.ok) { vs.schritte.push(t); vs.entwurf = ''; vs.fertig = !!res.fertig; vs.tippStufe = 0; }
    }
    if (was === 'tipp' || was === 'zeigen') {
      let n = null; try { n = naechsterSchritt(vorher, vopt(), z.eingabe); } catch { n = null; }
      if (!n) vs.tipp = 'Hier fällt mir kein Tipp ein – schau in den Lösungsweg.';
      else if (was === 'tipp') {
        // Tipp 1: was als Nächstes dran ist und warum; Tipp 2: die konkrete Umformung
        vs.tippStufe = (vs.tippStufe || 0) + 1;
        if (vs.tippStufe === 1) vs.tipp = `<b>Nächster Schritt: ${n.titel}</b>${n.warum ? `<br>${n.warum}` : ''}`;
        else vs.tipp = `<b>${n.titel}</b>${n.op ? ` \\(\\mid\\ ${n.op}\\)` : ''}${n.zeilen?.[0] ? `<br>${n.zeilen[0]}` : n.warum ? `<br>${n.warum}` : ''}`;
      }
      else if (n.eingabe) { vs.entwurf = n.eingabe; vs.tipp = `<b>${n.titel}</b> – prüfe den Schritt und mach dann weiter.`; }
      else vs.tipp = `<b>${n.titel}</b>${n.tex ? ` \\(${n.tex}\\)` : ''}`;
    }
    versuchZeichnen(a, true);
    sichern();
  };
  weg.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) versuchAktion(b.dataset.v); });
  q('#loModus').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) { z.modus = b.dataset.m; rechne(); } });

  // Beispielbibliothek
  const bib = q('#loBib'), bibListe = q('#loBibListe'), bibSuche = q('#loBibSuche');
  z.bibOffen ||= {};
  const bibZeichnen = () => {
    const such = bibSuche.value.trim().toLowerCase().replace(/\s/g, '');
    bibListe.innerHTML = BEISPIELE.map((g, gi) => {
      const treffer = g.liste.map((b, i) => ({ b, i })).filter(({ b }) => !such || b.t.toLowerCase().replace(/\s/g, '').includes(such) || g.titel.toLowerCase().includes(such));
      if (!treffer.length) return '';
      const offen = such || z.bibOffen[gi];
      return `<details ${offen ? 'open' : ''} data-g="${gi}"><summary>${g.titel}<span>${treffer.length}</span></summary><div class="lo-bib-k">${treffer.map(({ b, i }) => {
        let t = b.t; try { setzeDezimal(/\d[.,]\d/.test(t)); t = formel(tex(einlesen(b.t))); } catch { /* roh */ }
        return `<button data-g="${gi}" data-i="${i}">${t}${b.z ? `<small>${b.m === 'division' ? ': ' : 'x₀ = '}${b.z}</small>` : ''}</button>`;
      }).join('')}</div></details>`;
    }).join('') || '<p class="rw-leer">Nichts gefunden.</p>';
  };
  q('#loBspKnopf').onclick = () => { bib.hidden = !bib.hidden; q('#loBspKnopf').classList.toggle('aktiv', !bib.hidden); if (!bib.hidden) { bibZeichnen(); } };
  bibSuche.addEventListener('input', bibZeichnen);
  bibListe.addEventListener('toggle', (e) => { const d = e.target.closest('details'); if (d && !bibSuche.value) { z.bibOffen[d.dataset.g] = d.open; sichern(); } }, true);
  bibListe.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-i]');
    if (!b) return;
    const bsp = BEISPIELE[+b.dataset.g].liste[+b.dataset.i];
    z.eingabe = bsp.t;
    if (!bsp.t.includes('=')) z.methodeT = bsp.m || 'vereinfachen';
    if (bsp.m === 'division') z.divisor = bsp.z;
    if (bsp.m === 'horner') z.stelle = bsp.z;
    ein.value = z.eingabe;
    if (matchMedia('(max-width: 900px)').matches) { bib.hidden = true; q('#loBspKnopf').classList.remove('aktiv'); }
    rechne();
    if (matchMedia('(max-width: 900px)').matches) weg.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  ein.addEventListener('input', () => { z.eingabe = ein.value; rechne(); });
  zweit.addEventListener('input', () => { if (z.methodeT === 'division') z.divisor = zweit.value; else z.stelle = zweit.value; rechne(); });
  opt.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    const seg = b.closest('.segment').id;
    if (seg === 'loMT') z.methodeT = b.dataset.k;
    if (seg === 'loMG') z.methodeG = b.dataset.k;
    if (seg === 'loG') z.grund = b.dataset.k;
    if (seg === 'loNach') z.nach = b.dataset.k;
    if (seg === 'loW') z.winkel = b.dataset.k;
    if (seg === 'loB') z.bereich = b.dataset.k;
    rechne();
  });
  q('#loTiefe').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { z.tiefe = b.dataset.t; rechne(); } });
  q('#loLeer').onclick = () => { z.eingabe = ''; ein.value = ''; rechne(); ein.focus(); };

  ein.value = z.eingabe;
  rechne();
  return () => {};
}
