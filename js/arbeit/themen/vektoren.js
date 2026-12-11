// Klassenarbeit: Vektoren (Klasse 10)

import { zahl, auswahl, aufgabe, wahl, zufall, nz, pkt, vek, sub, add, mal, betrag, skalar, zt } from '../gemeinsam.js';

const p3 = (lo = -4, hi = 6) => [zufall(lo, hi), zufall(lo, hi), zufall(lo, hi)];
const wurzel = (q) => (Number.isInteger(Math.sqrt(q)) ? String(Math.sqrt(q)) : `\\sqrt{${q}}`);
const q = (v) => v.reduce((s, x) => s + x * x, 0);
const qd = (v) => String(q(v)).replace('.', '{,}');
const fmt = (x) => String(+x.toFixed(2)).replace('.', '{,}');

function vektorAB() {
  const A = p3(), B = p3();
  if (A.join() === B.join()) return vektorAB();
  const v = sub(B, A);
  return aufgabe({
    text: 'Gegeben sind die Punkte \\(A\\) und \\(B\\).',
    tex: `${pkt('A', A)}\\quad ${pkt('B', B)}`,
    teile: [
      zahl('Bestimme den Vektor \\(\\overrightarrow{AB}\\).', [{ label: 'x =', soll: v[0] }, { label: 'y =', soll: v[1] }, { label: 'z =', soll: v[2] }], { p: 2, afb: 1, loesung: `\\(\\overrightarrow{AB} = ${vek(v)}\\)` }),
      zahl('Berechne die Länge von \\(\\overrightarrow{AB}\\) (auf zwei Nachkommastellen).', [{ label: '|AB| ≈', soll: betrag(v) }], { p: 2, afb: 2, tol: 0.011, loesung: `\\(\\sqrt{${q(v)}} \\approx ${fmt(betrag(v))}\\)` }),
      zahl('Bestimme den Mittelpunkt \\(M\\) der Strecke \\(AB\\).', [0, 1, 2].map((i) => ({ label: ['x =', 'y =', 'z ='][i], soll: (A[i] + B[i]) / 2 })), { p: 2, afb: 2, loesung: `\\(M = ${pkt('', A.map((a, i) => (a + B[i]) / 2))}\\)` }),
    ],
  });
}

function dreieck() {
  for (;;) {
    const A = p3(0, 5), B = p3(-2, 6), C = p3(-2, 6);
    const ab = sub(B, A), ac = sub(C, A);
    const kr = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    if (!q(kr) || !skalar(ab, ac)) continue;
    const alpha = (Math.acos(skalar(ab, ac) / (betrag(ab) * betrag(ac))) * 180) / Math.PI, F = betrag(kr) / 2;
    return aufgabe({
      text: 'Das Dreieck \\(ABC\\) hat die Eckpunkte',
      tex: `${pkt('A', A)}\\quad ${pkt('B', B)}\\quad ${pkt('C', C)}`,
      teile: [
        zahl('Berechne die Vektoren \\(\\overrightarrow{AB}\\) und \\(\\overrightarrow{AC}\\) (Komponenten von oben nach unten).', [...ab.map((v, i) => ({ label: `AB_${'xyz'[i]} =`, soll: v })), ...ac.map((v, i) => ({ label: `AC_${'xyz'[i]} =`, soll: v }))], { p: 3, afb: 1, loesung: `\\(\\overrightarrow{AB} = ${vek(ab)},\\ \\overrightarrow{AC} = ${vek(ac)}\\)` }),
        zahl('Berechne das Skalarprodukt \\(\\overrightarrow{AB} \\cdot \\overrightarrow{AC}\\).', [{ label: '', soll: skalar(ab, ac) }], { p: 2, afb: 2, loesung: `\\(${skalar(ab, ac)}\\)` }),
        zahl('Berechne den Winkel \\(\\alpha\\) bei \\(A\\) (auf eine Nachkommastelle).', [{ label: 'α ≈', soll: alpha, nach: '^\\circ' }], { p: 3, afb: 2, tol: 0.06, loesung: `\\(\\alpha \\approx ${fmt(alpha)}^\\circ\\)` }),
        zahl('Berechne den Flächeninhalt des Dreiecks (zwei Nachkommastellen).', [{ label: 'A ≈', soll: F, nach: '\\text{ FE}' }], { p: 3, afb: 3, tol: 0.011, tipps: ['Betrag des Kreuzprodukts halbieren.'], loesung: `\\(\\tfrac12 \\cdot \\sqrt{${q(kr)}} \\approx ${fmt(F)}\\)` }),
      ],
    });
  }
}

