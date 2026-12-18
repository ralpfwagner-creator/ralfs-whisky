# Ralfs WHISKY App – Projektwissen für Claude

Whisky-Sammlung mit Flaschenfotos und „Ralf Ranking“: PWA auf GitHub Pages, Daten in Dropbox `Apps/Ralfs WHISKY`.
Adresse: https://ralpfwagner-creator.github.io/ralfs-whisky/
Anleitungen: `docs/ANLEITUNG-Installation.md`, `docs/ANLEITUNG-Dropbox.md`, `docs/IMPORT.md`. Übersicht: `..\PROJEKTE.md`.

## Technik und Ablauf
- `app/` Oberfläche (Vite, Dev-Port 5181), `shared/whisky.ts` Datenformat, `tools/` Import und Windows-Starter.
- Neue Whiskys: Entwurf als JSON nach den Regeln in `docs/IMPORT.md`, dann `npx tsx tools/speichern.ts <entwurf.json>`
  (prüft, legt Fotos an, baut `data/index.json`, kopiert nach Dropbox). Eingang aus der App: `npx tsx tools/eingang.ts`.
- `npm run nach-dropbox` gleicht `data/` mit dem Dropbox-Ordner `T:\Cloudspace\Dropbox\Apps\Ralfs WHISKY` ab.
- `git push` auf `main` veröffentlicht.

## Regeln
- `data/` und `import/` sind privat und nicht im Git; das Repository ist öffentlich.
- Ranking und Preisstufe nur setzen, wenn Ralf es angibt.

## Stand (18.12.2026)
- Committet und gepusht; `windows/ralfs-whisky.ico` ist ein Bauergebnis (nicht im Git).
