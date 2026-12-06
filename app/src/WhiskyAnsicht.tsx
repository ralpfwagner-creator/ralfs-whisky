import { useEffect } from "react";
import type { Whisky } from "../../shared/whisky.ts";
import type { useBewertungen } from "./daten.ts";
import { Bild } from "./Bild.tsx";
import { Bewertung } from "./Bewertung.tsx";
import { Gebiet, PreisStufe, euro } from "./Marken.tsx";

type Props = { whisky: Whisky; bildVersion: string | undefined; bewertungen: ReturnType<typeof useBewertungen> };
const zahl = (n: number) => n.toLocaleString("de-DE");

export function WhiskyAnsicht({ whisky: w, bildVersion, bewertungen }: Props) {
  useEffect(() => { scrollTo(0, 0); }, [w.id]);

  const daten: [string, string | null][] = [
    ["Destillerie", w.destillerie],
    ["Abfüller", w.abfueller],
    ["Gebiet", w.region ? `${w.region} · ${w.land}` : w.land],
    ["Art", w.typ],
    ["Alter", w.alter ? `${w.alter} Jahre` : "ohne Altersangabe"],
    ["Alkohol", w.alkohol ? `${zahl(w.alkohol)} % vol` : null],
    ["Flasche", w.inhalt ? `${zahl(w.inhalt)} l` : null],
    ["Preis", w.preis ? euro(w.preis) : null],
    ["", w.preisNotiz],
    ["Fass", w.fass],
    ["Farbe", w.farbe],
  ];
  const verkostung: [string, string | null][] = [["Nase", w.nase], ["Gaumen", w.gaumen], ["Abgang", w.abgang]];

  return (
    <article className="seite whisky">
      <nav className="rezept-nav">
        <a href="#/" className="zurueck">‹ Alle Whiskys</a>
        <a href={`#/w/${w.id}/bearbeiten`} className="knopf leise">✎ Bearbeiten</a>
      </nav>

      <div className="whisky-kopf">
        <div className="flasche">
          {bildVersion
            ? <Bild key={w.id} className="flaschenbild" id={w.id} version={bildVersion} klein={false} alt={w.name} />
            : <div className="flaschenbild ohne-bild">{w.name.slice(0, 1)}</div>}
        </div>
        <div className="whisky-info">
          <h1>{w.name}</h1>
          <div className="meta">
            <Gebiet w={w} />
            {w.favorit && <span className="marke favorit-marke">♥ Favorit</span>}
            {w.nichtMeins && <span className="marke nicht-meins-marke">✗ Nicht meins</span>}
            <PreisStufe stufe={w.preisStufe} />
          </div>
          <div className="ranking">
            <span className="leise">Ralf Ranking</span>
            <Bewertung wert={bewertungen.lies(w)} gross onChange={x => bewertungen.setze(w.id, x)} />
          </div>
          {w.geschmack && <p className="geschmack">{w.geschmack}</p>}
          {w.aromen.length > 0 && <p className="aromen">{w.aromen.map(a => <span key={a} className="marke">{a}</span>)}</p>}
          <dl className="steckbrief">
            {daten.filter(([, v]) => v).map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </div>
      </div>

      {verkostung.some(([, v]) => v) && (
        <section className="verkostung">
          <h2>Verkostung</h2>
          <div className="verkostung-raster">
            {verkostung.filter(([, v]) => v).map(([k, v]) => <div key={k} className="notiz-karte"><h3>{k}</h3><p>{v}</p></div>)}
          </div>
        </section>
      )}

      {w.notizen && <section><h2>Notizen</h2><p className="notizen">{w.notizen}</p></section>}

      <footer className="quelle">
        {w.quelle.url && <p>Quelle: <a href={w.quelle.url} target="_blank" rel="noreferrer">{new URL(w.quelle.url).hostname}</a></p>}
        {w.quelle.importiertAus && <p className="klein">Importiert aus {w.quelle.importiertAus.split("\n").join(" · ")}</p>}
      </footer>
    </article>
  );
}
