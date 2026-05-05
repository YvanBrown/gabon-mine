import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import mapboxgl from "mapbox-gl";
import type { Deposit, Infrastructure } from "@/lib/mockData";
import { getMapboxRasterStyle } from "@/lib/maps/mapbox";

// ── Token ─────────────────────────────────────────────────────────────────────
const TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN ?? "";
mapboxgl.accessToken = TOKEN;

// ── Palette substances ────────────────────────────────────────────────────────
const SUBSTANCE_COLORS: Record<string, string> = {
  or: "#F59E0B",    gold: "#F59E0B",
  mangan: "#C2770A", manganese: "#C2770A",
  fer: "#EF4444",   iron: "#EF4444",
  uran: "#22C55E",
  diam: "#A78BFA",
  niob: "#8B5CF6",
  sable: "#FB923C",  sand: "#FB923C",
};

const substanceColor = (s = ""): string => {
  const n = s.toLowerCase();
  for (const [k, c] of Object.entries(SUBSTANCE_COLORS))
    if (n.includes(k)) return c;
  return "#94A3B8";
};

const INFRA_COLORS: Record<string, string> = {
  railway: "#1E40AF", road: "#64748B", pipeline: "#3B82F6", port: "#0D9488",
};

// ── Source / Layer IDs ────────────────────────────────────────────────────────
const SRC = {
  deposits:       "dep-src",
  depCluster:     "dep-cluster-src",
  infrastructure: "infra-src",
  routes:         "routes-src",
  rail:           "rail-src",
  miningZones:    "zones-src",
  boundary:       "boundary-src",
  airports:       "airports-src",
  seaports:       "seaports-src",
  cities:         "cities-src",
  pipelines:      "pipelines-src",
  powerlines:     "powerlines-src",
  powerplants:    "powerplants-src",
  secRoads:       "secroads-src",
  permis1:        "permis1-src",
  permis2:        "permis2-src",
  indicesMinier:  "indices-minier-src",
} as const;

const LYR = {
  miningZonesFill:   "zones-fill-lyr",
  miningZonesHover:  "zones-hover-lyr",
  miningZonesLine:   "zones-line-lyr",
  boundary:          "boundary-lyr",
  roadsCasing:       "roads-casing-lyr",
  roads:             "roads-lyr",
  railway:           "railway-lyr",
  railwayCasing:     "railway-casing-lyr",
  infrastructure:    "infra-lyr",
  infraLabel:        "infra-label-lyr",
  depositsGlow:      "dep-glow-lyr",
  depositsHalo:      "dep-halo-lyr",
  deposits:          "dep-lyr",
  depositsPulse:     "dep-pulse-lyr",
  depositsSelected:  "dep-selected-lyr",
  depositsLabel:     "dep-label-lyr",
  clusterBg:         "cluster-bg-lyr",
  clusterCount:      "cluster-count-lyr",
  airports:          "airports-lyr",
  airportsLabel:     "airports-label-lyr",
  seaports:          "seaports-lyr",
  seaportsLabel:     "seaports-label-lyr",
  cities:            "cities-lyr",
  citiesLabel:       "cities-label-lyr",
  pipelines:         "pipelines-lyr",
  powerlines:        "powerlines-lyr",
  powerplants:       "powerplants-lyr",
  powerplantsLabel:  "powerplants-label-lyr",
  secRoads:              "secroads-lyr",
  secRoadsCasing:        "secroads-casing-lyr",
  permis1Fill:           "permis1-fill-lyr",
  permis1Line:           "permis1-line-lyr",
  permis2Fill:           "permis2-fill-lyr",
  permis2Line:           "permis2-line-lyr",
  indicesMinierFill:     "indices-minier-fill-lyr",
  indicesMinierLine:     "indices-minier-line-lyr",
  indicesMinierPoint:    "indices-minier-point-lyr",
} as const;

// ── Static GeoJSON ────────────────────────────────────────────────────────────
const ROUTES_GEOJSON: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature", id: "transgabonais",
      geometry: { type: "LineString", coordinates: [[9.52,0.28],[10.6,-0.37],[11.02,-0.76],[11.5,-1.0],[13.19,-1.56],[13.58,-1.63]] },
      properties: { name: "Transgabonais", type: "railway" },
    },
    {
      type: "Feature", id: "rn1",
      geometry: { type: "LineString", coordinates: [[9.45,0.39],[9.78,0.07],[10.2,-0.3],[10.23,-0.69]] },
      properties: { name: "RN1 Libreville–Lambaréné", type: "road" },
    },
    {
      type: "Feature", id: "rn2",
      geometry: { type: "LineString", coordinates: [[9.45,0.39],[10.1,0.5],[11.0,1.0],[11.85,1.6]] },
      properties: { name: "RN2 Libreville–Oyem", type: "road" },
    },
  ],
};

const GABON_BOUNDARY: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [{
    type: "Feature",
    geometry: { type: "Polygon", coordinates: [[[8.7,-3.98],[14.5,-3.98],[14.5,2.32],[8.7,2.32],[8.7,-3.98]]] },
    properties: { name: "Gabon" },
  }],
};

const MINING_ZONES: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature", id: "zone-haut-ogooue",
      geometry: { type: "Polygon", coordinates: [[[12.8,-1.8],[13.8,-1.8],[13.8,-1.0],[12.8,-1.0],[12.8,-1.8]]] },
      properties: { name: "Zone Haut-Ogooué", type: "Manganèse", color: "#C2770A" },
    },
    {
      type: "Feature", id: "zone-ivindo",
      geometry: { type: "Polygon", coordinates: [[[12.5,0.5],[13.5,0.5],[13.5,1.3],[12.5,1.3],[12.5,0.5]]] },
      properties: { name: "Zone Ivindo (Belinga)", type: "Fer", color: "#EF4444" },
    },
  ],
};

const AIRPORTS_GEOJSON: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", id: "LBV", geometry: { type: "Point", coordinates: [9.4122, 0.4586] },
      properties: { name: "Libreville Intl (Léon M'ba)", code: "LBV", type: "international", runway_m: 3100 } },
    { type: "Feature", id: "POG-AP", geometry: { type: "Point", coordinates: [8.7538, -0.7117] },
      properties: { name: "Port-Gentil Airport", code: "POG", type: "international", runway_m: 2400 } },
    { type: "Feature", id: "MVB", geometry: { type: "Point", coordinates: [13.4378, -1.6562] },
      properties: { name: "Franceville / Mvengue", code: "MVB", type: "regional", runway_m: 3100 } },
    { type: "Feature", id: "OYE-AP", geometry: { type: "Point", coordinates: [11.5813, 1.5431] },
      properties: { name: "Oyem Airport", code: "OYE", type: "regional", runway_m: 1900 } },
    { type: "Feature", id: "LBQ", geometry: { type: "Point", coordinates: [10.2458, -0.7044] },
      properties: { name: "Lambaréné Airport", code: "LBQ", type: "regional", runway_m: 1600 } },
    { type: "Feature", id: "MKU-AP", geometry: { type: "Point", coordinates: [12.8908, 0.5792] },
      properties: { name: "Makokou Airport", code: "MKU", type: "regional", runway_m: 1800 } },
  ],
};

const SEAPORTS_GEOJSON: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", id: "OWE", geometry: { type: "Point", coordinates: [9.5097, 0.2961] },
      properties: { name: "Port d'Owendo", type: "Minéralier", capacity_mt: 10, status: "operational" } },
    { type: "Feature", id: "POG-PORT", geometry: { type: "Point", coordinates: [8.7822, -0.7167] },
      properties: { name: "Port de Port-Gentil", type: "Pétrolier", capacity_mt: 8, status: "operational" } },
    { type: "Feature", id: "CAP-LOPEZ", geometry: { type: "Point", coordinates: [8.70, -0.63] },
      properties: { name: "Terminal Cap Lopez", type: "Pétrolier", capacity_mt: 15, status: "operational" } },
  ],
};

const CITIES_GEOJSON: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", id: "LBV-CITY", geometry: { type: "Point", coordinates: [9.4673, 0.3901] },
      properties: { name: "Libreville", population: 813000, capital: true, province: "Estuaire" } },
    { type: "Feature", id: "POG-CITY", geometry: { type: "Point", coordinates: [8.7822, -0.7167] },
      properties: { name: "Port-Gentil", population: 144000, capital: false, province: "Ogooué-Maritime" } },
    { type: "Feature", id: "FCV-CITY", geometry: { type: "Point", coordinates: [13.5897, -1.6331] },
      properties: { name: "Franceville", population: 110000, capital: false, province: "Haut-Ogooué" } },
    { type: "Feature", id: "OYE-CITY", geometry: { type: "Point", coordinates: [11.5813, 1.5431] },
      properties: { name: "Oyem", population: 52000, capital: false, province: "Woleu-Ntem" } },
    { type: "Feature", id: "LBQ-CITY", geometry: { type: "Point", coordinates: [10.2458, -0.7044] },
      properties: { name: "Lambaréné", population: 24000, capital: false, province: "Moyen-Ogooué" } },
    { type: "Feature", id: "MDA-CITY", geometry: { type: "Point", coordinates: [13.2167, -1.5333] },
      properties: { name: "Moanda", population: 46000, capital: false, province: "Haut-Ogooué" } },
    { type: "Feature", id: "MUI-CITY", geometry: { type: "Point", coordinates: [11.0569, -1.8666] },
      properties: { name: "Mouila", population: 22000, capital: false, province: "Ngounié" } },
    { type: "Feature", id: "TCH-CITY", geometry: { type: "Point", coordinates: [11.0, -2.8] },
      properties: { name: "Tchibanga", population: 15000, capital: false, province: "Nyanga" } },
    { type: "Feature", id: "MKU-CITY", geometry: { type: "Point", coordinates: [12.8908, 0.5792] },
      properties: { name: "Makokou", population: 16000, capital: false, province: "Ogooué-Ivindo" } },
    { type: "Feature", id: "BTM-CITY", geometry: { type: "Point", coordinates: [11.4902, 2.0833] },
      properties: { name: "Bitam", population: 20000, capital: false, province: "Woleu-Ntem" } },
  ],
};

