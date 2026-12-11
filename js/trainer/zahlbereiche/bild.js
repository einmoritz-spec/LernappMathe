// Schaubild der Zahlbereiche: ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ als ineinanderliegende Kreise mit Beispielen
const ring = (cx, cy, rx, ry, f, s) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="2"/>`;
const spalte = (x, y, zeichen, name, farbe, bsp) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="26" font-weight="700" fill="${farbe}">${zeichen}</text>`
  + `<text x="${x}" y="${y + 16}" text-anchor="middle" font-size="11.5" font-weight="600" fill="${farbe}">${name}</text>`
  + bsp.map((b, i) => `<text x="${x}" y="${y + 44 + i * 22}" text-anchor="middle" font-size="15.5" fill="#0f172a">${b}</text>`).join('');

export const ZAHLBEREICHE_BILD = `<svg viewBox="0 0 480 300" width="100%" role="img" aria-label="Zahlbereiche als ineinanderliegende Kreise" style="font-family:Inter,system-ui,sans-serif;display:block">
${ring(240, 150, 232, 142, '#eef2ff', '#6366f1')}${ring(196, 158, 178, 122, '#e0f2fe', '#0284c7')}${ring(152, 166, 124, 96, '#dcfce7', '#16a34a')}${ring(104, 174, 66, 60, '#fef3c7', '#d97706')}
${spalte(104, 152, 'ℕ', 'natürliche', '#b45309', ['0 · 3 · 17'])}
${spalte(223, 124, 'ℤ', 'ganze', '#15803d', ['−1', '−5', '−√16'])}
${spalte(325, 114, 'ℚ', 'rationale', '#0369a1', ['½', '−0,75', '0,333…', '−7/3'])}
${spalte(423, 108, 'ℝ', 'reelle', '#4338ca', ['√2', 'π', 'e', '−√5'])}
</svg>`;
