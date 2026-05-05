/**
 * Composant OperatorCard - Affiche une carte résumée d'un opérateur
 */

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { operatorStatusBadgeClasses } from '@/lib/operators';
import { Operator } from '@/types';
import { ArrowRight, Users, MapPin } from 'lucide-react';

interface OperatorCardProps {
  operator: Operator;
  delay?: number;
}

export function OperatorCard({ operator, delay = 0 }: OperatorCardProps) {
  const commodityColors: Record<string, string> = {
    'Or': 'bg-yellow-100 text-yellow-800',
    'Manganèse': 'bg-orange-100 text-orange-800',
    'Fer': 'bg-red-100 text-red-800',
    'Uranium': 'bg-green-100 text-green-800',
    'Diamant': 'bg-purple-100 text-purple-800'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -5 }}
    >
      <Card className="h-full overflow-hidden hover:shadow-lg transition-shadow">
        {/* Header avec image */}
        {operator.image && (
          <div className="h-40 overflow-hidden bg-gradient-to-br from-primary/10 to-accent/10">
            <img
              src={operator.image}
              alt={operator.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <CardHeader>
          <div className="flex items-start justify-between mb-2">
            <CardTitle className="text-lg">{operator.name}</CardTitle>
            <Badge className={operatorStatusBadgeClasses[operator.status]}>
              {operator.status}
            </Badge>
          </div>
          <CardDescription className="text-sm flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {operator.headquarters}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Type et année fondation */}
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <p className="text-muted-foreground">Type</p>
              <p className="font-medium">{operator.type}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Depuis</p>
              <p className="font-medium">{operator.foundedYear}</p>
            </div>
          </div>

          {/* Commodités */}
          <div>
            <p className="text-sm font-medium mb-2">Commodités</p>
            <div className="flex flex-wrap gap-1">
              {operator.commodities.slice(0, 3).map((commodity) => (
                <Badge
                  key={commodity.id}
                  variant="secondary"
                  className={`${commodityColors[commodity.type]} border-0`}
                >
                  {commodity.type}
                </Badge>
              ))}
              {operator.commodities.length > 3 && (
                <Badge variant="outline">+{operator.commodities.length - 3}</Badge>
              )}
            </div>
          </div>

          {/* Nombre d'employés */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{operator.employees} employés</span>
          </div>

          {/* Bouton détails */}
          <Button asChild className="w-full" variant="default">
            <Link to={`/operators/${operator.id}`}>
              Voir détails
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
