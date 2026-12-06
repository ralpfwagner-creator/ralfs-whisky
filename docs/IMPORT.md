# Whiskys importieren (mit Claude Code)

Quelle ist das OneNote-Notizbuch „Whisky“. Claude liest die Seiten, schreibt Entwürfe im Format
`shared/whisky.ts` und speichert sie mit `tools/speichern.ts` (prüft das Format, legt Flaschenfotos an,
baut `data/index.json` neu und kopiert alles in den Dropbox-App-Ordner, sobald es ihn gibt).

## Ablauf

1. `powershell -File tools\onenote-export.ps1` – exportiert das Notizbuch nach `import/onenote/` (nur lesend)
2. Neue Seiten: in `import/onenote/index.json` alles, was in `data/import-status.json` noch fehlt
3. Entwürfe als JSON-Liste schreiben (Felder siehe Kopf von `tools/speichern.ts`), z. B. `import/entwuerfe-3.json`
4. `npx tsx tools/speichern.ts import/entwuerfe-3.json`

## Eingang aus der App

In der App legt der runde „+“-Knopf oben Fotos, Screenshots oder PDFs in den Eingang
(Dropbox: `Apps/Ralfs WHISKY/eingang`, ohne Dropbox: `import/eingang`).

1. `npx tsx tools/eingang.ts` listet die wartenden Dateien mit vollem Pfad.
2. Datei ansehen (Etikett, Preisschild, Tasting-Notiz) und einen Entwurf nach den Regeln unten schreiben.
   Fehlendes (Region, Destillerie, Alter, Alkohol, Geschmack) aus dem Wissen über den Whisky ergänzen,
   die Region nach der Destillerien-Übersicht.
   - `"_eingang"`: voller Pfad der Datei, bei mehreren Fotos desselben Whiskys eine Liste
   - `"bild"`: fehlt = das erste Foto wird das Flaschenbild (bei PDF kein Bild); ein Dateiname ohne Pfad
     wird neben der Eingangsdatei gesucht; ggf. `bildAusschnitt`
   - Ranking (`bewertung`, `favorit`, `nichtMeins`) und `preisStufe` nur, wenn Ralf es angibt
3. `npx tsx tools/speichern.ts <entwurf.json>` legt den Whisky an, setzt `importiertAus` auf
   „App-Import: …“, verschiebt die Datei(en) nach `eingang/erledigt` und kopiert alles in die Dropbox.

## Regeln

| Thema | Regel |
|---|---|
| **Sternchen im Titel** (`*`–`***`) | Ralf Ranking RRR → `bewertung` 1–3. `****` = `bewertung` 3 und `favorit: true`. |
| **`---` im Titel** | `nichtMeins: true`, keine Bewertung. |
| **Eurozeichen im Titel** (`€`–`€€€€`) | Preisstufe → `preisStufe` 1–4. Ein Betrag im Titel („26€“) ist ein Preis, keine Stufe. |
| **Preis** | Zuletzt notierter Flaschenpreis in € → `preis`. Weitere Preise, Angebote, Kaufort → `preisNotiz`. Andere Währung (£, $) nur in `preisNotiz`. |
| **Gebiet** (`region`) | Nach Ralfs Destillerien-Übersicht, nicht nach dem OneNote-Abschnitt. Dort z. B. Strathisla, Glenfarclas, Dalwhinnie, Ardmore und Macduff = Speyside, Highland Park = Island. Blends und Whiskys außerhalb Schottlands: `region: null`, Land in `land`. |
| **Destillerie** | Brennerei, nicht die Marke (Port Charlotte → Bruichladdich, Ledaig → Tobermory, Ballechin → Edradour, Longrow → Springbank, Kilkerran → Glengyle). Unbekannt (Ben Bracken): `null`, Marke in `abfueller`. |
| **Geschmack** | `geschmack` = ein Satz in eigenen Worten. Nase/Gaumen/Abgang aus der Seite übernehmen, sprachlich glätten, nichts erfinden. |
| **Mehrere Seiten zu einem Whisky** | Zu einem Eintrag zusammenführen (`_seiten` mit allen Seiten). |
| **Geschenke, Anlässe, Kaufort** | In `notizen`. |
| **Bild** | Flaschenfoto. Standard `bild_1` der ersten Seite; sonst `"bild": "Abschnitt/Nr/bild_2.png"`, Screenshots mit `bildAusschnitt` zuschneiden. |
