// Gleichungen lösen: Seiten vereinfachen, dann Äquivalenzumformungen (linear) bzw. Übergabe an quadratische Verfahren

import { Bruch, kgV } from '../../core/bruch.js';
import { Polynom } from '../../core/polynom.js';
import { loesePolynom } from '../../core/loesen.js';
import { MPoly, alsPoly, ausPoly, tex, polyTex, einsetzen, zahl, variablenVon, EingabeFehler } from '../../core/symbolik.js';
import { schritt as termSchritt } from './vereinfachen.js';
import { loese as loeseQuadratisch } from '../quadratisch/index.js';

export const GRUNDMENGEN = { N: '\\mathbb{N}', Z: '\\mathbb{Z}', Q: '\\mathbb{Q}', R: '\\mathbb{R}' };
const liegtIn = (w, g) => {
  // w: { wert, rational, ganz }
  if (g === 'R') return true;
  if (g === 'Q') return w.rational;
  if (g === 'Z') return w.rational && w.ganz;
  return w.rational && w.ganz && w.wert >= 0;
};

const gl = (l, r) => `${tex(l)} = ${tex(r)}`;
const klB = (b) => (b.vz < 0 || !b.ganz ? `\\left(${b.tex()}\\right)` : b.tex());
const monoT = (c, v) => (c.eq(1) ? v : c.eq(-1) ? `-${v}` : `${c.tex()}${v}`);

// Operator-Anzeige „| −2x“
function opTerm(c, v) {
  // Term c·v (v = '' für Zahl) abziehen
  const t = v ? monoT(c.abs(), v) : c.abs().tex();
  return c.vz > 0 ? `- ${t}` : `+ ${t}`;
}

