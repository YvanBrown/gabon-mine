<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import mapboxgl, { type GeoJSONSourceSpecification } from "mapbox-gl";
import { useMiningData } from "@/composables/useMiningData";
import type { Deposit, Infrastructure } from "@/types/mining";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN ?? "";

const GABON_CENTER: [number, number] = [11.6, -0.8];
const GABON_ZOOM = 5.5;
const GABON_BOUNDS: mapboxgl.LngLatBoundsLike = [
  [8.5, -3.95],
  [14.55, 2.35],
];

const BASEMAP_OPTIONS = [
  { id: "streets", label: "Streets", url: "mapbox://styles/mapbox/streets-v11" },
  { id: "satellite", label: "Satellite", url: "mapbox://styles/mapbox/satellite-streets-v12" },
  { id: "light", label: "Light", url: "mapbox://styles/mapbox/light-v11" },
  { id: "dark", label: "Dark", url: "mapbox://styles/mapbox/dark-v11" },
  { id: "outdoors", label: "Topo", url: "mapbox://styles/mapbox/outdoors-v12" },
] as const;

type BasemapOption = (typeof BASEMAP_OPTIONS)[number];
type BasemapId = BasemapOption["id"];

const SUBSTANCE_STYLES = {
  or:        { label: "Or",        color: "#C9A84C" },
  fer:       { label: "Fer",       color: "#7D2020" },
  manganese: { label: "Manganèse", color: "#7A4F1E" },
  uranium:   { label: "Uranium",   color: "#2E7D52" },
  diamant:   { label: "Diamant",   color: "#3B82B5" },
  autre:     { label: "Autres",    color: "#4A5568" },
} as const;

type SubstanceKey = keyof typeof SUBSTANCE_STYLES;

const INFRA_COLORS: Record<Infrastructure["type"], string> = {
  road:     "#4A5568",
  railway:  "#2B4F8E",
  pipeline: "#1E6880",
  port:     "#1E6B5E",
};

const INFRA_TYPE_INFO: Record<string, { label: string; icon: string; badge: string }> = {
  port:     { label: "Port maritime",       icon: "P", badge: "#1E6B5E" },
  railway:  { label: "Chemin de fer",       icon: "R", badge: "#2B4F8E" },
  road:     { label: "Route / Axe routier", icon: "V", badge: "#4A5568" },
  pipeline: { label: "Pipeline",            icon: "L", badge: "#1E6880" },
  mine:     { label: "Site minier",         icon: "M", badge: "#8B4513" },
  warehouse:{ label: "Entrepôt logistique", icon: "E", badge: "#5A4F3A" },
  power:    { label: "Centrale énergie",    icon: "C", badge: "#B8860B" },
};

const ROUTE_COLORS: Record<string, string> = {
  road: "#304359",
  railway: "#284a7a",
  pipeline: "#238f9d",
};

const SOURCES = {
  gisements: "gisements-source",
  infrastructures: "infrastructures-source",
  routes: "routes-source",
  rail: "rail-source",
  zones: "zones-source",
  frontiere: "frontiere-source",
  selectedGisement: "selected-gisement-source",
} as const;

const LAYERS = {
  zonesFill: "zones-layer",
  zonesOutline: "zones-outline-layer",
  routesRoad: "routes-layer",
  routesRail: "rail-layer",
  routesRailFlow: "rail-flow-layer",
  infrastructures: "infrastructures-layer",
  gisementsCluster: "gisements-cluster-layer",
  gisementsClusterCount: "gisements-cluster-count-layer",
  gisementsPulse: "gisements-pulse-layer",
  gisementsHalo: "gisements-halo-layer",
  gisementsCore: "gisements-layer",
  gisementsLabel: "gisements-label-layer",
  frontiere: "frontiere-layer",
  frontiereGlow: "frontiere-glow-layer",
  zonesLabel: "zones-label-layer",
  infrastructuresLabel: "infrastructures-label-layer",
  infrastructuresIcon: "infrastructures-icon-layer",
  selectedGisementPulse: "selected-gisement-pulse-layer",
  selectedGisementHalo: "selected-gisement-halo-layer",
  selectedGisementPoint: "selected-gisement-point-layer",
} as const;

type LayerVisibilityKey = "gisements" | "infrastructures" | "routes" | "zones" | "frontiere";
type FeatureId = string | number;
type PopupType = "gisement" | "route" | "rail" | "zone" | "infrastructure" | "frontiere";
type LayerEvent = "click" | "mouseenter" | "mouseleave" | "mousemove";

interface LayerBinding {
  event: LayerEvent;
  layerId: string;
  handler: (e: mapboxgl.MapLayerMouseEvent) => void;
}

const LAYER_GROUPS: Record<LayerVisibilityKey, string[]> = {
  gisements: [
    LAYERS.gisementsCluster,
    LAYERS.gisementsClusterCount,
    LAYERS.gisementsPulse,
    LAYERS.gisementsHalo,
    LAYERS.gisementsCore,
    LAYERS.gisementsLabel,
  ],
  infrastructures: [LAYERS.infrastructures, LAYERS.infrastructuresLabel, LAYERS.infrastructuresIcon],
  routes: [LAYERS.routesRoad, LAYERS.routesRail, LAYERS.routesRailFlow],
  zones: [LAYERS.zonesFill, LAYERS.zonesOutline, LAYERS.zonesLabel],
  frontiere: [LAYERS.frontiere, LAYERS.frontiereGlow],
};

const DEMO_ROUTES: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      id: "transgabonais",
      geometry: {
        type: "LineString",
        coordinates: [
          [9.52, 0.28],
          [10.6, -0.37],
          [11.02, -0.76],
          [11.5, -1.0],
          [13.19, -1.56],
          [13.58, -1.63],
        ],
      },
      properties: { name: "Transgabonais", type: "railway", status: "operational", length_km: 649 },
    },
    {
      type: "Feature",
      id: "rn1",
      geometry: {
        type: "LineString",
        coordinates: [
          [9.45, 0.39],
          [9.78, 0.07],
          [10.2, -0.3],
          [10.23, -0.69],
        ],
      },
      properties: { name: "RN1 Libreville-Lambarene", type: "road", status: "operational", length_km: 95 },
    },
  ],
};

const DEMO_ZONES: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      id: "zone-haut-ogooue",
      geometry: {
        type: "Polygon",
        coordinates: [[
          [13.8, -1.0], [14.2, -1.0], [14.2, -1.8], [13.7, -1.9], [13.5, -1.4], [13.8, -1.0],
        ]],
      },
      properties: { name: "Zone Miniere Haut-Ogooue", status: "active", color: "#3b82f6" },
    },
    {
      type: "Feature",
      id: "zone-ivindo",
      geometry: {
        type: "Polygon",
        coordinates: [[
          [12.6, 1.4], [13.5, 1.25], [13.6, 0.6], [12.8, 0.5], [12.45, 1.0], [12.6, 1.4],
        ]],
      },
      properties: { name: "Zone Miniere Ivindo", status: "exploration", color: "#0ea5e9" },
    },
  ],
};

const GABON_FRONTIERE: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [{
    type: "Feature",
    id: "frontiere-gabon",
    geometry: {
      type: "Polygon",
      coordinates: [[
        [8.7, 2.32], [9.84, 2.3], [11.35, 2.17], [11.75, 2.26], [13.28, 2.17],
        [14.47, 1.96], [14.5, 0.47], [14.02, -0.07], [14.42, -0.44], [14.09, -1.5],
        [13.44, -2.4], [12.73, -2.91], [11.97, -3.45], [11.6, -3.94], [10.86, -3.29],
        [10.33, -2.96], [9.58, -2.64], [9.34, -1.71], [8.77, -1.06], [8.65, -0.07],
        [9.03, 0.88], [8.7, 2.32],
      ]],
    },
    properties: { name: "Frontiere du Gabon", layerType: "frontiere" },
  }],
};

const BASE_URL = (
  import.meta.env.DEV
    ? ((import.meta.env.VITE_API_BASE_URL_DEV as string | undefined) ?? "/backend")
    : ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "/api/backend")
).replace(/\/+$/, "");

const mapContainer = ref<HTMLDivElement | null>(null);
const currentBasemap = ref<BasemapId>("streets");
const sourcesReady = ref(false);
let mapInstance: mapboxgl.Map | null = null;
let hoverPopup: mapboxgl.Popup | null = null;
let activePopup: mapboxgl.Popup | null = null;

const routesGeoJSON = ref<GeoJSON.FeatureCollection>({ type: "FeatureCollection", features: [] });
const railGeoJSON = ref<GeoJSON.FeatureCollection>({ type: "FeatureCollection", features: [] });
const zonesGeoJSON = ref<GeoJSON.FeatureCollection>({ type: "FeatureCollection", features: [] });

const searchQuery = ref("");
const selectedSubstance = ref<SubstanceKey | "all">("all");

const sectionOpen = reactive({ basemap: false, layers: true, search: true, deposits: false, legend: true });
const activeTab = ref<"map" | "analyse">("map");

const layerVisibility = reactive<Record<LayerVisibilityKey, boolean>>({
  gisements: true,
  infrastructures: true,
  routes: true,
  zones: true,
  frontiere: true,
});

const { deposits, infrastructure, loading, error, source, refresh } = useMiningData();

const selectedDepositId = ref<FeatureId | null>(null);
const hoveredDepositId = ref<FeatureId | null>(null);
const selectedZoneId = ref<FeatureId | null>(null);
const hoveredZoneId = ref<FeatureId | null>(null);
const selectedDeposit = ref<Deposit | null>(null);
const statusFilter = ref<"all" | "active" | "exploration" | "closed">("all");

const activeFiltersCount = computed(() =>
  (selectedSubstance.value !== "all" ? 1 : 0) + (statusFilter.value !== "all" ? 1 : 0),
);

const dominantSubstance = computed(() => {
  const counts: Record<SubstanceKey, number> = { or: 0, fer: 0, manganese: 0, uranium: 0, diamant: 0, autre: 0 };
  filteredDeposits.value.forEach((d) => { counts[getSubstanceKey(d.substance)] += 1; });
  let max = 0;
  let dominant: SubstanceKey = "autre";
  (Object.keys(counts) as SubstanceKey[]).forEach((k) => { if (counts[k] > max) { max = counts[k]; dominant = k; } });
  return max > 0 ? SUBSTANCE_STYLES[dominant] : null;
});

const clearAllFilters = (): void => {
  searchQuery.value = "";
  selectedSubstance.value = "all";
  statusFilter.value = "all";
};

const nearbyInfra = computed(() => {
  if (!selectedDeposit.value) return [];
  return infrastructure.value
    .filter((inf) => getDistanceKm(selectedDeposit.value!.coordinates, inf.coordinates) <= 80)
    .sort(
      (a, b) =>
        getDistanceKm(selectedDeposit.value!.coordinates, a.coordinates) -
        getDistanceKm(selectedDeposit.value!.coordinates, b.coordinates),
    )
    .slice(0, 5);
});

const getInfraColor = (type: string): string =>
  (INFRA_COLORS as Record<string, string>)[type] ?? "#2f8898";

let pulseAnimationFrame: number | null = null;
let flowAnimationFrame: number | null = null;
let selectionAnimFrame: number | null = null;
let pulseTick = 0;
let flowTick = 0;
let selectionTick = 0;

const mouseCoords = ref<{ lng: string; lat: string } | null>(null);

const layerBindings: LayerBinding[] = [];

const normalizeText = (value: unknown): string => String(value ?? "").trim();

const getDistanceKm = (
  a: [number, number],
  b: [number, number],
): number => {
  const dLat = (a[0] - b[0]) * 111;
  const dLng = (a[1] - b[1]) * 111 * Math.cos(((a[0] + b[0]) / 2) * Math.PI / 180);
  return Math.sqrt(dLat * dLat + dLng * dLng);
};

const getDepositPermit = (deposit: Deposit): string => {
  const raw = deposit as unknown as Record<string, unknown>;
  return normalizeText(raw.permis ?? raw.permit ?? raw.licence ?? raw.license) || "N/A";
};

const parseReservesMagnitude = (reserves: string): number => {
  const raw = normalizeText(reserves).toLowerCase().replace(",", ".");
  const amountMatch = raw.match(/(\d+(?:\.\d+)?)/);
  if (!amountMatch) return 0;
  const amount = Number(amountMatch[1]);
  if (!Number.isFinite(amount)) return 0;
  if (raw.includes("gt")) return amount * 1_000_000_000;
  if (raw.includes("mt")) return amount * 1_000_000;
  if (raw.includes("kt")) return amount * 1_000;
  if (raw.includes(" t")) return amount;
  return amount;
};

const getSubstanceKey = (substance: string): SubstanceKey => {
  const s = normalizeText(substance).toLowerCase();
  if (s.includes("or") || s.includes("gold")) return "or";
  if (s.includes("fer") || s.includes("iron")) return "fer";
  if (s.includes("mangan")) return "manganese";
  if (s.includes("uran")) return "uranium";
  if (s.includes("diam")) return "diamant";
  return "autre";
};

const getDepositRadius = (reserves: string): number => {
  const magnitude = parseReservesMagnitude(reserves);
  if (magnitude <= 0) return 7;
  const scaled = 6 + Math.log10(magnitude + 1) * 0.95;
  return Math.max(6, Math.min(15, scaled));
};

const getImportanceScore = (deposit: Deposit): number => {
  const magnitude = parseReservesMagnitude(deposit.reserves);
  const base = magnitude > 0 ? Math.log10(magnitude + 1) : 1;
  if (deposit.status === "active") return base + 1.8;
  if (deposit.status === "exploration") return base + 0.8;
  return base;
};

const filteredDeposits = computed(() => {
  let result = deposits.value;
  if (selectedSubstance.value !== "all")
    result = result.filter((d) => getSubstanceKey(d.substance) === selectedSubstance.value);
  if (statusFilter.value !== "all")
    result = result.filter((d) => d.status === statusFilter.value);
  return result;
});

const searchResults = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) return [];
  return filteredDeposits.value
    .filter((d) => d.name.toLowerCase().includes(query))
    .slice(0, 8);
});

const substanceOptions = computed(() => {
  const entries = Object.entries(SUBSTANCE_STYLES).map(([key, style]) => ({
    key: key as SubstanceKey,
    label: style.label,
    color: style.color,
  }));
  return [{ key: "all" as const, label: "Toutes substances", color: "#9ca3af" }, ...entries];
});

const substanceLegend = computed(() => {
  const counts: Record<SubstanceKey, number> = {
    or: 0,
    fer: 0,
    manganese: 0,
    uranium: 0,
    diamant: 0,
    autre: 0,
  };
  filteredDeposits.value.forEach((d) => {
    counts[getSubstanceKey(d.substance)] += 1;
  });
  return Object.entries(counts)
    .map(([key, count]) => ({
      key: key as SubstanceKey,
      count,
      label: SUBSTANCE_STYLES[key as SubstanceKey].label,
      color: SUBSTANCE_STYLES[key as SubstanceKey].color,
    }))
    .filter((item) => item.count > 0);
});

