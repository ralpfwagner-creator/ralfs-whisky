import { useLayoutEffect, useMemo, type CSSProperties, type ReactNode } from "react";
import type { Whisky } from "../../shared/whisky.ts";
import { AROMEN, REGIONEN, REGION_FARBE } from "../../shared/auswahl.ts";
import { normal, suchtext, type Index, type useBewertungen } from "./daten.ts";
import { Bewertung } from "./Bewertung.tsx";
import { Bild } from "./Bild.tsx";
import { Gebiet, PreisStufe } from "./Marken.tsx";
import { Logo } from "./App.tsx";
import { Auswahl } from "./Auswahl.tsx";

export type Filter = {
  suche: string;
  region: string | null;       // Gebiet oder ANDERE (alles außerhalb der schottischen Gebiete)
  destillerie: string | null;
  aroma: string | null;
  bewertung: string | null;    // "1"–"3" = mindestens so viele R, "favorit", "ohne", "nichtMeins"
  preis: number | null;        // genau diese Preisstufe
  sortierung: "name" | "bewertung" | "preis" | "alter" | "neu";
};
export const OHNE_FILTER: Filter = { suche: "", region: null, destillerie: null, aroma: null, bewertung: null, preis: null, sortierung: "name" };
const ANDERE = "Andere";

const gebietVon = (w: Whisky) => w.region ?? ANDERE;
const destillerieVon = (w: Whisky) => w.destillerie ?? w.abfueller ?? "unbekannt";

type Props = {
  index: Index; kopfLeiste: ReactNode; filter: Filter; setFilter: (f: Filter) => void;
  bewertungen: ReturnType<typeof useBewertungen>; scroll: number; merkeScroll: (y: number) => void;
};

