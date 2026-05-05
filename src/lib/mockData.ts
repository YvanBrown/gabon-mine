export interface Deposit {
  id: string;
  name: string;
  substance: string;
  coordinates: [number, number];
  status: 'active' | 'exploration' | 'closed';
  reserves: string;
  company: string;
  discovery_date: string;
  province: string;
  description: string;
}

export interface Certificate {
  id: string;
  deposit_id: string;
  certificate_type: string;
  issued_date: string;
  issuer: string;
  status: 'valid' | 'expired' | 'pending';
  hash: string;
  quantity: string;
}

export interface Transaction {
  id: string;
  certificate_id: string;
  transaction_hash: string;
  timestamp: string;
  from_address: string;
  to_address: string;
  type: 'mining' | 'transfer' | 'validation';
  amount: string;
  status: 'confirmed' | 'pending';
}

export interface Infrastructure {
  id: string;
  name: string;
  type: 'road' | 'railway' | 'pipeline' | 'port';
  coordinates: [number, number];
  description: string;
  length_km?: number;
  capacity?: string;
  status: 'operational' | 'under_construction' | 'planned';
}

export interface MarketData {
  substance: string;
  price_usd: number;
  change_24h: number;
  symbol: string;
}

// Mock deposits data for Gabon
export const mockDeposits: Deposit[] = [
  {
    id: '1',
    name: 'Gisement Mounana',
    substance: 'Uranium',
    coordinates: [-1.4083, 13.1583],
    status: 'closed',
    reserves: '25,000 tonnes',
    company: 'COMUF',
    discovery_date: '1958',
    province: 'Haut-Ogooué',
    description: 'Ancien site minier d\'uranium, maintenant fermé pour réhabilitation environnementale.'
  },
  {
    id: '2',
    name: 'Mine de Moanda',
    substance: 'Manganèse',
    coordinates: [-1.5333, 13.2167],
    status: 'active',
    reserves: '250 millions de tonnes',
    company: 'COMILOG',
    discovery_date: '1953',
    province: 'Haut-Ogooué',
    description: 'L\'une des plus importantes mines de manganèse au monde.'
  },
  {
    id: '3',
    name: 'Gisement Belinga',
    substance: 'Fer',
    coordinates: [1.1, 13.4],
    status: 'exploration',
    reserves: '1 milliard de tonnes',
    company: 'Sundance Resources',
    discovery_date: '2005',
    province: 'Woleu-Ntem',
    description: 'Important gisement de fer en phase d\'exploration avancée.'
  },
  {
    id: '4',
    name: 'Mitzic Gold',
    substance: 'Or',
    coordinates: [0.7833, 11.55],
    status: 'active',
    reserves: '3.2 millions d\'onces',
    company: 'Managem',
    discovery_date: '2010',
    province: 'Woleu-Ntem',
    description: 'Mine d\'or moderne avec traitement par lixiviation en tas.'
  },
  {
    id: '5',
    name: 'Tchibanga Diamonds',
    substance: 'Diamant',
    coordinates: [-2.85, 11.0167],
    status: 'exploration',
    reserves: 'Non déterminé',
    company: 'Stellar Diamonds',
    discovery_date: '2018',
    province: 'Nyanga',
    description: 'Exploration diamantifère prometteuse dans la région de Tchibanga.'
  }
];

export const mockCertificates: Certificate[] = [
  {
    id: 'CERT-001',
    deposit_id: '2',
    certificate_type: 'Production Certificate',
    issued_date: '2024-01-15',
    issuer: 'Ministry of Mines - Gabon',
    status: 'valid',
    hash: '0xa1b2c3d4e5f6789012345678901234567890abcdef',
    quantity: '50,000 tonnes'
  },
  {
    id: 'CERT-002',
    deposit_id: '4',
    certificate_type: 'Export Certificate',
    issued_date: '2024-02-20',
    issuer: 'Ministry of Mines - Gabon',
    status: 'valid',
    hash: '0xb2c3d4e5f6789012345678901234567890abcdef1',
    quantity: '2,500 onces'
  },
  {
    id: 'CERT-003',
    deposit_id: '1',
    certificate_type: 'Environmental Certificate',
    issued_date: '2023-12-10',
    issuer: 'Environmental Agency - Gabon',
    status: 'expired',
    hash: '0xc3d4e5f6789012345678901234567890abcdef12',
    quantity: 'N/A'
  }
];

