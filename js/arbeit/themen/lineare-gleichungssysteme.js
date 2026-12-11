// Klassenarbeit: Lineare Gleichungssysteme (Klasse 10)

import { zahl, auswahl, aufgabe, kurzAufgabe, wahl, zufall, nz, gl, zeilen, zt } from '../gemeinsam.js';

// ---------- Hilfen ----------
const det2 = (a, b, c, d) => a * d - b * c;
function det3(m) {
  const [[a, b, c], [d, e, f], [g, h, i]] = m;
  return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
}
// 2×2-System mit ganzzahliger Lösung
function system2(maxKoef = 5) {
  for (;;) {
    const x = nz(-5, 8), y = nz(-5, 8), a1 = nz(-maxKoef, maxKoef), b1 = nz(-maxKoef, maxKoef), a2 = nz(-maxKoef, maxKoef), b2 = nz(-maxKoef, maxKoef);
    if (det2(a1, b1, a2, b2) === 0 || Math.abs(a1) === Math.abs(a2) || Math.abs(b1) === Math.abs(b2)) continue;
    return { x, y, k: [[a1, b1, a1 * x + b1 * y], [a2, b2, a2 * x + b2 * y]] };
  }
}

// ---------- Rechnen ----------
function loese2x2() {
  const s = system2();
  return aufgabe({
    text: 'Löse das Gleichungssystem.',
    tex: zeilen(gl(s.k[0].slice(0, 2), ['x', 'y'], s.k[0][2]), gl(s.k[1].slice(0, 2), ['x', 'y'], s.k[1][2])),
    teile: [zahl('Gib die Lösung an.', [{ label: 'x =', soll: s.x }, { label: 'y =', soll: s.y }], {
      p: 3, afb: 1, tipps: ['Additions- oder Einsetzungsverfahren.'],
      loesung: `\\(x = ${s.x},\\ y = ${s.y}\\)`,
    })],
  });
}

function loese3x3() {
  for (;;) {
    const m = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => nz(-3, 3)));
    if (!det3(m) || m.some((z) => z.filter((v) => Math.abs(v) === 1).length === 0)) continue;
    const x = zufall(-4, 5), y = zufall(-4, 5), z = zufall(-4, 5);
    const r = m.map((q) => q[0] * x + q[1] * y + q[2] * z);
    return aufgabe({
      text: 'Löse das Gleichungssystem mit dem Gauß-Verfahren.',
      tex: zeilen(...m.map((q, i) => gl(q, ['x', 'y', 'z'], r[i]))),
      teile: [zahl('Gib die Lösung an.', [{ label: 'x =', soll: x }, { label: 'y =', soll: y }, { label: 'z =', soll: z }], {
        p: 4, afb: 2, tipps: ['Zuerst \\(x\\) aus zwei Gleichungen eliminieren.'], loesung: `\\(x = ${x},\\ y = ${y},\\ z = ${z}\\)`,
      })],
    });
  }
}

function loesbarkeit() {
  const b = wahl([2, 3, 4]), m = wahl([2, 3]), c1 = nz(-4, 8);
  const kKrit = m * b;
  const c2falsch = m * c1 + wahl([-3, -2, 2, 3, 5]);
  const kAnders = kKrit + wahl([-2, -1, 1, 2]);
  return aufgabe({
    text: 'Gegeben ist das Gleichungssystem mit dem Parameter \\(k\\).',
    tex: zeilen(`x + ${b}y = ${c1}`, `${m}x + ky = c`),
    teile: [
      zahl(`Für \\(c = ${c2falsch}\\): Bestimme \\(k\\) so, dass das System keine Lösung hat.`, [{ label: 'k =', soll: kKrit }], {
        p: 2, afb: 2, tipps: ['Die Geraden müssen parallel, aber verschieden sein.'], loesung: `\\(k = ${m} \\cdot ${b} = ${kKrit}\\)`,
      }),
      auswahl(`Wie viele Lösungen hat das System für \\(k = ${kAnders}\\) und \\(c = ${c2falsch}\\)?`, ['genau eine Lösung', 'keine Lösung', 'unendlich viele Lösungen'], 0, {
        p: 1, afb: 2, loesung: `Für \\(k \\ne ${kKrit}\\) sind die Geraden nicht parallel: genau eine Lösung.`,
      }),
      zahl(`Für \\(k = ${kKrit}\\): Bestimme \\(c\\) so, dass es unendlich viele Lösungen gibt.`, [{ label: 'c =', soll: m * c1 }], {
        p: 2, afb: 3, tipps: ['Die zweite Gleichung muss ein Vielfaches der ersten sein.'], loesung: `\\(c = ${m} \\cdot ${c1} = ${m * c1}\\)`,
      }),
    ],
  });
}