export function loeseGleichung(baum, { grund = 'R', methode = 'pq' } = {}) {
  const schritte = [];
  let L = baum.l, R = baum.r;
  schritte.push({ titel: 'Gleichung', tex: gl(L, R) });

  const PL0 = alsPoly(L), PR0 = alsPoly(R);
  if (!PL0 || !PR0) throw new EingabeFehler('Steht die Variable im Nenner oder im Exponenten, kann der Löser das noch nicht.');
  const vars = [...new Set([...variablenVon(L), ...variablenVon(R)])];

  // 0) Bruchterme mit Zahlnenner: zuerst mit dem Hauptnenner multiplizieren
  const brueche = (k) => (k.t === 'add' ? k.a.map((x) => x.k) : [k]).filter((x) => x.t === 'div' && x.n.t === 'z' && x.n.b.ganz && x.n.b.z > 0);
  const alleBr = [...brueche(L), ...brueche(R)];
  const nenner = alleBr.map((x) => x.n.b.z);
  if (alleBr.some((x) => variablenVon(x.z).size)) {
    const hn = nenner.reduce((m, x) => kgV(m, x), 1);
    const mal = (k) => {
      const glied = (x) => {
        if (x.t === 'div' && x.n.t === 'z' && x.n.b.ganz) {
          const f = new Bruch(hn).div(x.n.b), z0 = x.z.t === 'add' ? { t: 'kl', a: x.z } : x.z;
          if (x.z.t === 'z') return zahl(x.z.b.mul(f));
          return f.eq(1) ? (x.z.t === 'add' ? { t: 'kl', a: x.z } : x.z) : { t: 'mul', a: [zahl(f), z0] };
        }
        if (x.t === 'z') return zahl(x.b.mul(hn));
        return { t: 'mul', a: [zahl(hn), x.t === 'add' || x.t === 'neg' ? { t: 'kl', a: x } : x] };
      };
      if (k.t === 'add') return { t: 'add', a: k.a.map((x) => ({ s: x.s, k: glied(x.k) })) };
      const g = glied(k);
      return g.t === 'kl' ? g.a : g;
    };
    L = mal(L); R = mal(R);
    schritte.push({ titel: 'Mit dem Hauptnenner multiplizieren', op: `\\cdot ${hn}`, zeilen: [`Der Hauptnenner ist ${hn}. Jeder Summand wird mit ${hn} multipliziert – dabei kürzen sich die Nenner weg.`], tex: gl(L, R) });
  }

  // 1) Beide Seiten vereinfachen
  for (let i = 0; i < 40; i++) {
    const sl = termSchritt(L), sr = termSchritt(R);
    if (!sl && !sr) break;
    let titel, zeilen;
    if (sl && sr) {
      titel = sl.titel === sr.titel ? sl.titel : `${sl.titel} (links), ${sr.titel} (rechts)`;
      zeilen = [...sl.zeilen.map((z) => `Links: ${z}`), ...sr.zeilen.map((z) => `Rechts: ${z}`)];
    } else ({ titel, zeilen } = sl || sr);
    if (sl) L = sl.knoten;
    if (sr) R = sr.knoten;
    schritte.push({ titel: sl && !sr ? `${titel} (links)` : sr && !sl ? `${titel} (rechts)` : titel, zeilen, tex: gl(L, R) });
  }

  let PL = alsPoly(L), PR = alsPoly(R);
  const D = PL.sub(PR);
  const dv = D.variablen();

  // keine Variable mehr: wahre oder falsche Aussage
  if (!dv.length) {
    const wahr = D.null;
    if (vars.length) schritte.push({ titel: 'Die Variable fällt weg', zeilen: [wahr ? 'Übrig bleibt eine wahre Aussage – jede Zahl ist eine Lösung.' : 'Übrig bleibt eine falsche Aussage – keine Zahl erfüllt die Gleichung.'], tex: `${gl(ausPoly(D.add(PR)), ausPoly(PR))}\\quad ${wahr ? '\\text{(wahr)}' : '\\text{(falsch)}'}` });
    return {
      schritte, typ: vars.length ? 'linear' : 'aussage', art: wahr ? 'unendlich' : 'keine',
      text: wahr ? (vars.length ? 'Allgemeingültig' : 'Wahre Aussage') : (vars.length ? 'Keine Lösung' : 'Falsche Aussage'),
      tex: vars.length ? (wahr ? `\\mathbb{L} = ${GRUNDMENGEN[grund]}` : '\\mathbb{L} = \\{\\,\\}') : (wahr ? '\\text{wahr}' : '\\text{falsch}'),
    };
  }
  if (dv.length > 1) throw new EingabeFehler(`Die Gleichung enthält mehrere Variablen (${dv.join(', ')}). Bitte nur eine Variable verwenden.`);
  const v = dv[0];
  const grad = D.grad(v);
  if (grad === 1) return linear(schritte, PL, PR, v, baum, grund);
  return hoeher(schritte, PL, PR, v, baum, grund, methode, grad);
}

