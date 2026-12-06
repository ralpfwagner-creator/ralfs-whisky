// Zehn Entwürfe fürs Whisky-Symbol – gleiche Familie wie Hörbuch-, Ebook- und Rezepte-App:
// dunkelblaues Quadrat mit runden Ecken, flaches Gelb, fettes dunkles R, weiße Akzente.
// Aufruf (im Projektordner):  node docs/icon-entwuerfe/erzeugen.cjs
// Ergebnis: entwurf-1.svg … entwurf-10.svg und vorschau.png (groß + 32 px wie im Infobereich)
const sharp = require('sharp')
const fs = require('node:fs')
const path = require('node:path')

const DIR = __dirname
const BG = '#0f1b33', GELB = '#f5b21a', DUNKEL = '#d8950c', WEISS = '#eef1f6'

const R = (x, y, size, fill = BG) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial, Helvetica, 'Liberation Sans', sans-serif" font-weight="700" font-size="${size}" fill="${fill}">R</text>`
const linie = (d, w = 20, farbe = WEISS) =>
  `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
// gewellte Rauchlinie von unten (x,y) nach oben, h hoch
const welle = (x, y, h = 130, a = 18, w = 18) => {
  const s = h / 4
  return linie(`M${x} ${y} c${-a} ${-s * 0.5} ${-a} ${-s * 1.5} 0 ${-s * 2} s${a} ${-s * 1.5} 0 ${-s * 2}`, w)
}
// Tumbler: Glas (weiße Kontur) mit Whisky ab Höhe „spiegel“
const tumbler = (oben, unten, spiegel) => {
  const l = 146, r = 366, lu = 168, ru = 344
  const x = y => [l + (lu - l) * (y - oben) / (unten - oben), r - (r - ru) * (y - oben) / (unten - oben)]
  const [ls, rs] = x(spiegel)
  const glas = `M${l} ${oben} L${r} ${oben} L${ru + 2} ${unten - 22} Q${ru} ${unten} ${ru - 22} ${unten} L${lu + 22} ${unten} Q${lu} ${unten} ${lu - 2} ${unten - 22} Z`
  const fluessig = `M${ls + 11} ${spiegel} L${rs - 11} ${spiegel} L${ru - 8} ${unten - 22} Q${ru - 10} ${unten - 12} ${ru - 22} ${unten - 12} L${lu + 22} ${unten - 12} Q${lu + 10} ${unten - 12} ${lu + 8} ${unten - 22} Z`
  return `<path d="${fluessig}" fill="${GELB}"/>
  <path d="M${ls + 11} ${spiegel} L${rs - 11} ${spiegel} L${rs - 12} ${spiegel + 14} L${ls + 12} ${spiegel + 14} Z" fill="${DUNKEL}"/>
  <path d="${glas}" fill="none" stroke="${WEISS}" stroke-width="18" stroke-linejoin="round"/>`
}
// Gerstenähre: Halm und Körner, Spiegelung mit richtung = -1
const aehre = (x, richtung) => {
  const koerner = [118, 160, 202, 244].flatMap(y => [-1, 1].map(s =>
    `<ellipse cx="${x + s * 15}" cy="${y}" rx="12" ry="24" transform="rotate(${s * 28} ${x + s * 15} ${y})" fill="${WEISS}"/>`))
  return `${linie(`M${x} 430 Q${x + richtung * 10} 330 ${x} 100`, 10)}
  <ellipse cx="${x}" cy="92" rx="11" ry="22" fill="${WEISS}"/>${koerner.join('')}`
}

const entwuerfe = [
  ['Tumbler mit R', `${tumbler(118, 414, 232)}${R(256, 376, 130)}`],

  ['Flasche mit R-Etikett', `
  <rect x="224" y="84" width="64" height="100" fill="${DUNKEL}"/>
  <rect x="216" y="54" width="80" height="50" rx="12" fill="${WEISS}"/>
  <path d="M224 176 Q148 204 148 276 L148 430 Q148 458 176 458 L336 458 Q364 458 364 430 L364 276 Q364 204 288 176 Z" fill="${DUNKEL}"/>
  <rect x="168" y="256" width="176" height="164" rx="18" fill="${GELB}"/>
  ${R(256, 392, 132)}`],

  ['Fass', `
  <path d="M150 92 Q256 70 362 92 Q404 256 362 420 Q256 442 150 420 Q108 256 150 92Z" fill="${GELB}"/>
  ${linie('M210 84 Q192 256 210 430', 8, DUNKEL)}${linie('M302 84 Q320 256 302 430', 8, DUNKEL)}
  ${linie('M134 146 Q256 124 378 146', 24, DUNKEL)}${linie('M134 366 Q256 388 378 366', 24, DUNKEL)}
  <rect x="186" y="186" width="140" height="142" rx="18" fill="${GELB}"/>
  ${R(256, 310, 150)}`],

  ['Nosing-Glas', `
  <path d="M146 268 L366 268 Q378 314 344 344 Q312 372 256 374 Q200 372 168 344 Q134 314 146 268Z" fill="${GELB}"/>
  <path d="M198 74 L314 74 Q316 156 348 214 Q388 290 346 346 Q320 378 290 386 L290 408 L346 420 Q364 424 364 440 L148 440 Q148 424 166 420 L222 408 L222 386 Q192 378 166 346 Q124 290 164 214 Q196 156 198 74Z"
    fill="none" stroke="${WEISS}" stroke-width="16" stroke-linejoin="round"/>
  <rect x="150" y="430" width="212" height="18" rx="9" fill="${WEISS}"/>
  ${R(256, 362, 96)}`],

  ['Brennblase', `
  ${linie('M256 104 Q256 64 300 64 Q366 64 428 128 L428 196', 22)}
  <rect x="226" y="98" width="60" height="70" rx="10" fill="${DUNKEL}"/>
  <path d="M256 152 Q342 152 378 262 Q402 342 362 402 Q342 428 300 432 L212 432 Q170 428 150 402 Q110 342 134 262 Q170 152 256 152Z" fill="${GELB}"/>
  <rect x="150" y="428" width="212" height="30" rx="10" fill="${DUNKEL}"/>
  ${R(256, 380, 150)}`],

  ['Gerste mit R-Schild', `
  ${aehre(96, -1)}${aehre(416, 1)}
  <rect x="152" y="150" width="208" height="212" rx="28" fill="${GELB}"/>
  ${R(256, 316, 160)}`],

  ['Glas mit Eiswürfeln', `
  ${tumbler(118, 414, 250)}
  <rect x="180" y="176" width="78" height="78" rx="12" transform="rotate(-12 219 215)" fill="${WEISS}" fill-opacity="0.92"/>
  <rect x="262" y="192" width="68" height="68" rx="11" transform="rotate(16 296 226)" fill="${WEISS}" fill-opacity="0.92"/>
  ${R(256, 386, 116)}`],

  ['Glas mit Torfrauch', `
  ${welle(204, 196, 128)}${welle(256, 184, 148)}${welle(308, 196, 128)}
  <g transform="translate(0 92) scale(1 0.78) translate(0 28)">${tumbler(150, 430, 260)}</g>
  ${R(256, 420, 112)}`],

  ['Karaffe', `
  <circle cx="256" cy="86" r="36" fill="${WEISS}"/>
  <rect x="232" y="104" width="48" height="40" rx="8" fill="${WEISS}"/>
  <rect x="222" y="134" width="68" height="56" rx="6" fill="${DUNKEL}"/>
  <path d="M222 182 L290 182 Q394 236 394 334 Q394 452 256 452 Q118 452 118 334 Q118 236 222 182Z" fill="${GELB}"/>
  ${linie('M156 300 Q152 352 178 396', 12, '#fbd36b')}
  ${R(256, 396, 150)}`],

  ['Tropfen', `
  <path d="M256 66 Q302 146 362 232 Q416 314 382 384 Q346 452 256 452 Q166 452 130 384 Q96 314 150 232 Q210 146 256 66Z" fill="${GELB}"/>
  ${linie('M168 300 Q160 350 190 392', 14, '#fbd36b')}
  ${R(256, 404, 170)}`],
]

const rahmen = inhalt => `<rect x="8" y="8" width="496" height="496" rx="88" fill="${BG}"/>${inhalt}`
const svg = inhalt => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">\n  ${rahmen(inhalt)}\n</svg>\n`

