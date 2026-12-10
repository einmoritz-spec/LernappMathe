import { laden, BEREICHE, JAHRGAENGE, bereich, alleThemen, thema, istFertig, jahrgangVon, TRAINER } from './daten.js';
import { hydrateIcons, icon } from './ui/icons.js';
import { mitFormeln } from './ui/formel.js';
import { SchrittAnsicht } from './ui/schritt.js';
import { Grafik, FARBEN } from './ui/grafik.js';
import { tex } from './core/ausdruck.js';

const $ = (s, r = document) => r.querySelector(s);
const SPEICHER = 'mathe:v1';

// ---------- Speicher ----------
const speicher = (() => { try { return JSON.parse(localStorage.getItem(SPEICHER)) || {}; } catch { return {}; } })();
speicher.klasse ??= 10;
speicher.fortschritt ??= {};
speicher.zuletzt ??= [];
const sichern = () => { try { localStorage.setItem(SPEICHER, JSON.stringify(speicher)); } catch { /* privat */ } };

// ---------- Kunst für die Bereichs-Einstiege ----------
const KUNST = {
  zahlen: `<svg viewBox="0 0 320 180"><g fill="none" stroke="currentColor" stroke-width="2" opacity=".9">
    <text x="28" y="78" font-size="46" font-family="Cambria Math, serif" fill="currentColor" stroke="none">½</text>
    <text x="104" y="140" font-size="54" font-family="Cambria Math, serif" fill="currentColor" stroke="none" opacity=".75">√2</text>
    <text x="206" y="74" font-size="44" font-family="Cambria Math, serif" fill="currentColor" stroke="none" opacity=".85">x²</text>
    <text x="232" y="150" font-size="40" font-family="Cambria Math, serif" fill="currentColor" stroke="none" opacity=".6">%</text>
    <path d="M20 165h280" opacity=".35"/><path d="M60 160v10M120 160v10M180 160v10M240 160v10" opacity=".35"/></g></svg>`,
  raum: `<svg viewBox="0 0 320 180"><g fill="none" stroke="currentColor" stroke-width="2.4">
    <path d="M40 150 150 40l60 110z" fill="currentColor" fill-opacity=".1"/><circle cx="230" cy="80" r="46" opacity=".7"/>
    <path d="M150 40v110" stroke-dasharray="4 5" opacity=".6"/><path d="M150 138h12v12" opacity=".6"/>
    <path d="M190 150l90-40" opacity=".5"/></g></svg>`,
  funktionen: `<svg viewBox="0 0 320 180"><g fill="none" stroke="currentColor">
    <path d="M20 120h280M110 20v150" stroke-width="1.6" opacity=".45"/>
    <path d="M30 160c40-130 80-140 110-60s70 60 150-80" stroke-width="3"/>
    <path d="M150 140 250 40" stroke-width="2" opacity=".55"/><circle cx="196" cy="94" r="5" fill="currentColor"/></g></svg>`,
  daten: `<svg viewBox="0 0 320 180"><g fill="currentColor">
    <rect x="34" y="110" width="26" height="50" rx="3" opacity=".45"/><rect x="70" y="70" width="26" height="90" rx="3" opacity=".7"/>
    <rect x="106" y="40" width="26" height="120" rx="3"/><rect x="142" y="86" width="26" height="74" rx="3" opacity=".6"/>
    <g fill="none" stroke="currentColor" stroke-width="2.2" opacity=".8"><path d="M220 90 270 50M220 90l50 40M270 50l30-18M270 50l30 18M270 130l30-14M270 130l30 18"/></g>
    <circle cx="220" cy="90" r="5"/></g></svg>`,
};

