// Prüft Whisky-Entwürfe gegen das Format und legt sie ab:
//   data/whiskys/<id>/whisky.json, bild.jpg (max. 1600 px), bild_klein.jpg (480x480, ganze Flasche auf Weiß)
// Aufruf: npx tsx tools/speichern.ts <entwuerfe.json>
// Die Datei enthält einen Entwurf oder eine Liste. Zusatzfelder je Entwurf:
//   "_seiten":  OneNote-Seiten als „Abschnitt/Nr“, z. B. ["Islay/003", "Islay/004"] (mehrere = zusammengeführt).
//               Füllt quelle.importiertAus, erstellt (älteste Seite) und den Import-Status.
//   "bild":     "Islay/003/bild_1.png" (Seite/Bilddatei) oder voller Pfad; fehlt = bild_1 der ersten Seite, null = kein Bild
//   "bildAusschnitt": {links, oben, breite, hoehe} in Pixeln, um die Flasche aus einem Screenshot zu schneiden
//   "_eingang": Datei(en) aus dem App-Eingang (voller Pfad oder Liste, siehe tools/eingang.ts); kommen danach nach
//               eingang/erledigt. Ohne "bild" wird das erste Foto zum Flaschenbild (PDF: kein Bild).
//   "_ueberspringen": "Grund" → Seiten als übersprungen markieren (keine Whiskys, z. B. Allgemein)
// Fehlende Felder bekommen Standardwerte (null, [], 0, false).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { Whisky } from "../shared/whisky.ts";
import { baueIndex } from "./index.ts";
import { nachDropbox } from "./nach-dropbox.ts";

const IMPORT = path.resolve("import/onenote");
const ZIEL = path.resolve("data/whiskys");
type Seite = { abschnitt: string; titel: string; ordner: string; erstellt: string };
const SEITEN: Seite[] = JSON.parse(fs.readFileSync(path.join(IMPORT, "index.json"), "utf8").replace(/^﻿/, ""));

/** „Islay/003“ → Seite aus import/onenote/index.json */
function seite(kurz: string): Seite {
  const [abschnitt, nr] = kurz.split("/");
  const s = SEITEN.find(x => x.ordner.startsWith(`${abschnitt}\\${nr}_`));
  if (!s) throw new Error(`OneNote-Seite ${kurz} nicht gefunden`);
  return s;
}

function merkeStatus(seiten: string[], wert: string) {
  const statusPfad = path.resolve("data/import-status.json");
  const status = fs.existsSync(statusPfad) ? JSON.parse(fs.readFileSync(statusPfad, "utf8")) : {};
  for (const s of seiten) status[s] = wert;
  fs.writeFileSync(statusPfad, JSON.stringify(status, null, 2), "utf8");
}

