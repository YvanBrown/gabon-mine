/**
 * Composant SmartContractPreview - Affiche un aperçu du contrat intelligent
 */

import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SmartContract } from '@/types';
import { Copy, CheckCircle, Clock } from 'lucide-react';
import { useState } from 'react';

interface SmartContractPreviewProps {
  contract: SmartContract;
}

export function SmartContractPreview({ contract }: SmartContractPreviewProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const statusColors: Record<string, string> = {
    'pending': 'bg-yellow-100 text-yellow-800',
    'confirmed': 'bg-blue-100 text-blue-800',
    'completed': 'bg-green-100 text-green-800'
  };

  const statusIcons: Record<string, React.ReactNode> = {
    'pending': <Clock className="h-4 w-4" />,
    'confirmed': <CheckCircle className="h-4 w-4" />,
    'completed': <CheckCircle className="h-4 w-4" />
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleString('fr-FR');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-gradient-to-br from-slate-50 to-slate-100 border-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Contrat Intelligent</CardTitle>
              <CardDescription>Traçabilité blockchain</CardDescription>
            </div>
            <Badge className={`${statusColors[contract.status]} border-0`}>
              {statusIcons[contract.status]}
              <span className="ml-1 capitalize">{contract.status}</span>
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Informations principales */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Opérateur</p>
              <p className="font-medium text-sm">{contract.operatorName}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Commodité</p>
              <p className="font-medium text-sm">{contract.commodity}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Quantité</p>
              <p className="font-medium text-sm">{contract.quantity} unités</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Bloc #</p>
              <p className="font-medium text-sm">{contract.blockNumber}</p>
            </div>
          </div>

          {/* Hash et Timestamp */}
          <div className="space-y-2 pt-2 border-t">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Hash de transaction</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-slate-900 text-green-400 p-2 rounded text-xs overflow-x-auto font-mono">
                  {contract.hash.substring(0, 32)}...
                </code>
                <button
                  onClick={() => copyToClipboard(contract.hash)}
                  className="p-2 hover:bg-slate-300 rounded transition-colors"
                  title="Copier"
                >
                  {copied ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4 text-slate-600" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Timestamp</p>
              <p className="text-xs font-mono text-slate-700">
                {formatDate(contract.timestamp)}
              </p>
            </div>
          </div>

          {/* Identifiants */}
          <div className="space-y-1 pt-2 border-t">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Identifiants</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-white p-2 rounded border">
                <p className="text-muted-foreground">ID Contrat</p>
                <code className="font-mono text-slate-700">{contract.id}</code>
              </div>
              <div className="bg-white p-2 rounded border">
                <p className="text-muted-foreground">ID Permis</p>
                <code className="font-mono text-slate-700">{contract.permitId}</code>
              </div>
            </div>
          </div>

          {/* Badge de vérification */}
          <div className="pt-2 border-t bg-green-50 p-2 rounded text-xs text-green-700 text-center">
            ? Vérifié sur la blockchain du Gabon
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
