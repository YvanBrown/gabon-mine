import { mockDeposits, mockInfrastructure, mockTransactions } from "@/lib/mockData";
import { mockOperators } from "@/lib/mockOperators";
import type { Deposit, Infrastructure, Transaction } from "@/types/mining";
import {
  CommodityType,
  OperatorStatus,
  PermitType,
  type Commodity,
  type Operator,
  type Permit,
} from "@/types";
import { apiRequest, getApiTokenSource } from "./client";

type DataSource = "api" | "mock";

export interface CreateBlockchainTransactionInput {
  material: string;
  weight: number;
  origin: string;
  destination: string;
  status?: string;
}

export interface BackendCollectionResult<T> {
  items: T[];
  source: DataSource;
  warning?: string;
}

const parseBooleanEnv = (value: string | undefined): boolean | undefined => {
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
};

// Toujours activer le fallback mock - la variable d'env peut surcharger si besoin
const API_MOCK_FALLBACK_ENABLED =
  parseBooleanEnv(import.meta.env.VITE_API_MOCK_FALLBACK) ?? true;
const SKIP_AUTHED_API_CALLS_WITHOUT_TOKEN_IN_DEV =
  parseBooleanEnv(import.meta.env.VITE_API_SKIP_WHEN_NO_TOKEN) ??
  import.meta.env.DEV;
const OPERATORS_ENDPOINT = import.meta.env.VITE_API_OPERATORS_ENDPOINT || "/operators/";
const PERMITS_ENDPOINT = import.meta.env.VITE_API_PERMITS_ENDPOINT || "/permits/";

const shouldUseMockFallbackWithoutApiCall = () =>
  API_MOCK_FALLBACK_ENABLED &&
  SKIP_AUTHED_API_CALLS_WITHOUT_TOKEN_IN_DEV &&
  getApiTokenSource() === "none";

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};

const getString = (
  input: Record<string, unknown>,
  keys: string[],
  fallback = ""
): string => {
  for (const key of keys) {
    const value = input[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value;
    }
    if (typeof value === "number") {
      return String(value);
    }
  }
  return fallback;
};

