import { useEffect, useMemo, useState } from "react";
import type { Whisky } from "../../shared/whisky.ts";
import { AROMEN, REGIONEN, TYPEN } from "../../shared/auswahl.ts";
import { speichereWhisky, type NeuesBild } from "./daten.ts";
import { Bild } from "./Bild.tsx";

// Foto vorbereiten: groß max. 1600 px, klein 480×480 mit ganzer Flasche auf Weiß (wie tools/speichern.ts)
async function bildVorbereiten(datei: File): Promise<NeuesBild> {
  const bmp = await createImageBitmap(datei);
  const jpeg = (c: HTMLCanvasElement, q: number) =>
    new Promise<Blob>((ok, nein) => c.toBlob(b => (b ? ok(b) : nein(new Error("Bild konnte nicht umgewandelt werden"))), "image/jpeg", q));
  const f = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const gross = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * f), height: Math.round(bmp.height * f) });
  gross.getContext("2d")!.drawImage(bmp, 0, 0, gross.width, gross.height);
  const klein = Object.assign(document.createElement("canvas"), { width: 480, height: 480 });
  const k = klein.getContext("2d")!;
  k.fillStyle = "#fff"; k.fillRect(0, 0, 480, 480);
  const s = Math.min(480 / bmp.width, 480 / bmp.height);
  k.drawImage(bmp, (480 - bmp.width * s) / 2, (480 - bmp.height * s) / 2, bmp.width * s, bmp.height * s);
  return { gross: await jpeg(gross, 0.82), klein: await jpeg(klein, 0.78) };
}

type Props = { whisky: Whisky; bildVersion: string | undefined; alle: Whisky[] };
type Text = Partial<Record<keyof Whisky, string>>;

const TEXTFELDER = ["name", "destillerie", "abfueller", "land", "alter", "alkohol", "inhalt", "preis", "preisNotiz",
  "geschmack", "farbe", "nase", "gaumen", "abgang", "fass", "notizen"] as const;

