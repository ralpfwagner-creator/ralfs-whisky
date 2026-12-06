import { useLayoutEffect, useMemo, type CSSProperties, type ReactNode } from "react";
import type { Whisky } from "../../shared/whisky.ts";
import { AROMEN, REGIONEN, REGION_FARBE } from "../../shared/auswahl.ts";
import { normal, suchtext, type Index, type useBewertungen } from "./daten.ts";
import { Bewertung } from "./Bewertung.tsx";
import { Bild } from "./Bild.tsx";
import { Gebiet, PreisStufe } from "./Marken.tsx";
import { Logo } from "./App.tsx";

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

  const ausgewaehlt = filter.region || filter.destillerie || filter.aroma || filter.bewertung || filter.preis !== null;
  const auswahl = (feld: "destillerie" | "aroma", titel: string, optionen: [string, number][]) => (
    <label className={filter[feld] ? "auswahl an" : "auswahl"}>
      <span>{titel}</span>
      <select value={filter[feld] ?? ""} onChange={e => setFilter({ ...filter, [feld]: e.target.value || null })}>
        <option value="">Alle</option>
        {optionen.map(([w, n]) => <option key={w} value={w}>{w} ({n})</option>)}
      </select>
    </label>
  );

  return (
    <div className="seite">
      <header className="kopf">
        <div className="titelzeile"><h1><Logo />Ralfs Whisky</h1>{kopfLeiste}</div>
        <input className="suche" type="search" placeholder="Suchen: Name, Destillerie, Geschmack, Fass …" value={filter.suche}
          onChange={e => setFilter({ ...filter, suche: e.target.value })} />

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
          <button className={ausgewaehlt ? "chip alle" : "chip alle an"} title="Alle Auswahlfelder zurücksetzen"
            onClick={() => setFilter({ ...OHNE_FILTER, suche: filter.suche, sortierung: filter.sortierung })}>Alle</button>
          {auswahl("destillerie", "Destillerie", [...destZahl].sort((a, b) => a[0].localeCompare(b[0], "de")))}
          {auswahl("aroma", "Geschmack", [...aromaZahl].sort((a, b) => AROMEN.indexOf(a[0] as never) - AROMEN.indexOf(b[0] as never)))}
          <label className={filter.bewertung ? "auswahl an" : "auswahl"}>
            <span>Ralf Ranking</span>
            <select value={filter.bewertung ?? ""} onChange={e => setFilter({ ...filter, bewertung: e.target.value || null })}>
              <option value="">Alle</option>
              <option value="favorit">♥ Favorit ({bewBasis.filter(w => w.favorit).length})</option>
              {[3, 2, 1].map(i => (
                <option key={i} value={i}>{"R".repeat(i)}{i < 3 ? " und mehr" : ""} ({bewBasis.filter(w => R(w) >= i).length})</option>
              ))}
              <option value="ohne">Ohne Ranking ({bewBasis.filter(w => passtBewertung(w, "ohne")).length})</option>
              <option value="nichtMeins">✗ Nicht meins ({bewBasis.filter(w => w.nichtMeins).length})</option>
            </select>
          </label>
          <label className={filter.preis !== null ? "auswahl an" : "auswahl"}>
            <span>Preis</span>
            <select value={filter.preis ?? ""} onChange={e => setFilter({ ...filter, preis: e.target.value === "" ? null : Number(e.target.value) })}>
              <option value="">Alle</option>
              {[1, 2, 3, 4].map(i => <option key={i} value={i}>{"€".repeat(i)} ({preisZahl.get(String(i)) ?? 0})</option>)}
              <option value={0}>ohne Angabe ({preisZahl.get("0") ?? 0})</option>
            </select>
          </label>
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