const PIPELINES_GEOJSON: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", id: "pip-1",
      geometry: { type: "LineString", coordinates: [[8.70, -0.60], [9.0, -0.5], [9.50, -0.30], [9.88, -0.72]] },
      properties: { name: "Pipeline Cap Lopez – Owendo", fluid: "Pétrole brut", length_km: 150, operator: "PERENCO" } },
    { type: "Feature", id: "pip-2",
      geometry: { type: "LineString", coordinates: [[9.88, -0.72], [10.5, -0.9], [11.2, -1.4]] },
      properties: { name: "Pipeline Gaz-Condensats Sud", fluid: "Gaz naturel", length_km: 180, operator: "Gabon LNG" } },
  ],
};

const POWERLINES_GEOJSON: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", id: "pwl-1",
      geometry: { type: "LineString", coordinates: [[10.15, 0.31], [9.75, 0.42], [9.4673, 0.3901]] },
      properties: { name: "Kinguélé – Libreville", voltage_kv: 225, status: "operational" } },
    { type: "Feature", id: "pwl-2",
      geometry: { type: "LineString", coordinates: [[10.24, 0.50], [10.15, 0.31]] },
      properties: { name: "Tchimbélé – Kinguélé", voltage_kv: 225, status: "operational" } },
    { type: "Feature", id: "pwl-3",
      geometry: { type: "LineString", coordinates: [[13.68, -1.53], [13.2167, -1.5333], [11.5, -1.0], [10.5, -0.9]] },
      properties: { name: "Ligne Transgabonaise (HT)", voltage_kv: 110, status: "operational" } },
  ],
};

const POWERPLANTS_GEOJSON: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", id: "pp-1", geometry: { type: "Point", coordinates: [10.15, 0.31] },
      properties: { name: "Kinguélé", type: "Hydraulique", capacity_mw: 57, status: "operational" } },
    { type: "Feature", id: "pp-2", geometry: { type: "Point", coordinates: [10.24, 0.50] },
      properties: { name: "Tchimbélé", type: "Hydraulique", capacity_mw: 68, status: "operational" } },
    { type: "Feature", id: "pp-3", geometry: { type: "Point", coordinates: [8.78, -0.72] },
      properties: { name: "Port-Gentil (thermique)", type: "Thermique", capacity_mw: 80, status: "operational" } },
    { type: "Feature", id: "pp-4", geometry: { type: "Point", coordinates: [13.68, -1.53] },
      properties: { name: "Poubara (FE)", type: "Hydraulique", capacity_mw: 160, status: "operational" } },
  ],
};

const SECONDARY_ROADS_GEOJSON: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", id: "rn3",
      geometry: { type: "LineString", coordinates: [[9.4673, 0.3901], [9.88, -0.72], [10.2458, -0.7044]] },
      properties: { name: "RN3 Libreville–Lambaréné", type: "road_secondary" } },
    { type: "Feature", id: "rn4",
      geometry: { type: "LineString", coordinates: [[10.2458, -0.7044], [11.0569, -1.8666], [11.0, -2.8]] },
      properties: { name: "RN4 Lambaréné–Tchibanga", type: "road_secondary" } },
    { type: "Feature", id: "rn6",
      geometry: { type: "LineString", coordinates: [[11.5, -1.0], [12.0, -0.5], [12.5, -0.1], [12.8908, 0.5792]] },
      properties: { name: "RN6 vers Makokou", type: "road_secondary" } },
    { type: "Feature", id: "rn7",
      geometry: { type: "LineString", coordinates: [[11.5813, 1.5431], [11.4902, 2.0833]] },
      properties: { name: "RN7 Oyem–Bitam", type: "road_secondary" } },
  ],
};

const INFRA_STATIC: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", id: "INFRA-001", geometry: { type: "Point", coordinates: [13.2167, -1.5333] },
      properties: { name: "Chemin de fer COMILOG", type: "railway", status: "operational",
        description: "Ligne ferroviaire reliant Moanda au port d'Owendo", length_km: 649, color: "#1E40AF", icon: "🚂" } },
    { type: "Feature", id: "INFRA-002", geometry: { type: "Point", coordinates: [9.5097, 0.2961] },
      properties: { name: "Port minéralier d'Owendo", type: "port", status: "operational",
        description: "Terminal portuaire spécialisé dans l'export de minerais", color: "#0D9488", icon: "⚓" } },
    { type: "Feature", id: "INFRA-003", geometry: { type: "Point", coordinates: [11.6, 0.4] },
      properties: { name: "Route nationale N3", type: "road", status: "operational",
        description: "Axe routier principal vers les zones minières du nord", length_km: 450, color: "#64748B", icon: "🛣️" } },
    { type: "Feature", id: "INFRA-004", geometry: { type: "Point", coordinates: [9.88, -0.72] },
      properties: { name: "Pipeline Gaz-Condensats", type: "pipeline", status: "operational",
        description: "Pipeline de transport de gaz naturel et condensats", length_km: 180, color: "#3B82F6", icon: "⛽" } },
    { type: "Feature", id: "INFRA-005", geometry: { type: "Point", coordinates: [13.58, -1.63] },
      properties: { name: "Terminal minéralier Franceville", type: "port", status: "operational",
        description: "Terminal de chargement du manganèse", color: "#0D9488", icon: "⚓" } },
    { type: "Feature", id: "INFRA-006", geometry: { type: "Point", coordinates: [9.52, 0.28] },
      properties: { name: "Gare d'Owendo", type: "railway", status: "operational",
        description: "Tête de ligne du chemin de fer transgabonais", color: "#1E40AF", icon: "🚉" } },
  ],
};

// ── Coord helpers ─────────────────────────────────────────────────────────────
const hasValidCoords = (coords: unknown): coords is [number, number] =>
  Array.isArray(coords) && coords.length >= 2 &&
  typeof coords[0] === "number" && typeof coords[1] === "number" &&
  Number.isFinite(coords[0]) && Number.isFinite(coords[1]) &&
  (coords[0] !== 0 || coords[1] !== 0);

const toLngLat = (coords: [number, number]): [number, number] => [coords[1], coords[0]];

const isFeatureCollection = (d: unknown): d is GeoJSON.FeatureCollection =>
  Boolean(d) && typeof d === "object" &&
  (d as GeoJSON.FeatureCollection).type === "FeatureCollection" &&
  Array.isArray((d as GeoJSON.FeatureCollection).features);

const normalizeRoutesGeoJSON = (geo: GeoJSON.FeatureCollection): GeoJSON.FeatureCollection => ({
  type: "FeatureCollection",
  features: geo.features
    .filter(f => f.geometry?.type === "LineString")
    .map(f => {
      const props = (f.properties ?? {}) as Record<string, unknown>;
      const type = String(props.type ?? "road").toLowerCase();
      return { ...f, properties: { ...props, type, layerType: type === "railway" ? "rail" : "route" } };
    }),
});

const extractRailGeoJSON = (geo: GeoJSON.FeatureCollection): GeoJSON.FeatureCollection => ({
  type: "FeatureCollection",
  features: normalizeRoutesGeoJSON(geo).features.filter(f => {
    const props = (f.properties ?? {}) as Record<string, unknown>;
    return String(props.type ?? "").toLowerCase() === "railway";
  }),
});

// ── GeoJSON builders ──────────────────────────────────────────────────────────
const toDepositGeoJSON = (items: Deposit[]): GeoJSON.FeatureCollection => ({
  type: "FeatureCollection",
  features: items
    .filter(d => {
      if (!hasValidCoords(d.coordinates)) {
        if (import.meta.env.DEV)
          console.warn(`[MiningMap] Dépôt sans coordonnées ignoré: "${d.name}"`, d.coordinates);
        return false;
      }
      return true;
    })
    .map(d => ({
      type: "Feature", id: d.id,
      geometry: { type: "Point", coordinates: toLngLat(d.coordinates) },
      properties: {
        id: d.id, name: d.name, substance: d.substance, status: d.status,
        reserves: d.reserves, company: d.company, province: d.province,
        description: d.description, discovery_date: d.discovery_date,
        color: substanceColor(d.substance),
      },
    })),
});

const toInfraGeoJSON = (items: Infrastructure[]): GeoJSON.FeatureCollection => ({
  type: "FeatureCollection",
  features: items
    .filter(i => {
      if (!hasValidCoords(i.coordinates)) {
        if (import.meta.env.DEV)
          console.warn(`[MiningMap] Infrastructure sans coordonnées ignorée: "${i.name}"`, i.coordinates);
        return false;
      }
      return true;
    })
    .map(i => ({
      type: "Feature", id: i.id,
      geometry: { type: "Point", coordinates: toLngLat(i.coordinates) },
      properties: {
        name: i.name, type: i.type, status: i.status,
        description: i.description, length_km: i.length_km ?? null,
        color: INFRA_COLORS[i.type] ?? "#64748B",
      },
    })),
});

// ── Premium popup HTML ────────────────────────────────────────────────────────
const statusConfig: Record<string, { bg: string; text: string; label: string; dot: string }> = {
  active:             { bg: "rgba(21,128,61,0.25)",  text: "#4ADE80", label: "Actif",          dot: "#22C55E" },
  operational:        { bg: "rgba(21,128,61,0.25)",  text: "#4ADE80", label: "Opérationnel",   dot: "#22C55E" },
  exploration:        { bg: "rgba(180,83,9,0.25)",   text: "#FCD34D", label: "Exploration",    dot: "#F59E0B" },
  under_construction: { bg: "rgba(180,83,9,0.25)",   text: "#FCD34D", label: "En construction",dot: "#F59E0B" },
  closed:             { bg: "rgba(153,27,27,0.25)",  text: "#FCA5A5", label: "Fermé",          dot: "#EF4444" },
  planned:            { bg: "rgba(29,78,216,0.25)",  text: "#93C5FD", label: "Planifié",       dot: "#60A5FA" },
};

const statusBadge = (s: string) => {
  const cfg = statusConfig[s] ?? { bg: "rgba(71,85,105,0.3)", text: "#CBD5E1", label: s, dot: "#94A3B8" };
  return `<span style="
    display:inline-flex; align-items:center; gap:5px;
    padding:3px 10px; border-radius:999px; font-size:11px; font-weight:600;
    background:${cfg.bg}; color:${cfg.text};
    border: 1px solid ${cfg.text}33;
  ">
    <span style="width:6px;height:6px;border-radius:50%;background:${cfg.dot};flex-shrink:0;box-shadow:0 0 6px ${cfg.dot}"></span>
    ${cfg.label}
  </span>`;
};