const layerCounts = computed(() => ({
  gisements: filteredDeposits.value.length,
  infrastructures: infrastructure.value.length,
  routes: routesGeoJSON.value.features.length,
  zones: zonesGeoJSON.value.features.length,
  frontiere: GABON_FRONTIERE.features.length,
}));

const STATUS_OPTIONS = [
  { value: "all",         label: "Tous statuts" },
  { value: "active",      label: "Actif" },
  { value: "exploration", label: "Exploration" },
  { value: "closed",      label: "Fermé" },
] as const;

const activeLayersCount = computed(() =>
  (Object.keys(layerVisibility) as LayerVisibilityKey[]).filter((k) => layerVisibility[k]).length,
);

const analysisData = computed(() => {
  const deps = filteredDeposits.value;
  const total = deps.length || 1;
  const substanceCounts = {} as Record<SubstanceKey, number>;
  for (const d of deps) {
    const k = getSubstanceKey(d.substance);
    substanceCounts[k] = (substanceCounts[k] ?? 0) + 1;
  }
  const bySubstance = (Object.keys(SUBSTANCE_STYLES) as SubstanceKey[])
    .filter((k) => (substanceCounts[k] ?? 0) > 0)
    .map((k) => ({
      key: k,
      label: SUBSTANCE_STYLES[k].label,
      color: SUBSTANCE_STYLES[k].color,
      count: substanceCounts[k] ?? 0,
      pct: Math.round(((substanceCounts[k] ?? 0) / total) * 100),
    }))
    .sort((a, b) => b.count - a.count);
  const byStatus = { active: 0, exploration: 0, closed: 0 };
  for (const d of deps) {
    if (d.status in byStatus) byStatus[d.status as keyof typeof byStatus] += 1;
  }
  const topDeposits = [...deps]
    .sort((a, b) => getImportanceScore(b) - getImportanceScore(a))
    .slice(0, 5);

  const depositsNearInfrastructure = deps.filter((d) =>
    infrastructure.value.some((inf) => getDistanceKm(d.coordinates, inf.coordinates) <= 45),
  ).length;
  const proximityRate = deps.length > 0
    ? Math.round((depositsNearInfrastructure / deps.length) * 100)
    : 0;

  const provinceCounts: Record<string, number> = {};
  for (const d of deps) {
    const prov = normalizeText(d.province) || "Non renseignée";
    provinceCounts[prov] = (provinceCounts[prov] ?? 0) + 1;
  }
  const byProvince = Object.entries(provinceCounts)
    .map(([province, count]) => ({ province, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    bySubstance,
    byStatus,
    topDeposits,
    depositsNearInfrastructure,
    proximityRate,
    byProvince,
  };
});

const fetchRawGeoJSON = async (path: string): Promise<GeoJSON.FeatureCollection> => {
  const token =
    (import.meta.env.VITE_API_TOKEN as string | undefined) ||
    window.sessionStorage.getItem("odg_access_token") ||
    null;

  const headers: HeadersInit = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data: unknown = await res.json();

  if (data && typeof data === "object" && !Array.isArray(data)) {
    const rec = data as Record<string, unknown>;
    if (rec.type === "FeatureCollection") return data as GeoJSON.FeatureCollection;
    if (Array.isArray(rec.features)) {
      return { type: "FeatureCollection", features: rec.features as GeoJSON.Feature[] };
    }
  }
  if (Array.isArray(data)) return { type: "FeatureCollection", features: data as GeoJSON.Feature[] };
  return { type: "FeatureCollection", features: [] };
};

const loadGeoJSONWithFallback = async (
  paths: string[],
  fallback: GeoJSON.FeatureCollection,
): Promise<GeoJSON.FeatureCollection> => {
  for (const path of paths) {
    try {
      const geo = await fetchRawGeoJSON(path);
      if (geo.features.length > 0) return geo;
    } catch {
      // silent fallback to next path
    }
  }
  return fallback;
};

// ── Validation géographique ──────────────────────────────────────────────────

/** Vérifie qu'un couple [lng, lat] est dans la plage légale globale. */
const isValidLngLat = (lngLat: [number, number]): boolean =>
  Array.isArray(lngLat) &&
  lngLat.length === 2 &&
  lngLat[0] >= -180 && lngLat[0] <= 180 &&
  lngLat[1] >= -90  && lngLat[1] <= 90;

/** Vérifie que [lng, lat] est vraisemblablement dans la BBox du Gabon. */
const isLikelyInGabon = (lngLat: [number, number]): boolean => {
  const [lng, lat] = lngLat;
  return lng >= 8 && lng <= 15 && lat >= -4 && lat <= 3;
};

// ── GeoJSON builders ─────────────────────────────────────────────────────────

const depositsToGeoJSON = (items: Deposit[]): GeoJSON.FeatureCollection => {
  const features: GeoJSON.Feature[] = [];

  for (const d of items) {
    // Convention interne : d.coordinates = [lat, lng] (backend)
    // Mapbox attend [lng, lat]
    const lngLat: [number, number] = [d.coordinates[1], d.coordinates[0]];

    if (!isValidLngLat(lngLat)) {
      console.error(`[ODG-MAP] Coordonnées invalides — "${d.name}" (id=${d.id}):`, lngLat, '← brut:', d.coordinates);
      continue; // ne pas ajouter sur la carte
    }

    if (!isLikelyInGabon(lngLat)) {
      console.warn(
        `[ODG-MAP] Hors Gabon — "${d.name}" (id=${d.id}): lng=${lngLat[0]}, lat=${lngLat[1]}`,
        '← brut:', d.coordinates,
        '← Conseil: vérifier si l\'API envoie [lng,lat] ou [lat,lng]',
      );
    }

    // Log de diagnostic pour Belinga (temporaire)
    if (d.name.toLowerCase().includes('belinga')) {
      console.log('[ODG-MAP] BELINGA DEPOSIT:', d);
      console.log('[ODG-MAP] BELINGA [lng, lat] Mapbox:', lngLat);
    }

    const substanceKey = getSubstanceKey(d.substance);
    const radius = getDepositRadius(d.reserves);
    const importance = getImportanceScore(d);
    const isImportant = importance >= 7;

    features.push({
      type: "Feature",
      id: d.id,
      geometry: { type: "Point", coordinates: lngLat },
      properties: {
        name: d.name,
        substance: d.substance,
        substanceKey,
        status: d.status,
        reserves: d.reserves,
        company: d.company,
        province: d.province,
        permit: getDepositPermit(d),
        coordinatesText: `${d.coordinates[0].toFixed(4)}, ${d.coordinates[1].toFixed(4)}`,
        description: d.description,
        color: SUBSTANCE_STYLES[substanceKey].color,
        baseRadius: radius,
        importanceScore: Number(importance.toFixed(2)),
        isImportant: isImportant ? 1 : 0,
        layerType: "gisement",
        originalId: String(d.id),
      },
    } as GeoJSON.Feature);
  }

  return { type: "FeatureCollection", features };
};

const infraToGeoJSON = (items: Infrastructure[]): GeoJSON.FeatureCollection => {
  const features: GeoJSON.Feature[] = [];

  for (const i of items) {
    const lngLat: [number, number] = [i.coordinates[1], i.coordinates[0]];
    if (!isValidLngLat(lngLat)) {
      console.error(`[ODG-MAP] Coordonnées infrastructure invalides — "${i.name}" (id=${i.id}):`, lngLat, "← brut:", i.coordinates);
      continue;
    }
    if (!isLikelyInGabon(lngLat)) {
      console.warn(
        `[ODG-MAP] Infrastructure hors Gabon — "${i.name}" (id=${i.id}): lng=${lngLat[0]}, lat=${lngLat[1]}`,
        "← brut:",
        i.coordinates,
      );
    }
    features.push({
      type: "Feature",
      id: i.id,
      geometry: {
        type: "Point",
        coordinates: lngLat,
      },
      properties: {
        name: i.name,
        type: i.type,
        status: i.status,
        description: i.description,
        length_km: i.length_km ?? null,
        color: INFRA_COLORS[i.type] ?? "#5f6d7a",
        layerType: "infrastructure",
      },
    });
  }

  return { type: "FeatureCollection", features };
};

const normalizeRoutesGeoJSON = (geo: GeoJSON.FeatureCollection): GeoJSON.FeatureCollection => ({
  type: "FeatureCollection",
  features: geo.features
    .filter((f) => {
      if (!f?.geometry || f.geometry.type !== "LineString") return false;
      const coords = (f.geometry as GeoJSON.LineString).coordinates;
      return Array.isArray(coords) && coords.length >= 2;
    })
    .map((f) => {
      const props = (f.properties ?? {}) as Record<string, unknown>;
      const type = String(props.type ?? "road").toLowerCase();
      return {
        ...f,
        properties: {
          ...props,
          type,
          color: typeof props.color === "string" ? props.color : (ROUTE_COLORS[type] ?? ROUTE_COLORS.road),
          layerType: type === "railway" ? "rail" : "route",
        },
      };
    }),
});

const normalizeRailGeoJSON = (geo: GeoJSON.FeatureCollection): GeoJSON.FeatureCollection => ({
  type: "FeatureCollection",
  features: normalizeRoutesGeoJSON(geo).features.filter((f) => {
    const props = (f.properties ?? {}) as Record<string, unknown>;
    return String(props.type ?? "").toLowerCase() === "railway";
  }),
});

const normalizeZonesGeoJSON = (geo: GeoJSON.FeatureCollection): GeoJSON.FeatureCollection => ({
  type: "FeatureCollection",
  features: geo.features
    .filter((f) => f.geometry?.type === "Polygon" || f.geometry?.type === "MultiPolygon")
    .map((f, index) => {
      const props = (f.properties ?? {}) as Record<string, unknown>;
      return {
        ...f,
        id: f.id ?? `zone-${index + 1}`,
        properties: {
          ...props,
          name: String(props.name ?? props.title ?? `Zone ${index + 1}`),
          status: String(props.status ?? "active"),
          color: String(props.color ?? "#2f7de1"),
          layerType: "zone",
        },
      };
    }),
});

const isFeatureCollection = (value: unknown): value is GeoJSON.FeatureCollection =>
  Boolean(value) &&
  typeof value === "object" &&
  (value as GeoJSON.FeatureCollection).type === "FeatureCollection" &&
  Array.isArray((value as GeoJSON.FeatureCollection).features);

const logDataDiagnostics = (): void => {
  const gisementsData = depositsToGeoJSON(filteredDeposits.value);
  const infrastructuresData = infraToGeoJSON(infrastructure.value);
  const zonesData = normalizeZonesGeoJSON(zonesGeoJSON.value);
  const routesData = normalizeRoutesGeoJSON(routesGeoJSON.value);
  const railData = normalizeRailGeoJSON(routesGeoJSON.value);

  console.log("gisementsData", gisementsData);
  console.log("infrastructuresData", infrastructuresData);
  console.log("zonesData", zonesData);
  console.log("routesData", routesData);
  console.log("railData", railData);

  console.log("[ODG-MAP] FeatureCollection validity", {
    gisements: isFeatureCollection(gisementsData),
    infrastructures: isFeatureCollection(infrastructuresData),
    zones: isFeatureCollection(zonesData),
    routes: isFeatureCollection(routesData),
    rail: isFeatureCollection(railData),
  });
};

const layerLabel = (key: LayerVisibilityKey): string => {
  if (key === "gisements") return "Gisements";
  if (key === "infrastructures") return "Infrastructures";
  if (key === "routes") return "Routes / Rail";
  if (key === "zones") return "Zones";
  return "Frontiere";
};

const getFirstSymbolLayerId = (map: mapboxgl.Map): string | undefined =>
  map.getStyle().layers?.find((layer) => layer.type === "symbol")?.id;

const addSourceIfMissing = (map: mapboxgl.Map, id: string, options: GeoJSONSourceSpecification): void => {
  if (!map.getSource(id)) map.addSource(id, options);
};

const addLayerIfMissing = (
  map: mapboxgl.Map,
  layer: mapboxgl.AnyLayer,
  beforeId?: string,
): void => {
  if (!map.getLayer(layer.id)) map.addLayer(layer, beforeId);
};

const setFeatureStateSafely = (
  source: string,
  featureId: FeatureId | null,
  state: Record<string, boolean>,
): void => {
  if (!mapInstance || featureId === null) return;
  try {
    mapInstance.setFeatureState({ source, id: featureId }, state);
  } catch {
    // ignore stale feature ids between style/data swaps
  }
};

const clearHoverPopup = (): void => {
  hoverPopup?.remove();
  hoverPopup = null;
};

const clearActivePopup = (): void => {
  activePopup?.remove();
  activePopup = null;
};

const safe = (value: unknown): string => {
  const text = normalizeText(value);
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

const statusBadgeHTML = (statusRaw: unknown): string => {
  const status = normalizeText(statusRaw).toLowerCase();
  const cls =
    status.includes("active") || status.includes("operational")
      ? "popup__badge popup__badge--ok"
      : status.includes("explor") || status.includes("plan") || status.includes("construct")
        ? "popup__badge popup__badge--warn"
        : "popup__badge popup__badge--off";
  return `<span class="${cls}">${safe(statusRaw || "N/A")}</span>`;
};

const buildPopupHTML = (type: PopupType, props: Record<string, unknown>): string => {
  const accentColor = typeof props.color === "string" ? props.color : "#5ba4f0";
  const accentBar = `<div class="popup__accent" style="background:linear-gradient(90deg,${accentColor},${accentColor}66)"></div>`;

  if (type === "gisement") {
    return `
      <div class="popup popup--glass">
        ${accentBar}
        <p class="popup__kicker">Gisement</p>
        <h3 class="popup__title">${safe(props.name)}</h3>
        <p class="popup__row"><span>Substance</span><strong style="color:${accentColor}">${safe(props.substance)}</strong></p>
        <p class="popup__row"><span>Statut</span>${statusBadgeHTML(props.status)}</p>
        <p class="popup__row"><span>Réserves</span><strong>${safe(props.reserves || "N/A")}</strong></p>
        <p class="popup__row"><span>Compagnie</span><strong>${safe(props.company || "N/A")}</strong></p>
        <p class="popup__row"><span>Province</span><strong>${safe(props.province || "N/A")}</strong></p>
        <p class="popup__row"><span>Permis</span><strong>${safe(props.permit || "N/A")}</strong></p>
      </div>
    `;
  }
  if (type === "rail") {
    return `
      <div class="popup popup--glass">
        ${accentBar}
        <p class="popup__kicker">Chemin de fer</p>
        <h3 class="popup__title">${safe(props.name || "Ligne ferroviaire")}</h3>
        <p class="popup__row"><span>Type</span><strong>Rail</strong></p>
        <p class="popup__row"><span>Statut</span>${statusBadgeHTML(props.status)}</p>
        ${props.length_km ? `<p class="popup__row"><span>Longueur</span><strong>${safe(props.length_km)} km</strong></p>` : ""}
      </div>
    `;
  }
  if (type === "route") {
    return `
      <div class="popup popup--glass">
        ${accentBar}
        <p class="popup__kicker">Route / Rail</p>
        <h3 class="popup__title">${safe(props.name || "Tronçon")}</h3>
        <p class="popup__row"><span>Type</span><strong>${safe(props.type || "N/A")}</strong></p>
        <p class="popup__row"><span>Statut</span>${statusBadgeHTML(props.status)}</p>
        ${props.length_km ? `<p class="popup__row"><span>Longueur</span><strong>${safe(props.length_km)} km</strong></p>` : ""}
      </div>
    `;
  }
  if (type === "zone") {
    return `
      <div class="popup popup--glass">
        ${accentBar}
        <p class="popup__kicker">Zone minière</p>
        <h3 class="popup__title">${safe(props.name || "Zone")}</h3>
        <p class="popup__row"><span>Statut</span>${statusBadgeHTML(props.status)}</p>
      </div>
    `;
  }
  if (type === "frontiere") {
    return `
      <div class="popup popup--glass">
        ${accentBar}
        <p class="popup__kicker">Frontière nationale</p>
        <h3 class="popup__title">${safe(props.name || "Frontière du Gabon")}</h3>
        <p class="popup__row"><span>Couche</span><strong>Frontière Gabon</strong></p>
      </div>
    `;
  }
  return `
    <div class="popup popup--glass">
      ${accentBar}
      <p class="popup__kicker">${(INFRA_TYPE_INFO[String(props.type ?? "")] ?? { icon: "◉" }).icon} ${(INFRA_TYPE_INFO[String(props.type ?? "")] ?? { label: safe(props.type ?? "Infrastructure") }).label}</p>
      <h3 class="popup__title">${safe(props.name || "Infrastructure")}</h3>
      <p class="popup__row"><span>Statut</span>${statusBadgeHTML(props.status)}</p>
      ${props.length_km ? `<p class="popup__row"><span>Longueur</span><strong>${safe(props.length_km)} km</strong></p>` : ""}
      ${props.capacity ? `<p class="popup__row"><span>Capacit\u00e9</span><strong>${safe(props.capacity)}</strong></p>` : ""}
      ${props.description ? `<p class="popup__desc">${safe(props.description)}</p>` : ""}
    </div>
  `;
};

const flyToFeature = (coords: [number, number], zoom = 8.6): void => {
  if (!mapInstance) return;
  mapInstance.flyTo({
    center: coords,
    zoom,
    pitch: 42,
    bearing: 10,
    speed: 0.8,
    curve: 1.35,
    essential: true,
  });
};

const addZonesLayers = (map: mapboxgl.Map, beforeId?: string): void => {
  addLayerIfMissing(
    map,
    {
      id: LAYERS.zonesFill,
      type: "fill",
      source: SOURCES.zones,
      layout: { visibility: layerVisibility.zones ? "visible" : "none" },
      paint: {
        "fill-color": ["coalesce", ["get", "color"], "#3b82f6"],
        "fill-opacity": [
          "case",
          ["boolean", ["feature-state", "selected"], false], 0.42,
          ["boolean", ["feature-state", "hover"], false], 0.33,
          0.24,
        ],
      },
    },
    beforeId,
  );

  addLayerIfMissing(
    map,
    {
      id: LAYERS.zonesOutline,
      type: "line",
      source: SOURCES.zones,
      layout: { visibility: layerVisibility.zones ? "visible" : "none" },
      paint: {
        "line-color": ["coalesce", ["get", "color"], "#3b82f6"],
        "line-width": [
          "case",
          ["boolean", ["feature-state", "selected"], false], 3.2,
          ["boolean", ["feature-state", "hover"], false], 2.3,
          1.4,
        ],
        "line-opacity": 0.95,
      },
    },
    beforeId,
  );

  addLayerIfMissing(
    map,
    {
      id: LAYERS.zonesLabel,
      type: "symbol",
      source: SOURCES.zones,
      minzoom: 6,
      layout: {
        visibility: layerVisibility.zones ? "visible" : "none",
        "text-field": ["get", "name"],
        "text-size": [
          "interpolate", ["linear"], ["zoom"],
          6, 9,
          9, 12,
        ],
        "text-font": ["Open Sans SemiBold", "Arial Unicode MS Regular"],
        "text-max-width": 10,
        "text-anchor": "center",
        "text-optional": true,
      },
      paint: {
        "text-color": ["coalesce", ["get", "color"], "#5b8edb"],
        "text-halo-color": "rgba(10,18,32,0.88)",
        "text-halo-width": 2,
        "text-opacity": [
          "interpolate", ["linear"], ["zoom"],
          6, 0,
          7, 0.85,
        ],
      },
    },
    beforeId,
  );
};

const addRoutesLayers = (map: mapboxgl.Map, beforeId?: string): void => {
  addLayerIfMissing(
    map,
    {
      id: LAYERS.routesRoad,
      type: "line",
      source: SOURCES.routes,
      filter: ["!=", ["get", "type"], "railway"],
      layout: {
        visibility: layerVisibility.routes ? "visible" : "none",
        "line-join": "round",
        "line-cap": "round",
      },
      paint: {
        "line-color": ["coalesce", ["get", "color"], "#415369"],
        "line-width": [
          "interpolate", ["linear"], ["zoom"],
          5, ["match", ["get", "type"], "pipeline", 1.4, 1.8],
          8, ["match", ["get", "type"], "pipeline", 2.2, 2.9],
          12, ["match", ["get", "type"], "pipeline", 3.5, 4.5],
        ],
        "line-opacity": [
          "interpolate", ["linear"], ["zoom"],
          4, 0.5,
          7, 0.8,
        ],
      },
    },
    beforeId,
  );

  addLayerIfMissing(
    map,
    {
      id: LAYERS.routesRail,
      type: "line",
      source: SOURCES.rail,
      layout: {
        visibility: layerVisibility.routes ? "visible" : "none",
        "line-join": "round",
        "line-cap": "round",
      },
      paint: {
        "line-color": ["coalesce", ["get", "color"], "#2B4F8E"],
        "line-width": [
          "interpolate", ["linear"], ["zoom"],
          5, 2.2,
          8, 3.8,
          12, 5.5,
        ],
        "line-opacity": 0.85,
        "line-dasharray": [1.4, 1.8],
      },
    },
    beforeId,
  );

  addLayerIfMissing(
    map,
    {
      id: LAYERS.routesRailFlow,
      type: "line",
      source: SOURCES.rail,
      layout: {
        visibility: layerVisibility.routes ? "visible" : "none",
        "line-join": "round",
        "line-cap": "round",
      },
      paint: {
        "line-color": "#bcd7ff",
        "line-width": 1.1,
        "line-opacity": 0.5,
        "line-dasharray": [0.7, 2],
      },
    },
    beforeId,
  );
};

const addGisementsLayers = (map: mapboxgl.Map, beforeId?: string): void => {
  addLayerIfMissing(
    map,
    {
      id: LAYERS.gisementsCluster,
      type: "circle",
      source: SOURCES.gisements,
      filter: ["has", "point_count"],
      layout: { visibility: layerVisibility.gisements ? "visible" : "none" },
      paint: {
        "circle-color": [
          "step",
          ["get", "point_count"],
          "#C9A84C",
          20, "#B8923A",
          60, "#9E7A28",
        ],
        "circle-radius": [
          "step",
          ["get", "point_count"],
          16,
          20, 22,
          60, 30,
        ],
        "circle-opacity": 0.9,
        "circle-stroke-width": 2,
        "circle-stroke-color": "rgba(255,255,255,0.65)",
      },
    },
    beforeId,
  );

  addLayerIfMissing(
    map,
    {
      id: LAYERS.gisementsClusterCount,
      type: "symbol",
      source: SOURCES.gisements,
      filter: ["has", "point_count"],
      layout: {
        visibility: layerVisibility.gisements ? "visible" : "none",
        "text-field": ["get", "point_count_abbreviated"],
        "text-size": 12,
        "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
      },
      paint: {
        "text-color": "#1a1000",
      },
    },
    beforeId,
  );

  addLayerIfMissing(
    map,
    {
      id: LAYERS.gisementsPulse,
      type: "circle",
      source: SOURCES.gisements,
      filter: ["all", ["!", ["has", "point_count"]], ["==", ["get", "isImportant"], 1]],
      layout: { visibility: layerVisibility.gisements ? "visible" : "none" },
      paint: {
        "circle-color": ["get", "color"],
        "circle-radius": ["*", ["get", "baseRadius"], 1.25],
        "circle-opacity": 0.3,
        "circle-blur": 0.8,
      },
    },
    beforeId,
  );

  addLayerIfMissing(
    map,
    {
      id: LAYERS.gisementsHalo,
      type: "circle",
      source: SOURCES.gisements,
      filter: ["!", ["has", "point_count"]],
      layout: { visibility: layerVisibility.gisements ? "visible" : "none" },
      paint: {
        "circle-color": ["get", "color"],
        "circle-radius": [
          "case",
          ["boolean", ["feature-state", "selected"], false], ["+", ["get", "baseRadius"], 8],
          ["boolean", ["feature-state", "hover"], false], ["+", ["get", "baseRadius"], 6],
          ["+", ["get", "baseRadius"], 4],
        ],
        "circle-opacity": [
          "case",
          ["boolean", ["feature-state", "selected"], false], 0.42,
          ["boolean", ["feature-state", "hover"], false], 0.32,
          0.22,
        ],
        "circle-blur": 0.6,
      },
    },
    beforeId,
  );

  addLayerIfMissing(
    map,
    {
      id: LAYERS.gisementsCore,
      type: "circle",
      source: SOURCES.gisements,
      filter: ["!", ["has", "point_count"]],
      layout: { visibility: layerVisibility.gisements ? "visible" : "none" },
      paint: {
        "circle-color": ["get", "color"],
        "circle-radius": [
          "case",
          ["boolean", ["feature-state", "selected"], false], ["+", ["get", "baseRadius"], 3],
          ["boolean", ["feature-state", "hover"], false], ["+", ["get", "baseRadius"], 1.5],
          ["get", "baseRadius"],
        ],
        "circle-stroke-width": [
          "case",
          ["boolean", ["feature-state", "selected"], false], 3,
          ["boolean", ["feature-state", "hover"], false], 2.3,
          1.5,
        ],
        "circle-stroke-color": "#f8fbff",
        "circle-opacity": 0.96,
      },
    },
    beforeId,
  );

  addLayerIfMissing(
    map,
    {
      id: LAYERS.gisementsLabel,
      type: "symbol",
      source: SOURCES.gisements,
      filter: ["!", ["has", "point_count"]],
      minzoom: 8.5,
      layout: {
        visibility: layerVisibility.gisements ? "visible" : "none",
        "text-field": ["get", "name"],
        "text-size": 10.5,
        "text-font": ["Open Sans Semibold", "Arial Unicode MS Regular"],
        "text-offset": [0, 1.5],
        "text-anchor": "top",
        "text-max-width": 8,
        "text-optional": true,
      },
      paint: {
        "text-color": "#E8EDF4",
        "text-halo-color": "rgba(14,23,38,0.9)",
        "text-halo-width": 1.5,
        "text-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          8.5, 0,
          9.5, 1,
        ],
      },
    },
    beforeId,
  );
};

const addInfrastructureLayers = (map: mapboxgl.Map, beforeId?: string): void => {
  addLayerIfMissing(
    map,
    {
      id: LAYERS.infrastructures,
      type: "circle",
      source: SOURCES.infrastructures,
      layout: { visibility: layerVisibility.infrastructures ? "visible" : "none" },
      paint: {
        "circle-radius": [
          "interpolate", ["linear"], ["zoom"],
          5, ["match", ["get", "type"], "port", 5, "railway", 4, 3.5],
          9, ["match", ["get", "type"], "port", 10, "railway", 8, 7],
          14, ["match", ["get", "type"], "port", 14, "railway", 11, 10],
        ],
        "circle-color": ["coalesce", ["get", "color"], "#2f8898"],
        "circle-stroke-width": [
          "interpolate", ["linear"], ["zoom"],
          5, 1,
          9, 2,
        ],
        "circle-stroke-color": "#f7fbff",
        "circle-opacity": 0.92,
      },
    },
    beforeId,
  );

  addLayerIfMissing(
    map,
    {
      id: LAYERS.infrastructuresLabel,
      type: "symbol",
      source: SOURCES.infrastructures,
      minzoom: 7.5,
      layout: {
        visibility: layerVisibility.infrastructures ? "visible" : "none",
        "text-field": ["get", "name"],
        "text-size": 10,
        "text-font": ["Open Sans Regular", "Arial Unicode MS Regular"],
        "text-offset": [0, 1.4],
        "text-anchor": "top",
        "text-max-width": 9,
        "text-optional": true,
        "text-allow-overlap": false,
      },
      paint: {
        "text-color": "#BDD4EB",
        "text-halo-color": "rgba(10,18,32,0.9)",
        "text-halo-width": 1.5,
        "text-opacity": [
          "interpolate", ["linear"], ["zoom"],
          7.5, 0,
          8.5, 1,
        ],
      },
    },
    beforeId,
  );

  // Lettre-type au centre du cercle infra (P=port, R=rail, V=voie, L=ligne...)
  addLayerIfMissing(
    map,
    {
      id: LAYERS.infrastructuresIcon,
      type: "symbol",
      source: SOURCES.infrastructures,
      layout: {
        visibility: layerVisibility.infrastructures ? "visible" : "none",
        "text-field": [
          "match", ["get", "type"],
          "port",      "P",
          "railway",   "R",
          "road",      "V",
          "pipeline",  "L",
          "mine",      "M",
          "warehouse", "E",
          "power",     "C",
          "i",
        ],
        "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
        "text-size": [
          "interpolate", ["linear"], ["zoom"],
          4, 5,
          7, 8,
          10, 11,
          14, 14,
        ],
        "text-allow-overlap": true,
        "text-ignore-placement": true,
      },
      paint: {
        "text-color": "#ffffff",
        "text-opacity": [
          "interpolate", ["linear"], ["zoom"],
          4, 0,
          5, 0.95,
        ],
      },
    },
    beforeId,
  );
};

const addFrontiereLayer = (map: mapboxgl.Map, beforeId?: string): void => {
  addLayerIfMissing(
    map,
    {
      id: LAYERS.frontiereGlow,
      type: "line",
      source: SOURCES.frontiere,
      layout: { visibility: layerVisibility.frontiere ? "visible" : "none" },
      paint: {
        "line-color": "#4a8fd4",
        "line-width": 10,
        "line-opacity": 0.07,
        "line-blur": 6,
      },
    },
    beforeId,
  );

  addLayerIfMissing(
    map,
    {
      id: LAYERS.frontiere,
      type: "line",
      source: SOURCES.frontiere,
      layout: { visibility: layerVisibility.frontiere ? "visible" : "none" },
      paint: {
        "line-color": "#1b5db8",
        "line-width": 1.35,
        "line-dasharray": [4, 3],
        "line-opacity": 0.78,
      },
    },
    beforeId,
  );
};

const removeLayerBindings = (): void => {
  if (!mapInstance) return;
  for (const { event, layerId, handler } of layerBindings) {
    try {
      mapInstance.off(event, layerId, handler);
    } catch {
      // noop
    }
  }
  layerBindings.length = 0;
};

const bindLayerEvent = (
  map: mapboxgl.Map,
  event: LayerEvent,
  layerId: string,
  handler: (e: mapboxgl.MapLayerMouseEvent) => void,
): void => {
  if (!map.getLayer(layerId)) return;
  map.on(event, layerId, handler);
  layerBindings.push({ event, layerId, handler });
};

const updateLayerVisibility = (): void => {
  const map = mapInstance;
  if (!map || !map.isStyleLoaded()) return;
  (Object.keys(LAYER_GROUPS) as LayerVisibilityKey[]).forEach((key) => {
    const vis = layerVisibility[key] ? "visible" : "none";
    for (const layerId of LAYER_GROUPS[key]) {
      if (map.getLayer(layerId)) {
        map.setLayoutProperty(layerId, "visibility", vis);
      }
    }
  });
};

const restoreLayerVisibility = (): void => {
  updateLayerVisibility();
};

const debugMapLayers = (): void => {
  const map = mapInstance;
  if (!map) return;
  const style = map.getStyle();
  console.log("STYLE LOADED:", map.isStyleLoaded());
  console.log("SOURCES:", Object.keys(style?.sources ?? {}));
  console.log("LAYERS:", (style?.layers ?? []).map((l) => l.id));
};

const debugSourceAndLayerPresence = (): void => {
  const map = mapInstance;
  if (!map) return;
  console.log("[ODG-MAP] Source checks", {
    "gisements-source": Boolean(map.getSource("gisements-source")),
    "infrastructures-source": Boolean(map.getSource("infrastructures-source")),
    "zones-source": Boolean(map.getSource("zones-source")),
    "routes-source": Boolean(map.getSource("routes-source")),
    "rail-source": Boolean(map.getSource("rail-source")),
    "frontiere-source": Boolean(map.getSource("frontiere-source")),
  });
  console.log("[ODG-MAP] Layer checks", {
    "gisements-layer": Boolean(map.getLayer("gisements-layer")),
    "gisements-label-layer": Boolean(map.getLayer("gisements-label-layer")),
    "infrastructures-layer": Boolean(map.getLayer("infrastructures-layer")),
    "zones-layer": Boolean(map.getLayer("zones-layer")),
    "routes-layer": Boolean(map.getLayer("routes-layer")),
    "rail-layer": Boolean(map.getLayer("rail-layer")),
    "frontiere-layer": Boolean(map.getLayer("frontiere-layer")),
  });
};

const openPopupAt = (lngLat: mapboxgl.LngLatLike, html: string, maxWidth = "330px"): void => {
  clearActivePopup();
  activePopup = new mapboxgl.Popup({
    offset: 14,
    maxWidth,
    className: "odg-glass-popup",
    closeButton: true,
    closeOnMove: false,
  })
    .setLngLat(lngLat)
    .setHTML(html)
    .addTo(mapInstance!);
};

const startPulseAnimation = (): void => {
  if (pulseAnimationFrame !== null || !mapInstance) return;
  const map = mapInstance;
  const loop = () => {
    if (!map.getLayer(LAYERS.gisementsPulse)) {
      pulseAnimationFrame = null;
      return;
    }
    pulseTick += 0.045;
    const scale = 1.05 + ((Math.sin(pulseTick) + 1) / 2) * 0.34;
    const opacity = 0.08 + ((Math.sin(pulseTick + 0.9) + 1) / 2) * 0.09;
    map.setPaintProperty(LAYERS.gisementsPulse, "circle-radius", ["*", ["get", "baseRadius"], scale]);
    map.setPaintProperty(LAYERS.gisementsPulse, "circle-opacity", opacity);
    pulseAnimationFrame = window.requestAnimationFrame(loop);
  };
  pulseAnimationFrame = window.requestAnimationFrame(loop);
};

const stopPulseAnimation = (): void => {
  if (pulseAnimationFrame !== null) {
    window.cancelAnimationFrame(pulseAnimationFrame);
    pulseAnimationFrame = null;
  }
};

const startRouteFlowAnimation = (): void => {
  if (flowAnimationFrame !== null || !mapInstance) return;
  const map = mapInstance;
  const loop = () => {
    if (!map.getLayer(LAYERS.routesRailFlow)) {
      flowAnimationFrame = null;
      return;
    }
    flowTick += 0.04;
    const segment = 0.7 + ((Math.sin(flowTick) + 1) / 2) * 0.35;
    const gap = 1.8 + ((Math.cos(flowTick) + 1) / 2) * 1.2;
    map.setPaintProperty(LAYERS.routesRailFlow, "line-dasharray", [segment, gap]);
    flowAnimationFrame = window.requestAnimationFrame(loop);
  };
  flowAnimationFrame = window.requestAnimationFrame(loop);
};

const stopRouteFlowAnimation = (): void => {
  if (flowAnimationFrame !== null) {
    window.cancelAnimationFrame(flowAnimationFrame);
    flowAnimationFrame = null;
  }
};

// ── Animation pulse sur gisement sélectionné ─────────────────────────────────

const startSelectionAnimation = (): void => {
  if (selectionAnimFrame !== null || !mapInstance) return;
  const map = mapInstance;
  const loop = () => {
    if (!map.getLayer(LAYERS.selectedGisementPulse)) {
      selectionAnimFrame = null;
      return;
    }
    selectionTick += 0.06;
    const pulse = (Math.sin(selectionTick) + 1) / 2;
    const r = 20 + pulse * 14;
    const o = 0.06 + pulse * 0.16;
    map.setPaintProperty(
      LAYERS.selectedGisementPulse,
      "circle-radius",
      ["+", ["coalesce", ["get", "baseRadius"], 8], r],
    );
    map.setPaintProperty(LAYERS.selectedGisementPulse, "circle-opacity", o);
    selectionAnimFrame = window.requestAnimationFrame(loop);
  };
  selectionAnimFrame = window.requestAnimationFrame(loop);
};

const stopSelectionAnimation = (): void => {
  if (selectionAnimFrame !== null) {
    window.cancelAnimationFrame(selectionAnimFrame);
    selectionAnimFrame = null;
  }
};

const bindMapInteractions = (): void => {
  const map = mapInstance;
  if (!map) return;
  removeLayerBindings();

  const setPointer = (): void => { map.getCanvas().style.cursor = "pointer"; };
  const resetPointer = (): void => { map.getCanvas().style.cursor = ""; };

  bindLayerEvent(map, "mouseenter", LAYERS.gisementsCluster, setPointer);
  bindLayerEvent(map, "mouseleave", LAYERS.gisementsCluster, resetPointer);
  bindLayerEvent(map, "click", LAYERS.gisementsCluster, (e) => {
    if (!e.features?.length) return;
    const clusterFeature = e.features[0];
    const clusterId = clusterFeature.properties?.cluster_id;
    const source = map.getSource(SOURCES.gisements) as mapboxgl.GeoJSONSource | undefined;
    if (!source || clusterId === undefined) return;
    source.getClusterExpansionZoom(clusterId, (err, zoom) => {
      if (err || typeof zoom !== "number") return;
      map.easeTo({ center: e.lngLat, zoom: Math.max(zoom, 7), duration: 700 });
    });
  });

  bindLayerEvent(map, "mouseenter", LAYERS.gisementsCore, setPointer);
  bindLayerEvent(map, "mouseleave", LAYERS.gisementsCore, () => {
    if (hoveredDepositId.value !== null) {
      setFeatureStateSafely(SOURCES.gisements, hoveredDepositId.value, { hover: false });
      hoveredDepositId.value = null;
    }
    clearHoverPopup();
    resetPointer();
  });

  bindLayerEvent(map, "mousemove", LAYERS.gisementsCore, (e) => {
    const feature = e.features?.[0];
    if (!feature || feature.id === undefined) return;
    const featureId = feature.id as FeatureId;
    if (hoveredDepositId.value !== null && hoveredDepositId.value !== featureId) {
      setFeatureStateSafely(SOURCES.gisements, hoveredDepositId.value, { hover: false });
    }
    hoveredDepositId.value = featureId;
    setFeatureStateSafely(SOURCES.gisements, featureId, { hover: true });
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    const quickHtml = `
      <div class="quick-tip">
        <strong>${safe(props.name || "Gisement")}</strong>
        <span>${safe(props.substance || "N/A")}</span>
      </div>
    `;
    if (!hoverPopup) {
      hoverPopup = new mapboxgl.Popup({
        closeButton: false,
        closeOnClick: false,
        offset: 12,
        className: "odg-quick-tip",
      }).setLngLat(e.lngLat).setHTML(quickHtml).addTo(map);
    } else {
      hoverPopup.setLngLat(e.lngLat).setHTML(quickHtml);
    }
  });

  bindLayerEvent(map, "click", LAYERS.gisementsCore, (e) => {
    const feature = e.features?.[0];
    if (!feature) return;
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    const originalId = String(props.originalId ?? "");

    // Retrouver l'objet Deposit par originalId (stocké dans properties, non affecté par generateId)
    const found = originalId
      ? deposits.value.find((d) => String(d.id) === originalId)
      : undefined;

    if (found) {
      // selectGisement gère lui-même tout l'état (selectedDepositId, feature-state, popup, flyTo)
      selectGisement(found);
    } else {
      console.warn('[ODG-MAP] Clic sur feature sans Deposit correspondant — originalId:', originalId, 'props:', props);
    }
  });

  bindLayerEvent(map, "mouseenter", LAYERS.routesRoad, setPointer);
  bindLayerEvent(map, "mouseleave", LAYERS.routesRoad, resetPointer);
  bindLayerEvent(map, "click", LAYERS.routesRoad, (e) => {
    const feature = e.features?.[0];
    if (!feature || feature.properties?.layerType !== "route") return;
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    openPopupAt(e.lngLat, buildPopupHTML("route", props), "300px");
  });

  bindLayerEvent(map, "mouseenter", LAYERS.routesRail, setPointer);
  bindLayerEvent(map, "mouseleave", LAYERS.routesRail, resetPointer);
  bindLayerEvent(map, "click", LAYERS.routesRail, (e) => {
    const feature = e.features?.[0];
    if (!feature || feature.properties?.layerType !== "rail") return;
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    openPopupAt(e.lngLat, buildPopupHTML("rail", props), "300px");
  });

  bindLayerEvent(map, "mouseenter", LAYERS.zonesFill, setPointer);
  bindLayerEvent(map, "mouseleave", LAYERS.zonesFill, () => {
    if (hoveredZoneId.value !== null) {
      setFeatureStateSafely(SOURCES.zones, hoveredZoneId.value, { hover: false });
      hoveredZoneId.value = null;
    }
    resetPointer();
  });
  bindLayerEvent(map, "mousemove", LAYERS.zonesFill, (e) => {
    const feature = e.features?.[0];
    if (!feature || feature.id === undefined) return;
    const featureId = feature.id as FeatureId;
    if (hoveredZoneId.value !== null && hoveredZoneId.value !== featureId) {
      setFeatureStateSafely(SOURCES.zones, hoveredZoneId.value, { hover: false });
    }
    hoveredZoneId.value = featureId;
    setFeatureStateSafely(SOURCES.zones, featureId, { hover: true });
  });
  bindLayerEvent(map, "click", LAYERS.zonesFill, (e) => {
    const feature = e.features?.[0];
    if (!feature || feature.id === undefined) return;
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    const featureId = feature.id as FeatureId;
    if (selectedZoneId.value !== null && selectedZoneId.value !== featureId) {
      setFeatureStateSafely(SOURCES.zones, selectedZoneId.value, { selected: false });
    }
    selectedZoneId.value = featureId;
    setFeatureStateSafely(SOURCES.zones, featureId, { selected: true });
    openPopupAt(e.lngLat, buildPopupHTML("zone", props), "300px");
  });

  bindLayerEvent(map, "mouseenter", LAYERS.infrastructures, setPointer);
  bindLayerEvent(map, "mouseleave", LAYERS.infrastructures, resetPointer);
  bindLayerEvent(map, "click", LAYERS.infrastructures, (e) => {
    const feature = e.features?.[0];
    if (!feature || feature.properties?.layerType !== "infrastructure") return;
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    const coords = (feature.geometry as GeoJSON.Point).coordinates as [number, number];
    openPopupAt(coords, buildPopupHTML("infrastructure", props), "315px");
  });

  bindLayerEvent(map, "mouseenter", LAYERS.frontiere, setPointer);
  bindLayerEvent(map, "mouseleave", LAYERS.frontiere, resetPointer);
  bindLayerEvent(map, "click", LAYERS.frontiere, (e) => {
    const feature = e.features?.[0];
    if (!feature || feature.properties?.layerType !== "frontiere") return;
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    openPopupAt(e.lngLat, buildPopupHTML("frontiere", props), "280px");
  });
};

// ── Selected-gisement highlight ─────────────────────────────────────────────

const addSelectedGisementLayers = (map: mapboxgl.Map): void => {
  const empty: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };
  addSourceIfMissing(map, SOURCES.selectedGisement, { type: "geojson", data: empty });

  // Anneau pulse externe (animé)
  addLayerIfMissing(map, {
    id: LAYERS.selectedGisementPulse,
    type: "circle",
    source: SOURCES.selectedGisement,
    paint: {
      "circle-color": ["coalesce", ["get", "color"], "#C9A84C"],
      "circle-radius": ["+", ["coalesce", ["get", "baseRadius"], 8], 26],
      "circle-opacity": 0.1,
      "circle-blur": 0.7,
    },
  });

  // Halo intermédiaire
  addLayerIfMissing(map, {
    id: LAYERS.selectedGisementHalo,
    type: "circle",
    source: SOURCES.selectedGisement,
    paint: {
      "circle-color": ["coalesce", ["get", "color"], "#C9A84C"],
      "circle-radius": ["+", ["coalesce", ["get", "baseRadius"], 8], 16],
      "circle-opacity": 0.28,
      "circle-blur": 0.55,
    },
  });

  // Point solide au centre
  addLayerIfMissing(map, {
    id: LAYERS.selectedGisementPoint,
    type: "circle",
    source: SOURCES.selectedGisement,
    paint: {
      "circle-color": ["coalesce", ["get", "color"], "#C9A84C"],
      "circle-radius": ["+", ["coalesce", ["get", "baseRadius"], 8], 4],
      "circle-stroke-width": 3.5,
      "circle-stroke-color": "#ffffff",
      "circle-opacity": 1,
    },
  });
};

const reapplySelectedGisementHighlight = (): void => {
  const map = mapInstance;
  if (!map || !selectedDeposit.value) return;
  const dep = selectedDeposit.value;
  const substanceKey = getSubstanceKey(dep.substance);
  const featureForHighlight: GeoJSON.Feature = {
    type: "Feature",
    id: dep.id,
    geometry: { type: "Point", coordinates: [dep.coordinates[1], dep.coordinates[0]] },
    properties: {
      name: dep.name,
      substance: dep.substance,
      substanceKey,
      status: dep.status,
      reserves: dep.reserves,
      company: dep.company,
      province: dep.province,
      permit: getDepositPermit(dep),
      description: dep.description,
      color: SUBSTANCE_STYLES[substanceKey].color,
      baseRadius: getDepositRadius(dep.reserves),
      layerType: "gisement",
      originalId: String(dep.id),
    },
  };
  const selSource = map.getSource(SOURCES.selectedGisement) as mapboxgl.GeoJSONSource | undefined;
  if (selSource) selSource.setData({ type: "FeatureCollection", features: [featureForHighlight] });
};

const selectGisement = (deposit: Deposit): void => {
  const map = mapInstance;
  if (!map || !sourcesReady.value) return;

  // ── 1. Valider les coordonnées ───────────────────────────────────────────
  // Convention interne : deposit.coordinates = [lat, lng]
  // Mapbox attend [lng, lat]
  const lngLat: [number, number] = [deposit.coordinates[1], deposit.coordinates[0]];

  if (!isValidLngLat(lngLat)) {
    console.error(`[ODG-MAP] selectGisement: coordonnées invalides pour "${deposit.name}" (id=${deposit.id}):`, lngLat, '← brut:', deposit.coordinates);
    return;
  }
  if (!isLikelyInGabon(lngLat)) {
    console.warn(`[ODG-MAP] selectGisement: "${deposit.name}" hors Gabon: lng=${lngLat[0]}, lat=${lngLat[1]}`);
  }
  if (deposit.name.toLowerCase().includes('belinga')) {
    console.log('[ODG-MAP] BELINGA selectGisement — deposit:', deposit);
    console.log('[ODG-MAP] BELINGA [lng, lat] Mapbox:', lngLat);
  }

  // ── 2. Effacer l'ancienne sélection (feature-state) ─────────────────────
  if (selectedDepositId.value !== null) {
    setFeatureStateSafely(SOURCES.gisements, selectedDepositId.value, { selected: false });
    selectedDepositId.value = null;
  }

  // ── 3. Mettre à jour l'état Vue ──────────────────────────────────────────
  selectedDeposit.value = deposit;
  openFeatureDetailsPanel(deposit);

  // ── 4. Tenter de trouver le Mapbox feature ID via querySourceFeatures ────
  // (permet d'activer le feature-state "selected" sur la couche principale)
  try {
    const rendered = map.querySourceFeatures(SOURCES.gisements);
    const match = rendered.find((f) => String(f.properties?.originalId) === String(deposit.id));
    if (match && match.id !== undefined) {
      selectedDepositId.value = match.id as FeatureId;
      setFeatureStateSafely(SOURCES.gisements, match.id as FeatureId, { selected: true });
    }
  } catch {
    // querySourceFeatures peut échouer si la source n'est pas encore rendue
  }

  // ── 5. Construire la feature de mise en évidence ─────────────────────────
  const substanceKey = getSubstanceKey(deposit.substance);
  const highlightFeature: GeoJSON.Feature = {
    type: "Feature",
    id: deposit.id,
    geometry: { type: "Point", coordinates: lngLat },
    properties: {
      name: deposit.name,
      substance: deposit.substance,
      substanceKey,
      status: deposit.status,
      reserves: deposit.reserves,
      company: deposit.company,
      province: deposit.province,
      permit: getDepositPermit(deposit),
      description: deposit.description,
      color: SUBSTANCE_STYLES[substanceKey].color,
      baseRadius: getDepositRadius(deposit.reserves),
      layerType: "gisement",
      originalId: String(deposit.id),
    },
  };

  // ── 6. Mettre à jour la source de surbrillance ───────────────────────────
  const selSource = map.getSource(SOURCES.selectedGisement) as mapboxgl.GeoJSONSource | undefined;
  if (selSource) selSource.setData({ type: "FeatureCollection", features: [highlightFeature] });

  stopSelectionAnimation();
  startSelectionAnimation();

  // ── 7. Zoom sur la vraie position ────────────────────────────────────────
  map.flyTo({ center: lngLat, zoom: 10.5, pitch: 42, bearing: 10, speed: 0.82, curve: 1.35, essential: true });

  // ── 8. Popup avec les données du bon gisement ────────────────────────────
  openPopupAt(
    lngLat,
    buildPopupHTML("gisement", highlightFeature.properties as Record<string, unknown>),
    "340px",
  );
};

// ────────────────────────────────────────────────────────────────────────────

const addCustomSourcesAndLayers = (): void => {
  const map = mapInstance;
  if (!map) return;

  const empty: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };

  addSourceIfMissing(map, SOURCES.zones, { type: "geojson", data: empty, generateId: true });
  addSourceIfMissing(map, SOURCES.routes, { type: "geojson", data: empty, lineMetrics: true });
  addSourceIfMissing(map, SOURCES.rail, { type: "geojson", data: empty, lineMetrics: true });
  addSourceIfMissing(map, SOURCES.frontiere, { type: "geojson", data: GABON_FRONTIERE, generateId: true });
  addSourceIfMissing(map, SOURCES.infrastructures, { type: "geojson", data: empty, generateId: true });
  addSourceIfMissing(map, SOURCES.gisements, {
    type: "geojson",
    data: empty,
    cluster: true,
    clusterMaxZoom: 10,
    clusterRadius: 52,
    generateId: true,
  });

  const beforeId = getFirstSymbolLayerId(map);
  addZonesLayers(map, beforeId);
  addFrontiereLayer(map, beforeId);
  addRoutesLayers(map, beforeId);
  addInfrastructureLayers(map, beforeId);
  addGisementsLayers(map, beforeId);
  addSelectedGisementLayers(map);

  restoreLayerVisibility();
  bindMapInteractions();
  startPulseAnimation();
  startRouteFlowAnimation();
  sourcesReady.value = true;
  map.resize();
  debugSourceAndLayerPresence();
  debugMapLayers();
};

