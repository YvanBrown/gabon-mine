/**
 * Composant carte pour afficher un opérateur minier
 * Affiche les informations principales et permet la navigation vers les détails
 */

import { Operator } from '@/types/mining';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight, MapPin, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CommodityTag } from './CommodityTag';

interface OperatorCardProps {
  operator: Operator;
}

export const OperatorCard = ({ operator }: OperatorCardProps) => {
  const statusColors = {
    'Actif': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'En attente': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    'Suspendu': 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  return (
    <Card className="group hover:shadow-mining transition-all duration-300 hover:scale-[1.02] bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm overflow-hidden">
      <div className="absolute inset-0 bg-gradient-primary opacity-0 group-hover:opacity-5 transition-opacity duration-300" />
      
      <CardHeader className="relative">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="text-4xl p-3 bg-mining-gold/10 rounded-xl border border-mining-gold/20 shadow-glow">
              {operator.logo}
            </div>
            <div>
              <CardTitle className="text-xl font-bold bg-gradient-mining bg-clip-text text-transparent">
                {operator.name}
              </CardTitle>
              <Badge className={`mt-2 ${statusColors[operator.status]}`}>
                {operator.status}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {operator.description}
        </p>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <FileText className="w-4 h-4 text-mining-gold" />
            <span>{operator.permits.length} permis actif{operator.permits.length > 1 ? 's' : ''}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4 text-mining-gold" />
            <span>{operator.permits[0]?.area.toFixed(1)} km² de superficie</span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Commodités
          </p>
          <div className="flex flex-wrap gap-2">
            {operator.commodities.map((commodity) => (
              <CommodityTag key={commodity.id} commodity={commodity} />
            ))}
          </div>
        </div>

        <Link to={`/operator/${operator.id}`}>
          <Button 
            className="w-full mt-4 group/btn bg-gradient-mining hover:shadow-mining transition-all duration-300"
            variant="default"
          >
            Voir les détails
            <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
};
