import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Calendar, CheckCircle, Hash, Search, Shield, User, XCircle } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { ODGBot } from '@/components/chatbox/ODGBot';
import { FadeInSection, SlideIn } from '@/components/animations/AnimatedTitle';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { mockCertificates, mockDeposits } from '@/lib/mockData';

export default function Certificates() {
  const [searchTerm, setSearchTerm] = useState('');
  const [verificationHash, setVerificationHash] = useState('');
  const [verificationResult, setVerificationResult] = useState<'valid' | 'invalid' | null>(null);

  const filteredCertificates = mockCertificates.filter((certificate) => {
    const term = searchTerm.toLowerCase();
    return (
      certificate.id.toLowerCase().includes(term) ||
      certificate.certificate_type.toLowerCase().includes(term) ||
      certificate.issuer.toLowerCase().includes(term)
    );
  });

  const handleVerification = () => {
    if (!verificationHash.trim()) {
      setVerificationResult(null);
      return;
    }

    const found = mockCertificates.find(
      (certificate) => certificate.hash.toLowerCase() === verificationHash.toLowerCase()
    );

    setVerificationResult(found ? 'valid' : 'invalid');
  };

  const getDepositName = (depositId: string) =>
    mockDeposits.find((deposit) => deposit.id === depositId)?.name ?? 'Gisement inconnu';

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'valid':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'expired':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'pending':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      default:
        return <Shield className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'valid':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Valide</Badge>;
      case 'expired':
        return <Badge variant="destructive">Expiré</Badge>;
      case 'pending':
        return <Badge variant="secondary">En attente</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <FadeInSection>
          <div className="text-center mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary mb-3 sm:mb-4">
              Certificats Blockchain
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-3xl mx-auto px-2">
              Consultez et vérifiez l'authenticité des certificats miniers émis sur la plateforme.
            </p>
          </div>
        </FadeInSection>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          <SlideIn direction="left" delay={0.2}>
            <Card className="lg:col-span-1 mb-6 lg:mb-0">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="mr-2 h-5 w-5" />
                  Vérification de certificat
                </CardTitle>
                <CardDescription>
                  Entrez un hash pour confirmer la prèsence d'un certificat.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Hash du certificat</label>
                  <Input
                    placeholder="0xa1b2c3d4e5f6..."
                    value={verificationHash}
                    onChange={(e) => setVerificationHash(e.target.value)}
                  />
                </div>
                <Button onClick={handleVerification} className="w-full">
                  <Search className="mr-2 h-4 w-4" />
                  Vérifier
                </Button>

                {verificationResult && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <Alert
                      className={
                        verificationResult === 'valid'
                          ? 'border-green-200 bg-green-50'
                          : 'border-red-200 bg-red-50'
                      }
                    >
                      <div className="flex items-center">
                        {verificationResult === 'valid' ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                        <AlertDescription className="ml-2">
                          {verificationResult === 'valid'
                            ? 'Certificat valide et retrouvé dans les données.'
                            : 'Aucun certificat correspondant à ce hash.'}
                        </AlertDescription>
                      </div>
                    </Alert>
                  </motion.div>
                )}

                <div className="mt-6 space-y-2">
                  <h4 className="font-medium text-sm">Exemples de hash à tester</h4>
                  <div className="space-y-1">
                    {mockCertificates.slice(0, 2).map((certificate) => (
                      <button
                        key={certificate.id}
                        type="button"
                        onClick={() => setVerificationHash(certificate.hash)}
                        className="text-xs text-primary hover:underline block truncate w-full text-left"
                      >
                        {certificate.hash}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </SlideIn>

          <div className="lg:col-span-2">
            <SlideIn direction="right" delay={0.4}>
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Liste des certificats</span>
                    <Badge variant="outline">{filteredCertificates.length} certificats</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Input
                    placeholder="Rechercher par ID, type ou émetteur..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </CardContent>
              </Card>
            </SlideIn>

            <div className="space-y-4">
              {filteredCertificates.map((certificate, index) => (
                <SlideIn key={certificate.id} direction="up" delay={0.1 * index}>
                  <Card className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg flex items-center">
                            {getStatusIcon(certificate.status)}
                            <span className="ml-2">{certificate.id}</span>
                          </CardTitle>
                          <CardDescription className="mt-1">
                            {certificate.certificate_type}
                          </CardDescription>
                        </div>
                        {getStatusBadge(certificate.status)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <div className="flex items-center text-sm">
                            <User className="w-4 h-4 mr-2 text-muted-foreground" />
                            <span className="text-muted-foreground">émetteur :</span>
                            <span className="ml-2 font-medium">{certificate.issuer}</span>
                          </div>
                          <div className="flex items-center text-sm">
                            <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                            <span className="text-muted-foreground">Date d'Émission :</span>
                            <span className="ml-2 font-medium">
                              {new Date(certificate.issued_date).toLocaleDateString('fr-FR')}
                            </span>
                          </div>
                          <div className="flex items-start text-sm">
                            <span className="text-muted-foreground">Gisement :</span>
                            <span className="ml-2 font-medium">
                              {getDepositName(certificate.deposit_id)}
                            </span>
                          </div>
                          <div className="flex items-start text-sm">
                            <span className="text-muted-foreground">Quantité :</span>
                            <span className="ml-2 font-medium">{certificate.quantity}</span>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center text-sm">
                            <Hash className="w-4 h-4 mr-2 text-muted-foreground" />
                            <span className="text-muted-foreground">Hash :</span>
                          </div>
                          <div className="bg-muted/50 p-2 rounded text-xs font-mono break-all">
                            {certificate.hash}
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setVerificationHash(certificate.hash)}
                            className="w-full mt-2"
                          >
                            Vérifier ce certificat
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </SlideIn>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ODGBot />
    </div>
  );
}