const updateSourceData = (): void => {
  const map = mapInstance;
  if (!map || !sourcesReady.value) return;
  const depositSource = map.getSource(SOURCES.gisements) as mapboxgl.GeoJSONSource | undefined;
  const infraSource = map.getSource(SOURCES.infrastructures) as mapboxgl.GeoJSONSource | undefined;
  const routesSource = map.getSource(SOURCES.routes) as mapboxgl.GeoJSONSource | undefined;
  const railSource = map.getSource(SOURCES.rail) as mapboxgl.GeoJSONSource | undefined;
  const zonesSource = map.getSource(SOURCES.zones) as mapboxgl.GeoJSONSource | undefined;

  const gisementsData = depositsToGeoJSON(filteredDeposits.value);
  const infrastructuresData = infraToGeoJSON(infrastructure.value);
  const routesData = normalizeRoutesGeoJSON(routesGeoJSON.value);
  const railData = normalizeRailGeoJSON(routesGeoJSON.value);
  const zonesData = normalizeZonesGeoJSON(zonesGeoJSON.value);

  if (depositSource) depositSource.setData(gisementsData);
  if (infraSource) infraSource.setData(infrastructuresData);
  if (routesSource) routesSource.setData(routesData);
  if (railSource) railSource.setData(railData);
  if (zonesSource) zonesSource.setData(zonesData);

  railGeoJSON.value = railData;
  logDataDiagnostics();
  debugSourceAndLayerPresence();
};