const popupRow = (icon: string, label: string, value: string, color = "#94A3B8") =>
  `<div style="display:flex;align-items:flex-start;gap:8px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
    <span style="font-size:13px;flex-shrink:0;margin-top:1px;">${icon}</span>
    <span style="font-size:11px;color:#64748B;flex-shrink:0;min-width:70px;padding-top:1px;">${label}</span>
    <span style="font-size:12px;color:${color};font-weight:500;flex:1;word-break:break-word;">${value}</span>
  </div>`;

const buildDepositPopup = (p: Record<string, string>, accentColor: string): string => `
<div style="
  background:linear-gradient(145deg,rgba(15,23,42,0.97),rgba(30,41,59,0.97));
  backdrop-filter:blur(20px);
  border:1px solid rgba(255,255,255,0.1);
  border-radius:16px; overflow:hidden;
  min-width:270px; max-width:320px;
  box-shadow:0 32px 64px rgba(0,0,0,0.6),0 0 0 1px rgba(255,255,255,0.04);
  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;
">
  <div style="height:3px;background:linear-gradient(90deg,${accentColor},${accentColor}88,transparent);"></div>
  <div style="padding:14px 16px 12px;">
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:10px;">
      <div>
        <div style="font-size:10px;font-weight:600;letter-spacing:0.08em;color:${accentColor};text-transform:uppercase;margin-bottom:3px;">⛏ Gisement</div>
        <h3 style="margin:0;font-size:15px;font-weight:700;color:#F1F5F9;line-height:1.3;">${p.name ?? "N/A"}</h3>
      </div>
      ${statusBadge(p.status ?? "")}
    </div>
    <div>
      ${p.substance ? popupRow("🪨", "Substance", `<span style="color:${accentColor};font-weight:700;">${p.substance}</span>`, accentColor) : ""}
      ${p.company && p.company !== "N/A" ? popupRow("🏢", "Compagnie", p.company) : ""}
      ${p.province && p.province !== "N/A" ? popupRow("📍", "Province", p.province) : ""}
      ${p.reserves && p.reserves !== "Non precise" ? popupRow("📦", "Réserves", p.reserves, "#34D399") : ""}
      ${p.discovery_date && p.discovery_date !== "N/A" ? popupRow("📅", "Découvert", p.discovery_date) : ""}
    </div>
    ${p.description ? `<p style="margin:8px 0 0;font-size:11px;color:#475569;line-height:1.5;padding-top:8px;border-top:1px solid rgba(255,255,255,0.06);">${p.description}</p>` : ""}
  </div>
</div>`;

const buildInfraPopup = (p: Record<string, string>, accentColor: string): string => `
<div style="
  background:linear-gradient(145deg,rgba(15,23,42,0.97),rgba(30,41,59,0.97));
  backdrop-filter:blur(20px);
  border:1px solid rgba(255,255,255,0.1);
  border-radius:16px; overflow:hidden;
  min-width:240px; max-width:300px;
  box-shadow:0 24px 48px rgba(0,0,0,0.5);
  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;
">
  <div style="height:3px;background:linear-gradient(90deg,${accentColor},${accentColor}55,transparent);"></div>
  <div style="padding:14px 16px 12px;">
    <div style="font-size:10px;font-weight:600;letter-spacing:0.08em;color:${accentColor};text-transform:uppercase;margin-bottom:4px;">🏗 Infrastructure</div>
    <h3 style="margin:0 0 10px;font-size:14px;font-weight:700;color:#F1F5F9;">${p.name ?? "N/A"}</h3>
    ${popupRow("🔧", "Type", p.type ?? "N/A")}
    ${statusBadge(p.status ?? "")}
    ${p.length_km && p.length_km !== "null" ? popupRow("📏", "Longueur", `${p.length_km} km`) : ""}
    ${p.description ? `<p style="margin:8px 0 0;font-size:11px;color:#475569;line-height:1.5;">${p.description}</p>` : ""}
  </div>
</div>`;

const buildZonePopup = (p: Record<string, string>, accentColor: string): string => `
<div style="
  background:linear-gradient(145deg,rgba(15,23,42,0.97),rgba(30,41,59,0.97));
  border:1px solid rgba(255,255,255,0.1);
  border-radius:14px; overflow:hidden;
  min-width:210px;
  box-shadow:0 20px 40px rgba(0,0,0,0.5);
  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;
">
  <div style="height:3px;background:linear-gradient(90deg,${accentColor},transparent);"></div>
  <div style="padding:12px 14px 10px;">
    <div style="font-size:10px;color:${accentColor};font-weight:600;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">🗺 Zone minière</div>
    <h3 style="margin:0 0 8px;font-size:14px;font-weight:700;color:#F1F5F9;">${p.name}</h3>
    <div style="font-size:12px;color:#94A3B8;">Ressource principale : <strong style="color:${accentColor}">${p.type ?? "N/A"}</strong></div>
  </div>
</div>`;

const buildRoutePopup = (p: Record<string, string>, accentColor: string): string => `
<div style="
  background:rgba(15,23,42,0.95);
  border:1px solid rgba(255,255,255,0.08);
  border-radius:12px; overflow:hidden;
  min-width:180px;
  box-shadow:0 16px 32px rgba(0,0,0,0.5);
  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;
">
  <div style="height:3px;background:${accentColor};"></div>
  <div style="padding:12px 14px 10px;">
    <div style="font-size:10px;color:${accentColor};font-weight:600;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">
      ${p.type === "railway" ? "🚂 Chemin de fer" : "🛣 Route"}
    </div>
    <h3 style="margin:0 0 6px;font-size:13px;font-weight:700;color:#F1F5F9;">${p.name ?? "N/A"}</h3>
    ${p.length_km && p.length_km !== "null" ? `<div style="font-size:11px;color:#64748B;">📏 ${p.length_km} km</div>` : ""}
  </div>
</div>`;

const buildAirportPopup = (p: Record<string, string>): string => `
<div style="background:rgba(15,23,42,0.95);border:1px solid rgba(96,165,250,0.3);border-radius:14px;overflow:hidden;min-width:200px;max-width:270px;box-shadow:0 20px 40px rgba(0,0,0,0.5);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;">
  <div style="height:3px;background:linear-gradient(90deg,#60A5FA,#3B82F6,transparent);"></div>
  <div style="padding:12px 14px 10px;">
    <div style="font-size:10px;color:#60A5FA;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">✈ Aéroport</div>
    <h3 style="margin:0 0 8px;font-size:13px;font-weight:700;color:#F1F5F9;">${p.name ?? "N/A"}</h3>
    ${p.code ? popupRow("🛂", "Code OACI", p.code, "#60A5FA") : ""}
    ${p.type ? popupRow("🏷", "Catégorie", p.type === "international" ? "International" : "Régional") : ""}
    ${p.runway_m && p.runway_m !== "null" ? popupRow("📏", "Piste", `${p.runway_m} m`) : ""}
  </div>
</div>`;

const buildSeaportPopup = (p: Record<string, string>): string => `
<div style="background:rgba(15,23,42,0.95);border:1px solid rgba(20,184,166,0.3);border-radius:14px;overflow:hidden;min-width:200px;max-width:270px;box-shadow:0 20px 40px rgba(0,0,0,0.5);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;">
  <div style="height:3px;background:linear-gradient(90deg,#14B8A6,#0D9488,transparent);"></div>
  <div style="padding:12px 14px 10px;">
    <div style="font-size:10px;color:#14B8A6;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">⚓ Port maritime</div>
    <h3 style="margin:0 0 8px;font-size:13px;font-weight:700;color:#F1F5F9;">${p.name ?? "N/A"}</h3>
    ${p.type ? popupRow("🚢", "Type", p.type, "#14B8A6") : ""}
    ${p.capacity_mt && p.capacity_mt !== "null" ? popupRow("📦", "Capacité", `${p.capacity_mt} Mt/an`) : ""}
    ${statusBadge(p.status ?? "")}
  </div>
</div>`;

const buildCityPopup = (p: Record<string, string>): string => `
<div style="background:rgba(15,23,42,0.95);border:1px solid rgba(248,250,252,0.15);border-radius:14px;overflow:hidden;min-width:200px;max-width:270px;box-shadow:0 20px 40px rgba(0,0,0,0.5);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;">
  <div style="height:3px;background:${p.capital === "true" ? "linear-gradient(90deg,#F59E0B,#D97706,transparent)" : "linear-gradient(90deg,#94A3B8,#64748B,transparent)"};"></div>
  <div style="padding:12px 14px 10px;">
    <div style="font-size:10px;color:${p.capital === "true" ? "#F59E0B" : "#94A3B8"};font-weight:600;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">${p.capital === "true" ? "★ Capitale" : "🏙 Ville"}</div>
    <h3 style="margin:0 0 8px;font-size:13px;font-weight:700;color:#F1F5F9;">${p.name ?? "N/A"}</h3>
    ${p.province ? popupRow("📍", "Province", p.province) : ""}
    ${p.population && p.population !== "null" ? popupRow("👥", "Population", Number(p.population).toLocaleString("fr-FR") + " hab.") : ""}
  </div>
</div>`;

const buildLineFeaturePopup = (p: Record<string, string>, icon: string, title: string, accentColor: string): string => `
<div style="background:rgba(15,23,42,0.95);border:1px solid ${accentColor}33;border-radius:12px;overflow:hidden;min-width:190px;max-width:260px;box-shadow:0 16px 32px rgba(0,0,0,0.5);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;">
  <div style="height:3px;background:${accentColor};"></div>
  <div style="padding:12px 14px 10px;">
    <div style="font-size:10px;color:${accentColor};font-weight:600;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">${icon} ${title}</div>
    <h3 style="margin:0 0 8px;font-size:13px;font-weight:700;color:#F1F5F9;">${p.name ?? "N/A"}</h3>
    ${p.fluid ? popupRow("💧", "Fluide", p.fluid, accentColor) : ""}
    ${p.voltage_kv && p.voltage_kv !== "null" ? popupRow("⚡", "Tension", `${p.voltage_kv} kV`, accentColor) : ""}
    ${p.length_km && p.length_km !== "null" ? popupRow("📏", "Longueur", `${p.length_km} km`) : ""}
    ${p.operator ? popupRow("🏢", "Opérateur", p.operator) : ""}
    ${p.status ? statusBadge(p.status) : ""}
  </div>
</div>`;