function orthogonal() {
  const a = nz(-3, 4), b = nz(-3, 4), c = nz(1, 4), x = zufall(-3, 3), y = zufall(-3, 3);
  const z = -(a * x + b * y) / c;
  const t = Number.isInteger(z) ? z : 0;
  const v = [a, b, c], w = [x, y, t];
  return aufgabe({
    text: 'Gegeben sind die Vektoren',
    tex: `\\vec{u} = ${vek(v)}\\quad \\vec{w} = ${vek([x, y, 's'])}`.replace("'s'", 's'),
    teile: [
      zahl('Für welches \\(s\\) stehen \\(\\vec{u}\\) und \\(\\vec{w}\\) senkrecht aufeinander?', [{ label: 's =', soll: t }], { p: 3, afb: 2, tipps: ['Skalarprodukt gleich 0.'], loesung: `\\(${a}\\cdot ${x} + ${b}\\cdot ${y} + ${c}s = 0 \\Rightarrow s = ${t}\\)` }),
    ],
  });
}

function lagerhalle() {
  const L = wahl([20, 24, 30]), Bb = wahl([10, 12, 15]), H = wahl([5, 6, 8]), D = wahl([2, 3, 4]);
  const A = [0, 0, 0], Bp = [L, 0, 0], C = [L, Bb, 0], E = [0, 0, H], S = [L / 2, Bb / 2, H + D];
  const dach = betrag(sub(S, E)), dachGes = 4 * dach;
  const vol = L * Bb * H + (L * Bb * D) / 3;
  const rWand = betrag(sub(C, A));
  return aufgabe({
    text: `Eine Lagerhalle hat einen rechteckigen Grundriss (${L} m × ${Bb} m), die Wände sind ${H} m hoch. Das Dach ist eine Pyramide mit der Spitze \\(S\\) genau über der Mitte, ${D} m über der Traufe. Koordinatenursprung ist die Ecke \\(A\\), die \\(x\\)-Achse verläuft entlang der langen Seite.`,
    tex: `${pkt('A', A)}\\ ${pkt('B', Bp)}\\ ${pkt('C', C)}\\ ${pkt('S', S)}`,
    teile: [
      zahl('Gib die Koordinaten der Dachspitze \\(S\\) an.', [{ label: 'x =', soll: S[0] }, { label: 'y =', soll: S[1] }, { label: 'z =', soll: S[2] }], { p: 2, afb: 1, loesung: `\\(S = ${pkt('', S)}\\)` }),
      zahl('Wie lang ist eine Dachkante, die von einer Traufecke zur Spitze führt, z. B. von \\(E\\) nach \\(S\\)? (zwei Nachkommastellen)', [{ label: '|ES| ≈', soll: dach, nach: '\\text{ m}' }], { p: 3, afb: 2, tol: 0.011, tipps: [`\\(E = ${pkt('', E)}\\)`], loesung: `\\(|\\overrightarrow{ES}| = \\sqrt{${qd(sub(S, E))}} \\approx ${fmt(dach)}\\text{ m}\\)` }),
      zahl('Wie viel Meter Dachkante (alle vier) müssen insgesamt verkleidet werden? (zwei Nachkommastellen)', [{ label: 'L ≈', soll: dachGes, nach: '\\text{ m}' }], { p: 1, afb: 2, tol: 0.05, loesung: `\\(4 \\cdot ${fmt(dach)} \\approx ${fmt(dachGes)}\\text{ m}\\)` }),
      zahl('Wie lang ist die Raumdiagonale der Grundfläche von \\(A\\) nach \\(C\\)? (zwei Nachkommastellen)', [{ label: '|AC| ≈', soll: rWand, nach: '\\text{ m}' }], { p: 2, afb: 2, tol: 0.011, loesung: `\\(\\sqrt{${q(C)}} \\approx ${fmt(rWand)}\\text{ m}\\)` }),
      zahl('Berechne das gesamte Volumen von Halle und Dach. (auf ganze m³)', [{ label: 'V ≈', soll: vol, nach: '\\text{ m}^3' }], { p: 3, afb: 3, tol: 0.51, tipps: ['Quader + Pyramide: \\(V = G \\cdot h\\) bzw. \\(\\frac13 G h\\).'], loesung: `\\(${L}\\cdot ${Bb}\\cdot ${H} + \\tfrac13 \\cdot ${L}\\cdot ${Bb}\\cdot ${D} \\approx ${Math.round(vol)}\\text{ m}^3\\)` }),
      zahl(`Ein Kran fährt vom Punkt \\(K = ${pkt('', [L / 2, 0, 0])}\\) geradlinig zur Spitze \\(S\\). Wie lang ist die Strecke? (zwei Nachkommastellen)`, [{ label: '|KS| ≈', soll: betrag(sub(S, [L / 2, 0, 0])), nach: '\\text{ m}' }], { p: 3, afb: 3, tol: 0.011, loesung: `\\(\\sqrt{${qd(sub(S, [L / 2, 0, 0]))}} \\approx ${fmt(betrag(sub(S, [L / 2, 0, 0])))}\\text{ m}\\)` }),
    ],
  });
}