const ensureDataLoaded = async (): Promise<void> => {
  const [routesData, zonesData] = await Promise.all([
    loadGeoJSONWithFallback(["/routes/"], DEMO_ROUTES),
    loadGeoJSONWithFallback(["/zones/", "/mining-zones/", "/zones-minieres/"], DEMO_ZONES),
  ]);

  routesGeoJSON.value = routesData;
  zonesGeoJSON.value = zonesData;
  railGeoJSON.value = normalizeRailGeoJSON(routesData);
  await refresh();
  logDataDiagnostics();
};

const setBasemap = (option: BasemapOption): void => {
  if (!mapInstance || currentBasemap.value === option.id) return;
  currentBasemap.value = option.id;
  sourcesReady.value = false;
  removeLayerBindings();
  stopPulseAnimation();
  stopRouteFlowAnimation();
  clearHoverPopup();
  clearActivePopup();
  mapInstance.setStyle(option.url);
  mapInstance.once("style.load", async () => {
    await ensureDataLoaded();
    addCustomSourcesAndLayers();
    updateSourceData();
    restoreLayerVisibility();
    bindMapInteractions();
    // Restore selected-gisement highlight after basemap change
    reapplySelectedGisementHighlight();
    debugMapLayers();
  });
};

const resetMapView = (): void => {
  if (!mapInstance) return;
  mapInstance.flyTo({
    center: GABON_CENTER,
    zoom: GABON_ZOOM,
    pitch: 0,
    bearing: 0,
    duration: 700,
    essential: true,
  });
};