// ---------- Kopfzeile ----------
function baueKopf(route) {
  const aktivB = route.bereich;
  $('#reiter').innerHTML = BEREICHE.map((b) =>
    `<a href="#/b/${b.id}" class="${b.id === aktivB ? 'aktiv' : ''}" style="--farbe:${b.farbe}"><span class="lang">${b.titel}</span><span class="kurz">${b.kurz}</span></a>`).join('');
  const ub = $('#unterleiste');
  if (aktivB && route.jahrgang) {
    const meinJg = jahrgangVon(speicher.klasse);
    const farbe = BEREICHE.find((b) => b.id === aktivB).farbe;
    ub.style.setProperty('--farbe', farbe);
    ub.innerHTML = JAHRGAENGE.map((j) =>
      `<a href="#/b/${aktivB}/${j.id}" class="${j.id === route.jahrgang ? 'aktiv' : ''}"><span class="lang">Klasse </span>${j.titel}${j.id === meinJg ? '<i class="mein"></i>' : ''}</a>`).join('');
    ub.hidden = false;
  } else ub.hidden = true;
  $('#kopf').classList.toggle('durchsichtig', route.seite === 'start');
  $('#klasseNr').textContent = speicher.klasse;
}

// ---------- Ansichten ----------
const ansicht = $('#ansicht');
let aufraeumen = null;

function themenKarte(t, { mitBereich = false } = {}) {
  const b = BEREICHE.find((x) => x.id === t.bereich);
  const fertig = t.module.filter(istFertig);
  const fs = fertig.map((m) => speicher.fortschritt[m.id]?.geloest || 0).reduce((a, c) => a + c, 0);
  return `<a class="karte thema-karte${fertig.length ? ' offen' : ''}" href="#/t/${t.id}" style="--farbe:${b.farbe}">
    ${mitBereich ? `<span class="karte-bereich">${b.kurz}</span>` : ''}
    <span class="karte-titel">${t.titel}</span>
    <span class="karte-text">${t.inhalte}</span>
    <span class="karte-fuss">${fertig.length ? `<b>${icon('trainer')} ${fertig.length} ${fertig.length === 1 ? 'Übung' : 'Übungen'}</b>${fs ? `<em>${fs} gelöst</em>` : ''}` : '<span class="bald">in Arbeit</span>'}</span>
  </a>`;
}

const STUFEN = { leicht: 'Leicht', mittel: 'Mittel', schwer: 'Schwer' };

// alle fertigen Übungen mit ihrem Thema
const uebungen = () => alleThemen().flatMap((t) => t.module.filter(istFertig).map((m) => ({ m, t })));

function modulKarte({ m, t }) {
  const b = BEREICHE.find((x) => x.id === t.bereich);
  const f = speicher.fortschritt[m.id];
  return `<div class="karte modul" style="--farbe:${b.farbe}">
    <span class="karte-bereich">Klasse ${JAHRGAENGE.find((j) => j.id === t.jahrgang).titel} · ${b.kurz}</span>
    <span class="karte-titel">${m.titel}</span>
    ${f ? `<span class="karte-text">${f.geloest} gelöst${f.ohneHilfe ? ` · ${f.ohneHilfe} ohne Hilfe` : ''}</span>` : ''}
    <div class="stufen-wahl">${Object.entries(STUFEN).map(([s, n]) => `<a href="#/ueben/${m.id}/${s}" class="stufe">${n}</a>`).join('')}</div>
  </div>`;
}

