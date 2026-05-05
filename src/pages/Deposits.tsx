import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Building, Calendar, TrendingUp, Filter } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { ODGBot } from '@/components/chatbox/ODGBot';
import { FadeInSection, SlideIn } from '@/components/animations/AnimatedTitle';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useDepositsData } from '@/hooks/useMiningBackend';
import { useNavigate } from 'react-router-dom';

export default function Deposits() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubstance, setSelectedSubstance] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const {
    data: depositsData,
    isLoading,
    isError,
    error,
  } = useDepositsData();
  const deposits = depositsData?.items ?? [];

  const substances = ['all', ...new Set(deposits.map(d => d.substance))];
  const statuses = ['all', 'active', 'exploration', 'closed'];

  const filteredDeposits = deposits.filter(deposit => {
    const matchesSearch = deposit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         deposit.substance.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         deposit.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubstance = selectedSubstance === 'all' || deposit.substance === selectedSubstance;
    const matchesStatus = selectedStatus === 'all' || deposit.status === selectedStatus;
    return matchesSearch && matchesSubstance && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Actif</Badge>;
      case 'exploration':
        return <Badge variant="secondary">Exploration</Badge>;
      case 'closed':
        return <Badge variant="destructive">Fermé</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const navigate = useNavigate();

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-4">
        <button onClick={() => navigate(-1)} className="mb-4 px-4 py-2 rounded bg-muted text-primary font-medium hover:bg-primary/10 transition">
          ? Retour
        </button>
      </div>
      <div className="max-w-7xl mx-auto px-4">
        <FadeInSection>
          <div className="text-center mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary mb-3 sm:mb-4">Base de Données des Gisements</h1>
            <p className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-3xl mx-auto px-2">
              Consultez les informations détaillées sur tous les gisements miniers répertoriés au Gabon.
            </p>
            <div className="mt-3">
              <Badge variant={depositsData?.source === 'api' ? 'default' : 'secondary'}>
                Source: {depositsData?.source === 'api' ? 'API backend' : 'mock local'}
              </Badge>
              {isLoading && <p className="text-xs text-muted-foreground mt-2">Chargement des gisements...</p>}
              {depositsData?.warning && (
                <p className="text-xs text-amber-600 mt-2">
                  Réponse de secours (mock) utilisée: {depositsData.warning}
                </p>
              )}
              {isError && (
                <p className="text-xs text-destructive mt-2">
                  Échec API: {error instanceof Error ? error.message : "Erreur inconnue"}
                </p>
              )}
            </div>
          </div>
        </FadeInSection>
        {/* Filters */}
        <SlideIn direction="up" delay={0.2}>
          <Card className="mb-6 sm:mb-8">
            <CardHeader>
              <CardTitle className="flex items-center text-base sm:text-lg">
                <Filter className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                Recherche et Filtres
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* ...existing code for filters... */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Rechercher</label>
                  <Input
                    placeholder="Nom, substance, compagnie..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Substance</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
                    {substances.map((substance) => (
                      <Button
                        key={substance}
                        variant={selectedSubstance === substance ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedSubstance(substance)}
                        className="text-xs"
                      >
                        {substance === 'all' ? 'Toutes' : substance}
                      </Button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Statut</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
                    {statuses.map((status) => (
                      <Button
                        key={status}
                        variant={selectedStatus === status ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedStatus(status)}
                        className="text-xs"
                      >
                        {status === 'all' ? 'Tous' : 
                         status === 'active' ? 'Actif' :
                         status === 'exploration' ? 'Exploration' : 'Fermé'}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </SlideIn>
        {/* Results Summary */}
        <SlideIn direction="up" delay={0.3}>
          <div className="mb-6">
            <p className="text-muted-foreground">
              <span className="font-medium">{filteredDeposits.length}</span> gisement(s) trouvé(s)
            </p>
          </div>
        </SlideIn>
        {/* Desktop Table View */}
        <SlideIn direction="up" delay={0.4}>
          <div className="hidden md:block">
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Substance</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Réserves</TableHead>
                    <TableHead>Compagnie</TableHead>
                    <TableHead>Province</TableHead>
                    <TableHead>Découverte</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDeposits.map((deposit, index) => (
                    <motion.tr
                      key={deposit.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-muted/50 transition-colors"
                    >
                      <TableCell className="font-medium">{deposit.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{deposit.substance}</Badge>
                      </TableCell>
                      <TableCell>{getStatusBadge(deposit.status)}</TableCell>
                      <TableCell>{deposit.reserves}</TableCell>
                      <TableCell>{deposit.company}</TableCell>
                      <TableCell>{deposit.province}</TableCell>
                      <TableCell>{deposit.discovery_date}</TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        </SlideIn>
        {/* Mobile Card View */}
        <div className="md:hidden space-y-4">
          {filteredDeposits.map((deposit, index) => (
            <SlideIn key={deposit.id} direction="up" delay={index * 0.1}>
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{deposit.name}</CardTitle>
                      <CardDescription className="flex items-center mt-1">
                        <Building className="w-4 h-4 mr-1" />
                        {deposit.company}
                      </CardDescription>
                    </div>
                    {getStatusBadge(deposit.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Substance</span>
                      <Badge variant="outline">{deposit.substance}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Réserves</span>
                      <span className="text-sm font-medium">{deposit.reserves}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Province</span>
                      <div className="flex items-center text-sm">
                        <MapPin className="w-3 h-3 mr-1" />
                        {deposit.province}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Découverte</span>
                      <div className="flex items-center text-sm">
                        <Calendar className="w-3 h-3 mr-1" />
                        {deposit.discovery_date}
                      </div>
                    </div>
                    <div className="pt-2 border-t border-border">
                      <p className="text-xs text-muted-foreground">{deposit.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </SlideIn>
          ))}
        </div>
        <ODGBot />
      </div>
    </div>
  );
}