const getNumber = (
  input: Record<string, unknown>,
  keys: string[],
  fallback = 0
): number => {
  for (const key of keys) {
    const value = input[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === "string" && value.trim().length > 0) {
      const parsed = Number(value.replace(",", "."));
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }
  return fallback;
};

const isValidLatLng = (lat: number, lng: number): boolean =>
  Number.isFinite(lat) &&
  Number.isFinite(lng) &&
  lat >= -90 &&
  lat <= 90 &&
  lng >= -180 &&
  lng <= 180;

const isLikelyGabonLngLat = (lng: number, lat: number): boolean =>
  lng >= 8 &&
  lng <= 15 &&
  lat >= -4 &&
  lat <= 3;

const toLatLng = (a: number, b: number): [number, number] | null => {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;

  // Cas 1 : probable [lng, lat] (GeoJSON / WKT)
  if (isLikelyGabonLngLat(a, b)) {
    return [b, a];
  }

  // Cas 2 : probable [lat, lng]
  if (isLikelyGabonLngLat(b, a)) {
    return [a, b];
  }

  // Fallback global
  if (isValidLatLng(a, b)) return [a, b];
  if (isValidLatLng(b, a)) return [b, a];
  return null;
};

const parsePointWkt = (value: unknown): [number, number] | null => {
  if (typeof value !== "string") return null;
  const match = value.match(/POINT\s*\(\s*([-\d.,]+)\s+([-\d.,]+)\s*\)/i);
  if (!match) return null;
  const x = Number(match[1].replace(",", "."));
  const y = Number(match[2].replace(",", "."));
  return toLatLng(x, y);
};

const firstFinite = (...values: number[]): number =>
  values.find((value) => Number.isFinite(value)) ?? Number.NaN;

const normalizeDepositStatus = (statusRaw: string): Deposit["status"] => {
  const status = statusRaw.toLowerCase();
  if (status.includes("active") || status.includes("operational")) {
    return "active";
  }
  if (status.includes("exploration") || status.includes("pending")) {
    return "exploration";
  }
  return "closed";
};

const normalizeTransactionStatus = (statusRaw: string): Transaction["status"] => {
  return statusRaw.toLowerCase().includes("confirm") ? "confirmed" : "pending";
};

const normalizeTransactionType = (typeRaw: string): Transaction["type"] => {
  const type = typeRaw.toLowerCase();
  if (type.includes("mining") || type.includes("extract")) {
    return "mining";
  }
  if (type.includes("validation")) {
    return "validation";
  }
  return "transfer";
};

const normalizeInfrastructureType = (typeRaw: string): Infrastructure["type"] => {
  const type = typeRaw.toLowerCase();
  if (type.includes("rail")) {
    return "railway";
  }
  if (type.includes("pipe")) {
    return "pipeline";
  }
  if (type.includes("port")) {
    return "port";
  }
  return "road";
};

const normalizeInfrastructureStatus = (isVisible: boolean): Infrastructure["status"] => {
  return isVisible ? "operational" : "planned";
};

const extractCoordinatePair = (value: unknown): [number, number] | null => {
  if (!Array.isArray(value)) {
    return null;
  }

  // GeoJSON point is [lng, lat]
  if (
    value.length >= 2 &&
    typeof value[0] === "number" &&
    typeof value[1] === "number"
  ) {
    return [value[1], value[0]];
  }

  for (const entry of value) {
    const nested = extractCoordinatePair(entry);
    if (nested) {
      return nested;
    }
  }

  return null;
};

/**
 * Extrait [lat, lng] depuis n'importe quelle structure GeoJSON :
 * Geometry, Feature, ou FeatureCollection (prend le premier point valide).
 */
const extractCoordinatesFromGeoJSON = (geojson: unknown): [number, number] | null => {
  const g = asRecord(geojson);

  // Geometry directe : { coordinates: [lng, lat] }
  const fromCoords = extractCoordinatePair(g.coordinates);
  if (fromCoords) return fromCoords;

  // Feature : { geometry: { coordinates: [...] } }
  const fromGeom = extractCoordinatePair(asRecord(g.geometry).coordinates);
  if (fromGeom) return fromGeom;

  // FeatureCollection : { features: [ { geometry: { coordinates } } ] }
  if (Array.isArray(g.features)) {
    for (const feature of g.features) {
      const fromFeature = extractCoordinatesFromGeoJSON(feature);
      if (fromFeature) return fromFeature;
    }
  }

  return null;
};

const normalizeCollection = (payload: unknown): unknown[] => {
  const COLLECTION_KEYS = [
    "items",
    "data",
    "results",
    "deposits",
    "operators",
    "permits",
    "commodities",
    "products",
    "substances",
    "layers",
    "transactions",
    "records",
    "rows",
    "list",
    "features",
  ];

  const findCollection = (value: unknown, depth = 0): unknown[] | null => {
    if (depth > 6) return null;
    if (Array.isArray(value)) return value;

    const record = asRecord(value);
    const entries = Object.entries(record);
    if (!entries.length) return null;

    for (const key of COLLECTION_KEYS) {
      const candidate = record[key];
      if (Array.isArray(candidate)) {
        return candidate;
      }
    }

    const arrayValues = entries
      .map(([, entryValue]) => entryValue)
      .filter((entryValue) => Array.isArray(entryValue)) as unknown[][];
    if (arrayValues.length === 1) {
      return arrayValues[0];
    }

    for (const [, nestedValue] of entries) {
      const nestedMatch = findCollection(nestedValue, depth + 1);
      if (nestedMatch) {
        return nestedMatch;
      }
    }

    return null;
  };

  return findCollection(payload) ?? [];
};

const normalizeOperatorStatus = (statusRaw: string): OperatorStatus => {
  const normalized = statusRaw.toLowerCase();
  if (
    normalized.includes("inactive") ||
    normalized.includes("inactif") ||
    normalized.includes("disabled")
  ) {
    return OperatorStatus.INACTIVE;
  }
  if (
    normalized.includes("suspend") ||
    normalized.includes("blocked") ||
    normalized.includes("ban")
  ) {
    return OperatorStatus.SUSPENDED;
  }
  return OperatorStatus.ACTIVE;
};

const normalizePermitType = (typeRaw: string): PermitType => {
  const normalized = typeRaw.toLowerCase();
  if (normalized.includes("exploit")) return PermitType.EXPLOITATION;
  if (normalized.includes("develop") || normalized.includes("développ")) {
    return PermitType.DEVELOPMENT;
  }
  return PermitType.EXPLORATION;
};

const normalizeCommodityType = (typeRaw: string): CommodityType => {
  const normalized = typeRaw.toLowerCase();
  if (normalized.includes("silver") || normalized.includes("argent")) {
    return CommodityType.SILVER;
  }
  if (normalized.includes("platinum") || normalized.includes("platine")) {
    return CommodityType.PLATINUM;
  }
  return CommodityType.GOLD;
};

const normalizeTextIdentifier = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

const toDateString = (value: string, fallback: string) => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toISOString().slice(0, 10);
};