// ---------- Lange Textaufgaben ----------
function kino() {
  let e, k, e1, k1, e2, k2;
  do { e1 = wahl([1, 2]); k1 = wahl([2, 3]); e2 = wahl([2, 3]); k2 = wahl([1, 2]); } while (!det2(e1, k1, e2, k2) || (e1 === e2));
  e = wahl([8, 9, 10, 11, 12]); k = wahl([5, 6, 7]);
  const A = e1 * e + k1 * k, B = e2 * e + k2 * k;
  const nK = wahl([20, 24, 25]), s = wahl([2, 3, 4, 5]), F = 2 * e + 2 * k - s;
  const m = wahl([2, 3, 4, 5]), rest = wahl(Array.from({ length: k - 1 }, (_, i) => i + 1)), G = 2 * e + m * k + rest, nMin = m + 1;
  const proz = +((k / e) * 100).toFixed(1);
  return aufgabe({
    text: `Im Kino kostet der Eintritt für Erwachsene \\(x\\) € und für Kinder \\(y\\) € (jeweils pro Person). Eine Familie mit ${e1} Erwachsenen und ${k1} Kindern zahlt zusammen ${A} €, eine zweite Familie mit ${e2} Erwachsenen und ${k2} ${k2 === 1 ? 'Kind' : 'Kindern'} zahlt ${B} €.`,
    teile: [
      auswahl('Welches Gleichungssystem beschreibt die Situation?', [
        `\\(${e1}x + ${k1}y = ${A}\\) und \\(${e2}x + ${k2}y = ${B}\\)`,
        `\\(${k1}x + ${e1}y = ${A}\\) und \\(${k2}x + ${e2}y = ${B}\\)`,
        `\\(${e1}x + ${k1}y = ${B}\\) und \\(${e2}x + ${k2}y = ${A}\\)`,
        `\\(x + y = ${A}\\) und \\(x + y = ${B}\\)`,
      ], 0, { p: 2, afb: 1, loesung: `\\(${e1}x + ${k1}y = ${A}\\) und \\(${e2}x + ${k2}y = ${B}\\)` }),
      zahl('Berechne die beiden Eintrittspreise.', [{ label: 'x =', soll: e, nach: '\\text{ €}' }, { label: 'y =', soll: k, nach: '\\text{ €}' }], {
        p: 3, afb: 2, tipps: ['Additions- oder Einsetzungsverfahren.'], loesung: `\\(x = ${e}\\text{ €},\\ y = ${k}\\text{ €}\\)`,
      }),
      zahl(`Eine Schulklasse besucht das Kino: ${nK} Kinder und 2 Lehrkräfte (Erwachsene). Wie viel muss die Klasse insgesamt zahlen? (Kontrolle: Erwachsene ${e} €, Kinder ${k} €)`, [{ label: 'Z =', soll: 2 * e + nK * k, nach: '\\text{ €}' }], {
        p: 2, afb: 2, loesung: `\\(Z = 2 \\cdot ${e} + ${nK} \\cdot ${k} = ${2 * e + nK * k}\\text{ €}\\)`,
      }),
      zahl('Wie viel Prozent des Erwachsenenpreises kostet ein Kind? (auf eine Nachkommastelle gerundet)', [{ label: 'p =', soll: proz, nach: '\\,\\%' }], {
        p: 2, afb: 2, tipps: ['\\(p = \\frac{y}{x}\\)'], loesung: `\\(\\frac{${k}}{${e}} \\approx ${zt(proz, 1)}\\,\\%\\)`,
      }),
      zahl(`Die Familienkarte (2 Erwachsene, 2 Kinder) kostet ${F} €. Wie viel spart man gegenüber den Einzelpreisen?`, [{ label: 'E =', soll: s, nach: '\\text{ €}' }], {
        p: 2, afb: 2, loesung: `\\(2 \\cdot ${e} + 2 \\cdot ${k} - ${F} = ${s}\\text{ €}\\)`,
      }),
      zahl(`Eine Gruppenkarte gilt für 2 Erwachsene und beliebig viele Kinder und kostet ${G} €. Ab wie vielen Kindern ist sie günstiger als die Einzelpreise?`, [{ label: 'n =', soll: nMin, nach: '\\text{ Kinder}' }], {
        p: 3, afb: 3, tipps: [`Ungleichung: \\(2 \\cdot ${e} + n \\cdot ${k} > ${G}\\)`], loesung: `\\(${2 * e} + ${k}n > ${G} \\Rightarrow n > ${zt((G - 2 * e) / k)} \\Rightarrow n = ${nMin}\\)`,
      }),
    ],
  });
}

