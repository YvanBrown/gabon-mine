/**
 * Page Opérateurs - Affiche la liste de tous les opérateurs miniers
 */

import { Navbar } from '@/components/layout/Navbar';
import { BackButton } from '@/components/navigation/BackButton';
import { OperatorCard } from '@/components/operators/OperatorCard';
import { FadeInSection, SlideIn } from '@/components/animations/AnimatedTitle';
import { mockOperators } from '@/lib/mockOperators';
import { useOperatorsData } from '@/hooks/useMiningBackend';
import {
  OPERATOR_STATUS_FILTERS,
  OperatorStatusFilter,
  filterOperators,
  getOperatorStats,
} from '@/lib/operators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { PageHeroBackground } from '@/components/ui/PageHeroBackground';

export default function OperatorsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<OperatorStatusFilter>('all');
  const {
    data: operatorsData,
    isLoading,
    isError,
    error,
  } = useOperatorsData();
  const operators = operatorsData?.items ?? mockOperators;

  const filteredOperators = filterOperators(operators, searchTerm, selectedStatus);
  const operatorStats = getOperatorStats(operators);

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-4">
        <BackButton className="mb-4" />
      </div>

            <PageHeroBackground
        image="/images/operators-hero.jpg"
        imageAlt="Opérateurs miniers du Gabon"
        className="mb-8 sm:mb-12"
        imageClassName="object-[center_60%]"
      >
        <div className="w-full text-center">
          <h1 className="odg-hero-title mx-auto">Operateurs Miniers du Gabon</h1>
          <p className="odg-hero-subtitle mx-auto">
            Découvrez les différents opérateurs miniers opérant au Gabon, leurs permis et leurs commodités.
          </p>
        </div>
      </PageHeroBackground>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <FadeInSection delay={0.2} className="mb-8">
          <div className="space-y-4">
            <div className="text-xs text-muted-foreground">
              Source: {operatorsData?.source === 'api' ? 'API backend' : 'mock local'}
              {isLoading ? ' (chargement...)' : ''}
              {isError && ` (erreur: ${error instanceof Error ? error.message : 'inconnue'})`}
              {operatorsData?.warning && ` (fallback: ${operatorsData.warning})`}
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Chercher un opérateur..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <div className="flex gap-2 flex-wrap">
                {OPERATOR_STATUS_FILTERS.map((status) => (
                  <Button
                    key={status}
                    variant={selectedStatus === status ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedStatus(status)}
                  >
                    {status === 'all' ? 'Tous' : status}
                  </Button>
                ))}
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              {filteredOperators.length} opérateur{filteredOperators.length > 1 ? 's' : ''}
            </p>
          </div>
        </FadeInSection>

        {filteredOperators.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOperators.map((operator, index) => (
              <SlideIn key={operator.id} delay={index * 0.1} direction="up">
                <OperatorCard operator={operator} delay={index * 0.1} />
              </SlideIn>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground">
              Aucun opérateur trouvé pour votre recherche.
            </p>
          </div>
        )}

        <FadeInSection delay={0.4} className="mt-12 pt-8 border-t">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-3xl font-bold text-primary">{operatorStats.totalOperators}</p>
              <p className="text-sm text-muted-foreground">Opérateurs</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary">{operatorStats.totalCommodities}</p>
              <p className="text-sm text-muted-foreground">Commodités</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary">{operatorStats.totalPermits}</p>
              <p className="text-sm text-muted-foreground">Permis</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary">
                {operatorStats.totalEmployees.toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">Employés</p>
            </div>
          </div>
        </FadeInSection>
      </div>
    </div>
  );
}