const extractCoordinates = (source: Record<string, unknown>) => {
  const coordinateRecord = asRecord(source.coordinates);
  const locationRecord = asRecord(source.location);
  const centerRecord = asRecord(source.center);
  const centroidRecord = asRecord(source.centroid);
  const positionRecord = asRecord(source.position);
  const geometryRecord = asRecord(source.geometry);
  const geojsonRecord = asRecord(source.geojson);

  const latFromFields = getNumber(
    source,
    ["lat", "latitude", "y", "y_coord", "coord_y", "northing", "lat_dd"],
    Number.NaN
  );
  const lngFromFields = getNumber(
    source,
    ["lng", "lon", "longitude", "x", "x_coord", "coord_x", "easting", "lon_dd"],
    Number.NaN
  );

  const latFromObjects = firstFinite(
    getNumber(coordinateRecord, ["lat", "latitude", "y", "coord_y"], Number.NaN),
    getNumber(locationRecord, ["lat", "latitude", "y", "coord_y"], Number.NaN),
    getNumber(centerRecord, ["lat", "latitude", "y", "coord_y"], Number.NaN),
    getNumber(centroidRecord, ["lat", "latitude", "y", "coord_y"], Number.NaN),
    getNumber(positionRecord, ["lat", "latitude", "y", "coord_y"], Number.NaN)
  );

  const lngFromObjects = firstFinite(
    getNumber(coordinateRecord, ["lng", "lon", "longitude", "x", "coord_x"], Number.NaN),
    getNumber(locationRecord, ["lng", "lon", "longitude", "x", "coord_x"], Number.NaN),
    getNumber(centerRecord, ["lng", "lon", "longitude", "x", "coord_x"], Number.NaN),
    getNumber(centroidRecord, ["lng", "lon", "longitude", "x", "coord_x"], Number.NaN),
    getNumber(positionRecord, ["lng", "lon", "longitude", "x", "coord_x"], Number.NaN)
  );

  const coordinatesArray = Array.isArray(source.coordinates)
    ? (source.coordinates as unknown[])
    : [];
  const arrayPair = toLatLng(
    Number(coordinatesArray[0] ?? Number.NaN),
    Number(coordinatesArray[1] ?? Number.NaN)
  );

  const geometryPair =
    extractCoordinatesFromGeoJSON(geometryRecord) ||
    extractCoordinatesFromGeoJSON(geojsonRecord);

  const wktPair =
    parsePointWkt(source.wkt) ||
    parsePointWkt(source.geometry_wkt) ||
    parsePointWkt(source.geom_wkt) ||
    parsePointWkt(source.the_geom);

  const explicitPair = toLatLng(latFromFields, lngFromFields);
  const objectPair = toLatLng(latFromObjects, lngFromObjects);
  const geomNormalized = geometryPair ? toLatLng(geometryPair[0], geometryPair[1]) : null;
  const finalPair = explicitPair || objectPair || arrayPair || geomNormalized || wktPair;

  return {
    lat: finalPair?.[0] ?? 0,
    lng: finalPair?.[1] ?? 0,
  };
};

