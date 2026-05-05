/**
 * Composant pour afficher un aperçu de contrat intelligent blockchain
 * Affiche les informations clés d'une transaction blockchain
 */

import { SmartContract } from '@/types/mining';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Clock, XCircle, Hash, Calendar, Building2, FileText } from 'lucide-react';

interface SmartContractPreviewProps {
  contract: SmartContract;
}

export const SmartContractPreview = ({ contract }: SmartContractPreviewProps) => {
  const statusConfig = {
    'Confirmed': {
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/20',
      borderColor: 'border-emerald-500/30',
      label: 'Confirmé',
    },
    'Pending': {
      icon: Clock,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/20',
      borderColor: 'border-amber-500/30',
      label: 'En attente',
    },
    'Failed': {
      icon: XCircle,
      color: 'text-red-400',
      bgColor: 'bg-red-500/20',
      borderColor: 'border-red-500/30',
      label: 'Échoué',
    },
  };

  const config = statusConfig[contract.status];
  const StatusIcon = config.icon;

  return (
    <Card className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm hover:shadow-mining transition-all duration-300">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold bg-gradient-mining bg-clip-text text-transparent">
            Contrat Intelligent
          </CardTitle>
          <Badge className={`${config.bgColor} ${config.color} ${config.borderColor}`}>
            <StatusIcon className="w-3 h-3 mr-1" />
            {config.label}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Hash de transaction */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <Hash className="w-4 h-4 text-mining-gold" />
            Transaction Hash
          </div>
          <div className="p-3 bg-muted/50 rounded-lg border border-border/30">
            <code className="text-xs text-foreground/80 break-all font-mono">
              {contract.transactionHash}
            </code>
          </div>
        </div>

        {/* Informations de l'opérateur */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Building2 className="w-3 h-3 text-mining-gold" />
              <span className="font-semibold uppercase tracking-wider">Opérateur</span>
            </div>
            <p className="text-sm font-medium text-foreground">{contract.operatorName}</p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <FileText className="w-3 h-3 text-mining-gold" />
              <span className="font-semibold uppercase tracking-wider">Permis</span>
            </div>
            <p className="text-sm font-medium text-foreground">{contract.permitId}</p>
          </div>
        </div>

        {/* Timestamp et bloc */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="w-3 h-3 text-mining-gold" />
              <span className="font-semibold uppercase tracking-wider">Date</span>
            </div>
            <p className="text-sm font-medium text-foreground">
              {new Date(contract.timestamp).toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>

          {contract.blockNumber && (
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Hash className="w-3 h-3 text-mining-gold" />
                <span className="font-semibold uppercase tracking-wider">Bloc</span>
              </div>
              <p className="text-sm font-medium text-foreground">#{contract.blockNumber}</p>
            </div>
          )}
        </div>

        {/* Hash des données */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <Hash className="w-4 h-4 text-mining-gold" />
            Data Hash
          </div>
          <div className="p-3 bg-muted/50 rounded-lg border border-border/30">
            <code className="text-xs text-foreground/80 break-all font-mono">
              {contract.dataHash}
            </code>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