export const kurz = [
  () => { const a = p3(-5, 5), b = p3(-5, 5); return zahl(`Berechne \\(${vek(a)} + ${vek(b)}\\). Gib die \\(y\\)-Komponente an.`, [{ label: 'y =', soll: a[1] + b[1] }], { loesung: `\\(${a[1] + b[1]}\\)` }); },
  () => { const a = p3(-3, 3), k = nz(-3, 3); return zahl(`Berechne \\(${k}\\cdot ${vek(a)}\\). Gib die \\(z\\)-Komponente an.`, [{ label: 'z =', soll: k * a[2] }], { loesung: `\\(${k * a[2]}\\)` }); },
  () => { const a = p3(-4, 4), b = p3(-4, 4); return zahl(`Berechne das Skalarprodukt von \\(${vek(a)}\\) und \\(${vek(b)}\\).`, [{ label: '', soll: skalar(a, b) }], { loesung: `\\(${skalar(a, b)}\\)` }); },
  () => { const k = wahl([[1, 2, 2, 3], [2, 3, 6, 7], [2, 6, 9, 11], [4, 4, 7, 9]]); return zahl(`Berechne die Länge des Vektors \\(${vek(k.slice(0, 3))}\\).`, [{ label: '|v| =', soll: k[3] }], { loesung: `\\(\\sqrt{${q(k.slice(0, 3))}} = ${k[3]}\\)` }); },
  () => { const A = p3(-3, 5), B = p3(-3, 5); return zahl(`Für \\(${pkt('A', A)}\\) und \\(${pkt('B', B)}\\) gilt \\(\\overrightarrow{AB}\\). Wie groß ist die \\(x\\)-Komponente?`, [{ label: 'x =', soll: B[0] - A[0] }], { loesung: `\\(${B[0]} - ${A[0]} = ${B[0] - A[0]}\\)` }); },
  () => { const A = p3(-3, 5), B = A.map((a) => a + 2 * zufall(-3, 3)); return zahl(`Mittelpunkt von \\(${pkt('A', A)}\\) und \\(${pkt('B', B)}\\): Wie groß ist die \\(z\\)-Koordinate?`, [{ label: 'z =', soll: (A[2] + B[2]) / 2 }], { loesung: `\\(\\frac{${A[2]} + ${B[2]}}{2} = ${(A[2] + B[2]) / 2}\\)` }); },
  () => { const a = nz(-3, 3), b = nz(1, 4), c = zufall(-3, 3), k = nz(-3, 3), ja = Math.random() < 0.5; const v = [a, b, c], w = mal(k, v); if (!ja) w[0] += 1; return auswahl(`Sind \\(${vek(v)}\\) und \\(${vek(w)}\\) parallel?`, ['ja', 'nein'], ja ? 0 : 1, { mischen: false, loesung: ja ? `Der zweite Vektor ist das \\(${k}\\)-fache.` : 'Es gibt kein gemeinsames Vielfaches.' }); },
  () => { return auswahl(`Das Skalarprodukt zweier Vektoren (beide ungleich dem Nullvektor) ist \\(0\\). Welche Aussage stimmt?`, ['Die Vektoren stehen senkrecht aufeinander.', 'Die Vektoren sind parallel.', 'Die Vektoren sind gleich lang.', 'Einer der Vektoren ist der Ortsvektor.'], 0, { loesung: 'Skalarprodukt \\(0\\) bedeutet orthogonal (sofern beide ungleich dem Nullvektor).' }); },
  () => { const v = p3(-4, 4); return zahl(`Welcher Vektor ist der Gegenvektor von \\(${vek(v)}\\)? Gib die \\(x\\)-Komponente an.`, [{ label: 'x =', soll: -v[0] }], { loesung: `\\(${-v[0]}\\)` }); },
];

export const bausteine = [
  { id: 'vek:ab', typ: 'rechnen', afb: [1, 2, 2], min: 8, pt: 6, erzeuge: vektorAB },
  { id: 'vek:orthogonal', typ: 'rechnen', afb: 2, min: 5, pt: 3, erzeuge: orthogonal },
  { id: 'vek:dreieck', typ: 'komplex', afb: [1, 2, 2, 3], min: 14, pt: 11, erzeuge: dreieck },
  { id: 'vek:text-trainer', typ: 'text', afb: 2, min: 12, quelle: { trainer: 'text-vektoren', stufe: 'mittel' }, trainer: 'text-vektoren' },
  { id: 'vek:lagerhalle', typ: 'text', afb: [1, 2, 2, 2, 3, 3], min: 22, pt: 14, erzeuge: lagerhalle },
];
export const trainer = ['vektoren', 'text-vektoren'];
void add; void zt; void wurzel;
