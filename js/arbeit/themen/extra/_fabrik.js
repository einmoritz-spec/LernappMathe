// Gemeinsame Fabrik für die Zusatztypen (Wahr/Falsch, Fehler finden, Begründen, Zuordnen)
import { zahl, auswahl, aufgabe, mischen, reihen, wahrfalsch } from '../../gemeinsam.js';
const kommaZ = (x, n = 2) => String(+(+x).toFixed(n)).replace('.', ',');

// wfPool(): Liste {text,wahr,grund?}; 4 Aussagen werden gezogen
export function bauePaket(T, { wfPool, fehlerSpez, begr, zuord }) {
  const wf = () => aufgabe({ text: 'Entscheide jeweils, ob die Aussage wahr oder falsch ist.', teile: [wahrfalsch('Ordne jeder Aussage zu.', mischen(wfPool()).slice(0, 4))] });
  const fehler = () => {
    const s = fehlerSpez(); // {text, zeilen:[tex,..], fz (0-basiert), erkl, frage2, soll, einheit?, label?, loes2, tol?}
    return aufgabe({
      text: s.text, tex: s.zeilen,
      teile: [
        auswahl('In welcher Zeile steckt der Fehler?', s.zeilen.map((_, i) => `In Zeile ${i + 1}`), s.fz, { mischen: false, p: 1, afb: 2, loesung: s.erkl }),
        zahl(s.frage2, [{ label: s.label || '', soll: s.soll, ...(s.nach ? { nach: s.nach } : {}) }], { p: 2, afb: 2, tol: s.tol, loesung: s.loes2 }),
      ],
    });
  };
  const begruenden = () => { const b = begr(); return aufgabe({ text: b.text, teile: [auswahl(b.frage, b.optionen, 0, { p: 2, afb: 3, loesung: b.loesung })] }); };
  const zuordnen = () => { const z = zuord(); const opt = z.optionen.map((t, i) => ({ id: String(i), text: t })); const paare = mischen(z.paare);
    return aufgabe({ text: z.text, teile: [reihen(z.frage || 'Ordne zu.', paare.map((p, i) => ({ label: `${i + 1}. ${p[0]}`, soll: String(p[1]) })), mischen(opt), { afb: z.afb || 2, loesung: paare.map((p, i) => `${i + 1}. ${z.optionen[p[1]]}`).join('<br>') })] }); };
  return [
    { id: `${T}:wahrfalsch`, typ: 'wahrfalsch', afb: 2, pt: 4, erzeuge: wf },
    { id: `${T}:fehler`, typ: 'fehler', afb: [2, 2], pt: 3, erzeuge: fehler },
    { id: `${T}:begruenden`, typ: 'begruenden', afb: 3, pt: 2, erzeuge: begruenden },
    { id: `${T}:zuordnen`, typ: 'zuordnen', afb: zuord().afb || 2, pt: 3, erzeuge: zuordnen },
  ];
}
export { kommaZ };