const resetView = (): void => {
  resetMapView();
};

const centerOnGabon = (): void => {
  if (!mapInstance) return;
  mapInstance.fitBounds(GABON_BOUNDS, {
    padding: 36,
    duration: 750,
    maxZoom: 7.2,
    essential: true,
  });
};

const toggleLayer = (key: LayerVisibilityKey): void => {
  layerVisibility[key] = !layerVisibility[key];
  restoreLayerVisibility();
};

const enableAllLayers = (): void => {
  (Object.keys(layerVisibility) as LayerVisibilityKey[]).forEach((k) => { layerVisibility[k] = true; });
  restoreLayerVisibility();
};

const disableAllLayers = (): void => {
  (Object.keys(layerVisibility) as LayerVisibilityKey[]).forEach((k) => { layerVisibility[k] = false; });
  restoreLayerVisibility();
};

const fitDepositsToView = (): void => {
  const deps = filteredDeposits.value;
  if (!mapInstance || deps.length === 0) { centerOnGabon(); return; }
  if (deps.length === 1) {
    flyToFeature([deps[0].coordinates[1], deps[0].coordinates[0]], 9);
    return;
  }
  const bounds = new mapboxgl.LngLatBounds();
  deps.forEach((d) => bounds.extend([d.coordinates[1], d.coordinates[0]]));
  mapInstance.fitBounds(bounds, { padding: { top: 60, right: 300, bottom: 80, left: 300 }, maxZoom: 10, duration: 900, essential: true });
};

const selectDepositResult = (deposit: Deposit): void => {
  selectGisement(deposit);
};

const openFeatureDetailsPanel = (deposit: Deposit | null): void => {
  selectedDeposit.value = deposit;
};

const clearSelectionStates = (): void => {
  stopSelectionAnimation();
  setFeatureStateSafely(SOURCES.gisements, selectedDepositId.value, { selected: false });
  setFeatureStateSafely(SOURCES.gisements, hoveredDepositId.value, { hover: false });
  setFeatureStateSafely(SOURCES.zones, selectedZoneId.value, { selected: false });
  setFeatureStateSafely(SOURCES.zones, hoveredZoneId.value, { hover: false });
  selectedDepositId.value = null;
  hoveredDepositId.value = null;
  selectedZoneId.value = null;
  hoveredZoneId.value = null;
  selectedDeposit.value = null;
  // Clear dedicated highlight source
  const selSource = mapInstance?.getSource(SOURCES.selectedGisement) as mapboxgl.GeoJSONSource | undefined;
  selSource?.setData({ type: "FeatureCollection", features: [] });
};

const closeDetailPanel = (): void => {
  stopSelectionAnimation();
  if (selectedDepositId.value !== null) {
    setFeatureStateSafely(SOURCES.gisements, selectedDepositId.value, { selected: false });
    selectedDepositId.value = null;
  }
  selectedDeposit.value = null;
  clearActivePopup();
  // Clear dedicated highlight source
  const selSource = mapInstance?.getSource(SOURCES.selectedGisement) as mapboxgl.GeoJSONSource | undefined;
  selSource?.setData({ type: "FeatureCollection", features: [] });
};

const initMap = (): void => {
  if (!mapContainer.value) return;
  mapInstance = new mapboxgl.Map({
    container: mapContainer.value,
    style: BASEMAP_OPTIONS[0].url,
    center: GABON_CENTER,
    zoom: GABON_ZOOM,
    pitch: 8,
    minZoom: 3,
    maxZoom: 18,
    attributionControl: false,
  });

  mapInstance.addControl(new mapboxgl.NavigationControl(), "top-right");
  mapInstance.addControl(new mapboxgl.AttributionControl({ compact: true }), "bottom-right");
  mapInstance.addControl(new mapboxgl.ScaleControl({ unit: "metric" }), "bottom-left");

  mapInstance.on("mousemove", (e) => {
    mouseCoords.value = {
      lng: e.lngLat.lng.toFixed(5),
      lat: e.lngLat.lat.toFixed(5),
    };
  });

  mapInstance.on("mouseout", () => {
    mouseCoords.value = null;
  });

  mapInstance.on("load", async () => {
    await ensureDataLoaded();
    addCustomSourcesAndLayers();
    updateSourceData();
    restoreLayerVisibility();
    bindMapInteractions();
    debugMapLayers();
  });
};

watch(filteredDeposits, () => {
  updateSourceData();
  clearSelectionStates();
  clearHoverPopup();
  clearActivePopup();
});

watch([deposits, infrastructure], () => {
  updateSourceData();
});

watch(routesGeoJSON, () => {
  updateSourceData();
});

watch(zonesGeoJSON, () => {
  updateSourceData();
});

onMounted(() => {
  initMap();
});

onBeforeUnmount(() => {
  removeLayerBindings();
  clearHoverPopup();
  clearActivePopup();
  clearSelectionStates();
  stopPulseAnimation();
  stopRouteFlowAnimation();
  stopSelectionAnimation();
  mapInstance?.remove();
  mapInstance = null;
  sourcesReady.value = false;
});
</script>

