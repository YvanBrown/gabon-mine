import { Link } from 'react-router-dom';
import {
  Shield,
  Link as LinkIcon,
  Eye,
  Lock,
  FileCheck,
  Zap,
  Globe,
  ArrowRight,
  Coins,
  Layers,
  BarChart3,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { mockCertificates } from '@/lib/mockData';
import { useTransactionsData } from '@/hooks/useMiningBackend';

const benefits = [
  {
    icon: Shield,
    title: 'Traçabilité totale',
    description: 'Chaque transaction et certificat possède un horodatage et un hash vérifiable.',
  },
  {
    icon: Lock,
    title: 'Sécurité renforcée',
    description: 'Les données critiques sont représentées sous forme de preuves immuables.',
  },
  {
    icon: Eye,
    title: 'Transparence',
    description: 'Les autorités, opérateurs et partenaires peuvent auditer les flux déclarés.',
  },
  {
    icon: LinkIcon,
    title: 'Chaîne documentaire',
    description: 'Les certificats, lots et transferts restent reliés entre eux par identifiants.',
  },
  {
    icon: Zap,
    title: 'Vérification rapide',
    description: 'La plateforme permet de contrôler un certificat à partir de son hash.',
  },
  {
    icon: FileCheck,
    title: 'Conformité',
    description: 'Les pièces peuvent être reliées à des statuts de validité et à un émetteur.',
  },
];

export default function BlockchainInfo() {
  const { data: transactionsData } = useTransactionsData();
  const transactions = transactionsData?.items ?? [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-mining-dark">
      <Navbar />

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="text-center mb-16 sm:mb-20">
          <div className="inline-flex items-center justify-center w-20 h-20 mb-6 bg-gradient-mining rounded-2xl shadow-glow">
            <LinkIcon className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-mining bg-clip-text text-transparent">
            Tokénisation & Traçabilité Minière
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto">
            ODG Mining utilise la blockchain pour tokéniser les ressources minières et assurer
            la traçabilité complète des flux, des certificats aux transactions.
          </p>
        </div>

        {/* Tokénisation */}
        <section id="tokenisation" className="mb-16 sm:mb-20 scroll-mt-24">
          <h2 className="text-3xl sm:text-4xl font-bold mb-8 text-center bg-gradient-mining bg-clip-text text-transparent">
            Tokénisation des ressources
          </h2>
          <p className="text-center text-muted-foreground max-w-3xl mx-auto mb-12">
            La tokénisation permet de représenter les actifs miniers sous forme de jetons numériques
            sur la blockchain, facilitant leur Échange, leur suivi et leur valorisation.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <Card className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm hover:shadow-mining transition-all duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center mb-4">
                  <Coins className="w-6 h-6 text-mining-gold" />
                </div>
                <CardTitle className="text-xl">Jetons d'actifs miniers</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Chaque lot de production est représenté par un jeton unique, garantissant
                  l'authenticité et la propriété de la ressource extraite.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm hover:shadow-mining transition-all duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center mb-4">
                  <Layers className="w-6 h-6 text-mining-gold" />
                </div>
                <CardTitle className="text-xl">Fractionnement</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Les actifs miniers peuvent être fractionnés en parts numériques, ouvrant
                  l'accès à de nouveaux investisseurs et partenaires.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm hover:shadow-mining transition-all duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-mining-gold" />
                </div>
                <CardTitle className="text-xl">Valorisation en temps réel</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  La valeur des jetons est indexée sur les cours des matières premières,
                  permettant une Évaluation transparente et actualisée.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Traçabilité */}
        <section id="tracabilite" className="mb-16 sm:mb-20 scroll-mt-24">
          <h2 className="text-3xl sm:text-4xl font-bold mb-8 text-center bg-gradient-mining bg-clip-text text-transparent">
            Traçabilité complète
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm">
              <CardHeader>
                <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center mb-4">
                  <span className="text-2xl font-bold text-mining-gold">1</span>
                </div>
                <CardTitle>Extraction</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Chaque lot extrait est enregistré avec sa provenance, sa date et son opérateur,
                  créant une empreinte numérique infalsifiable.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm">
              <CardHeader>
                <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center mb-4">
                  <span className="text-2xl font-bold text-mining-gold">2</span>
                </div>
                <CardTitle>Transport & Transformation</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Chaque Étape du parcours - transport, stockage, transformation - est horodatée
                  et liée au jeton d'origine.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm">
              <CardHeader>
                <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center mb-4">
                  <span className="text-2xl font-bold text-mining-gold">3</span>
                </div>
                <CardTitle>Export & Vérification</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  à l'export, toute partie prenante peut vérifier l'historique complet
                  du lot via son certificat blockchain.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mb-16 sm:mb-20">
          <h2 className="text-3xl sm:text-4xl font-bold mb-8 text-center bg-gradient-mining bg-clip-text text-transparent">
            Comment ça fonctionne ?
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm">
              <CardHeader>
                <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center mb-4">
                  <span className="text-2xl font-bold text-mining-gold">1</span>
                </div>
                <CardTitle>Émission</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Un certificat est généré pour une opération, un lot ou une conformité donnée.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm">
              <CardHeader>
                <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center mb-4">
                  <span className="text-2xl font-bold text-mining-gold">2</span>
                </div>
                <CardTitle>Enregistrement</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Les métadonnées essentielles sont associées à un hash, un émetteur et un statut.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm">
              <CardHeader>
                <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center mb-4">
                  <span className="text-2xl font-bold text-mining-gold">3</span>
                </div>
                <CardTitle>Vérification</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Un utilisateur peut ensuite consulter ou vérifier la pièce depuis l'interface.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mb-16 sm:mb-20 bg-muted/30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-12 text-center bg-gradient-mining bg-clip-text text-transparent">
            Avantages de la blockchain
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <Card
                  key={benefit.title}
                  className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm hover:shadow-mining transition-all duration-300"
                >
                  <CardHeader>
                    <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-mining-gold" />
                    </div>
                    <CardTitle className="text-xl">{benefit.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{benefit.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="mb-16 sm:mb-20">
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
                  <div
                    key={certificate.id}
                    className="flex items-center justify-between rounded-lg border border-border/50 p-3"
                  >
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
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between rounded-lg border border-border/50 p-3"
                  >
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

        <section className="text-center">
          <Card className="bg-gradient-to-br from-mining-gold/10 to-mining-emerald/10 border-mining-gold/30 backdrop-blur-sm">
            <CardContent className="py-12 sm:py-16">
              <h3 className="text-2xl sm:text-3xl font-bold mb-4 bg-gradient-mining bg-clip-text text-transparent">
                Explorer les données blockchain
              </h3>
              <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                Consultez les certificats et les transactions disponibles dans les pages dédiées.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/blockchain/certificates">
                  <Button size="lg" className="bg-gradient-mining hover:shadow-mining w-full sm:w-auto">
                    Voir les certificats
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to="/blockchain/transactions">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto">
                    <Globe className="w-4 h-4 mr-2" />
                    Voir les transactions
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