async function speichere(roh: any): Promise<boolean> {
  const { _seiten = [], _eingang: eingangRoh, _ueberspringen, bild: bildAngabe, bildAusschnitt, ...r } = roh;
  const eingaenge: string[] = eingangRoh ? [eingangRoh].flat() : [];
  const _eingang = eingaenge[0];
  for (const e of eingaenge) if (!fs.existsSync(e)) throw new Error(`Eingangsdatei nicht gefunden: ${e}`);
  const seiten = (_seiten as string[]).map(seite);
  if (_ueberspringen) { merkeStatus(_seiten, `übersprungen: ${_ueberspringen}`); console.log(`ÜBERSPRUNGEN ${_seiten.join(", ")}`); return true; }

  const jetzt = new Date().toISOString();
  r.formatVersion ??= 1;
  for (const k of ["destillerie", "abfueller", "region", "alter", "alkohol", "inhalt", "preis", "preisNotiz", "geschmack",
    "farbe", "nase", "gaumen", "abgang", "fass", "notizen"]) r[k] ??= null;
  r.land ??= "Schottland"; r.typ ??= "Single Malt"; r.aromen ??= [];
  r.preisStufe ??= 0; r.bewertung ??= 0; r.favorit ??= false; r.nichtMeins ??= false;
  r.quelle = { url: null, importiertAus: null, ...r.quelle };
  if (seiten.length && !r.quelle.importiertAus) r.quelle.importiertAus = seiten.map(s => `OneNote: Whisky / ${s.abschnitt} / ${s.titel.trim()}`).join("\n");
  if (_eingang && !r.quelle.importiertAus) r.quelle.importiertAus = `App-Import: ${eingaenge.map(e => path.basename(e)).join(", ")}`;
  r.erstellt ??= seiten.length ? seiten.map(s => s.erstellt).sort()[0] : jetzt;
  r.geaendert = jetzt;

  // Bild: „Abschnitt/Nr/datei“ oder voller Pfad; ohne Angabe bild_1 der ersten Seite (falls vorhanden)
  let bildDatei: string | null = null;
  if (bildAngabe === undefined && seiten.length) {
    const ordner = path.join(IMPORT, seiten[0].ordner);
    const erstes = fs.readdirSync(ordner).find(f => /^bild_1\./.test(f));
    bildDatei = erstes ? path.join(ordner, erstes) : null;
  } else if (bildAngabe === undefined && _eingang) {
    bildDatei = /\.pdf$/i.test(_eingang) ? null : _eingang;
  } else if (bildAngabe) {
    const m = /^([^/]+\/\d{3})\/(.+)$/.exec(bildAngabe);
    // Dateiname ohne Pfad neben der _eingang-Datei suchen (weitere Fotos desselben Whiskys)
    bildDatei = m ? path.join(IMPORT, seite(m[1]).ordner, m[2])
      : _eingang && !path.isAbsolute(bildAngabe) ? path.join(path.dirname(_eingang), bildAngabe) : bildAngabe;
  }
  r.bild = bildDatei ? "bild.jpg" : null;

  const ergebnis = Whisky.safeParse(r);
  if (!ergebnis.success) {
    console.error(`FEHLER ${r.id ?? "(ohne id)"}:\n` + ergebnis.error.issues.map(i => `  ${i.path.join(".")}: ${i.message}`).join("\n"));
    return false;
  }
  const ordner = path.join(ZIEL, r.id);
  fs.mkdirSync(ordner, { recursive: true });
  if (bildDatei) {
    let img = sharp(bildDatei).rotate();
    if (bildAusschnitt) img = img.extract({ left: bildAusschnitt.links, top: bildAusschnitt.oben, width: bildAusschnitt.breite, height: bildAusschnitt.hoehe });
    const buf = await img.toBuffer();
    await sharp(buf).resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(ordner, "bild.jpg"));
    // Flaschen sind hoch: ganz zeigen (contain) statt abschneiden
    await sharp(buf).resize({ width: 480, height: 480, fit: "contain", background: "#ffffff" })
      .flatten({ background: "#ffffff" }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(ordner, "bild_klein.jpg"));
  } else {
    for (const f of ["bild.jpg", "bild_klein.jpg"]) fs.rmSync(path.join(ordner, f), { force: true });
  }
  fs.writeFileSync(path.join(ordner, "whisky.json"), JSON.stringify(ergebnis.data, null, 2), "utf8");
  merkeStatus(_seiten, r.id);
  for (const e of eingaenge) { // erledigt: aus dem Eingang räumen, damit die App sie nicht mehr als wartend zeigt
    const erledigt = path.join(path.dirname(e), "erledigt");
    fs.mkdirSync(erledigt, { recursive: true });
    fs.renameSync(e, path.join(erledigt, path.basename(e)));
  }
  console.log(`OK ${r.id}${bildDatei ? " (mit Bild)" : ""}`);
  return true;
}

const datei = process.argv[2];
if (!datei) throw new Error("Entwurfsdatei fehlt");
const inhalt = JSON.parse(fs.readFileSync(datei, "utf8").replace(/^﻿/, ""));
let fehler = 0;
for (const e of Array.isArray(inhalt) ? inhalt : [inhalt]) if (!(await speichere(e))) fehler++;
if (fehler) { console.error(`${fehler} Entwürfe mit Fehlern`); process.exit(1); }
console.log(`${baueIndex()} Whiskys im Index`);
console.log(nachDropbox());
