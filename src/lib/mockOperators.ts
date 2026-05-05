/**
 * Données d'exemple pour la plateforme ODG Mining
 */

import {
  Operator,
  Commodity,
  Permit,
  BlogArticle,
  CommodityType,
  PermitType,
  OperatorStatus,
  BlogCategory
} from '@/types';

/**
 * Liste des opérateurs miniers
 */
export const mockOperators: Operator[] = [
  {
    id: 'OP001',
    name: 'MYANING',
    logo: '??',
    type: 'Multinationale',
    status: OperatorStatus.ACTIVE,
    foundedYear: 2005,
    headquarters: 'Libreville, Gabon',
    employees: 450,
    website: 'www.cmg-gabon.ga',
    email: 'contact@cmg-gabon.ga',
    phone: '+241 11 22 33 44',
    description: 'Leader de l\'exploitation minière au Gabon avec plus de 15 ans d\'expérience dans l\'extraction d\'or et de manganèse.',
    image: '/images/operators-hero.jpg',
    permits: [
      {
        id: 'PERM001',
        type: PermitType.EXPLOITATION,
        issueDate: '2020-01-15',
        expiryDate: '2030-01-15',
        area: 250,
        status: 'Valide',
        coordinates: { lat: 0.5, lng: 11.5 },
        region: 'Ogooué-Ivindo'
      }
    ],
    commodities: [
      {
        id: 'COMM001',
        type: CommodityType.GOLD,
        quantity: 50000,
        unit: 'kg',
        production: 5000,
        productionUnit: 'kg/an',
        percentage: 70
      },
      {
        id: 'COMM002',
        type: CommodityType.SILVER,
        quantity: 15000,
        unit: 'kg',
        production: 1500,
        productionUnit: 'kg/an',
        percentage: 30
      }
    ]
  },
  {
    id: 'OP004',
    name: 'BIO-GAZ',
    logo: '??',
    type: 'Entreprise',
    status: OperatorStatus.ACTIVE,
    foundedYear: 2018,
    headquarters: 'Lambaréné, Gabon',
    employees: 120,
    website: 'www.bio-gaz.ga',
    email: 'contact@bio-gaz.ga',
    phone: '+241 44 55 66 77',
    description: 'Opérateur spécialisé dans les solutions bioÉnergétiques et la valorisation responsable des ressources.',
    image: '/images/capture-ecran-2025-08-28-135649.jpg',
    permits: [
      {
        id: 'PERM004',
        type: PermitType.EXPLORATION,
        issueDate: '2023-02-10',
        expiryDate: '2027-02-10',
        area: 95,
        status: 'Valide',
        coordinates: { lat: -0.7, lng: 10.2 },
        region: 'Moyen-Ogooué'
      }
    ],
    commodities: [
      {
        id: 'COMM007',
        type: CommodityType.SILVER,
        quantity: 9000,
        unit: 'kg',
        production: 900,
        productionUnit: 'kg/an',
        percentage: 100
      }
    ]
  },
  {
    id: 'OP002',
    name: 'Ministère des Mines de l\'environnement',
    logo: '??',
    type: 'PME',
    status: OperatorStatus.ACTIVE,
    foundedYear: 2010,
    headquarters: 'Port-Gentil, Gabon',
    employees: 180,
    website: 'www.rmg-gabon.ga',
    email: 'info@rmg-gabon.ga',
    phone: '+241 22 33 44 55',
    description: 'Société spécialisée dans l\'extraction de l\'argent et du platine avec des opérations respectueuses de l\'environnement.',
    image: '/images/vue-aerienne-cim-2.jpg',
    permits: [
      {
        id: 'PERM002',
        type: PermitType.EXPLORATION,
        issueDate: '2022-06-01',
        expiryDate: '2025-06-01',
        area: 150,
        status: 'Valide',
        coordinates: { lat: -1.5, lng: 10.5 },
        region: 'Haut-Ogooué'
      }
    ],
    commodities: [
      {
        id: 'COMM003',
        type: CommodityType.SILVER,
        quantity: 25000,
        unit: 'kg',
        production: 2500,
        productionUnit: 'kg/an',
        percentage: 60
      },
      {
        id: 'COMM004',
        type: CommodityType.PLATINUM,
        quantity: 500,
        unit: 'kg',
        production: 50,
        productionUnit: 'kg/an',
        percentage: 40
      }
    ]
  },
  {
    id: 'OP003',
    name: 'Nano explore',
    logo: '??',
    type: 'Coopérative',
    status: OperatorStatus.ACTIVE,
    foundedYear: 2015,
    headquarters: 'Franceville, Gabon',
    employees: 95,
    website: 'www.do-diamonds.ga',
    email: 'diamonds@do.ga',
    phone: '+241 33 44 55 66',
    description: 'Production et certification d\'or et de platine avec traçabilité blockchain complète.',
    image: '/images/a4d9128e-aaca-4ea6-a49b-631337b4f6b2.png',
    permits: [
      {
        id: 'PERM003',
        type: PermitType.EXPLOITATION,
        issueDate: '2019-03-20',
        expiryDate: '2029-03-20',
        area: 80,
        status: 'Valide',
        coordinates: { lat: -1.0, lng: 13.0 },
        region: 'Haut-Ogooué'
      }
    ],
    commodities: [
      {
        id: 'COMM005',
        type: CommodityType.GOLD,
        quantity: 30000,
        unit: 'kg',
        production: 3000,
        productionUnit: 'kg/an',
        percentage: 75
      },
      {
        id: 'COMM006',
        type: CommodityType.PLATINUM,
        quantity: 1000,
        unit: 'kg',
        production: 100,
        productionUnit: 'kg/an',
        percentage: 25
      }
    ]
  }
];

