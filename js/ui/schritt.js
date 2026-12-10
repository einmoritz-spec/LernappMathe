// Schritt-Aufgaben: Jede Aufgabe besteht aus Schritten, die nacheinander geprüft werden.
// Ein Trainer liefert eine Aufgabe mit  naechster(ctx) → Schritt | null.

import { feld } from './eingabe.js';
import { formel, mitFormeln } from './formel.js';
import { icon } from './icons.js';

const INDEX = '₁₂₃₄₅₆₇₈₉';

export class SchrittAnsicht {
  constructor(huelle, { onGrafik, onFertig, erklaerung = null, titel = '' } = {}) {
    this.huelle = huelle;
    this.erklaerung = erklaerung;
    this.titel = titel;
    this.onGrafik = onGrafik;
    this.onFertig = onFertig;
  }

  starte(aufgabe) {
    this.aufgabe = aufgabe;
    this.ctx = { antworten: {}, tipps: 0, aufgedeckt: 0, nr: 0 };
    this.muster = false;
    this.huelle.innerHTML = `
      <div class="hilfe-leiste">
        ${this.erklaerung ? `<button class="hilfe-knopf" data-h="wie">${icon('buch')}<span>Wie geht das?</span></button>` : ''}
        <button class="hilfe-knopf" data-h="muster">${icon('liste')}<span>Musterlösung</span></button>
      </div>
      <div class="aufgabe">
        <div class="aufgabe-text">${mitFormeln(aufgabe.text)}</div>
        ${Array.isArray(aufgabe.tex) ? `<div class="aufgabe-formel mehrere">${aufgabe.tex.map((t) => `<span>${formel(t, { block: true })}</span>`).join('')}</div>` : aufgabe.tex ? `<div class="aufgabe-formel">${formel(aufgabe.tex, { block: true })}</div>` : ''}
      </div>
      <ol class="schritte"></ol>`;
    this.liste = this.huelle.querySelector('.schritte');
    this.huelle.querySelector('.hilfe-leiste').addEventListener('click', (e) => {
      const h = e.target.closest('[data-h]')?.dataset.h;
      if (h === 'wie') this.zeigeErklaerung();
      if (h === 'muster') this.musterloesung();
    });
    this.weiter();
  }

  // Merkkasten „Wie geht das?“ als Fenster
  zeigeErklaerung() {
    const e = this.erklaerung;
    document.querySelector('.erklaer-fenster')?.remove();
    const f = document.createElement('div');
    f.className = 'erklaer-fenster';
    f.innerHTML = `<div class="erklaer-karte" role="dialog" aria-label="Erklärung">
      <div class="erklaer-kopf">${icon('buch')}<b>${this.titel || 'So geht’s'}</b><button class="symbol" data-x aria-label="Schließen">${icon('close')}</button></div>
      <ul>${e.punkte.map((p) => `<li>${mitFormeln(p)}</li>`).join('')}</ul>
      ${e.beispiel ? `<div class="erklaer-beispiel"><span>Beispiel</span>${mitFormeln(e.beispiel)}</div>` : ''}
    </div>`;
    document.body.append(f);
    const zu = () => { f.remove(); document.removeEventListener('keydown', taste, true); };
    const taste = (ev) => { if (ev.key === 'Escape') { ev.stopImmediatePropagation(); ev.preventDefault(); zu(); } };
    f.addEventListener('click', (ev) => { if (ev.target === f || ev.target.closest('[data-x]')) zu(); });
    document.addEventListener('keydown', taste, true);
  }

  // Alle restlichen Schritte mit Erklärung aufdecken
  musterloesung() {
    if (this.muster) return;
    this.muster = true;
    const aktiv = this.liste.querySelector('.schritt.aktiv');
    aktiv?._aufdecken?.();
  }

  // Erklärung eines Schritts: Vorgehen (alle Tipps) und Ergebnis
  erklaerBlock(s, mitErgebnis) {
    const teile = [];
    if (s.erklaerung) teile.push(`<p>${mitFormeln(s.erklaerung)}</p>`);
    if (s.tipps?.length) teile.push(`<ol>${s.tipps.map((t) => `<li>${mitFormeln(t)}</li>`).join('')}</ol>`);
    if (mitErgebnis) teile.push(`<div class="erklaer-ergebnis"><span>Ergebnis</span>${mitFormeln(s.loesung)}</div>`);
    return `<div class="erklaer-block"><div class="erklaer-frage">${mitFormeln(s.frage || '')}</div>${teile.join('') || '<p>Direkt aus der Aufgabe.</p>'}</div>`;
  }

  weiter() {
    const s = this.aufgabe.naechster(this.ctx);
    if (!s) { this.fertig(); return; }
    this.ctx.nr++;
    this.zeigeSchritt(s);
  }

