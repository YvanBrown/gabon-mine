// ─────────────────────────────────────────────────────────────
// useMiningData – Vue 3 Composition API
// Récupère les gisements et infrastructures depuis l'API backend.
// Bascule sur des données de démonstration si l'API est indisponible (dev uniquement).
// ─────────────────────────────────────────────────────────────
import { ref, readonly } from "vue";
import type { Deposit, Infrastructure } from "@/types/mining";

// ── URL de base de l'API (reprend le schéma de authApi.ts) ─────
const DEFAULT_API_BASE_URL = "/api/backend";
const DEFAULT_DEV_PROXY_BASE_URL = "/backend";

const devBaseUrl = import.meta.env.VITE_API_BASE_URL_DEV || DEFAULT_DEV_PROXY_BASE_URL;
const prodBaseUrl = import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL;
const BASE_URL = (import.meta.env.DEV ? devBaseUrl : prodBaseUrl).replace(/\/+$/, "");

// Le repli sur les mocks n'est activé qu'en développement pour laisser remonter les erreurs en production.
const USE_MOCK_FALLBACK = import.meta.env.DEV;

// ── Données de démonstration minimales pour le Gabon (utilisées quand le backend est inaccessible) ─
const MOCK_DEPOSITS: Deposit[] = [
  {
    id: "mock-1",
    name: "Gisement Mounana",
    substance: "Uranium",
    coordinates: [-1.4083, 13.1583],
    status: "closed",
    reserves: "25 000 t",
    company: "COMUF",
    discovery_date: "1958",
    province: "Haut-Ogooué",
    description: "Ancien site minier d'uranium, maintenant fermé.",
  },
  {
    id: "mock-2",
    name: "Gisement Moanda",
    substance: "Manganèse",
    coordinates: [-1.5653, 13.2022],
    status: "active",
    reserves: "200 Mt",
    company: "Comilog",
    discovery_date: "1953",
    province: "Haut-Ogooué",
    description: "L'un des plus grands gisements de manganèse au monde.",
  },
  {
    id: "mock-3",
    name: "Belinga",
    substance: "Fer",
    coordinates: [1.0833, 13.4167],
    status: "exploration",
    reserves: "1 Gt estimé",
    company: "SEEG",
    discovery_date: "1955",
    province: "Ivindo",
    description: "Vaste gisement de fer en cours d'exploration.",
  },
  {
    id: "mock-4",
    name: "Etéké",
    substance: "Or",
    coordinates: [-1.0833, 11.5833],
    status: "active",
    reserves: "30 t",
    company: "Assala Energy",
    discovery_date: "2000",
    province: "Ngounié",
    description: "Exploitation aurifère en activité.",
  },
];

const MOCK_INFRASTRUCTURE: Infrastructure[] = [
  {
    id: "mock-infra-1",
    name: "Transgabonais",
    type: "railway",
    coordinates: [-0.2, 10.8],
    description: "Chemin de fer reliant Owendo à Franceville (649 km).",
    length_km: 649,
    status: "operational",
  },
  {
    id: "mock-infra-2",
    name: "Port d'Owendo",
    type: "port",
    coordinates: [0.2833, 9.5167],
    description: "Principal port minéralier du Gabon.",
    status: "operational",
  },
];

// ── Utilitaires ──────────────────────────────────────────────

const asRecord = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};

const getString = (src: Record<string, unknown>, keys: string[], fallback = ""): string => {
  for (const key of keys) {
    const val = src[key];
    if (typeof val === "string" && val.trim()) return val;
    if (typeof val === "number") return String(val);
  }
  return fallback;
};

const getNumber = (src: Record<string, unknown>, keys: string[], fallback = 0): number => {
  for (const key of keys) {
    const val = src[key];
    if (typeof val === "number" && Number.isFinite(val)) return val;
    if (typeof val === "string") {
      const n = Number(val);
      if (Number.isFinite(n)) return n;
    }
  }
  return fallback;
};

/** Recherche le premier tableau dans une réponse en parcourant les clés de collection connues. */
const normalizeCollection = (payload: unknown): unknown[] => {
  const KEYS = ["items", "data", "results", "deposits", "layers", "features", "list", "records"];
  if (Array.isArray(payload)) return payload;
  const rec = asRecord(payload);
  for (const key of KEYS) {
    if (Array.isArray(rec[key])) return rec[key] as unknown[];
  }
  // En dernier recours : prendre la première propriété dont la valeur est un tableau
  for (const val of Object.values(rec)) {
    if (Array.isArray(val)) return val;
  }
  return [];
};

const extractLatLng = (src: Record<string, unknown>): [number, number] => {
  // Priorité 1 : champs lat/lng explicitement nommés → on sait exactement quel est lequel
  const lat = getNumber(src, ["lat", "latitude"], Number.NaN);
  const lng = getNumber(src, ["lng", "lon", "longitude"], Number.NaN);
  if (Number.isFinite(lat) && Number.isFinite(lng)) return [lat, lng];

  // Priorité 2 : tableau coordinates[] — format inconnu, peut être [lat, lng] ou [lng, lat]
  const coords = src.coordinates;
  if (Array.isArray(coords) && coords.length >= 2) {
    const a = Number(coords[0]);
    const b = Number(coords[1]);
    if (Number.isFinite(a) && Number.isFinite(b)) {
      // Heuristique Gabon : lng ∈ [8, 15], lat ∈ [-4, 3]
      // Si [a, b] = [lng, lat] (format GeoJSON/Mapbox), a est dans [8,15] et b dans [-4, 3]
      const aLooksLikeLng = a >= 8 && a <= 15;
      const bLooksLikeLat = b >= -4 && b <= 3;
      if (aLooksLikeLng && bLooksLikeLat) {
        // L'API a envoyé [lng, lat] → on retourne [lat, lng] pour respecter la convention interne
        return [b, a];
      }
      // Sinon on suppose [lat, lng] (convention interne du backend)
      return [a, b];
    }
  }

  return [0, 0];
};

