/**
 * Types et interfaces pour la plateforme ODG Mining
 */

/**
 * Énumération des types de commodités minières
 */
export enum CommodityType {
  GOLD = 'Or',
  SILVER = 'Argent',
  PLATINUM = 'Platine'
}

/**
 * Énumération des types de permis
 */
export enum PermitType {
  EXPLORATION = 'Exploration',
  EXPLOITATION = 'Exploitation',
  DEVELOPMENT = 'Développement'
}

/**
 * Énumération des statuts d'opérateur
 */
export enum OperatorStatus {
  ACTIVE = 'Actif',
  INACTIVE = 'Inactif',
  SUSPENDED = 'Suspendu'
}

/**
 * Interface pour une commodité
 */
export interface Commodity {
  id: string;
  type: CommodityType;
  quantity: number;
  unit: string; // tonnes, kg, etc.
  production: number;
  productionUnit: string;
  percentage: number; // part en pourcentage
}

/**
 * Interface pour un permis minier
 */
export interface Permit {
  id: string;
  type: PermitType;
  issueDate: string;
  expiryDate: string;
  area: number; // en km²
  status: string; // Valide, Expirant, Expiré
  coordinates: {
    lat: number;
    lng: number;
  };
  geometry?: GeoJSONFeature;
  region: string;
}

/**
 * Interface pour un opérateur minier
 */
export interface Operator {
  id: string;
  name: string;
  logo?: string;
  type: string; // PME, Multinationale, etc.
  status: OperatorStatus;
  permits: Permit[];
  commodities: Commodity[];
  description: string;
  foundedYear: number;
  headquarters: string;
  employees: number;
  website?: string;
  email?: string;
  phone?: string;
  image?: string; // image de couverture
}

/**
 * Interface pour un contrat intelligent simulé
 */
export interface SmartContract {
  id: string;
  hash: string; // pseudo-hash SHA256
  timestamp: string;
  operatorId: string;
  operatorName: string;
  permitId: string;
  commodity: CommodityType;
  quantity: number;
  status: 'pending' | 'confirmed' | 'completed';
  blockNumber: number;
}

/**
 * Interface pour une catégorie d'article
 */
export enum BlogCategory {
  NEWS = 'Actualités',
  PERMITS = 'Permis',
  MINING = 'Exploitation',
  TECHNOLOGY = 'Technologie',
  BLOCKCHAIN = 'Blockchain',
  SUSTAINABILITY = 'Durabilité'
}

/**
 * Interface pour un article blog
 */
export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  category: BlogCategory;
  author: string;
  publishDate: string;
  updatedDate: string;
  readTime: number; // en minutes
  featured: boolean;
  tags: string[];
}

export interface GeoJSONGeometry {
  type: 'Point' | 'Polygon' | 'MultiPolygon' | 'LineString';
  coordinates: unknown[];
}

export interface GeoJSONFeature {
  type: 'Feature';
  geometry: GeoJSONGeometry;
  properties: Record<string, unknown>;
}
