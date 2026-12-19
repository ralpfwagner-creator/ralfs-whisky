import { useEffect, useState } from "react";
import { useIndex, useBewertungen, nachAnmeldung, quelle } from "./daten.ts";
import { Liste, OHNE_FILTER, type Filter } from "./Liste.tsx";
import { WhiskyAnsicht } from "./WhiskyAnsicht.tsx";
import { Bearbeiten } from "./Bearbeiten.tsx";
import { ImportKnopf } from "./Import.tsx";
import { Einstellungen, SyncAnzeige } from "./Einstellungen.tsx";

// Einfache Navigation über den Hash: #/ = Liste, #/w/<id> = Whisky, #/w/<id>/bearbeiten = Whisky bearbeiten
const route = () => decodeURIComponent(location.hash.replace(/^#\/?/, ""));

export function App() {
  const [anmeldung, setAnmeldung] = useState<{ fertig: boolean; fehler: string | null }>({ fertig: false, fehler: null });
  useEffect(() => { void nachAnmeldung().then(fehler => setAnmeldung({ fertig: true, fehler })); }, []);
  if (!anmeldung.fertig) return <p className="hinweis">Einen Moment …</p>;
  return <Haupt anmeldeFehler={anmeldung.fehler} />;
}

export const Logo = () => <img className="logo" src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" />;

function Haupt({ anmeldeFehler }: { anmeldeFehler: string | null }) {
  const { daten, fehler } = useIndex();
  const bewertungen = useBewertungen();
  const [pfad, setPfad] = useState(route);
  const [filter, setFilter] = useState<Filter>(OHNE_FILTER);
  const [scrollListe, setScrollListe] = useState(0);
  const [einstellungen, setEinstellungen] = useState(!!anmeldeFehler || quelle() === "keine");

  useEffect(() => {
    const f = () => setPfad(route());
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);

  const dialog = einstellungen && <Einstellungen fehler={anmeldeFehler} schliessen={() => setEinstellungen(false)} />;
  const kopfLeiste = <div className="kopf-knoepfe">{quelle() !== "keine" && <ImportKnopf />}<SyncAnzeige oeffnen={() => setEinstellungen(true)} /></div>;

  if (!daten) {
    return (
      <div className="seite">
        <header className="titelzeile"><h1><Logo /><span className="titel-text">Ralfs Whisky<small className="app-version">Version {__APP_VERSION__}</small></span></h1>{kopfLeiste}</header>
        <p className="hinweis">{fehler ? `Whiskys konnten nicht geladen werden: ${fehler}` : quelle() === "keine" ? "Noch nicht mit Dropbox verbunden." : "Lade Whiskys …"}</p>
        {dialog}
      </div>
    );
  }

  const [, id = null, aktion = null] = /^w\/([^/]+)(?:\/(bearbeiten))?$/.exec(pfad) ?? [];
  const whisky = id ? daten.whiskys.find(w => w.id === id) : null;

  return (
    <>
      {whisky && aktion === "bearbeiten"
        ? <Bearbeiten key={whisky.id} whisky={whisky} bildVersion={daten.bilder[whisky.id]} alle={daten.whiskys} />
        : whisky
        ? <WhiskyAnsicht whisky={whisky} bildVersion={daten.bilder[whisky.id]} bewertungen={bewertungen} />
        : <Liste index={daten} filter={filter} setFilter={setFilter} bewertungen={bewertungen}
            scroll={scrollListe} merkeScroll={setScrollListe} kopfLeiste={kopfLeiste} />}
      {dialog}
    </>
  );
}
