// Merkkästen: kurze Erklärung je Methode mit Beispiel

export const MERK = {
  vereinfachen: {
    titel: 'Terme vereinfachen',
    punkte: [
      'Innere Klammern zuerst auflösen, dann die äußeren.',
      'Distributivgesetz: \\(a(b+c) = ab + ac\\). Vor einer Minusklammer drehen sich alle Vorzeichen um.',
      'Binomische Formeln: \\((a+b)^2 = a^2+2ab+b^2\\), \\((a-b)^2 = a^2-2ab+b^2\\), \\((a+b)(a-b) = a^2-b^2\\).',
      'Nur gleichartige Glieder lassen sich zusammenfassen (gleiche Variablen mit gleichen Exponenten).',
    ],
    beispiel: '3(x-2) - (x+4) = 3x - 6 - x - 4 = 2x - 10',
  },
  linear: {
    titel: 'Lineare Gleichungen',
    punkte: [
      'Erst beide Seiten vereinfachen (Klammern auflösen, zusammenfassen).',
      'Brüche entfernen: beide Seiten mit dem Hauptnenner multiplizieren.',
      'Alle Terme mit der Variablen auf eine Seite, alle Zahlen auf die andere.',
      'Zum Schluss durch die Zahl vor der Variablen teilen. Mit der Probe kontrollieren.',
      'Was man auf einer Seite tut, muss man auf der anderen auch tun (Äquivalenzumformung).',
    ],
    beispiel: '3x + 4 = x + 10 \\;\\mid -x \\;\\Rightarrow\\; 2x + 4 = 10 \\;\\mid -4 \\;\\Rightarrow\\; 2x = 6 \\;\\mid :2 \\;\\Rightarrow\\; x = 3',
  },
  pq: {
    titel: 'pq-Formel',
    punkte: [
      'Gleichung auf die Form \\(x^2 + px + q = 0\\) bringen (notfalls durch den Faktor vor \\(x^2\\) teilen).',
      '\\(x_{1,2} = -\\tfrac{p}{2} \\pm \\sqrt{\\left(\\tfrac{p}{2}\\right)^2 - q}\\)',
      'Die Diskriminante \\(D = \\left(\\tfrac{p}{2}\\right)^2 - q\\) entscheidet: \\(D>0\\) zwei, \\(D=0\\) eine, \\(D<0\\) keine Lösung.',
    ],
    beispiel: 'x^2 - 5x + 6 = 0:\\quad x_{1,2} = \\tfrac{5}{2} \\pm \\tfrac{1}{2}',
  },
  abc: {
    titel: 'abc-Formel (Mitternachtsformel)',
    punkte: [
      'Gleichung auf die Form \\(ax^2 + bx + c = 0\\) bringen.',
      '\\(x_{1,2} = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}\\)',
      'Die Diskriminante \\(D = b^2 - 4ac\\) entscheidet über die Anzahl der Lösungen.',
    ],
    beispiel: '2x^2 - 8x + 6 = 0:\\quad x_{1,2} = \\tfrac{8 \\pm 4}{4}',
  },
  qe: {
    titel: 'Quadratische Ergänzung',
    punkte: [
      'Auf die Form \\(x^2 + px = -q\\) bringen.',
      'Auf beiden Seiten \\(\\left(\\tfrac{p}{2}\\right)^2\\) addieren, links entsteht ein Binom.',
      'Wurzel ziehen – dabei beide Vorzeichen beachten.',
    ],
    beispiel: 'x^2 - 6x = -5 \\;\\Rightarrow\\; (x-3)^2 = 4 \\;\\Rightarrow\\; x - 3 = \\pm 2',
  },
  hoeher: {
    titel: 'Gleichungen höheren Grades',
    punkte: [
      'Fehlt die Zahl ohne \\(x\\): \\(x\\) ausklammern und den Satz vom Nullprodukt nutzen.',
      'Nur \\(x^4\\), \\(x^2\\) und Zahl: Substitution \\(z = x^2\\).',
      'Sonst eine ganzzahlige Nullstelle raten (Teiler der Zahl ohne \\(x\\)) und mit Polynomdivision abspalten.',
    ],
    beispiel: 'x^3 - 4x = 0 \\;\\Rightarrow\\; x(x^2-4) = 0',
  },
  faktorisieren: {
    titel: 'Faktorisieren',
    punkte: [
      'Gemeinsame Faktoren ausklammern.',
      'Binomische Formeln rückwärts anwenden.',
      'Nullstellen bestimmen: Zu jeder Nullstelle \\(x_0\\) gehört ein Faktor \\((x - x_0)\\).',
    ],
    beispiel: 'x^3 - 4x = x(x+2)(x-2)',
  },
  division: {
    titel: 'Polynomdivision',
    punkte: [
      'Führenden Term des Dividenden durch den führenden Term des Divisors teilen.',
      'Ergebnis mit dem Divisor multiplizieren und abziehen.',
      'Mit dem Rest wiederholen, bis sein Grad kleiner als der des Divisors ist.',
    ],
    beispiel: '(x^2 - 1) : (x - 1) = x + 1',
  },
  horner: {
    titel: 'Horner-Schema',
    punkte: [
      'Oben die Koeffizienten (fehlende Potenzen als 0) eintragen.',
      'Ersten Koeffizienten herunterholen, mit \\(x_0\\) multiplizieren, zur nächsten Spalte addieren, wiederholen.',
      'Der letzte Wert ist \\(f(x_0)\\). Ist er 0, ist \\(x_0\\) eine Nullstelle.',
    ],
    beispiel: 'f(x) = x^3 - 6x^2 + 11x - 6,\\; x_0 = 2:\\; f(2) = 0',
  },
};
