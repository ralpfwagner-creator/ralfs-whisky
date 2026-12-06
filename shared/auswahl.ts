// Werte der Auswahlfelder (ohne zod, damit die App sie klein einbinden kann).

/** Schottische Whisky-Gebiete wie in Ralfs Übersicht der Destillerien, mit deren Farben. */
export const REGIONEN = ["Speyside", "Highland", "Islay", "Island", "Lowland", "Campbeltown"] as const;
export type Region = (typeof REGIONEN)[number];
export const REGION_FARBE: Record<Region, string> = {
  Speyside: "#2f3163",
  Highland: "#c4370e",
  Islay: "#9a6a00",
  Island: "#2e6964",
  Lowland: "#5e2f63",
  Campbeltown: "#f26a0c",
};

/** Art des Whiskys. */
export const TYPEN = ["Single Malt", "Blended Malt", "Blend", "Single Grain", "Rye", "Sonstige Spirituose"] as const;

/** Geschmacksprofil, mehrere möglich. Reihenfolge = Reihenfolge in der App. */
export const AROMEN = ["Rauchig", "Torfig", "Maritim", "Sherry", "Weinfass", "Fruchtig", "Süß", "Würzig", "Blumig", "Mild"] as const;
