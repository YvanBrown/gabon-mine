export type MiningMapType = "streets" | "satellite" | "outdoors" | "light" | "dark" | "geojson" | "topographic";

// Styles natifs Mapbox (nécessitent un token valide).
const MAPBOX_STYLES: Record<MiningMapType, string> = {
  streets:     "mapbox://styles/mapbox/streets-v12",
  satellite:   "mapbox://styles/mapbox/satellite-streets-v12",
  outdoors:    "mapbox://styles/mapbox/outdoors-v12",
  light:       "mapbox://styles/mapbox/light-v11",
  dark:        "mapbox://styles/mapbox/dark-v11",
  // aliases rétrocompatibles
  geojson:     "mapbox://styles/mapbox/light-v11",
  topographic: "mapbox://styles/mapbox/outdoors-v12",
};

const resolveMapType = (value: string): MiningMapType =>
  value in MAPBOX_STYLES ? (value as MiningMapType) : "streets";

// Retourne l'URL du style Mapbox correspondant au type demandé.
export const getMapboxRasterStyle = (mapType: string): string =>
  MAPBOX_STYLES[resolveMapType(mapType)];

export const getSubstanceColor = (substance: string) => {
  const normalized = substance.toLowerCase();
  if (normalized.includes("or") || normalized.includes("gold")) return "#FFD700";
  if (normalized.includes("mangan")) return "#8B4513";
  if (normalized.includes("fer") || normalized.includes("iron")) return "#B22222";
  if (normalized.includes("uran")) return "#32CD32";
  if (normalized.includes("diam")) return "#E6E6FA";
  return "#666";
};

export const infrastructureColors: Record<string, string> = {
  road: "#696969",
  railway: "#2F4F4F",
  pipeline: "#4169E1",
  port: "#008080",
};
