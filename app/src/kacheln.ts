// iPhone: 2 bis 5 Kacheln pro Reihe in der Übersicht (.raster), umschaltbar mit zwei Fingern –
// zusammenziehen = mehr Kacheln, auseinander = weniger (wie in der Filme-App).
// Solange die Übersicht zu sehen ist, bleibt der Seiten-Zoom von Safari aus (touch-action in styles.css,
// gesture-Ereignisse hier); Scrollen mit einem Finger und Antippen bleiben unberührt.
// iPad und PC behalten ihr Raster. Die Wahl bleibt auf dem Gerät gespeichert.

const STUFEN = [2, 3, 4, 5];
const STANDARD = 2; // das bisherige iPhone-Raster
const SCHRITT = 1.3; // Faktor im Fingerabstand je Spalte
const SCHLUESSEL = "kachelnProReihe";

const raster = () => document.querySelector<HTMLElement>(".raster");

function gespeichert(): number {
  try {
    const n = Number(localStorage.getItem(SCHLUESSEL));
    return STUFEN.includes(n) ? n : STANDARD;
  } catch {
    return STANDARD;
  }
}

function setze(n: number) {
  document.documentElement.dataset.kacheln = String(n);
  document.documentElement.style.setProperty("--kacheln", String(n));
}

let hinweis: HTMLDivElement | null = null;
let weg: ReturnType<typeof setTimeout> | undefined;
function zeige(text: string) {
  if (!hinweis) {
    hinweis = document.createElement("div");
    hinweis.className = "kachel-hinweis";
    hinweis.setAttribute("role", "status");
    document.body.appendChild(hinweis);
  }
  hinweis.textContent = text;
  hinweis.hidden = false;
  clearTimeout(weg);
  weg = setTimeout(() => { if (hinweis) hinweis.hidden = true; }, 1200);
}

if (/iPhone|iPod/.test(navigator.userAgent)) {
  document.documentElement.classList.add("phone");
  let spalten = gespeichert();
  setze(spalten);

  let geste: { abstand: number; spalten: number } | null = null;
  const abstand = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

  // die Kachel unter den Fingern bleibt an ihrer Stelle
  const wechsle = (n: number, x: number, y: number) => {
    const kacheln = [...(raster()?.children ?? [])] as HTMLElement[];
    const anker = (document.elementFromPoint(x, y) as HTMLElement | null)?.closest(".raster > *") as HTMLElement | null;
    const index = anker ? kacheln.indexOf(anker) : -1;
    const vorher = anker?.getBoundingClientRect().top;
    spalten = n;
    setze(n);
    try { localStorage.setItem(SCHLUESSEL, String(n)); } catch { /* nur für diesen Besuch */ }
    zeige(`${n} Kacheln pro Reihe`);
    if (index >= 0 && vorher !== undefined) scrollBy(0, kacheln[index].getBoundingClientRect().top - vorher);
  };

  addEventListener("touchstart", e => {
    if (e.touches.length !== 2 || !raster()) return;
    geste = { abstand: Math.max(abstand(e.touches), 1), spalten };
  }, { passive: true });
  addEventListener("touchmove", e => {
    if (!geste) return;
    if (e.touches.length !== 2) { geste = null; return; }
    e.preventDefault(); // kein Seiten-Zoom, kein Scrollen, solange zwei Finger ziehen
    const schritte = Math.round(-Math.log(abstand(e.touches) / geste.abstand) / Math.log(SCHRITT));
    const n = Math.min(STUFEN[STUFEN.length - 1], Math.max(STUFEN[0], geste.spalten + schritte));
    if (n !== spalten) wechsle(n, (e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2);
  }, { passive: false });
  const ende = (e: TouchEvent) => { if (geste && e.touches.length < 2) geste = null; };
  addEventListener("touchend", ende, { passive: true });
  addEventListener("touchcancel", ende, { passive: true });
  // Safaris eigener Zoom: abgelehnt, solange die Übersicht zu sehen ist (touch-action allein reicht nicht immer)
  const keinZoom = (e: Event) => { if (raster()) e.preventDefault(); };
  addEventListener("gesturestart", keinZoom, { passive: false });
  addEventListener("gesturechange", keinZoom, { passive: false });
}
