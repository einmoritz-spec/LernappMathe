// Formeln nach einer Variablen umstellen (Variable linear oder als reine Potenz, auch mit Nennern)

import { Bruch, ggT, kgV } from '../../core/bruch.js';
import { MPoly, alsPoly, alsRational, ausPoly, polyKnoten, tex, polyTex, nennerMitVariable, EingabeFehler } from '../../core/symbolik.js';

const istEins = (p) => p.konstant && p.wert.eq(1);
const klP = (p) => (p.terme.length > 1 ? `\\left(${polyTex(p)}\\right)` : polyTex(p));
const potTex = (v, n) => (n === 1 ? v : `${v}^{${n}}`);
const vTex = (v) => (v === 'π' ? '\\pi' : v);

// Bruch num/den aufräumen: ganze Koeffizienten, gemeinsame Zahl und gemeinsame Variablenpotenzen kürzen, Nenner positiv
export function bruchNormal(num, den) {
  const alle = [...num.terme, ...den.terme];
  const nenner = alle.reduce((m, t) => kgV(m, t.c.n), 1);
  num = num.skal(nenner); den = den.skal(nenner);
  const g = [...num.terme, ...den.terme].reduce((a, t) => ggT(a, Math.abs(t.c.z)), 0) || 1;
  const vz = den.sortiert()[0].c.vz < 0 ? -1 : 1;
  num = num.skal(new Bruch(vz, g)); den = den.skal(new Bruch(vz, g));
  // gemeinsame Variablenpotenzen
  const vars = [...new Set([...num.variablen(), ...den.variablen()])];
  const min = {};
  for (const v of vars) min[v] = Math.min(...[...num.terme, ...den.terme].map((t) => t.e[v] || 0));
  if (!num.null && Object.values(min).some((x) => x > 0)) {
    const teil = (p) => new MPoly(p.terme.map((t) => { const e = { ...t.e }; for (const v of vars) e[v] = (e[v] || 0) - min[v]; return { c: t.c, e }; }));
    num = teil(num); den = teil(den);
  }
  return { num, den };
}
// positive Glieder zuerst: u − 2a statt −2a + u
const posTex = (p) => { const l = p.sortiert(); const pos = l.filter((t) => t.c.vz > 0), neg = l.filter((t) => t.c.vz < 0); return tex(polyKnoten([...pos, ...neg])); };
const bruchTex = ({ num, den }) => (istEins(den) ? posTex(num) : den.konstant && den.wert.eq(-1) ? posTex(num.neg()) : `\\frac{${posTex(num)}}{${posTex(den)}}`);