  zeigeSchritt(s) {
    const li = document.createElement('li');
    li.className = 'schritt aktiv';
    li.innerHTML = `
      <div class="schritt-kopf"><span class="schritt-nr">${this.ctx.nr}</span><span class="schritt-titel">${s.titel}</span></div>
      <div class="schritt-frage">${mitFormeln(s.frage)}</div>
      <div class="schritt-eingabe"></div>
      <div class="schritt-rueck" hidden></div>
      <div class="schritt-tipps"></div>
      <div class="schritt-knoepfe">
        ${s.eingabe.art !== 'auswahl' ? `<button class="knopf haupt" data-a="pruefen">Prüfen</button>` : ''}
        ${s.tipps?.length ? `<button class="knopf leise" data-a="tipp">${icon('tipp')}<span>Tipp</span></button>` : ''}
        <button class="knopf leise" data-a="erklaeren">${icon('frage')}<span>Erklären</span></button>
        <button class="knopf leise" data-a="loesung">Lösung zeigen</button>
      </div>
      <div class="schritt-erklaerung" hidden></div>`;
    this.liste.append(li);
    const ein = li.querySelector('.schritt-eingabe');
    const holen = this.baueEingabe(s, ein, li);
    let tippNr = 0;

    const pruefen = (antwort = holen()) => {
      if (antwort == null) return;
      const r = s.pruefe(antwort, this.ctx);
      const rueck = li.querySelector('.schritt-rueck');
      rueck.hidden = false;
      if (r.ok) {
        this.ctx.antworten[s.id] = r.wert ?? antwort;
        this.abschliessen(li, s, r.hinweis ? `<span class="nebenbei">${mitFormeln(r.hinweis)}</span>` : '', false);
      } else {
        rueck.className = 'schritt-rueck falsch';
        rueck.innerHTML = `${icon('close')}<span>${mitFormeln(r.hinweis || 'Das stimmt noch nicht.')}</span>`;
        li.classList.remove('wackeln'); void li.offsetWidth; li.classList.add('wackeln');
      }
    };

    li.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'pruefen') pruefen();
      if (a === 'tipp') {
        if (tippNr < s.tipps.length) {
          const t = document.createElement('div');
          t.className = 'tipp';
          t.innerHTML = `${icon('tipp')}<span>${mitFormeln(s.tipps[tippNr])}</span>`;
          li.querySelector('.schritt-tipps').append(t);
          tippNr++; this.ctx.tipps++;
        }
        if (tippNr >= s.tipps.length) e.target.closest('[data-a]').disabled = true;
      }
      if (a === 'erklaeren') {
        const box = li.querySelector('.schritt-erklaerung');
        if (box.hidden) { box.innerHTML = this.erklaerBlock({ ...s, frage: '' }, false); this.ctx.tipps += tippNr < (s.tipps?.length || 0) ? 1 : 0; }
        box.hidden = !box.hidden;
      }
      if (a === 'loesung') aufdecken();
      const opt = e.target.closest('[data-opt]');
      if (opt && li.classList.contains('aktiv')) {
        li.querySelectorAll('[data-opt]').forEach((b) => b.classList.remove('gewaehlt', 'falsch'));
        opt.classList.add('gewaehlt');
        const r = s.pruefe(opt.dataset.opt, this.ctx);
        if (!r.ok) opt.classList.add('falsch');
        pruefen(opt.dataset.opt);
      }
    });
    li.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); pruefen(); } });
    const aufdecken = () => {
      this.ctx.aufgedeckt++;
      this.ctx.antworten[s.id] = s.loesungWert;
      this.abschliessen(li, s, '', true);
    };
    li._aufdecken = aufdecken;
    if (this.muster) { aufdecken(); return; }
    setTimeout(() => {
      li.querySelector('input')?.focus({ preventScroll: true });
      li.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  }

  baueEingabe(s, ein, li) {
    const e = s.eingabe;
    if (e.art === 'auswahl') {
      ein.innerHTML = `<div class="auswahl">${e.optionen.map((o) => `<button class="option" data-opt="${o.id}">${mitFormeln(o.text)}</button>`).join('')}</div>`;
      return () => null;
    }
    if (e.art === 'felder') {
      const zeile = document.createElement('div');
      zeile.className = 'felder' + (e.kompakt ? ' kompakt' : '');
      e.felder.forEach((f) => zeile.append(feld(f)));
      ein.append(zeile);
      return () => {
        const w = {};
        for (const f of e.felder) {
          const v = zeile.querySelector(`[name="${f.name}"]`).value.trim();
          if (!v) { zeile.querySelector(`[name="${f.name}"]`).focus(); return null; }
          w[f.name] = v;
        }
        return w;
      };
    }
    if (e.art === 'menge') {
      const v = e.v || 'x';
      const box = document.createElement('div');
      box.className = 'menge';
      box.innerHTML = `<div class="menge-felder"></div>
        <div class="menge-knoepfe">
          <button type="button" class="knopf mini" data-m="plus">${icon('plus')}<span>Lösung</span></button>
          <button type="button" class="knopf mini" data-m="minus">${icon('minus')}</button>
          <button type="button" class="knopf mini schalter" data-m="keine">keine Lösung</button>
        </div>`;
      const felder = box.querySelector('.menge-felder');
      const neu = () => {
        const n = felder.children.length;
        if (n >= 9) return;
        felder.append(feld({ name: `l${n}`, label: `${v}_{${n + 1}} =` }));
      };
      neu(); neu();
      box.addEventListener('click', (ev) => {
        const m = ev.target.closest('[data-m]')?.dataset.m;
        if (m === 'plus') { neu(); felder.lastElementChild.querySelector('input').focus(); }
        if (m === 'minus' && felder.children.length > 1) felder.lastElementChild.remove();
        if (m === 'keine') { box.classList.toggle('leer'); ev.target.closest('[data-m]').classList.toggle('an'); }
      });
      ein.append(box);
      return () => {
        if (box.classList.contains('leer')) return { keine: true, werte: [] };
        const werte = [...felder.querySelectorAll('input')].map((i) => i.value.trim()).filter(Boolean);
        if (!werte.length) { felder.querySelector('input').focus(); return null; }
        return { keine: false, werte };
      };
    }
    if (e.art === 'punkte') {
      const box = document.createElement('div');
      box.className = 'menge';
      const name = e.name || 'P';
      box.innerHTML = `<div class="punkt-felder"></div>
        <div class="menge-knoepfe">
          <button type="button" class="knopf mini" data-m="plus">${icon('plus')}<span>Punkt</span></button>
          <button type="button" class="knopf mini" data-m="minus">${icon('minus')}</button>
          <button type="button" class="knopf mini schalter" data-m="keine">keiner</button>
        </div>`;
      const felder = box.querySelector('.punkt-felder');
      const neu = () => {
        const n = felder.children.length;
        if (n >= 6) return;
        const z = document.createElement('div');
        z.className = 'punkt-zeile';
        z.innerHTML = `<span class="feld-label">${formel(`${name}_{${n + 1}}\\left(\\right.`)}</span>`;
        z.append(feld({ name: `x${n}`, platzhalter: 'x', vorschau: false }));
        z.insertAdjacentHTML('beforeend', `<span class="feld-label">${formel('\\mid')}</span>`);
        z.append(feld({ name: `y${n}`, platzhalter: 'y', vorschau: false }));
        z.insertAdjacentHTML('beforeend', `<span class="feld-label">${formel('\\left.\\right)')}</span>`);
        felder.append(z);
      };
      for (let i = 0; i < (e.start ?? 1); i++) neu();
      box.addEventListener('click', (ev) => {
        const m = ev.target.closest('[data-m]')?.dataset.m;
        if (m === 'plus') { neu(); felder.lastElementChild.querySelector('input').focus(); }
        if (m === 'minus' && felder.children.length > 1) felder.lastElementChild.remove();
        if (m === 'keine') { box.classList.toggle('leer'); ev.target.closest('[data-m]').classList.toggle('an'); }
      });
      ein.append(box);
      return () => {
        if (box.classList.contains('leer')) return { keine: true, punkte: [] };
        const punkte = [...felder.children].map((z) => ({ x: z.querySelectorAll('input')[0].value.trim(), y: z.querySelectorAll('input')[1].value.trim() })).filter((p) => p.x || p.y);
        if (!punkte.length) { felder.querySelector('input').focus(); return null; }
        return { keine: false, punkte };
      };
    }
    if (e.art === 'reihen') {
      const box = document.createElement('div');
      box.className = 'reihen';
      const wahl = {};
      box.innerHTML = e.reihen.map((r, i) => `<div class="reihe"><span class="reihe-label">${mitFormeln(r.label)}</span>
        <div class="reihe-knoepfe">${r.optionen.map((o) => `<button type="button" data-r="${i}" data-v="${o.id}">${mitFormeln(o.text)}</button>`).join('')}</div></div>`).join('');
      box.addEventListener('click', (ev) => {
        const b = ev.target.closest('[data-r]');
        if (!b || !li.classList.contains('aktiv')) return;
        wahl[b.dataset.r] = b.dataset.v;
        box.querySelectorAll(`[data-r="${b.dataset.r}"]`).forEach((x) => x.classList.toggle('gewaehlt', x === b));
      });
      ein.append(box);
      return () => {
        if (Object.keys(wahl).length < e.reihen.length) return null;
        return { ...wahl };
      };
    }
    if (e.art === 'tabelle') {
      // Vierfeldertafel u. Ä.: e.zeilen, e.spalten (Beschriftungen), e.fest { 'r0c1': 'Text' }
      const box = document.createElement('div');
      box.className = 'tab-eingabe';
      const fest = e.fest || {};
      let html = `<table><thead><tr><th></th>${e.spalten.map((x) => `<th>${mitFormeln(x)}</th>`).join('')}</tr></thead><tbody>`;
      e.zeilen.forEach((z, r) => {
        html += `<tr><th>${mitFormeln(z)}</th>`;
        e.spalten.forEach((_, c) => {
          const k = `r${r}c${c}`;
          html += `<td>${k in fest ? `<span class="tab-fest">${mitFormeln(fest[k])}</span>` : `<input type="text" name="${k}" autocomplete="off" inputmode="decimal">`}</td>`;
        });
        html += '</tr>';
      });
      box.innerHTML = html + '</tbody></table>';
      box.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => i.classList.remove('falsch')));
      ein.append(box);
      return () => {
        const w = {};
        for (const i of box.querySelectorAll('input')) { if (!i.value.trim()) { i.focus(); return null; } w[i.name] = i.value.trim(); }
        return w;
      };
    }
    if (e.art === 'vektoren') {
      // ein oder mehrere Spaltenvektoren: e.vektoren = [{ name, label }]
      const box = document.createElement('div');
      box.className = 'vek-eingabe';
      box.innerHTML = e.vektoren.map((v) => `<div class="vek"><span class="feld-label">${formel(v.label)}</span><span class="vek-klammer"><input name="${v.name}0" autocomplete="off"><input name="${v.name}1" autocomplete="off"><input name="${v.name}2" autocomplete="off"></span></div>`).join('');
      ein.append(box);
      return () => {
        const w = {};
        for (const i of box.querySelectorAll('input')) { if (!i.value.trim()) { i.focus(); return null; } w[i.name] = i.value.trim(); }
        return w;
      };
    }
    return () => null;
  }

  abschliessen(li, s, extra, aufgedeckt) {
    li.classList.remove('aktiv');
    li.classList.add(aufgedeckt ? 'aufgedeckt' : 'geloest');
    const zus = s.zusammenfassung ? s.zusammenfassung(this.ctx.antworten[s.id], this.ctx) : '';
    li.innerHTML = `
      <div class="schritt-kopf"><span class="schritt-nr">${aufgedeckt ? this.ctx.nr : icon('check')}</span><span class="schritt-titel">${s.titel}</span>
        <button class="warum" data-w aria-label="Erklärung" data-tip="Erklärung">${icon('frage')}</button></div>
      <div class="schritt-ergebnis">${mitFormeln(aufgedeckt ? s.loesung : zus)} ${extra}</div>
      <div class="schritt-erklaerung" ${this.muster ? '' : 'hidden'}>${this.erklaerBlock(s, false)}</div>`;
    li.querySelector('[data-w]').addEventListener('click', () => { const b = li.querySelector('.schritt-erklaerung'); b.hidden = !b.hidden; });
    this.onGrafik?.(s, this.ctx);
    this.weiter();
  }

  fertig() {
    const { tipps, aufgedeckt } = this.ctx;
    const ohne = !tipps && !aufgedeckt;
    const box = document.createElement('div');
    box.className = 'fertig' + (ohne ? ' perfekt' : '');
    box.innerHTML = `<div class="fertig-text"><b>${ohne ? 'Geschafft – ganz ohne Hilfe.' : 'Geschafft.'}</b>
      ${ohne ? '' : `<span>${[tipps ? `${tipps} ${tipps === 1 ? 'Tipp' : 'Tipps'}` : '', aufgedeckt ? `${aufgedeckt} ${aufgedeckt === 1 ? 'Schritt' : 'Schritte'} aufgedeckt` : ''].filter(Boolean).join(' · ')}</span>`}</div>
      <button class="knopf haupt" data-a="neu">Nächste Aufgabe ${icon('pfeil')}</button>`;
    box.querySelector('[data-a="neu"]').onclick = () => this.onFertig?.({ ohneHilfe: ohne });
    this.huelle.append(box);
    setTimeout(() => { box.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); box.querySelector('button').focus({ preventScroll: true }); }, 60);
    this.onFertig?.({ ohneHilfe: ohne, nurMelden: true });
  }
}

export const index = (n) => INDEX[n] || String(n + 1);