const mapCommodity = (rawItem: unknown, index: number): Commodity => {
  const item = asRecord(rawItem);
  const properties = asRecord(item.properties);
  const source = { ...item, ...properties };
  const type = normalizeCommodityType(
    getString(source, ["type", "commodity", "substance", "material"], "or")
  );

  return {
    id: getString(source, ["id", "commodity_id"], `commodity-${index + 1}`),
    type,
    quantity: getNumber(source, ["quantity", "stock", "reserves"], 0),
    unit: getString(source, ["unit"], "kg"),
    production: getNumber(source, ["production", "output"], 0),
    productionUnit: getString(source, ["production_unit", "productionUnit"], "kg/an"),
    percentage: getNumber(source, ["percentage", "share"], 0),
  };
};

interface PermitWithOwner {
  permit: Permit;
  ownerIds: string[];
  ownerNames: string[];
}

const mapPermitWithOwner = (rawItem: unknown, index: number): PermitWithOwner => {
  const item = asRecord(rawItem);
  const properties = asRecord(item.properties);
  const attributes = asRecord(item.attributes);
  const source = { ...item, ...attributes, ...properties };

  const coordinates = extractCoordinates(source);
  const issueDateRaw = getString(source, ["issueDate", "issue_date", "createdAt"], "2024-01-01");
  const expiryDateRaw = getString(
    source,
    ["expiryDate", "expiry_date", "expiration_date"],
    "2029-01-01"
  );

  const operatorRecord = asRecord(source.operator);
  const ownerIdValues = [
    source.operatorId,
    source.operator_id,
    source.operatorCode,
    source.operator_code,
    operatorRecord.id,
    operatorRecord.operator_id,
  ]
    .map((value) => (typeof value === "string" || typeof value === "number" ? String(value) : ""))
    .filter(Boolean);

  const ownerNameValues = [
    source.operatorName,
    source.operator_name,
    source.operatorLabel,
    source.operator_label,
    source.company,
    source.company_name,
    typeof source.operator === "string" ? source.operator : "",
    operatorRecord.name,
  ]
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter(Boolean);

  return {
    permit: {
      id: getString(source, ["id", "permit_id", "number", "permit_number"], `permit-${index + 1}`),
      type: normalizePermitType(getString(source, ["type", "permit_type"], "exploration")),
      issueDate: toDateString(issueDateRaw, "2024-01-01"),
      expiryDate: toDateString(expiryDateRaw, "2029-01-01"),
      area: getNumber(source, ["area", "surface", "size"], 0),
      status: getString(source, ["status"], "Valide"),
      coordinates,
      geometry: source.geometry as Permit["geometry"],
      region: getString(source, ["region", "province", "location"], "N/A"),
    },
    ownerIds: [...new Set(ownerIdValues)],
    ownerNames: [...new Set(ownerNameValues)],
  };
};

const mapOperator = (rawItem: unknown, index: number): Operator => {
  const item = asRecord(rawItem);
  const properties = asRecord(item.properties);
  const attributes = asRecord(item.attributes);
  const source = { ...item, ...attributes, ...properties };

  const permitsRaw = normalizeCollection(source.permits);
  const commoditiesRaw = normalizeCollection(
    source.commodities || source.products || source.substances
  );

  const permits = permitsRaw.map((permitRaw, permitIndex) => {
    return mapPermitWithOwner(permitRaw, permitIndex).permit;
  });

  const commodities = commoditiesRaw.map(mapCommodity);

  return {
    id: getString(source, ["id", "operator_id", "code"], `operator-${index + 1}`),
    name: getString(source, ["name", "title"], `Opérateur ${index + 1}`),
    logo: getString(source, ["logo", "emoji"], "??"),
    type: getString(source, ["type", "category"], "Opérateur"),
    status: normalizeOperatorStatus(getString(source, ["status"], "actif")),
    permits,
    commodities,
    description: getString(source, ["description"], "Aucune description disponible."),
    foundedYear: getNumber(source, ["foundedYear", "founded_year", "creationYear"], 2010),
    headquarters: getString(source, ["headquarters", "city", "location"], "Gabon"),
    employees: getNumber(source, ["employees", "staff", "employee_count"], 0),
    website: getString(source, ["website", "url"], ""),
    email: getString(source, ["email", "contact_email"], ""),
    phone: getString(source, ["phone", "contact_phone"], ""),
    image: getString(source, ["image", "photo", "cover"], "/images/hero-accueil-mining.jpg"),
  };
};