function muesli() {
  for (;;) {
    const N = wahl([1, 2, 3]), r = wahl([2, 3]), F = wahl([2, 3, 4, 5]), H = r * N;
    const ph = wahl([2, 3]), pf = wahl([6, 8, 10]), pn = wahl([12, 14, 16]);
    if ((r + 1) * pf - (ph * r + pn) === 0) continue;
    const T = H + F + N, C = ph * H + pf * F + pn * N;
    const preisKg = C / T, gramm = (N / T) * 2500, proz = +(((0.25 * pn * N) / C) * 100).toFixed(1);
    return aufgabe({
      text: `Ein Hofladen mischt Müsli aus Haferflocken (\\(H\\) kg zu ${ph} €/kg), Trockenfrüchten (\\(F\\) kg zu ${pf} €/kg) und Nüssen (\\(N\\) kg zu ${pn} €/kg). Die Mischung wiegt insgesamt ${T} kg und kostet im Einkauf ${C} €. Es ist ${r}-mal so viel Haferflocken wie Nüsse enthalten.`,
      teile: [
        auswahl('Welche Gleichung beschreibt den letzten Satz?', [`\\(H = ${r}N\\)`, `\\(N = ${r}H\\)`, `\\(H + N = ${r}\\)`, `\\(H = N + ${r}\\)`], 0, { p: 1, afb: 1, loesung: `\\(H = ${r}N\\)` }),
        zahl('Stelle die Gleichungen für Gesamtmasse und Gesamtpreis auf und berechne die drei Mengen.', [{ label: 'H =', soll: H, nach: '\\text{ kg}' }, { label: 'F =', soll: F, nach: '\\text{ kg}' }, { label: 'N =', soll: N, nach: '\\text{ kg}' }], {
          p: 4, afb: 2, tipps: [`I: \\(H + F + N = ${T}\\), II: \\(${ph}H + ${pf}F + ${pn}N = ${C}\\), III: \\(H = ${r}N\\)`],
          loesung: `\\(H = ${H}\\text{ kg},\\ F = ${F}\\text{ kg},\\ N = ${N}\\text{ kg}\\)`,
        }),
        zahl('Wie viel kostet 1 kg der Mischung im Einkauf? (zwei Nachkommastellen)', [{ label: 'p \\approx', soll: preisKg, nach: '\\text{ €/kg}' }], {
          p: 2, afb: 2, loesung: `\\(${C} : ${T} \\approx ${zt(preisKg)}\\text{ €/kg}\\)`,
        }),
        zahl('Eine Kundin kauft 2,5 kg der Mischung. Wie viel Gramm Nüsse sind darin? (auf ganze Gramm gerundet)', [{ label: 'm \\approx', soll: gramm, nach: '\\text{ g}' }], {
          tol: 0.51, p: 2, afb: 2, tipps: ['Anteil der Nüsse an der Gesamtmasse.'], loesung: `\\(\\frac{${N}}{${T}} \\cdot 2500\\text{ g} \\approx ${Math.round(gramm)}\\text{ g}\\)`,
        }),
        auswahl('Eine Lösung des Systems wäre \\(N = -1\\). Warum passt sie nicht zur Situation?', [
          'Eine Menge kann nicht negativ sein.', 'Nüsse sind teurer als Haferflocken.', 'Die Gleichung III wäre dann nicht erfüllt.', 'Die Mengen müssen ganze Zahlen sein.',
        ], 0, { p: 2, afb: 3, loesung: 'Eine Menge in kg kann nicht negativ sein – die Lösung ist rechnerisch möglich, aber sachlich unsinnig.' }),
        zahl(`Der Preis für Nüsse steigt um 25 %. Um wie viel Prozent steigt dadurch der Einkaufspreis der Mischung? (auf eine Nachkommastelle gerundet)`, [{ label: 'p \\approx', soll: proz, nach: '\\,\\%' }], {
          p: 3, afb: 3, tipps: ['Nur der Nussanteil wird teurer.'], loesung: `\\(\\frac{0{,}25 \\cdot ${pn} \\cdot ${N}}{${C}} \\approx ${zt(proz, 1)}\\,\\%\\)`,
        }),
      ],
    });
  }
}