const normalizeDepositStatus = (raw: string): Deposit["status"] => {
  const s = raw.toLowerCase();
  if (s.includes("active") || s.includes("operat")) return "active";
  if (s.includes("explor") || s.includes("pending")) return "exploration";
  return "closed";
};

const normalizeInfraType = (raw: string): Infrastructure["type"] => {
  const s = raw.toLowerCase();
  if (s.includes("rail")) return "railway";
  if (s.includes("pipe")) return "pipeline";
  if (s.includes("port")) return "port";
  return "road";
};

const normalizeInfraStatus = (raw: string): Infrastructure["status"] => {
  const s = raw.toLowerCase();
  if (s.includes("construct") || s.includes("progress")) return "under_construction";
  if (s.includes("plan")) return "planned";
  return "operational";
};

// ── Normaliseurs ─────────────────────────────────────────────

const mapDeposit = (raw: unknown, index: number): Deposit => {
  const item = asRecord(raw);
  const props = asRecord(item.properties);
  const attrs = asRecord(item.attributes);
  const src = { ...item, ...attrs, ...props };

  return {
    id: getString(src, ["id", "deposit_id"], `deposit-${index + 1}`),
    name: getString(src, ["name", "title"], `Gisement ${index + 1}`),
    substance: getString(src, ["substance", "type", "material"], "Inconnu"),
    coordinates: extractLatLng(src),
    status: normalizeDepositStatus(getString(src, ["status"], "closed")),
    reserves: getString(src, ["reserves", "size", "quantity"], "N/A"),
    company: getString(src, ["company", "operator"], "N/A"),
    discovery_date: getString(src, ["discovery_date", "discoveryDate", "createdAt"], "N/A"),
    province: getString(src, ["province", "region", "zone"], "N/A"),
    description: getString(src, ["description"], "Aucune description disponible."),
  };
};

const mapInfrastructure = (raw: unknown, index: number): Infrastructure => {
  const item = asRecord(raw);
  const props = asRecord(item.properties);
  const src = { ...item, ...props };

  return {
    id: getString(src, ["id"], `infra-${index + 1}`),
    name: getString(src, ["name"], `Infrastructure ${index + 1}`),
    type: normalizeInfraType(getString(src, ["type"], "road")),
    coordinates: extractLatLng(src),
    description: getString(src, ["description"], ""),
    length_km: getNumber(src, ["length_km", "length"], 0) || undefined,
    capacity: getString(src, ["capacity"], "") || undefined,
    status: normalizeInfraStatus(getString(src, ["status"], "operational")),
  };
};

// ── Requête HTTP ─────────────────────────────────────────────

const apiFetch = async <T>(path: string): Promise<T> => {
  const token =
    import.meta.env.VITE_API_TOKEN ||
    window.sessionStorage.getItem("odg_access_token") ||
    null;

  const headers: HeadersInit = { Accept: "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { headers });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(body || `HTTP ${res.status}`);
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
};

// ── Composable exporté ───────────────────────────────────────

export type DataSource = "api" | "mock";

export function useMiningData() {
  const deposits = ref<Deposit[]>([]);
  const infrastructure = ref<Infrastructure[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const source = ref<DataSource | null>(null);

  const fetchDeposits = async (): Promise<Deposit[]> => {
    const payload = await apiFetch<unknown>("/deposits/");
    return normalizeCollection(payload).map(mapDeposit);
  };

  const fetchInfrastructure = async (): Promise<Infrastructure[]> => {
    const payload = await apiFetch<unknown>("/layers/");
    return normalizeCollection(payload).map(mapInfrastructure);
  };

  const refresh = async () => {
    loading.value = true;
    error.value = null;

    try {
      // Récupération en parallèle ; chaque appel peut se replier indépendamment.
      const [depositItems, infraItems] = await Promise.allSettled([
        fetchDeposits(),
        fetchInfrastructure(),
      ]);

    deposits.value =
        depositItems.status === "fulfilled" ? depositItems.value : MOCK_DEPOSITS;

      infrastructure.value =
        infraItems.status === "fulfilled" ? infraItems.value : MOCK_INFRASTRUCTURE;

      // Si au moins un appel a réussi, la source est "api" ; sinon "mock".
      source.value =
        depositItems.status === "fulfilled" || infraItems.status === "fulfilled"
          ? "api"
          : "mock";

      if (depositItems.status === "rejected" && infraItems.status === "rejected") {
        if (!USE_MOCK_FALLBACK) {
          throw new Error(
            (depositItems.reason as Error)?.message ?? "API indisponible"
          );
        }
        error.value = "API indisponible – données de démonstration affichées.";
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : "Erreur inconnue";

      if (USE_MOCK_FALLBACK) {
        deposits.value = MOCK_DEPOSITS;
        infrastructure.value = MOCK_INFRASTRUCTURE;
        source.value = "mock";
      }
    } finally {
      loading.value = false;
    }
  };

  return {
    deposits,
    infrastructure,
    loading,
    error,
    source,
    refresh,
  };
}