const mergePermits = (basePermits: Permit[], extraPermits: Permit[]) => {
  const permitMap = new Map<string, Permit>();
  [...basePermits, ...extraPermits].forEach((permit) => {
    permitMap.set(permit.id, permit);
  });
  return Array.from(permitMap.values());
};

const mapDeposit = (rawItem: unknown, index: number): Deposit => {
  const item = asRecord(rawItem);
  const properties = asRecord(item.properties);
  const attributes = asRecord(item.attributes);
  const source = { ...item, ...attributes, ...properties };

  const { lat: latFinal, lng: lngFinal } = extractCoordinates(source);

  const name = getString(source, ["name", "title"], `Gisement ${index + 1}`);
  const id   = getString(source, ["id", "deposit_id"], `deposit-${index + 1}`);

  if (latFinal === 0 && lngFinal === 0) {
    // Log du raw item pour identifier le bon champ de coordonnées côté API
    console.warn(
      `[API] mapDeposit: coordonnées introuvables pour "${name}" (id=${id})`,
      '\n  source.coordinates =', coordinatesRaw,
      '\n  source.lat =', source.lat, '| source.latitude =', source.latitude,
      '\n  source.geometry =', source.geometry,
      '\n  item brut =', rawItem,
    );
  }

  const statusRaw = getString(source, ["status"], "closed");
  const substance = getString(source, ["substance", "type", "material"], "Inconnu");
  const permitNumber = getString(source, ["permitNumber", "permit_number"]);

  return {
    id,
    name,
    substance,
    coordinates: [latFinal, lngFinal],
    status: normalizeDepositStatus(statusRaw),
    reserves: getString(source, ["reserves", "size", "quantity"], "Non precise"),
    company: getString(source, ["company", "operator"], "N/A"),
    discovery_date: getString(source, ["discovery_date", "discoveryDate", "createdAt"], "N/A"),
    province: getString(source, ["province", "region", "zone"], "N/A"),
    description:
      getString(source, ["description"], "") ||
      (permitNumber ? `Permis: ${permitNumber}` : "Aucune description disponible."),
  };
};

const mapTransaction = (rawItem: unknown, index: number): Transaction => {
  const item = asRecord(rawItem);
  const material = getString(item, ["material"], "Minerai");
  const weight = getString(item, ["weight"], "");

  const typeRaw = getString(item, ["type"], "transfer");
  const statusRaw = getString(item, ["status"], "pending");

  return {
    id: getString(item, ["id", "transaction_id"], `tx-${index + 1}`),
    certificate_id: getString(item, ["certificate_id", "certificateId"], "N/A"),
    transaction_hash: getString(
      item,
      ["transaction_hash", "hash", "tx_hash"],
      `hash-${index + 1}`
    ),
    timestamp: getString(item, ["timestamp", "createdAt", "created_at"], new Date().toISOString()),
    from_address: getString(item, ["from_address", "origin"], "N/A"),
    to_address: getString(item, ["to_address", "destination"], "N/A"),
    type: normalizeTransactionType(typeRaw),
    amount: getString(item, ["amount"], weight ? `${weight} ${material}` : material),
    status: normalizeTransactionStatus(statusRaw),
  };
};

const mapLayerToInfrastructure = (rawItem: unknown, index: number): Infrastructure => {
  const item = asRecord(rawItem);
  const properties = asRecord(item.properties);
  const attributes = asRecord(item.attributes);
  const source = { ...item, ...attributes, ...properties };

  const coordsFromGeoJSON = extractCoordinatesFromGeoJSON(source.geojson);

  const extracted = extractCoordinates(source);
  const coordsFromSource =
    extracted.lat !== 0 || extracted.lng !== 0
      ? ([extracted.lat, extracted.lng] as [number, number])
      : null;
  const coordinates = coordsFromGeoJSON || coordsFromSource || [0, 0];

  const layerType = getString(source, ["type"], "road");
  const elements = getNumber(source, ["elements", "count", "size"], 0);
  const visible = Boolean(source.visible);
  const id = getString(source, ["id", "layer_id"], `infra-${index + 1}`);
  const name = getString(source, ["name", "title"], `Infrastructure ${index + 1}`);

  if (coordinates[0] === 0 && coordinates[1] === 0) {
    console.warn(
      `[API] mapLayerToInfrastructure: coordonnées introuvables pour "${name}" (id=${id})`,
      "\n  source.coordinates =",
      source.coordinates,
      "\n  source.lat =",
      source.lat,
      "| source.latitude =",
      source.latitude,
      "\n  source.geometry =",
      source.geometry,
      "\n  source.geojson =",
      source.geojson,
      "\n  item brut =",
      rawItem
    );
  }

  return {
    id,
    name,
    type: normalizeInfrastructureType(layerType),
    coordinates,
    description:
      getString(source, ["description"], "") ||
      `Couche ${getString(source, ["format"], "geo")} - ${elements} element(s)`,
    length_km: undefined,
    capacity: `${elements} element(s)`,
    status: normalizeInfrastructureStatus(visible),
  };
};

