/**
 * Types TypeScript pour la plateforme ODG Mining
 * Définit les structures de données pour les opérateurs, commodités, permis et blockchain
 */

export interface Commodity {
  id: string;
  name: string;
  symbol: string;
  color: string; // Couleur hex pour l'affichage
}

export interface Permit {
  id: string;
  type: 'Exploration' | 'Exploitation' | 'Recherche';
  number: string;
  issueDate: string;
  expiryDate: string;
  area: number; // en km²
  coordinates: [number, number][]; // Polygone GeoJSON
}

export interface Operator {
  id: string;
  name: string;
  logo: string;
  description: string;
  status: 'Actif' | 'En attente' | 'Suspendu';
  permits: Permit[];
  commodities: Commodity[];
  contact: {
    email: string;
    phone: string;
    address: string;
  };
  production?: {
    year: number;
    quantity: number;
    unit: string;
  }[];
  createdAt: string;
}

export interface SmartContract {
  id: string;
  transactionHash: string;
  timestamp: string;
  operatorId: string;
  operatorName: string;
  permitId: string;
  commodityId: string;
  dataHash: string;
  status: 'Pending' | 'Confirmed' | 'Failed';
  blockNumber?: number;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  category: string;
  author: string;
  publishedAt: string;
  tags: string[];
}