<template>
  <div class="odg-wrapper">

    <!-- ═══ PANNEAU GAUCHE INSTITUTIONNEL ═══════════════════════════ -->
    <aside class="odg-panel">

      <!-- En-tête ministériel -->
      <header class="odg-panel__header">
        <div class="odg-panel__brand">
          <div class="odg-panel__emblem">
            <svg viewBox="0 0 30 30" fill="none" class="odg-emblem-svg" aria-hidden="true">
              <path d="M15 1.5L27.5 8.75V23.25L15 28.5L2.5 23.25V8.75Z" fill="rgba(201,168,76,0.1)" stroke="#C9A84C" stroke-width="1.4"/>
              <path d="M9.5 15.5L13.2 19L20.5 11.5" stroke="#C9A84C" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div>
            <p class="odg-panel__republic">République Gabonaise</p>
            <h2 class="odg-panel__title">Géoportail Minier</h2>
            <p class="odg-panel__ministry">Ministère des Mines</p>
          </div>
        </div>
        <div
          class="odg-panel__api-dot"
          :class="source === 'api' ? 'odg-panel__api-dot--live' : 'odg-panel__api-dot--demo'"
          :title="source === 'api' ? 'Données API live' : 'Données de démonstration'"
        />
      </header>

      <!-- Onglets Carte / Analyse -->
      <div class="odg-tabs">
        <button
          class="odg-tab"
          :class="{ 'odg-tab--active': activeTab === 'map' }"
          @click="activeTab = 'map'"
        >Carte</button>
        <button
          class="odg-tab"
          :class="{ 'odg-tab--active': activeTab === 'analyse' }"
          @click="activeTab = 'analyse'"
        >Analyse</button>
      </div>

      <!-- ─── TAB CARTE ─────────────────────────────────────────── -->
      <div v-show="activeTab === 'map'" class="odg-panel__body">

        <!-- Section: Fond de carte -->
        <section class="odg-section">
          <button class="odg-section__toggle" @click="sectionOpen.basemap = !sectionOpen.basemap">
            <span class="odg-section__label">Fond de carte</span>
            <span class="odg-section__chevron" :class="{ 'odg-section__chevron--open': sectionOpen.basemap }">›</span>
          </button>
          <div v-show="sectionOpen.basemap" class="odg-section__body">
            <div class="odg-basemap-grid">
              <button
                v-for="opt in BASEMAP_OPTIONS"
                :key="opt.id"
                class="odg-basemap-btn"
                :class="{ 'odg-basemap-btn--active': currentBasemap === opt.id }"
                @click="setBasemap(opt)"
              >{{ opt.label }}</button>
            </div>
          </div>
        </section>

        <!-- Section: Couches géospatiales -->
        <section class="odg-section">
          <button class="odg-section__toggle" @click="sectionOpen.layers = !sectionOpen.layers">
            <span class="odg-section__label">Couches géospatiales</span>
            <span class="odg-section__badge">{{ activeLayersCount }}/{{ Object.keys(layerVisibility).length }}</span>
            <span class="odg-section__chevron" :class="{ 'odg-section__chevron--open': sectionOpen.layers }">›</span>
          </button>
          <div v-show="sectionOpen.layers" class="odg-section__body">
            <div class="odg-layer-actions">
              <button class="odg-micro-btn" @click="enableAllLayers">Tout activer</button>
              <button class="odg-micro-btn" @click="disableAllLayers">Tout masquer</button>
            </div>
            <div class="odg-layers">
              <label
                v-for="(visible, key) in layerVisibility"
                :key="key"
                class="odg-layer"
                :class="{ 'odg-layer--on': visible }"
                @click.prevent="toggleLayer(key as LayerVisibilityKey)"
              >
                <span class="odg-layer__dot" :class="`odg-dot--${key}`" />
                <span class="odg-layer__name">{{ layerLabel(key as LayerVisibilityKey) }}</span>
                <span class="odg-layer__count">{{ layerCounts[key as LayerVisibilityKey] }}</span>
                <span class="odg-toggle" :class="{ 'odg-toggle--on': visible }" />
              </label>
            </div>
          </div>
        </section>

        <!-- Section: Recherche & Filtres -->
        <section class="odg-section">
          <button class="odg-section__toggle" @click="sectionOpen.search = !sectionOpen.search">
            <span class="odg-section__label">Recherche &amp; Filtres</span>
            <span class="odg-section__chevron" :class="{ 'odg-section__chevron--open': sectionOpen.search }">›</span>
          </button>
          <div v-show="sectionOpen.search" class="odg-section__body">
            <div class="odg-search-wrap">
              <input
                id="deposit-search"
                v-model="searchQuery"
                type="text"
                placeholder="Rechercher un gisement…"
                class="odg-input odg-input--search"
                autocomplete="off"
              />
              <button
                v-if="searchQuery"
                class="odg-search-clear"
                aria-label="Effacer la recherche"
                @click="searchQuery = ''"
              >✕</button>
            </div>
            <div v-if="searchResults.length" class="odg-results">
              <button
                v-for="item in searchResults"
                :key="item.id"
                class="odg-result"
                @click="selectDepositResult(item)"
              >
                <span
                  class="odg-result__dot"
                  :style="{ background: SUBSTANCE_STYLES[getSubstanceKey(item.substance)].color }"
                />
                <span class="odg-result__name">{{ item.name }}</span>
                <span class="odg-result__sub">{{ item.substance }}</span>
              </button>
            </div>
            <p v-else-if="searchQuery.trim()" class="odg-no-results">
              Aucun résultat pour "{{ searchQuery.trim() }}"
            </p>
            <select v-model="selectedSubstance" class="odg-select">
              <option v-for="o in substanceOptions" :key="o.key" :value="o.key">{{ o.label }}</option>
            </select>
            <select v-model="statusFilter" class="odg-select">
              <option v-for="o in STATUS_OPTIONS" :key="o.value" :value="o.value">{{ o.label }}</option>
            </select>
            <div v-if="activeFiltersCount > 0" class="odg-filters-active">
              <span class="odg-filters-active__label">
                {{ activeFiltersCount }}&nbsp;filtre{{ activeFiltersCount > 1 ? 's' : '' }}&nbsp;actif{{ activeFiltersCount > 1 ? 's' : '' }}
              </span>
              <button class="odg-filters-active__clear" @click="clearAllFilters">✕ Effacer</button>
            </div>
          </div>
        </section>

        <!-- Section: Liste des gisements -->
        <section class="odg-section">
          <button class="odg-section__toggle" @click="sectionOpen.deposits = !sectionOpen.deposits">
            <span class="odg-section__label">Gisements</span>
            <span class="odg-section__badge">{{ filteredDeposits.length }}</span>
            <span class="odg-section__chevron" :class="{ 'odg-section__chevron--open': sectionOpen.deposits }">›</span>
          </button>
          <div v-show="sectionOpen.deposits" class="odg-section__body" style="padding: 0 0 6px;">
            <div class="odg-deposit-list">
              <button
                v-for="dep in filteredDeposits"
                :key="dep.id"
                class="odg-deposit-item"
                :class="{ 'odg-deposit-item--selected': selectedDeposit?.id === dep.id }"
                @click="selectDepositResult(dep)"
              >
                <span
                  class="odg-deposit-item__dot"
                  :style="{ background: SUBSTANCE_STYLES[getSubstanceKey(dep.substance)].color }"
                />
                <span class="odg-deposit-item__name">{{ dep.name }}</span>
                <span
                  class="odg-deposit-item__status"
                  :class="'odg-deposit-item__status--' + dep.status"
                />
              </button>
            </div>
            <p v-if="!filteredDeposits.length" class="odg-no-results" style="margin: 6px 14px;">
              Aucun gisement
            </p>
          </div>
        </section>

        <!-- Section: Légende -->
        <section class="odg-section">
          <button class="odg-section__toggle" @click="sectionOpen.legend = !sectionOpen.legend">
            <span class="odg-section__label">Légende</span>
            <span class="odg-section__chevron" :class="{ 'odg-section__chevron--open': sectionOpen.legend }">›</span>
          </button>
          <div v-show="sectionOpen.legend" class="odg-section__body">
            <ul class="odg-legend">
              <li v-for="item in substanceLegend" :key="item.key" class="odg-legend__item">
                <span class="odg-legend__dot" :style="{ background: item.color }" />
                <span class="odg-legend__label">{{ item.label }}</span>
                <span class="odg-legend__count">{{ item.count }}</span>
              </li>
            </ul>
            <div class="odg-legend-lines">
              <div class="odg-legend-line">
                <span class="odg-line-sample odg-line-sample--rail" />
                <span>Chemin de fer</span>
              </div>
              <div class="odg-legend-line">
                <span class="odg-line-sample odg-line-sample--road" />
                <span>Routes</span>
              </div>
              <div class="odg-legend-line">
                <span class="odg-line-sample odg-line-sample--border" />
                <span>Frontière Gabon</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Actions -->
        <div class="odg-panel__actions">
          <button class="odg-btn odg-btn--primary" @click="centerOnGabon">◎ Centrer Gabon</button>
          <button class="odg-btn odg-btn--ghost" @click="resetMapView">↺ Réinitialiser</button>
          <button
            class="odg-btn odg-btn--ghost odg-btn--fit"
            :title="'Ajuster la vue sur ' + filteredDeposits.length + ' gisements'"
            @click="fitDepositsToView"
          >⧉ Ajuster vue</button>
        </div>

      </div>
      <!-- ─── FIN TAB CARTE ──────────────────────────────────────── -->

      <!-- ─── TAB ANALYSE ───────────────────────────────────────── -->
      <div v-show="activeTab === 'analyse'" class="odg-panel__body">
        <div class="odg-analyse">

          <p class="odg-analyse__intro">
            Synthèse — {{ filteredDeposits.length }} sites analysés
          </p>

          <!-- Répartition par substance -->
          <div class="odg-analyse__block">
            <h4 class="odg-analyse__heading">Répartition par substance</h4>
            <div v-for="item in analysisData.bySubstance" :key="item.key" class="odg-bar-row">
              <span class="odg-bar-row__dot" :style="{ background: item.color }" />
              <span class="odg-bar-row__label">{{ item.label }}</span>
              <div class="odg-bar-track">
                <div class="odg-bar-fill" :style="{ width: item.pct + '%', background: item.color }" />
              </div>
              <span class="odg-bar-row__count">{{ item.count }}</span>
            </div>
          </div>

          <!-- Sites par statut -->
          <div class="odg-analyse__block">
            <h4 class="odg-analyse__heading">Sites par statut</h4>
            <div class="odg-status-grid">
              <div class="odg-stat odg-stat--active">
                <span class="odg-stat__val">{{ analysisData.byStatus.active }}</span>
                <span class="odg-stat__lbl">Actifs</span>
              </div>
              <div class="odg-stat odg-stat--exploration">
                <span class="odg-stat__val">{{ analysisData.byStatus.exploration }}</span>
                <span class="odg-stat__lbl">Exploration</span>
              </div>
              <div class="odg-stat odg-stat--closed">
                <span class="odg-stat__val">{{ analysisData.byStatus.closed }}</span>
                <span class="odg-stat__lbl">Fermés</span>
              </div>
            </div>
          </div>

          <div class="odg-analyse__block">
            <h4 class="odg-analyse__heading">Proximité infrastructures</h4>
            <p class="odg-analyse__intro">
              {{ analysisData.depositsNearInfrastructure }} / {{ filteredDeposits.length }}
              gisements à moins de 45 km d'une infrastructure
              ({{ analysisData.proximityRate }}%).
            </p>
          </div>

          <!-- Répartition par province -->
          <div v-if="analysisData.byProvince.length > 1" class="odg-analyse__block">
            <h4 class="odg-analyse__heading">Par province</h4>
            <div
              v-for="item in analysisData.byProvince"
              :key="item.province"
              class="odg-bar-row"
            >
              <span class="odg-bar-row__dot" :style="{ background: 'var(--gold)', opacity: '0.7' }" />
              <span class="odg-bar-row__label">{{ item.province }}</span>
              <div class="odg-bar-track">
                <div
                  class="odg-bar-fill"
                  :style="{
                    width: Math.round((item.count / (filteredDeposits.length || 1)) * 100) + '%',
                    background: 'var(--gold)',
                    opacity: '0.65',
                  }"
                />
              </div>
              <span class="odg-bar-row__count">{{ item.count }}</span>
            </div>
          </div>

          <!-- Top gisements -->
          <div class="odg-analyse__block">
            <h4 class="odg-analyse__heading">Principaux gisements</h4>
            <div
              v-for="(dep, i) in analysisData.topDeposits"
              :key="dep.id"
              class="odg-top-item"
              role="button"
              tabindex="0"
              @click="selectDepositResult(dep); activeTab = 'map'"
              @keydown.enter="selectDepositResult(dep); activeTab = 'map'"
            >
              <span class="odg-top-item__rank">{{ i + 1 }}</span>
              <span
                class="odg-top-item__dot"
                :style="{ background: SUBSTANCE_STYLES[getSubstanceKey(dep.substance)].color }"
              />
              <span class="odg-top-item__name">{{ dep.name }}</span>
              <span class="odg-top-item__sub">{{ dep.substance }}</span>
            </div>
          </div>

        </div>
      </div>
      <!-- ─── FIN TAB ANALYSE ───────────────────────────────────── -->

    </aside>
    <!-- ═══ FIN PANNEAU GAUCHE ════════════════════════════════════ -->

    <!-- ═══ MINI-DASHBOARD ════════════════════════════════════════ -->
    <div class="odg-dashboard">
      <div class="odg-dashboard__item" :class="{ 'odg-dashboard__item--off': !layerVisibility.gisements }">
        <span class="odg-dashboard__val">{{ layerCounts.gisements }}</span>
        <span class="odg-dashboard__lbl">Gisements</span>
      </div>
      <div class="odg-dashboard__sep" />
      <div class="odg-dashboard__item" :class="{ 'odg-dashboard__item--off': !layerVisibility.infrastructures }">
        <span class="odg-dashboard__val">{{ layerCounts.infrastructures }}</span>
        <span class="odg-dashboard__lbl">Infrastructures</span>
      </div>
      <div class="odg-dashboard__sep" />
      <div class="odg-dashboard__item" :class="{ 'odg-dashboard__item--off': !layerVisibility.zones }">
        <span class="odg-dashboard__val">{{ layerCounts.zones }}</span>
        <span class="odg-dashboard__lbl">Zones</span>
      </div>
      <div class="odg-dashboard__sep" />
      <div class="odg-dashboard__item">
        <span class="odg-dashboard__val">{{ activeLayersCount }}<small>/{{ Object.keys(layerVisibility).length }}</small></span>
        <span class="odg-dashboard__lbl">Couches</span>
      </div>
      <div class="odg-dashboard__sep" />
      <div class="odg-dashboard__item">
        <span
          class="odg-dashboard__status"
          :class="source === 'api' ? 'odg-dashboard__status--live' : 'odg-dashboard__status--demo'"
        >{{ source === 'api' ? '● Live' : '○ Démo' }}</span>
        <span class="odg-dashboard__lbl">API</span>
      </div>
      <template v-if="dominantSubstance">
        <div class="odg-dashboard__sep" />
        <div class="odg-dashboard__item">
          <span class="odg-dashboard__val odg-dashboard__val--substance" :style="{ color: dominantSubstance.color }">{{ dominantSubstance.label }}</span>
          <span class="odg-dashboard__lbl">Substance</span>
        </div>
      </template>
    </div>

    <!-- ═══ AFFICHAGE COORDONNÉES ═════════════════════════════════ -->
    <transition name="odg-fade">
      <div v-if="mouseCoords" class="odg-coords">
        <span class="odg-coords__item">Lat&nbsp;{{ mouseCoords.lat }}</span>
        <span class="odg-coords__sep">/</span>
        <span class="odg-coords__item">Lon&nbsp;{{ mouseCoords.lng }}</span>
      </div>
    </transition>

    <!-- ═══ OVERLAYS ══════════════════════════════════════════════ -->
    <div v-if="loading" class="odg-overlay odg-overlay--loading">
      <div class="odg-spinner" />
      <span>Chargement des données…</span>
    </div>

    <div v-if="error && !loading" class="odg-overlay odg-overlay--error">
      <span>⚠ {{ error }}</span>
      <button class="odg-retry-btn" @click="refresh">Réessayer</button>
    </div>

    <!-- ═══ PANNEAU DÉTAIL GISEMENT (droite) ══════════════════════ -->
    <transition name="odg-slide-right">
      <aside v-if="selectedDeposit" class="odg-detail">
        <div class="odg-detail__head">
          <div>
            <p class="odg-detail__kicker">Fiche de Gisement</p>
            <h3 class="odg-detail__name">{{ selectedDeposit.name }}</h3>
          </div>
          <button class="odg-detail__close" aria-label="Fermer" @click="closeDetailPanel">✕</button>
        </div>

        <span
          class="odg-detail__badge"
          :style="{
            background: SUBSTANCE_STYLES[getSubstanceKey(selectedDeposit.substance)].color + '1a',
            color: SUBSTANCE_STYLES[getSubstanceKey(selectedDeposit.substance)].color,
            borderColor: SUBSTANCE_STYLES[getSubstanceKey(selectedDeposit.substance)].color + '44',
          }"
        >{{ selectedDeposit.substance }}</span>

        <div class="odg-detail__rows">
          <div class="odg-detail__row">
            <span class="odg-detail__lbl">Statut</span>
            <span class="odg-detail__status" :class="'odg-detail__status--' + selectedDeposit.status">
              {{ selectedDeposit.status === 'active' ? 'Actif' : selectedDeposit.status === 'exploration' ? 'Exploration' : 'Fermé' }}
            </span>
          </div>
          <div class="odg-detail__row">
            <span class="odg-detail__lbl">Réserves</span>
            <span class="odg-detail__val">{{ selectedDeposit.reserves || '—' }}</span>
          </div>
          <div class="odg-detail__row">
            <span class="odg-detail__lbl">Compagnie</span>
            <span class="odg-detail__val">{{ selectedDeposit.company || '—' }}</span>
          </div>
          <div class="odg-detail__row">
            <span class="odg-detail__lbl">Province</span>
            <span class="odg-detail__val">{{ selectedDeposit.province || '—' }}</span>
          </div>
          <div class="odg-detail__row">
            <span class="odg-detail__lbl">Permis</span>
            <span class="odg-detail__val">{{ getDepositPermit(selectedDeposit) }}</span>
          </div>
          <div v-if="selectedDeposit.discovery_date" class="odg-detail__row">
            <span class="odg-detail__lbl">Découverte</span>
            <span class="odg-detail__val">{{ selectedDeposit.discovery_date }}</span>
          </div>
          <div class="odg-detail__row">
            <span class="odg-detail__lbl">Coordonnées</span>
            <span class="odg-detail__val odg-detail__val--mono">
              {{ selectedDeposit.coordinates[0].toFixed(4) }}°,
              {{ selectedDeposit.coordinates[1].toFixed(4) }}°
            </span>
          </div>
        </div>

        <p v-if="selectedDeposit.description" class="odg-detail__desc">
          {{ selectedDeposit.description }}
        </p>

        <div v-if="nearbyInfra.length" class="odg-detail__nearby">
          <p class="odg-detail__nearby-title">Infrastructures proches (&lt; 80 km)</p>
          <div
            v-for="inf in nearbyInfra"
            :key="inf.id"
            class="odg-detail__nearby-item"
          >
            <span
              class="odg-detail__nearby-dot"
              :style="{ background: getInfraColor(inf.type) }"
            />
            <span class="odg-detail__nearby-name">{{ inf.name }}</span>
            <span class="odg-detail__nearby-dist">
              ~{{ Math.round(getDistanceKm(selectedDeposit.coordinates, inf.coordinates)) }} km
            </span>
          </div>
        </div>

        <button class="odg-detail__fly-btn" @click="selectDepositResult(selectedDeposit)">
          ↗ Localiser sur la carte
        </button>
      </aside>
    </transition>

    <!-- Canvas Mapbox -->
    <div ref="mapContainer" class="odg-map" />
  </div>