const withFallback = async <T>(
  fetcher: () => Promise<T[]>,
  fallbackData: T[]
): Promise<BackendCollectionResult<T>> => {
  try {
    const items = await fetcher();
    return { items, source: "api" };
  } catch (error) {
    if (!API_MOCK_FALLBACK_ENABLED) {
      throw error;
    }

    const warning = error instanceof Error ? error.message : "Unknown API error";
    return { items: fallbackData, source: "mock", warning };
  }
};

export const getDepositsData = async (): Promise<BackendCollectionResult<Deposit>> =>
  withFallback(async () => {
    if (shouldUseMockFallbackWithoutApiCall()) {
      throw new Error("API token absent: fallback mock utilise pour /deposits/.");
    }
    const payload = await apiRequest<unknown>("/deposits/");
    const collection = normalizeCollection(payload);
    const mapped = collection.map(mapDeposit);
    const validCount = mapped.filter((d) => d.coordinates[0] !== 0 || d.coordinates[1] !== 0).length;

    if (mapped.length > 0 && validCount === 0) {
      throw new Error(
        "Aucune coordonnee geographique exploitable dans /deposits/; bascule sur mock."
      );
    }

    if (mapped.length > validCount) {
      console.warn(
        `[API] getDepositsData: ${mapped.length - validCount}/${mapped.length} gisement(s) sans coordonnees valides.`
      );
    }

    return mapped;
  }, mockDeposits);

export const getTransactionsData = async (): Promise<BackendCollectionResult<Transaction>> =>
  withFallback(async () => {
    if (shouldUseMockFallbackWithoutApiCall()) {
      throw new Error("API token absent: fallback mock utilise pour /transactions/.");
    }
    const payload = await apiRequest<unknown>("/transactions/");
    const collection = normalizeCollection(payload);
    return collection.map(mapTransaction);
  }, mockTransactions);

export const getInfrastructureData = async (): Promise<
  BackendCollectionResult<Infrastructure>
> =>
  withFallback(async () => {
    if (shouldUseMockFallbackWithoutApiCall()) {
      throw new Error("API token absent: fallback mock utilise pour /layers/.");
    }
    const payload = await apiRequest<unknown>("/layers/");
    const collection = normalizeCollection(payload);
    const mapped = collection.map(mapLayerToInfrastructure);
    const validCount = mapped.filter((i) => i.coordinates[0] !== 0 || i.coordinates[1] !== 0).length;
    if (mapped.length > 0 && validCount === 0) {
      throw new Error(
        "Aucune coordonnee geographique exploitable dans /layers/; bascule sur mock."
      );
    }
    if (mapped.length > validCount) {
      console.warn(
        `[API] getInfrastructureData: ${mapped.length - validCount}/${mapped.length} infrastructure(s) sans coordonnees valides.`
      );
    }
    return mapped;
  }, mockInfrastructure);