function start() {
  const jg = jahrgangVon(speicher.klasse);
  const meine = alleThemen().filter((t) => t.jahrgang === jg);
  const zuletzt = speicher.zuletzt.map((id) => ({ id, t: alleThemen().find((x) => x.module.some((m) => m.id === id)) })).filter((z) => z.t).slice(0, 4);
  const werkzeugLink = (m) => (m.titel === 'Grafik' ? '#/werkzeug/grafik' : m.titel === '3D' ? '#/werkzeug/3d' : m.titel === 'Grafisches Ableiten' ? '#/werkzeug/ableiten' : null);
  const anzahl = alleThemen().flatMap((t) => t.module.filter(istFertig)).length;
  ansicht.innerHTML = `
    <section class="start-kopf">
      <div class="start-innen">
        <h1>Mathe</h1>
        <p>Klasse ${speicher.klasse} · Sachsen-Anhalt · ${anzahl} Übungen</p>
        <button class="start-suche" id="startSuche">${icon('suche')}<span>Thema oder Übung suchen</span><kbd>F</kbd></button>
      </div>
    </section>
    <div class="start-inhalt">
      ${zuletzt.length ? `<section class="start-block">
        <h2>Weitermachen</h2>
        <div class="weiter-raster">${zuletzt.map((z) => { const b = BEREICHE.find((x) => x.id === z.t.bereich); const f = speicher.fortschritt[z.id]; return `<a class="weiter-karte" href="#/ueben/${z.id}" style="--farbe:${b.farbe}"><span class="weiter-titel">${z.t.module.find((m) => m.id === z.id).titel}</span><span class="weiter-info">${f ? `${f.geloest} gelöst` : z.t.titel}</span>${icon('pfeil')}</a>`; }).join('')}</div>
      </section>` : ''}
      <section class="start-block">
        <h2>Klasse ${speicher.klasse}</h2>
        <div class="klasse-raster">${meine.map((t) => {
          const b = BEREICHE.find((x) => x.id === t.bereich);
          const links = t.module.map((m) => (istFertig(m) ? `<a href="#/ueben/${m.id}">${icon('trainer')}<span>${m.titel}</span></a>` : werkzeugLink(m) ? `<a href="${werkzeugLink(m)}" class="wz-link">${icon(m.titel === '3D' ? 'raum3d' : m.titel === 'Grafik' ? 'grafik' : 'tangent')}<span>${m.titel}</span></a>` : '')).join('');
          return `<div class="klasse-karte" style="--farbe:${b.farbe}">
            <a class="klasse-kopf" href="#/t/${t.id}"><span class="klasse-bereich">${b.kurz}</span><span class="klasse-titel">${t.titel}</span></a>
            <div class="klasse-links">${links}</div>
          </div>`;
        }).join('')}</div>
      </section>
      <section class="start-block">
        <h2>Alle Themen</h2>
        <div class="bereiche">${BEREICHE.map((b) => `
          <a class="bereich-karte" href="#/b/${b.id}" style="--farbe:${b.farbe}">
            <span class="bereich-kunst">${KUNST[b.id]}</span>
            <span class="bereich-titel">${b.titel}</span>
            <span class="bereich-zahl">${bereich(b.id).themen.length} Themen · Klasse 5–12</span>
          </a>`).join('')}
        </div>
      </section>
    </div>`;
  $('#startSuche').onclick = sucheOeffnen;
}

function bereichSeite(bid, jg) {
  const b = bereich(bid);
  const themen = b.themen.filter((t) => t.jahrgang === jg).map((t) => ({ ...t, bereich: bid }));
  ansicht.innerHTML = `<section class="abschnitt eng-oben">
    ${themen.length ? `<div class="raster">${themen.map((t) => themenKarte(t)).join('')}</div>`
      : `<p class="leer">In Klasse ${JAHRGAENGE.find((j) => j.id === jg).titel} gibt es hier keine eigenen Themen.</p>`}
  </section>`;
}

function themaSeite(id) {
  const t = thema(id);
  if (!t) return start();
  const b = BEREICHE.find((x) => x.id === t.bereich);
  ansicht.innerHTML = `<section class="abschnitt eng-oben thema" style="--farbe:${b.farbe}">
    <div class="thema-kopf">
      <h1>${t.titel}</h1>
      <p>${t.inhalte}</p>
    </div>
    <div class="raster module">${t.module.map((m) => {
      const fertig = istFertig(m);
      const f = speicher.fortschritt[m.id];
      if (m.titel === 'Grafisches Ableiten') return `<a class="karte modul" href="#/werkzeug/ableiten"><span class="modul-art">${icon('ableitung')}</span><span class="karte-titel">Grafisches Ableiten</span><span class="karte-text">f′ zum Graphen skizzieren und prüfen</span></a>`;
      if (m.art === 'werkzeug' && m.titel === '3D') return `<a class="karte modul" href="#/werkzeug/3d"><span class="modul-art">${icon('raum3d')}</span><span class="karte-titel">3D</span><span class="karte-text">Punkte, Vektoren, Geraden und Ebenen im Raum</span></a>`;
      if (m.art === 'werkzeug' && m.titel === 'Grafik') return `<a class="karte modul" href="#/werkzeug/grafik"><span class="modul-art">${icon('grafik')}</span><span class="karte-titel">Grafik</span><span class="karte-text">Funktionen zeichnen und untersuchen</span></a>`;
      if (!fertig) return `<div class="karte modul gesperrt"><span class="modul-art">${icon(m.art === 'werkzeug' ? 'grafik' : 'trainer')}</span><span class="karte-titel">${m.titel}</span><span class="bald">in Arbeit</span></div>`;
      return `<div class="karte modul">
        <span class="modul-art">${icon('trainer')}</span>
        <span class="karte-titel">${m.titel}</span>
        ${f ? `<span class="karte-text">${f.geloest} gelöst${f.ohneHilfe ? ` · ${f.ohneHilfe} ohne Hilfe` : ''}</span>` : ''}
        <div class="stufen-wahl">${['leicht', 'mittel', 'schwer'].map((s) => `<a href="#/ueben/${m.id}/${s}" class="stufe s-${s}">${{ leicht: 'Leicht', mittel: 'Mittel', schwer: 'Schwer' }[s]}</a>`).join('')}</div>
      </div>`;
    }).join('')}</div>
  </section>`;
}

