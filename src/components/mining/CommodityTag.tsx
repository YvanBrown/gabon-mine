/**
 * Composant tag pour afficher une commodité minière
 * Affiche le nom et le symbole chimique avec une couleur personnalisée
 */

import { Commodity } from '@/types/mining';
import { Badge } from '@/components/ui/badge';

interface CommodityTagProps {
  commodity: Commodity;
  size?: 'sm' | 'md' | 'lg';
}

export const CommodityTag = ({ commodity, size = 'md' }: CommodityTagProps) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-2',
  };

  return (
    <Badge
      className={`${sizeClasses[size]} font-semibold border transition-all duration-300 hover:scale-105`}
      style={{
        backgroundColor: `${commodity.color}20`,
        borderColor: `${commodity.color}50`,
        color: commodity.color,
      }}
    >
      {commodity.name} ({commodity.symbol})
    </Badge>
  );
};