</template>

<style scoped>
/* ══ Palette institutionnelle ══════════════════════════════════════ */
.odg-wrapper {
  --navy:        #0E1726;
  --navy-panel:  rgba(12, 20, 36, 0.95);
  --navy-hover:  rgba(22, 36, 60, 0.72);
  --border:      rgba(201, 168, 76, 0.18);
  --border-sub:  rgba(255, 255, 255, 0.07);
  --gold:        #C9A84C;
  --gold-light:  #E2C882;
  --gold-dim:    rgba(201, 168, 76, 0.12);
  --text:        #DDE6F0;
  --text-soft:   #8CA0B8;
  --text-muted:  #4E6279;
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 560px;
  overflow: hidden;
  border-radius: 12px;
  box-shadow: 0 12px 40px rgba(0, 5, 20, 0.45);
  background: var(--navy);
}

.odg-map {
  position: absolute;
  inset: 0;
}

/* ══ Panneau gauche ═══════════════════════════════════════════════ */
.odg-panel {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 20;
  width: 272px;
  max-height: calc(100% - 24px);
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--navy-panel);
  backdrop-filter: blur(18px);
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 5, 20, 0.4);
}

/* ── En-tête ────────────────────────────────────────────────── */
.odg-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px 10px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.odg-panel__brand {
  display: flex;
  align-items: center;
  gap: 9px;
}

.odg-panel__emblem {
  font-size: 1.35rem;
  color: var(--gold);
  line-height: 1;
}

.odg-panel__republic {
  margin: 0;
  font-size: 0.55rem;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: var(--gold);
  opacity: 0.85;
}

.odg-panel__title {
  margin: 2px 0 0;
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--text);
}

.odg-panel__api-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.odg-panel__api-dot--live { background: #34D399; box-shadow: 0 0 5px rgba(52,211,153,0.6); }
.odg-panel__api-dot--demo { background: #D97706; box-shadow: 0 0 5px rgba(217,119,6,0.5); }

/* ── Onglets ────────────────────────────────────────────────── */
.odg-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-bottom: 1px solid var(--border-sub);
  flex-shrink: 0;
}

.odg-tab {
  padding: 8px 4px;
  border: 0;
  background: transparent;
  color: var(--text-soft);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  cursor: pointer;
  position: relative;
  transition: color 0.2s;
}

.odg-tab::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 20%;
  right: 20%;
  height: 2px;
  background: var(--gold);
  transform: scaleX(0);
  transition: transform 0.2s;
}

.odg-tab--active { color: var(--gold-light); }
.odg-tab--active::after { transform: scaleX(1); }

/* ── Corps scrollable ───────────────────────────────────────── */
.odg-panel__body {
  overflow-y: auto;
  flex: 1;
  scrollbar-width: thin;
  scrollbar-color: rgba(201,168,76,0.2) transparent;
}

.odg-panel__body::-webkit-scrollbar { width: 4px; }
.odg-panel__body::-webkit-scrollbar-track { background: transparent; }
.odg-panel__body::-webkit-scrollbar-thumb { background: rgba(201,168,76,0.22); border-radius: 2px; }

/* ── Sections repliables ────────────────────────────────────── */
.odg-section { border-bottom: 1px solid var(--border-sub); }

.odg-section__toggle {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 9px 14px;
  border: 0;
  background: transparent;
  color: var(--text-soft);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  cursor: pointer;
  text-align: left;
  transition: color 0.18s, background 0.18s;
}

.odg-section__toggle:hover { color: var(--text); background: var(--navy-hover); }
.odg-section__label { flex: 1; }

.odg-section__badge {
  font-size: 0.6rem;
  color: var(--gold);
  background: var(--gold-dim);
  padding: 1px 7px;
  border-radius: 999px;
  font-weight: 700;
  font-family: monospace;
}

.odg-section__chevron {
  font-size: 1rem;
  color: var(--text-muted);
  transition: transform 0.22s;
  display: inline-block;
}

.odg-section__chevron--open { transform: rotate(90deg); }

.odg-section__body {
  padding: 8px 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

/* ── Basemap ────────────────────────────────────────────────── */
.odg-basemap-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }

.odg-basemap-btn {
  border: 1px solid var(--border-sub);
  border-radius: 7px;
  background: rgba(255,255,255,0.03);
  color: var(--text-soft);
  padding: 6px 8px;
  font-size: 0.71rem;
  cursor: pointer;
  transition: all 0.16s;
  text-align: left;
}

.odg-basemap-btn:hover { border-color: var(--border); color: var(--text); background: var(--navy-hover); }
.odg-basemap-btn--active { border-color: var(--gold); color: var(--gold-light); background: var(--gold-dim); }

/* ── Couches ────────────────────────────────────────────────── */
.odg-layer-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }

.odg-micro-btn {
  border: 1px solid var(--border-sub);
  border-radius: 6px;
  background: transparent;
  color: var(--text-soft);
  font-size: 0.66rem;
  padding: 4px 6px;
  cursor: pointer;
  transition: all 0.15s;
}

.odg-micro-btn:hover { border-color: var(--border); color: var(--text); background: var(--navy-hover); }

.odg-layers { display: flex; flex-direction: column; gap: 4px; }

.odg-layer {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 9px;
  border-radius: 7px;
  border: 1px solid var(--border-sub);
  cursor: pointer;
  transition: all 0.16s;
  background: transparent;
}

.odg-layer:hover { background: var(--navy-hover); border-color: var(--border); }
.odg-layer--on { background: rgba(201,168,76,0.06); }

.odg-layer__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 1px solid rgba(255,255,255,0.25);
}