const buildPowerPlantPopup = (p: Record<string, string>): string => `
<div style="background:rgba(15,23,42,0.95);border:1px solid rgba(251,191,36,0.25);border-radius:14px;overflow:hidden;min-width:200px;max-width:270px;box-shadow:0 20px 40px rgba(0,0,0,0.5);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;">
  <div style="height:3px;background:linear-gradient(90deg,#FBBF24,#D97706,transparent);"></div>
  <div style="padding:12px 14px 10px;">
    <div style="font-size:10px;color:#FBBF24;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">⚡ Centrale électrique</div>
    <h3 style="margin:0 0 8px;font-size:13px;font-weight:700;color:#F1F5F9;">${p.name ?? "N/A"}</h3>
    ${p.type ? popupRow("🔧", "Type", p.type, "#FBBF24") : ""}
    ${p.capacity_mw && p.capacity_mw !== "null" ? popupRow("⚡", "Puissance", `${p.capacity_mw} MW`, "#FBBF24") : ""}
    ${statusBadge(p.status ?? "")}
  </div>
</div>`;

const buildPermisPopup = (
  p: Record<string, string>,
  layerLabel: string,
  accentColor: string,
): string => {
  const mainName = p.name ?? p.NOM ?? p.nom ?? p.TITRE ?? p.titre ?? p.id ?? "N/A";
  const entries = Object.entries(p)
    .filter(([k]) => !["color", "id"].includes(k.toLowerCase()))
    .slice(0, 6);
  return `<div style="
    background:linear-gradient(145deg,rgba(15,23,42,0.97),rgba(30,41,59,0.97));
    border:1px solid rgba(255,255,255,0.1);
    border-radius:14px; overflow:hidden;
    min-width:230px; max-width:300px;
    box-shadow:0 24px 48px rgba(0,0,0,0.55);
    font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;
  ">
    <div style="height:3px;background:linear-gradient(90deg,${accentColor},${accentColor}55,transparent);"></div>
    <div style="padding:14px 16px 12px;">
      <div style="font-size:10px;font-weight:600;letter-spacing:0.08em;color:${accentColor};text-transform:uppercase;margin-bottom:4px;">📋 ${layerLabel}</div>
      <h3 style="margin:0 0 10px;font-size:14px;font-weight:700;color:#F1F5F9;">${mainName}</h3>
      ${entries.map(([k, v]) => popupRow("•", k, String(v ?? "N/A"))).join("")}
    </div>
  </div>`;
};

const buildIndicesMinierPopup = (p: Record<string, string>): string => {
  const mainName = p.name ?? p.NOM ?? p.nom ?? p.substance ?? p.SUBSTANCE ?? p.id ?? "N/A";
  const entries = Object.entries(p)
    .filter(([k]) => !["color", "id"].includes(k.toLowerCase()))
    .slice(0, 6);
  return `<div style="
    background:linear-gradient(145deg,rgba(15,23,42,0.97),rgba(30,41,59,0.97));
    border:1px solid rgba(168,85,247,0.25);
    border-radius:14px; overflow:hidden;
    min-width:230px; max-width:300px;
    box-shadow:0 24px 48px rgba(0,0,0,0.55);
    font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;
  ">
    <div style="height:3px;background:linear-gradient(90deg,#A855F7,#7C3AED55,transparent);"></div>
    <div style="padding:14px 16px 12px;">
      <div style="font-size:10px;font-weight:600;letter-spacing:0.08em;color:#A855F7;text-transform:uppercase;margin-bottom:4px;">🔮 Indice minier Gabon</div>
      <h3 style="margin:0 0 10px;font-size:14px;font-weight:700;color:#F1F5F9;">${mainName}</h3>
      ${entries.map(([k, v]) => popupRow("•", k, String(v ?? "N/A"))).join("")}
    </div>
  </div>`;
};

// ── Layer toggle map ──────────────────────────────────────────────────────────
const TOGGLE_TO_LAYERS: Record<string, string[]> = {
  deposits:       [LYR.depositsGlow, LYR.depositsHalo, LYR.deposits, LYR.depositsPulse, LYR.depositsSelected, LYR.depositsLabel, LYR.clusterBg, LYR.clusterCount],
  infrastructure: [LYR.infrastructure, LYR.infraLabel],
  miningZones:    [LYR.miningZonesFill, LYR.miningZonesHover, LYR.miningZonesLine],
  railway:        [LYR.railway, LYR.railwayCasing],
  roads:          [LYR.roads, LYR.roadsCasing],
  boundary:       [LYR.boundary],
  airports:       [LYR.airports, LYR.airportsLabel],
  seaports:       [LYR.seaports, LYR.seaportsLabel],
  cities:         [LYR.cities, LYR.citiesLabel],
  pipelines:      [LYR.pipelines],
  powerlines:     [LYR.powerlines],
  powerplants:    [LYR.powerplants, LYR.powerplantsLabel],
  secRoads:       [LYR.secRoads, LYR.secRoadsCasing],
  permis1:        [LYR.permis1Fill, LYR.permis1Line],
  permis2:        [LYR.permis2Fill, LYR.permis2Line],
  indicesMinier:  [LYR.indicesMinierFill, LYR.indicesMinierLine, LYR.indicesMinierPoint],
};

// ── Props ─────────────────────────────────────────────────────────────────────
export interface MiningMapProps {
  mapType?: string;
  deposits?: Deposit[];
  infrastructure?: Infrastructure[];
  activeLayers?: string[];
  loading?: boolean;
  highlightDepositId?: string | null;
  onMapReady?: () => void;
  permis1GeoJSON?: GeoJSON.FeatureCollection;
  permis2GeoJSON?: GeoJSON.FeatureCollection;
  indicesMinierGeoJSON?: GeoJSON.FeatureCollection;
}

// ── Component ─────────────────────────────────────────────────────────────────
const EMPTY_FC: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };

export function MiningMap({
  mapType = "light",
  deposits  = [],
  infrastructure = [],
  activeLayers,
  loading = false,
  highlightDepositId = null,
  permis1GeoJSON,
  permis2GeoJSON,
  indicesMinierGeoJSON,
}: MiningMapProps) {
  const mapRef    = useRef<HTMLDivElement>(null);
  const mapInst   = useRef<mapboxgl.Map | null>(null);
  const sourcesOk = useRef(false);
  const hoveredZoneId = useRef<string | number | null>(null);
  const layerBindingsRef = useRef<Array<{
    event: "click" | "mouseenter" | "mouseleave" | "mousemove";
    layerId: string;
    handler: (e: mapboxgl.MapLayerMouseEvent) => void;
  }>>([]);
  const [mapError, setMapError] = useState<string | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  const depositsRef       = useRef<Deposit[]>(deposits);
  const infraRef          = useRef<Infrastructure[]>(infrastructure);
  const activeLayersRef   = useRef<string[] | undefined>(activeLayers);
  const permis1Ref        = useRef<GeoJSON.FeatureCollection>(EMPTY_FC);
  const permis2Ref        = useRef<GeoJSON.FeatureCollection>(EMPTY_FC);
  const indicesMinierRef  = useRef<GeoJSON.FeatureCollection>(EMPTY_FC);

  depositsRef.current     = deposits;
  infraRef.current        = infrastructure;
  activeLayersRef.current = activeLayers;
  if (permis1GeoJSON)       permis1Ref.current       = permis1GeoJSON;
  if (permis2GeoJSON)       permis2Ref.current       = permis2GeoJSON;
  if (indicesMinierGeoJSON) indicesMinierRef.current = indicesMinierGeoJSON;

  const vis = (key: string) => {
    const al = activeLayersRef.current;
    return (!al || al.includes(key)) ? "visible" as const : "none" as const;
  };

  const removeLayerBindings = (map: mapboxgl.Map) => {
    for (const { event, layerId, handler } of layerBindingsRef.current) {
      try { map.off(event, layerId, handler); } catch { /* ignore */ }
    }
    layerBindingsRef.current = [];
  };

  const bindLayerEvent = (
    map: mapboxgl.Map,
    event: "click" | "mouseenter" | "mouseleave" | "mousemove",
    layerId: string,
    handler: (e: mapboxgl.MapLayerMouseEvent) => void,
  ) => {
    if (!map.getLayer(layerId)) return;
    map.on(event, layerId, handler);
    layerBindingsRef.current.push({ event, layerId, handler });
  };

  // ── Zones ─────────────────────────────────────────────────────────────────
  const addZonesLayers = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.miningZones))
      map.addSource(SRC.miningZones, { type: "geojson", data: MINING_ZONES });

    if (!map.getLayer(LYR.miningZonesFill))
      map.addLayer({
        id: LYR.miningZonesFill, type: "fill", source: SRC.miningZones,
        layout: { visibility: vis("miningZones") },
        paint: {
          "fill-color": ["get", "color"],
          "fill-opacity": ["case", ["boolean", ["feature-state", "hover"], false], 0.35, 0.15],
          "fill-antialias": true,
        },
      });

    if (!map.getLayer(LYR.miningZonesHover))
      map.addLayer({
        id: LYR.miningZonesHover, type: "fill", source: SRC.miningZones,
        filter: ["==", ["id"], ""],
        layout: { visibility: vis("miningZones") },
        paint: { "fill-color": ["get", "color"], "fill-opacity": 0.35 },
      });

    if (!map.getLayer(LYR.miningZonesLine))
      map.addLayer({
        id: LYR.miningZonesLine, type: "line", source: SRC.miningZones,
        layout: { visibility: vis("miningZones") },
        paint: {
          "line-color": ["get", "color"],
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 1.5, 10, 3],
          "line-opacity": 0.85,
          "line-dasharray": [4, 2],
        },
      });
  };

  // ── Boundary ──────────────────────────────────────────────────────────────
  const addBoundary = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.boundary))
      map.addSource(SRC.boundary, { type: "geojson", data: GABON_BOUNDARY });

    if (!map.getLayer(LYR.boundary))
      map.addLayer({
        id: LYR.boundary, type: "line", source: SRC.boundary,
        layout: { visibility: vis("boundary") },
        paint: {
          "line-color": "#F59E0B",
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 1.5, 8, 2.5],
          "line-dasharray": [6, 3],
          "line-opacity": 0.8,
        },
      });
  };

  // ── Routes ────────────────────────────────────────────────────────────────
  const addRoutesLayers = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.routes))
      map.addSource(SRC.routes, { type: "geojson", data: normalizeRoutesGeoJSON(ROUTES_GEOJSON) });
    if (!map.getSource(SRC.rail))
      map.addSource(SRC.rail, { type: "geojson", data: extractRailGeoJSON(ROUTES_GEOJSON) });

    // Road casing (outline) for depth
    if (!map.getLayer(LYR.roadsCasing))
      map.addLayer({
        id: LYR.roadsCasing, type: "line", source: SRC.routes,
        filter: ["==", ["get", "type"], "road"],
        layout: { visibility: vis("roads"), "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#FFFFFF",
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 3.5, 10, 6],
          "line-opacity": 0.25,
        },
      });

    if (!map.getLayer(LYR.roads))
      map.addLayer({
        id: LYR.roads, type: "line", source: SRC.routes,
        filter: ["==", ["get", "type"], "road"],
        layout: { visibility: vis("roads"), "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#94A3B8",
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 2, 10, 4],
          "line-opacity": 0.9,
        },
      });

    // Railway casing
    if (!map.getLayer(LYR.railwayCasing))
      map.addLayer({
        id: LYR.railwayCasing, type: "line", source: SRC.rail,
        layout: { visibility: vis("railway"), "line-join": "round", "line-cap": "butt" },
        paint: {
          "line-color": "#1E40AF",
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 4, 10, 7],
          "line-opacity": 0.2,
        },
      });

    if (!map.getLayer(LYR.railway))
      map.addLayer({
        id: LYR.railway, type: "line", source: SRC.rail,
        layout: { visibility: vis("railway"), "line-join": "round", "line-cap": "butt" },
        paint: {
          "line-color": "#3B82F6",
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 2.5, 10, 4.5],
          "line-dasharray": [7, 3],
          "line-opacity": 0.95,
        },
      });
  };

  // ── Infrastructure ────────────────────────────────────────────────────────
  const addInfraLayer = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.infrastructure))
      map.addSource(SRC.infrastructure, { type: "geojson", data: INFRA_STATIC });

    if (!map.getLayer(LYR.infrastructure))
      map.addLayer({
        id: LYR.infrastructure, type: "circle", source: SRC.infrastructure,
        layout: { visibility: vis("infrastructure") },
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 7, 8, 11, 12, 15],
          "circle-color": ["get", "color"],
          "circle-stroke-width": 2.5,
          "circle-stroke-color": "#FFFFFF",
          "circle-opacity": 0.92,
          "circle-stroke-opacity": 0.8,
        },
      });

    if (!map.getLayer(LYR.infraLabel))
      map.addLayer({
        id: LYR.infraLabel, type: "symbol", source: SRC.infrastructure,
        minzoom: 7,
        layout: {
          visibility: vis("infrastructure"),
          "text-field": ["get", "name"],
          "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 7, 10, 12, 12],
          "text-offset": [0, 1.8],
          "text-anchor": "top",
          "text-max-width": 10,
        },
        paint: {
          "text-color": "#1E293B",
          "text-halo-color": "rgba(255,255,255,0.95)",
          "text-halo-width": 2,
          "text-halo-blur": 0.5,
        },
      });
  };

  // ── Secondary roads ───────────────────────────────────────────────────────
  const addSecondaryRoadsLayer = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.secRoads))
      map.addSource(SRC.secRoads, { type: "geojson", data: SECONDARY_ROADS_GEOJSON });

    if (!map.getLayer(LYR.secRoadsCasing))
      map.addLayer({
        id: LYR.secRoadsCasing, type: "line", source: SRC.secRoads,
        layout: { visibility: vis("secRoads"), "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#FFFFFF",
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 2.5, 10, 5],
          "line-opacity": 0.18,
        },
      });

    if (!map.getLayer(LYR.secRoads))
      map.addLayer({
        id: LYR.secRoads, type: "line", source: SRC.secRoads,
        layout: { visibility: vis("secRoads"), "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#CBD5E1",
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 1.2, 10, 2.8],
          "line-opacity": 0.8,
          "line-dasharray": [3, 2],
        },
      });
  };

  // ── Pipelines ─────────────────────────────────────────────────────────────
  const addPipelinesLayer = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.pipelines))
      map.addSource(SRC.pipelines, { type: "geojson", data: PIPELINES_GEOJSON });

    if (!map.getLayer(LYR.pipelines))
      map.addLayer({
        id: LYR.pipelines, type: "line", source: SRC.pipelines,
        layout: { visibility: vis("pipelines"), "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#F97316",
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 2, 10, 4],
          "line-opacity": 0.88,
          "line-dasharray": [5, 2],
        },
      });
  };

  // ── Power lines ───────────────────────────────────────────────────────────
  const addPowerlinesLayer = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.powerlines))
      map.addSource(SRC.powerlines, { type: "geojson", data: POWERLINES_GEOJSON });

    if (!map.getLayer(LYR.powerlines))
      map.addLayer({
        id: LYR.powerlines, type: "line", source: SRC.powerlines,
        layout: { visibility: vis("powerlines"), "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#EAB308",
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 1.5, 10, 2.5],
          "line-opacity": 0.85,
          "line-dasharray": [2, 3],
        },
      });
  };

  // ── Power plants ──────────────────────────────────────────────────────────
  const addPowerPlantsLayer = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.powerplants))
      map.addSource(SRC.powerplants, { type: "geojson", data: POWERPLANTS_GEOJSON });

    if (!map.getLayer(LYR.powerplants))
      map.addLayer({
        id: LYR.powerplants, type: "circle", source: SRC.powerplants,
        layout: { visibility: vis("powerplants") },
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 6, 8, 10, 12, 13],
          "circle-color": "#FBBF24",
          "circle-stroke-width": 2,
          "circle-stroke-color": "#FFFFFF",
          "circle-opacity": 0.9,
          "circle-stroke-opacity": 0.8,
        },
      });

    if (!map.getLayer(LYR.powerplantsLabel))
      map.addLayer({
        id: LYR.powerplantsLabel, type: "symbol", source: SRC.powerplants,
        minzoom: 7,
        layout: {
          visibility: vis("powerplants"),
          "text-field": ["get", "name"],
          "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 7, 9, 12, 11],
          "text-offset": [0, 1.8],
          "text-anchor": "top",
          "text-max-width": 10,
        },
        paint: {
          "text-color": "#1E293B",
          "text-halo-color": "rgba(255,255,255,0.95)",
          "text-halo-width": 2,
          "text-halo-blur": 0.5,
        },
      });
  };

  // ── Airports ──────────────────────────────────────────────────────────────
  const addAirportsLayer = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.airports))
      map.addSource(SRC.airports, { type: "geojson", data: AIRPORTS_GEOJSON });

    if (!map.getLayer(LYR.airports))
      map.addLayer({
        id: LYR.airports, type: "circle", source: SRC.airports,
        layout: { visibility: vis("airports") },
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 5, 8, 8, 12, 11],
          "circle-color": "#60A5FA",
          "circle-stroke-width": 2,
          "circle-stroke-color": "#FFFFFF",
          "circle-opacity": 0.92,
          "circle-stroke-opacity": 0.85,
        },
      });

    if (!map.getLayer(LYR.airportsLabel))
      map.addLayer({
        id: LYR.airportsLabel, type: "symbol", source: SRC.airports,
        minzoom: 6,
        layout: {
          visibility: vis("airports"),
          "text-field": ["concat", "✈ ", ["get", "name"]],
          "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 6, 9, 12, 11],
          "text-offset": [0, 1.8],
          "text-anchor": "top",
          "text-max-width": 10,
        },
        paint: {
          "text-color": "#1E3A5F",
          "text-halo-color": "rgba(255,255,255,0.95)",
          "text-halo-width": 2,
          "text-halo-blur": 0.5,
        },
      });
  };

  // ── Seaports ──────────────────────────────────────────────────────────────
  const addSeaportsLayer = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.seaports))
      map.addSource(SRC.seaports, { type: "geojson", data: SEAPORTS_GEOJSON });

    if (!map.getLayer(LYR.seaports))
      map.addLayer({
        id: LYR.seaports, type: "circle", source: SRC.seaports,
        layout: { visibility: vis("seaports") },
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 6, 8, 9, 12, 12],
          "circle-color": "#14B8A6",
          "circle-stroke-width": 2.5,
          "circle-stroke-color": "#FFFFFF",
          "circle-opacity": 0.92,
          "circle-stroke-opacity": 0.85,
        },
      });

    if (!map.getLayer(LYR.seaportsLabel))
      map.addLayer({
        id: LYR.seaportsLabel, type: "symbol", source: SRC.seaports,
        minzoom: 6,
        layout: {
          visibility: vis("seaports"),
          "text-field": ["concat", "⚓ ", ["get", "name"]],
          "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 6, 9, 12, 11],
          "text-offset": [0, 1.8],
          "text-anchor": "top",
          "text-max-width": 10,
        },
        paint: {
          "text-color": "#0F3A38",
          "text-halo-color": "rgba(255,255,255,0.95)",
          "text-halo-width": 2,
          "text-halo-blur": 0.5,
        },
      });
  };

  // ── Cities ────────────────────────────────────────────────────────────────
  const addCitiesLayer = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.cities))
      map.addSource(SRC.cities, { type: "geojson", data: CITIES_GEOJSON });

    if (!map.getLayer(LYR.cities))
      map.addLayer({
        id: LYR.cities, type: "circle", source: SRC.cities,
        layout: { visibility: vis("cities") },
        paint: {
          "circle-radius": [
            "interpolate", ["linear"], ["zoom"],
            4, ["case", ["get", "capital"], 8, 5],
            8, ["case", ["get", "capital"], 12, 8],
            12, ["case", ["get", "capital"], 15, 10],
          ],
          "circle-color": ["case", ["get", "capital"], "#F59E0B", "#94A3B8"],
          "circle-stroke-width": ["case", ["get", "capital"], 2.5, 1.5],
          "circle-stroke-color": "#FFFFFF",
          "circle-opacity": 0.85,
          "circle-stroke-opacity": 0.9,
        },
      });

    if (!map.getLayer(LYR.citiesLabel))
      map.addLayer({
        id: LYR.citiesLabel, type: "symbol", source: SRC.cities,
        minzoom: 5,
        layout: {
          visibility: vis("cities"),
          "text-field": ["get", "name"],
          "text-font": [
            "case",
            ["get", "capital"],
            ["literal", ["DIN Offc Pro Bold", "Arial Unicode MS Bold"]],
            ["literal", ["DIN Offc Pro Medium", "Arial Unicode MS Regular"]],
          ],
          "text-size": [
            "interpolate", ["linear"], ["zoom"],
            5, ["case", ["get", "capital"], 12, 9],
            10, ["case", ["get", "capital"], 15, 12],
          ],
          "text-offset": [0, 1.5],
          "text-anchor": "top",
          "text-max-width": 8,
        },
        paint: {
          "text-color": ["case", ["get", "capital"], "#92400E", "#374151"],
          "text-halo-color": "rgba(255,255,255,0.98)",
          "text-halo-width": 2.5,
          "text-halo-blur": 0.3,
        },
      });
  };

  // ── Deposits ──────────────────────────────────────────────────────────────
  const addGisementsLayers = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.depCluster))
      map.addSource(SRC.depCluster, {
        type: "geojson", data: { type: "FeatureCollection", features: [] },
        cluster: true, clusterMaxZoom: 9, clusterRadius: 55,
      });
    if (!map.getSource(SRC.deposits))
      map.addSource(SRC.deposits, { type: "geojson", data: { type: "FeatureCollection", features: [] } });

    // Cluster background
    if (!map.getLayer(LYR.clusterBg))
      map.addLayer({
        id: LYR.clusterBg, type: "circle", source: SRC.depCluster,
        filter: ["has", "point_count"],
        layout: { visibility: vis("deposits") },
        paint: {
          "circle-color": ["step", ["get", "point_count"], "#F59E0B", 10, "#D97706", 30, "#B45309"],
          "circle-radius": ["step", ["get", "point_count"], 24, 10, 32, 30, 40],
          "circle-opacity": 0.92,
          "circle-stroke-width": 3,
          "circle-stroke-color": "rgba(255,255,255,0.9)",
          "circle-stroke-opacity": 0.6,
        },
      });

    // Cluster count
    if (!map.getLayer(LYR.clusterCount))
      map.addLayer({
        id: LYR.clusterCount, type: "symbol", source: SRC.depCluster,
        filter: ["has", "point_count"],
        layout: {
          visibility: vis("deposits"),
          "text-field": "{point_count_abbreviated}",
          "text-font": ["DIN Offc Pro Bold", "Arial Unicode MS Bold"],
          "text-size": 13,
        },
        paint: { "text-color": "#FFFFFF" },
      });

    // Outer glow (large, very blurred)
    if (!map.getLayer(LYR.depositsGlow))
      map.addLayer({
        id: LYR.depositsGlow, type: "circle", source: SRC.deposits,
        layout: { visibility: vis("deposits") },
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 18, 8, 28, 12, 36],
          "circle-color": ["get", "color"],
          "circle-opacity": 0.08,
          "circle-blur": 1.5,
          "circle-stroke-width": 0,
        },
      });

    // Inner halo
    if (!map.getLayer(LYR.depositsHalo))
      map.addLayer({
        id: LYR.depositsHalo, type: "circle", source: SRC.deposits,
        layout: { visibility: vis("deposits") },
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 10, 8, 16, 12, 22],
          "circle-color": ["get", "color"],
          "circle-opacity": 0.2,
          "circle-blur": 0.8,
          "circle-stroke-width": 0,
        },
      });

    // Main deposit dot
    if (!map.getLayer(LYR.deposits))
      map.addLayer({
        id: LYR.deposits, type: "circle", source: SRC.deposits,
        layout: { visibility: vis("deposits") },
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 6, 8, 10, 12, 14],
          "circle-color": ["get", "color"],
          "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 4, 2, 10, 3],
          "circle-stroke-color": "rgba(255,255,255,0.9)",
          "circle-stroke-opacity": 0.85,
          "circle-opacity": ["case", ["boolean", ["feature-state", "hover"], false], 1, 0.88],
        },
      });

    // Pulse ring on selected
    if (!map.getLayer(LYR.depositsPulse))
      map.addLayer({
        id: LYR.depositsPulse, type: "circle", source: SRC.deposits,
        filter: ["==", ["get", "id"], ""],
        layout: { visibility: vis("deposits") },
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 16, 8, 22, 12, 28],
          "circle-color": "transparent",
          "circle-stroke-width": 2,
          "circle-stroke-color": ["get", "color"],
          "circle-stroke-opacity": 0.7,
          "circle-opacity": 0,
        },
      });

    // Selection ring
    if (!map.getLayer(LYR.depositsSelected))
      map.addLayer({
        id: LYR.depositsSelected, type: "circle", source: SRC.deposits,
        filter: ["==", ["get", "id"], ""],
        layout: { visibility: vis("deposits") },
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 12, 8, 18, 12, 24],
          "circle-color": "transparent",
          "circle-stroke-width": 3,
          "circle-stroke-color": "#FFFFFF",
          "circle-stroke-opacity": 0.95,
          "circle-opacity": 0,
        },
      });

    // Label
    if (!map.getLayer(LYR.depositsLabel))
      map.addLayer({
        id: LYR.depositsLabel, type: "symbol", source: SRC.deposits,
        minzoom: 8,
        layout: {
          visibility: vis("deposits"),
          "text-field": ["get", "name"],
          "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 8, 10, 12, 13],
          "text-offset": [0, 1.8],
          "text-anchor": "top",
          "text-max-width": 12,
        },
        paint: {
          "text-color": "#1E293B",
          "text-halo-color": "rgba(255,255,255,0.96)",
          "text-halo-width": 2.5,
          "text-halo-blur": 0.3,
        },
      });
  };

  // ── Permis 1 ──────────────────────────────────────────────────────────────
  const addPermis1Layer = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.permis1))
      map.addSource(SRC.permis1, { type: "geojson", data: permis1Ref.current });

    if (!map.getLayer(LYR.permis1Fill))
      map.addLayer({
        id: LYR.permis1Fill, type: "fill", source: SRC.permis1,
        filter: ["match", ["geometry-type"], ["Polygon", "MultiPolygon"], true, false],
        layout: { visibility: vis("permis1") },
        paint: {
          "fill-color": "rgba(217,119,6,0.18)",
          "fill-antialias": true,
        },
      });

    if (!map.getLayer(LYR.permis1Line))
      map.addLayer({
        id: LYR.permis1Line, type: "line", source: SRC.permis1,
        layout: { visibility: vis("permis1") },
        paint: {
          "line-color": "#D97706",
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 1, 10, 2.5],
          "line-opacity": 0.9,
        },
      });
  };

  // ── Permis 2 ──────────────────────────────────────────────────────────────
  const addPermis2Layer = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.permis2))
      map.addSource(SRC.permis2, { type: "geojson", data: permis2Ref.current });

    if (!map.getLayer(LYR.permis2Fill))
      map.addLayer({
        id: LYR.permis2Fill, type: "fill", source: SRC.permis2,
        filter: ["match", ["geometry-type"], ["Polygon", "MultiPolygon"], true, false],
        layout: { visibility: vis("permis2") },
        paint: {
          "fill-color": "rgba(59,130,246,0.15)",
          "fill-antialias": true,
        },
      });

    if (!map.getLayer(LYR.permis2Line))
      map.addLayer({
        id: LYR.permis2Line, type: "line", source: SRC.permis2,
        layout: { visibility: vis("permis2") },
        paint: {
          "line-color": "#3B82F6",
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 1, 10, 2.5],
          "line-opacity": 0.9,
        },
      });
  };

  // ── Indices minier Gabon ──────────────────────────────────────────────────
  const addIndicesMinierLayer = (map: mapboxgl.Map) => {
    if (!map.getSource(SRC.indicesMinier))
      map.addSource(SRC.indicesMinier, { type: "geojson", data: indicesMinierRef.current });

    if (!map.getLayer(LYR.indicesMinierFill))
      map.addLayer({
        id: LYR.indicesMinierFill, type: "fill", source: SRC.indicesMinier,
        filter: ["match", ["geometry-type"], ["Polygon", "MultiPolygon"], true, false],
        layout: { visibility: vis("indicesMinier") },
        paint: {
          "fill-color": "rgba(168,85,247,0.14)",
          "fill-antialias": true,
        },
      });

    if (!map.getLayer(LYR.indicesMinierLine))
      map.addLayer({
        id: LYR.indicesMinierLine, type: "line", source: SRC.indicesMinier,
        filter: ["match", ["geometry-type"], ["Polygon", "MultiPolygon", "LineString", "MultiLineString"], true, false],
        layout: { visibility: vis("indicesMinier") },
        paint: {
          "line-color": "#A855F7",
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 1, 10, 2.5],
          "line-opacity": 0.9,
        },
      });

    if (!map.getLayer(LYR.indicesMinierPoint))
      map.addLayer({
        id: LYR.indicesMinierPoint, type: "circle", source: SRC.indicesMinier,
        filter: ["match", ["geometry-type"], ["Point", "MultiPoint"], true, false],
        layout: { visibility: vis("indicesMinier") },
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 5, 8, 8, 12, 11],
          "circle-color": "#A855F7",
          "circle-stroke-width": 1.5,
          "circle-stroke-color": "#FFFFFF",
          "circle-opacity": 0.85,
          "circle-stroke-opacity": 0.85,
        },
      });
  };

  // ── Layer init order: permis → zones → boundary → routes → infra → deposits
  const addCustomSourcesAndLayers = (map: mapboxgl.Map) => {
    addPermis1Layer(map);
    addPermis2Layer(map);
    addIndicesMinierLayer(map);
    addZonesLayers(map);
    addBoundary(map);
    addRoutesLayers(map);
    addSecondaryRoadsLayer(map);
    addPipelinesLayer(map);
    addPowerlinesLayer(map);
    addInfraLayer(map);
    addPowerPlantsLayer(map);
    addAirportsLayer(map);
    addSeaportsLayer(map);
    addCitiesLayer(map);
    addGisementsLayers(map);
    updateSourceData(map);
    restoreLayerVisibility(map);
    sourcesOk.current = true;
    map.resize();
    if (import.meta.env.DEV) debugMapLayers(map);
  };

  const flyToFeature = (map: mapboxgl.Map, lngLat: [number, number], zoom = 11) => {
    map.flyTo({ center: lngLat, zoom, duration: 1600, essential: true, curve: 1.4, speed: 0.8 });
  };

  const updateLayerVisibility = (map: mapboxgl.Map, layers: string[]) => {
    for (const [toggleId, layerIds] of Object.entries(TOGGLE_TO_LAYERS)) {
      const v = layers.includes(toggleId) ? "visible" as const : "none" as const;
      for (const lid of layerIds)
        if (map.getLayer(lid)) map.setLayoutProperty(lid, "visibility", v);
    }
  };

  const restoreLayerVisibility = (map: mapboxgl.Map) => {
    const layers = activeLayersRef.current;
    if (!layers) return;
    updateLayerVisibility(map, layers);
  };

  const updateSourceData = (map: mapboxgl.Map) => {
    const depGeo  = toDepositGeoJSON(depositsRef.current);
    const infraGeo = toInfraGeoJSON(infraRef.current);
    if (import.meta.env.DEV) {
      console.log("[MiningMap] FeatureCollection validity", {
        gisements: isFeatureCollection(depGeo),
        infrastructures: isFeatureCollection(infraGeo),
      });
      console.log("FRONTEND Permis_1 GeoJSON:", permis1Ref.current);
      console.log("FRONTEND Permis_2 GeoJSON:", permis2Ref.current);
      console.log("FRONTEND Indices minier gabon GeoJSON:", indicesMinierRef.current);
    }
    (map.getSource(SRC.deposits)      as mapboxgl.GeoJSONSource | undefined)?.setData(depGeo);
    (map.getSource(SRC.depCluster)    as mapboxgl.GeoJSONSource | undefined)?.setData(depGeo);
    (map.getSource(SRC.infrastructure) as mapboxgl.GeoJSONSource | undefined)?.setData(infraGeo);
    (map.getSource(SRC.routes)        as mapboxgl.GeoJSONSource | undefined)?.setData(normalizeRoutesGeoJSON(ROUTES_GEOJSON));
    (map.getSource(SRC.rail)          as mapboxgl.GeoJSONSource | undefined)?.setData(extractRailGeoJSON(ROUTES_GEOJSON));
    (map.getSource(SRC.miningZones)   as mapboxgl.GeoJSONSource | undefined)?.setData(MINING_ZONES);
    (map.getSource(SRC.permis1)       as mapboxgl.GeoJSONSource | undefined)?.setData(permis1Ref.current);
    (map.getSource(SRC.permis2)       as mapboxgl.GeoJSONSource | undefined)?.setData(permis2Ref.current);
    (map.getSource(SRC.indicesMinier) as mapboxgl.GeoJSONSource | undefined)?.setData(indicesMinierRef.current);
  };

  const debugMapLayers = (map: mapboxgl.Map) => {
    const style = map.getStyle();
    console.log("[MiningMap] STYLE LOADED:", map.isStyleLoaded());
    console.log("Frontend Mapbox sources:", style?.sources ?? {});
    console.log("Frontend Mapbox layers:", (style?.layers ?? []).map(l => l.id));
  };

  // ── Map interactions ──────────────────────────────────────────────────────
  const bindMapInteractions = (map: mapboxgl.Map) => {
    removeLayerBindings(map);
    const cur = (on: boolean) => { map.getCanvas().style.cursor = on ? "pointer" : ""; };

    // Deposits hover + click
    let hoverDepId: string | number | null = null;
    bindLayerEvent(map, "mouseenter", LYR.deposits, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.deposits, () => {
      cur(false);
      if (hoverDepId !== null) {
        map.setFeatureState({ source: SRC.deposits, id: hoverDepId }, { hover: false });
        hoverDepId = null;
      }
    });
    bindLayerEvent(map, "mousemove", LYR.deposits, e => {
      if (!e.features?.length) return;
      const fid = e.features[0].id;
      if (fid === hoverDepId) return;
      if (hoverDepId !== null)
        map.setFeatureState({ source: SRC.deposits, id: hoverDepId }, { hover: false });
      hoverDepId = fid ?? null;
      if (hoverDepId !== null)
        map.setFeatureState({ source: SRC.deposits, id: hoverDepId }, { hover: true });
    });
    bindLayerEvent(map, "click", LYR.deposits, e => {
      if (!e.features?.length) return;
      const f = e.features[0];
      const p = f.properties as Record<string, string>;
      const coords = (f.geometry as GeoJSON.Point).coordinates as [number, number];
      flyToFeature(map, coords);
      map.setFilter(LYR.depositsSelected, ["==", ["get", "id"], p.id ?? ""]);
      map.setFilter(LYR.depositsPulse,    ["==", ["get", "id"], p.id ?? ""]);
      new mapboxgl.Popup({ offset: 18, maxWidth: "340px", className: "odg-popup-v2" })
        .setLngLat(coords)
        .setHTML(buildDepositPopup(p, p.color || "#F59E0B"))
        .on("close", () => {
          map.setFilter(LYR.depositsSelected, ["==", ["get", "id"], ""]);
          map.setFilter(LYR.depositsPulse,    ["==", ["get", "id"], ""]);
        })
        .addTo(map);
    });

    // Cluster expand
    bindLayerEvent(map, "mouseenter", LYR.clusterBg, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.clusterBg, () => cur(false));
    bindLayerEvent(map, "click", LYR.clusterBg, e => {
      if (!e.features?.length) return;
      const clusterId = e.features[0].properties?.cluster_id as number;
      (map.getSource(SRC.depCluster) as mapboxgl.GeoJSONSource)
        .getClusterExpansionZoom(clusterId, (err, zoom) => {
          if (err) return;
          map.easeTo({
            center: (e.features![0].geometry as GeoJSON.Point).coordinates as [number, number],
            zoom: zoom ?? 10, duration: 800,
          });
        });
    });

    // Infrastructure click
    bindLayerEvent(map, "mouseenter", LYR.infrastructure, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.infrastructure, () => cur(false));
    bindLayerEvent(map, "click", LYR.infrastructure, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      const coords = (e.features[0].geometry as GeoJSON.Point).coordinates as [number, number];
      new mapboxgl.Popup({ offset: 14, maxWidth: "320px", className: "odg-popup-v2" })
        .setLngLat(coords)
        .setHTML(buildInfraPopup(p, p.color || "#64748B"))
        .addTo(map);
    });

    // Zone hover + click
    bindLayerEvent(map, "mouseenter", LYR.miningZonesFill, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.miningZonesFill, () => {
      cur(false);
      if (hoveredZoneId.current !== null) {
        map.setFeatureState({ source: SRC.miningZones, id: hoveredZoneId.current }, { hover: false });
        hoveredZoneId.current = null;
      }
    });
    bindLayerEvent(map, "mousemove", LYR.miningZonesFill, e => {
      if (!e.features?.length) return;
      const fid = e.features[0].id;
      if (hoveredZoneId.current !== null)
        map.setFeatureState({ source: SRC.miningZones, id: hoveredZoneId.current }, { hover: false });
      hoveredZoneId.current = fid ?? null;
      if (hoveredZoneId.current !== null)
        map.setFeatureState({ source: SRC.miningZones, id: hoveredZoneId.current }, { hover: true });
    });
    bindLayerEvent(map, "click", LYR.miningZonesFill, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      new mapboxgl.Popup({ offset: 14, className: "odg-popup-v2" })
        .setLngLat(e.lngLat)
        .setHTML(buildZonePopup(p, p.color || "#C2770A"))
        .addTo(map);
    });

    // Road / railway click
    bindLayerEvent(map, "mouseenter", LYR.roads, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.roads, () => cur(false));
    bindLayerEvent(map, "click", LYR.roads, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      new mapboxgl.Popup({ className: "odg-popup-v2" }).setLngLat(e.lngLat)
        .setHTML(buildRoutePopup(p, "#94A3B8")).addTo(map);
    });
    bindLayerEvent(map, "mouseenter", LYR.railway, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.railway, () => cur(false));
    bindLayerEvent(map, "click", LYR.railway, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      new mapboxgl.Popup({ className: "odg-popup-v2" }).setLngLat(e.lngLat)
        .setHTML(buildRoutePopup(p, "#3B82F6")).addTo(map);
    });

    // Secondary roads click
    bindLayerEvent(map, "mouseenter", LYR.secRoads, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.secRoads, () => cur(false));
    bindLayerEvent(map, "click", LYR.secRoads, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      new mapboxgl.Popup({ className: "odg-popup-v2" }).setLngLat(e.lngLat)
        .setHTML(buildRoutePopup(p, "#CBD5E1")).addTo(map);
    });

    // Pipelines click
    bindLayerEvent(map, "mouseenter", LYR.pipelines, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.pipelines, () => cur(false));
    bindLayerEvent(map, "click", LYR.pipelines, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      new mapboxgl.Popup({ className: "odg-popup-v2" }).setLngLat(e.lngLat)
        .setHTML(buildLineFeaturePopup(p, "⛽", "Pipeline", "#F97316")).addTo(map);
    });

    // Power lines click
    bindLayerEvent(map, "mouseenter", LYR.powerlines, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.powerlines, () => cur(false));
    bindLayerEvent(map, "click", LYR.powerlines, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      new mapboxgl.Popup({ className: "odg-popup-v2" }).setLngLat(e.lngLat)
        .setHTML(buildLineFeaturePopup(p, "⚡", "Ligne électrique", "#EAB308")).addTo(map);
    });

    // Power plants click
    bindLayerEvent(map, "mouseenter", LYR.powerplants, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.powerplants, () => cur(false));
    bindLayerEvent(map, "click", LYR.powerplants, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      const coords = (e.features[0].geometry as GeoJSON.Point).coordinates as [number, number];
      new mapboxgl.Popup({ offset: 14, className: "odg-popup-v2" })
        .setLngLat(coords)
        .setHTML(buildPowerPlantPopup(p)).addTo(map);
    });

    // Airports click
    bindLayerEvent(map, "mouseenter", LYR.airports, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.airports, () => cur(false));
    bindLayerEvent(map, "click", LYR.airports, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      const coords = (e.features[0].geometry as GeoJSON.Point).coordinates as [number, number];
      new mapboxgl.Popup({ offset: 14, className: "odg-popup-v2" })
        .setLngLat(coords)
        .setHTML(buildAirportPopup(p)).addTo(map);
    });

    // Seaports click
    bindLayerEvent(map, "mouseenter", LYR.seaports, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.seaports, () => cur(false));
    bindLayerEvent(map, "click", LYR.seaports, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      const coords = (e.features[0].geometry as GeoJSON.Point).coordinates as [number, number];
      new mapboxgl.Popup({ offset: 14, className: "odg-popup-v2" })
        .setLngLat(coords)
        .setHTML(buildSeaportPopup(p)).addTo(map);
    });

    // Cities click
    bindLayerEvent(map, "mouseenter", LYR.cities, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.cities, () => cur(false));
    bindLayerEvent(map, "click", LYR.cities, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      const coords = (e.features[0].geometry as GeoJSON.Point).coordinates as [number, number];
      flyToFeature(map, coords, 10);
      new mapboxgl.Popup({ offset: 14, className: "odg-popup-v2" })
        .setLngLat(coords)
        .setHTML(buildCityPopup(p)).addTo(map);
    });

    // Permis 1 click
    bindLayerEvent(map, "mouseenter", LYR.permis1Fill, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.permis1Fill, () => cur(false));
    bindLayerEvent(map, "click", LYR.permis1Fill, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      new mapboxgl.Popup({ offset: 14, className: "odg-popup-v2" })
        .setLngLat(e.lngLat)
        .setHTML(buildPermisPopup(p, "Permis 1", "#D97706")).addTo(map);
    });

    // Permis 2 click
    bindLayerEvent(map, "mouseenter", LYR.permis2Fill, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.permis2Fill, () => cur(false));
    bindLayerEvent(map, "click", LYR.permis2Fill, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      new mapboxgl.Popup({ offset: 14, className: "odg-popup-v2" })
        .setLngLat(e.lngLat)
        .setHTML(buildPermisPopup(p, "Permis 2", "#3B82F6")).addTo(map);
    });

    // Indices minier click (polygon + point)
    bindLayerEvent(map, "mouseenter", LYR.indicesMinierFill, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.indicesMinierFill, () => cur(false));
    bindLayerEvent(map, "click", LYR.indicesMinierFill, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      new mapboxgl.Popup({ offset: 14, className: "odg-popup-v2" })
        .setLngLat(e.lngLat)
        .setHTML(buildIndicesMinierPopup(p)).addTo(map);
    });
    bindLayerEvent(map, "mouseenter", LYR.indicesMinierPoint, () => cur(true));
    bindLayerEvent(map, "mouseleave", LYR.indicesMinierPoint, () => cur(false));
    bindLayerEvent(map, "click", LYR.indicesMinierPoint, e => {
      if (!e.features?.length) return;
      const p = e.features[0].properties as Record<string, string>;
      const coords = (e.features[0].geometry as GeoJSON.Point).coordinates as [number, number];
      new mapboxgl.Popup({ offset: 14, className: "odg-popup-v2" })
        .setLngLat(coords)
        .setHTML(buildIndicesMinierPopup(p)).addTo(map);
    });
  };

  // ── 1. Map init ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || mapInst.current) return;
    let map: mapboxgl.Map;
    try {
      map = new mapboxgl.Map({
        container: mapRef.current,
        style: getMapboxRasterStyle(mapType),
        center: [11.8, -0.5],
        zoom: 5.5,
        attributionControl: false,
        antialias: true,
        fadeDuration: 300,
      });
    } catch (err) {
      setMapError(err instanceof Error ? err.message : "Erreur inconnue");
      return;
    }
    map.on("error", e => {
      const s = (e as unknown as { status?: number }).status;
      if (s === 401 || s === 403) setMapError(`Token Mapbox invalide (${s})`);
    });
    map.addControl(new mapboxgl.NavigationControl({ showCompass: true }), "top-right");
    map.addControl(new mapboxgl.AttributionControl({ compact: true }), "bottom-right");
    map.addControl(new mapboxgl.ScaleControl({ unit: "metric" }), "bottom-left");
    mapInst.current = map;
    map.on("load", () => {
      addCustomSourcesAndLayers(map);
      bindMapInteractions(map);
      restoreLayerVisibility(map);
      setIsMapLoaded(true);
      if (import.meta.env.DEV) console.info("[MiningMap] ✓ Toutes les couches initialisées");
    });
    return () => {
      sourcesOk.current = false;
      hoveredZoneId.current = null;
      removeLayerBindings(map);
      map.remove();
      mapInst.current = null;
      setIsMapLoaded(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── 2. Map style change ───────────────────────────────────────────────────
  useEffect(() => {
    const map = mapInst.current;
    if (!map) return;
    sourcesOk.current = false;
    setIsMapLoaded(false);
    removeLayerBindings(map);
    map.setStyle(getMapboxRasterStyle(mapType));
    map.once("style.load", () => {
      addCustomSourcesAndLayers(map);
      updateSourceData(map);
      restoreLayerVisibility(map);
      bindMapInteractions(map);
      setIsMapLoaded(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapType]);

  // ── 3. Deposits update ────────────────────────────────────────────────────
  useEffect(() => {
    const map = mapInst.current;
    if (!map || !sourcesOk.current) return;
    updateSourceData(map);
  }, [deposits]);

  // ── 4. Infrastructure update ──────────────────────────────────────────────
  useEffect(() => {
    const map = mapInst.current;
    if (!map || !sourcesOk.current) return;
    updateSourceData(map);
  }, [infrastructure]);

  // ── 5. Layer toggles ──────────────────────────────────────────────────────
  useEffect(() => {
    const map = mapInst.current;
    if (!map || !sourcesOk.current || !map.isStyleLoaded()) return;
    restoreLayerVisibility(map);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLayers]);

  // ── 6. Permis 1 data update ───────────────────────────────────────────────
  useEffect(() => {
    const map = mapInst.current;
    if (!map || !sourcesOk.current || !permis1GeoJSON) return;
    permis1Ref.current = permis1GeoJSON;
    if (import.meta.env.DEV) console.log("FRONTEND Permis_1 GeoJSON:", permis1GeoJSON);
    (map.getSource(SRC.permis1) as mapboxgl.GeoJSONSource | undefined)?.setData(permis1GeoJSON);
  }, [permis1GeoJSON]);

  // ── 7. Permis 2 data update ───────────────────────────────────────────────
  useEffect(() => {
    const map = mapInst.current;
    if (!map || !sourcesOk.current || !permis2GeoJSON) return;
    permis2Ref.current = permis2GeoJSON;
    if (import.meta.env.DEV) console.log("FRONTEND Permis_2 GeoJSON:", permis2GeoJSON);
    (map.getSource(SRC.permis2) as mapboxgl.GeoJSONSource | undefined)?.setData(permis2GeoJSON);
  }, [permis2GeoJSON]);

  // ── 8. Indices minier data update ─────────────────────────────────────────
  useEffect(() => {
    const map = mapInst.current;
    if (!map || !sourcesOk.current || !indicesMinierGeoJSON) return;
    indicesMinierRef.current = indicesMinierGeoJSON;
    if (import.meta.env.DEV) console.log("FRONTEND Indices minier gabon GeoJSON:", indicesMinierGeoJSON);
    (map.getSource(SRC.indicesMinier) as mapboxgl.GeoJSONSource | undefined)?.setData(indicesMinierGeoJSON);
  }, [indicesMinierGeoJSON]);

  // ── 9. Highlight deposit ──────────────────────────────────────────────────
  useEffect(() => {
    const map = mapInst.current;
    if (!map || !sourcesOk.current) return;
    map.setFilter(LYR.depositsSelected, ["==", ["get", "id"], highlightDepositId ?? ""]);
    map.setFilter(LYR.depositsPulse,    ["==", ["get", "id"], highlightDepositId ?? ""]);
    if (highlightDepositId) {
      const found = depositsRef.current.find(d => d.id === highlightDepositId);
      if (found && hasValidCoords(found.coordinates))
        flyToFeature(map, toLngLat(found.coordinates));
    }
  }, [highlightDepositId]);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <motion.div
      className="h-full w-full rounded-xl overflow-hidden relative"
      initial={{ opacity: 0, scale: 0.99 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {/* Error overlay */}
      {mapError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/95 gap-3 p-6 text-center">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
            <span className="text-3xl">⚠️</span>
          </div>
          <p className="font-semibold text-destructive text-sm">{mapError}</p>
          <p className="text-xs text-muted-foreground">
            Vérifiez <code className="bg-muted px-1 rounded">VITE_MAPBOX_ACCESS_TOKEN</code> dans votre fichier <code className="bg-muted px-1 rounded">.env</code>
          </p>
        </div>
      )}

      {/* Loading bar */}
      {(loading || !isMapLoaded) && !mapError && (
        <div className="absolute top-0 inset-x-0 z-10 h-0.5 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 animate-pulse" />
        </div>
      )}

      {/* Loading overlay */}
      {loading && !mapError && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10
          flex items-center gap-2 bg-background/85 backdrop-blur-sm
          border border-border/40 shadow-lg rounded-full px-4 py-1.5 text-xs text-muted-foreground">
          <span className="h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          Chargement des données…
        </div>
      )}

      <div ref={mapRef} className="w-full h-full" />

      {/* Popup global styles injected once */}
      <style>{`
        .odg-popup-v2 .mapboxgl-popup-content {
          background: transparent !important;
          padding: 0 !important;
          border-radius: 16px !important;
          box-shadow: none !important;
        }
        .odg-popup-v2 .mapboxgl-popup-tip { display: none !important; }
        .odg-popup-v2 .mapboxgl-popup-close-button {
          color: rgba(255,255,255,0.5) !important;
          font-size: 18px !important;
          top: 8px !important; right: 10px !important;
          background: transparent !important;
          padding: 0 !important;
          line-height: 1 !important;
          z-index: 10;
        }
        .odg-popup-v2 .mapboxgl-popup-close-button:hover {
          color: #fff !important;
          background: transparent !important;
        }
      `}</style>
    </motion.div>
  );
}
