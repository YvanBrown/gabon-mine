import { useState } from 'react';
import { Activity, ArrowRight, Calendar, CheckCircle, Clock, Hash } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { ODGBot } from '@/components/chatbox/ODGBot';
import { FadeInSection, SlideIn } from '@/components/animations/AnimatedTitle';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { mockCertificates } from '@/lib/mockData';
import { useTransactionsData } from '@/hooks/useMiningBackend';

export default function Transactions() {
  const [searchTerm, setSearchTerm] = useState('');
  const {
    data: transactionsData,
    isError: isTransactionsError,
    error: transactionsError,
  } = useTransactionsData();
  const transactions = transactionsData?.items ?? [];

  const filteredTransactions = transactions.filter((transaction) => {
    const term = searchTerm.toLowerCase();
    return (
      transaction.id.toLowerCase().includes(term) ||
      transaction.transaction_hash.toLowerCase().includes(term) ||
      transaction.type.toLowerCase().includes(term)
    );
  });

  const getCertificateInfo = (certificateId: string) =>
    mockCertificates.find((certificate) => certificate.id === certificateId);

  const formatAddress = (address: string) =>
    address.length <= 16 ? address : `${address.slice(0, 8)}...${address.slice(-8)}`;

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'mining':
        return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Extraction</Badge>;
      case 'transfer':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Transfert</Badge>;
      case 'validation':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Validation</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      default:
        return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <FadeInSection>
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-primary mb-4">Transactions Blockchain</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Consultez l'historique des transactions blockchain liées aux certificats miniers.
            </p>
            <div className="mt-3">
              <Badge variant={transactionsData?.source === 'api' ? 'default' : 'secondary'}>
                Source: {transactionsData?.source === 'api' ? 'API backend' : 'mock local'}
              </Badge>
              {transactionsData?.warning && (
                <p className="text-xs text-amber-600 mt-2">
                  Réponse de secours (mock) utilisée: {transactionsData.warning}
                </p>
              )}
              {isTransactionsError && (
                <p className="text-xs text-destructive mt-2">
                  Échec API:{" "}
                  {transactionsError instanceof Error
                    ? transactionsError.message
                    : "Erreur inconnue"}
                </p>
              )}
            </div>
          </div>
        </FadeInSection>

        <SlideIn direction="up" delay={0.2}>
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <Activity className="mr-2 h-5 w-5" />
                  Historique des transactions
                </span>
                <Badge variant="outline">{filteredTransactions.length} transactions</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Rechercher par ID, hash ou type..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 mr-1 text-green-600" />
                    Confirmé : {transactions.filter((tx) => tx.status === 'confirmed').length}
                  </div>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1 text-yellow-600" />
                    En attente : {transactions.filter((tx) => tx.status === 'pending').length}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </SlideIn>

        <div className="space-y-4">
          {filteredTransactions.map((transaction, index) => {
            const certificate = getCertificateInfo(transaction.certificate_id);

            return (
              <SlideIn key={transaction.id} direction="up" delay={0.1 * index}>
                <Card className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div>
                          <CardTitle className="text-lg flex items-center">
                            {transaction.id}
                            <span className="ml-2">{getStatusIcon(transaction.status)}</span>
                          </CardTitle>
                          <CardDescription>
                            Transaction {transaction.type} - Certificat {transaction.certificate_id}
                          </CardDescription>
                        </div>
                      </div>
                      {getTypeBadge(transaction.type)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium text-sm mb-2 flex items-center">
                            <Hash className="w-4 h-4 mr-1" />
                            Hash de transaction
                          </h4>
                          <div className="bg-muted/50 p-2 rounded text-xs font-mono break-all">
                            {transaction.transaction_hash}
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Montant / Quantité :</span>
                          <span className="font-medium">{transaction.amount}</span>
                        </div>

                        <div className="flex items-center text-sm">
                          <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                          <span className="text-muted-foreground">Date :</span>
                          <span className="ml-2 font-medium">
                            {new Date(transaction.timestamp).toLocaleString('fr-FR')}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium text-sm mb-3">Flux de transaction</h4>
                          <div className="flex items-center space-x-2 text-sm">
                            <div className="bg-primary/10 px-2 py-1 rounded">
                              {formatAddress(transaction.from_address)}
                            </div>
                            <ArrowRight className="w-4 h-4 text-muted-foreground" />
                            <div className="bg-accent/10 px-2 py-1 rounded">
                              {formatAddress(transaction.to_address)}
                            </div>
                          </div>
                        </div>

                        {certificate && (
                          <div className="bg-muted/30 p-3 rounded">
                            <h4 className="font-medium text-sm mb-2">Certificat associé</h4>
                            <div className="space-y-1 text-xs">
                              <div>Type : {certificate.certificate_type}</div>
                              <div>émetteur : {certificate.issuer}</div>
                              <div>Statut : {certificate.status}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </SlideIn>
            );
          })}
        </div>

        {filteredTransactions.length === 0 && (
          <SlideIn direction="up" delay={0.3}>
            <Card>
              <CardContent className="text-center py-12">
                <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Aucune transaction trouvée</h3>
                <p className="text-muted-foreground">Essayez de modifier vos critères de recherche.</p>
              </CardContent>
            </Card>
          </SlideIn>
        )}
      </div>

      <ODGBot />
    </div>
  );
}
