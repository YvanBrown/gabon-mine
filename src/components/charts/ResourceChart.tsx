import { Product } from '@/types/product';
// Pour une vraie intégration, installer Chart.js ou Recharts
// import { Bar } from 'react-chartjs-2';

interface ResourceChartProps {
  data: Product[];
}

export const ResourceChart = ({ data }: ResourceChartProps) => {
  // Simulation de données pour le graphique
  // à remplacer par une vraie lib chart + données API
  return (
    <div className="bg-white rounded-xl shadow p-4 border border-gray-100">
      <h3 className="font-bold text-lg text-orange-700 mb-4">Variation des ressources</h3>
      <div className="h-40 flex items-end gap-4">
        {data.map((product) => (
          <div key={product.id} className="flex flex-col items-center flex-1">
            <div
              className="w-8 rounded-t bg-orange-400"
              style={{ height: `${Math.random() * 100 + 40}px`, backgroundColor: product.color }}
            ></div>
            <span className="text-xs mt-2" style={{ color: product.color }}>{product.name}</span>
          </div>
        ))}
      </div>
      <div className="text-xs text-gray-400 mt-2">(Graphique démo, à remplacer par Chart.js)</div>
    </div>
  );
};