async function uebenSeite(id, stufe = 'mittel') {
  const laden = TRAINER[id];
  if (!laden) return start();
  const tr = await laden();
  const t = alleThemen().find((x) => x.module.some((m) => m.id === id));
  speicher.zuletzt = [id, ...speicher.zuletzt.filter((z) => z !== id)].slice(0, 5);
  sichern();

  ansicht.innerHTML = `<section class="ueben">
    <div class="ueben-leiste">
      <a class="zurueck" href="#/t/${t.id}" aria-label="Zurück">${icon('zurueck')}${t.titel !== tr.titel ? `<span>${t.titel}</span>` : ''}</a>
      <h1>${tr.titel}</h1>
      <div class="segment">${tr.stufen.map((s) => `<a href="#/ueben/${id}/${s}" class="${s === stufe ? 'aktiv' : ''}">${{ leicht: 'Leicht', mittel: 'Mittel', schwer: 'Schwer' }[s]}</a>`).join('')}</div>
      <span class="zaehler" id="zaehler"></span>
      <button class="knopf leise" id="neueAufgabe">${icon('shuffle')}<span>Neue Aufgabe</span></button>
    </div>
    <div class="ueben-flaeche">
      <div class="ueben-schritte" id="schritte"></div>
      <div class="ueben-grafik"><div id="grafik"></div><div id="raum" hidden></div><div id="balken" hidden></div></div>
    </div>
  </section>`;

  const grafik = new Grafik($('#grafik'), { einheiten: { x: 12, y: 10 } });
  let aufgabe, raum = null, balken = null;
  const RaumKlasse = (await import('./ui/raum.js')).Raum3D;
  const zaehler = () => {
    const f = speicher.fortschritt[id] || {};
    $('#zaehler').innerHTML = f.geloest ? `${icon('check')}<span>${f.geloest}</span>` : '';
  };
  const { ERKLAERUNGEN } = await import('./trainer/erklaerungen.js');
  const ansichtSchritte = new SchrittAnsicht($('#schritte'), {
    erklaerung: ERKLAERUNGEN[id] || null, titel: tr.titel,
    onGrafik: (s, ctx) => {
      const u = aufgabe.nachSchritt?.(s.id, ctx);
      if (u?.balken) balken?.setze(u.balken);
      else if (u?.raum) raum?.setze(u.raum, { bereich: aufgabe.raum?.bereich });
      else if (u) grafik.setze(u);
      else if (s.id === 'L' && aufgabe.loesungen) grafik.setze({ kreuze: aufgabe.loesungen.map((z) => ({ x: z.wert, y: 0 })) });
    },
    onFertig: ({ ohneHilfe, nurMelden }) => {
      if (nurMelden) {
        const f = (speicher.fortschritt[id] ||= { geloest: 0, ohneHilfe: 0 });
        f.geloest++; if (ohneHilfe) f.ohneHilfe++;
        sichern(); zaehler();
        return;
      }
      neu();
    },
  });
  const neu = async () => {
    aufgabe = tr.neueAufgabe(stufe);
    ansichtSchritte.starte(aufgabe);
    const gr = aufgabe.grafik;
    $('.ueben-flaeche').classList.toggle('ohne-grafik', !gr && !aufgabe.raum && !aufgabe.balken);
    $('#grafik').hidden = !!(aufgabe.raum || aufgabe.balken); $('#raum').hidden = !aufgabe.raum; $('#balken').hidden = !aufgabe.balken;
    if (aufgabe.balken) {
      if (!balken) balken = new (await import('./ui/balken.js')).Balken($('#balken'));
      balken.setze({ erwartung: null, ...aufgabe.balken });
    }
    if (aufgabe.raum) {
      if (!raum) raum = new RaumKlasse($('#raum'));
      raum.zuruecksetzen();
      raum.setze(aufgabe.raum.objekte, { bereich: aufgabe.raum.bereich });
    }
    if (gr) {
      grafik.einheiten = gr.einheiten || { x: 12, y: 10 };
      grafik.kam.zoom = 1;
      grafik.zentriere(gr.mitte?.x || 0, gr.mitte?.y || 0);
      grafik.setze({ funktionen: gr.funktionen || (gr.f ? [{ f: gr.f, farbe: FARBEN[0] }] : []), kreuze: [], punkte: gr.punkte || [], flaechen: gr.flaechen || [], polygone: gr.polygone || [], texte: gr.texte || [], boegen: gr.boegen || [], raster: gr.raster !== false });
    }
    $('.ueben-schritte').scrollTop = 0;
  };
  $('#neueAufgabe').onclick = neu;
  zaehler();
  neu();
}

