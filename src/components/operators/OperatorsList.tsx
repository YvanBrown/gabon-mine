import { Operator } from '@/types/operator';
import { OperatorCard } from './OperatorCard';

interface OperatorsListProps {
  data: Operator[];
}

export const OperatorsList = ({ data }: OperatorsListProps) => (
  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
    {data.map((operator) => (
      <OperatorCard key={operator.id} operator={operator} />
    ))}
  </div>
);