// ---------- Kurzaufgaben (Teil A) ----------
export const kurz = [
  () => {
    const s = system2(4), ja = Math.random() < 0.5, [x, y] = ja ? [s.x, s.y] : [s.x + wahl([-1, 1]), s.y];
    return auswahl(`Ist \\((${x}\\mid ${y})\\) Lösung des Systems \\(${gl(s.k[0].slice(0, 2), ['x', 'y'], s.k[0][2])}\\) und \\(${gl(s.k[1].slice(0, 2), ['x', 'y'], s.k[1][2])}\\)?`,
      ['ja', 'nein'], ja ? 0 : 1, { mischen: false, loesung: ja ? 'Beide Gleichungen sind erfüllt.' : 'Mindestens eine Gleichung ist nicht erfüllt.' });
  },
  () => {
    const a = nz(-4, 5), b = nz(2, 5), x = zufall(-3, 4), y = zufall(-3, 4);
    return zahl(`Setze \\(x = ${x}\\) in \\(${gl([a, b], ['x', 'y'], a * x + b * y)}\\) ein. Wie groß ist \\(y\\)?`, [{ label: 'y =', soll: y }], { loesung: `\\(y = ${y}\\)` });
  },
  () => {
    const m = wahl([-2, -1, 2, 3]), b1 = zufall(-4, 4), typ = wahl(['parallel', 'identisch', 'schnitt']);
    const b2 = typ === 'identisch' ? b1 : typ === 'parallel' ? b1 + wahl([-3, 2, 4]) : b1 + wahl([-2, 3]);
    const m2 = typ === 'schnitt' ? m + wahl([-1, 1, 2]) : m;
    const t = (mm, bb) => `y = ${mm === 1 ? '' : mm === -1 ? '-' : mm}x ${bb < 0 ? '-' : '+'} ${Math.abs(bb)}`;
    const i = typ === 'schnitt' ? 0 : typ === 'parallel' ? 1 : 2;
    return auswahl(`Wie viele Lösungen hat das System \\(${t(m, b1)}\\) und \\(${t(m2, b2)}\\)?`, ['genau eine', 'keine', 'unendlich viele'], i, { mischen: false, loesung: ['Verschiedene Steigungen: ein Schnittpunkt.', 'Gleiche Steigung, verschiedene Achsenabschnitte: parallel.', 'Gleiche Geraden: unendlich viele Lösungen.'][i] });
  },
  () => {
    const a = nz(1, 4), f = nz(-3, 3);
    return zahl(`Gleichung I: \\(${a}x + 2y = 7\\). Gleichung II: \\(${-a * f}x + y = 1\\). Mit welcher Zahl muss man Gleichung I multiplizieren, damit beim Addieren \\(x\\) wegfällt?`.replace(`${-a * f}x`, `${-a * f}x`), [{ label: 'Faktor', soll: f }], { loesung: `\\(${a} \\cdot ${f} = ${a * f}\\), also Faktor \\(${f}\\)` });
  },
  () => {
    const x = zufall(1, 6), y = zufall(1, 6), s = 2 * x + 3 * y, t = 3 * x - 3 * y;
    return zahl(`I: \\(2x + 3y = ${s}\\) und II: \\(3x - 3y = ${t}\\). Addiere beide Gleichungen: \\(5x = {?}\\)`, [{ label: '5x =', soll: s + t }], { loesung: `\\(${s} + ${t} = ${s + t}\\)` });
  },
  () => {
    const x = zufall(1, 5), b = nz(-3, 4), a = wahl([2, 3]), c = wahl([2, 3, 4]);
    const y = a * x + b, r = c * x + y;
    return zahl(`I: \\(y = ${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}\\), II: \\(${c}x + y = ${r}\\). Setze I in II ein und berechne \\(x\\).`, [{ label: 'x =', soll: x }], { loesung: `\\(${c}x + ${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${r} \\Rightarrow x = ${x}\\)` });
  },
  () => {
    const a = zufall(6, 14), b = zufall(2, 5), s = a + b, d = a - b;
    return zahl(`Zwei Zahlen haben die Summe ${s} und die Differenz ${d}. Wie heißt die größere Zahl?`, [{ label: 'x =', soll: a }], { loesung: `\\(x + y = ${s},\\ x - y = ${d} \\Rightarrow x = ${a}\\)` });
  },
  () => {
    const x = zufall(-3, 5), m1 = nz(-2, 3), m2 = m1 + nz(-3, 3);
    if (m2 === m1) return kurz0();
    const b1 = zufall(-4, 4), b2 = b1 + (m1 - m2) * x;
    return zahl(`Die Geraden \\(y = ${m1}x ${b1 < 0 ? '-' : '+'} ${Math.abs(b1)}\\) und \\(y = ${m2}x ${b2 < 0 ? '-' : '+'} ${Math.abs(b2)}\\) schneiden sich. Wie lautet die \\(x\\)-Koordinate des Schnittpunkts?`, [{ label: 'x =', soll: x }], { loesung: `Gleichsetzen: \\(${m1}x ${b1 < 0 ? '-' : '+'} ${Math.abs(b1)} = ${m2}x ${b2 < 0 ? '-' : '+'} ${Math.abs(b2)}\\), also \\(x = ${x}\\).` });
  },
  () => {
    const h = wahl([2, 3]), s = wahl([1, 2]), n1 = zufall(3, 6), n2 = zufall(2, 5), A = h * n1 + s * n2;
    return auswahl(`${n1} Hefte (je \\(x\\) €) und ${n2} Stifte (je \\(y\\) €) kosten zusammen ${A} €. Welche Gleichung passt?`, [`\\(${n1}x + ${n2}y = ${A}\\)`, `\\(${n2}x + ${n1}y = ${A}\\)`, `\\(x + y = ${A}\\)`, `\\(${n1}x \\cdot ${n2}y = ${A}\\)`], 0, { loesung: `\\(${n1}x + ${n2}y = ${A}\\)` });
  },
  () => {
    const k = wahl([2, 3, 4]), x = zufall(1, 5), y = zufall(1, 5);
    return zahl(`Ein System hat die Lösung \\((${x}\\mid ${y})\\). Wie lautet die Lösung, wenn man beide Gleichungen mit ${k} multipliziert? \\(x + y = {?}\\)`, [{ label: 'x + y =', soll: x + y }], { loesung: 'Äquivalenzumformung: die Lösung bleibt gleich.' });
  },
];
function kurz0() { return kurz[1](); }

export const bausteine = [
  { id: 'lgs:2x2', typ: 'rechnen', afb: 1, min: 6, pt: 3, erzeuge: loese2x2 },
  { id: 'lgs:3x3', typ: 'rechnen', afb: 2, min: 10, pt: 4, erzeuge: loese3x3 },
  { id: 'lgs:loesbarkeit', typ: 'komplex', afb: [2, 2, 3], min: 10, pt: 5, erzeuge: loesbarkeit },
  { id: 'lgs:text-trainer', typ: 'rechnen', afb: 2, min: 8, quelle: { trainer: 'text-lgs', stufe: 'mittel', punkte: { t0: 4 } }, trainer: 'text-lgs' },
  { id: 'lgs:kino', typ: 'text', afb: [1, 2, 2, 2, 2, 3], min: 20, pt: 14, erzeuge: kino },
  { id: 'lgs:muesli', typ: 'text', afb: [1, 2, 2, 2, 3, 3], min: 22, pt: 14, erzeuge: muesli },
];
export const trainer = ['lgs', 'text-lgs'];
export { kurzAufgabe };