async function raumSeite() {
  const { raumWerkzeug } = await import('./werkzeuge/raum/index.js');
  aufraeumen = raumWerkzeug(ansicht, { speicher, sichern, flash });
}

async function grafikSeite() {
  const { grafikWerkzeug } = await import('./werkzeuge/grafik/index.js');
  aufraeumen = grafikWerkzeug(ansicht, { speicher, sichern, flash });
}

function flash(text) {
  const el = $('#flash');
  el.textContent = text;
  el.classList.add('an');
  clearTimeout(flash.t);
  flash.t = setTimeout(() => el.classList.remove('an'), 1600);
}

// ---------- Router ----------
function leseRoute() {
  const teile = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (teile[0] === 'b' && bereich(teile[1])) return { seite: 'bereich', bereich: teile[1], jahrgang: teile[2] || jahrgangVon(speicher.klasse) };
  if (teile[0] === 't' && thema(teile[1])) { const t = thema(teile[1]); return { seite: 'thema', id: t.id, bereich: t.bereich, jahrgang: t.jahrgang }; }
  if (teile[0] === 'ueben') {
    const t = alleThemen().find((x) => x.module.some((m) => m.id === teile[1]));
    return { seite: 'ueben', id: teile[1], stufe: teile[2] || 'mittel', bereich: t?.bereich };
  }
  if (teile[0] === 'werkzeug') return { seite: (teile[1] || '').startsWith('3d') ? 'raum' : (teile[1] || '').startsWith('ableiten') ? 'ableiten' : 'grafik' };
  return { seite: 'start' };
}

async function zeige() {
  aufraeumen?.(); aufraeumen = null;
  const r = leseRoute();
  baueKopf(r);
  document.body.dataset.seite = r.seite;
  if (r.seite === 'start') start();
  if (r.seite === 'bereich') bereichSeite(r.bereich, r.jahrgang);
  if (r.seite === 'thema') themaSeite(r.id);
  if (r.seite === 'ueben') await uebenSeite(r.id, r.stufe);
  if (r.seite === 'grafik') await grafikSeite();
  if (r.seite === 'raum') await raumSeite();
  if (r.seite === 'ableiten') ansicht.innerHTML = '<iframe class="app-rahmen" src="apps/ableiten/index.html" title="Grafisches Ableiten" allow="fullscreen"></iframe>';
  ansicht.querySelectorAll('[data-icon]').forEach((el) => { if (!el.querySelector('.ic')) el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)); });
  window.scrollTo(0, 0);
}