export function stelleUm(baum, v) {
  const schritte = [{ titel: 'Formel', zeilen: [`Gesucht ist die Formel für \\(${vTex(v)}\\).`], tex: `${tex(baum.l)} = ${tex(baum.r)}` }];
  let PL, PR;
  if (nennerMitVariable(baum).length) {
    const l = alsRational(baum.l), r = alsRational(baum.r);
    if (!l || !r) throw new EingabeFehler('Diese Formel kann der Löser nicht umstellen.');
    PL = l.z.mul(r.n); PR = r.z.mul(l.n);
    const mal = [l.n, r.n].filter((n) => !n.konstant).map(klP).join(' \\cdot ');
    schritte.push({ titel: 'Mit den Nennern multiplizieren', op: `\\cdot ${mal}`, zeilen: ['Beide Seiten mit den Nennern multiplizieren, damit keine Brüche mit Variablen mehr da sind (Nenner ≠ 0).'], tex: `${polyTex(PL)} = ${polyTex(PR)}` });
  } else {
    PL = alsPoly(baum.l); PR = alsPoly(baum.r);
    if (!PL || !PR) throw new EingabeFehler('Diese Formel kann der Löser nicht umstellen.');
    if (tex(baum.l) !== polyTex(PL) || tex(baum.r) !== polyTex(PR)) schritte.push({ titel: 'Ausmultiplizieren', zeilen: ['Klammern auflösen und zusammenfassen.'], tex: `${polyTex(PL)} = ${polyTex(PR)}` });
  }
  const D = PL.sub(PR);
  const mitV = D.terme.filter((t) => (t.e[v] || 0) > 0);
  if (!mitV.length) throw new EingabeFehler(`\\(${vTex(v)}\\) fällt beim Umformen weg – nach \\(${vTex(v)}\\) lässt sich nicht umstellen.`.replace(/\\\(|\\\)/g, ''));
  const potenzen = [...new Set(mitV.map((t) => t.e[v]))];
  if (potenzen.length > 1) throw new EingabeFehler(`${v} kommt mit verschiedenen Potenzen vor – das ist eine Gleichung höheren Grades, keine einfache Umstellung.`);
  const n = potenzen[0];
  // Seiten so wählen, dass das Glied mit v möglichst positiv bleibt
  let T = new MPoly(mitV), Rest = new MPoly(D.terme.filter((t) => !(t.e[v] > 0))).neg();
  const linksPL = PL.terme.filter((t) => t.e[v] > 0).length, rechtsPR = PR.terme.filter((t) => t.e[v] > 0).length;
  if (!linksPL && rechtsPR) { T = T.neg(); Rest = Rest.neg(); }
  if (T.sortiert()[0].c.vz < 0 && T.terme.length === 1 && !Rest.null && Rest.terme.every((t) => t.c.vz < 0)) { T = T.neg(); Rest = Rest.neg(); }
  const schonSo = (PL.terme.every((t) => t.e[v] > 0) && PR.terme.every((t) => !(t.e[v] > 0))) || (PR.terme.every((t) => t.e[v] > 0) && PL.terme.every((t) => !(t.e[v] > 0)));
  if (!schonSo) schritte.push({ titel: `${v} auf eine Seite bringen`, zeilen: [`Alle Glieder mit \\(${vTex(v)}\\) auf eine Seite, alle anderen auf die andere Seite.`], tex: `${polyTex(T)} = ${posTex(Rest)}` });
  // Brüche als Faktoren: zuerst mit dem Nenner multiplizieren
  const nenn = [...T.terme, ...Rest.terme].reduce((m, t) => kgV(m, t.c.n), 1);
  if (nenn > 1) {
    T = T.skal(nenn); Rest = Rest.skal(nenn);
    schritte.push({ titel: 'Bruch beseitigen', op: `\\cdot ${nenn}`, zeilen: [`Beide Seiten mit ${nenn} multiplizieren.`], tex: `${polyTex(T)} = ${posTex(Rest)}` });
  }
  // ausklammern
  const A = new MPoly(T.terme.map((t) => { const e = { ...t.e }; delete e[v]; return { c: t.c, e }; }));
  if (T.terme.length > 1) schritte.push({ titel: `${v} ausklammern`, zeilen: [`\\(${potTex(vTex(v), n)}\\) steht in jedem Glied und wird ausgeklammert.`], tex: `${potTex(vTex(v), n)} \\cdot ${klP(A)} = ${posTex(Rest)}` });
  // teilen
  const erg = bruchNormal(Rest, A);
  if (!istEins(A)) {
    const minus = A.konstant && A.wert.eq(-1);
    schritte.push({ titel: minus ? 'Vorzeichen umdrehen' : `Durch den Faktor vor ${v} teilen`, op: minus ? '\\cdot (-1)' : `: ${klP(A)}`, zeilen: A.konstant ? [] : [`Beide Seiten durch \\(${polyTex(A)}\\) teilen (dafür muss \\(${polyTex(A)} \\neq 0\\) sein).`], tex: `${potTex(vTex(v), n)} = ${bruchTex(erg)}` });
  }
  let ergebnis = `${potTex(vTex(v), n)} = ${bruchTex(erg)}`;
  if (n >= 2) {
    const inner = bruchTex(erg);
    const w = n === 2 ? `\\sqrt{${inner}}` : `\\sqrt[${n}]{${inner}}`;
    schritte.push({ titel: 'Wurzel ziehen', zeilen: n % 2 === 0 ? ['Auf beiden Seiten die Wurzel ziehen. Allgemein gibt es auch die negative Wurzel – für Längen, Zeiten oder Massen zählt nur die positive.'] : ['Auf beiden Seiten die Wurzel ziehen.'], tex: `${vTex(v)} = ${w}` });
    ergebnis = `${vTex(v)} = ${w}`;
  }
  return { schritte, art: 'eindeutig', text: `Nach ${v} umgestellt`, tex: ergebnis, loesungen: [], formel: { num: erg.num, den: erg.den, n } };
}