export function Liste({ index: { whiskys, bilder }, kopfLeiste, filter, setFilter, bewertungen, scroll, merkeScroll }: Props) {
  useLayoutEffect(() => { scrollTo(0, scroll); }, []);
  const suchIndex = useMemo(() => new Map(whiskys.map(w => [w.id, suchtext(w)])), [whiskys]);
  const R = (w: Whisky) => bewertungen.lies(w);

  const passtBewertung = (w: Whisky, b: string | null) =>
    b === null ? true : b === "favorit" ? w.favorit : b === "nichtMeins" ? w.nichtMeins : b === "ohne" ? R(w) === 0 && !w.nichtMeins : R(w) >= Number(b);
  const woerter = normal(filter.suche).split(/\s+/).filter(Boolean);
  const passtOhne = (w: Whisky, ohne: keyof Filter) =>
    (ohne === "region" || !filter.region || gebietVon(w) === filter.region)
    && (ohne === "destillerie" || !filter.destillerie || destillerieVon(w) === filter.destillerie)
    && (ohne === "aroma" || !filter.aroma || w.aromen.includes(filter.aroma as never))
    && (ohne === "bewertung" || passtBewertung(w, filter.bewertung))
    && (ohne === "preis" || filter.preis === null || w.preisStufe === filter.preis)
    && woerter.every(x => suchIndex.get(w.id)!.includes(x));

  // Anzahl je Auswahl berücksichtigt die übrigen Filter – so sieht man, was noch übrig bleibt
  const zaehle = (feld: keyof Filter, werte: (w: Whisky) => string[]) => {
    const zahl = new Map<string, number>();
    for (const w of whiskys) if (passtOhne(w, feld)) for (const x of werte(w)) zahl.set(x, (zahl.get(x) ?? 0) + 1);
    return zahl;
  };
  const regionZahl = zaehle("region", w => [gebietVon(w)]);
  const destZahl = zaehle("destillerie", w => [destillerieVon(w)]);
  const aromaZahl = zaehle("aroma", w => w.aromen);
  const preisZahl = zaehle("preis", w => [String(w.preisStufe)]);
  const bewBasis = whiskys.filter(w => passtOhne(w, "bewertung"));

  const treffer = whiskys.filter(w => passtOhne(w, "suche" as keyof Filter)).sort((a, b) => {
    const name = a.name.localeCompare(b.name, "de");
    switch (filter.sortierung) {
      case "bewertung": return (+b.favorit - +a.favorit) || R(b) - R(a) || name;
      case "preis": return (b.preis ?? -1) - (a.preis ?? -1) || name;
      case "alter": return (b.alter ?? -1) - (a.alter ?? -1) || name;
      case "neu": return b.erstellt.localeCompare(a.erstellt);
      default: return name;
    }
  });

  const ausgewaehlt = !!(filter.suche || filter.region || filter.destillerie || filter.aroma || filter.bewertung || filter.preis !== null);
  const liste = (zahl: Map<string, number>, ordnung: (a: string, b: string) => number) =>
    [...zahl].sort((a, b) => ordnung(a[0], b[0])).map(([w, n]) => ({ wert: w, text: w, zahl: n }));

  return (
    <div className="seite">
      <header className="kopf">
        <div className="titelzeile"><h1><Logo /><span className="titel-text">Ralfs Whisky<small className="app-version">Version {__APP_VERSION__}</small></span></h1>{kopfLeiste}</div>
        <div className="suchzeile">
          <input className="suche" type="search" placeholder="Suchen: Name, Destillerie, Geschmack, Fass …" value={filter.suche}
            onChange={e => setFilter({ ...filter, suche: e.target.value })} />
          <button className={ausgewaehlt ? "zuruecksetzen" : "zuruecksetzen ruhig"} title="Suche und alle Filter zurücksetzen"
            onClick={() => setFilter({ ...OHNE_FILTER, sortierung: filter.sortierung })}>Alle</button>
        </div>

        <div className="regionen" role="group" aria-label="Whisky-Gebiet">
          {[...REGIONEN, ANDERE].map(r => {
            const n = regionZahl.get(r) ?? 0;
            const an = filter.region === r;
            const farbe = r === ANDERE ? "#6b6258" : REGION_FARBE[r as keyof typeof REGION_FARBE];
            return (
              <button key={r} className={`region${an ? " an" : ""}`} style={{ "--farbe": farbe } as CSSProperties}
                disabled={!n && !an} onClick={() => setFilter({ ...filter, region: an ? null : r })}>
                {r} <small>{n}</small>
              </button>
            );
          })}
        </div>

        <div className="auswahlfelder">
          <Auswahl titel="Destillerie" wert={filter.destillerie} setze={x => setFilter({ ...filter, destillerie: x })}
            optionen={liste(destZahl, (a, b) => a.localeCompare(b, "de"))} />
          <Auswahl titel="Geschmack" wert={filter.aroma} setze={x => setFilter({ ...filter, aroma: x })}
            optionen={liste(aromaZahl, (a, b) => AROMEN.indexOf(a as never) - AROMEN.indexOf(b as never))} />
          <Auswahl titel="Ralf Ranking" wert={filter.bewertung} setze={x => setFilter({ ...filter, bewertung: x })} optionen={[
            { wert: "favorit", text: "♥ Favorit", zahl: bewBasis.filter(w => w.favorit).length },
            ...[3, 2, 1].map(i => ({ wert: String(i), text: "R".repeat(i) + (i < 3 ? "+" : ""), zahl: bewBasis.filter(w => R(w) >= i).length })),
            { wert: "ohne", text: "Ohne Ranking", zahl: bewBasis.filter(w => passtBewertung(w, "ohne")).length },
            { wert: "nichtMeins", text: "✗ Nicht meins", zahl: bewBasis.filter(w => w.nichtMeins).length },
          ]} />
          <Auswahl titel="Preis" wert={filter.preis === null ? null : String(filter.preis)}
            setze={x => setFilter({ ...filter, preis: x === null ? null : Number(x) })} optionen={[
              ...[1, 2, 3, 4].map(i => ({ wert: String(i), text: "€".repeat(i), zahl: preisZahl.get(String(i)) ?? 0 })),
              { wert: "0", text: "ohne Preis", zahl: preisZahl.get("0") ?? 0 },
            ]} />
        </div>
        <div className="leiste">
          <p className="anzahl">{treffer.length} von {whiskys.length} Whiskys</p>
          <select value={filter.sortierung} onChange={e => setFilter({ ...filter, sortierung: e.target.value as Filter["sortierung"] })}>
            <option value="name">A–Z</option>
            <option value="bewertung">Ralf Ranking</option>
            <option value="preis">Preis</option>
            <option value="alter">Alter</option>
            <option value="neu">Neueste</option>
          </select>
        </div>
      </header>
      <ul className="raster">
        {treffer.map(w => (
          <li key={w.id}>
            <a className={`karte${w.nichtMeins ? " nicht-meins" : ""}`} href={`#/w/${w.id}`} onClick={() => merkeScroll(scrollY)}>
              {bilder[w.id] ? <Bild className="vorschau" id={w.id} version={bilder[w.id]} klein alt="" /> : <div className="vorschau ohne-bild">{w.name.slice(0, 1)}</div>}
              <Gebiet w={w} klein />
              <div className="karte-text">
                <strong>{w.name}{w.favorit && <span className="favorit" title="Favorit (**** in OneNote)"> ♥</span>}</strong>
                <span className="karte-unter">{[destillerieVon(w) !== w.name.split(" ")[0] ? destillerieVon(w) : null, w.alter ? `${w.alter} J.` : null].filter(Boolean).join(" · ")}</span>
                <span className="karte-meta">
                  <PreisStufe stufe={w.preisStufe} />
                  {w.nichtMeins ? <span className="nicht-meins-marke">✗ nicht meins</span> : <Bewertung wert={R(w)} />}
                </span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
