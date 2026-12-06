# Dropbox einrichten

**Adresse der App:** https://ralpfwagner-creator.github.io/ralfs-whisky/

Die App speichert Whiskys, Flaschenfotos und dein Ralf Ranking in deiner Dropbox im Ordner
`Dropbox/Apps/Ralf WHISKY App/`. Dafür braucht es einmalig eine eigene „Dropbox-App“,
genau wie bei der Rezepte- und der ToDo-App.

## 1. Dropbox-App anlegen (einmalig, ca. 3 Minuten)

1. https://www.dropbox.com/developers/apps öffnen und anmelden.
2. **„Create app“** klicken.
   - **Choose an API:** „Scoped access“
   - **Choose the type of access:** **„App folder“**
   - **Name your app:** `Ralf WHISKY App` (ist der Name schon vergeben, einen ähnlichen wählen und Claude Bescheid geben)
   - **„Create app“** klicken.
3. Reiter **„Permissions“**: Diese Haken setzen und unten **„Submit“** klicken:
   - `files.metadata.read`
   - `files.content.read`
   - `files.content.write`
4. Reiter **„Settings“**:
   - Unter **„OAuth 2 → Redirect URIs“** eintragen und jeweils **„Add“** klicken:
     `http://localhost:5181/` (zum Entwickeln am PC)
     `https://ralpfwagner-creator.github.io/ralfs-whisky/` (die veröffentlichte App)
   - **„Allow public clients (Implicit Grant & PKCE)“** muss auf **„Allow“** stehen.
   - Den **„App key“** kopieren. Das **„App secret“** wird nicht gebraucht.
5. Den App key in `app/src/config.ts` bei `DROPBOX_APP_KEY` eintragen (oder Claude geben).

## 2. Verbinden

1. App starten (`npm run dev`) und http://localhost:5181 öffnen – oder gleich die veröffentlichte App.
2. Oben rechts auf die Statusanzeige (⚙) → **„Mit Dropbox verbinden“** → anmelden → **„Zulassen“**.
3. Dropbox legt jetzt den Ordner `Apps/Ralf WHISKY App` an.

## 3. Whiskys hochladen

```
npm run nach-dropbox
```

kopiert alle Whiskys und Fotos in den Dropbox-Ordner am PC (`T:\Cloudspace\Dropbox\Apps\Ralf WHISKY App`).
Der Dropbox-Client lädt sie hoch. Neue Importe (`tools/speichern.ts`) werden ab dann automatisch mitkopiert.

## Gut zu wissen

| Thema | Erklärung |
|---|---|
| **Abgleich** | Beim Öffnen der App, beim Zurückwechseln zur App und jede Minute. Das Ralf Ranking geht ca. 1 Sekunde nach dem Tippen nach Dropbox. |
| **Offline** | Einmal angesehene Whiskys und Fotos bleiben im Gerät gespeichert und sind ohne Internet da. |
| **Ralf Ranking** | Liegt in `bewertungen.json` im Dropbox-Ordner. Bewerten zwei Geräte gleichzeitig, bleibt je Whisky die neuere Bewertung. |
| **Bearbeiten** | In der App geänderte Whiskys landen in Dropbox; `npm run nach-dropbox` holt sie am PC zurück nach `data/`. |
| **Datenschutz** | Die veröffentlichte App enthält keine Whiskys. Ohne Dropbox-Anmeldung zeigt sie nichts an. |