export function Bearbeiten({ whisky: w, bildVersion, alle }: Props) {
  useEffect(() => { scrollTo(0, 0); }, []);
  const [t, setT] = useState<Text>(() => Object.fromEntries(TEXTFELDER.map(k => {
    const v = w[k];
    return [k, v == null ? "" : typeof v === "number" ? v.toLocaleString("de-DE") : String(v)];
  })));
  const [region, setRegion] = useState<string>(w.region ?? "");
  const [typ, setTyp] = useState<string>(w.typ);
  const [aromen, setAromen] = useState<string[]>(w.aromen);
  const [preisStufe, setPreisStufe] = useState(w.preisStufe);
  const [favorit, setFavorit] = useState(w.favorit);
  const [nichtMeins, setNichtMeins] = useState(w.nichtMeins);
  const [bild, setBild] = useState<{ daten: NeuesBild; url: string } | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [speichert, setSpeichert] = useState(false);

  const destillerien = useMemo(() => [...new Set(alle.map(x => x.destillerie).filter(Boolean))].sort() as string[], [alle]);
  const laender = useMemo(() => [...new Set(alle.map(x => x.land))].sort(), [alle]);
  useEffect(() => () => { if (bild) URL.revokeObjectURL(bild.url); }, [bild]);

  const feld = (k: keyof Text, titel: string, opt: { lang?: boolean; liste?: string; zahl?: boolean } = {}) => (
    <label className="feld"><span>{titel}</span>
      {opt.lang
        ? <textarea rows={3} value={t[k]} onChange={e => setT({ ...t, [k]: e.target.value })} />
        : <input value={t[k]} list={opt.liste} inputMode={opt.zahl ? "decimal" : undefined} onChange={e => setT({ ...t, [k]: e.target.value })} />}
    </label>
  );

  async function waehleBild(datei: File | undefined) {
    if (!datei) return;
    setFehler(null);
    try {
      const daten = await bildVorbereiten(datei);
      setBild({ daten, url: URL.createObjectURL(daten.gross) });
    } catch (e) {
      setFehler(`Das Bild ließ sich nicht öffnen (${e instanceof Error ? e.message : e}). JPG oder PNG verwenden.`);
    }
  }

  async function speichern() {
    setFehler(null);
    const text = (k: keyof Text) => t[k]?.trim() || null;
    const zahl = (k: keyof Text, titel: string, ganz = false) => {
      const s = text(k);
      if (!s) return null;
      const n = Number(s.replace(/\s*(€|%|l|jahre?)\s*$/i, "").replace(",", "."));
      if (!(n > 0) || (ganz && !Number.isInteger(n))) throw new Error(`${titel}: bitte eine ${ganz ? "ganze " : ""}Zahl größer 0 eintragen.`);
      return n;
    };
    try {
      if (!text("name")) throw new Error("Der Name fehlt.");
      const neu: Whisky = {
        ...w,
        name: text("name")!, destillerie: text("destillerie"), abfueller: text("abfueller"), land: text("land") ?? "Schottland",
        region: (region || null) as Whisky["region"], typ: typ as Whisky["typ"],
        alter: zahl("alter", "Alter", true), alkohol: zahl("alkohol", "Alkohol"), inhalt: zahl("inhalt", "Flasche"),
        preis: zahl("preis", "Preis"), preisNotiz: text("preisNotiz"), preisStufe,
        favorit, nichtMeins, aromen: aromen as Whisky["aromen"],
        geschmack: text("geschmack"), farbe: text("farbe"), nase: text("nase"), gaumen: text("gaumen"), abgang: text("abgang"),
        fass: text("fass"), notizen: text("notizen"),
      };
      setSpeichert(true);
      await speichereWhisky(neu, bild?.daten ?? null);
      location.hash = `#/w/${w.id}`;
    } catch (e) {
      setFehler(e instanceof Error ? e.message : String(e));
      setSpeichert(false);
    }
  }

  const wahl = (werte: readonly string[], aktiv: (x: string) => boolean, klick: (x: string) => void) => (
    <div className="wahl">{werte.map(x => (
      <button key={x} type="button" className={aktiv(x) ? "chip an" : "chip"} onClick={() => klick(x)}>{x}</button>
    ))}</div>
  );

  return (
    <article className="seite whisky bearbeiten">
      <nav className="bearbeiten-kopf">
        <a href={`#/w/${w.id}`} className="zurueck">‹ Abbrechen</a>
        <button className="knopf" onClick={() => void speichern()} disabled={speichert}>{speichert ? "Speichert …" : "Speichern"}</button>
      </nav>
      {fehler && <p className="fehler">{fehler}</p>}

      <div className="feld bild-feld">
        {bild ? <img className="flaschenbild" src={bild.url} alt="" />
          : bildVersion ? <Bild className="flaschenbild" id={w.id} version={bildVersion} klein={false} alt="" />
          : <div className="flaschenbild ohne-bild">Noch kein Bild</div>}
        <label className="knopf leise datei-knopf">
          {bild || bildVersion ? "Bild austauschen" : "Bild hinzufügen"}
          <input type="file" accept="image/*" onChange={e => void waehleBild(e.target.files?.[0])} />
        </label>
      </div>

      {feld("name", "Name")}
      <div className="feld-reihe">
        {feld("destillerie", "Destillerie", { liste: "destillerien" })}
        {feld("abfueller", "Abfüller / Marke")}
        {feld("land", "Land", { liste: "laender" })}
      </div>
      <datalist id="destillerien">{destillerien.map(d => <option key={d} value={d} />)}</datalist>
      <datalist id="laender">{laender.map(l => <option key={l} value={l} />)}</datalist>

      <div className="feld"><span>Gebiet</span>
        {wahl(REGIONEN, x => region === x, x => setRegion(region === x ? "" : x))}
        <small>Keins gewählt = außerhalb der schottischen Gebiete (Blend, Irland, Japan …).</small></div>
      <div className="feld"><span>Art</span>{wahl(TYPEN, x => typ === x, setTyp)}</div>

      <div className="feld-reihe">
        {feld("alter", "Alter (Jahre)", { zahl: true })}
        {feld("alkohol", "Alkohol (% vol)", { zahl: true })}
        {feld("inhalt", "Flasche (Liter)", { zahl: true })}
        {feld("preis", "Preis (€)", { zahl: true })}
      </div>
      {feld("preisNotiz", "Preis-Notiz")}
      <div className="feld"><span>Preisstufe</span>
        {wahl(["–", "€", "€€", "€€€", "€€€€"], x => ["–", "€", "€€", "€€€", "€€€€"].indexOf(x) === preisStufe, x => setPreisStufe(["–", "€", "€€", "€€€", "€€€€"].indexOf(x)))}</div>

      {feld("geschmack", "Geschmack (kurz)", { lang: true })}
      <div className="feld"><span>Geschmacksprofil</span>
        {wahl(AROMEN, x => aromen.includes(x), x => setAromen(aromen.includes(x) ? aromen.filter(a => a !== x) : [...aromen, x].sort((a, b) => AROMEN.indexOf(a as never) - AROMEN.indexOf(b as never))))}</div>
      {feld("nase", "Nase", { lang: true })}
      {feld("gaumen", "Gaumen", { lang: true })}
      {feld("abgang", "Abgang", { lang: true })}
      <div className="feld-reihe">
        {feld("fass", "Fass")}
        {feld("farbe", "Farbe")}
      </div>
      {feld("notizen", "Notizen", { lang: true })}

      <label className="feld haken"><input type="checkbox" checked={favorit} onChange={e => setFavorit(e.target.checked)} /> ♥ Favorit</label>
      <label className="feld haken"><input type="checkbox" checked={nichtMeins} onChange={e => setNichtMeins(e.target.checked)} /> ✗ Nicht meins</label>
      <p className="leise klein">Das Ralf Ranking (RRR) vergibst du direkt in der Ansicht des Whiskys.</p>

      <div className="knoepfe">
        <button className="knopf" onClick={() => void speichern()} disabled={speichert}>{speichert ? "Speichert …" : "Speichern"}</button>
        <a className="knopf leise" href={`#/w/${w.id}`}>Abbrechen</a>
      </div>
    </article>
  );
}
