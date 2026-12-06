// Einheitliches Whisky-Format – gilt für App, Import und Speicherung (Dropbox).
// Jeder Whisky liegt als eigener Ordner: whiskys/<id>/whisky.json + bild.jpg + bild_klein.jpg
import { z } from "zod";
import { REGIONEN, TYPEN, AROMEN } from "./auswahl.ts";
export { REGIONEN, TYPEN, AROMEN };

export const Whisky = z.object({
  id: z.string(),                                  // Kleinbuchstaben-Kurzname, z. B. „laphroaig-quarter-cask“
  formatVersion: z.literal(1),
  name: z.string().min(1),                         // „Laphroaig Quarter Cask“
  destillerie: z.string().nullable(),              // Brennerei; null, wenn geheim (Ben Bracken) oder ein Blend
  abfueller: z.string().nullable(),                // unabhängiger Abfüller / Marke, wenn nicht die Brennerei selbst
  region: z.enum(REGIONEN).nullable(),             // schottisches Whisky-Gebiet, sonst null
  land: z.string(),                                // „Schottland“, „Irland“, „Japan“ …
  typ: z.enum(TYPEN),
  alter: z.number().int().positive().nullable(),   // Jahre; null = ohne Altersangabe
  alkohol: z.number().positive().nullable(),       // % vol
  inhalt: z.number().positive().nullable(),        // Liter
  preis: z.number().positive().nullable(),         // € für die Flasche (zuletzt notierter Preis)
  preisNotiz: z.string().nullable(),               // „Black Friday 36 €, sonst 45 €“
  preisStufe: z.number().int().min(0).max(4),      // € … €€€€ aus dem OneNote-Titel, 0 = nicht angegeben
  bewertung: z.number().int().min(0).max(3),       // Ralf Ranking RRR (Sternchen im OneNote-Titel), 0 = keine
  favorit: z.boolean(),                            // **** im OneNote-Titel
  nichtMeins: z.boolean(),                         // --- im OneNote-Titel
  geschmack: z.string().nullable(),                // kurze Beschreibung in eigenen Worten
  farbe: z.string().nullable(),
  nase: z.string().nullable(),
  gaumen: z.string().nullable(),
  abgang: z.string().nullable(),
  fass: z.string().nullable(),                     // Fasstyp / Reifung
  aromen: z.array(z.enum(AROMEN)),                 // Geschmacksprofil fürs Auswahlfeld
  notizen: z.string().nullable(),                  // Geschenke, Kaufort, Anlässe, Hintergrund
  bild: z.string().nullable(),                     // „bild.jpg“ oder null
  quelle: z.object({
    url: z.string().nullable(),
    importiertAus: z.string().nullable(),          // „OneNote: Whisky / Islay / Laphroaig Quarter Cask *** €“
  }),
  erstellt: z.string(),                            // ISO-Datum (Original-Datum aus OneNote)
  geaendert: z.string(),
});
export type Whisky = z.infer<typeof Whisky>;
