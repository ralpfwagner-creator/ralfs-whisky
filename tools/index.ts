// Fasst alle Whiskys in data/index.json zusammen, damit die App nur eine Datei laden muss.
// Dazu je Whisky eine Bild-Version (Prüfsumme), damit die App geänderte Bilder neu lädt
// und unveränderte aus ihrem Zwischenspeicher nimmt.
// Aufruf: npx tsx tools/index.ts (läuft auch automatisch nach speichern.ts und beim Start der App)
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export function baueIndex() {
  const ziel = path.resolve("data/whiskys");
  const whiskys = fs.readdirSync(ziel, { withFileTypes: true })
    .filter(d => d.isDirectory() && fs.existsSync(path.join(ziel, d.name, "whisky.json")))
    .map(d => JSON.parse(fs.readFileSync(path.join(ziel, d.name, "whisky.json"), "utf8")))
    .sort((a, b) => a.name.localeCompare(b.name, "de"));
  const bilder: Record<string, string> = {};
  for (const r of whiskys) {
    const datei = path.join(ziel, r.id, "bild.jpg");
    if (r.bild && fs.existsSync(datei)) {
      bilder[r.id] = crypto.createHash("sha1").update(fs.readFileSync(datei)).digest("hex").slice(0, 10);
    }
  }
  fs.writeFileSync(path.resolve("data/index.json"), JSON.stringify({ formatVersion: 1, whiskys, bilder }), "utf8");
  return whiskys.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(`${baueIndex()} Whiskys -> data/index.json`);
}
