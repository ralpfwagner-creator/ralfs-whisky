// Kleine Anzeigen: Preisstufe €–€€€€ und Whisky-Gebiet in den Farben der Destillerien-Übersicht.
import { REGION_FARBE, type Region } from "../../shared/auswahl.ts";
import type { Whisky } from "../../shared/whisky.ts";

export function PreisStufe({ stufe }: { stufe: number }) {
  if (!stufe) return null;
  return (
    <span className="preisstufe" title={`Preisstufe ${"€".repeat(stufe)}`}>
      {[1, 2, 3, 4].map(i => (i <= stufe || i <= 3) && <span key={i} className={i <= stufe ? "an" : ""}>€</span>)}
    </span>
  );
}

/** Gebiet als farbige Marke; ohne schottisches Gebiet das Land. */
export function Gebiet({ w, klein = false }: { w: Whisky; klein?: boolean }) {
  const text = w.region ?? w.land;
  const farbe = w.region ? REGION_FARBE[w.region as Region] : "#6b6258";
  return <span className={`gebiet${klein ? " klein" : ""}`} style={{ background: farbe }}>{text}</span>;
}

export const euro = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €";