export const mockTransactions: Transaction[] = [
  {
    id: 'TX-001',
    certificate_id: 'CERT-001',
    transaction_hash: '0x1234567890abcdef1234567890abcdef12345678',
    timestamp: '2024-01-15T10:30:00Z',
    from_address: '0xMines_Gabon',
    to_address: '0xCOMILOG',
    type: 'mining',
    amount: '50,000 tonnes',
    status: 'confirmed'
  },
  {
    id: 'TX-002',
    certificate_id: 'CERT-002',
    transaction_hash: '0x2345678901abcdef2345678901abcdef23456789',
    timestamp: '2024-02-20T14:15:00Z',
    from_address: '0xManagem',
    to_address: '0xExport_Authority',
    type: 'transfer',
    amount: '2,500 onces',
    status: 'confirmed'
  },
  {
    id: 'TX-003',
    certificate_id: 'CERT-003',
    transaction_hash: '0x3456789012abcdef3456789012abcdef34567890',
    timestamp: '2023-12-10T09:00:00Z',
    from_address: '0xEnvironment_Agency',
    to_address: '0xCOMUF',
    type: 'validation',
    amount: 'N/A',
    status: 'confirmed'
  }
];

export const mockInfrastructure: Infrastructure[] = [
  {
    id: 'INFRA-001',
    name: 'Chemin de fer COMILOG',
    type: 'railway',
    coordinates: [-1.5333, 13.2167],
    description: 'Ligne ferroviaire reliant Moanda au port d\'Owendo',
    length_km: 649,
    capacity: '4 millions tonnes/an',
    status: 'operational'
  },
  {
    id: 'INFRA-002',
    name: 'Port minéralier d\'Owendo',
    type: 'port',
    coordinates: [0.2961, 9.5097],
    description: 'Terminal portuaire spécialisé dans l\'export de minerais',
    capacity: '6 millions tonnes/an',
    status: 'operational'
  },
  {
    id: 'INFRA-003',
    name: 'Route nationale N3',
    type: 'road',
    coordinates: [0.4, 11.6],
    description: 'Axe routier principal vers les zones minières du nord',
    length_km: 450,
    status: 'operational'
  },
  {
    id: 'INFRA-004',
    name: 'Pipeline Gaz-Condensats',
    type: 'pipeline',
    coordinates: [-0.72, 9.88],
    description: 'Pipeline de transport de gaz naturel et condensats',
    length_km: 180,
    capacity: '200,000 barils/jour',
    status: 'operational'
  }
];

export const mockMarketData: MarketData[] = [
  {
    substance: 'Or',
    price_usd: 2045.80,
    change_24h: 1.2,
    symbol: 'XAU'
  },
  {
    substance: 'Manganèse',
    price_usd: 1850.00,
    change_24h: -0.5,
    symbol: 'MN'
  },
  {
    substance: 'Fer',
    price_usd: 123.45,
    change_24h: 2.1,
    symbol: 'FE'
  },
  {
    substance: 'Uranium',
    price_usd: 67.20,
    change_24h: 0.8,
    symbol: 'U3O8'
  },
  {
    substance: 'Diamant',
    price_usd: 4500.00,
    change_24h: -1.2,
    symbol: 'DIA'
  }
];

export const faqData = [
  {
    question: "Comment accéder aux données des gisements miniers ?",
    answer: "Vous pouvez consulter les informations des gisements via la section 'Gisements' ou directement sur la carte interactive. Toutes les données sont publiques et consultables librement."
  },
  {
    question: "Que signifient les certificats blockchain ?",
    answer: "Les certificats blockchain garantissent l'authenticité et la traçabilité des extractions minières. Chaque certificat est horodaté et vérifiable sur la blockchain."
  },
  {
    question: "Comment vérifier un certificat minier ?",
    answer: "Utilisez la section 'Certificats' pour entrer le hash de votre certificat. Le système vérifiera automatiquement son authenticité sur la blockchain."
  },
  {
    question: "Quelles sont les infrastructures disponibles ?",
    answer: "Le Gabon dispose de routes, chemins de fer, ports et pipelines dédiés au transport des minerais. Consultez la section 'Infrastructure' pour plus de détails."
  },
  {
    question: "Les données sont-elles mises à jour en temps réel ?",
    answer: "Les données de marché sont actualisées quotidiennement. Les informations sur les gisements et infrastructures sont mises à jour selon les rapports officiels."
  }
];