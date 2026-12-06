// "App key" aus der Dropbox App Console (https://www.dropbox.com/developers/apps).
// Der App key ist nicht geheim – das "App secret" wird NICHT benötigt (PKCE).
// Dropbox-App „Ralfs WHISKY“ (Einrichtung: docs/ANLEITUNG-Dropbox.md)
export const DROPBOX_APP_KEY = 'x0dl6nbzw4abv56';

// Dateien im App-Ordner Dropbox/Apps/<App-Name>/
//   index.json                  alle Whiskys (schreibt tools/nach-dropbox.ts vom PC aus)
//   whiskys/<id>/bild.jpg        Flaschenfoto, bild_klein.jpg = Vorschaubild
//   bewertungen.json            eigene Bewertungen RRR (schreibt die App)
//   whiskys/<id>/whisky.json     einzelner Whisky; in der App bearbeitete holt tools/nach-dropbox.ts zurück nach data/
export const DBX_INDEX = '/index.json';
export const DBX_BEWERTUNGEN = '/bewertungen.json';
export const dbxBild = (id: string, klein: boolean) => `/whiskys/${id}/${klein ? 'bild_klein.jpg' : 'bild.jpg'}`;

// Import aus der App: Fotos/PDFs landen hier und werden am PC mit Claude Code zu Whiskys (danach in eingang/erledigt)
export const DBX_EINGANG = '/eingang';