/**
 * Articles de blog
 */
export const mockBlogArticles: BlogArticle[] = [
  {
    id: 'ART001',
    title: 'Nouveau permis d\'exploitation pour CMG au Gabon',
    slug: 'nouveau-permis-cmg-gabon',
    excerpt: 'La Compagnie Minière du Gabon a obtenu un nouveau permis d\'exploitation pour une durée de 10 ans.',
    content: `
      # Nouveau permis d'exploitation pour CMG au Gabon

      La Compagnie Minière du Gabon (CMG) a récemment obtenu un nouveau permis d'exploitation pour une durée de 10 ans,
      couvrant une zone de 250 km² dans la région de l'Ogooué-Ivindo.

      ## Détails du permis

      - **Zone couverte**: 250 km²
      - **Durée**: 10 ans (2020-2030)
      - **Commodités**: Or et Manganèse
      - **Production estimée**: 5,000 tonnes/an

      ## Impact économique

      Ce permis devrait générerer près de 50 millions USD en revenus annuels et créer 200 nouveaux emplois
      dans la région.
    `,
    image: 'https://images.pexels.com/photos/416405/pexels-photo-416405.jpeg?auto=compress&cs=tinysrgb&w=1200',
    category: BlogCategory.PERMITS,
    author: 'Dr. Jean Dubois',
    publishDate: '2024-11-20',
    updatedDate: '2024-11-20',
    readTime: 5,
    featured: true,
    tags: ['permis', 'CMG', 'exploitation', 'Gabon']
  },
  {
    id: 'ART002',
    title: 'Blockchain appliquée à la traçabilité minière au Gabon',
    slug: 'blockchain-tracabilite-miniere-gabon',
    excerpt: 'Découvrez comment la technologie blockchain révolutionne la traçabilité des minerais au Gabon.',
    content: `
      # Blockchain appliquée à la traçabilité minière au Gabon

      La technologie blockchain offre des solutions innovantes pour garantir la traçabilité complète
      des minerais depuis leur extractionjusqu'à leur commercialisation.

      ## Avantages de la blockchain

      1. **Transparence**: Chaque transaction est enregistrée de manière immuable
      2. **Sécurité**: Les données sont chiffrées et distribuées
      3. **Traçabilité**: Suivi complet de la chaîne d'approvisionnement
      4. **Certification**: Preuve d'origine et d'authenticité

      ## Implémentation au Gabon

      Le gouvernement gabonais s'engage à mettre en place une plateforme blockchain nationale
      pour la certification des minerais.
    `,
    image: 'https://images.pexels.com/photos/8566473/pexels-photo-8566473.jpeg?auto=compress&cs=tinysrgb&w=1200',
    category: BlogCategory.BLOCKCHAIN,
    author: 'Prof. Marie Laurent',
    publishDate: '2024-11-15',
    updatedDate: '2024-11-18',
    readTime: 8,
    featured: true,
    tags: ['blockchain', 'traçabilité', 'technologie', 'certification']
  },
  {
    id: 'ART003',
    title: 'Développement durable dans l\'exploitation minière',
    slug: 'developpement-durable-exploitation-miniere',
    excerpt: 'Les défis et opportunités de l\'exploitation minière respectueuse de l\'environnement.',
    content: `
      # Développement durable dans l'exploitation minière

      L'exploitation minière durable combine la production efficace avec la prèservation
      de l'environnement et le bien-être des communautés locales.

      ## Principes clés

      - Minimisation de l'impact environnemental
      - Respect des droits des travailleurs
      - Contribution au développement local
      - Restauration des sites miniers

      ## Cas de succès au Gabon

      Plusieurs opérateurs miniers gabonais se distinguent par leurs initiatives
      de développement durable et de responsabilité sociale.
    `,
    image: 'https://images.pexels.com/photos/2982633/pexels-photo-2982633.jpeg?auto=compress&cs=tinysrgb&w=1200',
    category: BlogCategory.SUSTAINABILITY,
    author: 'Ing. Pierre Müller',
    publishDate: '2024-11-10',
    updatedDate: '2024-11-10',
    readTime: 6,
    featured: false,
    tags: ['durabilité', 'environnement', 'RSE', 'développement']
  }
];

/**
 * Fonction pour générerer un pseudo-hash SHA256
 */
export const generatePseudoHash = (operatorId: string, permitId: string, timestamp: string): string => {
  const input = `${operatorId}${permitId}${timestamp}`;
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(64, '0');
};

/**
 * Fonction pour générerer un contrat intelligent simulé
 */
export const generateSmartContract = (
  operatorId: string,
  permitId: string,
  commodity: CommodityType,
  quantity: number,
  operatorNameOverride?: string
) => {
  const timestamp = new Date().toISOString();
  const operator = mockOperators.find(op => op.id === operatorId);
  
  return {
    id: `SC_${Date.now()}`,
    hash: generatePseudoHash(operatorId, permitId, timestamp),
    timestamp,
    operatorId,
    operatorName: operatorNameOverride || operator?.name || 'Unknown',
    permitId,
    commodity,
    quantity,
    status: 'pending' as const,
    blockNumber: Math.floor(Math.random() * 1000000) + 10000000
  };
};