export const getOperatorsData = async (): Promise<BackendCollectionResult<Operator>> =>
  withFallback(async () => {
    if (shouldUseMockFallbackWithoutApiCall()) {
      throw new Error("API token absent: fallback mock utilise pour /operators/.");
    }
    const operatorsPayload = await apiRequest<unknown>(OPERATORS_ENDPOINT);
    const operatorsCollection = normalizeCollection(operatorsPayload);
    const operators = operatorsCollection.map(mapOperator);

    if (!operators.length) return operators;

    let permitRecords: PermitWithOwner[] = [];
    try {
      const permitsPayload = await apiRequest<unknown>(PERMITS_ENDPOINT);
      const permitsCollection = normalizeCollection(permitsPayload);
      permitRecords = permitsCollection.map(mapPermitWithOwner);
    } catch {
      // Permits endpoint optional: operators can still come from /operators/
    }

    if (!permitRecords.length) return operators;

    return operators.map((operator) => {
      const operatorIdNormalized = normalizeTextIdentifier(operator.id);
      const operatorNameNormalized = normalizeTextIdentifier(operator.name);

      const extraPermits = permitRecords
        .filter((permitRecord) => {
          const ownerIds = permitRecord.ownerIds.map(normalizeTextIdentifier);
          const ownerNames = permitRecord.ownerNames.map(normalizeTextIdentifier);
          return (
            ownerIds.includes(operatorIdNormalized) ||
            ownerNames.includes(operatorNameNormalized)
          );
        })
        .map((permitRecord) => permitRecord.permit);

      if (!extraPermits.length) return operator;

      return {
        ...operator,
        permits: mergePermits(operator.permits, extraPermits),
      };
    });
  }, mockOperators);

// ── GeoJSON layer fetchers ─────────────────────────────────────────────────────

const EMPTY_GEO: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };

const extractLayerGeoJSON = (rec: Record<string, unknown>): GeoJSON.FeatureCollection | null => {
  const raw = rec.geojson;
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (obj.type === "FeatureCollection" && Array.isArray(obj.features)) {
    return obj as unknown as GeoJSON.FeatureCollection;
  }
  if (obj.type === "Feature") {
    return { type: "FeatureCollection", features: [obj as unknown as GeoJSON.Feature] };
  }
  return null;
};

const fetchNamedLayerGeoJSON = async (layerName: string): Promise<GeoJSON.FeatureCollection> => {
  if (shouldUseMockFallbackWithoutApiCall()) return EMPTY_GEO;

  // Strategy 1: dedicated geojson endpoint by name
  try {
    const safeName = encodeURIComponent(layerName);
    const payload = await apiRequest<unknown>(`/layers/${safeName}/geojson/`);
    const obj = payload as Record<string, unknown>;
    if (obj?.type === "FeatureCollection" && Array.isArray(obj.features)) {
      return payload as GeoJSON.FeatureCollection;
    }
  } catch { /* try next strategy */ }

  // Strategy 2: search within /layers/ list
  try {
    const payload = await apiRequest<unknown>("/layers/");
    const collection = normalizeCollection(payload);
    const needle = normalizeTextIdentifier(layerName);
    for (const item of collection) {
      const rec = asRecord(item);
      const name = getString(rec, ["name", "title", "label"], "");
      const normalizedName = normalizeTextIdentifier(name);
      if (normalizedName === needle || normalizedName.includes(needle)) {
        const geo = extractLayerGeoJSON(rec);
        if (geo) return geo;
      }
    }
  } catch { /* fallback to empty */ }

  console.warn(`[API] fetchNamedLayerGeoJSON: couche "${layerName}" introuvable — retour FeatureCollection vide.`);
  return EMPTY_GEO;
};

export const fetchPermis1GeoJSON = (): Promise<GeoJSON.FeatureCollection> =>
  fetchNamedLayerGeoJSON("Permis_1").catch(() => EMPTY_GEO);

export const fetchPermis2GeoJSON = (): Promise<GeoJSON.FeatureCollection> =>
  fetchNamedLayerGeoJSON("Permis_2").catch(() => EMPTY_GEO);

export const fetchIndicesMinierGeoJSON = (): Promise<GeoJSON.FeatureCollection> =>
  fetchNamedLayerGeoJSON("Indices minier gabon").catch(() => EMPTY_GEO);

// ── Blockchain transaction ─────────────────────────────────────────────────────

export const createBlockchainTransaction = async (
  input: CreateBlockchainTransactionInput
): Promise<Transaction> => {
  const payload = await apiRequest<unknown>("/transactions/", {
    method: "POST",
    body: JSON.stringify({
      material: input.material,
      weight: input.weight,
      origin: input.origin,
      destination: input.destination,
      status: input.status || "confirmed",
    }),
  });

  return mapTransaction(payload, 0);
};