entwuerfe.forEach(([, inhalt], i) => fs.writeFileSync(path.join(DIR, `entwurf-${i + 1}.svg`), svg(inhalt)))

// Übersicht wie die Vorschläge der Hörbuch-App: groß, darunter 32 px + Name
const B = 1500, H = 720, G = 232
const kacheln = entwuerfe.map(([name, inhalt], i) => {
  const x = 34 + (i % 5) * 300, y = 54 + Math.floor(i / 5) * 330
  return `<svg x="${x}" y="${y}" width="${G}" height="${G}" viewBox="0 0 512 512">${rahmen(inhalt)}</svg>
  <svg x="${x}" y="${y + G + 34}" width="32" height="32" viewBox="0 0 512 512">${rahmen(inhalt)}</svg>
  <text x="${x + 42}" y="${y + G + 56}" font-family="Segoe UI, Arial, sans-serif" font-size="17" fill="#e6e8eb">${i + 1}. ${name}</text>`
})
const blatt = `<svg xmlns="http://www.w3.org/2000/svg" width="${B}" height="${H}">
  <rect width="${B}" height="${H}" fill="#1f2326"/>
  <text x="30" y="34" font-family="Segoe UI, Arial, sans-serif" font-size="19" fill="#9aa0a6">Vorschläge Whisky-Symbol · klein jeweils in Infobereich-Größe (32 px)</text>
  ${kacheln.join('\n')}
</svg>`
sharp(Buffer.from(blatt)).png().toFile(path.join(DIR, 'vorschau.png'))
  .then(() => console.log(`${entwuerfe.length} Entwürfe + vorschau.png in ${DIR}`))
