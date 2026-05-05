import { useState } from 'react';
import { motion } from 'framer-motion';
import { Truck, Train, Ship, Zap, Map, Info, Filter } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { ODGBot } from '@/components/chatbox/ODGBot';
import { FadeInSection, SlideIn, HoverCard } from '@/components/animations/AnimatedTitle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MiningMap } from '@/components/webgis/MiningMap';
import { useDepositsData, useInfrastructureData } from '@/hooks/useMiningBackend';

export default function Infrastructure() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [showMap, setShowMap] = useState(false);
  const {
    data: infrastructureData,
    isError: isInfrastructureError,
    error: infrastructureError,
  } = useInfrastructureData();
  const { data: depositsData } = useDepositsData();
  const infrastructureItems = infrastructureData?.items ?? [];
  const deposits = depositsData?.items ?? [];

  const types = ['all', 'road', 'railway', 'pipeline', 'port'];
  const typeLabels = {
    all: 'Tous',
    road: 'Routes',
    railway: 'Chemins de fer',
    pipeline: 'Pipelines',
    port: 'Ports'
  };

  const filteredInfrastructure = infrastructureItems.filter(infra => {
    const matchesSearch = infra.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         infra.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || infra.type === selectedType;
    return matchesSearch && matchesType;
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'road':
        return <Truck className="w-5 h-5" />;
      case 'railway':
        return <Train className="w-5 h-5" />;
      case 'pipeline':
        return <Zap className="w-5 h-5" />;
      case 'port':
        return <Ship className="w-5 h-5" />;
      default:
        return <Map className="w-5 h-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'road':
        return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
      case 'railway':
        return 'bg-blue-100 text-blue-800 hover:bg-blue-100';
      case 'pipeline':
        return 'bg-purple-100 text-purple-800 hover:bg-purple-100';
      case 'port':
        return 'bg-teal-100 text-teal-800 hover:bg-teal-100';
      default:
        return 'bg-primary/10 text-primary hover:bg-primary/10';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'operational':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Opérationnel</Badge>;
      case 'under_construction':
        return <Badge variant="secondary">En construction</Badge>;
      case 'planned':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Planifié</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const stats = [
    { label: 'Routes actives', value: infrastructureItems.filter(i => i.type === 'road').length, icon: Truck },
    { label: 'Lignes ferroviaires', value: infrastructureItems.filter(i => i.type === 'railway').length, icon: Train },
    { label: 'Pipelines', value: infrastructureItems.filter(i => i.type === 'pipeline').length, icon: Zap },
    { label: 'Ports miniers', value: infrastructureItems.filter(i => i.type === 'port').length, icon: Ship }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <FadeInSection>
          <div className="text-center mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary mb-3 sm:mb-4">Infrastructure Minière</h1>
            <p className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-3xl mx-auto px-2">
              Découvrez les infrastructures de transport et logistiques qui soutiennent 
              l'industrie minière gabonaise.
            </p>
            <div className="mt-3">
              <Badge variant={infrastructureData?.source === 'api' ? 'default' : 'secondary'}>
                Source: {infrastructureData?.source === 'api' ? 'API backend' : 'mock local'}
              </Badge>
              {infrastructureData?.warning && (
                <p className="text-xs text-amber-600 mt-2">
                  Réponse de secours (mock) utilisée: {infrastructureData.warning}
                </p>
              )}
              {isInfrastructureError && (
                <p className="text-xs text-destructive mt-2">
                  Échec API:{" "}
                  {infrastructureError instanceof Error
                    ? infrastructureError.message
                    : "Erreur inconnue"}
                </p>
              )}
            </div>
          </div>
        </FadeInSection>

        {/* Stats */}
        <SlideIn direction="up" delay={0.2}>
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
              >
                <Card>
                  <CardContent className="p-3 sm:p-4 text-center">
                    <div className="flex justify-center mb-2">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <stat.icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                      </div>
                    </div>
                    <div className="text-xl sm:text-2xl font-bold text-primary">{stat.value}</div>
                    <p className="text-xs sm:text-sm text-muted-foreground">{stat.label}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </SlideIn>

        {/* Controls */}
        <SlideIn direction="up" delay={0.3}>
          <Card className="mb-8">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                <CardTitle className="flex items-center">
                  <Filter className="mr-2 h-5 w-5" />
                  Recherche et Filtres
                </CardTitle>
                <Button
                  variant="outline"
                  onClick={() => setShowMap(!showMap)}
                  className="mt-4 sm:mt-0"
                >
                  <Map className="mr-2 h-4 w-4" />
                  {showMap ? 'Masquer' : 'Afficher'} la Carte
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Rechercher</label>
                  <Input
                    placeholder="Nom ou description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Type d'infrastructure</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {types.slice(0, 3).map((type) => (
                      <Button
                        key={type}
                        variant={selectedType === type ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedType(type)}
                        className="text-xs"
                      >
                        {typeLabels[type as keyof typeof typeLabels]}
                      </Button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {types.slice(3).map((type) => (
                      <Button
                        key={type}
                        variant={selectedType === type ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedType(type)}
                        className="text-xs"
                      >
                        {typeLabels[type as keyof typeof typeLabels]}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </SlideIn>

        {/* Map */}
        {showMap && (
          <SlideIn direction="up" delay={0.4}>
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Localisation des Infrastructures</CardTitle>
                <CardDescription>
                  Visualisez l'emplacement des infrastructures sur la carte du Gabon
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[500px] rounded-lg overflow-hidden">
                  <MiningMap deposits={deposits} infrastructure={filteredInfrastructure} />
                </div>
              </CardContent>
            </Card>
          </SlideIn>
        )}

        {/* Infrastructure List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredInfrastructure.map((infrastructure, index) => (
            <SlideIn key={infrastructure.id} direction="up" delay={0.1 * index}>
              <HoverCard>
                <Card className="h-full">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${getTypeColor(infrastructure.type)}`}>
                          {getTypeIcon(infrastructure.type)}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{infrastructure.name}</CardTitle>
                          <CardDescription>
                            {typeLabels[infrastructure.type as keyof typeof typeLabels]}
                          </CardDescription>
                        </div>
                      </div>
                      {getStatusBadge(infrastructure.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        {infrastructure.description}
                      </p>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {infrastructure.length_km && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Longueur:</span>
                            <span className="text-sm font-medium">{infrastructure.length_km} km</span>
                          </div>
                        )}
                        {infrastructure.capacity && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Capacité:</span>
                            <span className="text-sm font-medium">{infrastructure.capacity}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center text-sm">
                        <Map className="w-4 h-4 mr-2 text-muted-foreground" />
                        <span className="text-muted-foreground">Coordonnées:</span>
                        <span className="ml-2 font-mono text-xs">
                          {infrastructure.coordinates[0].toFixed(4)}, {infrastructure.coordinates[1].toFixed(4)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </HoverCard>
            </SlideIn>
          ))}
        </div>

        {filteredInfrastructure.length === 0 && (
          <SlideIn direction="up" delay={0.3}>
            <Card>
              <CardContent className="text-center py-12">
                <Info className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Aucune infrastructure trouvée</h3>
                <p className="text-muted-foreground">
                  Essayez de modifier vos critères de recherche.
                </p>
              </CardContent>
            </Card>
          </SlideIn>
        )}
      </div>

      <ODGBot />
    </div>
  );
}