// ---------- lineare Gleichung ----------
function linear(schritte, PL, PR, v, baum, grund) {
  const glP = () => `${polyTex(PL)} = ${polyTex(PR)}`;
  // a) Brüche weg
  const hn = [...PL.terme, ...PR.terme].reduce((m, t) => kgV(m, t.c.n), 1);
  if (hn > 1) {
    PL = PL.skal(hn); PR = PR.skal(hn);
    schritte.push({ titel: 'Mit dem Hauptnenner multiplizieren', op: `\\cdot ${hn}`, zeilen: [`Der Hauptnenner aller Brüche ist ${hn}. Beide Seiten mit ${hn} multiplizieren – dann stehen nur noch ganze Zahlen da.`], tex: glP() });
  }
  // höhere Potenzen, die sich auf beiden Seiten aufheben
  const hoch = new MPoly(PR.terme.filter((t) => (t.e[v] || 0) >= 2));
  if (!hoch.null) {
    PL = PL.sub(hoch); PR = PR.sub(hoch);
    const ht = polyTex(hoch);
    schritte.push({ titel: 'Gleiche Potenzen abziehen', op: hoch.terme.length > 1 ? `- \\left(${ht}\\right)` : ht.startsWith('-') ? `+ ${ht.slice(1)}` : `- ${ht}`, zeilen: [`\\(${ht}\\) steht auf beiden Seiten und fällt weg.`], tex: glP() });
  }
  let a = PL.koef(v, 1), b = PL.koef(v, 0), c = PR.koef(v, 1), d = PR.koef(v, 0);
  // b) Variable nur rechts → Seiten tauschen
  if (a.null && !c.null) {
    [PL, PR] = [PR, PL]; [a, b, c, d] = [c, d, a, b];
    schritte.push({ titel: 'Seiten tauschen', zeilen: ['Die Variable steht nur rechts. Wir tauschen die Seiten, damit sie links steht.'], tex: glP() });
  }
  // c) Variable von rechts nach links
  if (!c.null) {
    const vm = MPoly.variable(v).skal(c);
    PL = PL.sub(vm); PR = PR.sub(vm);
    a = a.sub(c);
    schritte.push({ titel: 'Variable auf eine Seite bringen', op: opTerm(c, v), zeilen: [`Auf beiden Seiten \\(${monoT(c, v)}\\) ${c.vz > 0 ? 'subtrahieren' : 'addieren'}, damit \\(${v}\\) nur noch links steht.`], tex: glP() });
    c = new Bruch(0);
  }
  if (a.null) {
    const wahr = b.eq(d);
    schritte.push({ titel: 'Die Variable fällt weg', zeilen: [wahr ? 'Es bleibt eine wahre Aussage – jede Zahl ist eine Lösung.' : 'Es bleibt eine falsche Aussage – die Gleichung hat keine Lösung.'], tex: `${b.tex()} = ${d.tex()}\\quad ${wahr ? '\\text{(wahr)}' : '\\text{(falsch)}'}` });
    return { schritte, typ: 'linear', art: wahr ? 'unendlich' : 'keine', text: wahr ? 'Allgemeingültig' : 'Keine Lösung', tex: wahr ? `\\mathbb{L} = ${GRUNDMENGEN[grund]}` : '\\mathbb{L} = \\{\\,\\}', variable: v };
  }
  // d) Zahl nach rechts
  if (!b.null) {
    PL = PL.sub(MPoly.zahl(b)); PR = PR.sub(MPoly.zahl(b));
    schritte.push({ titel: 'Zahl auf die andere Seite bringen', op: opTerm(b, ''), zeilen: [`Auf beiden Seiten \\(${b.abs().tex()}\\) ${b.vz > 0 ? 'subtrahieren' : 'addieren'}, damit links nur noch der Term mit \\(${v}\\) steht.`], tex: glP() });
    d = d.sub(b);
  }
  // e) durch Koeffizient teilen
  if (!a.eq(1)) {
    PL = PL.skal(new Bruch(1).div(a)); PR = PR.skal(new Bruch(1).div(a));
    if (a.eq(-1)) schritte.push({ titel: 'Vorzeichen umdrehen', op: '\\cdot (-1)', zeilen: [`Beide Seiten mit \\(-1\\) multiplizieren.`], tex: glP() });
    else schritte.push({ titel: 'Durch den Faktor vor der Variablen teilen', op: `: ${klB(a)}`, zeilen: [`Beide Seiten durch \\(${a.tex()}\\) teilen. Dann steht \\(${v}\\) allein.`], tex: glP() });
  }
  const x = d.div(a);
  const info = { wert: x.wert, rational: true, ganz: x.ganz };
  const drin = liegtIn(info, grund);
  const res = { schritte, typ: 'linear', variable: v, loesungen: drin ? [x] : [] };
  if (!drin) {
    schritte.push({ titel: 'Grundmenge prüfen', zeilen: [`\\(${x.tex()}\\) liegt nicht in \\(${GRUNDMENGEN[grund]}\\).`], tex: `${x.tex()} \\notin ${GRUNDMENGEN[grund]}` });
    return { ...res, art: 'keine', text: 'Keine Lösung in der Grundmenge', tex: '\\mathbb{L} = \\{\\,\\}' };
  }
  res.probe = probe(baum, v, [x]);
  return { ...res, art: 'eindeutig', text: 'Lösung', tex: `${v} = ${x.tex()}\\qquad \\mathbb{L} = \\{${x.tex()}\\}` };
}

// ---------- Probe ----------
export function probe(baum, v, werte) {
  return werte.map((w) => {
    const knoten = zahl(w);
    const l = einsetzen(baum.l, v, knoten), r = einsetzen(baum.r, v, knoten);
    const wl = alsPoly(l).wert, wr = alsPoly(r).wert;
    return { wert: w, links: `${tex(l)} = ${wl.tex()}`, rechts: `${tex(r)} = ${wr.tex()}`, ok: wl.eq(wr) };
  });
}

