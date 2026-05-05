import { CompanyInfo } from '@/types/company';

interface CompanyInfoCardProps {
  info: CompanyInfo;
}

export const CompanyInfoCard = ({ info }: CompanyInfoCardProps) => (
  <div className="bg-white rounded-xl shadow p-4 flex flex-col gap-2 border border-gray-100">
    <h3 className="font-bold text-lg text-orange-700 mb-2">Informations Société</h3>
    <div className="text-sm">Employés: {info.employees}</div>
    <div className="text-sm">Type: {info.type}</div>
    <div className="text-sm">Siège: {info.headquarters}</div>
    <div className="text-sm">Fondée: {info.founded}</div>
    <div className="text-sm">Email: <a href={`mailto:${info.email}`} className="text-blue-600 underline">{info.email}</a></div>
    <div className="text-sm">Téléphone: {info.phone}</div>
  </div>
);
