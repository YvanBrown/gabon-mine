import { Link } from 'react-router-dom';
import {
  Shield,
  Eye,
  Lock,
  FileCheck,
  Zap,
  Link as LinkIcon,
  ArrowRight,
  MapPin,
  Truck,
  Package,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { mockCertificates } from '@/lib/mockData';
import { useTransactionsData } from '@/hooks/useMiningBackend';
import { useNavigate } from 'react-router-dom';

const traceSteps = [
  {
    step: '1',
    icon: MapPin,
    title: 'Extraction & identification',
    description:
      'Chaque lot extrait est enregistré avec sa provenance exacte, la date d\'extraction, l\'opérateur responsable et le type de minerai, créant une empreinte numérique unique.',
  },
  {
    step: '2',
    icon: Truck,
    title: 'Transport & logistique',
    description:
      'Le parcours du lot est suivi en temps réel : points de transit, moyens de transport, horodatages. Chaque mouvement est inscrit sur la blockchain.',
  },
  {
    step: '3',
    icon: Package,
    title: 'Transformation & stockage',
    description:
      'Les opérations de transformation (concassage, raffinage, etc.) et les phases de stockage sont documentées et liées au lot d\'origine.',
  },
  {
    step: '4',
    icon: FileCheck,
    title: 'Export & certification',
    description:
      'à l\'export, un certificat blockchain est généré. Toute partie prenante peut vérifier l\'historique complet du lot via son hash unique.',
  },
];

const traceAdvantages = [
  {
    icon: Shield,
    title: 'Traçabilité totale',
    description: 'Chaque transaction et certificat possède un horodatage et un hash vérifiable, du site d\'extraction jusqu\'à l\'acheteur final.',
  },
  {
    icon: Lock,
    title: 'Données immuables',
    description: 'Une fois inscrites sur la blockchain, les données ne peuvent être ni modifiées ni supprimées, garantissant l\'intégrité.',
  },
  {
    icon: Eye,
    title: 'Transparence pour tous',
    description: 'Autorités, opérateurs, investisseurs et partenaires peuvent auditer les flux déclarés en toute indépendance.',
  },
  {
    icon: LinkIcon,
    title: 'Chaîne documentaire',
    description: 'Certificats, lots et transferts restent reliés entre eux par identifiants, formant une chaîne de preuves complète.',
  },
  {
    icon: Zap,
    title: 'Vérification instantanée',
    description: 'N\'importe qui peut contrôler l\'authenticité d\'un certificat ou d\'un lot à partir de son hash en quelques secondes.',
  },
  {
    icon: FileCheck,
    title: 'Conformité réglementaire',
    description: 'Les pièces sont reliées à des statuts de validité et à un émetteur identifié, facilitant les audits de conformité.',
  },
];

export default function Tracabilite() {
  const navigate = useNavigate();
  const { data: transactionsData } = useTransactionsData();
  const transactions = transactionsData?.items ?? [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-mining-dark">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-4">
        <button onClick={() => navigate(-1)} className="mb-4 px-4 py-2 rounded bg-muted text-primary font-medium hover:bg-primary/10 transition">
          ? Retour
        </button>
      </div>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="text-center mb-16 sm:mb-20">
          <div className="inline-flex items-center justify-center w-20 h-20 mb-6 bg-gradient-mining rounded-2xl shadow-glow">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-mining bg-clip-text text-transparent">
            Traçabilité minière
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto">
            Suivez chaque ressource minière de l'extraction à l'export grâce à la blockchain.
            Une transparence totale pour les opérateurs, les autorités et les investisseurs.
          </p>
        </div>

        {/* Parcours de traçabilité */}
        <section className="mb-16 sm:mb-20">
          <h2 className="text-3xl sm:text-4xl font-bold mb-12 text-center bg-gradient-mining bg-clip-text text-transparent">
            Le parcours d'une ressource
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {traceSteps.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step} className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm">
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center">
                        <span className="text-2xl font-bold text-mining-gold">{item.step}</span>
                      </div>
                      <Icon className="w-6 h-6 text-mining-gold" />
                    </div>
                    <CardTitle>{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{item.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Avantages */}
        <section className="mb-16 sm:mb-20 bg-muted/30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-12 text-center bg-gradient-mining bg-clip-text text-transparent">
            Pourquoi la traçabilité blockchain ?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {traceAdvantages.map((advantage) => {
              const Icon = advantage.icon;
              return (
                <Card key={advantage.title} className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm hover:shadow-mining transition-all duration-300">
                  <CardHeader>
                    <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-mining-gold" />
                    </div>
                    <CardTitle className="text-xl">{advantage.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{advantage.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Certificats & Transactions */}
        <section className="mb-16 sm:mb-20">
          <h2 className="text-3xl sm:text-4xl font-bold mb-12 text-center bg-gradient-mining bg-clip-text text-transparent">
            Données en direct
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            <Card className="bg-gradient-to-br from-card/95 to-card/80 border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Certificats disponibles</span>
                  <Badge variant="outline">{mockCertificates.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {mockCertificates.slice(0, 3).map((certificate) => (
                  <div key={certificate.id} className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                    <div>
                      <p className="font-medium">{certificate.id}</p>
                      <p className="text-sm text-muted-foreground">{certificate.certificate_type}</p>
                    </div>
                    <Badge variant={certificate.status === 'valid' ? 'default' : 'secondary'}>
                      {certificate.status}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-card/95 to-card/80 border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Transactions récentes</span>
                  <Badge variant="outline">{transactions.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {transactions.slice(0, 3).map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                    <div>
                      <p className="font-medium">{transaction.id}</p>
                      <p className="text-sm text-muted-foreground">{transaction.amount}</p>
                    </div>
                    <Badge variant={transaction.status === 'confirmed' ? 'default' : 'secondary'}>
                      {transaction.status}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* CTA */}
        <section className="text-center">
          <Card className="bg-gradient-to-br from-mining-gold/10 to-mining-emerald/10 border-mining-gold/30 backdrop-blur-sm">
            <CardContent className="py-12 sm:py-16">
              <h3 className="text-2xl sm:text-3xl font-bold mb-4 bg-gradient-mining bg-clip-text text-transparent">
                Découvrez aussi la tokénisation
              </h3>
              <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                Représentez vos actifs miniers sous forme de jetons numériques pour faciliter les Échanges et attirer de nouveaux investisseurs.
              </p>
              <Link to="/blockchain/tokenisation">
                <Button size="lg" className="bg-gradient-mining hover:shadow-mining">
                  Voir la tokénisation
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