// ---------- Suche ----------
function sucheOeffnen() {
  $('#suche').hidden = false;
  const e = $('#sucheEingabe');
  e.value = ''; sucheZeigen('');
  setTimeout(() => e.focus(), 0);
}
function sucheZeigen(q) {
  const n = q.trim().toLowerCase();
  const treffer = alleThemen().filter((t) => !n || (t.titel + ' ' + t.inhalte + ' ' + t.module.map((m) => m.titel).join(' ')).toLowerCase().includes(n)).slice(0, 12);
  $('#sucheErgebnis').innerHTML = treffer.map((t) => {
    const b = BEREICHE.find((x) => x.id === t.bereich);
    return `<a href="#/t/${t.id}" style="--farbe:${b.farbe}"><b>${t.titel}</b><span>Klasse ${JAHRGAENGE.find((j) => j.id === t.jahrgang).titel} · ${b.kurz}</span></a>`;
  }).join('') || '<p class="leer">Nichts gefunden.</p>';
}

// ---------- Klasse ----------
function klasseWahl() {
  const w = $('#klasseWahl');
  if (!w.hidden) { w.hidden = true; return; }
  w.innerHTML = [5, 6, 7, 8, 9, 10, 11, 12].map((k) => `<button data-k="${k}" class="${k === speicher.klasse ? 'aktiv' : ''}">${k}</button>`).join('');
  const r = $('#knopfKlasse').getBoundingClientRect();
  w.style.top = `${r.bottom + 6}px`;
  w.style.right = `${Math.max(8, innerWidth - r.right)}px`;
  w.hidden = false;
}

// ---------- Start ----------
async function init() {
  hydrateIcons();
  // tatsächliche Höhe der Kopfzeile für klebende Elemente
  new ResizeObserver(() => document.documentElement.style.setProperty('--kh', `${$('#kopf').offsetHeight}px`)).observe($('#kopf'));
  await laden();
  window.addEventListener('hashchange', zeige);
  $('#knopfSuche').onclick = sucheOeffnen;
  $('#knopfKlasse').onclick = klasseWahl;
  $('#klasseWahl').addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    speicher.klasse = +b.dataset.k; sichern();
    $('#klasseWahl').hidden = true;
    zeige();
  });
  $('#sucheEingabe').addEventListener('input', (e) => sucheZeigen(e.target.value));
  $('#sucheEingabe').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { const a = $('#sucheErgebnis a'); if (a) { location.hash = a.getAttribute('href'); $('#suche').hidden = true; } }
  });
  $('#suche').addEventListener('click', (e) => { if (e.target.id === 'suche' || e.target.closest('a')) $('#suche').hidden = true; });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#klasseWahl, #knopfKlasse')) $('#klasseWahl').hidden = true; });

  document.addEventListener('keydown', (e) => {
    const tippt = e.target.closest('input, textarea');
    if (e.key === 'Escape') {
      if (!$('#suche').hidden) { $('#suche').hidden = true; return; }
      if (!$('#klasseWahl').hidden) { $('#klasseWahl').hidden = true; return; }
      if (tippt) { e.target.blur(); return; }
      if (location.hash && location.hash !== '#/') history.back();
      return;
    }
    if (tippt) return;
    const r = leseRoute();
    if (e.key === 'f') { e.preventDefault(); sucheOeffnen(); return; }
    if (e.key === 'h') { $('#kopf').classList.toggle('versteckt'); return; }
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && r.bereich) {
      const d = e.key === 'ArrowRight' ? 1 : -1;
      if (e.ctrlKey || e.metaKey) {
        const i = BEREICHE.findIndex((b) => b.id === r.bereich);
        location.hash = `#/b/${BEREICHE[(i + d + BEREICHE.length) % BEREICHE.length].id}/${r.jahrgang}`;
      } else {
        const i = JAHRGAENGE.findIndex((j) => j.id === r.jahrgang);
        const n = JAHRGAENGE[Math.max(0, Math.min(JAHRGAENGE.length - 1, i + d))];
        location.hash = `#/b/${r.bereich}/${n.id}`;
      }
    }
  });
  await zeige();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}

init();

export { tex, mitFormeln };
