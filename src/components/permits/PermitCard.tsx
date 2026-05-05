import { Permit } from '@/types/permit';

interface PermitCardProps {
  permit: Permit;
}

export const PermitCard = ({ permit }: PermitCardProps) => (
  <div className="bg-white rounded-xl shadow p-4 flex flex-col gap-2 border border-gray-100">
    <h3 className="font-bold text-lg text-orange-700">{permit.id}</h3>
    <div className="text-sm text-gray-500">Surface: {permit.surface} km²</div>
    <div className="text-sm">Localisation: {permit.location}</div>
    <div className="text-sm">Produits: {permit.products.join(', ')}</div>
  </div>
);
