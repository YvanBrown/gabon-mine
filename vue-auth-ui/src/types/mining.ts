// ─────────────────────────────────────────────────────────────
// Types du domaine minier – Vue auth-ui
// Les coordonnées sont au format [lat, lng] conformément au contrat backend.
// ─────────────────────────────────────────────────────────────

export interface Deposit {
  id: string;
  name: string;
  substance: string;
  /** [latitude, longitude] */
  coordinates: [number, number];
  status: "active" | "exploration" | "closed";
  reserves: string;
  company: string;
  discovery_date: string;
  province: string;
  description: string;
}

export interface Infrastructure {
  id: string;
  name: string;
  type: "road" | "railway" | "pipeline" | "port";
  /** [latitude, longitude] */
  coordinates: [number, number];
  description: string;
  length_km?: number;
  capacity?: string;
  status: "operational" | "under_construction" | "planned";
}
