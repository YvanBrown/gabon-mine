import { Permit } from '@/types/permit';
import { PermitCard } from './PermitCard';

interface PermitsListProps {
  data: Permit[];
}

export const PermitsList = ({ data }: PermitsListProps) => (
  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
    {data.map((permit) => (
      <PermitCard key={permit.id} permit={permit} />
    ))}
  </div>
);
