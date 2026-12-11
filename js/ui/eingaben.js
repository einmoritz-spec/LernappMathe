// Eingabe-Bauer für Schritte: Felder, Auswahl, Mengen, Punkte, Reihen, Tabellen, Vektoren.
// Gibt eine Funktion zurück, die die vollständige Antwort liefert (oder null, wenn etwas fehlt).
// li: Element mit Klasse „aktiv“, solange die Eingabe bedienbar ist.

import { feld } from './eingabe.js';
import { formel, mitFormeln } from './formel.js';
import { icon } from './icons.js';

export function baueEingabe(s, ein, li) {
  const e = s.eingabe;
  if (e.art === 'auswahl') {
    ein.innerHTML = `<div class="auswahl">${e.optionen.map((o) => `<button class="option" data-opt="${o.id}">${mitFormeln(o.text)}</button>`).join('')}</div>`;
    return () => null;
  }
  if (e.art === 'felder') {
    const zeile = document.createElement('div');
    zeile.className = 'felder' + (e.kompakt ? ' kompakt' : '');
    e.felder.forEach((f) => zeile.append(feld({ ...f, formel: true })));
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
      felder.append(feld({ name: `l${n}`, label: `${v}_{${n + 1}} =`, formel: true }));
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
      z.append(feld({ name: `x${n}`, platzhalter: 'x', vorschau: false, formel: true }));
      z.insertAdjacentHTML('beforeend', `<span class="feld-label">${formel('\\mid')}</span>`);
      z.append(feld({ name: `y${n}`, platzhalter: 'y', vorschau: false, formel: true }));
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

// ---------- Teilantworten für Klassenarbeiten ----------
// Lesen auch unvollständige Eingaben (Teilpunkte); null, wenn nichts eingegeben ist.
export function leseTeil(e, ein) {
  if (e.art === 'auswahl') return ein.querySelector('.option.gewaehlt')?.dataset.opt ?? null;
  if (e.art === 'reihen') {
    const w = {};
    ein.querySelectorAll('.reihe-knoepfe .gewaehlt').forEach((b) => { w[b.dataset.r] = b.dataset.v; });
    return Object.keys(w).length ? w : null;
  }
  if (e.art === 'menge') {
    const box = ein.querySelector('.menge');
    if (box.classList.contains('leer')) return { keine: true, werte: [] };
    const werte = [...box.querySelectorAll('.menge-felder input')].map((i) => i.value.trim()).filter(Boolean);
    return werte.length ? { keine: false, werte } : null;
  }
  if (e.art === 'punkte') {
    const box = ein.querySelector('.menge');
    if (box.classList.contains('leer')) return { keine: true, punkte: [] };
    const punkte = [...box.querySelectorAll('.punkt-zeile')].map((z) => ({ x: z.querySelectorAll('input')[0].value.trim(), y: z.querySelectorAll('input')[1].value.trim() })).filter((p) => p.x || p.y);
    return punkte.length ? { keine: false, punkte } : null;
  }
  // felder, tabelle, vektoren: Name → Wert
  const w = {};
  ein.querySelectorAll('input[name]').forEach((i) => { if (i.value.trim()) w[i.name] = i.value.trim(); });
  return Object.keys(w).length ? w : null;
}

export function setzeTeil(e, ein, a) {
  if (a == null) return;
  if (e.art === 'auswahl') { ein.querySelector(`.option[data-opt="${a}"]`)?.classList.add('gewaehlt'); return; }
  if (e.art === 'reihen') {
    for (const [r, v] of Object.entries(a)) ein.querySelector(`[data-r="${r}"][data-v="${v}"]`)?.classList.add('gewaehlt');
    return;
  }
  if (e.art === 'menge' || e.art === 'punkte') {
    const box = ein.querySelector('.menge');
    if (a.keine) { box.classList.add('leer'); box.querySelector('[data-m="keine"]')?.classList.add('an'); return; }
    const liste = e.art === 'menge' ? a.werte : a.punkte;
    const zeilen = () => box.querySelectorAll(e.art === 'menge' ? '.menge-felder input' : '.punkt-zeile');
    while (zeilen().length < liste.length) box.querySelector('[data-m="plus"]').click();
    const z = [...zeilen()];
    liste.forEach((v, i) => {
      if (e.art === 'menge') z[i].value = v;
      else { const inp = z[i].querySelectorAll('input'); inp[0].value = v.x || ''; inp[1].value = v.y || ''; }
    });
    return;
  }
  for (const [n, v] of Object.entries(a)) { const i = ein.querySelector(`input[name="${n}"]`); if (i) i.value = v; }
}
