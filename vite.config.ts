import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { baueIndex } from "./tools/index.ts";
import { Whisky } from "./shared/whisky.ts";

// Beim Entwickeln am PC liefert der Dev-Server die Whiskys direkt aus data/ unter /daten/ aus.
// In die gebaute App (GitHub Pages, öffentlich!) kommen KEINE Whiskys – dort kommen sie aus Dropbox.
const TYPEN: Record<string, string> = { ".json": "application/json; charset=utf-8", ".jpg": "image/jpeg" };
const lokaleDaten = (): Plugin => ({
  name: "lokale-whiskys",
  apply: "serve",
  configureServer(server) {
    baueIndex();
    // Bearbeiten und Import aus der App (nur lokal): PUT schreibt nach data/whiskys bzw. import/eingang
    const eingangOrdner = path.resolve("import/eingang");
    server.middlewares.use("/daten", (req, res, next) => {
      const url = decodeURIComponent((req.url ?? "").split("?")[0]);
      if (req.method === "GET" && url === "/eingang") {
        const dateien = fs.existsSync(eingangOrdner)
          ? fs.readdirSync(eingangOrdner, { withFileTypes: true }).filter(d => d.isFile()).map(d => d.name).sort() : [];
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        return res.end(JSON.stringify(dateien));
      }
      if (req.method !== "PUT") return next();
      const ziel = /^\/whiskys\/([a-z0-9-]+)\/(whisky\.json|bild\.jpg|bild_klein\.jpg)$/.exec(url);
      const eingang = /^\/eingang\/([^/\\]+)$/.exec(url);
      const fehler = (code: number, text: string) => { res.statusCode = code; res.end(text); };
      if (!ziel && !eingang) return fehler(400, "Unbekanntes Ziel");
      const teile: Buffer[] = [];
      req.on("data", (t: Buffer) => teile.push(t));
      req.on("end", () => {
        const inhalt = Buffer.concat(teile);
        if (eingang) {
          fs.mkdirSync(eingangOrdner, { recursive: true });
          fs.writeFileSync(path.join(eingangOrdner, path.basename(eingang[1])), inhalt);
          return res.end("ok");
        }
        if (!ziel) return;
        const ordner = path.resolve("data/whiskys", ziel[1]);
        fs.mkdirSync(ordner, { recursive: true });
        if (ziel[2] === "whisky.json") {
          const geprueft = Whisky.safeParse(JSON.parse(inhalt.toString("utf8")));
          if (!geprueft.success) return fehler(422, geprueft.error.issues.map(i => `${i.path.join(".")}: ${i.message}`).join("; "));
          fs.writeFileSync(path.join(ordner, "whisky.json"), JSON.stringify(geprueft.data, null, 2), "utf8");
          baueIndex();
        } else {
          fs.writeFileSync(path.join(ordner, ziel[2]), inhalt);
        }
        res.end("ok");
      });
    });
    server.middlewares.use("/daten", (req, res, next) => {
      const datei = path.join(path.resolve("data"), decodeURIComponent((req.url ?? "").split("?")[0]));
      if (!datei.startsWith(path.resolve("data")) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) return next();
      res.setHeader("Content-Type", TYPEN[path.extname(datei)] ?? "application/octet-stream");
      res.setHeader("Cache-Control", "no-cache");
      fs.createReadStream(datei).pipe(res);
    });
  },
});

const { version } = JSON.parse(fs.readFileSync(new URL("./package.json", import.meta.url), "utf8")) as { version: string };

export default defineConfig({
  root: "app",
  // Versionsnummer unter dem Namen oben links
  define: { __APP_VERSION__: JSON.stringify(version) },
  // Lokal '/', auf GitHub Pages '/<repo-name>/' (wird beim Veröffentlichen gesetzt)
  base: process.env.BASE_PATH ?? "/",
  publicDir: "public",
  server: { port: 5181, strictPort: true, host: true },
  build: { outDir: "../dist", emptyOutDir: true },
  plugins: [
    react(),
    lokaleDaten(),
    VitePWA({
      registerType: "autoUpdate",
      // eigener Service Worker (app/sw.ts) mit Selbstheilung der Offline-Kopie
      strategies: "injectManifest",
      srcDir: ".",
      filename: "sw.ts",
      includeAssets: ["favicon.svg", "apple-touch-icon.png"],
      manifest: {
        name: "Ralfs Whisky",
        short_name: "Whisky",
        description: "Whisky-Sammlung – synchronisiert über Dropbox",
        lang: "de",
        theme_color: "#7a3e12",
        background_color: "#f7f1e6",
        display: "standalone",
        start_url: ".",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
});
