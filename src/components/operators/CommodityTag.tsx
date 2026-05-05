/**
 * Composant CommodityTag - Badge pour afficher une commodité
 */

import { Badge } from '@/components/ui/badge';
import { Commodity, CommodityType } from '@/types';
import { motion } from 'framer-motion';

interface CommodityTagProps {
  commodity: Commodity;
  showProduction?: boolean;
  variant?: 'default' | 'outline' | 'secondary';
}

export function CommodityTag({
  commodity,
  showProduction = false,
  variant = 'secondary'
}: CommodityTagProps) {
  const commodityIcons: Record<CommodityType, string> = {
    [CommodityType.GOLD]: '??',
    [CommodityType.SILVER]: '?',
    [CommodityType.PLATINUM]: '?'
  };

  const commodityColors: Record<CommodityType, string> = {
    [CommodityType.GOLD]: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    [CommodityType.SILVER]: 'bg-gray-100 text-gray-800 border-gray-300',
    [CommodityType.PLATINUM]: 'bg-blue-100 text-blue-800 border-blue-300'
  };

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05 }}
    >
      <Badge
        variant={variant}
        className={`${commodityColors[commodity.type]} px-3 py-1.5 text-sm font-medium cursor-pointer hover:shadow-md transition-shadow`}
        title={`${commodity.production} ${commodity.productionUnit}`}
      >
        <span className="mr-1">{commodityIcons[commodity.type]}</span>
        {commodity.type}
        {showProduction && (
          <span className="ml-2 text-xs opacity-75">
            ({commodity.production} {commodity.productionUnit})
          </span>
        )}
      </Badge>
    </motion.div>
  );
}