// ---------- Grad ≥ 2 ----------
function hoeher(schritte, PL, PR, v, baum, grund, methode, grad) {
  // alles auf eine Seite
  let D = PL.sub(PR);
  if (!PR.null) {
    const rTex = polyTex(PR);
    schritte.push({ titel: 'Alles auf eine Seite bringen', op: PR.terme.length > 1 ? `- \\left(${rTex}\\right)` : rTex.startsWith('-') ? `+ ${rTex.slice(1)}` : `- ${rTex}`, zeilen: ['Auf beiden Seiten die rechte Seite abziehen und zusammenfassen. Rechts steht dann 0.'], tex: `${polyTex(D)} = 0` });
  }
  const umbenennen = (t) => (v === 'x' ? t : t.replace(/(?<![a-zA-Z\\])x(?![a-zA-Z])/g, v));
  if (grad === 2) {
    const a = D.koef(v, 2), b = D.koef(v, 1), c = D.koef(v, 0);
    const r = loeseQuadratisch(a, b, c, methode);
    r.schritte.slice(1).forEach((s) => schritte.push({ titel: s.titel, zeilen: s.text ? [s.text] : [], tex: s.tex ? umbenennen(s.tex) : undefined }));
    const poly = new Polynom([c, b, a]);
    return abschluss(schritte, poly, v, baum, grund, { typ: 'quadratisch', extra: r.extra?.map((e) => ({ ...e, tex: umbenennen(e.tex || '') })) });
  }
  const koef = Array.from({ length: grad + 1 }, (_, i) => D.koef(v, i));
  const poly = new Polynom(koef);
  return abschluss(schritte, poly, v, baum, grund, { typ: 'hoeher' });
}

const VERFAHREN = { ausklammern: 'Ausklammern', linear: 'lineare Gleichung', pq: 'pq-Formel', substitution: 'Substitution', polynomdivision: 'Nullstelle raten und Polynomdivision', numerisch: 'Näherungsverfahren' };

function abschluss(schritte, poly, v, baum, grund, { typ, extra }) {
  const r = loesePolynom(poly);
  if (typ === 'hoeher') {
    schritte.push({ titel: 'Lösen', zeilen: [`Verfahren: ${[...new Set(r.verfahren)].map((x) => VERFAHREN[x] || x).join(', ')}.`, 'Die ausführlichen Schritte für Gleichungen höheren Grades kommen als Nächstes dazu.'], tex: r.loesungen.length ? r.loesungen.map((z, i) => `${v}_{${i + 1}} ${z.tex().startsWith('\\approx') ? '' : '='} ${z.tex()}`).join(',\\quad ') : '\\text{keine reelle Lösung}' });
  }
  const alle = r.loesungen.map((z) => ({ z, wert: z.wert, rational: z.rational !== false && (z.rational === true || z.s?.null), ganz: z.rational && z.r?.ganz }));
  const drin = alle.filter((w) => liegtIn(w, grund));
  if (drin.length < alle.length) schritte.push({ titel: 'Grundmenge prüfen', zeilen: [`Nur Lösungen aus \\(${GRUNDMENGEN[grund]}\\) zählen.`], tex: alle.map((w) => `${w.z.tex()} ${liegtIn(w, grund) ? '\\in' : '\\notin'} ${GRUNDMENGEN[grund]}`).join(',\\quad ') });
  const menge = drin.map((w) => w.z.tex());
  const exakt = drin.filter((w) => w.z.rational).map((w) => w.z.r);
  return {
    schritte, typ, variable: v, extra,
    art: drin.length ? 'eindeutig' : 'keine',
    text: drin.length === 0 ? 'Keine Lösung' : drin.length === 1 ? 'Eine Lösung' : `${drin.length} Lösungen`,
    tex: drin.length ? `\\mathbb{L} = \\{${menge.join(';\\ ')}\\}` : '\\mathbb{L} = \\{\\,\\}',
    probe: exakt.length === drin.length && exakt.length ? probe(baum, v, exakt) : null,
  };
}