.odg-dot--gisements      { background: #C9A84C; }
.odg-dot--infrastructures { background: #2E8B7F; }
.odg-dot--routes          { background: #4A5568; }
.odg-dot--zones           { background: #3B5E9E; }
.odg-dot--frontiere       { background: #2B4F8E; }

.odg-layer__name { flex: 1; font-size: 0.74rem; color: var(--text-soft); }
.odg-layer--on .odg-layer__name { color: var(--text); }

.odg-layer__count {
  font-size: 0.65rem;
  font-family: monospace;
  color: var(--text-muted);
  min-width: 20px;
  text-align: right;
}

.odg-toggle {
  width: 28px;
  height: 15px;
  border-radius: 999px;
  background: rgba(255,255,255,0.1);
  flex-shrink: 0;
  position: relative;
  transition: background 0.2s;
}

.odg-toggle::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: rgba(255,255,255,0.45);
  transition: transform 0.2s;
}

.odg-toggle--on { background: var(--gold); }
.odg-toggle--on::after { transform: translateX(13px); background: #fff; }

/* ── Inputs ─────────────────────────────────────────────────── */
.odg-input {
  width: 100%;
  padding: 7px 10px;
  border-radius: 7px;
  border: 1px solid var(--border-sub);
  background: rgba(255,255,255,0.04);
  color: var(--text);
  font-size: 0.77rem;
  outline: none;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.odg-input:focus { border-color: var(--gold); }
.odg-input::placeholder { color: var(--text-muted); }

.odg-select {
  width: 100%;
  padding: 6px 10px;
  border-radius: 7px;
  border: 1px solid var(--border-sub);
  background: rgba(255,255,255,0.04);
  color: var(--text-soft);
  font-size: 0.74rem;
  cursor: pointer;
  outline: none;
}

.odg-select option { background: #1a2535; color: #dde6f0; }

.odg-results {
  border: 1px solid var(--border-sub);
  border-radius: 7px;
  overflow: hidden;
  background: rgba(10,16,30,0.8);
  max-height: 180px;
  overflow-y: auto;
}

.odg-result {
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--text);
  padding: 7px 10px;
  display: flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  transition: background 0.14s;
  text-align: left;
}

.odg-result:hover { background: var(--navy-hover); }
.odg-result__dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.odg-result__name { flex: 1; font-size: 0.76rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.odg-result__sub { font-size: 0.66rem; color: var(--text-muted); flex-shrink: 0; }

/* ── Légende ────────────────────────────────────────────────── */
.odg-legend { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 5px; }

.odg-legend__item { display: flex; align-items: center; gap: 7px; font-size: 0.73rem; color: var(--text-soft); }
.odg-legend__dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
.odg-legend__label { flex: 1; }
.odg-legend__count { font-family: monospace; font-size: 0.66rem; color: var(--text-muted); }

.odg-legend-lines { margin-top: 8px; border-top: 1px solid var(--border-sub); padding-top: 8px; display: flex; flex-direction: column; gap: 5px; }
.odg-legend-line { display: flex; align-items: center; gap: 8px; font-size: 0.71rem; color: var(--text-soft); }

.odg-line-sample { display: inline-block; width: 22px; height: 2px; border-radius: 1px; }
.odg-line-sample--rail   { background: transparent; border-top: 2px dashed #3a6fad; }
.odg-line-sample--road   { background: #4A5568; }
.odg-line-sample--border { background: transparent; border-top: 2px dashed #2E5FA8; opacity: 0.75; }

/* ── Actions ────────────────────────────────────────────────── */
.odg-panel__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 11px 14px;
  border-top: 1px solid var(--border-sub);
  flex-shrink: 0;
}

.odg-btn {
  border-radius: 7px;
  font-size: 0.71rem;
  font-weight: 600;
  padding: 7px 6px;
  cursor: pointer;
  transition: all 0.16s;
  letter-spacing: 0.02em;
}

.odg-btn--primary { border: 1px solid var(--gold); background: var(--gold-dim); color: var(--gold-light); }
.odg-btn--primary:hover { background: rgba(201,168,76,0.22); }
.odg-btn--ghost { border: 1px solid var(--border-sub); background: transparent; color: var(--text-soft); }
.odg-btn--ghost:hover { border-color: var(--border); color: var(--text); background: var(--navy-hover); }
.odg-btn--fit { grid-column: 1 / -1; font-size: 0.68rem; padding: 5px 6px; }

/* ══ Coordinate display ═══════════════════════════════════════════ */
.odg-coords {
  position: absolute;
  bottom: 48px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 15;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 3px 11px;
  border-radius: 5px;
  background: rgba(10,18,32,0.82);
  border: 1px solid var(--border-sub);
  backdrop-filter: blur(10px);
  pointer-events: none;
  white-space: nowrap;
}
.odg-coords__item { font-family: monospace; font-size: 0.64rem; color: var(--text-soft); letter-spacing: 0.03em; }
.odg-coords__sep { font-size: 0.6rem; color: var(--text-muted); }

/* ══ Fade transition ══════════════════════════════════════════════ */
.odg-fade-enter-active, .odg-fade-leave-active { transition: opacity 0.2s ease; }
.odg-fade-enter-from, .odg-fade-leave-to { opacity: 0; }

/* ══ Tab Analyse ══════════════════════════════════════════════════ */
.odg-analyse { padding: 12px 14px; display: flex; flex-direction: column; gap: 14px; }

.odg-analyse__intro {
  margin: 0;
  font-size: 0.69rem;
  color: var(--text-muted);
  line-height: 1.5;
}

.odg-analyse__block { display: flex; flex-direction: column; gap: 7px; }

.odg-analyse__heading {
  margin: 0;
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--gold);
}

.odg-bar-row { display: flex; align-items: center; gap: 7px; font-size: 0.71rem; }
.odg-bar-row__dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.odg-bar-row__label { width: 72px; flex-shrink: 0; color: var(--text-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.odg-bar-track { flex: 1; height: 4px; border-radius: 2px; background: rgba(255,255,255,0.07); overflow: hidden; }
.odg-bar-fill { height: 100%; border-radius: 2px; transition: width 0.5s ease; opacity: 0.82; }
.odg-bar-row__count { width: 22px; text-align: right; font-family: monospace; color: var(--text-muted); font-size: 0.65rem; }

.odg-status-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; }

.odg-stat { display: flex; flex-direction: column; align-items: center; padding: 7px 4px; border-radius: 7px; border: 1px solid var(--border-sub); }
.odg-stat--active      { border-color: rgba(46,125,82,0.4); background: rgba(46,125,82,0.1); }
.odg-stat--exploration { border-color: rgba(180,83,9,0.4);  background: rgba(180,83,9,0.1); }
.odg-stat--closed      { border-color: rgba(125,32,32,0.4); background: rgba(125,32,32,0.1); }

.odg-stat__val { font-size: 1.3rem; font-weight: 700; color: var(--text); line-height: 1.1; }
.odg-stat--active      .odg-stat__val { color: #6EE7A8; }
.odg-stat--exploration .odg-stat__val { color: #FBB669; }
.odg-stat--closed      .odg-stat__val { color: #F08080; }
.odg-stat__lbl { font-size: 0.58rem; color: var(--text-muted); margin-top: 2px; text-transform: uppercase; letter-spacing: 0.06em; }

.odg-top-item {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 8px;
  border-radius: 7px;
  border: 1px solid var(--border-sub);
  cursor: pointer;
  transition: all 0.15s;
  font-size: 0.73rem;
}

.odg-top-item:hover { background: var(--navy-hover); border-color: var(--border); }

.odg-top-item__rank {
  width: 16px; height: 16px; border-radius: 50%; background: var(--gold-dim); color: var(--gold);
  font-size: 0.6rem; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}

.odg-top-item__dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.odg-top-item__name { flex: 1; color: var(--text); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.odg-top-item__sub { font-size: 0.64rem; color: var(--text-muted); flex-shrink: 0; }

/* ══ Mini-dashboard ═══════════════════════════════════════════════ */
.odg-dashboard {
  position: absolute;
  bottom: 44px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 16;
  display: flex;
  align-items: center;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: rgba(12,20,36,0.88);
  backdrop-filter: blur(16px);
  padding: 6px 0;
  pointer-events: none;
  white-space: nowrap;
  box-shadow: 0 4px 20px rgba(0,5,20,0.35);
}

.odg-dashboard__item { display: flex; flex-direction: column; align-items: center; padding: 0 14px; transition: opacity 0.3s; }
.odg-dashboard__item--off { opacity: 0.3; }
.odg-dashboard__val { font-size: 1rem; font-weight: 700; color: var(--text); line-height: 1.1; }
.odg-dashboard__val small { font-size: 0.57rem; color: var(--text-muted); font-weight: 400; }
.odg-dashboard__lbl { font-size: 0.54rem; color: var(--text-muted); margin-top: 1px; text-transform: uppercase; letter-spacing: 0.07em; }
.odg-dashboard__sep { width: 1px; height: 24px; background: var(--border-sub); }
.odg-dashboard__status { font-size: 0.72rem; font-weight: 700; }
.odg-dashboard__status--live { color: #34D399; }
.odg-dashboard__status--demo { color: #D97706; }
.odg-dashboard__val--substance { font-size: 0.72rem !important; font-weight: 700; }

/* ══ Deposit list (panneau gauche) ════════════════════════════════ */
.odg-deposit-list { max-height: 200px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: rgba(201,168,76,0.2) transparent; }
.odg-deposit-item { width: 100%; display: flex; align-items: center; gap: 7px; padding: 6px 14px; border: none; background: transparent; cursor: pointer; text-align: left; transition: background 0.14s; border-bottom: 1px solid var(--border-sub); }
.odg-deposit-item:last-child { border-bottom: none; }
.odg-deposit-item:hover { background: var(--navy-hover); }
.odg-deposit-item--selected { background: rgba(201,168,76,0.08); }
.odg-deposit-item__dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.odg-deposit-item__name { flex: 1; font-size: 0.73rem; font-weight: 600; color: var(--text-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.odg-deposit-item--selected .odg-deposit-item__name { color: var(--gold-light); }
.odg-deposit-item__status { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
.odg-deposit-item__status--active      { background: #6EE7A8; }
.odg-deposit-item__status--exploration { background: #FBB669; }
.odg-deposit-item__status--closed      { background: #F08080; opacity: 0.6; }

/* ══ Overlays ═════════════════════════════════════════════════════ */
.odg-overlay { position: absolute; z-index: 28; display: flex; align-items: center; gap: 0.5rem; font-size: 0.82rem; }

.odg-overlay--loading {
  inset: 0; justify-content: center; flex-direction: column; gap: 10px;
  background: rgba(14,23,38,0.72); color: var(--text-soft); backdrop-filter: blur(4px);
}

.odg-overlay--error {
  top: 0; left: 0; right: 0; padding: 9px 14px;
  background: rgba(100,20,20,0.9); color: #ffeaea; justify-content: space-between;
}

.odg-retry-btn {
  border: 1px solid rgba(255,200,200,0.4); background: rgba(255,255,255,0.1); color: #fff;
  border-radius: 6px; padding: 3px 10px; cursor: pointer; font-size: 0.75rem;
}

.odg-spinner {
  width: 28px; height: 28px; border-radius: 50%;
  border: 2.5px solid rgba(201,168,76,0.2); border-top-color: var(--gold);
  animation: odg-spin 0.8s linear infinite;
}

@keyframes odg-spin { to { transform: rotate(360deg); } }

/* ══ Panneau détail gisement (droite) ═════════════════════════════ */
.odg-detail {
  position: absolute;
  bottom: 44px;
  right: 14px;
  z-index: 20;
  width: 270px;
  max-height: calc(100% - 60px);
  overflow-y: auto;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--navy-panel);
  backdrop-filter: blur(18px);
  color: var(--text);
  box-shadow: 0 8px 28px rgba(0,5,20,0.45);
  scrollbar-width: thin;
  scrollbar-color: rgba(201,168,76,0.18) transparent;
}

.odg-detail__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 12px 13px 9px;
  border-bottom: 1px solid var(--border);
}

.odg-detail__kicker {
  margin: 0; font-size: 0.55rem; letter-spacing: 0.13em;
  text-transform: uppercase; color: var(--gold); opacity: 0.88;
}

.odg-detail__name { margin: 3px 0 0; font-size: 0.95rem; font-weight: 700; line-height: 1.25; }

.odg-detail__close {
  background: rgba(255,255,255,0.05); border: 1px solid var(--border-sub); border-radius: 6px;
  color: var(--text-soft); width: 22px; height: 22px; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.72rem; flex-shrink: 0; margin-left: 8px; transition: background 0.16s;
}

.odg-detail__close:hover { background: rgba(255,255,255,0.12); color: var(--text); }

.odg-detail__badge {
  display: inline-block; margin: 9px 13px; padding: 2px 12px;
  border-radius: 999px; border: 1px solid; font-size: 0.7rem; font-weight: 600;
}

.odg-detail__rows { padding: 0 13px 8px; }

.odg-detail__row {
  display: flex; justify-content: space-between; align-items: flex-start;
  gap: 8px; padding: 5px 0; border-bottom: 1px solid var(--border-sub); font-size: 0.73rem;
}

.odg-detail__row:last-child { border-bottom: none; }
.odg-detail__lbl { color: var(--text-soft); flex-shrink: 0; font-size: 0.69rem; }
.odg-detail__val { font-weight: 600; color: var(--text); text-align: right; word-break: break-word; }
.odg-detail__val--mono { font-family: monospace; font-size: 0.67rem; }

.odg-detail__status { font-size: 0.67rem; font-weight: 700; padding: 2px 9px; border-radius: 999px; }
.odg-detail__status--active      { background: rgba(46,125,82,0.2);  color: #6EE7A8; }
.odg-detail__status--exploration { background: rgba(180,83,9,0.2);   color: #FBB669; }
.odg-detail__status--closed      { background: rgba(125,32,32,0.2);  color: #F08080; }

.odg-detail__desc {
  margin: 0; padding: 8px 13px 10px; font-size: 0.7rem; color: var(--text-muted);
  line-height: 1.55; border-top: 1px solid var(--border-sub);
}

.odg-detail__fly-btn {
  display: block; width: calc(100% - 26px); margin: 0 13px 13px; padding: 7px;
  border-radius: 7px; border: 1px solid var(--gold); background: var(--gold-dim);
  color: var(--gold-light); font-size: 0.71rem; font-weight: 600; cursor: pointer;
  text-align: center; transition: background 0.16s;
}

.odg-detail__fly-btn:hover { background: rgba(201,168,76,0.22); }

/* ══ Popups Mapbox ════════════════════════════════════════════════ */
:global(.mapboxgl-popup.odg-glass-popup .mapboxgl-popup-content) {
  border-radius: 10px;
  padding: 0;
  background: rgba(12,20,36,0.94);
  border: 1px solid rgba(201,168,76,0.2);
  box-shadow: 0 12px 30px rgba(0,5,20,0.5);
  backdrop-filter: blur(16px);
}

:global(.mapboxgl-popup.odg-glass-popup .mapboxgl-popup-tip) {
  border-top-color: rgba(12,20,36,0.94);
}

:global(.popup) {
  color: #DDE6F0;
  padding: 12px 14px;
  min-width: 210px;
}

:global(.popup__accent) {
  height: 3px;
  margin: -12px -14px 10px;
  border-radius: 10px 10px 0 0;
}

:global(.popup__kicker) {
  margin: 0 0 3px;
  font-size: 0.57rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(201,168,76,0.8);
}

:global(.popup__title) {
  margin: 0 0 8px;
  font-size: 0.92rem;
  font-weight: 700;
  color: #E8EDF4;
  line-height: 1.25;
}

:global(.popup__row) {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  font-size: 0.73rem;
  padding: 3px 0;
  color: #94A3B8;
  border-bottom: 1px solid rgba(255,255,255,0.05);
}

:global(.popup__row:last-child) { border-bottom: none; }
:global(.popup__row span) { color: #64748B; }
:global(.popup__row strong) { color: #DDE6F0; font-weight: 600; }

:global(.popup__desc) { margin: 8px 0 0; font-size: 0.7rem; color: #64748B; line-height: 1.5; }

:global(.popup__badge) { border-radius: 999px; font-size: 0.62rem; font-weight: 700; padding: 2px 9px; }
:global(.popup__badge--ok)   { background: rgba(46,125,82,0.2); color: #6EE7A8; }
:global(.popup__badge--warn) { background: rgba(180,83,9,0.2);  color: #FBB669; }
:global(.popup__badge--off)  { background: rgba(100,116,139,0.2); color: #94A3B8; }

:global(.mapboxgl-popup.odg-quick-tip .mapboxgl-popup-content) {
  padding: 0; border-radius: 7px;
  background: rgba(12,20,36,0.94); border: 1px solid rgba(201,168,76,0.16);
  box-shadow: 0 4px 14px rgba(0,5,20,0.4);
}

:global(.mapboxgl-popup.odg-quick-tip .mapboxgl-popup-tip) {
  border-top-color: rgba(12,20,36,0.94);
}

:global(.quick-tip) { padding: 7px 10px; display: flex; flex-direction: column; gap: 2px; }
:global(.quick-tip strong) { font-size: 0.74rem; color: #E8EDF4; }
:global(.quick-tip span)   { font-size: 0.65rem; color: #64748B; }

/* ══ Transitions ══════════════════════════════════════════════════ */
.odg-slide-right-enter-active,
.odg-slide-right-leave-active {
  transition: transform 0.28s cubic-bezier(0.4,0,0.2,1), opacity 0.28s ease;
}

.odg-slide-right-enter-from,
.odg-slide-right-leave-to {
  transform: translateX(20px);
  opacity: 0;
}

/* ══ Emblem SVG ════════════════════════════════════════════════════ */
.odg-emblem-svg { width: 30px; height: 30px; flex-shrink: 0; display: block; }

/* ══ Ministry subtitle ═════════════════════════════════════════════ */
.odg-panel__ministry {
  margin: 1px 0 0;
  font-size: 0.51rem;
  letter-spacing: 0.04em;
  color: var(--text-muted);
}

/* ══ Search input wrap ══════════════════════════════════════════════ */
.odg-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.odg-input--search { padding-right: 28px; }
.odg-search-clear {
  position: absolute;
  right: 7px;
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 0.65rem;
  cursor: pointer;
  padding: 2px 3px;
  line-height: 1;
  transition: color 0.15s;
  display: flex;
  align-items: center;
}
.odg-search-clear:hover { color: var(--text-soft); }

/* ══ No results ════════════════════════════════════════════════════ */
.odg-no-results {
  margin: 0;
  padding: 8px 10px;
  font-size: 0.7rem;
  color: var(--text-muted);
  text-align: center;
  border: 1px solid var(--border-sub);
  border-radius: 7px;
  background: rgba(255,255,255,0.02);
  font-style: italic;
}

/* ══ Active filters strip ═══════════════════════════════════════════ */
.odg-filters-active {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 5px 9px;
  border-radius: 6px;
  background: rgba(201,168,76,0.07);
  border: 1px solid rgba(201,168,76,0.22);
}
.odg-filters-active__label {
  font-size: 0.66rem;
  color: var(--gold);
  font-weight: 600;
  white-space: nowrap;
}
.odg-filters-active__clear {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 0.64rem;
  cursor: pointer;
  padding: 1px 5px;
  border-radius: 4px;
  transition: all 0.14s;
  white-space: nowrap;
}
.odg-filters-active__clear:hover { color: var(--text-soft); background: rgba(255,255,255,0.06); }

/* ══ Nearby infrastructure (detail panel) ══════════════════════════ */
.odg-detail__nearby {
  margin: 0 13px 10px;
  padding: 9px 10px;
  border-radius: 8px;
  background: rgba(255,255,255,0.03);
  border: 1px solid var(--border-sub);
}
.odg-detail__nearby-title {
  margin: 0 0 7px;
  font-size: 0.56rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--gold);
  opacity: 0.82;
}
.odg-detail__nearby-item {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 4px 0;
  border-bottom: 1px solid var(--border-sub);
  font-size: 0.7rem;
}
.odg-detail__nearby-item:last-child { border-bottom: none; }
.odg-detail__nearby-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.odg-detail__nearby-name { flex: 1; color: var(--text-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.odg-detail__nearby-dist { font-family: monospace; font-size: 0.65rem; color: var(--text-muted); flex-shrink: 0; }

/* ══ Responsive ═══════════════════════════════════════════════════ */
@media (max-width: 900px) {
  .odg-panel {
    width: min(86vw, 272px);
    max-height: 55%;
  }

  .odg-detail {
    right: 8px;
    width: min(88vw, 270px);
    bottom: 44px;
  }
}
</style>
